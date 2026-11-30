export default function RecordModal({
  modal,
  form,
  users,
  busy,
  onChange,
  onClose,
  onSubmit,
}) {
  const isUser = modal === "user";
  const isMeeting = modal === "meeting";
  const title = isUser
    ? "Add worker"
    : isMeeting
      ? form._id ? "Edit meeting" : "Schedule meeting"
      : form._id ? "Edit work" : "New work";

  return (
    <div className="scrim" onClick={onClose}>
      <form
        className="modal card"
        onClick={(event) => event.stopPropagation()}
        onSubmit={onSubmit}
      >
        <div className="section-head">
          <h2>{title}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {isUser ? (
          <WorkerFields form={form} onChange={onChange} />
        ) : isMeeting ? (
          <MeetingFields form={form} onChange={onChange} />
        ) : (
          <WorkFields form={form} users={users} onChange={onChange} />
        )}

        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {getSubmitLabel({ busy, isUser, isMeeting, form })}
          </button>
        </div>
      </form>
    </div>
  );
}

function WorkerFields({ form, onChange }) {
  return (
    <>
      <label>
        Worker name
        <input
          value={form.name || ""}
          onChange={(event) => onChange("name", event.target.value)}
          required
        />
      </label>
      <label>
        Temporary password
        <input
          type="password"
          minLength="8"
          value={form.password || ""}
          onChange={(event) => onChange("password", event.target.value)}
          required
        />
        <small>At least 8 characters. Share this directly with the worker.</small>
      </label>
    </>
  );
}

function MeetingFields({ form, onChange }) {
  return (
    <>
      <label>
        Client
        <input
          value={form.client || ""}
          onChange={(event) => onChange("client", event.target.value)}
          maxLength="200"
          required
        />
      </label>

      <div className="meeting-date-time">
        <label>
          Meeting date
          <input
            type="date"
            value={form.meetingDate || ""}
            onChange={(event) => onChange("meetingDate", event.target.value)}
            required
          />
        </label>
        <label>
          Meeting time
          <input
            type="time"
            value={form.meetingTime || ""}
            onChange={(event) => onChange("meetingTime", event.target.value)}
            required
          />
        </label>
      </div>

      <small className="meeting-timezone">
        Times are in India Standard Time (IST). Only you can see this meeting and its reminders.
      </small>

      <label>
        Location
        <input
          value={form.location || ""}
          onChange={(event) => onChange("location", event.target.value)}
          maxLength="300"
          required
        />
      </label>

      <label>
        Meeting purpose
        <textarea
          rows="3"
          value={form.purpose || ""}
          onChange={(event) => onChange("purpose", event.target.value)}
          maxLength="2000"
          required
        />
      </label>

      <div className="meeting-reminder-note">
        Reminders: 24h, 12h, 6h, 3h, and 30 minutes before; a final reminder arrives at meeting time.
      </div>
    </>
  );
}

function WorkFields({ form, users, onChange }) {
  const handleAssignmentChange = (event) => {
    const value = event.target.value;
    const assignmentMode = value === "any" || value === "all" ? value : "specific";

    onChange("assignmentMode", assignmentMode);
    onChange("assignedTo", assignmentMode === "specific" ? value : "");
  };

  const assignedValue =
    form.assignmentMode === "specific"
      ? form.assignedTo || ""
      : form.assignmentMode;

  return (
    <>
      <label>
        Scope of work
        <textarea
          rows="3"
          value={form.scope || ""}
          onChange={(event) => onChange("scope", event.target.value)}
          required
        />
      </label>

      <label>
        Location
        <input
          value={form.location || ""}
          onChange={(event) => onChange("location", event.target.value)}
          required
        />
      </label>

      <label>
        Contact person
        <input
          value={form.contactPerson || ""}
          onChange={(event) => onChange("contactPerson", event.target.value)}
          required
        />
      </label>

      <label>
        Scheduled date
        <input
          type="date"
          value={form.scheduledDate || ""}
          onChange={(event) => onChange("scheduledDate", event.target.value)}
          required={!form._id}
        />
      </label>

      <label>
        Assign to
        <select value={assignedValue} onChange={handleAssignmentChange} required>
          <option value="">Choose a worker</option>
          <option value="any">Any worker · one person completes it</option>
          <option value="all">All workers · everyone completes it</option>
          {users.filter((user) => user.active).map((user) => (
            <option value={user._id} key={user._id}>{user.name}</option>
          ))}
        </select>
      </label>
    </>
  );
}

function getSubmitLabel({ busy, isUser, isMeeting, form }) {
  if (busy) return "Saving…";
  if (isUser) return "Create account";
  if (isMeeting) return form._id ? "Save meeting" : "Schedule meeting";
  return "Save changes";
}
