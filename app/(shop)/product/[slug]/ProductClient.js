'use client';

import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Star,
  ShoppingBag,
  Zap,
  Heart,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Maximize2,
  Truck,
  ShieldCheck,
  RefreshCw,
  Headset,
  Sparkles,
  BadgeCheck,
  Package,
  Lock,
  Ruler,
  Play,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { getSizeStock, getCombinedStock } from '@/lib/stock';
import { normalizeSizeChart } from '@/lib/sizeChart';
import { useCart } from '@/components/CartContext';
import { useWishlist } from '@/components/WhishlistContext';
import ColorSizeSelector from '@/components/ColorSizeSelector';
import RelatedProducts from '@/components/RelatedProducts';
import ProductReviewsSection from '@/components/ProductReviewsSection';
import toast from 'react-hot-toast';

const SizeChartModal = dynamic(() => import('@/components/SizeChartModal'), { ssr: false });
const Lightbox = dynamic(() => import('@/components/Lightbox'), { ssr: false });

/** Subtle gold floral line-art matching the reference image corner decoration. */
function GoldFloralAccent({ className = '' }) {
  return (
    <svg
      width="84"
      height="96"
      viewBox="0 0 84 96"
      fill="none"
      className={`pointer-events-none select-none opacity-45 ${className}`}
      aria-hidden="true"
    >
      <path d="M44 92C44 68 50 42 74 14" stroke="#D5A64A" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M45 70C30 62 18 52 10 38" stroke="#D5A64A" strokeWidth="1" strokeLinecap="round" />
      <path d="M52 48C40 38 34 26 32 10" stroke="#D5A64A" strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="26" cy="54" rx="10" ry="5" transform="rotate(-32 26 54)" stroke="#D5A64A" strokeWidth="1" />
      <ellipse cx="64" cy="40" rx="11" ry="5" transform="rotate(28 64 40)" stroke="#D5A64A" strokeWidth="1" />
      <ellipse cx="38" cy="24" rx="9" ry="4.5" transform="rotate(-55 38 24)" stroke="#D5A64A" strokeWidth="1" />
      <circle cx="74" cy="14" r="3" stroke="#AE7C28" strokeWidth="1" />
      <circle cx="10" cy="38" r="2.5" stroke="#AE7C28" strokeWidth="1" />
      <circle cx="32" cy="10" r="2.5" stroke="#AE7C28" strokeWidth="1" />
    </svg>
  );
}

const TRUST_ICON_MAP = {
  truck: Truck,
  'shield-check': ShieldCheck,
  'refresh-cw': RefreshCw,
  headset: Headset,
  sparkles: Sparkles,
  'badge-check': BadgeCheck,
  package: Package,
  lock: Lock,
  heart: Heart,
};

