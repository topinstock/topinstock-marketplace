'use client';

import { useState } from 'react';
import JomaClubHero from './JomaClubHero';
import JomaCustomizationGuide from './JomaCustomizationGuide';
import JomaCatalogGrid from './JomaCatalogGrid';
import JomaQuoteForm from './JomaQuoteForm';

export interface JomaProductItem {
  id: string;
  title: string;
  slug: string;
  sku: string | null;
  price: number;
  originalPrice: number | null;
  images: string[];
  stock: number;
  rating: number;
  type?: 'trening' | 'tricou';
}

interface JomaClubPageClientProps {
  initialTracksuits?: JomaProductItem[];
  initialJerseys?: JomaProductItem[];
}

export default function JomaClubPageClient({
  initialTracksuits = [],
  initialJerseys = [],
}: JomaClubPageClientProps) {
  const defaultModel = initialTracksuits[0]
    ? `${initialTracksuits[0].title} (Cod ${initialTracksuits[0].sku})`
    : 'Trening Joma Danubio IV';

  const [selectedModel, setSelectedModel] = useState<string>(defaultModel);
  const [selectedColor, setSelectedColor] = useState<string>('');

  const handleSelectModel = (modelName: string, colorName?: string) => {
    setSelectedModel(modelName);
    if (colorName) setSelectedColor(colorName);

    // Smooth scroll down to the quote form
    const el = document.getElementById('cere-oferta');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 1. Hero Showcase with High-Impact Banner */}
      <JomaClubHero />

      {/* 2. Customization Guide: How Ordering for Clubs Works */}
      <JomaCustomizationGuide />

      {/* 3. Catalog Grid with dynamic Tracksuits (129) and Jerseys/Tricouri (692) */}
      <JomaCatalogGrid
        onSelectModel={handleSelectModel}
        tracksuits={initialTracksuits}
        jerseys={initialJerseys}
      />

      {/* 4. Dedicated Club Quotation Form */}
      <JomaQuoteForm initialModel={selectedModel} initialColor={selectedColor} />
    </div>
  );
}
