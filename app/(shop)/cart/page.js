'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { useCartQuote } from '@/lib/useCartQuote';
import CartRecommendations from '@/components/CartRecommendations';
import ReceiptPrinter from '@/components/checkout/ReceiptPrinter';
import ReceiptHeader from '@/components/checkout/ReceiptHeader';
import ReceiptProductList from '@/components/checkout/ReceiptProductList';
import ReceiptSummary from '@/components/checkout/ReceiptSummary';
import CheckoutActions from '@/components/checkout/CheckoutActions';

/** Subtle gold floral line-art ornament placed softly in background corners. */
function BackgroundMandala({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      className={`pointer-events-none select-none opacity-[0.38] ${className}`}
      aria-hidden="true"
    >
      <g stroke="#D5A64A" strokeWidth="1">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={deg}
            d="M100 100 C84 72 84 42 100 18 C116 42 116 72 100 100 Z"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
        <circle cx="100" cy="100" r="22" />
        <circle cx="100" cy="100" r="10" stroke="#AE7C28" />
      </g>
    </svg>
  );
}

export default function CartPage() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const { quote, loading: syncing } = useCartQuote();
  const [animKey, setAnimKey] = useState(0);

  const effectiveSubtotal = quote?.subtotal ?? subtotal;
  const wholesaleDiscount = quote?.wholesaleDiscount || 0;
  const shippingFee = typeof quote?.shippingFee === 'number' ? quote.shippingFee : null;
  const tax = typeof quote?.tax === 'number' ? quote.tax : 0;

  const grandTotal = useMemo(
    () => Math.max(0, effectiveSubtotal - wholesaleDiscount + (shippingFee ?? 0) + tax),
    [effectiveSubtotal, wholesaleDiscount, shippingFee, tax]
  );

  // Deterministic preview receipt ID derived from live cart contents
  const previewOrderNo = useMemo(() => {
    const qtySum = items.reduce((sum, it) => sum + (it.qty || 1), 0);
    const tail = Math.abs(Math.round(effectiveSubtotal)) % 10000;
    return `ZT${String(qtySum).padStart(2, '0')}${String(tail).padStart(4, '0')}`;
  }, [items, effectiveSubtotal]);

  if (items.length === 0) {
    return (
      <div className="relative overflow-hidden bg-[#FBF8F6] min-h-[75vh] py-16 px-4">
        <BackgroundMandala className="absolute -top-20 -right-20 w-72 h-72" />
        <BackgroundMandala className="absolute -bottom-24 -left-24 w-72 h-72" />

        <div className="relative z-10 flex items-center justify-center">
          <div className="max-w-md w-full bg-white rounded-[18px] border border-[#EDE7E8] p-8 sm:p-10 text-center shadow-[0_12px_36px_-14px_rgba(74,13,37,0.14)]">
            <div className="w-16 h-16 rounded-full bg-[#F8EDF1] border border-[#D5A64A]/45 flex items-center justify-center mx-auto mb-5 text-[#871C45]">
              <ShoppingBag size={26} strokeWidth={1.6} />
            </div>
            <h1 className="font-heading text-2xl font-bold text-[#292329] mb-2">
              Your shopping bag is empty.
            </h1>
            <p className="text-xs sm:text-sm text-[#777078] mb-8 leading-relaxed">
              Discover our curated collection of sarees, kurtis, salwar sets, and timeless ethnic fashion.
            </p>
            <Link href="/products" className="btn-primary w-full text-xs uppercase tracking-[0.16em]">
              <span>Continue Shopping</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="relative z-10">
          <CartRecommendations />
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-[#FCF7F4] via-[#FFFFFF] to-[#FCF7F4] min-h-screen py-8 sm:py-14 px-3 sm:px-6">
      {/* Subtle luxury gold floral line-art in background corners */}
      <BackgroundMandala className="hidden sm:block absolute -top-16 -right-16 w-64 lg:w-80 h-64 lg:h-80" />
      <BackgroundMandala className="hidden sm:block absolute top-[44%] -left-24 w-64 lg:w-72 h-64 lg:h-72" />
      <BackgroundMandala className="hidden sm:block absolute -bottom-24 -right-20 w-64 h-64" />

      <div className="relative z-10 max-w-[1100px] mx-auto">
        {/* Wholesale Tier Motivation Banner (when returned by backend quote) */}
        {quote?.nextWholesaleTier && quote?.piecesNeededForNextTier > 0 && (
          <div className="max-w-[580px] mx-auto mb-5 px-4 py-2.5 rounded-full bg-[#FBF6EA] border border-[#F1D79B] text-center text-xs text-[#292329] shadow-sm">
            Add{' '}
            <strong className="text-[#871C45]">
              {quote.piecesNeededForNextTier} more piece{quote.piecesNeededForNextTier > 1 ? 's' : ''}
            </strong>{' '}
            to unlock{' '}
            <strong className="text-[#AE7C28]">{quote.nextWholesaleTier.description}</strong>!
          </div>
        )}

        {/* Centered 3D Burgundy Thermal Receipt Printer & Long Scalloped Receipt */}
        <ReceiptPrinter animKey={animKey}>
          <ReceiptHeader orderNumber={previewOrderNo} statusLabel="CHECKOUT" />

          <ReceiptProductList
            items={items}
            onUpdateQty={updateQty}
            onRemoveItem={removeItem}
          />

          <ReceiptSummary
            subtotal={effectiveSubtotal}
            wholesaleDiscount={wholesaleDiscount}
            wholesaleTier={quote?.wholesaleTier}
            shippingFee={shippingFee}
            tax={tax}
            syncing={syncing}
          />

          <CheckoutActions
            total={grandTotal}
            payHref="/checkout"
            continueHref="/products"
            onReplay={() => setAnimKey((k) => k + 1)}
          />
        </ReceiptPrinter>
      </div>

      {/* Recommendations below receipt */}
      <div className="relative z-10 mt-10">
        <CartRecommendations />
      </div>
    </div>
  );
}
