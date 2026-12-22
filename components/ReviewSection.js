'use client';

import Image from 'next/image';
import { Star, ChevronLeft, ChevronRight, X, ZoomIn, Quote, CheckCircle } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import { LotusDivider } from '@/components/Decor';

export default function ReviewSection({ reviews = [] }) {
  const scrollerRef = useRef(null);
  const [lightbox, setLightbox] = useState(null);

  const displayReviews = Array.isArray(reviews) ? reviews : [];
  if (displayReviews.length === 0) return null;

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => e.key === 'Escape' && setLightbox(null);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox]);

  const scrollByAmount = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = el.querySelector('[data-review-card]')?.offsetWidth || 320;
    el.scrollBy({ left: dir * (cardWidth + 24), behavior: 'smooth' });
  };

  return (
    <section className="py-16 sm:py-24 bg-white border-t border-[#EDE7E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col items-center text-center mb-12">
          <span className="section-eyebrow mb-2">Patron Stories</span>
          <h2 className="font-heading text-3xl sm:text-5xl font-bold text-[#262025] tracking-tight">
            Words of <span className="text-[#871C45]">Appreciation</span>
          </h2>
          <LotusDivider className="mt-4" />
          <p className="text-sm text-[#777078] max-w-md mt-3">
            Genuine experiences shared by our valued patrons across India.
          </p>

          <div className="hidden sm:flex items-center gap-2 mt-6">
            <button
              onClick={() => scrollByAmount(-1)}
              className="w-10 h-10 rounded-full flex items-center justify-center border border-[#EDE7E8] bg-white text-[#871C45] hover:border-[#D5A64A] hover:bg-[#F9EFF3] transition-colors"
              aria-label="Previous Testimonials"
            >
              <ChevronLeft size={17} strokeWidth={1.6} />
            </button>
            <button
              onClick={() => scrollByAmount(1)}
              className="w-10 h-10 rounded-full flex items-center justify-center border border-[#EDE7E8] bg-white text-[#871C45] hover:border-[#D5A64A] hover:bg-[#F9EFF3] transition-colors"
              aria-label="Next Testimonials"
            >
              <ChevronRight size={17} strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-4 px-1"
        >
          {displayReviews.map((r) => {
            const rating = Math.min(Math.max(r.rating || 5, 1), 5);
            const customerName = r.customer?.name || r.customerName || 'Verified Patron';
            const productName = r.product?.name || r.productName || '';
            const images = r.images || [];

            return (
              <div
                key={r._id}
                data-review-card
                className="shrink-0 w-[290px] sm:w-[350px] snap-start bg-white rounded-[16px] p-6 border border-[#EDE7E8] shadow-[0_6px_24px_rgba(40,20,30,0.04)] flex flex-col justify-between hover:border-[#D5A64A]/70 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i < rating ? 'text-[#D5A64A] fill-[#D5A64A]' : 'text-[#EDE7E8]'}
                        />
                      ))}
                    </div>
                    <Quote size={18} className="text-[#D5A64A]/50" />
                  </div>

                  {r.title && (
                    <h3 className="font-heading font-semibold text-sm sm:text-base text-[#262025] mb-1.5 leading-snug">
                      &ldquo;{r.title}&rdquo;
                    </h3>
                  )}
                  <p className="text-xs sm:text-[13.5px] text-[#777078] leading-relaxed line-clamp-4">
                    {r.comment}
                  </p>

                  {productName && (
                    <span className="inline-block mt-3 text-[10px] uppercase tracking-[0.12em] text-[#871C45] bg-[#F9EFF3] border border-[#871C45]/10 px-2.5 py-0.5 rounded-full font-semibold">
                      {productName}
                    </span>
                  )}

                  {images.length > 0 && (
                    <div className="flex gap-2 mt-4 pt-3 border-t border-[#F1EBED]">
                      {images.slice(0, 3).map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLightbox(img)}
                          className="relative w-12 h-12 rounded-[8px] overflow-hidden border border-[#EDE7E8] group cursor-pointer shrink-0"
                          aria-label="Enlarge review photo"
                        >
                          <Image
                            src={img}
                            alt="Customer review photo"
                            fill
                            sizes="48px"
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-[#262025]/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <ZoomIn size={12} className="text-white" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-[#F1EBED] flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-[#262025] block">{customerName}</span>
                    <span className="text-[11px] text-[#777078] block mt-0.5">
                      {r.city || 'Verified Buyer'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10.5px] text-[#287C51] font-medium bg-[#F4FAF6] px-2.5 py-0.5 rounded-full border border-[#287C51]/20">
                    <CheckCircle size={11} />
                    <span>Verified</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
          style={{ background: 'rgba(25,15,20,0.65)' }}
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-xl w-full max-h-[85vh] aspect-square rounded-[16px] overflow-hidden bg-white border border-[#EDE7E8] p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightbox}
              alt="Enlarged review photo"
              fill
              sizes="80vw"
              className="object-contain"
            />
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white hover:bg-[#F9EFF3] text-[#871C45] border border-[#EDE7E8] flex items-center justify-center transition-colors shadow-sm"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
