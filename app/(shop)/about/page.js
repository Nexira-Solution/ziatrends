import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle, MapPin, Phone, Mail, Sparkles, ShieldCheck, HeartHandshake, Truck } from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import Settings from '@/models/Settings';
import { LotusDivider } from '@/components/Decor';

export const revalidate = 3600;

async function getAboutData() {
  try {
    await dbConnect();
    const [first, settings] = await Promise.all([
      Category.findOne({ isActive: true, parent: null })
        .sort({ sortOrder: 1, name: 1 })
        .select('slug')
        .lean(),
      Settings.findOne({ key: 'global' }).lean(),
    ]);
    return {
      shopHref: first?.slug ? `/products?category=${first.slug}` : '/products',
      settings: JSON.parse(JSON.stringify(settings || {})),
    };
  } catch {
    return { shopHref: '/products', settings: {} };
  }
}

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919500381414';
const PHONE_DISPLAY = '+91 9500381414';
const EMAIL = 'jaiwomensworld@gmail.com';

export const metadata = {
  title: 'About Us | ZIA TRENDS',
  description:
    "Discover the story of ZIA TRENDS — Let's Set the Trend! Explore our curated sarees, kurtis, salwar sets, and dedication to timeless Indian ethnic fashion.",
};

const VALUES = [
  {
    icon: Sparkles,
    title: 'Curated Boutique Designs',
    text: 'Every saree, kurti, salwar set, and nighty is handpicked for impeccable fit, timeless silhouette, and everyday elegance.',
  },
  {
    icon: ShieldCheck,
    title: 'Fabric Quality First',
    text: 'We prioritize breathable pure cottons, fluid rayons, and skin-friendly textiles that look rich and feel effortless all day.',
  },
  {
    icon: HeartHandshake,
    title: 'Personalized Customer Care',
    text: 'Direct communication via WhatsApp for size guidance, styling queries, and custom order assistance.',
  },
  {
    icon: Truck,
    title: 'Pan-India Delivery',
    text: 'Swift and reliable packaging with doorstep delivery across India and prompt tracking updates.',
  },
];

