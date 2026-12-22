'use client';

import Link from 'next/link';
import { ShoppingBag, CreditCard, ChevronRight, RotateCw } from 'lucide-react';
import { formatINR } from '@/lib/utils';

/**
 * Receipt footer actions: Continue Shopping | Click to Pay ₹X | Replay print.
 */
export default function CheckoutActions({
  total = 0,
  payHref = '/checkout',
  continueHref = '/products',
  onReplay,
}) {
  return (
    <div className="mt-5">
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 sm:gap-3">
        <Link
          href={continueHref}
          className="inline-flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 rounded-[12px] bg-white hover:bg-[#F8EDF1] text-[#871C45] border border-[#871C45]/75 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap"
        >
          <ShoppingBag size={15} strokeWidth={1.8} />
          <span>Continue Shopping</span>
        </Link>

        <Link
          href={payHref}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-4 rounded-[12px] bg-[#871C45] hover:bg-[#681332] text-white text-xs sm:text-[13px] font-semibold shadow-[0_8px_20px_-8px_rgba(135,28,69,0.5)] transition-colors whitespace-nowrap"
        >
          <CreditCard size={15} strokeWidth={1.8} />
          <span>Click to pay {formatINR(total)}</span>
          <ChevronRight size={14} strokeWidth={2} />
        </Link>
      </div>

      {/* Centered Replay Print Control */}
      {onReplay && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#292329]/80 hover:text-[#871C45] underline underline-offset-4 decoration-[#D5A64A] transition-colors cursor-pointer"
          >
            <RotateCw size={13} strokeWidth={1.9} />
            <span>Replay print</span>
          </button>
        </div>
      )}
    </div>
  );
}
