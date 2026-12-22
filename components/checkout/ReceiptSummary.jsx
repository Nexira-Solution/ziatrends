'use client';

import { formatINR } from '@/lib/utils';

function GoldLotusRule() {
  return (
    <div className="flex items-center gap-2.5 my-3" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D5A64A]/80" />
      <svg width="20" height="14" viewBox="0 0 24 16" fill="none">
        <path d="M12 1C9.5 5 9.5 10 12 14C14.5 10 14.5 5 12 1Z" stroke="#D5A64A" strokeWidth="1.4" />
        <path d="M12 14C7 13 3.5 9.5 3 5C7.5 5 10 8.5 12 14Z" stroke="#D5A64A" strokeWidth="1.3" />
        <path d="M12 14C17 13 20.5 9.5 21 5C16.5 5 14 8.5 12 14Z" stroke="#D5A64A" strokeWidth="1.3" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D5A64A]/80" />
    </div>
  );
}

/**
 * Dynamic billing summary displaying real backend quote / cart subtotal,
 * wholesale discounts, shipping fee (when returned by quote), and grand total.
 */
export default function ReceiptSummary({
  subtotal = 0,
  wholesaleDiscount = 0,
  wholesaleTier = null,
  shippingFee = null,
  tax = 0,
  syncing = false,
}) {
  const effectiveShipping = typeof shippingFee === 'number' ? shippingFee : null;
  const total = Math.max(
    0,
    Number(subtotal || 0) - Number(wholesaleDiscount || 0) + (effectiveShipping ?? 0) + Number(tax || 0)
  );

  return (
    <div className="pt-1">
      <GoldLotusRule />

      <div className="space-y-1.5 text-[13px] sm:text-sm text-[#292329] px-1">
        <div className="flex items-center justify-between">
          <span className="text-[#292329]/85">
            Subtotal {syncing && <span className="text-[11px] italic text-[#777078]">(syncing…)</span>}
          </span>
          <span className="font-medium">{formatINR(subtotal)}</span>
        </div>

        {wholesaleDiscount > 0 && (
          <div className="flex items-center justify-between text-[#871C45]">
            <span className="truncate pr-2">
              Wholesale Discount{wholesaleTier?.description ? ` (${wholesaleTier.description})` : ''}
            </span>
            <span className="font-medium shrink-0">−{formatINR(wholesaleDiscount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-[#292329]/85">Shipping</span>
          <span className="font-medium">
            {effectiveShipping === null
              ? 'At checkout'
              : effectiveShipping === 0
              ? 'Free'
              : formatINR(effectiveShipping)}
          </span>
        </div>

        {tax > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-[#292329]/85">Tax</span>
            <span className="font-medium">{formatINR(tax)}</span>
          </div>
        )}
      </div>

      <GoldLotusRule />

      {/* Highlighted Grand Total Pill */}
      <div className="rounded-[12px] bg-[#F8EDF1] px-4 py-3 flex items-center justify-between border border-[#871C45]/10">
        <span className="font-heading text-lg sm:text-xl font-bold text-[#871C45]">
          Total
        </span>
        <span className="font-heading text-2xl sm:text-[26px] font-bold text-[#871C45] leading-none">
          {formatINR(total)}
        </span>
      </div>
    </div>
  );
}
