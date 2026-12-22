'use client';

import Image from 'next/image';

/**
 * Corner gold floral flourish ornament for the top corners of the receipt paper.
 */
function CornerFlourish({ flip = false }) {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 42 42"
      fill="none"
      className={`pointer-events-none absolute top-3 ${
        flip ? 'right-3 -scale-x-100' : 'left-3'
      } opacity-65`}
      aria-hidden="true"
    >
      <path d="M4 38C4 20 14 8 34 4" stroke="#D5A64A" strokeWidth="1" strokeLinecap="round" />
      <path d="M8 28C10 18 18 12 28 10" stroke="#D5A64A" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M12 12C15 12 17 15 16 18C13 18 11 15 12 12Z" stroke="#AE7C28" strokeWidth="0.9" />
      <circle cx="8" cy="8" r="1.6" fill="#D5A64A" />
    </svg>
  );
}

export default function ReceiptHeader({ orderNumber = 'CART', statusLabel = 'CHECKOUT' }) {
  return (
    <div className="relative text-center pb-4 border-b border-dashed border-[#D5A64A]/65">
      <CornerFlourish />
      <CornerFlourish flip />

      {/* Official Transparent ZIA TRENDS Logo */}
      <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-1.5">
        <Image
          src="/logo.png"
          alt="ZIA TRENDS"
          fill
          sizes="80px"
          className="object-contain"
          priority
        />
      </div>

      {/* Store Name */}
      <h1 className="font-heading text-xl sm:text-[26px] font-bold tracking-[0.08em] text-[#871C45] leading-tight">
        ZIA TRENDS
      </h1>

      {/* Gold hairline + diamond ornament */}
      <div className="flex items-center justify-center gap-2 my-1.5" aria-hidden="true">
        <span className="h-px w-12 sm:w-16 bg-[#D5A64A]/70" />
        <span className="w-1.5 h-1.5 rotate-45 bg-[#D5A64A]" />
        <span className="h-px w-12 sm:w-16 bg-[#D5A64A]/70" />
      </div>

      {/* Italic subtitle */}
      <p className="font-display italic text-lg sm:text-xl text-[#292329]/85 leading-none">
        your receipt
      </p>

      {/* Order Number & Status Row */}
      <div className="mt-4 pt-3 border-t border-[#EDE7E8]/80 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="text-left min-w-0 truncate">
          <span className="text-[#777078] font-medium uppercase tracking-[0.08em] mr-1.5">
            Order No.
          </span>
          <span className="font-semibold text-[#871C45] font-body">
            #{orderNumber}
          </span>
        </div>

        <span className="shrink-0 px-3 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.1em] bg-[#FBF6EA] text-[#AE7C28] border border-[#F1D79B]">
          {statusLabel}
        </span>
      </div>
    </div>
  );
}
