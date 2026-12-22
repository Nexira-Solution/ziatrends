import { MapPin, Phone, Mail, Instagram } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { dbConnect } from '@/lib/mongodb';
import Category from '@/models/Category';
import Settings from '@/models/Settings';
import FooterLinks from './FooterLinks';

async function getFooterData() {
  try {
    await dbConnect();
    const [categories, settings] = await Promise.all([
      Category.find({ isActive: true, parent: null })
        .select('name slug')
        .sort({ sortOrder: 1, name: 1 })
        .limit(8)
        .lean(),
      Settings.findOne({ key: 'global' }).lean(),
    ]);

    return {
      categories: JSON.parse(JSON.stringify(categories || [])),
      settings: JSON.parse(JSON.stringify(settings || {})),
    };
  } catch (err) {
    console.error('Error fetching footer data:', err?.message || err);
    return { categories: [], settings: {} };
  }
}

export default async function Footer() {
  const { categories, settings } = await getFooterData();

  const storeName = settings?.storeName || 'ZIA TRENDS';
  const tagline = settings?.tagline || "Let's Set the Trend!";
  const address = settings?.address || '24, Chengam Road, 2nd Street, Tiruvannamalai, Tamil Nadu – 606601, India.';
  const rawPhone = settings?.whatsapp || settings?.phone || '919500381414';
  const phoneDigits = String(rawPhone).replace(/\D/g, '');
  const displayPhone = settings?.phone ? `+91 ${settings.phone.replace(/^91/, '')}` : '+91 9500381414';
  const email = settings?.email || 'jaiwomensworld@gmail.com';
  const instagram = settings?.instagram || '';
  const footerDescription =
    settings?.footerDescription ||
    'A luxury celebration of timeless Indian ethnic fashion. Thoughtfully curated sarees, kurtis, salwar ensembles and everyday comforts crafted for effortless elegance.';

  function formatAddressLines(addr) {
    if (!addr) return [];
    const parts = addr.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length <= 2) return parts;
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(', ') + ',', parts.slice(mid).join(', ')];
  }

  const addressLines = formatAddressLines(address);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'All Collections', href: '/products' },
    { label: 'Combo Offers', href: '/combo' },
    { label: 'Our Story', href: '/about' },
    { label: 'Bulk Enquiry', href: '/bulk-enquiry' },
  ];

  const supportLinks = [
    { label: 'Track Order', href: '/orders' },
    { label: 'Shopping Bag', href: '/cart' },
    { label: 'My Wishlist', href: '/wishlist' },
    { label: 'Shipping & Delivery', href: '/about' },
  ];

  return (
    <footer className="relative mt-20 bg-white text-[#292329] border-t border-[#D5A64A]/45">
      {/* Subtle gold top hairline */}
      <div className="h-[2px] w-full" style={{ background: 'linear-gradient(90deg, transparent, #D5A64A 30%, #F1D79B 50%, #D5A64A 70%, transparent)' }} />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-24 sm:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          
          {/* Brand Column */}
          <div className="md:col-span-4 lg:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0">
                <Image
                  src="/logo.png"
                  alt={storeName}
                  fill
                  sizes="96px"
                  className="object-contain"
                />
              </div>
              <div>
                <span className="font-heading text-2xl sm:text-[26px] font-bold tracking-[0.08em] text-[#871C45] block leading-tight">
                  {storeName}
                </span>
                <span className="block text-[11px] uppercase tracking-[0.2em] text-[#AE7C28] mt-1 font-medium">
                  {tagline}
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-[#777078] max-w-sm">
              {footerDescription}
            </p>

            {/* Contact Details */}
            <div className="pt-2 space-y-2.5 text-xs text-[#777078]">
              {address && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 hover:text-[#871C45] transition-colors"
                >
                  <MapPin size={15} className="shrink-0 mt-0.5 text-[#D5A64A]" />
                  <span className="leading-relaxed">
                    {addressLines.length > 0 ? (
                      addressLines.map((line, idx) => (
                        <span key={idx} className="block">{line}</span>
                      ))
                    ) : (
                      <span>{address}</span>
                    )}
                  </span>
                </a>
              )}

              {displayPhone && (
                <a
                  href={`tel:${phoneDigits}`}
                  className="flex items-center gap-2.5 hover:text-[#871C45] transition-colors"
                >
                  <Phone size={14} className="shrink-0 text-[#D5A64A]" />
                  <span>{displayPhone}</span>
                </a>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-2.5 hover:text-[#871C45] transition-colors"
                >
                  <Mail size={14} className="shrink-0 text-[#D5A64A]" />
                  <span>{email}</span>
                </a>
              )}

              {instagram && (
                <a
                  href={`https://instagram.com/${instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-[#871C45] transition-colors"
                >
                  <Instagram size={14} className="shrink-0 text-[#D5A64A]" />
                  <span>@{instagram.replace('@', '')}</span>
                </a>
              )}
            </div>
          </div>

          {/* Link Columns */}
          <div className="md:col-span-8 lg:col-span-7">
            <FooterLinks
              categories={categories}
              navLinks={navLinks}
              supportLinks={supportLinks}
              phone={displayPhone}
              phoneDigits={phoneDigits}
              email={email}
            />
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-7 border-t border-[#EDE7E8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#777078]">
          <p>
            &copy; {new Date().getFullYear()} <span className="text-[#292329] font-medium">{storeName}</span>. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-[#871C45] transition-colors">Privacy Policy</Link>
            <Link href="/about" className="hover:text-[#871C45] transition-colors">Terms of Service</Link>
          </div>

          <a
            href="https://www.nexirasolution.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 hover:text-[#871C45] transition-colors"
          >
            <span>Crafted by</span>
            <span className="font-semibold text-[#AE7C28]">Nexira Solution</span>
          </a>
        </div>

      </div>
    </footer>
  );
}
