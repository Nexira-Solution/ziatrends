'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, ArrowRight, X } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { LotusDivider } from '@/components/Decor';

function SearchResults() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get('q') || '';
  const [input, setInput] = useState(q);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setInput(q);
  }, [q]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [q]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = input.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  }

  return (
    <div className="bg-white min-h-[70vh] py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Search Header & Large Luxury Search Input */}
        <header className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="section-eyebrow block mb-2">Find Your Style</span>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#292329]">
            Search <span className="text-[#871C45]">Results</span>
          </h1>
          <LotusDivider className="mt-4 mb-6" />

          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search
              size={18}
              strokeWidth={1.75}
              className="absolute left-4 text-[#871C45] pointer-events-none"
            />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search sarees, kurtis, salwar sets, nighties..."
              className="zia-input w-full h-12 sm:h-14 pl-12 pr-24 text-sm sm:text-base shadow-[0_6px_20px_rgba(41,35,41,0.04)]"
            />
            {input && (
              <button
                type="button"
                onClick={() => setInput('')}
                className="absolute right-[84px] sm:right-[98px] p-1.5 text-[#777078] hover:text-[#871C45]"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-2 h-8 sm:h-10 px-4 sm:px-5 rounded-[8px] bg-[#871C45] hover:bg-[#681332] text-white text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
            >
              Search
            </button>
          </form>

          {!loading && (
            <p className="mt-4 text-xs sm:text-sm text-[#777078]">
              {q ? (
                <>
                  Showing <strong className="text-[#292329] font-semibold">{products.length}</strong>{' '}
                  {products.length === 1 ? 'result' : 'results'} for{' '}
                  <span className="text-[#871C45] font-medium">&ldquo;{q}&rdquo;</span>
                </>
              ) : (
                <>
                  Showing <strong className="text-[#292329] font-semibold">{products.length}</strong>{' '}
                  {products.length === 1 ? 'piece' : 'pieces'}
                </>
              )}
            </p>
          )}
        </header>

        {/* Loading Skeletons matching 4:5 card proportions */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-[12px] overflow-hidden border border-[#EDE7E8] bg-white"
              >
                <div className="aspect-[4/5] bg-[#FAF8F9] animate-pulse" />
                <div className="p-3.5 space-y-2 border-t border-[#F1ECEE]">
                  <div className="h-4 w-3/4 bg-[#FAF8F9] rounded animate-pulse" />
                  <div className="h-3 w-1/3 bg-[#FAF8F9] rounded animate-pulse" />
                  <div className="h-4 w-1/2 bg-[#FAF8F9] rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && products.length === 0 && (
          <div className="py-20 text-center bg-white rounded-[16px] border border-[#EDE7E8] p-8 max-w-lg mx-auto">
            <div className="w-14 h-14 rounded-full bg-[#F8EDF1] flex items-center justify-center mx-auto mb-4 text-[#871C45]">
              <Search size={24} strokeWidth={1.6} />
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#292329]">
              Nothing Here <span className="text-[#871C45]">Just Yet.</span>
            </h2>
            <p className="text-sm text-[#777078] mt-2 max-w-xs mx-auto leading-relaxed">
              We couldn&rsquo;t find any designs matching &ldquo;{q}&rdquo;. Explore other collections to discover your next favourite style.
            </p>
            <Link
              href="/products"
              className="mt-6 btn-primary text-xs uppercase tracking-[0.14em]"
            >
              <span>Explore Collections</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {/* Product Grid */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white min-h-[60vh] flex items-center justify-center text-xs uppercase tracking-[0.18em] text-[#777078]">
          Loading results…
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
