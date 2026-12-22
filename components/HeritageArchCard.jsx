'use client';

import { memo, useCallback, useId, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatINR } from '@/lib/utils';
import { useWishlist } from '@/components/WhishlistContext';
import { useCart } from '@/components/CartContext';

/**
 * Shared Heritage Scalloped Arch Hanging Card.
 * Used across All Products, Fresh Arrivals, Best Sellers, Category, Search, and Related Products.
 * Connected 100% to real backend product data, wishlist, cart, and /product/[slug] navigation.
 */
function HeritageArchCard({ product }) {
  const router = useRouter();
  const rawId = useId();
  const clipId = `arch-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { addItem } = useCart();

  const variants = product?.variants?.length ? product.variants : [];
  const variant = variants[0];
  const image = variant?.images?.[0] || product?.image || '/placeholder.png';
  const sizes = variant?.sizes || [];

  const price = product?.basePrice || variant?.price || 0;
  const compareAt = variant?.compareAtPrice || 0;
  const hasOffer = compareAt > price;
  const discountPct = hasOffer ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const totalStock = useMemo(() => sizes.reduce((n, s) => n + (s.stock || 0), 0), [sizes]);
  const outOfStock = sizes.length > 0 && totalStock <= 0;

  const wishId = product?.id ?? product?._id ?? product?.slug;
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(wishId);

  const productHref = `/product/${product?.slug}`;

  // Determine ribbon badge (real data only)
  let badge = null;
  if (outOfStock) {
    badge = { text: 'Sold Out', fill: '#777078', textColor: '#FFFFFF' };
  } else if (discountPct > 0) {
    badge = { text: `-${discountPct}%`, fill: '#871C45', textColor: '#FFFFFF' };
  } else if (product?.isBestSeller || product?.isTopSeller) {
    badge = { text: 'Bestseller', fill: '#F1D79B', textColor: '#292329' };
  } else if (product?.isActiveSeller || product?.isFeatured) {
    badge = { text: 'New', fill: '#871C45', textColor: '#FFFFFF' };
  }

  const handleWishlist = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(wishId);
    },
    [toggleWishlist, wishId]
  );

  const handleQuickAction = useCallback(
    (e, buyNow = false) => {
      e.preventDefault();
      e.stopPropagation();

      if (outOfStock) {
        toast.error('This piece is currently out of stock');
        return;
      }

      const firstInStockSize = sizes.find((s) => (s.stock || 0) > 0);
      if (product?.needsOptions || !variant?._id || !firstInStockSize || sizes.length > 1) {
        toast('Select your size & options', { icon: '✨' });
        router.push(productHref);
        return;
      }

      const unitPrice = Number(firstInStockSize.price) > 0 ? Number(firstInStockSize.price) : price;
      const rawImg = variant?.images?.[0] || '';
      const resolvedImg = typeof rawImg === 'string' ? rawImg : (Array.isArray(rawImg) ? rawImg[0] : '');

      addItem({
        productId: product._id,
        variantId: variant._id,
        comboId: null,
        name: product.name,
        image: resolvedImg,
        color: variant?.color,
        size: firstInStockSize.size,
        sleeveType: '',
        zipType: '',
        pantOption: null,
        shawlOption: null,
        price: unitPrice,
        weight: product.weight || 0,
        qty: 1,
        stock: firstInStockSize.stock || 0,
      });

      if (buyNow) router.push('/checkout');
    },
    [addItem, outOfStock, price, product, productHref, router, sizes, variant]
  );

  // Truncate very long product names cleanly inside SVG text
  const rawName = String(product?.name || '');
  const displayName = rawName.length > 26 ? `${rawName.slice(0, 25).trim()}…` : rawName;

  return (
    <article className="heritage-card select-none">
      {/* Floating Wishlist Button positioned delicately near top-right corner of the arch */}
      <button
        type="button"
        onClick={handleWishlist}
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={wishlisted}
        className="absolute top-[19%] right-[10%] z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white border border-[#EDE7E8] hover:border-[#D5A64A] flex items-center justify-center shadow-sm transition-transform active:scale-90 hover:scale-110 cursor-pointer"
      >
        <Heart
          size={13}
          strokeWidth={1.85}
          className="text-[#871C45]"
          fill={wishlisted ? '#871C45' : 'none'}
        />
      </button>

      <Link href={productHref} prefetch={false} className="block focus:outline-none" aria-label={product?.name}>
        <svg viewBox="0 -14 296 362" className="heritage-card-svg" role="img" aria-label={product?.name}>
          {/* Gold Hanging Peg & Ball Cap attaching to the horizontal brass rod */}
          <path d="M148 -2V16" stroke="#c8901c" strokeWidth="9" />
          <circle cx="148" cy="-3" r="7" fill="#e6b84a" />

          {/* Clip Path matching the scalloped Mughal arch */}
          <defs>
            <clipPath id={clipId}>
              <path d="M148 24C170 33 196 28 222 36C236 48 258 50 266 66Q284 70 284 84V247Q215 243 148 257Q80 243 12 247V84Q12 70 30 66C38 50 60 48 74 36C100 28 126 33 148 24Z" />
            </clipPath>
          </defs>

          {/* Outer Gold Scalloped Arch Frame */}
          <path
            d="M148 14C166 24 196 20 224 28Q234 32 234 40C250 46 266 46 272 60Q292 62 292 80V334Q292 346 280 346H16Q4 346 4 334V80Q4 62 24 60C30 46 46 46 62 40Q62 32 72 28C100 20 130 24 148 14Z"
            fill="#FFFFFF"
            stroke="#D5A64A"
            strokeWidth="8"
          />
          {/* Inner Burgundy-Maroon Scalloped Arch Frame */}
          <path
            d="M148 14C166 24 196 20 224 28Q234 32 234 40C250 46 266 46 272 60Q292 62 292 80V334Q292 346 280 346H16Q4 346 4 334V80Q4 62 24 60C30 46 46 46 62 40Q62 32 72 28C100 20 130 24 148 14Z"
            fill="none"
            stroke="#871C45"
            strokeWidth="4"
          />

          {/* Clipped Real Product Image */}
          <g clipPath={`url(#${clipId})`}>
            <image
              href={image}
              x="10"
              y="11"
              width="276"
              height="247"
              preserveAspectRatio="xMidYMin slice"
              className="heritage-card-img"
              style={outOfStock ? { filter: 'grayscale(100%)', opacity: 0.78 } : undefined}
            />
          </g>

          {/* Curved Gold Divider & Center Diamond Jewel */}
          <path d="M12 247Q80 243 148 257Q215 243 284 247" fill="none" stroke="#D5A64A" strokeWidth="2.2" />
          <path d="M148 250l9 8-9 8-9-8z" fill="#D5A64A" stroke="#FFFFFF" strokeWidth="1.2" />

          {/* Dynamic Ribbon Badge */}
          {badge && (
            <g>
              <path d="M9 60H90L82 88H9Z" fill={badge.fill} />
              <text
                x="47"
                y="79"
                textAnchor="middle"
                fontSize="14.5"
                fontWeight="700"
                fill={badge.textColor}
                style={{ fontFamily: 'var(--font-body), Outfit, sans-serif' }}
              >
                {badge.text}
              </text>
            </g>
          )}

          {/* Product Name */}
          <text
            x="24"
            y="289"
            fontSize="16"
            fontWeight="600"
            fill="#292329"
            style={{ fontFamily: 'var(--font-body), Outfit, sans-serif' }}
          >
            {displayName}
          </text>

          {/* Price Block */}
          {hasOffer ? (
            <>
              <text
                x="24"
                y="319"
                fontSize="14"
                fill="#777078"
                textDecoration="line-through"
                style={{ fontFamily: 'var(--font-body), Outfit, sans-serif' }}
              >
                {formatINR(compareAt)}
              </text>
              <text
                x="88"
                y="320"
                fontSize="20"
                fontWeight="700"
                fill="#871C45"
                style={{ fontFamily: 'var(--font-body), Outfit, sans-serif' }}
              >
                {formatINR(price)}
              </text>
            </>
          ) : (
            <text
              x="24"
              y="320"
              fontSize="21"
              fontWeight="700"
              fill="#871C45"
              style={{ fontFamily: 'var(--font-body), Outfit, sans-serif' }}
            >
              {formatINR(price)}
            </text>
          )}

          {/* Add to Cart Icon Button */}
          <g
            className="heritage-btn"
            role="button"
            tabIndex={0}
            aria-label={`Add to cart: ${product?.name}`}
            transform="translate(184 295)"
            onClick={(e) => handleQuickAction(e, false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleQuickAction(e, false);
            }}
          >
            <rect width="40" height="36" rx="8" fill="#FFFFFF" stroke="#EDE7E8" strokeWidth="1.5" />
            <g transform="translate(20 18)" fill="none" stroke="#871C45" strokeWidth="1.7">
              <path d="M-10-8h3l3 12h11l3-9H-6" />
              <circle cx="-2" cy="8" r="1.5" />
              <circle cx="6" cy="8" r="1.5" />
            </g>
          </g>

          {/* Buy Now Bag Icon Button */}
          <g
            className="heritage-btn"
            role="button"
            tabIndex={0}
            aria-label={`Buy now: ${product?.name}`}
            transform="translate(235 295)"
            onClick={(e) => handleQuickAction(e, true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleQuickAction(e, true);
            }}
          >
            <rect width="40" height="36" rx="8" fill="#871C45" stroke="#871C45" strokeWidth="1.5" />
            <g transform="translate(20 18)" fill="none" stroke="#FFFFFF" strokeWidth="1.7">
              <path d="M-8-4H8L9 10H-9ZM-4-2v-5a4 4 0 018 0v5" />
            </g>
          </g>
        </svg>
      </Link>
    </article>
  );
}

export default memo(HeritageArchCard);
