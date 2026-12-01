import BellIcon from "./BellIcon.jsx";

export default function AppHeader({
  user,
  isAdmin,
  pushEnabled,
  installPrompt,
  unread,
  onEnablePush,
  onInstall,
  onOpenNotifications,
  onLogout,
}) {
  return (
    <header className="top">
      <div className="brand">
        <div className="brandmark">FD</div>
        <div>
          <b>Field Desk</b>
          <small>{user.name} · {isAdmin ? "Admin" : "Worker"}</small>
        </div>
      </div>

      <div className="head-actions">
        <button
          className="icon-btn"
          onClick={onEnablePush}
          title={pushEnabled ? "Send a push test notification" : "Enable notifications and send a test"}
          aria-label={pushEnabled ? "Send a push test notification" : "Enable notifications and send a test"}
        >
          <span className="bell-control">
            <BellIcon />
            <i>{pushEnabled ? "✓" : "+"}</i>
          </span>
        </button>

        {installPrompt && (
          <button className="text-btn" onClick={onInstall}>
            Install app
          </button>
        )}

        <button
          className="icon-btn note-btn"
          onClick={onOpenNotifications}
          title="Notifications"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        >
          <BellIcon />{unread > 0 && <i>{unread}</i>}
        </button>

        <button className="text-btn" onClick={onLogout}>
          Sign out
        </button>
      </div>
    </header>
  );
}
