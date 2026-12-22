import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Play, Sparkles, Gift, BadgeCheck, Headphones } from 'lucide-react';
import { LotusDivider } from '@/components/Decor';

const PILLS = [
  { Icon: Sparkles, a: 'New Arrivals', href: '/products?arrival=new' },
  { Icon: Gift, a: 'Curated Combos', href: '/combo' },
  { Icon: BadgeCheck, a: 'Boutique Quality', href: '/products' },
  { Icon: Headphones, a: 'Personal Styling', href: 'https://wa.me/919500381414' },
];

const CATEGORIES = ['Sarees', 'Churidars', 'Kurtis', 'Nighties', 'Inners'];

/**
 * Luxury white editorial hero for ZIA TRENDS.
 * Shown when no admin banners are configured.
 */
export default function Hero({ watchHref = '/combo' }) {
  return (
    <section className="relative overflow-hidden bg-white border-b border-[#EDE7E8] lg:h-[80vh] lg:min-h-[560px] lg:max-h-[760px] flex items-center">
      <div className="relative z-10 w-full mx-auto max-w-7xl px-5 sm:px-8 py-8 sm:py-10 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">

          {/* Editorial Copy */}
          <div className="lg:col-span-6 text-center lg:text-left order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] font-semibold text-[#AE7C28] mb-5 hero-in">
              <span className="h-px w-8 bg-[#D5A64A]" />
              <span>Let&rsquo;s Set the Trend!</span>
              <span className="h-px w-8 bg-[#D5A64A]" />
            </div>

            <h1
              className="font-display font-semibold text-[#262025] leading-[1.04] text-[44px] sm:text-6xl lg:text-[72px] tracking-[-0.01em] hero-in"
              style={{ animationDelay: '.08s' }}
            >
              Timeless Indian
              <span className="block italic font-medium text-[#871C45] mt-1">
                Ethnic Elegance
              </span>
            </h1>

            <ul
              className="mt-7 flex flex-wrap justify-center lg:justify-start items-center gap-y-2 text-[12px] sm:text-[13px] uppercase tracking-[0.18em] font-medium text-[#777078] hero-in"
              style={{ animationDelay: '.2s' }}
            >
              {CATEGORIES.map((c, i) => (
                <li key={c} className="flex items-center">
                  <Link
                    href={`/products?category=${c.toLowerCase()}`}
                    className="px-2.5 sm:px-3 first:pl-0 hover:text-[#871C45] transition-colors"
                  >
                    {c}
                  </Link>
                  {i < CATEGORIES.length - 1 && (
                    <span className="text-[#D5A64A] text-[10px]" aria-hidden="true">✦</span>
                  )}
                </li>
              ))}
            </ul>

            <p
              className="mt-6 text-sm sm:text-base text-[#777078] leading-relaxed max-w-lg mx-auto lg:mx-0 hero-in"
              style={{ animationDelay: '.3s' }}
            >
              Thoughtfully curated sarees, kurtis, salwar ensembles and everyday essentials
              designed for effortless grace and modern sophistication.
            </p>

            <div
              className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 hero-in"
              style={{ animationDelay: '.4s' }}
            >
              <Link
                href="/products"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-[#871C45] hover:bg-[#681331] px-8 py-4 text-white text-xs sm:text-[13px] uppercase tracking-[0.16em] font-semibold border border-[#871C45] hover:border-[#D5A64A] shadow-[0_12px_28px_-12px_rgba(135,28,69,0.45)] transition-all"
              >
                <span>Shop Collections</span>
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href={watchHref}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-white hover:bg-[#F9EFF3] px-7 py-3.5 text-[#871C45] text-xs sm:text-[13px] uppercase tracking-[0.16em] font-semibold border border-[#871C45] transition-all"
              >
                <Play size={14} className="fill-current text-[#D5A64A]" />
                <span>Watch Collection</span>
              </Link>
            </div>

            {/* Subtle editorial highlights */}
            <div className="mt-10 pt-7 border-t border-[#F1EBED] grid grid-cols-2 sm:grid-cols-4 gap-3 text-left hero-in" style={{ animationDelay: '.5s' }}>
              {PILLS.map(({ Icon, a, href }) => (
                <Link
                  key={a}
                  href={href}
                  className="group flex items-center gap-2 py-1 text-[12px] text-[#777078] hover:text-[#871C45] transition-colors"
                >
                  <Icon size={15} strokeWidth={1.6} className="text-[#D5A64A] shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="font-medium leading-tight">{a}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Editorial Arched Fashion Portrait */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="relative w-[84%] sm:w-[76%] max-w-[460px] hero-arch">
              {/* Thin offset metallic gold hairline frame */}
              <div
                className="absolute -inset-3 sm:-inset-4 rounded-t-[999px] rounded-b-[20px] border border-[#D5A64A]/55 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[16px] bg-[#FBF8F8] border border-[#EDE7E8] shadow-[0_24px_60px_-24px_rgba(40,20,30,0.18)]">
                <Image
                  src="/images/hero/hero-model.jpg"
                  alt="Indian fashion model wearing an elegant ethnic saree"
                  fill
                  priority
                  sizes="(max-width:1024px) 84vw, 460px"
                  className="object-cover object-top"
                />
                <span className="shine-sweep absolute inset-0 overflow-hidden" aria-hidden="true" />
              </div>

              {/* Minimal floating signature card */}
              <div className="hidden sm:flex absolute -bottom-5 -left-6 bg-white border border-[#EDE7E8] rounded-[14px] px-4 py-3 shadow-[0_12px_30px_-10px_rgba(40,20,30,0.12)] items-center gap-3">
                <div className="w-10 h-10 relative shrink-0">
                  <Image src="/logo.png" alt="ZIA TRENDS" fill sizes="40px" className="object-contain" />
                </div>
                <div className="leading-tight">
                  <span className="font-heading text-xs font-bold tracking-[0.12em] text-[#871C45] block">
                    ZIA TRENDS
                  </span>
                  <span className="text-[11px] text-[#777078] block mt-0.5">
                    Curated Ethnic Edit
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        <LotusDivider className="mt-12 lg:mt-16 opacity-70" />
      </div>
    </section>
  );
}
