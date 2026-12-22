'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function CouponMarquee() {
  const [coupons, setCoupons] = useState([]);
  const [freeShippingAbove, setFreeShippingAbove] = useState(null);

  useEffect(() => {
    fetch('/api/coupons?active=true')
      .then((r) => r.json())
      .then((d) => setCoupons(d.coupons || []))
      .catch(() => {});

    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setFreeShippingAbove(d.settings?.freeShippingAbove ?? null))
      .catch(() => {});
  }, []);

  const freeShippingItem =
    freeShippingAbove != null ? { type: 'freeshipping', minOrderValue: freeShippingAbove } : null;

  const allItems = freeShippingItem ? [...coupons, freeShippingItem] : coupons;
  if (!allItems.length) return null;

  const items = [...allItems, ...allItems, ...allItems];

  return (
    <div className="relative overflow-hidden py-2 bg-white border-b border-[#EDE7E8]">
      {/* Soft white fade edges */}
      <div
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 z-10"
        style={{ background: 'linear-gradient(to right, #FFFFFF, transparent)' }}
      />
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 z-10"
        style={{ background: 'linear-gradient(to left, #FFFFFF, transparent)' }}
      />

      <div className="flex animate-marquee whitespace-nowrap w-max select-none">
        {items.map((c, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 mx-6 text-[11px] sm:text-[11.5px] tracking-[0.14em] uppercase font-medium text-[#871C45]"
          >
            <Sparkles size={11} className="text-[#D5A64A]" />
            {c.type === 'freeshipping' ? (
              <span>
                Complimentary Shipping on Orders Above{' '}
                <strong className="font-semibold text-[#AE7C28]">₹{c.minOrderValue}</strong>
              </span>
            ) : (
              <span>
                Use Code{' '}
                <span className="font-semibold text-[#871C45] tracking-[0.18em] px-2 py-0.5 rounded bg-[#F8EDF1] border border-[#D5A64A]/40">
                  {c.code}
                </span>{' '}
                for{' '}
                <strong className="font-semibold text-[#AE7C28]">
                  {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                </strong>
                {c.minOrderValue > 0 && (
                  <span className="text-[#777078] font-normal"> (Min ₹{c.minOrderValue})</span>
                )}
              </span>
            )}
            <span className="mx-3 text-[#D5A64A]" aria-hidden="true">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
