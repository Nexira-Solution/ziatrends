'use client';

import { memo, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingCart, ShoppingBag, Star, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatINR } from '@/lib/utils';
import { useWishlist } from '@/components/WhishlistContext';
import { useCart } from '@/components/CartContext';

/**
 * Gold hanging ring hook connecting each showcase card to the horizontal brass rod.
 */
function GoldRodHook({ compact = false }) {
  return (
    <div
      className={`pointer-events-none flex flex-col items-center relative z-20 ${
        compact ? '-mb-2.5' : '-mb-3'
      }`}
      aria-hidden="true"
    >
      {/* Top ring clasping the brass rod */}
      <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border-[2.5px] border-[#D5A64A] bg-white shadow-[0_2px_4px_rgba(174,124,40,0.3)] flex items-center justify-center">
        <span className="w-1 h-1 rounded-full bg-[#AE7C28]" />
      </span>
      {/* Short connecting stem */}
      <span className="w-[2.5px] h-2.5 sm:h-3 bg-gradient-to-b from-[#AE7C28] via-[#E5BE66] to-[#D5A64A]" />
    </div>
  );
}

function ShowcaseBadge({ discountPct, outOfStock, isBestSeller, isNew }) {
  if (outOfStock) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-semibold tracking-[0.06em] uppercase bg-white/95 text-[#777078] border border-[#EDE7E8] shadow-sm">
        Sold Out
      </span>
    );
  }
  if (discountPct > 0) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.04em] bg-[#871C45] text-white border border-[#F1D79B]/50 shadow-sm">
        -{discountPct}%
      </span>
    );
  }
  if (isBestSeller) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.04em] bg-gradient-to-r from-[#F1D79B] via-[#D5A64A] to-[#AE7C28] text-[#292329] shadow-sm">
        Bestseller
      </span>
    );
  }
  if (isNew) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-semibold tracking-[0.05em] bg-[#871C45] text-white shadow-sm">
        New
      </span>
    );
  }
  return null;
}

/**
 * Creative luxury physical-display-inspired product showcase card.
 * Variants: 'royal-arch' | 'luxury-box' | 'hanging-showcase' | 'glass-capsule'
 */
