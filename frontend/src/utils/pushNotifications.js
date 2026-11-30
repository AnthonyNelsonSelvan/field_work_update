export function toApplicationServerKey(base64Key) {
  const paddedKey = base64Key + "=".repeat((4 - (base64Key.length % 4)) % 4);
  const binaryKey = window.atob(paddedKey.replace(/-/g, "+").replace(/_/g, "/"));

  return Uint8Array.from(binaryKey, (character) => character.charCodeAt(0));
}
