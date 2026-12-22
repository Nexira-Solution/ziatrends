'use client';

import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { cartKey } from '@/components/CartContext';

function getCartItemImage(item) {
  if (typeof item.image === 'string' && item.image.trim()) return item.image.trim();
  if (Array.isArray(item.image) && item.image[0]) return item.image[0];
  if (Array.isArray(item.images) && item.images[0]) return item.images[0];
  if (item.variant?.images?.[0]) return item.variant.images[0];
  return '/placeholder.png';
}

/**
 * Compact receipt-style product rows with independent vertical scroll
 * for long carts so header, totals, and action buttons never overlap.
 */
export default function ReceiptProductList({ items = [], onUpdateQty, onRemoveItem }) {
  return (
    <div className="py-3">
      {/* Column Headings */}
      <div className="flex items-center justify-between text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em] font-semibold text-[#777078] pb-2 border-b border-dotted border-[#D5A64A]/60">
        <span>Item / Qty</span>
        <span>Amount</span>
      </div>

      {/* Scrollable Product Rows */}
      <div className="max-h-[42vh] sm:max-h-[46vh] overflow-y-auto no-scrollbar divide-y divide-dotted divide-[#EDE7E8]">
        {items.map((item) => {
          const key = cartKey(item);
          const itemImage = getCartItemImage(item);
          const variantDetails = [
            item.color,
            !item.packDetails && item.size ? `Size ${item.size}` : null,
            item.sleeveType,
            item.zipType,
            item.pantOption?.name ? `Pant: ${item.pantOption.name}` : null,
            item.shawlOption?.name ? `Shawl: ${item.shawlOption.name}` : null,
          ]
            .filter(Boolean)
            .join(' · ');

          return (
            <div key={key} className="py-3 sm:py-3.5 flex items-start gap-3">
              {/* Product Thumbnail */}
              <div className="relative w-12 h-14 sm:w-14 sm:h-16 rounded-[8px] overflow-hidden border border-[#EDE7E8] bg-[#FAF8F9] shrink-0">
                <Image
                  src={itemImage}
                  alt={item.name || 'Product'}
                  fill
                  sizes="56px"
                  className="object-cover object-top"
                />
              </div>

              {/* Product Details + Inline Qty Controls */}
              <div className="flex-1 min-w-0">
                <h3 className="font-heading text-[13px] sm:text-[14px] font-semibold text-[#292329] leading-snug line-clamp-1">
                  {item.name}
                </h3>

                {variantDetails && (
                  <p className="text-[11px] text-[#777078] leading-tight mt-0.5 line-clamp-1">
                    {variantDetails}
                  </p>
                )}

                <div className="mt-1.5 flex items-center gap-2.5 flex-wrap">
                  <span className="text-[11px] font-medium text-[#292329]">
                    QTY: {item.qty}
                  </span>

                  {/* Subtle inline quantity stepper */}
                  {onUpdateQty && (
                    <div className="inline-flex items-center rounded-[6px] border border-[#EDE7E8] bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(key, item.qty - 1)}
                        className="w-5 h-5 flex items-center justify-center text-[11px] font-bold text-[#871C45] hover:bg-[#F8EDF1] cursor-pointer"
                        aria-label={`Decrease quantity for ${item.name}`}
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(key, item.qty + 1)}
                        className="w-5 h-5 flex items-center justify-center text-[11px] font-bold text-[#871C45] hover:bg-[#F8EDF1] border-l border-[#EDE7E8] cursor-pointer"
                        aria-label={`Increase quantity for ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                  )}

                  {onRemoveItem && (
                    <button
                      type="button"
                      onClick={() => onRemoveItem(key)}
                      className="text-[#A19AA0] hover:text-[#C03945] transition-colors cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                      title="Remove item"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Right-aligned Line Total */}
              <div className="text-right shrink-0 pl-1">
                <span className="font-body font-semibold text-[13.5px] sm:text-[15px] text-[#292329]">
                  {formatINR(item.price * item.qty)}
                </span>
                {item.qty > 1 && (
                  <span className="block text-[10px] text-[#A19AA0]">
                    {formatINR(item.price)} ea
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
