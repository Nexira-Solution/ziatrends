'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Shirt, Sparkles, Moon, Heart, Flower2, ChevronLeft, ChevronRight } from 'lucide-react';
import { LotusDivider } from '@/components/Decor';

const ARTWORK = [
  { test: /saree|sari/i, src: '/images/categories/sarees.jpg', Icon: Sparkles },
  { test: /churidar|salwar|suit|dress/i, src: '/images/categories/churidars.jpg', Icon: Shirt },
  { test: /kurti|kurta|top|umbrella/i, src: '/images/categories/kurtis.jpg', Icon: Shirt },
  { test: /nighty|night|sleep|lounge/i, src: '/images/categories/nighties.jpg', Icon: Moon },
  { test: /inner|lingerie|bra|panty|combo|2-piece/i, src: '/images/categories/inners.jpg', Icon: Heart },
  { test: /fragrance|perfume|scent/i, src: '/images/categories/fragrances.jpg', Icon: Flower2 },
];
const CYCLE = ARTWORK.map((a) => a.src);

const DEFAULTS = [
  { _id: 'd1', name: 'Sarees', slug: 'sarees' },
  { _id: 'd2', name: 'Churidars', slug: 'churidars' },
  { _id: 'd3', name: 'Kurtis', slug: 'kurtis' },
  { _id: 'd4', name: 'Nighties', slug: 'nighties' },
  { _id: 'd5', name: 'Inners', slug: 'inners' },
  { _id: 'd6', name: 'Fragrances', slug: 'fragrances' },
];

