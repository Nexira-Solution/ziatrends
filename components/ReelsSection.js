'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play, ArrowRight } from 'lucide-react';
import { LotusDivider } from '@/components/Decor';

const isDirectVideoUrl = (url) => /\.(mp4|webm|mov)(\?.*)?$/i.test(url || '');

function ReelMedia({ reel }) {
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const canPlay = isDirectVideoUrl(reel.videoUrl);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) setShouldLoad(true);
      },
      { threshold: 0.5 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [canPlay]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (shouldLoad && isVisible) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldLoad, isVisible]);

  if (canPlay) {
    return (
      <video
        ref={videoRef}
        src={shouldLoad ? reel.videoUrl : undefined}
        poster={reel.thumbnail || undefined}
        muted
        loop
        playsInline
        preload="none"
        className="absolute inset-0 w-full h-full object-cover"
      />
    );
  }

  return (
    <Image
      src={reel.thumbnail || '/placeholder.png'}
      alt={reel.title || 'Fashion Reel'}
      fill
      sizes="(max-width: 640px) 180px, 220px"
      className="object-cover group-hover:scale-105 transition-transform duration-500"
    />
  );
}

export default function ReelsSection({ reels }) {
  if (!reels?.length) return null;

  return (
    <section className="py-16 sm:py-24 bg-white border-t border-[#EDE7E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
          <span className="section-eyebrow block mb-2">Fashion in Motion</span>
          <h2 className="font-heading text-3xl sm:text-5xl font-bold text-[#262025]">
            Shop by <span className="text-[#871C45]">Reels</span>
          </h2>
          <LotusDivider className="mt-4" />
          <p className="text-sm text-[#777078] max-w-md mx-auto mt-3">
            See our latest arrivals draped, styled, and brought to life in motion.
          </p>
        </div>

        <div className="flex gap-5 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 px-1">
          {reels.map((reel) => {
            const hasVideo = isDirectVideoUrl(reel.videoUrl);
            return (
              <div
                key={reel._id}
                className="min-w-[180px] sm:min-w-[220px] shrink-0 snap-start group"
              >
                <div className="relative aspect-[9/16] rounded-[16px] overflow-hidden border border-[#EDE7E8] group-hover:border-[#D5A64A] shadow-[0_6px_24px_rgba(40,20,30,0.06)] bg-[#FBF8F8] transition-all">
                  <ReelMedia reel={reel} />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#262025]/70 via-transparent to-transparent pointer-events-none" />

                  {/* Gold bottom progress accent */}
                  <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D5A64A]/80" />

                  {!hasVideo && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full flex items-center justify-center bg-white/95 text-[#871C45] border border-[#D5A64A]/60 shadow-md group-hover:scale-110 transition-transform">
                        <Play size={16} fill="currentColor" strokeWidth={0} className="ml-0.5" />
                      </span>
                    </div>
                  )}

                  {reel.product?.name && (
                    <div className="absolute inset-x-3.5 bottom-4 z-10">
                      <p className="text-xs font-medium text-white truncate drop-shadow-sm">
                        {reel.product.name}
                      </p>
                      {reel.product?.slug && (
                        <Link
                          href={`/product/${reel.product.slug}`}
                          className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.14em] text-[#F1D79B] hover:text-white font-semibold transition-colors"
                        >
                          <span>Shop Now</span>
                          <ArrowRight size={11} />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