export default function ProductClient({ data, trustBenefits = [] }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { product, reviews, related } = data;

  const [activeVariant, setActiveVariant] = useState(product.variants?.[0] ?? null);
  const [activeImage, setActiveImage] = useState(0);
  const [activeSize, setActiveSize] = useState('');
  const [activeSleeve, setActiveSleeve] = useState('');
  const [activeZip, setActiveZip] = useState('');
  const [activePantId, setActivePantId] = useState('');
  const [activeShawlId, setActiveShawlId] = useState('');
  const [qty, setQty] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  const thumbRailRef = useRef(null);
  const wished = isWishlisted(product._id);

  useEffect(() => {
    setMounted(true);
  }, []);

  const images = activeVariant?.images || [];
  const mediaList = useMemo(() => {
    const list = images.map((src) => ({ type: 'image', src }));
    if (product.video) {
      list.push({ type: 'video', src: product.video });
    }
    return list;
  }, [images, product.video]);

  const activeMedia = mediaList[activeImage] || mediaList[0] || null;
  const variantPrice = activeVariant?.price || 0;
  const sizeEffectivePrice = (s) => (Number(s?.price) > 0 ? Number(s.price) : variantPrice);
  const selectedSizeObj = activeVariant?.sizes?.find((s) => s.size === activeSize);
  const sizePrices = (activeVariant?.sizes || []).map(sizeEffectivePrice);
  const pricesVary = sizePrices.some((p) => p !== sizePrices[0]);
  const showFrom = !selectedSizeObj && pricesVary;
  const currentBasePrice = selectedSizeObj
    ? sizeEffectivePrice(selectedSizeObj)
    : pricesVary
    ? Math.min(...sizePrices)
    : variantPrice;
  const compareBase =
    activeVariant?.compareAtPrice > currentBasePrice ? activeVariant.compareAtPrice : 0;
  const discount = compareBase
    ? Math.round(((compareBase - currentBasePrice) / compareBase) * 100)
    : 0;

  const normalizedSizeChart = useMemo(
    () => normalizeSizeChart(product.sizeChart, product.category, product.sizeChartTable),
    [product.sizeChart, product.category, product.sizeChartTable]
  );
  const showSizeChartButton = useMemo(
    () => Boolean(normalizedSizeChart.enabled),
    [normalizedSizeChart]
  );

  const selectedSizeStock = getSizeStock(activeVariant, activeSize);
  const sizeOutOfStock = !!activeSize && selectedSizeStock <= 0;

  const totalVariantStock = useMemo(
    () => (activeVariant?.sizes || []).reduce((sum, s) => sum + (s.stock || 0), 0),
    [activeVariant]
  );
  const isCompletelyOutOfStock =
    (activeVariant?.sizes?.length || 0) > 0 && totalVariantStock <= 0;

  const selectedPant = useMemo(
    () => product.pantOptions?.find((p) => p._id === activePantId) || null,
    [product.pantOptions, activePantId]
  );
  const selectedShawl = useMemo(
    () => product.shawlOptions?.find((s) => s._id === activeShawlId) || null,
    [product.shawlOptions, activeShawlId]
  );
  const addonTotal = (selectedPant?.price || 0) + (selectedShawl?.price || 0);
  const unitPrice = currentBasePrice + addonTotal;
  const unitCompareAtPrice = compareBase ? compareBase + addonTotal : 0;

  const computeStock = useCallback(
    (variant, size, pantId, shawlId) =>
      getCombinedStock(variant, size, {
        pantOptions: product.pantOptions,
        pantOptionId: pantId,
        shawlOptions: product.shawlOptions,
        shawlOptionId: shawlId,
      }),
    [product.pantOptions, product.shawlOptions]
  );

  const stock = useMemo(
    () => computeStock(activeVariant, activeSize, activePantId, activeShawlId),
    [computeStock, activeVariant, activeSize, activePantId, activeShawlId]
  );
  const finiteStock = stock !== Infinity;
  const plusDisabled = !!activeSize && finiteStock && qty >= stock;
  const lowStockLeft =
    !!activeSize && finiteStock && stock > 0 && stock <= 5
      ? stock
      : !activeSize && totalVariantStock > 0 && totalVariantStock <= 5
      ? totalVariantStock
      : null;

  const prevImage = () => setActiveImage((i) => (i === 0 ? mediaList.length - 1 : i - 1));
  const nextImage = () => setActiveImage((i) => (i === mediaList.length - 1 ? 0 : i + 1));

  const scrollThumbs = (dir) => {
    thumbRailRef.current?.scrollBy({ top: dir * 88, behavior: 'smooth' });
  };

  // Touch Swipe on mobile
  const touchStartX = useRef(null);
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current == null || mediaList.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) dx < 0 ? nextImage() : prevImage();
  };

  function handleWish() {
    toggleWishlist(product._id);
    toast.success(wished ? 'Removed from wishlist' : 'Added to wishlist');
  }

  function handleColorChange(v) {
    setActiveVariant(v);
    setActiveImage(0);
    setActiveSize('');
    setQty(1);
  }

  function handleSizeChange(size) {
    setActiveSize(size);
    const s = computeStock(activeVariant, size, activePantId, activeShawlId);
    setQty((q) => (s > 0 && s !== Infinity ? Math.min(q, s) : 1));
  }

  function handlePantChange(id) {
    setActivePantId(id);
    const s = computeStock(activeVariant, activeSize, id, activeShawlId);
    if (s !== Infinity) setQty((q) => Math.min(q, Math.max(s, 1)));
  }

  function handleShawlChange(id) {
    setActiveShawlId(id);
    const s = computeStock(activeVariant, activeSize, activePantId, id);
    if (s !== Infinity) setQty((q) => Math.min(q, Math.max(s, 1)));
  }

  function buildCartPayload() {
    const rawImg = activeVariant?.images?.[0] || product.variants?.[0]?.images?.[0] || '';
    const resolvedImg = typeof rawImg === 'string' ? rawImg : (Array.isArray(rawImg) ? rawImg[0] : '');
    return {
      productId: product._id,
      variantId: activeVariant._id,
      comboId: null,
      name: product.name,
      image: resolvedImg,
      color: activeVariant.color,
      size: activeSize,
      sleeveType: activeSleeve,
      zipType: activeZip,
      pantOption: selectedPant
        ? {
            id: selectedPant._id,
            name: selectedPant.name,
            price: selectedPant.price,
            image: selectedPant.image,
            sku: selectedPant.sku,
          }
        : null,
      shawlOption: selectedShawl
        ? {
            id: selectedShawl._id,
            name: selectedShawl.name,
            price: selectedShawl.price,
            image: selectedShawl.image,
            sku: selectedShawl.sku,
          }
        : null,
      price: unitPrice,
      weight: product.weight || 0,
      qty,
      stock,
    };
  }

  function validateAndAdd() {
    if (!activeSize) {
      toast.error('Please select a size');
      return false;
    }
    if (product.sleeveOptions?.length && !activeSleeve) {
      toast.error('Please select a sleeve type');
      return false;
    }
    if (product.zipOptions?.length && !activeZip) {
      toast.error('Please select a zip type');
      return false;
    }
    if (stock <= 0) {
      toast.error('This combination is currently out of stock');
      return false;
    }
    if (qty > stock) {
      toast.error(`Only ${stock} left in stock`);
      setQty(stock);
      return false;
    }
    addItem(buildCartPayload());
    return true;
  }

  const handleAddToCart = () => validateAndAdd();
  const handleBuyNow = () => {
    if (validateAndAdd()) router.push('/checkout');
  };

  // Real specifications derived only from existing product fields
  const specsList = useMemo(() => {
    const rows = [];
    if (product.fabric) rows.push({ label: 'Fabric', value: product.fabric });
    if (product.category?.name) rows.push({ label: 'Category', value: product.category.name });
    if (activeVariant?.color) rows.push({ label: 'Color', value: activeVariant.color });
    if (activeVariant?.sku) rows.push({ label: 'SKU', value: activeVariant.sku });
    if (product.weight) rows.push({ label: 'Weight', value: `${product.weight} g` });
    if (product.work) rows.push({ label: 'Work', value: product.work });
    if (product.occasion) rows.push({ label: 'Occasion', value: product.occasion });
    if (product.length) rows.push({ label: 'Length', value: product.length });
    return rows;
  }, [product, activeVariant]);

  const badgeText = product.isBestSeller || product.isTopSeller
    ? 'Bestseller'
    : product.isActiveSeller || product.isFeatured
    ? 'New Arrival'
    : null;

  const reviewCount = product.reviewCount || reviews?.length || 0;

  return (
    <div className="bg-white min-h-screen py-3 sm:py-4 lg:py-5">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Minimal Breadcrumb */}
        <nav className="flex items-center flex-wrap gap-1.5 text-[11.5px] sm:text-xs text-[#777078] mb-3 sm:mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#871C45] transition-colors">Home</Link>
          <ChevronRight size={12} className="text-[#A19AA0]" />
          <Link href="/products" className="hover:text-[#871C45] transition-colors">Collections</Link>
          {product.category?.name && (
            <>
              <ChevronRight size={12} className="text-[#A19AA0]" />
              <Link href={`/category/${product.category.slug}`} className="hover:text-[#871C45] transition-colors">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight size={12} className="text-[#A19AA0]" />
          <span className="text-[#292329] font-medium truncate max-w-[200px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        {/* ── TWO-COLUMN MAIN PRODUCT SECTION (fits cleanly within 100vh on desktop) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start lg:min-h-[calc(100vh-148px)]">
          
          {/* Left Column: Fixed-Height Vertical Thumbnails + Fixed-Size Main Image */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col-reverse md:flex-row gap-3.5 items-stretch lg:sticky lg:top-[96px] lg:h-[calc(100vh-160px)] lg:max-h-[650px] lg:min-h-[440px]">
            
            {/* Thumbnail Rail (Vertical on desktop matching fixed gallery height, Horizontal on mobile) */}
            {mediaList.length > 1 && (
              <div className="flex md:flex-col items-center gap-1.5 shrink-0 md:w-[74px] lg:h-full">
                <button
                  type="button"
                  onClick={() => scrollThumbs(-1)}
                  className="hidden md:flex w-7 h-7 rounded-full items-center justify-center text-[#777078] hover:text-[#871C45] hover:bg-[#F8EDF1] transition-colors cursor-pointer shrink-0"
                  aria-label="Scroll thumbnails up"
                >
                  <ChevronUp size={16} />
                </button>

                <div
                  ref={thumbRailRef}
                  className="flex md:flex-col gap-2.5 overflow-x-auto md:overflow-y-auto md:flex-1 md:min-h-0 md:max-h-[520px] lg:max-h-none w-full no-scrollbar pb-1 md:pb-0"
                >
                  {mediaList.map((item, i) => {
                    const active = i === activeImage;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImage(i)}
                        className={`relative w-[64px] h-[64px] md:w-[70px] md:h-[70px] rounded-[12px] overflow-hidden shrink-0 transition-all cursor-pointer ${
                          active
                            ? 'border-2 border-[#871C45] shadow-sm'
                            : 'border border-[#EDE7E8] hover:border-[#871C45]/60'
                        }`}
                        aria-label={`View media ${i + 1}`}
                      >
                        {item.type === 'video' ? (
                          <div className="w-full h-full bg-[#292329] flex items-center justify-center text-white relative">
                            {images[0] && (
                              <Image src={images[0]} alt="Video thumbnail" fill sizes="70px" className="object-cover opacity-50" />
                            )}
                            <span className="relative z-10 w-7 h-7 rounded-full bg-white/90 text-[#871C45] flex items-center justify-center">
                              <Play size={12} fill="currentColor" className="ml-0.5" />
                            </span>
                          </div>
                        ) : (
                          <Image src={item.src} alt={`Thumbnail ${i + 1}`} fill sizes="70px" className="object-cover object-top" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => scrollThumbs(1)}
                  className="hidden md:flex w-7 h-7 rounded-full items-center justify-center text-[#777078] hover:text-[#871C45] hover:bg-[#F8EDF1] transition-colors cursor-pointer"
                  aria-label="Scroll thumbnails down"
                >
                  <ChevronDown size={16} />
                </button>
              </div>
            )}

            {/* Main Fixed-Size Product Image */}
            <div
              className="relative flex-1 w-full aspect-[4/5] lg:aspect-auto lg:h-full rounded-[16px] overflow-hidden bg-[#F8EDF1] border border-[#EDE7E8] group"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {activeMedia?.type === 'video' ? (
                <div className="w-full h-full bg-black flex items-center justify-center">
                  <video src={activeMedia.src} controls playsInline className="w-full h-full object-contain" />
                </div>
              ) : activeMedia?.src ? (
                <Image
                  src={activeMedia.src}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover object-top transition-transform duration-500 cursor-zoom-in"
                  onClick={() => setLightboxImg(activeMedia.src)}
                />
              ) : null}

              {/* Top-Right Zoom / Fullscreen Button */}
              {activeMedia?.type === 'image' && activeMedia?.src && (
                <button
                  type="button"
                  onClick={() => setLightboxImg(activeMedia.src)}
                  className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#292329] hover:text-[#871C45] border border-[#EDE7E8] flex items-center justify-center shadow-sm transition-all cursor-pointer"
                  aria-label="Zoom image"
                  title="Zoom image"
                >
                  <Maximize2 size={15} strokeWidth={1.8} />
                </button>
              )}

              {/* Previous / Next Navigation Arrows */}
              {mediaList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#292329] hover:text-[#871C45] border border-[#EDE7E8] shadow-sm flex items-center justify-center transition-all z-10 cursor-pointer"
                    aria-label="Previous Media"
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#292329] hover:text-[#871C45] border border-[#EDE7E8] shadow-sm flex items-center justify-center transition-all z-10 cursor-pointer"
                    aria-label="Next Media"
                  >
                    <ChevronRight size={17} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Product Information */}
          <div className="lg:col-span-6 xl:col-span-6 relative">
            {/* Subtle corner floral decoration matching reference */}
            <GoldFloralAccent className="hidden xl:block absolute top-16 right-0" />

            <div className="space-y-3 lg:space-y-3.5">
              {/* Badge */}
              {badgeText && (
                <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-[0.04em] bg-gradient-to-r from-[#D5A64A] to-[#AE7C28] text-white shadow-sm">
                  {badgeText}
                </span>
              )}

              {/* Title */}
              <h1 className="font-heading text-[24px] sm:text-[32px] lg:text-[34px] font-bold text-[#292329] leading-[1.16] pr-4">
                {product.name}
              </h1>

              {/* Rating Row */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      className={
                        product.rating > 0 && i < Math.round(product.rating)
                          ? 'fill-[#D5A64A] text-[#D5A64A]'
                          : 'text-[#EDE7E8]'
                      }
                    />
                  ))}
                </div>
                {product.rating > 0 && reviewCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="text-xs sm:text-[13px] text-[#292329] hover:text-[#871C45] transition-colors cursor-pointer"
                  >
                    <strong className="font-semibold">{product.rating.toFixed(1)}</strong>{' '}
                    <span className="text-[#777078]">({reviewCount} {reviewCount === 1 ? 'Review' : 'Reviews'})</span>
                  </button>
                ) : (
                  <span className="text-xs text-[#777078]">No ratings yet</span>
                )}
              </div>

              {/* Short Description */}
              {product.description && (
                <p className="text-[13.5px] sm:text-sm text-[#777078] leading-[1.6] line-clamp-3 max-w-xl">
                  {product.description}
                </p>
              )}

              {/* Pricing Row */}
              <div className="pt-1 flex items-center flex-wrap gap-3">
                <span className="font-body font-bold text-[26px] sm:text-[30px] text-[#871C45] leading-none">
                  {showFrom && <span className="text-sm font-normal text-[#777078] mr-1">From</span>}
                  {formatINR(unitPrice)}
                </span>

                {unitCompareAtPrice > unitPrice && (
                  <span className="text-base sm:text-lg text-[#A19AA0] line-through leading-none">
                    {formatINR(unitCompareAtPrice)}
                  </span>
                )}

                {discount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-[#871C45] text-white text-[11px] font-bold tracking-[0.04em] uppercase">
                    {discount}% OFF
                  </span>
                )}
              </div>

              {/* Stock Availability */}
              <div className="flex items-center gap-2 text-xs sm:text-[13px]">
                {sizeOutOfStock || isCompletelyOutOfStock ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C03945]" />
                    <span className="font-semibold text-[#C03945]">Out of Stock</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27845A]" />
                    <span className="font-semibold text-[#27845A]">In Stock</span>
                    {lowStockLeft && (
                      <span className="text-[#777078]">(Only {lowStockLeft} left)</span>
                    )}
                  </>
                )}
              </div>

              {/* Gold hairline + diamond divider */}
              <div className="flex items-center gap-2 pt-2" aria-hidden="true">
                <span className="h-px flex-1 bg-[#EDE7E8]" />
                <span className="w-2 h-2 rotate-45 bg-[#D5A64A]" />
                <span className="h-px flex-1 bg-[#EDE7E8]" />
              </div>

              {/* Existing Color / Size / Sleeve / Zip / Add-on Selector */}
              <div className="pt-1">
                {showSizeChartButton && (
                  <div className="flex justify-end -mb-6 relative z-10">
                    <button
                      type="button"
                      onClick={() => setSizeChartOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#871C45] hover:text-[#681332] transition-colors cursor-pointer"
                    >
                      <Ruler size={14} strokeWidth={1.8} />
                      <span>Size Chart</span>
                    </button>
                  </div>
                )}

                <ColorSizeSelector
                  variants={product.variants}
                  activeVariant={activeVariant}
                  onColorChange={handleColorChange}
                  activeSize={activeSize}
                  onSizeChange={handleSizeChange}
                  categoryType={product.category?.type}
                  hasSizeChart={false}
                  onViewSizeChart={() => setSizeChartOpen(true)}
                  sleeveOptions={product.sleeveOptions}
                  zipOptions={product.zipOptions}
                  activeSleeve={activeSleeve}
                  onSleeveChange={setActiveSleeve}
                  activeZip={activeZip}
                  onZipChange={setActiveZip}
                  pantOptions={product.pantOptions}
                  activePantId={activePantId}
                  onPantChange={handlePantChange}
                  shawlOptions={product.shawlOptions}
                  activeShawlId={activeShawlId}
                  onShawlChange={handleShawlChange}
                  formatINR={formatINR}
                />
              </div>

              {/* Quantity Selector */}
              <div className="pt-2">
                <span className="block text-[13px] font-semibold text-[#292329] mb-2">Quantity</span>
                <div className="inline-flex items-center rounded-[10px] border border-[#EDE7E8] bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-base font-medium text-[#292329] hover:bg-[#F8EDF1] hover:text-[#871C45] transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-12 text-center text-sm font-semibold text-[#292329]">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => (stock > 0 && finiteStock ? Math.min(stock, q + 1) : q + 1))}
                    disabled={plusDisabled}
                    className="w-10 h-10 flex items-center justify-center text-base font-medium text-[#292329] hover:bg-[#F8EDF1] hover:text-[#871C45] transition-colors disabled:opacity-35 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons Row: Add to Cart | Buy Now | Wishlist */}
              <div className="pt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={sizeOutOfStock || isCompletelyOutOfStock}
                  className="flex-1 h-12 rounded-[12px] bg-[#871C45] hover:bg-[#681332] text-white text-[13px] sm:text-sm font-semibold transition-all shadow-[0_8px_20px_-8px_rgba(135,28,69,0.5)] flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
                >
                  <ShoppingBag size={16} strokeWidth={1.8} />
                  <span>{sizeOutOfStock || isCompletelyOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={sizeOutOfStock || isCompletelyOutOfStock}
                  className="flex-1 h-12 rounded-[12px] bg-white hover:bg-[#FBF6EA] text-[#871C45] border border-[#D5A64A] text-[13px] sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
                >
                  <Zap size={16} strokeWidth={1.8} className="text-[#871C45]" />
                  <span>{sizeOutOfStock || isCompletelyOutOfStock ? 'Sold Out' : 'Buy Now'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleWish}
                  aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={wished}
                  className="w-12 h-12 shrink-0 rounded-[12px] bg-white border border-[#EDE7E8] hover:border-[#871C45] hover:bg-[#F8EDF1] flex items-center justify-center text-[#871C45] transition-colors cursor-pointer"
                >
                  <Heart size={18} strokeWidth={1.75} fill={wished ? '#871C45' : 'none'} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── DYNAMIC TRUST BENEFITS STRIP (managed in /admin/settings) ── */}
        {(() => {
          const activeBenefits = (Array.isArray(trustBenefits) ? trustBenefits : []).filter(
            (b) => b?.enabled !== false && String(b?.title || '').trim()
          );
          if (!activeBenefits.length) return null;
          const colsClass =
            activeBenefits.length === 1
              ? 'grid-cols-1'
              : activeBenefits.length === 2
              ? 'grid-cols-2'
              : activeBenefits.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-2 lg:grid-cols-4';
          return (
            <section className="mt-10 sm:mt-12 border-y border-[#EDE7E8] bg-white">
              <div className={`grid ${colsClass} divide-y lg:divide-y-0 lg:divide-x divide-[#EDE7E8]`}>
                {activeBenefits.map((b, idx) => {
                  const Icon = TRUST_ICON_MAP[b.icon] || ShieldCheck;
                  return (
                    <div
                      key={`${b.title}-${idx}`}
                      className="flex items-center justify-center gap-2.5 py-4 sm:py-5 px-3 text-center"
                    >
                      <Icon size={20} strokeWidth={1.6} className="text-[#871C45] shrink-0" />
                      <span className="text-xs sm:text-[13px] font-semibold text-[#292329]">{b.title}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })()}

        {/* ── PRODUCT INFORMATION TABS CARD ── */}
        <section className="mt-8 sm:mt-10 bg-white rounded-[18px] border border-[#EDE7E8] overflow-hidden shadow-[0_6px_24px_rgba(41,35,41,0.03)]">
          {/* Tab Headers */}
          <div
            className="flex items-center overflow-x-auto no-scrollbar border-b border-[#EDE7E8] bg-white px-2 sm:px-4 pt-2"
            role="tablist"
            aria-label="Product information"
          >
            {[
              { id: 'description', label: 'Description' },
              { id: 'specifications', label: 'Specifications' },
              { id: 'fabric', label: 'Fabric & Care' },
              { id: 'reviews', label: `Reviews (${reviewCount})` },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 px-5 sm:px-7 py-3 text-xs sm:text-sm transition-colors cursor-pointer rounded-t-[14px] whitespace-nowrap ${
                    active
                      ? 'bg-[#F8EDF1] text-[#871C45] font-bold border-b-2 border-[#871C45]'
                      : 'bg-transparent text-[#292329] font-medium hover:text-[#871C45]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          <div className="relative p-5 sm:p-8 min-h-[160px]">
            {activeTab === 'description' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-6 pr-0 md:pr-6">
                  <h2 className="font-heading text-lg sm:text-xl font-bold text-[#871C45] mb-3">
                    Product Description
                  </h2>
                  <p className="text-sm text-[#292329]/85 leading-[1.7] whitespace-pre-wrap">
                    {product.description || 'Details will be updated soon.'}
                  </p>
                </div>

                {specsList.length > 0 && (
                  <div className="md:col-span-6 md:border-l md:border-[#EDE7E8] md:pl-8 relative z-10">
                    <dl className="space-y-2.5 text-sm">
                      {specsList.map((row) => (
                        <div key={row.label} className="flex items-baseline gap-3">
                          <dt className="w-28 shrink-0 font-semibold text-[#292329]">{row.label}</dt>
                          <dd className="text-[#292329]/85">
                            <span className="mr-2 text-[#777078]">:</span>
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                <GoldFloralAccent className="hidden md:block absolute bottom-2 right-3" />
              </div>
            )}

            {activeTab === 'specifications' && (
              <div>
                <h2 className="font-heading text-lg sm:text-xl font-bold text-[#871C45] mb-4">
                  Specifications
                </h2>
                {specsList.length > 0 ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 text-sm max-w-3xl">
                    {specsList.map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between border-b border-[#F1ECEE] pb-2 gap-4">
                        <dt className="font-semibold text-[#292329]">{row.label}</dt>
                        <dd className="text-[#777078] text-right">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-sm text-[#777078]">No additional specifications listed for this product.</p>
                )}
              </div>
            )}

            {activeTab === 'fabric' && (
              <div className="space-y-4 max-w-2xl">
                <h2 className="font-heading text-lg sm:text-xl font-bold text-[#871C45]">
                  Fabric &amp; Care
                </h2>
                {product.fabric && (
                  <p className="text-sm text-[#292329]">
                    <strong>Fabric:</strong> <span className="text-[#777078]">{product.fabric}</span>
                  </p>
                )}
                <p className="text-sm text-[#777078] leading-relaxed whitespace-pre-wrap">
                  {product.careInstructions ||
                    'Handle delicately. Follow garment label care instructions for lasting color and fabric quality.'}
                </p>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="-m-2 sm:-m-4">
                <ProductReviewsSection product={product} initialReviews={reviews} />
              </div>
            )}
          </div>
        </section>

        {/* ── RELATED PRODUCTS (2 cards on mobile Heritage Arch carousel) ── */}
        <RelatedProducts items={related} />
      </div>

      {/* Modals */}
      {mounted && lightboxImg && <Lightbox src={lightboxImg} onClose={() => setLightboxImg(null)} />}
      {mounted && sizeChartOpen && showSizeChartButton && (
        <SizeChartModal
          sizeChart={normalizedSizeChart}
          category={product.category}
          productName={product.name}
          availableSizes={
            activeVariant?.sizes?.filter((s) => s.stock > 0).map((s) => s.size) || []
          }
          onClose={() => setSizeChartOpen(false)}
        />
      )}
    </div>
  );
}
