import './globals.css';
import { unstable_cache } from 'next/cache';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from '@/components/CartContext';
import { WishlistProvider } from '@/components/WhishlistContext';
import { FlipCardProvider } from '@/components/FlipCardContext';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

const SITE_NAME = 'ZIA TRENDS';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ziatrends.com';
const DEFAULT_TITLE = "ZIA TRENDS | Let's Set the Trend! — Luxury Ethnic Fashion Boutique";
const DEFAULT_DESCRIPTION =
  "Discover luxury ethnic fashion at ZIA TRENDS. Thoughtfully curated sarees, kurtis, salwar sets, nighties and exclusive boutique collections. Let's Set the Trend!";
const DEFAULT_OG_IMAGE = '/logo.png';

// Cached for 1 hour. Call revalidateTag('settings') after saving settings in admin.
const getSeoSettings = unstable_cache(
  async () => {
    try {
      await dbConnect();
      const s = await Settings.findOne({ key: 'global' })
        .select('seoTitle seoDescription storeName')
        .lean();
      return s
        ? {
            seoTitle: s.seoTitle || null,
            seoDescription: s.seoDescription || null,
            storeName: s.storeName || SITE_NAME,
          }
        : null;
    } catch {
      return null;
    }
  },
  ['global-seo-settings'],
  { revalidate: 3600, tags: ['settings'] }
);

export async function generateMetadata() {
  const settings = await getSeoSettings();

  const title = settings?.seoTitle || DEFAULT_TITLE;
  const description = settings?.seoDescription || DEFAULT_DESCRIPTION;
  const brandName = settings?.storeName || SITE_NAME;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${brandName}` },
    description,
    applicationName: brandName,
    keywords: [
      "women's ethnic fashion",
      'luxury fashion boutique',
      'sarees online',
      'salwar set online',
      'kurtis online',
      'nighties collection',
      'indian ethnic wear',
      'ZIA TRENDS',
    ],
    authors: [{ name: brandName, url: SITE_URL }],
    creator: brandName,
    publisher: brandName,
    category: 'fashion',
    icons: {
      icon: [{ url: '/logo.png', type: 'image/png' }],
      shortcut: ['/logo.png'],
      apple: [{ url: '/logo.png' }],
    },
    alternates: {
      canonical: '/',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: brandName,
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 800,
          height: 800,
          alt: `${brandName} — Let's Set the Trend!`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    formatDetection: {
      telephone: true,
      email: true,
      address: true,
    },
    verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
      : undefined,
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FFFFFF',
};

// Structured data (JSON-LD)
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-9500381414',
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['English', 'Tamil'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'ClothingStore',
      '@id': `${SITE_URL}/#store`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/logo.png`,
      telephone: '+91-9500381414',
      email: 'jaiwomensworld@gmail.com',
      priceRange: '₹₹',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '24, Chengam Road, 2nd Street',
        addressLocality: 'Tiruvannamalai',
        addressRegion: 'Tamil Nadu',
        postalCode: '606601',
        addressCountry: 'IN',
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="shortcut icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased bg-white text-[#292329] selection:bg-[#F8EDF1] selection:text-[#871C45]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />

        <CartProvider>
          <WishlistProvider>
            <FlipCardProvider>
              {children}
            </FlipCardProvider>
          </WishlistProvider>
        </CartProvider>

        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-body)',
              background: '#FFFFFF',
              color: '#292329',
              border: '1px solid #EDE7E8',
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: '500',
              boxShadow: '0 8px 24px rgba(41,35,41,0.08)',
            },
            success: {
              iconTheme: { primary: '#27845A', secondary: '#FFFFFF' },
            },
            error: {
              iconTheme: { primary: '#C03945', secondary: '#FFFFFF' },
            },
          }}
        />
      </body>
    </html>
  );
}
