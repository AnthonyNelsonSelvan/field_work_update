import { useCallback, useEffect, useRef, useState } from "react";
import { api, INVOICE_APP_URL } from "./api/client.js";
import { getApiErrorMessage } from "./api/errors.js";
import AppHeader from "./components/AppHeader.jsx";
import {
  DesktopNavigation,
  MobileNavigation,
} from "./components/AppNavigation.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import MeetingsPage from "./components/MeetingsPage.jsx";
import NotificationsPage from "./components/NotificationsPage.jsx";
import PageHeading from "./components/PageHeading.jsx";
import RecordModal from "./components/RecordModal.jsx";
import ServiceReportsPage from "./components/ServiceReportsPage.jsx";
import TeamPage from "./components/TeamPage.jsx";
import WorkPage from "./components/WorkPage.jsx";
import { getIndiaDateTimeParts, indiaDateTimeToIso, today } from "./utils/dateTime.js";
import { syncCurrentDeviceSubscription } from "./services/pushSubscriptions.js";

const defaultForm = () => ({ completedAt: today() });

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(getInitialPage);

  const [status, setStatus] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("all");
  const [works, setWorks] = useState([]);
  const [workPage, setWorkPage] = useState(1);
  const [workPages, setWorkPages] = useState(1);
  const [workTotal, setWorkTotal] = useState(0);
  const [workPageSize, setWorkPageSize] = useState(20);

  const [users, setUsers] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [meetingView, setMeetingView] = useState("upcoming");
  const [meetingPage, setMeetingPage] = useState(1);
  const [meetingPages, setMeetingPages] = useState(1);
  const [meetingTotal, setMeetingTotal] = useState(0);

  const [notifications, setNotifications] = useState([]);
  const [notificationPage, setNotificationPage] = useState(1);
  const [notificationPages, setNotificationPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState("");
  const [form, setForm] = useState(defaultForm);
  const [busy, setBusy] = useState(false);

  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const pushSyncPromise = useRef(Promise.resolve(null));
  const pushSyncAbortController = useRef(null);

  const isAdmin = user?.role === "admin";
  const isSuperAdmin = user?.invoiceRole === "superAdmin";

  const loadData = useCallback(async () => {
    if (!user) return;

    try {
      const [workResponse, notificationResponse] = await Promise.all([
        api.get("/work", {
          params: {
            status,
            page: workPage,
            search: searchTerm,
            assignment: assignmentFilter,
          },
        }),
        api.get("/notifications", { params: { page: notificationPage } }),
      ]);

      const workData = normalizePageResponse(workResponse.data, "workItems");
      const notificationData = normalizePageResponse(
        notificationResponse.data,
        "notifications",
      );

      setWorks(workData.items);
      setWorkPage(workData.page);
      setWorkPages(workData.pages);
      setWorkTotal(workData.total);
      setWorkPageSize(workData.pageSize);

      setNotifications(notificationData.items);
      setNotificationPage(notificationData.page);
      setNotificationPages(notificationData.pages);
      setUnreadCount(
        notificationData.unread ??
          notificationData.items.filter((notification) => !notification.readAt).length,
      );
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Could not load your data."));
    }
  }, [user, status, workPage, searchTerm, assignmentFilter, notificationPage]);

  useEffect(() => {
    api
      .get("/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!user) return undefined;

    const intervalId = setInterval(loadData, 45_000);
    return () => clearInterval(intervalId);
  }, [user, loadData]);

  useEffect(() => {
    if (!isAdmin) return;

    api.get("/users")
      .then((response) => setUsers(response.data))
      .catch(() => {});
  }, [isAdmin]);

  useEffect(() => {
    if (!isSuperAdmin) {
      setMeetings([]);
      return;
    }

    api.get("/meetings", { params: { view: meetingView, page: meetingPage } })
      .then((response) => {
        const meetingData = normalizePageResponse(response.data, "meetings");
        setMeetings(meetingData.items);
        setMeetingPage(meetingData.page);
        setMeetingPages(meetingData.pages);
        setMeetingTotal(meetingData.total);
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Could not load meetings.");
      });
  }, [isSuperAdmin, meetingView, meetingPage]);

  useEffect(() => {
    if (!user || !("serviceWorker" in navigator)) return undefined;

    let isActive = true;
    const abortController = new AbortController();
    pushSyncAbortController.current = abortController;
    const syncPromise = (async () => {
      if (!("Notification" in window) || Notification.permission !== "granted") {
        setPushEnabled(false);
        return null;
      }

      try {
        return await syncCurrentDeviceSubscription({
          createIfMissing: true,
          signal: abortController.signal,
        });
      } catch (syncError) {
        if (abortController.signal.aborted) return null;
        console.error("Could not associate this device's push subscription", {
          errorName: syncError.name || "Error",
          statusCode: syncError.response?.status || null,
        });
        if (isActive) {
          setPushEnabled(false);
          setError("This device's push subscription could not be linked to your account. Tap the bell to retry.");
        }
        return null;
      }
    })();
    pushSyncPromise.current = syncPromise;
    syncPromise.then((subscription) => {
      if (isActive) setPushEnabled(Boolean(subscription));
    });

    return () => {
      isActive = false;
      abortController.abort();
    };
  }, [user]);

  useEffect(() => {
    const captureInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
  }, []);

  function updateForm(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function openServiceReports() {
    const reportsUrl = new URL("/admin/service-call-reports", INVOICE_APP_URL);
    window.location.assign(reportsUrl.toString());
  }

  async function signIn(event) {
    event.preventDefault();
    setError("");
    setLoginBusy(true);

    try {
      const response = await api.post("/auth/login", {
        name: loginName.trim(),
        password: loginPassword,
      });

      setUser(response.data.user);
      setLoginPassword("");
    } catch (requestError) {
      setError(getApiErrorMessage(
        requestError,
        "Could not sign in. Check your username and password.",
      ));
    } finally {
      setLoginBusy(false);
    }
  }

  async function logout() {
    let subscription = null;

    try {
      pushSyncAbortController.current?.abort();
      await pushSyncPromise.current;
      const registration = await navigator.serviceWorker?.ready;
      subscription = await registration?.pushManager.getSubscription();
    } catch (subscriptionError) {
      console.warn("Could not inspect this device's push subscription during logout", {
        errorName: subscriptionError.name || "Error",
      });
    }

    try {
      await api.post("/auth/logout", { pushEndpoint: subscription?.endpoint || "" });
    } catch (logoutError) {
      setError(getApiErrorMessage(logoutError, "Could not complete server logout."));
    } finally {
      try {
        await subscription?.unsubscribe();
      } catch (unsubscribeError) {
        console.warn("Could not unsubscribe this device from push", {
          errorName: unsubscribeError.name || "Error",
        });
      }

      setPushEnabled(false);
      setUser(null);
    }
  }

  async function installApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  async function enablePushNotifications() {
    setError("");
    setNotice("");

    if (
      !("Notification" in window) ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      setError("This browser does not support PWA push notifications.");
      return;
    }

    let currentStep = "requesting browser notification permission";
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setError("Allow notifications in your browser settings to receive work updates.");
        return;
      }

      currentStep = "registering this device with Field Desk";
      const subscription = await syncCurrentDeviceSubscription({ createIfMissing: true });
      if (!subscription) throw new Error("This browser could not create a push subscription.");
      setPushEnabled(true);

      currentStep = "sending a test notification";
      const testResponse = await api.post("/push/test");
      setNotice(testResponse.data.message);
    } catch (requestError) {
      console.error("Push notification setup failed", {
        step: currentStep,
        errorName: requestError.name || "Error",
        code: requestError.code || null,
        statusCode: requestError.response?.status || null,
      });

      const serverMessage = requestError.response?.data?.message;
      if (serverMessage) {
        setError(serverMessage);
      } else if (requestError.isAxiosError && !requestError.response) {
        setError("Could not contact the Field Desk API while " + currentStep + ". Check the API URL and Nginx proxy.");
      } else if (requestError.response) {
        setError(
          "The Field Desk API returned HTTP " +
            requestError.response.status +
            " while " +
            currentStep +
            ".",
        );
      } else if (requestError.name === "NotAllowedError") {
        setError("The browser blocked push notifications. Check this site's notification permission and your PC notification settings.");
      } else {
        setError(requestError.message || "Could not enable push notifications.");
      }
    }
  }

  function openMeeting(meeting) {
    if (meeting) {
      const meetingDateTime = getIndiaDateTimeParts(meeting.scheduledAt);
      setForm({ ...meeting, meetingDate: meetingDateTime.date, meetingTime: meetingDateTime.time });
    } else {
      setMeetingView("upcoming");
      setMeetingPage(1);
      setForm({
        client: "",
        location: "",
        purpose: "",
        meetingDate: getIndiaDateTimeParts(new Date()).date,
        meetingTime: "09:00",
      });
    }

    setModal("meeting");
  }

  function openWork(work) {
    if (work) {
      setForm({
        ...work,
        assignmentMode: work.assignmentMode || "specific",
        assignedTo: work.assignedTo?._id || work.assignedTo || "",
        scheduledDate: work.scheduledDate
          ? new Date(work.scheduledDate).toLocaleDateString("en-CA")
          : "",
        completedAt: work.completedAt
          ? new Date(work.completedAt).toLocaleDateString("en-CA")
          : today(),
      });
    } else {
      setForm({
        scope: "",
        location: "",
        contactPerson: "",
        assignmentMode: "specific",
        assignedTo: users.find((worker) => worker.active)?._id || "",
        scheduledDate: today(),
      });
    }

    setModal("work");
  }

  async function refreshMeetings(targetPage = meetingPage) {
    const response = await api.get("/meetings", {
      params: { view: meetingView, page: targetPage },
    });

    const meetingData = normalizePageResponse(response.data, "meetings");
    setMeetings(meetingData.items);
    setMeetingPage(meetingData.page);
    setMeetingPages(meetingData.pages);
    setMeetingTotal(meetingData.total);
  }

  async function submitForm(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (modal === "work") {
        if (form._id) await api.patch(`/work/${form._id}`, form);
        else await api.post("/work", form);
      }

      if (modal === "meeting") {
        const scheduledAt = indiaDateTimeToIso(form.meetingDate, form.meetingTime);
        if (!scheduledAt) throw new Error("Choose a valid meeting date and time.");

        const meetingData = {
          client: form.client,
          location: form.location,
          purpose: form.purpose,
          scheduledAt,
        };

        if (form._id) await api.patch(`/meetings/${form._id}`, meetingData);
        else await api.post("/meetings", meetingData);
      }

      if (modal === "user") await api.post("/users", form);

      setModal("");

      if (modal === "work") await loadData();
      if (modal === "user") setUsers((await api.get("/users")).data);
      if (modal === "meeting") {
        const targetPage = form._id ? meetingPage : 1;
        setMeetingPage(targetPage);
        await refreshMeetings(targetPage);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Could not save changes.");
    } finally {
      setBusy(false);
    }
  }

  async function completeWork(work) {
    try {
      await api.patch(`/work/${work._id}`, {
        status: "completed",
        completedAt: form.completedAt || today(),
      });
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update work.");
    }
  }

  async function deleteWork(workId) {
    if (!window.confirm("Delete this work item?")) return;

    try {
      await api.delete(`/work/${workId}`);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete work.");
    }
  }

  async function deleteMeeting(meetingId) {
    if (!window.confirm("Delete this meeting and its future reminders?")) return;

    try {
      await api.delete(`/meetings/${meetingId}`);
      await refreshMeetings();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete the meeting.");
    }
  }

  async function markAllNotificationsRead() {
    if (!unreadCount) return;

    await api.patch("/notifications/read-all");
    await loadData();
  }

  function workerHasCompleted(work) {
    return work.completionRecords?.some(
      (record) => String(record.user?._id || record.user) === String(user?._id),
    ) || false;
  }

  if (loading) return <main className="center">Loading Field Desk…</main>;

  if (!user) {
    return (
      <LoginScreen
        error={error}
        username={loginName}
        password={loginPassword}
        showPassword={showLoginPassword}
        busy={loginBusy}
        installPrompt={installPrompt}
        onUsernameChange={setLoginName}
        onPasswordChange={setLoginPassword}
        onTogglePassword={() => setShowLoginPassword((current) => !current)}
        onSubmit={signIn}
        onInstall={installApp}
      />
    );
  }

  return (
    <div className="app">
      <AppHeader
        user={user}
        isAdmin={isAdmin}
        pushEnabled={pushEnabled}
        installPrompt={installPrompt}
        unread={unreadCount}
        onEnablePush={enablePushNotifications}
        onInstall={installApp}
        onOpenNotifications={() => setPage("alerts")}
        onLogout={logout}
      />

      <main className="content">
        <PageHeading
          page={page}
          isAdmin={isAdmin}
          isSuperAdmin={isSuperAdmin}
          onCreateWork={() => openWork()}
          onCreateMeeting={() => openMeeting()}
        />

        <DesktopNavigation
          page={page}
          isSuperAdmin={isSuperAdmin}
          onNavigate={setPage}
          onOpenServiceReports={openServiceReports}
        />

        {error && (
          <div className="error" role="alert">
            {error}
            <button onClick={() => setError("")} aria-label="Dismiss error">×</button>
          </div>
        )}
        {notice && <div className="success">{notice}</div>}

        {page === "work" && (
          <WorkPage
            isAdmin={isAdmin}
            status={status}
            searchTerm={searchTerm}
            assignmentFilter={assignmentFilter}
            users={users}
            works={works}
            total={workTotal}
            page={workPage}
            pages={workPages}
            pageSize={workPageSize}
            completionDate={form.completedAt}
            onStatusChange={(nextStatus) => {
              setWorkPage(1);
              setStatus(nextStatus);
            }}
            onSearchChange={(value) => {
              setWorkPage(1);
              setSearchTerm(value);
            }}
            onAssignmentChange={(value) => {
              setWorkPage(1);
              setAssignmentFilter(value);
            }}
            onPageChange={setWorkPage}
            onCompletionDateChange={(value) => updateForm("completedAt", value)}
            onEditWork={openWork}
            onDeleteWork={deleteWork}
            onCompleteWork={completeWork}
            workerHasCompleted={workerHasCompleted}
          />
        )}

        {page === "meetings" && isSuperAdmin && (
          <MeetingsPage
            meetings={meetings}
            view={meetingView}
            page={meetingPage}
            pages={meetingPages}
            total={meetingTotal}
            onViewChange={(nextView) => {
              setMeetingPage(1);
              setMeetingView(nextView);
            }}
            onPageChange={setMeetingPage}
            onSchedule={() => openMeeting()}
            onEdit={openMeeting}
            onDelete={deleteMeeting}
          />
        )}

        {page === "reports" && (
          <ServiceReportsPage onOpenReports={openServiceReports} />
        )}

        {page === "team" && (
          <TeamPage
            users={users}
            isAdmin={isAdmin}
            onAddWorker={() => {
              setForm({ name: "", password: "" });
              setModal("user");
            }}
          />
        )}

        {page === "alerts" && (
          <NotificationsPage
            notifications={notifications}
            unread={unreadCount}
            page={notificationPage}
            pages={notificationPages}
            onMarkAllRead={markAllNotificationsRead}
            onPageChange={setNotificationPage}
          />
        )}
      </main>

      <MobileNavigation
        page={page}
        isSuperAdmin={isSuperAdmin}
        unread={unreadCount}
        onNavigate={setPage}
        onOpenServiceReports={openServiceReports}
      />

      {modal && (
        <RecordModal
          modal={modal}
          form={form}
          users={users}
          busy={busy}
          onChange={updateForm}
          onClose={() => setModal("")}
          onSubmit={submitForm}
        />
      )}
    </div>
  );
}

function getInitialPage() {
  return new URLSearchParams(window.location.search).get("page") === "alerts"
    ? "alerts"
    : "work";
}

function normalizePageResponse(data, collectionName) {
  if (Array.isArray(data)) {
    return {
      items: data,
      page: 1,
      pages: 1,
      total: data.length,
      pageSize: Math.max(data.length, 1),
    };
  }

  const items = Array.isArray(data?.[collectionName]) ? data[collectionName] : [];
  return {
    items,
    page: data?.page || 1,
    pages: data?.pages || 1,
    total: data?.total ?? items.length,
    pageSize: data?.pageSize || Math.max(items.length, 1),
    unread: data?.unread,
  };
}

export default App;
