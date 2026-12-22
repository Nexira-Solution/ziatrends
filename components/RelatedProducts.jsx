'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import { LotusDivider } from '@/components/Decor';

/**
 * "You May Also Love." rail: shows up to 4 related products.
 * `items` must already be card-shaped (see lib/cardProduct.js).
 */
export default function RelatedProducts({
  items = [],
  title = 'You May Also Love.',
  subtitle = 'Handpicked pieces curated to complement your selection',
  viewAllHref = '/products',
}) {
  const displayItems = (items || []).slice(0, 4);

  if (!displayItems.length) return null;

  return (
    <section className="relative mt-16 sm:mt-24 pt-12 border-t border-[#EDE7E8]" aria-labelledby="related-title">
      <Reveal className="text-center">
        <span className="section-eyebrow block mb-2">Curated For You</span>
        <h2 id="related-title" className="font-heading font-bold text-3xl sm:text-4xl text-[#292329]">
          {title}
        </h2>
        <LotusDivider className="mt-3" />
        <p className="mt-2.5 text-sm text-[#777078] max-w-md mx-auto">{subtitle}</p>
      </Reveal>

      <div className="relative mt-10">
        <div className="no-scrollbar flex gap-0 overflow-x-auto snap-x snap-mandatory scroll-smooth px-0 pb-6 pt-2">
          {displayItems.map((p) => (
            <div
              key={p._id}
              data-card
              className="snap-start shrink-0 basis-1/2 lg:basis-1/4"
            >
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <Link
          href={viewAllHref}
          className="btn-secondary group text-xs uppercase tracking-[0.16em]"
        >
          <span>View All Products</span>
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
