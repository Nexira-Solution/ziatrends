import { dbConnect } from '@/lib/mongodb';
import Banner from '@/models/Banner';
import Product from '@/models/Product';
import Review from '@/models/Review';
import Combo from '@/models/Combo';
import Category from '@/models/Category';
import BannerCarousel from '@/components/BannerCarousel';
import CategoryShowcase from '@/components/home/CategoryShowcase';
import Reveal from '@/components/Reveal';
import { LotusDivider } from '@/components/Decor';
import ProductCard from '@/components/ProductCard';
import ReviewSection from '@/components/ReviewSection';
import Reel from '@/models/Reel';
import ReelsSection from '@/components/ReelsSection';
import Settings from '@/models/Settings';

import Link from 'next/link';
import Image from 'next/image';
import { formatINR } from '@/lib/utils';
import { toCardProduct } from '@/lib/cardProduct';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  HeartHandshake,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const FEATURED_LIMIT = 8;
const REELS_LIMIT = 10;

// Sample products shown only while the database has no products yet
const SAMPLE_PRODUCTS = [
  {
    _id: 'sample-p1',
    name: 'Floral Anarkali Rayon Umbrella Kurti',
    slug: 'floral-anarkali-rayon-umbrella-kurti',
    basePrice: 799,
    rating: 4.9,
    soldCount: 142,
    isBestSeller: true,
    variants: [
      {
        sku: 'ZT-KURTI-01',
        title: 'Burgundy Wine',
        price: 799,
        originalPrice: 1299,
        images: [
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 25,
      },
    ],
  },
  {
    _id: 'sample-p2',
    name: 'Pure Cotton Straight Cut Side Open Kurti',
    slug: 'pure-cotton-straight-cut-side-open-kurti',
    basePrice: 549,
    rating: 4.8,
    soldCount: 98,
    isTopSeller: true,
    variants: [
      {
        sku: 'ZT-KURTI-02',
        title: 'Sage Green',
        price: 549,
        originalPrice: 899,
        images: [
          'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 18,
      },
    ],
  },
  {
    _id: 'sample-p3',
    name: 'Handcrafted Festive Salwar Suit Set (With Dupatta)',
    slug: 'handcrafted-festive-salwar-suit-set',
    basePrice: 1299,
    rating: 5.0,
    soldCount: 86,
    isBestSeller: true,
    variants: [
      {
        sku: 'ZT-SALWAR-01',
        title: 'Ivory Gold',
        price: 1299,
        originalPrice: 1999,
        images: [
          'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 12,
      },
    ],
  },
  {
    _id: 'sample-p4',
    name: 'Soft Breathable Cotton Printed Daily Nighty',
    slug: 'soft-breathable-cotton-printed-daily-nighty',
    basePrice: 399,
    rating: 4.9,
    soldCount: 210,
    isTopSeller: true,
    variants: [
      {
        sku: 'ZT-NIGHTY-01',
        title: 'Rose Blush',
        price: 399,
        originalPrice: 650,
        images: [
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 30,
      },
    ],
  },
  {
    _id: 'sample-p5',
    name: 'Chic Embroidered 2-Piece Kurti & Pant Set',
    slug: 'chic-embroidered-2-piece-kurti-pant-set',
    basePrice: 999,
    rating: 4.8,
    soldCount: 74,
    variants: [
      {
        sku: 'ZT-SET-01',
        title: 'Classic Ivory',
        price: 999,
        originalPrice: 1499,
        images: [
          'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 15,
      },
    ],
  },
  {
    _id: 'sample-p6',
    name: 'Tiered Flared Umbrella Party Kurti',
    slug: 'tiered-flared-umbrella-party-kurti',
    basePrice: 849,
    rating: 4.9,
    soldCount: 115,
    variants: [
      {
        sku: 'ZT-KURTI-03',
        title: 'Royal Maroon',
        price: 849,
        originalPrice: 1350,
        images: [
          'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 20,
      },
    ],
  },
  {
    _id: 'sample-p7',
    name: 'Traditional Jaipuri Printed A-Line Kurti',
    slug: 'traditional-jaipuri-printed-a-line-kurti',
    basePrice: 649,
    rating: 4.7,
    soldCount: 65,
    variants: [
      {
        sku: 'ZT-KURTI-04',
        title: 'Heritage Gold',
        price: 649,
        originalPrice: 999,
        images: [
          'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 22,
      },
    ],
  },
  {
    _id: 'sample-p8',
    name: 'Loom-Woven Comfort Fit Salwar Kurti Duo',
    slug: 'loom-woven-comfort-fit-salwar-kurti-duo',
    basePrice: 1149,
    rating: 5.0,
    soldCount: 92,
    variants: [
      {
        sku: 'ZT-SALWAR-02',
        title: 'Champagne Gold',
        price: 1149,
        originalPrice: 1750,
        images: [
          'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
        ],
        stock: 14,
      },
    ],
  },
];

const SAMPLE_SIZES = ['S', 'M', 'L', 'XL'].map((size, i) => ({ size, stock: [6, 9, 4, 2][i] }));
const SAMPLE_SILK_SAREE = {
  _id: 'sample-saree',
  name: 'Silk Cotton Saree',
  slug: 'silk-cotton-saree',
  basePrice: 2099,
  rating: 0,
  reviewCount: 0,
  description: 'Elegant silk cotton saree with traditional zari border.',
  isBestSeller: true,
  variants: [
    { _id: 'sv1', color: 'Burgundy', colorHex: '#871C45', price: 2099, compareAtPrice: 2999, images: ['/images/hero/hero-model.jpg'], sizes: [{ size: 'Free', stock: 3 }] },
    { _id: 'sv2', color: 'Gold', colorHex: '#D5A64A', price: 2099, compareAtPrice: 2999, images: ['/images/hero/hero-model.jpg'], sizes: [{ size: 'Free', stock: 3 }] },
    { _id: 'sv3', color: 'Maroon', colorHex: '#681331', price: 2099, compareAtPrice: 2999, images: ['/images/hero/hero-model.jpg'], sizes: [{ size: 'Free', stock: 3 }] },
  ],
};
const SAMPLE_PRODUCTS_READY = [
  SAMPLE_SILK_SAREE,
  ...SAMPLE_PRODUCTS.map((p) => ({
    ...p,
    rating: 0,
    reviewCount: 0,
    description: 'Soft, breathable fabric with a graceful fall and boutique-quality stitching.',
    variants: p.variants.map((v, i) => ({
      ...v,
      _id: `${p._id}-v${i}`,
      color: v.title,
      compareAtPrice: v.originalPrice,
      sizes: SAMPLE_SIZES,
    })),
  })),
];

async function getData() {
  try {
    await dbConnect();
    const [banners, newArrivals, reviews, combos, categories, reels, settings] = await Promise.all([
      Banner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      Product.find({ isActive: true, isActiveSeller: true })
        .sort({ createdAt: -1 })
        .limit(FEATURED_LIMIT)
        .lean(),
      Review.find({ $or: [{ status: 'approved' }, { isApproved: true }], isFeatured: true }).populate('product', 'name').limit(10).lean(),
      Combo.find({ isActive: true }).sort({ createdAt: -1 }).limit(6).lean(),
      Category.find({ isActive: true, parent: null }).sort({ sortOrder: 1, name: 1 }).limit(10).lean(),
      Reel.find({ isActive: true })
        .sort({ sortOrder: 1, createdAt: -1 })
        .populate('product', 'name slug')
        .limit(REELS_LIMIT)
        .lean(),
      Settings.findOne({ key: 'global' }).select('aboutBanner storeName tagline').lean(),
    ]);

    return JSON.parse(
      JSON.stringify({
        banners,
        newArrivals,
        reviews,
        combos,
        categories,
        reels,
        settings: settings || {},
      })
    );
  } catch (err) {
    console.error('Database connection or query error in HomePage getData():', err?.message || err);
    return {
      banners: [],
      newArrivals: [],
      reviews: [],
      combos: [],
      categories: [],
      reels: [],
      settings: {},
    };
  }
}

export default async function HomePage() {
  const {
    banners,
    newArrivals: dbArrivals,
    reviews,
    combos: dbCombos,
    categories: plainCategories,
    reels,
    settings = {},
  } = await getData();

  const aboutBanner = {
    eyebrow: settings?.aboutBanner?.eyebrow || 'The House of ZIA',
    heading: settings?.aboutBanner?.heading || 'Crafted with devotion, designed for',
    highlight: settings?.aboutBanner?.highlight || 'modern grace',
    description:
      settings?.aboutBanner?.description ||
      'At ZIA TRENDS every piece is chosen with discernment — breezy daily cottons, graceful rayon flares, festive salwar ensembles and timeless sarees delivered with care to your doorstep.',
    image: settings?.aboutBanner?.image || '/images/hero/hero-model.jpg',
    ctaText: settings?.aboutBanner?.ctaText || 'Read Our Story',
    ctaHref: settings?.aboutBanner?.ctaHref || '/about',
  };

  const displayProducts = dbArrivals && dbArrivals.length > 0 ? dbArrivals : SAMPLE_PRODUCTS_READY;
  const displayCombos = dbCombos || [];

  return (
    <div className="overflow-x-hidden bg-white">
      {/* ── HERO (admin banners if any, otherwise the luxury editorial hero) ── */}
      <BannerCarousel banners={banners} watchHref={reels?.length ? '#reels' : '/combo'} />

      {/* ── CATEGORY SHOWCASE (arched editorial gallery) ── */}
      <CategoryShowcase categories={plainCategories} />

      {/* ── NEW ARRIVALS / FEATURED COLLECTION ── */}
      <section className="relative py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-12 sm:mb-16">
            <span className="section-eyebrow block mb-2">New Season</span>
            <h2 className="font-heading font-bold text-3xl sm:text-5xl text-[#262025]">
              Fresh <span className="text-[#871C45]">Arrivals</span>
            </h2>
            <LotusDivider className="mt-4" />
            <p className="mt-3 text-sm sm:text-base text-[#777078] max-w-md mx-auto">
              Refined silhouettes curated to celebrate every moment with effortless grace.
            </p>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-0 gap-y-6 sm:gap-y-10">
            {displayProducts.map((p) => (
              <ProductCard key={p._id} product={toCardProduct(p)} />
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link href="/products" className="btn-primary group text-xs sm:text-[13px] uppercase tracking-[0.16em]">
              <span>Explore All Collections</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── COMBO OFFERS ── */}
      {displayCombos?.length > 0 && (
        <section className="relative py-16 sm:py-24 bg-white border-t border-[#EDE7E8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center mb-12">
              <span className="section-eyebrow block mb-2">Thoughtful Pairings</span>
              <h2 className="font-heading font-bold text-3xl sm:text-5xl text-[#262025]">
                Combo <span className="text-[#871C45]">Collections</span>
              </h2>
              <LotusDivider className="mt-4" />
              <p className="mt-3 text-sm sm:text-base text-[#777078] max-w-md mx-auto">
                Curated looks bundled together for elevated style and exclusive savings.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {displayCombos.map((c) => {
                const isColorPack = c.type === 'color-pack';
                const cheapestPack =
                  isColorPack && c.packOptions?.length
                    ? c.packOptions.reduce((min, p) => (p.price < min.price ? p : min), c.packOptions[0])
                    : null;

                const cover = c.images?.[0] || c.image;
                const displayPrice = isColorPack ? cheapestPack?.price ?? 0 : c.comboPrice;
                const originalPrice = isColorPack ? cheapestPack?.originalPrice ?? 0 : c.originalPrice;
                const savings = originalPrice > displayPrice ? originalPrice - displayPrice : 0;

                return (
                  <Link
                    key={c._id}
                    href={`/combo/${c.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[16px] bg-white border border-[#EDE7E8] hover:border-[#D5A64A] shadow-[0_6px_24px_rgba(40,20,30,0.04)] hover:shadow-[0_14px_34px_-10px_rgba(40,20,30,0.1)] transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden bg-[#FBF8F8]">
                      {cover ? (
                        <img
                          src={cover}
                          alt={c.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm text-[#777078]">Combo set</div>
                      )}
                      {savings > 0 && (
                        <span className="absolute top-3 left-3 rounded-full bg-[#F9EFF3] border border-[#871C45]/15 px-3 py-1 text-[11px] font-semibold text-[#871C45] shadow-sm">
                          Save {formatINR(savings)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <h3 className="font-heading font-semibold text-lg sm:text-xl text-[#262025] group-hover:text-[#871C45] transition-colors">
                          {c.name}
                        </h3>
                        {c.description && (
                          <p className="mt-1.5 text-sm text-[#777078] line-clamp-2">{c.description}</p>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#F1EBED] flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="font-body font-bold text-xl text-[#871C45]">{formatINR(displayPrice)}</span>
                          {originalPrice > displayPrice && (
                            <span className="text-sm text-[#777078] line-through">{formatINR(originalPrice)}</span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.12em] font-semibold text-[#871C45] group-hover:text-[#681331]">
                          View Set <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── BRAND STORY BANNER (40vh, dynamic from Site Settings) ── */}
      <section className="relative py-10 sm:py-14 bg-white border-t border-[#EDE7E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative w-full h-[40vh] min-h-[300px] sm:min-h-[320px] rounded-[20px] sm:rounded-[28px] overflow-hidden border border-[#D5A64A]/45 shadow-[0_18px_46px_-18px_rgba(41,35,41,0.22)]">
            {/* Background Image (editable in Admin → Settings) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={aboutBanner.image}
              alt={aboutBanner.eyebrow}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            {/* Refined burgundy-maroon readable overlay */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(41,14,26,0.82) 0%, rgba(135,28,69,0.62) 52%, rgba(41,14,26,0.25) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Banner Content */}
            <div className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-12 lg:px-16 max-w-2xl">
              <span className="text-[11px] uppercase tracking-[0.26em] font-semibold text-[#F1D79B] block mb-2.5">
                {aboutBanner.eyebrow}
              </span>
              <h2 className="font-bold text-2xl sm:text-4xl lg:text-[42px] leading-[1.12] text-white">
                {aboutBanner.heading}{' '}
                <span className="text-[#F1D79B]">{aboutBanner.highlight}</span>
              </h2>
              <div className="h-px w-14 bg-[#D5A64A] my-3.5" />
              <p className="text-xs sm:text-sm md:text-[15px] leading-relaxed text-white/90 line-clamp-3">
                {aboutBanner.description}
              </p>
              <div className="mt-5">
                <Link
                  href={aboutBanner.ctaHref}
                  className="inline-flex items-center gap-2 rounded-[10px] bg-white hover:bg-[#F8EDF1] text-[#871C45] px-5 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold border border-[#F1D79B] transition-colors shadow-sm"
                >
                  <span>{aboutBanner.ctaText}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CUSTOMER REVIEWS ── */}
      <ReviewSection reviews={reviews} />

      {/* ── VIDEO REELS (if configured) ── */}
      {reels?.length > 0 && (
        <div id="reels" className="scroll-mt-24">
          <ReelsSection reels={reels} />
        </div>
      )}

      {/* ── FINAL EDITORIAL CTA ── */}
      <section className="py-20 sm:py-28 bg-white border-t border-[#EDE7E8]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <span className="section-eyebrow block mb-3">Elevate Your Wardrobe</span>
          <h2 className="font-display font-semibold text-4xl sm:text-5xl lg:text-6xl text-[#262025] leading-tight">
            Ready to Set the <span className="italic text-[#871C45]">Trend?</span>
          </h2>
          <LotusDivider className="my-5" />
          <p className="text-sm sm:text-base text-[#777078] max-w-lg mx-auto leading-relaxed mb-9">
            Explore our complete range of sarees, kurtis, salwar sets and curated combos crafted for modern Indian elegance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/products"
              className="btn-primary w-full sm:w-auto text-xs sm:text-[13px] uppercase tracking-[0.16em]"
            >
              <span>Shop All Collections</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/combo"
              className="btn-secondary w-full sm:w-auto text-xs sm:text-[13px] uppercase tracking-[0.16em]"
            >
              <span>View Combo Offers</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
