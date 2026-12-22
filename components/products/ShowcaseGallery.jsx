'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import CollectionPillBar from './CollectionPillBar';
import HeritageArchCard from '@/components/HeritageArchCard';
import { ShowcaseListRow } from './ShowcaseCard';
import { LotusDivider } from '@/components/Decor';

export default function ShowcaseGallery({
  products = [],
  categories = [],
  totalAllCount = 0,
  allThumb = '',
  currentCategory = 'all',
  currentArrival = 'all',
  currentSort = 'newest',
}) {
  const [viewMode, setViewMode] = useState('grid');

  return (
    <div>
      {/* Arched Category Thumbnail Filter Strip + New Arrivals + Sort + Grid/List Toggle */}
      <CollectionPillBar
        categories={categories}
        totalAllCount={totalAllCount}
        allThumb={allThumb}
        currentCategory={currentCategory}
        currentArrival={currentArrival}
        currentSort={currentSort}
        viewMode={viewMode}
        onViewChange={setViewMode}
      />

      {/* Empty State */}
      {products.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-[18px] border border-[#EDE7E8] p-8 max-w-lg mx-auto">
          <LotusDivider className="mb-5" />
          <h2 className="font-heading text-2xl font-bold text-[#292329]">
            Nothing Here <span className="text-[#871C45]">Just Yet.</span>
          </h2>
          <p className="text-sm text-[#777078] mt-2 leading-relaxed">
            Explore other collections to discover your next favourite style.
          </p>
          <Link href="/products" className="mt-6 btn-primary text-xs uppercase tracking-[0.14em]">
            <span>Explore Collections</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
          {products.map((p, idx) => (
            <ShowcaseListRow
              key={p._id}
              product={p}
              delayMs={Math.min(idx * 50, 350)}
            />
          ))}
        </div>
      ) : (
        /* Continuous seamless gold rod rows with exact Heritage Scalloped Arch Cards */
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-0 gap-y-6 sm:gap-y-10">
          {products.map((p) => (
            <HeritageArchCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
