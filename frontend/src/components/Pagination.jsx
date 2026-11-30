export default function Pagination({
  page,
  pages,
  onPageChange,
  label = "List",
}) {
  if (pages <= 1) return null;

  return (
    <div className="notification-pagination" aria-label={`${label} pages`}>
      <button
        className="secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Newer
      </button>
      <span>Page {page} of {pages}</span>
      <button
        className="secondary"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        Older
      </button>
    </div>
  );
}
