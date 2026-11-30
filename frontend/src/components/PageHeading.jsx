export default function PageHeading({
  page,
  isAdmin,
  isSuperAdmin,
  onCreateWork,
  onCreateMeeting,
}) {
  const titles = {
    work: "Your work",
    meetings: "Meetings",
    reports: "Service call reports",
    team: "Team members",
    alerts: "Notifications",
  };

  const subtitle =
    page === "work"
      ? isAdmin
        ? "Keep the team moving."
        : "Here is what needs your attention."
      : page === "meetings"
        ? "Your upcoming meetings and private reminders."
        : "A clear view of field operations.";

  return (
    <div className="welcome">
      <div>
        <p className="eyebrow">
          {new Date().toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <h1>{titles[page] || titles.alerts}</h1>
        <p className="muted">{subtitle}</p>
      </div>

      {isAdmin && page === "work" && (
        <button className="primary" onClick={onCreateWork}>
          ＋ <span>New work</span>
        </button>
      )}
      {isSuperAdmin && page === "meetings" && (
        <button className="primary" onClick={onCreateMeeting}>
          ＋ <span>Schedule meeting</span>
        </button>
      )}
    </div>
  );
}
