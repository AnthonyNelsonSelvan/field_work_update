import BellIcon from "./BellIcon.jsx";

function NavigationButton({ page, currentPage, onNavigate, children }) {
  return (
    <button
      className={currentPage === page ? "active" : ""}
      onClick={() => onNavigate(page)}
    >
      {children}
    </button>
  );
}

export function DesktopNavigation({
  page,
  isSuperAdmin,
  onNavigate,
  onOpenServiceReports,
}) {
  return (
    <nav className="tabs">
      <NavigationButton page="work" currentPage={page} onNavigate={onNavigate}>
        Pending work
      </NavigationButton>
      <button onClick={onOpenServiceReports}>Service call report</button>
      <NavigationButton page="team" currentPage={page} onNavigate={onNavigate}>
        Team
      </NavigationButton>
      {isSuperAdmin && (
        <NavigationButton page="meetings" currentPage={page} onNavigate={onNavigate}>
          Meetings
        </NavigationButton>
      )}
    </nav>
  );
}

export function MobileNavigation({
  page,
  isSuperAdmin,
  unread,
  onNavigate,
  onOpenServiceReports,
}) {
  return (
    <nav className="mobile-nav">
      <NavigationButton page="work" currentPage={page} onNavigate={onNavigate}>
        ▣<span>Work</span>
      </NavigationButton>
      <button onClick={onOpenServiceReports}>
        ▤<span>Reports</span>
      </button>
      <NavigationButton page="team" currentPage={page} onNavigate={onNavigate}>
        ♙<span>Team</span>
      </NavigationButton>
      {isSuperAdmin && (
        <NavigationButton page="meetings" currentPage={page} onNavigate={onNavigate}>
          ◷<span>Meetings</span>
        </NavigationButton>
      )}
      <NavigationButton page="alerts" currentPage={page} onNavigate={onNavigate}>
        <BellIcon /><span>Alerts{unread ? ` · ${unread}` : ""}</span>
      </NavigationButton>
    </nav>
  );
}
