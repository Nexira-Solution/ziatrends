'use client';

import { memo } from 'react';
import HeritageArchCard from '@/components/HeritageArchCard';

/**
 * Global ProductCard wrapper.
 * Renders the ZIA TRENDS Heritage Scalloped Arch Hanging Card across:
 * - Homepage Fresh Arrivals & Best Sellers
 * - Category pages
 * - Search results
 * - Related Products
 */
function ProductCard({ product }) {
  return <HeritageArchCard product={product} />;
}

export default memo(ProductCard);
