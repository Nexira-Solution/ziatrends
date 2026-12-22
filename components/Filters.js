'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  X,
  ChevronDown,
  Check,
} from 'lucide-react';
import CustomDropdown from './CustomDropdown';

function FilterAccordion({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#F1ECEE] py-4 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-left group"
      >
        <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#292329] group-hover:text-[#871C45] transition-colors">
          {title}
        </span>
        <ChevronDown
          size={15}
          strokeWidth={1.75}
          className={`text-[#777078] transition-transform duration-200 ${open ? 'rotate-180 text-[#871C45]' : ''}`}
        />
      </button>
      {open && <div className="mt-3 space-y-1.5">{children}</div>}
    </div>
  );
}

export default function Filters({
  categories = [],
  currentCategory = 'all',
  currentArrival = 'all',
  currentSort = 'newest',
  sort,
  onSortChange,
  total = 0,
  variant = 'toolbar', // 'toolbar' | 'sidebar'
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Lock background page scroll while mobile filter drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key === 'sort' && value === 'newest') {
      params.delete('sort');
    }
    params.set('page', '1');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleReset = () => {
    router.push(pathname);
    setDrawerOpen(false);
  };

  // Single-sort toolbar mode for category pages
  if (categories.length === 0) {
    const activeSort = sort || currentSort;
    const handleSort = (v) => {
      if (typeof onSortChange === 'function') {
        onSortChange(v);
      } else {
        updateParam('sort', v);
      }
    };

    return (
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 py-3.5 px-4 mb-6 rounded-[12px] bg-white border border-[#EDE7E8] relative z-20">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#871C45] font-semibold">
          <SlidersHorizontal size={14} strokeWidth={1.75} className="text-[#871C45]" />
          <span>Sort Collection</span>
        </div>
        <div className="w-full sm:w-56">
          <CustomDropdown
            options={[
              { value: 'newest', label: 'Newest Arrivals' },
              { value: 'bestselling', label: 'Best Sellers' },
              { value: 'priceLow', label: 'Price: Low to High' },
              { value: 'priceHigh', label: 'Price: High to Low' },
            ]}
            value={activeSort}
            onChange={handleSort}
          />
        </div>
      </div>
    );
  }

  const hasActiveFilters =
    currentCategory !== 'all' ||
    currentArrival !== 'all' ||
    (currentSort !== 'newest' && currentSort !== 'recommended');

  const activeFilterCount = [
    currentCategory !== 'all',
    currentArrival !== 'all',
  ].filter(Boolean).length;

  const sortOptions = [
    { value: 'newest', label: 'Recommended' },
    { value: 'priceLow', label: 'Price: Low to High' },
    { value: 'priceHigh', label: 'Price: High to Low' },
    { value: 'popular', label: 'Most Popular' },
  ];

  const categoryName = categories.find((c) => c.slug === currentCategory)?.name || currentCategory;

  const FilterGroupsContent = (
    <div>
      <FilterAccordion title="Categories" defaultOpen>
        <button
          type="button"
          onClick={() => { updateParam('category', 'all'); setDrawerOpen(false); }}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] transition-colors ${
            currentCategory === 'all'
              ? 'bg-[#F8EDF1] text-[#871C45] font-semibold'
              : 'text-[#292329] hover:bg-[#FAF8F9]'
          }`}
        >
          <span
            className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
              currentCategory === 'all'
                ? 'bg-[#871C45] border-[#871C45] text-white'
                : 'bg-white border-[#E7DEE2]'
            }`}
          >
            {currentCategory === 'all' && <Check size={11} strokeWidth={3} />}
          </span>
          <span className="truncate">All Categories</span>
        </button>

        {categories.map((c) => {
          const active = currentCategory === c.slug;
          return (
            <button
              key={c._id || c.slug}
              type="button"
              onClick={() => { updateParam('category', c.slug); setDrawerOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] transition-colors ${
                active
                  ? 'bg-[#F8EDF1] text-[#871C45] font-semibold'
                  : 'text-[#292329] hover:bg-[#FAF8F9]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                  active
                    ? 'bg-[#871C45] border-[#871C45] text-white'
                    : 'bg-white border-[#E7DEE2]'
                }`}
              >
                {active && <Check size={11} strokeWidth={3} />}
              </span>
              <span className="truncate">{c.name}</span>
            </button>
          );
        })}
      </FilterAccordion>

      <FilterAccordion title="Arrivals" defaultOpen>
        {[
          { value: 'all', label: 'All Products' },
          { value: 'new', label: 'New Arrivals' },
        ].map((opt) => {
          const active = currentArrival === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => { updateParam('arrival', opt.value); setDrawerOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] transition-colors ${
                active
                  ? 'bg-[#F8EDF1] text-[#871C45] font-semibold'
                  : 'text-[#292329] hover:bg-[#FAF8F9]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                  active
                    ? 'bg-[#871C45] border-[#871C45] text-white'
                    : 'bg-white border-[#E7DEE2]'
                }`}
              >
                {active && <Check size={11} strokeWidth={3} />}
              </span>
              <span className="truncate flex items-center gap-1.5">
                {opt.value === 'new' && <Sparkles size={12} className="text-[#D5A64A]" />}
                {opt.label}
              </span>
            </button>
          );
        })}
      </FilterAccordion>
    </div>
  );

  // Desktop sticky sidebar variant
  if (variant === 'sidebar') {
    return (
      <aside className="hidden lg:block w-[260px] shrink-0">
        <div className="sticky top-28 bg-white border-r border-[#EDE7E8] pr-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#EDE7E8]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#871C45]">
              <SlidersHorizontal size={15} strokeWidth={1.75} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#871C45] text-white">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="text-[11px] font-semibold text-[#777078] hover:text-[#871C45] transition-colors flex items-center gap-1"
              >
                <RotateCcw size={11} />
                <span>Clear</span>
              </button>
            )}
          </div>

          {FilterGroupsContent}
        </div>
      </aside>
    );
  }

  // Horizontal toolbar + active chips + mobile full-height slide-in drawer
  return (
    <>
      <div className="mb-6 pb-4 border-b border-[#EDE7E8] relative z-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Mobile filter button + Desktop result count */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={`lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] border text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                activeFilterCount > 0
                  ? 'bg-[#871C45] border-[#871C45] text-white'
                  : 'bg-white border-[#EDE7E8] text-[#292329] hover:border-[#871C45] hover:text-[#871C45]'
              }`}
            >
              <SlidersHorizontal size={14} strokeWidth={1.75} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white text-[#871C45] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <p className="text-xs sm:text-[13px] text-[#777078]">
              Showing <strong className="text-[#292329] font-semibold">{total}</strong>{' '}
              {total === 1 ? 'piece' : 'pieces'}
            </p>
          </div>

          {/* Sort dropdown */}
          <div className="w-48 sm:w-56 ml-auto">
            <CustomDropdown
              options={sortOptions}
              value={currentSort}
              onChange={(val) => updateParam('sort', val)}
            />
          </div>
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mt-3.5 pt-3 border-t border-[#F1ECEE]">
            {currentCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#F8EDF1] text-[#871C45]">
                <span>{categoryName}</span>
                <button
                  type="button"
                  onClick={() => updateParam('category', 'all')}
                  className="hover:text-[#681332] p-0.5"
                  aria-label="Remove category filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentArrival === 'new' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#F8EDF1] text-[#871C45]">
                <Sparkles size={11} className="text-[#D5A64A]" />
                <span>New Arrivals</span>
                <button
                  type="button"
                  onClick={() => updateParam('arrival', 'all')}
                  className="hover:text-[#681332] p-0.5"
                  aria-label="Remove arrival filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentSort !== 'newest' && currentSort !== 'recommended' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#F8EDF1] text-[#871C45]">
                <span>{sortOptions.find((s) => s.value === currentSort)?.label || currentSort}</span>
                <button
                  type="button"
                  onClick={() => updateParam('sort', 'newest')}
                  className="hover:text-[#681332] p-0.5"
                  aria-label="Reset sort"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-[#871C45] hover:underline ml-auto"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Mobile Full-Height Slide-In Filter Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-[70] flex" role="dialog" aria-modal="true" aria-label="Filters">
          <div
            className="fixed inset-0 zia-modal-overlay"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative ml-auto w-[86%] max-w-sm h-full bg-white flex flex-col border-l border-[#EDE7E8] shadow-[0_20px_50px_rgba(41,35,41,0.18)] animate-fade-in">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#EDE7E8] shrink-0">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-[#871C45]" />
                <span className="font-heading font-bold text-lg text-[#292329]">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F8EDF1] text-[#871C45]">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F8EDF1] text-[#777078] hover:text-[#871C45]"
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Filter Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {FilterGroupsContent}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#EDE7E8] bg-white grid grid-cols-2 gap-3 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="btn-secondary text-xs uppercase tracking-[0.12em] py-3 px-4"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="btn-primary text-xs uppercase tracking-[0.12em] py-3 px-4"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
