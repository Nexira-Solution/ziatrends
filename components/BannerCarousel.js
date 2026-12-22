'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Hero from '@/components/home/Hero';

export default function BannerCarousel({ banners = [], watchHref }) {
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0]));
  const count = banners?.length || 0;

  useEffect(() => {
    if (count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(t);
  }, [count]);

  useEffect(() => {
    if (!count) return;
    setSeen((prev) => {
      const next = new Set(prev);
      next.add(index);
      next.add((index + 1) % count);
      return next;
    });
  }, [index, count]);

  if (!count) return <Hero watchHref={watchHref} />;

  const activeBanner = banners[index];

  return (
    <section className="relative w-full bg-white border-b border-[#EDE7E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5">
        {/* Rounded Hero Banner Frame (all screen sizes) */}
        <div className="relative w-full overflow-hidden rounded-[16px] sm:rounded-[24px] border border-[#EDE7E8] shadow-[0_12px_36px_-18px_rgba(41,35,41,0.16)] bg-[#FAF8F9]">
          <div className="relative w-full grid">
            {banners.map((b, i) => {
              const isActive = i === index;
              const isFirst = i === 0;
              const shouldLoad = isActive || seen.has(i);

              return (
                <Link
                  key={b._id}
                  href={b.link || '#'}
                  className={`col-start-1 row-start-1 block w-full transition-opacity duration-700 ease-in-out ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  } ${!b.link ? 'cursor-default' : 'cursor-pointer'}`}
                  tabIndex={isActive ? 0 : -1}
                  aria-hidden={!isActive}
                >
                  {shouldLoad && (
                    <div className="relative w-full">
                      <img
                        src={b.image}
                        alt={b.title || 'ZIA TRENDS Luxury Fashion Collection'}
                        loading={isFirst ? 'eager' : 'lazy'}
                        fetchPriority={isFirst ? 'high' : 'auto'}
                        decoding={isFirst ? 'sync' : 'async'}
                        className="block w-full h-auto sm:h-[74vh] sm:min-h-[420px] sm:max-h-[700px] object-cover object-top"
                      />
                      {b.title && (
                        <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#262025]/45 via-transparent to-transparent pointer-events-none" />
                      )}

                      {b.title && (
                        <div className="hidden sm:block absolute bottom-10 left-10 lg:left-14 z-20 max-w-lg text-white space-y-1.5">
                          <span className="text-[10.5px] tracking-[0.26em] uppercase font-semibold text-[#F1D79B] drop-shadow-sm">
                            Featured Collection
                          </span>
                          <h2 className="text-3xl lg:text-5xl font-bold drop-shadow-md">
                            {b.title}
                          </h2>
                        </div>
                      )}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Prev / Next arrows — vertically centered on the image only */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + count) % count)}
                className="absolute left-2.5 sm:left-5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-white/90 hover:bg-white text-[#871C45] shadow-md border border-[#EDE7E8] hover:border-[#D5A64A] transition-all z-20"
                aria-label="Previous Slide"
              >
                <ChevronLeft size={16} className="sm:w-[18px] sm:h-[18px]" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % count)}
                className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-white/90 hover:bg-white text-[#871C45] shadow-md border border-[#EDE7E8] hover:border-[#D5A64A] transition-all z-20"
                aria-label="Next Slide"
              >
                <ChevronRight size={16} className="sm:w-[18px] sm:h-[18px]" strokeWidth={2} />
              </button>

              {/* Desktop dots overlaid inside the bottom of the rounded banner */}
              <div className="hidden sm:flex absolute bottom-5 left-1/2 -translate-x-1/2 items-center gap-2 z-20 bg-white/85 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[#EDE7E8]">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIndex(i)}
                    className="rounded-full transition-all duration-300"
                    style={{
                      height: '4px',
                      width: i === index ? '24px' : '8px',
                      background: i === index ? '#871C45' : '#D5A64A',
                      opacity: i === index ? 1 : 0.45,
                    }}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Mobile content cleanly below the banner image (only when title exists) */}
        {activeBanner?.title && (
          <div className="sm:hidden pt-3 px-1 text-center space-y-1">
            <span className="text-[10px] tracking-[0.24em] uppercase font-semibold text-[#AE7C28] block">
              Featured Collection
            </span>
            <h2 className="text-lg font-bold text-[#292329] leading-snug">
              {activeBanner.title}
            </h2>
          </div>
        )}

        {/* Mobile dots cleanly below the title — zero overlap */}
        {count > 1 && (
          <div className="flex sm:hidden items-center justify-center gap-2 pt-3">
            {banners.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                className="rounded-full transition-all duration-300"
                style={{
                  height: '5px',
                  width: i === index ? '22px' : '8px',
                  background: i === index ? '#871C45' : '#D5A64A',
                  opacity: i === index ? 1 : 0.4,
                }}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