function ShowcaseCard({ product, variantStyle = 'royal-arch', priority = false, delayMs = 0 }) {
  const router = useRouter();
  const { addItem } = useCart();
  const variants = product.variants?.length ? product.variants : [];
  const variant = variants[0];
  const image = variant?.images?.[0] || '/placeholder.png';
  const sizes = variant?.sizes || [];

  const price = product.basePrice || variant?.price || 0;
  const compareAt = variant?.compareAtPrice || 0;
  const hasOffer = compareAt > price;
  const discountPct = hasOffer ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const totalStock = useMemo(() => sizes.reduce((n, s) => n + (s.stock || 0), 0), [sizes]);
  const hasSizeData = sizes.length > 0;
  const outOfStock = hasSizeData && totalStock <= 0;

  const wishId = product.id ?? product._id ?? product.slug;
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(wishId);

  const productHref = `/product/${product.slug}`;

  const handleWishlist = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(wishId);
    },
    [toggleWishlist, wishId]
  );

  // Uses existing cart payload; routes to product detail when size/options must be chosen
  const handleQuickCart = useCallback(
    (e, buyNow = false) => {
      e.preventDefault();
      e.stopPropagation();

      if (outOfStock) {
        toast.error('This piece is currently out of stock');
        return;
      }

      const firstInStockSize = sizes.find((s) => (s.stock || 0) > 0);
      if (product.needsOptions || !variant?._id || !firstInStockSize || sizes.length > 1) {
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

  // Frame styling per luxury physical-display concept
  const frameClasses = {
    'royal-arch': {
      outer:
        'rounded-t-[999px] rounded-b-[16px] border-[1.5px] border-[#871C45]/85 p-[3px] bg-white shadow-[0_10px_28px_-12px_rgba(135,28,69,0.2)] group-hover/show:border-[#871C45] group-hover/show:shadow-[0_18px_38px_-12px_rgba(135,28,69,0.3)]',
      inner: 'rounded-t-[999px] rounded-b-[12px] border border-[#D5A64A]/85 bg-white overflow-hidden',
      imgWrap: 'aspect-[4/4.6] rounded-t-[999px] rounded-b-[4px] bg-[#FAF8F9]',
      sheen: false,
    },
    'luxury-box': {
      outer:
        'rounded-[16px] border border-[#D5A64A]/75 p-[4px] bg-white/80 backdrop-blur-[2px] shadow-[0_12px_30px_-14px_rgba(41,35,41,0.16)] group-hover/show:border-[#D5A64A] group-hover/show:shadow-[0_18px_38px_-12px_rgba(213,166,74,0.28)]',
      inner: 'rounded-[12px] border border-[#EDE7E8] bg-white overflow-hidden',
      imgWrap: 'aspect-[4/4.6] bg-[#F8EDF1]/40 showcase-glass-sheen',
      sheen: true,
    },
    'hanging-showcase': {
      outer:
        'rounded-[14px] border-[1.5px] border-[#871C45]/80 p-[3px] bg-white shadow-[0_10px_28px_-12px_rgba(135,28,69,0.18)] group-hover/show:rotate-[0.7deg] group-hover/show:shadow-[0_18px_36px_-12px_rgba(135,28,69,0.28)] origin-top',
      inner: 'rounded-[10px] border border-[#D5A64A]/70 bg-white overflow-hidden',
      imgWrap: 'aspect-[4/4.6] bg-[#FAF8F9]',
      sheen: true,
    },
    'glass-capsule': {
      outer:
        'rounded-t-[44px] rounded-b-[22px] border border-[#D5A64A]/80 p-[3px] bg-white/90 shadow-[0_12px_28px_-12px_rgba(41,35,41,0.14)] group-hover/show:border-[#871C45] group-hover/show:shadow-[0_18px_38px_-12px_rgba(135,28,69,0.22)]',
      inner: 'rounded-t-[40px] rounded-b-[18px] border border-[#EDE7E8] bg-white overflow-hidden',
      imgWrap: 'aspect-[4/4.6] bg-[#FBF8F8] showcase-glass-sheen',
      sheen: true,
    },
  };

  const style = frameClasses[variantStyle] || frameClasses['royal-arch'];

  return (
    <article
      className="group/show relative flex flex-col animate-reveal-up"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {/* Hanging gold hook joining card to the brass rod */}
      <GoldRodHook compact={variantStyle === 'luxury-box'} />

      {/* Physical Showcase Container */}
      <div className={`relative transition-all duration-300 ease-out group-hover/show:-translate-y-1.5 ${style.outer}`}>
        <div className={`relative flex flex-col ${style.inner}`}>
          
          {/* Product Image Frame */}
          <div className={`relative w-full overflow-hidden ${style.imgWrap}`}>
            <Link href={productHref} prefetch={false} className="absolute inset-0 block" aria-label={product.name}>
              <Image
                src={image}
                alt={product.name}
                fill
                priority={priority}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover object-top transition-transform duration-500 ease-out group-hover/show:scale-[1.06] ${
                  outOfStock ? 'grayscale opacity-75' : ''
                }`}
              />
            </Link>

            {/* Badge (top-left inside frame) */}
            <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
              <ShowcaseBadge
                discountPct={discountPct}
                outOfStock={outOfStock}
                isBestSeller={product.isBestSeller || product.isTopSeller}
                isNew={product.isActiveSeller || product.isFeatured}
              />
            </div>

            {/* Floating Wishlist Heart (top-right inside frame) */}
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={wishlisted}
              className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-[#EDE7E8] hover:border-[#D5A64A] flex items-center justify-center shadow-sm transition-transform active:scale-90 hover:scale-110 cursor-pointer"
            >
              <Heart
                size={14}
                strokeWidth={1.8}
                className="text-[#871C45]"
                fill={wishlisted ? '#871C45' : 'none'}
              />
            </button>

            {/* Gold hairline bottom separator between photo and label base */}
            <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D5A64A] to-transparent pointer-events-none" />
          </div>

          {/* Integrated Luxury Label Base */}
          <div className="bg-white px-3 sm:px-3.5 pt-2.5 pb-3 flex flex-col gap-1.5">
            <Link href={productHref} prefetch={false} className="block group/title">
              <h3 className="font-heading font-semibold text-[#292329] text-[12.5px] sm:text-[14.5px] leading-snug line-clamp-1 group-hover/title:text-[#871C45] transition-colors">
                {product.name}
              </h3>
            </Link>

            {product.rating > 0 && product.reviewCount > 0 && (
              <div className="flex items-center gap-1 text-[10.5px] text-[#777078]">
                <Star size={11} className="text-[#D5A64A] fill-[#D5A64A]" />
                <span className="font-semibold text-[#292329]">{product.rating.toFixed(1)}</span>
                <span>({product.reviewCount})</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-0.5">
              {/* Price Block */}
              <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
                {hasOffer && (
                  <span className="text-[10.5px] sm:text-xs text-[#A19AA0] line-through leading-none">
                    {formatINR(compareAt)}
                  </span>
                )}
                <span className="font-body font-bold text-[#871C45] text-[14px] sm:text-[16px] leading-none">
                  {formatINR(price)}
                </span>
              </div>

              {/* Cart + Buy Now Quick Icon Buttons (matching reference image) */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={(e) => handleQuickCart(e, false)}
                  disabled={outOfStock}
                  aria-label="Add to cart"
                  title="Add to Cart"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] border border-[#EDE7E8] hover:border-[#871C45] bg-white hover:bg-[#F8EDF1] text-[#871C45] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <ShoppingCart size={13} strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={(e) => handleQuickCart(e, true)}
                  disabled={outOfStock}
                  aria-label="Buy now"
                  title="Buy Now"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-[8px] bg-[#871C45] hover:bg-[#681332] text-white flex items-center justify-center shadow-sm transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <ShoppingBag size={13} strokeWidth={1.8} />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </article>
  );
}

/**
 * Refined horizontal luxury row for List View mode.
 */
export function ShowcaseListRow({ product, delayMs = 0 }) {
  const router = useRouter();
  const { addItem } = useCart();
  const variants = product.variants?.length ? product.variants : [];
  const variant = variants[0];
  const image = variant?.images?.[0] || '/placeholder.png';
  const sizes = variant?.sizes || [];
  const price = product.basePrice || variant?.price || 0;
  const compareAt = variant?.compareAtPrice || 0;
  const hasOffer = compareAt > price;
  const discountPct = hasOffer ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
  const totalStock = useMemo(() => sizes.reduce((n, s) => n + (s.stock || 0), 0), [sizes]);
  const outOfStock = sizes.length > 0 && totalStock <= 0;

  const wishId = product.id ?? product._id ?? product.slug;
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(wishId);
  const productHref = `/product/${product.slug}`;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    const firstInStockSize = sizes.find((s) => (s.stock || 0) > 0);
    if (product.needsOptions || !variant?._id || !firstInStockSize || sizes.length > 1) {
      router.push(productHref);
      return;
    }
    addItem({
      productId: product._id,
      variantId: variant._id,
      comboId: null,
      name: product.name,
      image: typeof image === 'string' ? image : '',
      color: variant?.color,
      size: firstInStockSize.size,
      sleeveType: '',
      zipType: '',
      pantOption: null,
      shawlOption: null,
      price: Number(firstInStockSize.price) > 0 ? Number(firstInStockSize.price) : price,
      weight: product.weight || 0,
      qty: 1,
      stock: firstInStockSize.stock || 0,
    });
  };

  return (
    <article
      className="flex flex-col sm:flex-row gap-2.5 sm:gap-6 p-2.5 sm:p-5 bg-white border border-[#EDE7E8] hover:border-[#D5A64A] rounded-[14px] shadow-[0_4px_18px_rgba(41,35,41,0.03)] transition-all animate-reveal-up"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="relative w-full sm:w-32 md:w-36 aspect-[4/5] shrink-0 rounded-[10px] sm:rounded-t-[999px] sm:rounded-b-[10px] overflow-hidden border border-[#EDE7E8] sm:border-[#D5A64A]/60 bg-[#FAF8F9]">
        <Link href={productHref} className="block w-full h-full">
          <Image src={image} alt={product.name} fill sizes="(max-width: 639px) 48vw, 160px" className="object-cover object-top" />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(wishId)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="sm:hidden absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 border border-[#EDE7E8] flex items-center justify-center text-[#871C45] shadow-sm"
        >
          <Heart size={13} fill={wishlisted ? '#871C45' : 'none'} />
        </button>
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 sm:gap-3">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link href={productHref} className="group/t min-w-0">
              <h3 className="text-[13px] sm:text-xl font-semibold sm:font-bold text-[#292329] group-hover/t:text-[#871C45] transition-colors line-clamp-2 sm:truncate leading-snug">
                {product.name}
              </h3>
            </Link>
            <button
              type="button"
              onClick={() => toggleWishlist(wishId)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="hidden sm:flex w-8 h-8 rounded-full border border-[#EDE7E8] items-center justify-center text-[#871C45] hover:bg-[#F8EDF1] shrink-0"
            >
              <Heart size={14} fill={wishlisted ? '#871C45' : 'none'} />
            </button>
          </div>

          <div className="hidden sm:flex mt-1.5 items-center gap-2 flex-wrap">
            <ShowcaseBadge
              discountPct={discountPct}
              outOfStock={outOfStock}
              isBestSeller={product.isBestSeller || product.isTopSeller}
              isNew={product.isActiveSeller || product.isFeatured}
            />
            {product.rating > 0 && product.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-[#777078]">
                <Star size={12} className="text-[#D5A64A] fill-[#D5A64A]" />
                <strong className="text-[#292329]">{product.rating.toFixed(1)}</strong> ({product.reviewCount})
              </span>
            )}
          </div>

          {product.description && (
            <p className="hidden sm:block mt-2 text-sm text-[#777078] line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 sm:gap-3 pt-2 sm:pt-3 border-t border-[#F1ECEE]">
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="font-bold text-[15px] sm:text-xl text-[#871C45]">{formatINR(price)}</span>
            {hasOffer && (
              <span className="text-[11px] sm:text-sm text-[#A19AA0] line-through">{formatINR(compareAt)}</span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={outOfStock}
              className="btn-primary py-1.5 sm:py-2 px-2 sm:px-4 text-[10px] sm:text-xs uppercase tracking-[0.06em] sm:tracking-[0.1em] disabled:opacity-40 justify-center whitespace-nowrap"
            >
              <ShoppingBag size={12} className="sm:w-[14px] sm:h-[14px] shrink-0" />
              <span>{outOfStock ? 'Sold Out' : 'Add'}</span>
            </button>
            <Link
              href={productHref}
              className="btn-secondary py-1.5 sm:py-2 px-2 sm:px-4 text-[10px] sm:text-xs uppercase tracking-[0.06em] sm:tracking-[0.1em] justify-center whitespace-nowrap"
            >
              <span>View</span>
              <ArrowRight size={11} className="hidden sm:inline shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(ShowcaseCard);
