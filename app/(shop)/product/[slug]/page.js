import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getProductPageData } from '@/lib/products';
import { toCardProduct } from '@/lib/cardProduct';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import ProductClient from './ProductClient';

const DEFAULT_TRUST_BENEFITS = [
  { title: 'Secure Shopping', icon: 'truck', enabled: true },
  { title: 'Quality Assured', icon: 'shield-check', enabled: true },
  { title: 'Easy Returns', icon: 'refresh-cw', enabled: true },
  { title: 'Customer Support', icon: 'headset', enabled: true },
];

export const revalidate = 600;

const getData = cache(getProductPageData);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const data = await getData(slug);
    if (!data?.product) return {};
    const firstImage = data.product.variants?.[0]?.images?.[0] || '/logo.png';
    const price = data.product.basePrice || data.product.variants?.[0]?.price || 0;

    return {
      title: `${data.product.name} | ZIA TRENDS`,
      description:
        data.product.description?.slice(0, 160) ||
        `Explore ${data.product.name} at ZIA TRENDS. Luxury Indian ethnic fashion with fast delivery across India.`,
      openGraph: {
        title: `${data.product.name} | ZIA TRENDS`,
        description: data.product.description?.slice(0, 160),
        images: [firstImage],
      },
      other: {
        'product:price:amount': String(price),
        'product:price:currency': 'INR',
      },
    };
  } catch {
    return {
      title: 'Product | ZIA TRENDS',
    };
  }
}

export default async function Page({ params }) {
  const { slug } = await params;
  let data = null;
  let trustBenefits = DEFAULT_TRUST_BENEFITS;
  try {
    await dbConnect();
    const [productData, settingsDoc] = await Promise.all([
      getData(slug),
      Settings.findOne({ key: 'global' }).select('trustBenefits').lean(),
    ]);
    data = productData;
    if (Array.isArray(settingsDoc?.trustBenefits) && settingsDoc.trustBenefits.length > 0) {
      trustBenefits = JSON.parse(JSON.stringify(settingsDoc.trustBenefits));
    }
  } catch (err) {
    console.error('Error loading product page:', err?.message || err);
  }
  if (!data?.product) notFound();

  const trimmed = { ...data, related: (data.related || []).map(toCardProduct) };

  // JSON-LD Product Schema
  const firstVariant = data.product.variants?.[0];
  const price = data.product.basePrice || firstVariant?.price || 0;
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: data.product.name,
    image: firstVariant?.images || ['/logo.png'],
    description: data.product.description || `Handcrafted women's fashion design by ZIA TRENDS.`,
    brand: {
      '@type': 'Brand',
      name: 'ZIA TRENDS',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: price,
      availability:
        firstVariant?.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'ZIA TRENDS',
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema).replace(/</g, '\\u003c'),
        }}
      />
      <ProductClient data={trimmed} trustBenefits={trustBenefits} />
    </>
  );
}
