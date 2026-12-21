import { ChevronLeft, ChevronRight } from "lucide-react";

const buttonStyle =
  "flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-sm text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50";

const Pagination = ({ pagination, onPageChange, loading = false }) => {
  if (!pagination || pagination.total === 0) return null;

  const { page, limit, total, totalPages, hasNext, hasPrev } = pagination;
  if (page > totalPages) return null; // the page is about to step back, so draw nothing

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-sm text-ink-muted" aria-live="polite">
        Showing {from} to {to} of {total}
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className={buttonStyle}
          disabled={!hasPrev || loading}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Previous
        </button>

        <span className="text-sm text-ink-muted">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          className={buttonStyle}
          disabled={!hasNext || loading}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;