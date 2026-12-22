'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { LayoutGrid, List, Sparkles, RotateCcw } from 'lucide-react';
import CustomDropdown from '@/components/CustomDropdown';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Sort by: Featured' },
  { value: 'popular', label: 'Sort by: Popular' },
  { value: 'priceLow', label: 'Price: Low to High' },
  { value: 'priceHigh', label: 'Price: High to Low' },
];

// Fallback artwork ONLY when a category in MongoDB has no image uploaded
const FALLBACK_ART = [
  { test: /saree|sari/i, src: '/images/categories/sarees.jpg' },
  { test: /churidar|salwar|suit|dress/i, src: '/images/categories/churidars.jpg' },
  { test: /kurti|kurta|top|umbrella/i, src: '/images/categories/kurtis.jpg' },
  { test: /nighty|night|sleep|lounge/i, src: '/images/categories/nighties.jpg' },
  { test: /inner|lingerie|bra|panty|combo|2-piece/i, src: '/images/categories/inners.jpg' },
  { test: /fragrance|perfume|scent/i, src: '/images/categories/fragrances.jpg' },
];

function getCatThumb(cat, fallbackIndex) {
  if (cat?.image) return cat.image;
  const hit = FALLBACK_ART.find((a) => a.test.test(`${cat?.name || ''} ${cat?.slug || ''}`));
  if (hit) return hit.src;
  return FALLBACK_ART[fallbackIndex % FALLBACK_ART.length].src;
}

export default function CollectionPillBar({
  categories = [],
  totalAllCount = 0,
  allThumb = '',
  currentCategory = 'all',
  currentArrival = 'all',
  currentSort = 'newest',
  viewMode = 'grid',
  onViewChange,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pushParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val && val !== 'all' && !(key === 'sort' && val === 'newest')) {
        params.set(key, val);
      } else {
        params.delete(key);
      }
    });
    params.delete('page');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const isAll = currentCategory === 'all' && currentArrival === 'all';
  const hasFilters = !isAll || currentSort !== 'newest';

  const pillBase =
    'shrink-0 px-4 py-1.5 rounded-full text-[12px] sm:text-[13px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap border';
  const pillActive =
    'bg-[#871C45] text-white border-[#871C45] shadow-[0_6px_16px_-6px_rgba(135,28,69,0.5)]';
  const pillIdle =
    'bg-white text-[#292329] border-[#EDE7E8] hover:border-[#D5A64A] hover:text-[#871C45]';

  const allDisplayThumb = allThumb || getCatThumb(categories[0], 0);

  return (
    <div className="mb-8 sm:mb-10 relative z-30">

      {/* ── Luxury Boutique Horizontal Category Pill Strip ── */}
      <div
        className="flex gap-2.5 sm:gap-3 justify-start lg:justify-center lg:flex-wrap overflow-x-auto no-scrollbar py-2 px-1 mb-4"
        role="tablist"
        aria-label="Filter by category"
      >
        {/* All Pill */}
        <button
          type="button"
          role="tab"
          aria-selected={currentCategory === 'all'}
          onClick={() => pushParams({ category: 'all' })}
          className={`group shrink-0 inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer focus:outline-none ${
            currentCategory === 'all'
              ? 'bg-[#871C45] border-[#871C45] text-white shadow-[0_8px_20px_-8px_rgba(135,28,69,0.55)]'
              : 'bg-white border-[#EDE7E8] text-[#292329] hover:border-[#D5A64A] hover:bg-[#FAF8F9]'
          }`}
        >
          <span
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 border-2 transition-all ${
              currentCategory === 'all'
                ? 'border-[#F1D79B]'
                : 'border-[#D5A64A]/50 group-hover:border-[#D5A64A]'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={allDisplayThumb}
              alt="All Collections"
              className="w-full h-full object-cover object-top"
            />
          </span>
          <span className="flex flex-col items-start text-left leading-tight">
            <span className="text-[13px] font-semibold whitespace-nowrap">
              All
            </span>
            <span
              className={`text-[10.5px] font-medium whitespace-nowrap ${
                currentCategory === 'all' ? 'text-[#F1D79B]' : 'text-[#777078]'
              }`}
            >
              {totalAllCount} {totalAllCount === 1 ? 'item' : 'items'}
            </span>
          </span>
        </button>

        {/* Dynamic Category Pills */}
        {categories.map((cat, idx) => {
          const active = currentCategory === cat.slug;
          const thumb = getCatThumb(cat, idx);
          const count = Number(cat.count ?? 0);

          return (
            <button
              key={cat._id || cat.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => pushParams({ category: active ? 'all' : cat.slug })}
              className={`group shrink-0 inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-all duration-200 cursor-pointer focus:outline-none ${
                active
                  ? 'bg-[#871C45] border-[#871C45] text-white shadow-[0_8px_20px_-8px_rgba(135,28,69,0.55)]'
                  : 'bg-white border-[#EDE7E8] text-[#292329] hover:border-[#D5A64A] hover:bg-[#FAF8F9]'
              }`}
            >
              <span
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 border-2 transition-all ${
                  active
                    ? 'border-[#F1D79B]'
                    : 'border-[#D5A64A]/50 group-hover:border-[#D5A64A]'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumb}
                  alt={cat.name}
                  className="w-full h-full object-cover object-top"
                />
              </span>
              <span className="flex flex-col items-start text-left leading-tight">
                <span className="text-[13px] font-semibold whitespace-nowrap">
                  {cat.name}
                </span>
                <span
                  className={`text-[10.5px] font-medium whitespace-nowrap ${
                    active ? 'text-[#F1D79B]' : 'text-[#777078]'
                  }`}
                >
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Secondary Bar: New Arrivals Pill + Reset | Sort + View Toggle ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EDE7E8]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              pushParams({
                arrival: currentArrival === 'new' ? 'all' : 'new',
              })
            }
            className={`${pillBase} inline-flex items-center gap-1.5 ${
              currentArrival === 'new' ? pillActive : pillIdle
            }`}
          >
            <Sparkles size={12} className={currentArrival === 'new' ? 'text-[#F1D79B]' : 'text-[#D5A64A]'} />
            <span>New Arrivals</span>
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={() => router.push(pathname, { scroll: false })}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[#871C45] hover:bg-[#F8EDF1] transition-colors cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          <div className="w-44 sm:w-48">
            <CustomDropdown
              options={SORT_OPTIONS}
              value={currentSort}
              onChange={(val) => pushParams({ sort: val })}
            />
          </div>

          <div
            className="flex items-center rounded-[10px] border border-[#EDE7E8] bg-white p-1 gap-1"
            role="group"
            aria-label="Toggle view mode"
          >
            <button
              type="button"
              onClick={() => onViewChange?.('grid')}
              aria-label="Exhibition grid view"
              aria-pressed={viewMode === 'grid'}
              className={`w-8 h-8 rounded-[7px] flex items-center justify-center transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#871C45] text-white'
                  : 'text-[#777078] hover:text-[#871C45] hover:bg-[#F8EDF1]'
              }`}
            >
              <LayoutGrid size={15} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => onViewChange?.('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`w-8 h-8 rounded-[7px] flex items-center justify-center transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#871C45] text-white'
                  : 'text-[#777078] hover:text-[#871C45] hover:bg-[#F8EDF1]'
              }`}
            >
              <List size={15} strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
