export default function ServiceReportsPage({ onOpenReports }) {
  return (
    <section className="card">
      <h2>Service Call Report</h2>
      <p className="muted">
        Open the shared report system to create, view, and print reports.
      </p>
      <button className="primary" onClick={onOpenReports}>
        Open Service Call Reports
      </button>
    </section>
  );
}
