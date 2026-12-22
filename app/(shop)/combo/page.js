export const dynamic = 'force-dynamic';
import { dbConnect } from '@/lib/mongodb';
import Combo from '@/models/Combo';
import Link from 'next/link';
import { formatINR } from '@/lib/utils';
import { LotusDivider } from '@/components/Decor';
import { Tag, Sparkles, ArrowRight, PackageOpen } from 'lucide-react';

async function getCombos() {
  try {
    await dbConnect();
    const combos = await Combo.find({ isActive: true }).sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(combos));
  } catch (err) {
    console.error('Error fetching combos:', err?.message || err);
    return [];
  }
}

export const metadata = {
  title: 'Combo Collections | ZIA TRENDS',
  description:
    'Discover curated combo sets and multi-pack offers from ZIA TRENDS. Thoughtfully paired ethnic wear with exclusive bundle savings.',
};

export default async function CombosPage() {
  const combos = await getCombos();

  return (
    <div className="bg-white min-h-screen py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Editorial Header */}
        <div className="mb-12 sm:mb-14 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.24em] font-semibold text-[#AE7C28] mb-2">
            <Sparkles size={12} className="text-[#D5A64A]" />
            Curated Bundles
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#292329] tracking-tight leading-tight">
            The Art of a Perfect <span className="text-[#871C45]">Combination.</span>
          </h1>
          <LotusDivider className="mt-4" />
          <p className="mt-3 text-sm sm:text-base text-[#777078] leading-relaxed">
            Buy together and save more. Explore our thoughtfully paired multi-piece collections and color packs.
          </p>
        </div>

        {/* Empty State */}
        {combos.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-[16px] border border-[#EDE7E8] p-8 max-w-lg mx-auto">
            <PackageOpen size={36} className="mx-auto text-[#D5A64A] mb-3" />
            <h2 className="font-heading text-2xl font-bold text-[#292329]">No Active Combo Sets</h2>
            <p className="text-sm text-[#777078] mt-2 leading-relaxed">
              We are curating new seasonal combinations. Please check back shortly.
            </p>
            <Link
              href="/products"
              className="mt-6 btn-primary text-xs uppercase tracking-[0.14em]"
            >
              <span>Explore All Collections</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {combos.map((c) => {
              const isColorPack = c.type === 'color-pack';
              const cheapestPack = isColorPack && c.packOptions?.length
                ? c.packOptions.reduce((min, p) => (p.price < min.price ? p : min), c.packOptions[0])
                : null;

              const cover = c.images?.[0] || c.image;
              const displayPrice = isColorPack ? cheapestPack?.price ?? 0 : c.comboPrice;
              const displayOriginal = isColorPack ? cheapestPack?.originalPrice ?? 0 : c.originalPrice;
              const savings = displayOriginal > displayPrice ? displayOriginal - displayPrice : 0;
              const pct = displayOriginal > 0 ? Math.round((savings / displayOriginal) * 100) : 0;

              return (
                <Link
                  key={c._id}
                  href={`/combo/${c.slug}`}
                  className="group relative flex flex-col bg-white rounded-[12px] overflow-hidden border border-[#EDE7E8] hover:border-[#D5A64A] shadow-[0_4px_18px_rgba(41,35,41,0.04)] hover:shadow-[0_12px_28px_-10px_rgba(41,35,41,0.1)] transition-all duration-300"
                >
                  <div className="relative w-full aspect-[4/5] overflow-hidden bg-[#FAF8F9]">
                    {cover ? (
                      <img
                        src={cover}
                        alt={c.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#FAF8F9]" />
                    )}

                    {pct > 0 && (
                      <div className="absolute top-2.5 left-2.5 badge-sale flex items-center gap-1">
                        <Tag size={10} /> {pct}% OFF
                      </div>
                    )}

                    {isColorPack && (
                      <div className="absolute top-2.5 right-2.5 badge-new">
                        Color Pack
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between border-t border-[#F1ECEE]">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#AE7C28] font-semibold block mb-1">
                        Combo Set
                      </span>
                      <h3 className="font-heading text-sm sm:text-[15px] font-semibold text-[#292329] line-clamp-1 group-hover:text-[#871C45] transition-colors">
                        {c.name}
                      </h3>
                      {c.description && (
                        <p className="text-xs text-[#777078] line-clamp-1 mt-1 hidden sm:block">
                          {c.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#F1ECEE] flex items-baseline justify-between gap-2 flex-wrap">
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold text-sm sm:text-base text-[#871C45]">
                          {isColorPack && 'From '}{formatINR(displayPrice)}
                        </span>
                        {savings > 0 && (
                          <span className="text-xs text-[#777078] line-through">
                            {formatINR(displayOriginal)}
                          </span>
                        )}
                      </div>

                      {savings > 0 && (
                        <span className="text-[10.5px] text-[#AE7C28] font-semibold">
                          Save {formatINR(savings)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
