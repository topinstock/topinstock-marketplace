import { notFound, permanentRedirect } from 'next/navigation';
import { getProductByCodeOrSlug } from '@/lib/products';
import { SEOManager } from '@/lib/seo';

export const dynamic = 'force-dynamic';

interface LegacyProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

// ── Redirecționare Permanentă 308 către URL-ul canonic eMAG PDP ──
// /produs/[slug] -> /[slug]/pd/[code]
export default async function LegacyProductSingleDetailPage({ params }: LegacyProductDetailPageProps) {
  const resolvedParams = await params;
  const decodedSlug = decodeURIComponent(resolvedParams.slug).trim();
  const product = await getProductByCodeOrSlug(decodedSlug);

  if (!product || !product.isPublished) {
    permanentRedirect('/produse');
  }

  // Redirecționare 308 (permanentă) conform standardelor eMAG & Googlebot
  permanentRedirect(SEOManager.buildProductUrl(product));
}

