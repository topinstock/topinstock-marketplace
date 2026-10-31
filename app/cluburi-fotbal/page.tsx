import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import JomaClubPageClient, { type JomaProductItem } from '@/components/cluburi/JomaClubPageClient';

export const revalidate = 300; // Edge ISR cache for 5 minutes

export const metadata: Metadata = {
  title: 'Distribuitor Oficial Joma | Echipamente & Treninguri pentru Echipe | Minim 10 Comenzi | TOPinStock',
  description:
    'Distribuitor oficial Joma în România. Echipamente complete, tricouri de meci și treninguri oficiale Joma pentru cluburi de fotbal și academii sportive. Preț la cerere pentru echipe, minim 10 comenzi, personalizare la cerere cu stemă, numere și sponsori.',
  keywords: [
    'distribuitor oficial joma',
    'treninguri joma cluburi',
    'tricouri meci joma echipe',
    'echipamente fotbal joma',
    'pret la cerere echipe joma',
    'joma minim 10 comenzi',
    'personalizare echipamente fotbal',
    'joma danubio',
    'joma academy',
    'topinstock joma',
  ],
  alternates: {
    canonical: 'https://topinstock.ro/cluburi-fotbal',
  },
  openGraph: {
    title: 'Distribuitor Oficial Joma — Echipamente, Treninguri & Tricouri Echipe',
    description: 'Preț la cerere pentru echipe • Minim 10 comenzi • Personalizare la cerere cu stemă și numere.',
    url: 'https://topinstock.ro/cluburi-fotbal',
    siteName: 'TOPinStock',
    images: [
      {
        url: 'https://topinstock.ro/images/banners/banner-joma-cluburi.jpg',
        width: 1920,
        height: 854,
        alt: 'Distribuitor Oficial Joma - Echipamente, Treninguri & Tricouri Echipe',
      },
    ],
    locale: 'ro_RO',
    type: 'website',
  },
};

function parseImages(rawImages: any): string[] {
  if (Array.isArray(rawImages)) {
    const valid = rawImages.filter((img) => typeof img === 'string' && img.trim().length > 0);
    if (valid.length > 0) return valid;
  }
  if (typeof rawImages === 'string') {
    try {
      const parsed = JSON.parse(rawImages);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((img) => typeof img === 'string' && img.trim().length > 0);
        if (valid.length > 0) return valid;
      }
    } catch {
      if (rawImages.startsWith('http') || rawImages.startsWith('/')) {
        return [rawImages];
      }
    }
  }
  return ['/images/banners/banner-joma-cluburi.jpg'];
}

export default async function CluburiFotbalPage() {
  const [rawTracksuits, rawJerseys] = await Promise.all([
    prisma.product.findMany({
      where: {
        isPublished: true,
        OR: [
          { category: { slug: 'treninguri-joma' } },
          { title: { contains: 'trening', mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        sku: true,
        price: true,
        originalPrice: true,
        images: true,
        stock: true,
        rating: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      where: {
        isPublished: true,
        title: { contains: 'tricou', mode: 'insensitive' },
        OR: [
          { category: { slug: 'joma' } },
          { category: { slug: 'treninguri-joma' } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        sku: true,
        price: true,
        originalPrice: true,
        images: true,
        stock: true,
        rating: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const tracksuits: JomaProductItem[] = rawTracksuits.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    sku: p.sku,
    price: p.price,
    originalPrice: p.originalPrice,
    images: parseImages(p.images),
    stock: p.stock,
    rating: p.rating,
    type: 'trening',
  }));

  const jerseys: JomaProductItem[] = rawJerseys.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    sku: p.sku,
    price: p.price,
    originalPrice: p.originalPrice,
    images: parseImages(p.images),
    stock: p.stock,
    rating: p.rating,
    type: 'tricou',
  }));

  return <JomaClubPageClient initialTracksuits={tracksuits} initialJerseys={jerseys} />;
}