export default function CategoryShowcase({ categories = [] }) {
  const list = useMemo(() => {
    const base = categories.length ? categories.slice(0, 10) : DEFAULTS;
    return base.map((c, i) => {
      const art = ARTWORK.find((a) => a.test.test(`${c.name} ${c.slug}`));
      return {
        id: String(c._id),
        name: c.name,
        slug: c.slug,
        image: c.image || art?.src || CYCLE[i % CYCLE.length],
        Icon: art?.Icon || Shirt,
        remote: !!c.image && /^https?:/i.test(c.image),
      };
    });
  }, [categories]);

  const n = list.length;

  const displayList = useMemo(() => {
    if (!list.length) return [];
    return [...list, ...list, ...list].map((item, idx) => ({
      ...item,
      uniqueKey: `${item.id}-${idx}`,
      originalIndex: idx % list.length,
      setIndex: Math.floor(idx / list.length),
    }));
  }, [list]);

  const [active, setActive] = useState(Math.min(2, n - 1));
  const [isInteracting, setIsInteracting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const railRef = useRef(null);
  const itemRefs = useRef([]);
  const ticking = useRef(false);
  const setWidthRef = useRef(0);
  const resumeTimeoutRef = useRef(null);

  const isMouseDownRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);
  const hasMovedRef = useRef(false);

  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail || n === 0) return 0;
    const el0 = itemRefs.current[0];
    const elN = itemRefs.current[n];
    if (el0 && elN) {
      const setW = elN.offsetLeft - el0.offsetLeft;
      setWidthRef.current = setW;
      return setW;
    }
    return 0;
  }, [n]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || n === 0) return;

    const timer = setTimeout(() => {
      measure();
      const activeEl = itemRefs.current[n + active];
      if (activeEl && rail) {
        rail.scrollLeft = activeEl.offsetLeft - (rail.clientWidth - activeEl.offsetWidth) / 2;
      }
    }, 60);

    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', measure);
    };
  }, [n, active, measure]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const scheduleResume = useCallback(() => {
    if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    resumeTimeoutRef.current = setTimeout(() => {
      setIsInteracting(false);
    }, 3000);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || n < 2) return;

    let animationFrameId;
    let lastTime = null;
    const speed = 32;

    const step = (time) => {
      if (!lastTime) lastTime = time;
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      const rail = railRef.current;
      if (rail && !isInteracting && !isHovered) {
        const singleSetWidth = setWidthRef.current;
        rail.scrollLeft += speed * delta;
        if (singleSetWidth > 0 && rail.scrollLeft >= singleSetWidth * 2) {
          rail.scrollLeft -= singleSetWidth;
        }
      }

      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isInteracting, isHovered, prefersReducedMotion, n]);

  const onScroll = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const singleSetWidth = setWidthRef.current;
    if (singleSetWidth > 0) {
      if (rail.scrollLeft >= singleSetWidth * 2) {
        rail.scrollLeft -= singleSetWidth;
      } else if (rail.scrollLeft < singleSetWidth * 0.5) {
        rail.scrollLeft += singleSetWidth;
      }
    }

    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      const mid = rail.scrollLeft + rail.clientWidth / 2;
      let bestOriginal = 0;
      let bestDist = Infinity;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          bestOriginal = idx % n;
        }
      });

      setActive(bestOriginal);
    });
  }, [n]);

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    const rail = railRef.current;
    if (!rail) return;
    isMouseDownRef.current = true;
    hasMovedRef.current = false;
    dragStartXRef.current = e.pageX;
    dragStartScrollLeftRef.current = rail.scrollLeft;
    setIsInteracting(true);
  };

  const handleMouseMove = (e) => {
    if (!isMouseDownRef.current) return;
    const rail = railRef.current;
    if (!rail) return;
    const dx = e.pageX - dragStartXRef.current;
    if (Math.abs(dx) > 5) hasMovedRef.current = true;
    rail.scrollLeft = dragStartScrollLeftRef.current - dx;
  };

  const handleMouseUp = () => {
    if (!isMouseDownRef.current) return;
    isMouseDownRef.current = false;
    setTimeout(() => { hasMovedRef.current = false; }, 120);
    scheduleResume();
  };

  const handleTouchStart = (e) => {
    setIsInteracting(true);
    hasMovedRef.current = false;
    dragStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    if (Math.abs(e.touches[0].clientX - dragStartXRef.current) > 6) {
      hasMovedRef.current = true;
    }
  };

  const handleTouchEnd = () => {
    setTimeout(() => { hasMovedRef.current = false; }, 120);
    scheduleResume();
  };

  const handleCardClick = (e) => {
    if (hasMovedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleNext = () => {
    const rail = railRef.current;
    if (!rail) return;
    setIsInteracting(true);
    const cardWidth = itemRefs.current[0]?.offsetWidth || 220;
    rail.scrollBy({ left: cardWidth + 24, behavior: 'smooth' });
    scheduleResume();
  };

  const handlePrev = () => {
    const rail = railRef.current;
    if (!rail) return;
    setIsInteracting(true);
    const cardWidth = itemRefs.current[0]?.offsetWidth || 220;
    rail.scrollBy({ left: -(cardWidth + 24), behavior: 'smooth' });
    scheduleResume();
  };

  const goTo = (i) => {
    setActive(i);
    setIsInteracting(true);
    const rail = railRef.current;
    const targetEl = itemRefs.current[n + i];
    if (targetEl && rail) {
      rail.scrollTo({
        left: targetEl.offsetLeft - (rail.clientWidth - targetEl.offsetWidth) / 2,
        behavior: 'smooth',
      });
    }
    scheduleResume();
  };

  return (
    <section
      className="relative overflow-hidden py-16 sm:py-24 bg-white border-b border-[#EDE7E8]"
      aria-labelledby="shop-by-category"
    >
      {/* Editorial Section Header */}
      <div className="relative z-10 text-center px-4">
        <span className="section-eyebrow block mb-2">Curated Wardrobe</span>
        <h2
          id="shop-by-category"
          className="font-heading font-bold text-3xl sm:text-5xl leading-[1.08] text-[#262025]"
        >
          Shop by <span className="text-[#871C45]">Category</span>
        </h2>
        <LotusDivider className="mt-4" />
        <p className="mt-3 text-sm sm:text-base text-[#777078] max-w-md mx-auto">
          Discover timeless silhouettes crafted for celebrations and everyday grace.
        </p>
      </div>

      {/* Arched Editorial Carousel */}
      <div className="relative z-10 mt-10 sm:mt-14 group/carousel">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous category"
          className="hidden md:flex absolute left-3 lg:left-7 top-[44%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white hover:bg-[#F9EFF3] text-[#871C45] shadow-[0_8px_24px_rgba(40,20,30,0.08)] border border-[#EDE7E8] hover:border-[#D5A64A] items-center justify-center transition-all cursor-pointer select-none"
        >
          <ChevronLeft size={20} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next category"
          className="hidden md:flex absolute right-3 lg:right-7 top-[44%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white hover:bg-[#F9EFF3] text-[#871C45] shadow-[0_8px_24px_rgba(40,20,30,0.08)] border border-[#EDE7E8] hover:border-[#D5A64A] items-center justify-center transition-all cursor-pointer select-none"
        >
          <ChevronRight size={20} strokeWidth={1.75} />
        </button>

        <div
          ref={railRef}
          onScroll={onScroll}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            handleMouseUp();
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="no-scrollbar overflow-x-auto select-none pb-8 pt-4 cursor-grab active:cursor-grabbing"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="flex items-start w-max px-6 sm:px-12">
            <ul className="relative flex items-start gap-5 sm:gap-7 w-max">
              {displayList.map((c, i) => {
                const isActive = c.originalIndex === active;

                return (
                  <li
                    key={c.uniqueKey}
                    ref={(el) => (itemRefs.current[i] = el)}
                    className={`shrink-0 relative ${isActive ? 'z-20' : 'z-10'}`}
                    onMouseEnter={() => setActive(c.originalIndex)}
                  >
                    <Link
                      href={`/products?category=${c.slug}`}
                      onClick={handleCardClick}
                      aria-label={`Shop ${c.name}`}
                      className={`group block w-[176px] sm:w-[216px] lg:w-[232px] select-none transition-all duration-300 ${isActive ? '-translate-y-1.5' : 'hover:-translate-y-1'
                        }`}
                    >
                      {/* Arched Image Frame */}
                      <div
                        className={`relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[14px] bg-[#FBF8F8] border transition-all duration-300 p-1.5 ${isActive
                          ? 'border-[#D5A64A] shadow-[0_14px_34px_-12px_rgba(135,28,69,0.18)]'
                          : 'border-[#EDE7E8] group-hover:border-[#D5A64A]/80 shadow-[0_6px_20px_rgba(40,20,30,0.04)]'
                          }`}
                      >
                        <div className="relative w-full h-full overflow-hidden rounded-t-[999px] rounded-b-[10px]">
                          {c.remote ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={c.image}
                              alt={`${c.name} collection`}
                              loading="lazy"
                              className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                            />
                          ) : (
                            <Image
                              src={c.image}
                              alt={`${c.name} collection`}
                              fill
                              sizes="(max-width:640px) 176px, 232px"
                              className="object-cover object-top transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                            />
                          )}
                        </div>
                      </div>

                      {/* Clean Uppercase Label */}
                      <div className="mt-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center gap-1.5 text-[12px] sm:text-[13px] uppercase tracking-[0.2em] font-semibold transition-colors ${isActive ? 'text-[#871C45]' : 'text-[#262025] group-hover:text-[#871C45]'
                            }`}
                        >
                          {c.name}
                        </span>
                        <span
                          className={`block mx-auto mt-1.5 h-[1.5px] rounded-full transition-all duration-300 ${isActive ? 'w-10 bg-[#D5A64A]' : 'w-4 bg-[#EDE7E8] group-hover:w-8 group-hover:bg-[#D5A64A]'
                            }`}
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-2 mt-2" role="tablist" aria-label="Featured category">
          {list.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={c.name}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${i === active ? 'w-7 bg-[#871C45]' : 'w-1.5 bg-[#EDE7E8] hover:bg-[#D5A64A]'
                }`}
            />
          ))}
        </div>

        {/* Explore Button */}
        <div className="mt-10 flex justify-center px-4">
          <Link
            href="/products"
            className="btn-secondary group text-xs sm:text-[13px] uppercase tracking-[0.16em]"
          >
            <span>Explore All Categories</span>
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
