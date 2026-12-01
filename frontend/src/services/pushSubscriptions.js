import { api } from "../api/client.js";
import { toApplicationServerKey } from "../utils/pushNotifications.js";

export async function syncCurrentDeviceSubscription({
  createIfMissing = false,
  signal,
} = {}) {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return null;
  }

  const registration = await navigator.serviceWorker.ready;
  if (signal?.aborted) return null;
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription && !createIfMissing) return null;

  const { data } = await api.get("/push/vapid-public-key", { signal });
  const serverKey = toApplicationServerKey(data.publicKey);
  if (signal?.aborted) return null;

  if (subscription && !matchesApplicationServerKey(subscription, serverKey)) {
    const oldEndpoint = subscription.endpoint;
    await subscription.unsubscribe();

    // Removing the old server record is best-effort; an unsubscribed endpoint
    // will be pruned by the backend if it later returns 404 or 410.
    try {
      await api.delete("/push/subscriptions", {
        data: { endpoint: oldEndpoint },
        signal,
      });
    } catch (error) {
      if (signal?.aborted) return null;
      console.warn("Could not remove the previous push subscription", {
        errorName: error.name || "Error",
        statusCode: error.response?.status || null,
      });
    }

    subscription = null;
  }

  if (!subscription && createIfMissing) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: serverKey,
    });
  }

  if (signal?.aborted) {
    await subscription?.unsubscribe();
    return null;
  }
  if (!subscription) return null;

  // The endpoint is unique per browser installation. The backend upsert is
  // idempotent and re-associates this endpoint with the currently logged-in user.
  await api.post("/push/subscriptions", subscription.toJSON(), { signal });
  return subscription;
}

function matchesApplicationServerKey(subscription, serverKey) {
  const installedKey = subscription.options?.applicationServerKey;
  if (!installedKey) return true;

  const installedKeyBytes = new Uint8Array(installedKey);
  return (
    installedKeyBytes.length === serverKey.length &&
    installedKeyBytes.every((byte, index) => byte === serverKey[index])
  );
}
