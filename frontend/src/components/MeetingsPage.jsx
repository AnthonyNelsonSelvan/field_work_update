import Pagination from "./Pagination.jsx";

export default function MeetingsPage({
  meetings,
  view,
  page,
  pages,
  total,
  onViewChange,
  onPageChange,
  onSchedule,
  onEdit,
  onDelete,
}) {
  const isHistory = view === "history";

  return (
    <section className="meeting-list">
      <div className="seg meeting-views" role="tablist" aria-label="Meeting view">
        <button
          role="tab"
          aria-selected={!isHistory}
          className={!isHistory ? "selected" : ""}
          onClick={() => onViewChange("upcoming")}
        >
          Upcoming
        </button>
        <button
          role="tab"
          aria-selected={isHistory}
          className={isHistory ? "selected" : ""}
          onClick={() => onViewChange("history")}
        >
          History
        </button>
      </div>

      {meetings.length === 0 ? (
        <div className="empty card">
          <div className="empty-icon">◷</div>
          <h2>{isHistory ? "No past meetings" : "No upcoming meetings"}</h2>
          <p>
            {isHistory
              ? "Past meetings will appear here."
              : "Schedule a client meeting to receive reminders."}
          </p>
          {!isHistory && (
            <button className="primary" onClick={onSchedule}>
              Schedule meeting
            </button>
          )}
        </div>
      ) : (
        meetings.map((meeting) => (
          <MeetingCard
            key={meeting._id}
            meeting={meeting}
            isHistory={isHistory}
            onEdit={() => onEdit(meeting)}
            onDelete={() => onDelete(meeting._id)}
          />
        ))
      )}

      {total > 0 && (
        <div className="muted meeting-count">
          {total} {isHistory ? "past" : "upcoming"} {total === 1 ? "meeting" : "meetings"}
        </div>
      )}

      <Pagination
        page={page}
        pages={pages}
        onPageChange={onPageChange}
        label="Meeting"
      />
    </section>
  );
}

function MeetingCard({ meeting, isHistory, onEdit, onDelete }) {
  const meetingTime = new Date(meeting.scheduledAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <article className="meeting-card card">
      <div className="card-top">
        <span className="meeting-label">
          {isHistory ? "Past meeting" : "Client meeting"}
        </span>
        <time>{meetingTime} IST</time>
      </div>

      <h2>{meeting.client}</h2>
      <div className="details">
        <span>⌖ {meeting.location}</span>
        <span>▤ {meeting.purpose}</span>
      </div>

      <div className="card-actions">
        {!isHistory && (
          <button className="secondary" onClick={onEdit}>Edit</button>
        )}
        <button className="danger" onClick={onDelete}>Delete</button>
      </div>
    </article>
  );
}
