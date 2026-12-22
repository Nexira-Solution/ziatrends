import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function getPageNumbers(current, total) {
  const delta = 1;
  const range = [];
  const pages = [];

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      range.push(i);
    }
  }

  let prev;
  for (const i of range) {
    if (prev !== undefined && i - prev > 1) pages.push('...');
    pages.push(i);
    prev = i;
  }
  return pages;
}

export default function Pagination({ currentPage, totalPages, basePath, buildHref }) {
  if (totalPages <= 1) return null;

  const pageNumbers = getPageNumbers(currentPage, totalPages);
  const hrefFor = (page) =>
    typeof buildHref === 'function' ? buildHref(page) : `${basePath}?page=${page}`;

  const baseBtn =
    'min-w-[38px] h-[38px] px-2.5 inline-flex items-center justify-center rounded-[10px] text-[13px] font-medium transition-colors';

  return (
    <nav aria-label="Product pagination" className="mt-14 flex items-center justify-center gap-2 flex-wrap">
      {currentPage > 1 ? (
        <Link
          href={hrefFor(currentPage - 1)}
          prefetch={false}
          className={`${baseBtn} bg-white border border-[#EDE7E8] text-[#292329] hover:border-[#871C45] hover:text-[#871C45]`}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} strokeWidth={1.75} />
        </Link>
      ) : (
        <span
          className={`${baseBtn} bg-white border border-[#EDE7E8] text-[#A19AA0] opacity-50 cursor-not-allowed`}
          aria-hidden="true"
        >
          <ChevronLeft size={16} strokeWidth={1.75} />
        </span>
      )}

      {pageNumbers.map((p, idx) =>
        p === '...' ? (
          <span key={`ellipsis-${idx}`} className="text-sm px-1 text-[#A19AA0]">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            prefetch={false}
            aria-current={p === currentPage ? 'page' : undefined}
            className={`${baseBtn} ${
              p === currentPage
                ? 'bg-[#871C45] border border-[#871C45] text-white font-semibold'
                : 'bg-white border border-[#EDE7E8] text-[#292329] hover:border-[#D5A64A] hover:text-[#871C45]'
            }`}
          >
            {p}
          </Link>
        )
      )}

      {currentPage < totalPages ? (
        <Link
          href={hrefFor(currentPage + 1)}
          prefetch={false}
          className={`${baseBtn} bg-white border border-[#EDE7E8] text-[#292329] hover:border-[#871C45] hover:text-[#871C45]`}
          aria-label="Next page"
        >
          <ChevronRight size={16} strokeWidth={1.75} />
        </Link>
      ) : (
        <span
          className={`${baseBtn} bg-white border border-[#EDE7E8] text-[#A19AA0] opacity-50 cursor-not-allowed`}
          aria-hidden="true"
        >
          <ChevronRight size={16} strokeWidth={1.75} />
        </span>
      )}
    </nav>
  );
}
