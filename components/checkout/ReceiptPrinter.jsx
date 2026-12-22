'use client';

/**
 * 3D Burgundy Thermal Receipt Printer shell with metallic gold seam,
 * glowing dark output slot, and smooth slide-out animation container.
 */
export default function ReceiptPrinter({ animKey = 0, children }) {
  return (
    <div className="relative mx-auto w-full max-w-[680px]">
      {/* Printer Body (top 3D housing) */}
      <div className="receipt-printer-body relative z-20 mx-auto w-full rounded-[26px] sm:rounded-[34px] px-5 sm:px-9 pt-5 sm:pt-7 pb-6 sm:pb-8">
        {/* Subtle top rim specular reflection */}
        <div
          className="pointer-events-none absolute inset-x-8 top-2 h-1 rounded-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
          aria-hidden="true"
        />

        {/* Gold Lotus Emblem centered on printer lid */}
        <div className="flex justify-center mb-4 sm:mb-5" aria-hidden="true">
          <svg width="46" height="32" viewBox="0 0 46 32" fill="none" className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
            <path d="M23 3C19 11 19 20 23 27C27 20 27 11 23 3Z" stroke="#F1D79B" strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M23 27C14 25 8 19 7 11C15 11 20 17 23 27Z" stroke="#D5A64A" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M23 27C32 25 38 19 39 11C31 11 26 17 23 27Z" stroke="#D5A64A" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M23 27C11 27 4 24 2 19C9 19 17 22 23 27Z" stroke="#AE7C28" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M23 27C35 27 42 24 44 19C37 19 29 22 23 27Z" stroke="#AE7C28" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Metallic Gold Horizontal Seam wrapping the printer */}
        <div className="receipt-gold-seam -mx-5 sm:-mx-9 mb-4 sm:mb-5" aria-hidden="true" />

        {/* Dark Recessed Receipt Output Slot with Warm Gold Exit Glow */}
        <div className="receipt-slot-glow relative mx-auto w-[92%] sm:w-[88%] h-4 sm:h-5 rounded-full" aria-hidden="true" />
      </div>

      {/* Receipt Paper Slide-Out Clip Container */}
      <div className="relative z-30 mx-auto w-[90%] sm:w-[85%] max-w-[580px] -mt-5 sm:-mt-6 overflow-hidden pt-1 pb-6 px-1 sm:px-2">
        <div key={animKey} className="receipt-print-anim origin-top">
          <div className="receipt-paper-surface relative border-x border-[#EDE7E8]/80 px-4 sm:px-8 pt-6 sm:pt-8 pb-6 sm:pb-7">
            {/* Soft top shadow cast by the printer slot */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#291018]/20 to-transparent"
              aria-hidden="true"
            />
            {children}
          </div>
          {/* Scalloped / Zigzag Receipt Bottom Edge */}
          <div className="receipt-zigzag w-full" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
