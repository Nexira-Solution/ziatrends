import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import ProductCard from '@/components/ProductCard';
import CategoryFilters from '@/components/CategoryFilters';
import Pagination from '@/components/Pagination';
import { LotusDivider } from '@/components/Decor';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { toCardProduct, CARD_SELECT } from '@/lib/cardProduct';
import { ChevronRight, ArrowRight } from 'lucide-react';

const PAGE_SIZE = 24;
const MAX_PAGE = 100;

const SORT_MAP = {
  newest: { createdAt: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
};

const FLAG_QUERY = {
  bestseller: { isBestSeller: true },
  topseller: { isTopSeller: true },
  newarrival: { isActiveSeller: true },
};

function flagToSortValue(flag) {
  if (flag === 'bestseller') return 'bestselling';
  if (flag === 'newarrival') return 'newarrival';
  return 'newest';
}

function sortToApiSort(sort) {
  if (sort === 'newarrival') return 'newest';
  if (sort === 'bestselling') return 'popular';
  return SORT_MAP[sort] ? sort : 'newest';
}

const getCategoryPageData = unstable_cache(
  async (slug, apiSort, flag, page) => {
    await dbConnect();

    const category = await Category.findOne({ slug, isActive: true })
      .populate('parent', 'name slug')
      .lean();
    if (!category) return null;

    const subs = await Category.find({ parent: category._id, isActive: true })
      .select('name slug image')
      .lean();

    const categoryIds = [category._id, ...subs.map((s) => s._id)];
    const query = {
      isActive: true,
      category: { $in: categoryIds },
      ...(FLAG_QUERY[flag] || {}),
    };

    const [products, total] = await Promise.all([
      Product.find(query)
        .select(CARD_SELECT)
        .sort({ ...SORT_MAP[apiSort], _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Product.countDocuments(query),
    ]);

    const plain = JSON.parse(JSON.stringify({ category, subs, products }));
    return {
      category: {
        name: plain.category.name,
        slug: plain.category.slug,
        image: plain.category.image || null,
        description: plain.category.description || '',
        parent: plain.category.parent
          ? { name: plain.category.parent.name, slug: plain.category.parent.slug }
          : null,
      },
      subcategories: plain.subs,
      cards: plain.products.map(toCardProduct),
      total,
    };
  },
  ['category-page'],
  { revalidate: 600, tags: ['products', 'categories'] }
);

function parseParams(sp) {
  const flag = FLAG_QUERY[sp?.flag] ? sp.flag : null;
  const sortValue = SORT_MAP[sp?.sort] ? sp.sort : flagToSortValue(flag);
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);
  return { flag, sortValue, apiSort: sortToApiSort(sortValue), page };
}

function buildHeading(flag, name) {
  const suffix = name ? ` in ${name}` : '';
  if (flag === 'bestseller') return `Best Sellers${suffix}`;
  if (flag === 'topseller') return `Top Sellers${suffix}`;
  if (flag === 'newarrival') return `New Arrivals${suffix}`;
  return name || 'Collection';
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const { flag, apiSort, page } = parseParams(sp);
  try {
    const data = await getCategoryPageData(slug, apiSort, flag, page);
    if (!data) return {};
    return {
      title: `${buildHeading(flag, data.category.name)} | ZIA TRENDS`,
      description:
        data.category.description ||
        `Shop elegant ${data.category.name} from ZIA TRENDS. Quality fabrics, timeless silhouettes, and fast delivery across India.`,
    };
  } catch {
    return {
      title: 'Collection | ZIA TRENDS',
    };
  }
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const { flag, sortValue, apiSort, page } = parseParams(sp);

  let data = null;
  try {
    data = await getCategoryPageData(slug, apiSort, flag, page);
  } catch (err) {
    console.error('Error loading category page:', err?.message || err);
  }
  if (!data) notFound();

  const { category, subcategories, cards, total } = data;
  const heading = buildHeading(flag, category.name);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(n) {
    const qs = new URLSearchParams();
    if (flag) qs.set('flag', flag);
    if (SORT_MAP[sp?.sort] && sp.sort !== 'newest') qs.set('sort', sp.sort);
    if (n > 1) qs.set('page', String(n));
    const str = qs.toString();
    return str ? `/category/${slug}?${str}` : `/category/${slug}`;
  }

  return (
    <div className="bg-white min-h-screen py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <nav className="flex items-center flex-wrap gap-1.5 text-xs text-[#777078] mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#871C45] transition-colors">Home</Link>
          <ChevronRight size={12} className="text-[#D5A64A]" />
          <Link href="/products" className="hover:text-[#871C45] transition-colors">Collections</Link>
          {category.parent && (
            <>
              <ChevronRight size={12} className="text-[#D5A64A]" />
              <Link href={`/category/${category.parent.slug}`} className="hover:text-[#871C45] transition-colors">
                {category.parent.name}
              </Link>
            </>
          )}
          <ChevronRight size={12} className="text-[#D5A64A]" />
          <span className="text-[#292329] font-medium">{category.name}</span>
        </nav>

        {/* Optional 16:9 Editorial Collection Banner (only when existing category.image is available) */}
        {category.image ? (
          <section className="relative mb-10 rounded-[18px] overflow-hidden border border-[#EDE7E8] aspect-[16/9] sm:aspect-[21/9] bg-[#FAF8F9]">
            <img
              src={category.image}
              alt={category.name}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#292329]/75 via-[#292329]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="text-[10.5px] uppercase tracking-[0.26em] font-semibold text-[#F1D79B] block mb-1.5">
                  Collection Edit
                </span>
                <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-tight">
                  {heading}
                </h1>
                {category.description && (
                  <p className="mt-2 text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-2">
                    {category.description}
                  </p>
                )}
              </div>
              <span className="self-start sm:self-end text-xs font-medium bg-white/95 text-[#871C45] px-4 py-1.5 rounded-full shrink-0">
                <strong>{total}</strong> {total === 1 ? 'Design' : 'Designs'}
              </span>
            </div>
          </section>
        ) : (
          <header className="text-center mb-10 animate-fade-in">
            <span className="section-eyebrow block mb-2">Collection Edit</span>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#292329] tracking-tight">
              <span className="text-[#871C45]">{heading}</span>
            </h1>
            <LotusDivider className="mt-4" />
            <p className="mt-3 text-sm sm:text-base text-[#777078] max-w-2xl mx-auto leading-relaxed">
              {category.description ||
                `Discover our curated range of ${category.name}, designed with rich fabrics, graceful drapes, and timeless charm.`}
            </p>
            <span className="inline-block mt-4 text-xs text-[#777078] bg-[#FAF8F9] border border-[#EDE7E8] px-4 py-1.5 rounded-full">
              <strong className="text-[#871C45] font-semibold">{total}</strong> {total === 1 ? 'Design' : 'Designs'} Available
            </span>
          </header>
        )}

        {/* Subcategories */}
        {subcategories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-[#AE7C28] font-semibold mb-3">
              Explore Subcategories
            </h2>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {subcategories.map((sub) => (
                <Link
                  key={sub._id}
                  href={`/category/${sub.slug}`}
                  prefetch={false}
                  className="shrink-0 flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-[#EDE7E8] hover:border-[#D5A64A] hover:bg-[#F8EDF1] transition-all group"
                >
                  {sub.image && (
                    <div className="w-7 h-7 rounded-full overflow-hidden bg-[#F8EDF1] shrink-0">
                      <img src={sub.image} alt={sub.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <span className="text-xs font-medium text-[#292329] group-hover:text-[#871C45] transition-colors">
                    {sub.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Sort Toolbar */}
        <CategoryFilters sort={sortValue} />

        {/* Products Grid */}
        {cards.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-[16px] border border-[#EDE7E8] p-8 max-w-lg mx-auto">
            <LotusDivider className="mb-5" />
            <h2 className="font-heading text-2xl font-bold text-[#292329]">
              Nothing Here <span className="text-[#871C45]">Just Yet.</span>
            </h2>
            <p className="text-sm text-[#777078] mt-2 leading-relaxed">
              Explore other collections to discover your next favourite style.
            </p>
            <Link
              href="/products"
              className="mt-6 btn-primary text-xs uppercase tracking-[0.14em]"
            >
              <span>Explore Collections</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {cards.map((p, i) => (
              <ProductCard key={p._id} product={p} priority={page === 1 && i < 4} />
            ))}
          </div>
        )}

        {/* Numbered Pagination */}
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          basePath={`/category/${slug}`}
          buildHref={pageHref}
        />

      </div>
    </div>
  );
}
