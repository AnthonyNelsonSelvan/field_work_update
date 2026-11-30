import { getAssignmentLabel } from "../utils/workFilters.js";
import { today } from "../utils/dateTime.js";
import Pagination from "./Pagination.jsx";

export default function WorkPage({
  isAdmin,
  status,
  searchTerm,
  assignmentFilter,
  users,
  works,
  total,
  page,
  pages,
  pageSize,
  completionDate,
  onStatusChange,
  onSearchChange,
  onAssignmentChange,
  onPageChange,
  onCompletionDateChange,
  onEditWork,
  onDeleteWork,
  onCompleteWork,
  workerHasCompleted,
}) {
  const firstItem = total ? (page - 1) * pageSize + 1 : 0;
  const lastItem = Math.min(page * pageSize, total);
  const hasFilters = Boolean(searchTerm) || assignmentFilter !== "all";

  return (
    <>
      <div className="filter-row work-filters">
        <div className="seg">
          <button
            className={status === "pending" ? "selected" : ""}
            onClick={() => onStatusChange("pending")}
          >
            Pending
          </button>
          <button
            className={status === "completed" ? "selected" : ""}
            onClick={() => onStatusChange("completed")}
          >
            Completed
          </button>
        </div>

        <input
          className="search"
          type="search"
          placeholder="Search work, location, contact"
          aria-label="Search work, location, or contact person"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
        />

        {isAdmin && (
          <select
            className="assignment-filter"
            aria-label="Filter work assignment"
            value={assignmentFilter}
            onChange={(event) => onAssignmentChange(event.target.value)}
          >
            <option value="all">All assignments</option>
            <option value="any">Any worker</option>
            <option value="all-workers">All workers</option>
            {users.filter((worker) => worker.active).map((worker) => (
              <option value={`worker:${worker._id}`} key={worker._id}>
                Assigned to {worker.name}
              </option>
            ))}
          </select>
        )}

        <span className="muted">
          {firstItem}–{lastItem} of {total} {status} {total === 1 ? "item" : "items"}
        </span>
      </div>

      {works.length === 0 ? (
        <div className="empty card">
          <div className="empty-icon">✓</div>
          <h2>{hasFilters ? "No matching work" : "All clear"}</h2>
          <p>
            {hasFilters
              ? "Try changing your search or assignment filter."
              : `No ${status} work right now.`}
          </p>
        </div>
      ) : (
        <div className="work-list">
          {works.map((work) => (
            <WorkCard
              key={work._id}
              work={work}
              isAdmin={isAdmin}
              completionDate={completionDate}
              onCompletionDateChange={onCompletionDateChange}
              onEdit={() => onEditWork(work)}
              onDelete={() => onDeleteWork(work._id)}
              onComplete={() => onCompleteWork(work)}
              workerHasCompleted={workerHasCompleted(work)}
            />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        pages={pages}
        onPageChange={onPageChange}
        label="Work"
      />

    </>
  );
}

function WorkCard({
  work,
  isAdmin,
  completionDate,
  onCompletionDateChange,
  onEdit,
  onDelete,
  onComplete,
  workerHasCompleted,
}) {
  return (
    <article className="work-card card">
      <div className="card-top">
        <span className={`status ${work.status}`}>{work.status}</span>
        <time>{new Date(work.createdAt).toLocaleDateString()}</time>
      </div>

      <h2>{work.scope}</h2>

      <div className="details">
        <span>⌖ {work.location}</span>
        <span>♙ {work.contactPerson}</span>
        {work.scheduledDate && (
          <span>◷ Scheduled {new Date(work.scheduledDate).toLocaleDateString()}</span>
        )}
        {isAdmin && <span>◉ {getAssignmentLabel(work)}</span>}
      </div>

      {work.status === "completed" && (
        <p className="done-date">
          Completed {new Date(work.completedAt).toLocaleDateString()}
        </p>
      )}

      <div className="card-actions">
        {!isAdmin && work.status === "pending" && (
          work.assignmentMode === "all" && workerHasCompleted ? (
            <span className="done-date">Completed by you · waiting for the team</span>
          ) : (
            <>
              <label className="date-label">
                Completion date
                <input
                  type="date"
                  value={completionDate || today()}
                  onChange={(event) => onCompletionDateChange(event.target.value)}
                />
              </label>
              <button className="primary" onClick={onComplete}>
                Mark completed
              </button>
            </>
          )
        )}

        {isAdmin && (
          <>
            <button className="secondary" onClick={onEdit}>Edit</button>
            <button className="danger" onClick={onDelete}>Delete</button>
          </>
        )}
      </div>
    </article>
  );
}