export default async function AboutPage() {
  const { shopHref, settings } = await getAboutData();
  const storeName = settings?.storeName || 'ZIA TRENDS';
  const tagline = settings?.tagline || "Let's Set the Trend!";
  const rawWhatsapp = settings?.whatsapp || WHATSAPP_NUMBER;
  const waDigits = String(rawWhatsapp).replace(/\D/g, '') || WHATSAPP_NUMBER;
  const phoneDisplay = settings?.phone || PHONE_DISPLAY;
  const emailDisplay = settings?.email || EMAIL;
  const addressDisplay =
    settings?.address || '24, Chengam Road, 2nd Street, Tiruvannamalai, Tamil Nadu – 606601, India.';
  const ap = {
    eyebrow: settings?.aboutPage?.eyebrow || 'Our Story & Philosophy',
    heading: settings?.aboutPage?.heading || 'The Story Behind',
    highlight: settings?.aboutPage?.highlight || storeName,
    intro:
      settings?.aboutPage?.intro ||
      'Born from a passion for timeless Indian ethnic wear, ZIA TRENDS brings together refined craftsmanship, effortless comfort, and modern boutique styling — so you can always set the trend.',
    storyHeading: settings?.aboutPage?.storyHeading || 'Every Stitch Tells a Tale of',
    storyHighlight: settings?.aboutPage?.storyHighlight || 'Grace',
    storyParagraph1:
      settings?.aboutPage?.storyParagraph1 ||
      'We understand that modern Indian women balance tradition and individuality with effortless poise. Our collections celebrate this duality — from classic straight-cut cotton kurtis to trending rayon umbrella silhouettes, festive salwar suit sets, graceful sarees, and nighties designed for comfort.',
    storyParagraph2:
      settings?.aboutPage?.storyParagraph2 ||
      'Every design is curated for rich textiles, lasting colors, and genuine value. We take pride in serving thousands of satisfied patrons across Tamil Nadu and throughout India with warmth and honesty.',
  };

  const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Hi ${storeName}, I would like to enquire about your boutique collection.`
  )}`;

  return (
    <div className="bg-white min-h-screen">
      
      {/* Editorial Hero Banner */}
      <section className="relative py-16 sm:py-24 bg-white border-b border-[#EDE7E8]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-4">
          <span className="section-eyebrow block">{ap.eyebrow}</span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#262025] leading-tight">
            {ap.heading} <br />
            <span className="text-[#871C45]">{ap.highlight}</span>
          </h1>

          <LotusDivider className="my-5" />

          <p className="text-sm sm:text-base text-[#777078] max-w-2xl mx-auto leading-relaxed">
            {ap.intro}
          </p>
        </div>
      </section>

      {/* Brand Identity / Story Section */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-md aspect-square rounded-[20px] border border-[#EDE7E8] bg-white p-8 sm:p-12 shadow-[0_12px_40px_-16px_rgba(40,20,30,0.08)] flex flex-col items-center justify-center">
              <div className="relative w-full h-full">
                <Image
                  src="/logo.png"
                  alt={`${storeName} Official Logo`}
                  fill
                  sizes="(max-width:1024px) 90vw, 420px"
                  className="object-contain"
                />
              </div>
              <div className="mt-4 h-px w-20 bg-[#D5A64A]" />
              <span className="mt-3 text-[11px] uppercase tracking-[0.26em] text-[#AE7C28] font-semibold">
                {tagline}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="section-eyebrow block">Crafted With Purpose</span>

            <h2 className="text-3xl sm:text-4xl font-bold text-[#262025] leading-snug">
              {ap.storyHeading} <span className="text-[#871C45]">{ap.storyHighlight}</span>
            </h2>

            <p className="text-sm sm:text-base text-[#777078] leading-relaxed">
              {ap.storyParagraph1}
            </p>

            <p className="text-sm sm:text-base text-[#777078] leading-relaxed">
              {ap.storyParagraph2}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link
                href={shopHref}
                className="btn-primary text-xs uppercase tracking-[0.16em]"
              >
                Explore The Collection
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs uppercase tracking-[0.16em]"
              >
                <MessageCircle size={15} />
                <span>Chat On WhatsApp</span>
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* Values Grid */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#EDE7E8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-14">
            <span className="section-eyebrow block mb-2">Our Promise</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#262025]">
              The ZIA TRENDS <span className="text-[#871C45]">Commitment</span>
            </h2>
            <LotusDivider className="mt-4" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v, i) => {
              const Icon = v.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-[16px] border border-[#EDE7E8] bg-white hover:border-[#D5A64A] shadow-[0_6px_24px_rgba(40,20,30,0.04)] transition-all"
                >
                  <div className="w-11 h-11 rounded-full bg-[#FBF6EA] flex items-center justify-center border border-[#F1D79B] mb-4 text-[#AE7C28]">
                    <Icon size={18} strokeWidth={1.6} />
                  </div>
                  <h3 className="font-heading text-base font-semibold text-[#262025] mb-2">
                    {v.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#777078] leading-relaxed">
                    {v.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Store Location & Contact */}
      <section className="py-16 sm:py-24 max-w-4xl mx-auto px-5 sm:px-8 text-center">
        <div className="bg-white rounded-[20px] border border-[#EDE7E8] p-8 sm:p-12 shadow-[0_6px_24px_rgba(40,20,30,0.04)] space-y-6">
          <span className="section-eyebrow block">Visit &amp; Connect</span>

          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#262025]">
            Our Boutique Location
          </h2>

          <div className="h-px w-16 bg-[#D5A64A] mx-auto" />

          <div className="space-y-3 text-sm text-[#262025] max-w-md mx-auto pt-1">
            <div className="flex items-start justify-center gap-2.5 text-[#777078]">
              <MapPin size={17} className="text-[#D5A64A] shrink-0 mt-0.5" />
              <span>{addressDisplay}</span>
            </div>

            <div className="flex items-center justify-center gap-2.5">
              <Phone size={15} className="text-[#D5A64A] shrink-0" />
              <a href={`tel:${waDigits}`} className="hover:text-[#871C45] transition-colors font-medium">
                {phoneDisplay}
              </a>
            </div>

            <div className="flex items-center justify-center gap-2.5">
              <Mail size={15} className="text-[#D5A64A] shrink-0" />
              <a href={`mailto:${emailDisplay}`} className="hover:text-[#871C45] transition-colors font-medium">
                {emailDisplay}
              </a>
            </div>
          </div>

          <div className="pt-4">
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs uppercase tracking-[0.16em]"
            >
              <MessageCircle size={15} />
              <span>Connect on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
