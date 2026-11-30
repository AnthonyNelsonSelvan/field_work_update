export default function TeamPage({ users, isAdmin, onAddWorker }) {
  return (
    <section className="card team">
      <div className="section-head">
        <div>
          <h2>Workers</h2>
          <p className="muted">Accounts with access to assigned work.</p>
        </div>
        {isAdmin && (
          <button className="primary" onClick={onAddWorker}>
            ＋ Add worker
          </button>
        )}
      </div>

      {isAdmin ? (
        users.map((user) => (
          <div className="user-row" key={user._id}>
            <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
            <div>
              <b>{user.name}</b>
              <small>{user.active ? "Active" : "Disabled"}</small>
            </div>
          </div>
        ))
      ) : (
        <p className="muted">Only admins can manage team accounts.</p>
      )}
    </section>
  );
}
