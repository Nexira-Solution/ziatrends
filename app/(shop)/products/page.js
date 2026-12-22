export const dynamic = 'force-dynamic';

import { Suspense } from 'react';
import Link from 'next/link';
import ShowcaseGallery from '@/components/products/ShowcaseGallery';
import Pagination from '@/components/Pagination';
import { LotusDivider } from '@/components/Decor';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { toCardProduct, CARD_SELECT } from '@/lib/cardProduct';
import { ChevronRight } from 'lucide-react';

const PAGE_SIZE = 24;
const MAX_PAGE = 100;

const SORT_MAP = {
  newest: { createdAt: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
};

export const metadata = {
  title: 'All Products | ZIA TRENDS',
  description: "Explore the complete ZIA TRENDS luxury ethnic fashion exhibition — sarees, kurtis, salwar sets, and nighties. Let's Set the Trend!",
};

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;

  const category = sp?.category || 'all';
  const arrival = sp?.arrival || 'all';
  const sort = SORT_MAP[sp?.sort] ? sp.sort : 'newest';
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);

  await dbConnect();

  const baseFilter = {
    isActive: true,
    gender: { $nin: ['Men', 'Kids', 'men', 'kids'] },
  };

  let plainCategories = [];
  let totalAllCount = 0;

  try {
    const [categories, countRows, totalAll] = await Promise.all([
      Category.find({ isActive: true })
        .select('name slug _id image')
        .sort({ sortOrder: 1, name: 1 })
        .lean(),
      Product.aggregate([
        { $match: baseFilter },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Product.countDocuments(baseFilter),
    ]);

    const countMap = new Map(countRows.map((r) => [String(r._id), r.count]));
    totalAllCount = totalAll;

    plainCategories = JSON.parse(JSON.stringify(categories || [])).map((c) => ({
      ...c,
      count: countMap.get(String(c._id)) || 0,
    }));
  } catch (err) {
    console.error('Error fetching categories for filter:', err?.message || err);
  }

  const query = { ...baseFilter };
  const andConditions = [];

  if (category && category !== 'all') {
    const selectedCat = plainCategories.find(
      (c) => c.slug === category || String(c._id) === category
    );
    if (selectedCat) {
      query.category = selectedCat._id;
    }
  }

  if (arrival === 'new') {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    andConditions.push({
      $or: [
        { createdAt: { $gte: thirtyDaysAgo } },
        { createdAt: { $gte: ninetyDaysAgo } },
        { isFeatured: true },
        { isTopSeller: true },
        { isBestSeller: true },
      ],
    });
  }

  if (andConditions.length > 0) {
    query.$and = andConditions;
  }

  const sortStage = { ...SORT_MAP[sort], _id: -1 };

  let cards = [];
  let total = 0;
  try {
    const [products, count] = await Promise.all([
      Product.find(query)
        .select(CARD_SELECT)
        .sort(sortStage)
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Product.countDocuments(query),
    ]);

    cards = JSON.parse(JSON.stringify(products || [])).map(toCardProduct);
    total = count;
  } catch (err) {
    console.error('Error fetching filtered products:', err?.message || err);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const allThumb = cards[0]?.variants?.[0]?.images?.[0] || plainCategories[0]?.image || '';

  const pageHref = (n) => {
    const p = new URLSearchParams();
    if (category && category !== 'all') p.set('category', category);
    if (arrival && arrival !== 'all') p.set('arrival', arrival);
    if (sort && sort !== 'newest') p.set('sort', sort);
    if (n > 1) p.set('page', String(n));
    const qs = p.toString();
    return qs ? `/products?${qs}` : '/products';
  };

  const selectedCatObj = category !== 'all'
    ? plainCategories.find((c) => c.slug === category || String(c._id) === category)
    : null;

  return (
    <div className="bg-white min-h-screen py-8 sm:py-12 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Subtle Breadcrumb */}
        <nav className="mb-5 flex items-center justify-center sm:justify-start gap-1.5 text-xs text-[#777078]" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#871C45] transition-colors">Home</Link>
          <ChevronRight size={12} className="text-[#D5A64A]" />
          <span className="text-[#292329] font-medium">
            {selectedCatObj ? selectedCatObj.name : 'All Products'}
          </span>
        </nav>

        {/* Centered Editorial Exhibition Heading */}
        <header className="text-center mb-8 sm:mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] font-semibold text-[#AE7C28] mb-2">
            <span className="h-px w-8 sm:w-14 bg-[#D5A64A]/70" />
            <span>{arrival === 'new' ? 'Freshly Curated' : 'The Heritage Collection'}</span>
            <span className="h-px w-8 sm:w-14 bg-[#D5A64A]/70" />
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-bold text-[#871C45] tracking-tight leading-[1.08]">
            {selectedCatObj ? selectedCatObj.name : 'All Products'}
          </h1>

          <p className="mt-2 font-display italic text-base sm:text-lg text-[#292329]/85 max-w-xl mx-auto">
            A curated collection of timeless designs for modern elegance.
          </p>

          <LotusDivider className="mt-3" />
        </header>

        {/* Arched Category Thumbnail Filter Strip + New Arrivals + Sort + Hanging Arch Grid */}
        <Suspense fallback={<div className="h-64 bg-[#FAF8F9] rounded-[16px] animate-pulse" />}>
          <ShowcaseGallery
            products={cards}
            categories={plainCategories}
            totalAllCount={totalAllCount}
            allThumb={allThumb}
            currentCategory={category}
            currentArrival={arrival}
            currentSort={sort}
          />
        </Suspense>

        {/* Numbered Pagination */}
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          basePath="/products"
          buildHref={pageHref}
        />

      </div>
    </div>
  );
}
