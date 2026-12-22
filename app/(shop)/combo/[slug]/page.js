export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { dbConnect } from '@/lib/mongodb';
import Combo from '@/models/Combo';
import { formatINR } from '@/lib/utils';
import AddComboButton from '@/components/AddComboButton';
import ColorPackSelector from '@/components/ColorPackSelector';
import ComboImageGallery from '@/components/ComboImageGallery';
import { Package, Tag, CheckCircle2, ChevronRight } from 'lucide-react';

const INK = '#292329';
const INK_SOFT = '#777078';
const GOLD = '#D5A64A';
const GOLD_DARK = '#AE7C28';
const MAROON = '#871C45';
const MAROON_LIGHT = '#F8EDF1';
const LINE = '#EDE7E8';
const PAPER = '#FFFFFF';
const FONT_HEADING = "var(--font-heading), 'Playfair Display', Georgia, serif";

export default async function ComboPage({ params }) {
  let combo = null;
  try {
    await dbConnect();
    combo = await Combo.findOne({ slug: params.slug, isActive: true })
      .populate('products.product', 'name slug variants')
      .populate('baseProduct', 'name slug variants')
      .lean();
  } catch (err) {
    console.error('Error fetching combo:', err?.message || err);
  }

  if (!combo) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm bg-white" style={{ color: INK_SOFT }}>
        Combo not found.
      </div>
    );
  }

  const plain = JSON.parse(JSON.stringify(combo));
  const isColorPack = plain.type === 'color-pack';

  const cheapestPack = isColorPack && plain.packOptions?.length
    ? plain.packOptions.reduce((min, p) => (p.price < min.price ? p : min), plain.packOptions[0])
    : null;

  const bannerSavings = isColorPack
    ? Math.max((cheapestPack?.originalPrice || 0) - (cheapestPack?.price || 0), 0)
    : Math.max((plain.originalPrice || 0) - (plain.comboPrice || 0), 0);
  const bannerOriginal = isColorPack ? cheapestPack?.originalPrice || 0 : plain.originalPrice || 0;
  const savingsPct = bannerOriginal > 0 ? Math.round((bannerSavings / bannerOriginal) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 pb-28 sm:pb-14 bg-white">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-[#777078] mb-6" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-[#871C45] transition-colors">Home</Link>
        <ChevronRight size={12} className="text-[#D5A64A]" />
        <Link href="/combo" className="hover:text-[#871C45] transition-colors">Combo Collections</Link>
        <ChevronRight size={12} className="text-[#D5A64A]" />
        <span className="text-[#292329] font-medium truncate">{plain.name}</span>
      </nav>

      {savingsPct > 0 && (
        <div
          className="text-center text-xs font-medium py-2.5 px-4 mb-6 sm:mb-8 rounded-[10px] border border-[#871C45]/15"
          style={{ color: MAROON, background: MAROON_LIGHT }}
        >
          Curated Bundle Offer — Save {savingsPct}% when you buy this combination
        </div>
      )}

      {isColorPack ? (
        <ColorPackSelector combo={plain} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="md:col-span-6 lg:col-span-7">
            <ComboImageGallery
              images={plain.images}
              alt={plain.name}
              peachLight={MAROON_LIGHT}
              line={LINE}
              badge={
                savingsPct > 0 && (
                  <div className="absolute top-3 left-3 badge-sale">
                    {savingsPct}% off
                  </div>
                )
              }
            />
          </div>

          <div className="md:col-span-6 lg:col-span-5 flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: GOLD }} />
              <span className="text-[11px] uppercase tracking-[0.22em] font-semibold" style={{ color: GOLD_DARK }}>
                Exclusive Bundle
              </span>
            </div>

            <h1
              className="text-2xl sm:text-4xl font-bold leading-tight"
              style={{ color: INK, fontFamily: FONT_HEADING }}
            >
              {plain.name}
            </h1>

            {plain.description && (
              <p className="text-sm mt-3 leading-relaxed" style={{ color: INK_SOFT }}>
                {plain.description}
              </p>
            )}

            <div className="mt-6 py-5 border-y border-[#EDE7E8]">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold" style={{ color: MAROON }}>
                  {formatINR(plain.comboPrice)}
                </span>
                {plain.originalPrice > plain.comboPrice && (
                  <span className="line-through text-base" style={{ color: INK_SOFT }}>
                    {formatINR(plain.originalPrice)}
                  </span>
                )}
                {savingsPct > 0 && (
                  <span className="badge-sale">{savingsPct}% OFF</span>
                )}
              </div>
              {plain.originalPrice - plain.comboPrice > 0 && (
                <div className="flex items-center gap-1.5 mt-2">
                  <Tag size={13} style={{ color: GOLD_DARK }} strokeWidth={2} />
                  <p className="text-xs font-medium" style={{ color: GOLD_DARK }}>
                    You save {formatINR(plain.originalPrice - plain.comboPrice)} with this combo
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6">
              <div className="flex items-center gap-2 mb-3">
                <Package size={15} style={{ color: GOLD }} strokeWidth={1.75} />
                <h2 className="text-xs uppercase tracking-[0.14em] font-semibold" style={{ color: INK }}>
                  What&rsquo;s Included <span style={{ color: INK_SOFT }}>({plain.products?.length})</span>
                </h2>
              </div>
              <div className="space-y-2.5">
                {plain.products?.map((p, i) => {
                  const thumb = p.product?.variants?.[0]?.images?.[0];
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-2.5 rounded-[12px] bg-white border border-[#EDE7E8]"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={p.product?.name || 'Included piece'}
                          className="w-12 h-14 object-cover rounded-[8px] border border-[#EDE7E8] shrink-0"
                        />
                      ) : (
                        <CheckCircle2 size={16} style={{ color: MAROON }} className="shrink-0 ml-1" strokeWidth={1.75} />
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="text-sm font-medium block truncate" style={{ color: INK }}>
                          {p.product?.name || 'Product unavailable'}
                        </span>
                        {p.quantity > 1 && (
                          <span className="text-[11px] block" style={{ color: INK_SOFT }}>
                            Qty: {p.quantity}
                          </span>
                        )}
                      </div>
                      {p.size && (
                        <span
                          className="ml-auto text-xs font-semibold px-2.5 py-1 rounded-[6px] shrink-0"
                          style={{ background: MAROON_LIGHT, color: MAROON }}
                        >
                          Size {p.size}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8">
              <AddComboButton combo={plain} />
              <p className="text-xs text-center mt-2.5" style={{ color: INK_SOFT }}>
                Combo pricing applies automatically at checkout
              </p>
            </div>
          </div>
        </div>
      )}

      {!isColorPack && plain.originalPrice > plain.comboPrice && (
        <div className="mt-10 pt-6 text-center border-t border-[#EDE7E8]">
          <p className="text-sm" style={{ color: INK_SOFT }}>
            Buying individually would cost{' '}
            <span className="line-through">{formatINR(plain.originalPrice)}</span> — enjoy this curated combo for{' '}
            <span className="font-bold" style={{ color: MAROON }}>{formatINR(plain.comboPrice)}</span>
          </p>
        </div>
      )}
    </div>
  );
}
