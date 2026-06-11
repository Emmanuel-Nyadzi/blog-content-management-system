import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null;

  const { current_page, last_page } = meta;

  const pages = [];
  const delta = 2;
  const range = [];

  for (let i = Math.max(2, current_page - delta); i <= Math.min(last_page - 1, current_page + delta); i++) {
    range.push(i);
  }
  if (range[0] > 2) range.unshift('...');
  if (range[range.length - 1] < last_page - 1) range.push('...');
  range.unshift(1);
  if (last_page !== 1) range.push(last_page);

  return (
    <nav className="pagination">
      <button
        className="page-btn"
        onClick={() => onPageChange(current_page - 1)}
        disabled={current_page === 1}
      >
        <ChevronLeft size={16} />
      </button>

      {range.map((page, i) =>
        page === '...' ? (
          <span key={`ellipsis-${i}`} className="page-ellipsis">…</span>
        ) : (
          <button
            key={page}
            className={`page-btn ${page === current_page ? 'active' : ''}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        )
      )}

      <button
        className="page-btn"
        onClick={() => onPageChange(current_page + 1)}
        disabled={current_page === last_page}
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
