import Pagination from "./Pagination.jsx";

export default function NotificationsPage({
  notifications,
  unread,
  page,
  pages,
  onMarkAllRead,
  onPageChange,
}) {
  return (
    <section className="note-list">
      {notifications.length > 0 ? (
        notifications.map((notification) => (
          <article
            className={`card note ${!notification.readAt ? "unread" : ""}`}
            key={notification._id}
          >
            <b>{notification.title}</b>
            <p>{notification.message}</p>
            <small>{new Date(notification.createdAt).toLocaleString()}</small>
          </article>
        ))
      ) : (
        <div className="empty card">You're all caught up.</div>
      )}

      {unread > 0 && (
        <button className="secondary" onClick={onMarkAllRead}>
          Mark all read
        </button>
      )}

      <Pagination
        page={page}
        pages={pages}
        onPageChange={onPageChange}
        label="Notification"
      />
    </section>
  );
}
