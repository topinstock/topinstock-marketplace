'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { type JomaProductItem } from './JomaClubPageClient';
import { JOMA_TRACKSUIT_MODELS } from '@/lib/data/jomaModels';
import {
  ShieldCheck,
  Check,
  Sparkles,
  FileText,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Shirt,
  Trophy,
} from 'lucide-react';

interface JomaCatalogGridProps {
  onSelectModel: (modelName: string, colorName?: string) => void;
  tracksuits?: JomaProductItem[];
  jerseys?: JomaProductItem[];
}

export default function JomaCatalogGrid({
  onSelectModel,
  tracksuits = [],
  jerseys = [],
}: JomaCatalogGridProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'treninguri' | 'tricouri'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 24;

  // Convert static fallback models to JomaProductItem format if DB had zero tracksuits
  const normalizedTracksuits: JomaProductItem[] = useMemo(() => {
    if (tracksuits && tracksuits.length > 0) return tracksuits;
    return JOMA_TRACKSUIT_MODELS.map((m) => ({
      id: m.id,
      title: m.name,
      slug: m.id,
      sku: m.code,
      price: 0,
      originalPrice: null,
      images: m.colors.map((c) => c.image),
      stock: 50,
      rating: 4.9,
      type: 'trening',
    }));
  }, [tracksuits]);

  // Combine products based on active tab
  const baseItems = useMemo(() => {
    if (activeTab === 'treninguri') return normalizedTracksuits;
    if (activeTab === 'tricouri') return jerseys;
    return [...normalizedTracksuits, ...jerseys];
  }, [activeTab, normalizedTracksuits, jerseys]);

  // Filter by search query
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseItems;
    return baseItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.sku && item.sku.toLowerCase().includes(q))
    );
  }, [baseItems, searchQuery]);

  // Sort items
  const sortedItems = useMemo(() => {
    const items = [...filteredItems];
    if (sortBy === 'price-asc') {
      return items.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return items.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'name') {
      return items.sort((a, b) => a.title.localeCompare(b.title, 'ro'));
    }
    return items;
  }, [filteredItems, sortBy]);

  // Pagination calculation
  const totalItems = sortedItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return sortedItems.slice(start, start + pageSize);
  }, [sortedItems, safeCurrentPage, pageSize]);

  const handleTabChange = (tab: 'all' | 'treninguri' | 'tricouri') => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  return (
    <section id="catalog-joma" className="py-12 bg-slate-50 border-b border-slate-200">
      <div className="container-app">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 text-[11px] font-black uppercase tracking-wider">
                Minim 10 comenzi / echipă
              </span>
              <span className="px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 text-[11px] font-black uppercase tracking-wider">
                Preț la cerere pentru echipe
              </span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                Personalizare la cerere: stemă, numere, sponsori
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Catalog Oficial Joma Teamwear: Treninguri &amp; Tricouri Echipe
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Explorează colecția completă de treninguri tehnice și tricouri oficiale Joma. Selectează modelul dorit pentru clubul sau academia ta și solicită oferta de preț en-gros personalizată.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2 text-xs font-bold text-slate-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
            <span>Distribuitor Oficial Joma • Produse 100% Originale</span>
          </div>
        </div>

        {/* Tab Navigation: All, Tracksuits, Jerseys */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => handleTabChange('all')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-150 whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white shadow-sm ring-2 ring-slate-900'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Trophy size={14} className={activeTab === 'all' ? 'text-amber-400' : 'text-slate-400'} />
              <span>Toate Echipamentele ({normalizedTracksuits.length + jerseys.length})</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('treninguri')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-150 whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                activeTab === 'treninguri'
                  ? 'bg-slate-900 text-white shadow-sm ring-2 ring-slate-900'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>🥋</span>
              <span>Treninguri Echipe ({normalizedTracksuits.length})</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('tricouri')}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-150 whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                activeTab === 'tricouri'
                  ? 'bg-slate-900 text-white shadow-sm ring-2 ring-slate-900'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Shirt size={14} className={activeTab === 'tricouri' ? 'text-sky-400' : 'text-slate-400'} />
              <span>Tricouri &amp; Echipamente Joc ({jerseys.length})</span>
            </button>
          </div>

          {/* Quick Counter */}
          <div className="text-xs font-bold text-slate-500 whitespace-nowrap">
            Găsite: <strong className="text-slate-900">{totalItems}</strong> modele
          </div>
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Caută după nume sau cod Joma (ex: Danubio, Academy, Aguila, Fiorentina)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 px-1.5 py-0.5 rounded cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal size={14} className="text-slate-500 hidden sm:block" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="featured">Sortare implicită</option>
              <option value="price-asc">Preț referință: Mic → Mare</option>
              <option value="price-desc">Preț referință: Mare → Mic</option>
              <option value="name">Nume: A → Z</option>
            </select>
          </div>
        </div>

        {/* Empty state if search returned 0 items */}
        {sortedItems.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center my-8 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <Search size={28} />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              Nu am găsit niciun produs pentru &ldquo;{searchQuery}&rdquo;
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-5">
              Încearcă un alt termen (ex: &ldquo;trening&rdquo;, &ldquo;danubio&rdquo;, &ldquo;academy&rdquo;, &ldquo;tricou&rdquo;) sau resetează căutarea.
            </p>
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Resetează căutarea
            </button>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {paginatedItems.map((item) => {
              const isTrening =
                item.type === 'trening' || item.title.toLowerCase().includes('trening');
              const mainImg = item.images && item.images[0] ? item.images[0] : '/images/banners/banner-joma-cluburi.jpg';

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-sky-300 transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                >
                  {/* Image showcase */}
                  <div className="relative bg-slate-100/70 p-4 aspect-square flex items-center justify-center overflow-hidden border-b border-slate-100">
                    <div className="relative w-full h-full">
                      <Image
                        src={mainImg}
                        alt={item.title}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                        className="object-contain object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Top Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider text-white shadow-xs ${
                          isTrening ? 'bg-amber-600' : 'bg-sky-600'
                        }`}
                      >
                        {isTrening ? '🥋 Trening Echipă' : '⚽ Tricou Meci'}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 text-[10px] font-black uppercase tracking-wider shadow-xs">
                        Min. 10 buc
                      </span>
                    </div>

                    {item.sku && (
                      <div className="absolute top-2.5 right-2.5">
                        <span className="px-2 py-0.5 rounded-md bg-white/95 border border-slate-200 text-slate-700 text-[10px] font-mono font-bold shadow-xs">
                          {item.sku}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Product Title */}
                      <h3
                        className="text-sm font-black text-slate-900 group-hover:text-sky-700 transition-colors line-clamp-2 leading-snug"
                        title={item.title}
                      >
                        {item.title}
                      </h3>

                      {/* Official Reference Price */}
                      <div className="mt-2.5 flex items-baseline gap-2">
                        <span className="text-[11px] text-slate-500 font-semibold">Preț referință:</span>
                        <span className="text-xs font-black text-slate-700">
                          {item.price ? `${item.price.toFixed(2)} lei` : 'La cerere'}
                        </span>
                      </div>

                      {/* Teamwear Pricing & Features Banner */}
                      <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80">
                        <div className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1">
                          <Sparkles size={12} className="text-amber-600" />
                          <span>Preț la cerere pentru echipe</span>
                        </div>
                        <ul className="mt-1.5 space-y-0.5 text-[10px] font-bold text-amber-800">
                          <li className="flex items-center gap-1">
                            <Check size={11} className="text-emerald-600" />
                            <span>Minim 10 comenzi per model</span>
                          </li>
                          <li className="flex items-center gap-1">
                            <Check size={11} className="text-emerald-600" />
                            <span>Personalizare la cerere: stemă &amp; numere</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Action Button: Scroll & Auto-fill quote */}
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectModel(
                            `${item.title}${item.sku ? ` (Cod ${item.sku})` : ''}`
                          )
                        }
                        className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-sky-600 text-white font-extrabold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98]"
                      >
                        <FileText size={13} />
                        <span>Cere Ofertă pentru Echipă</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200">
            <div className="text-xs font-bold text-slate-500">
              Pagina <strong className="text-slate-900">{safeCurrentPage}</strong> din{' '}
              <strong className="text-slate-900">{totalPages}</strong> (Total {totalItems} produse)
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage === 1}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft size={14} />
                <span>Înapoi</span>
              </button>

              {/* Page numbers (up to 5 buttons) */}
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (safeCurrentPage <= 3) {
                    pageNum = i + 1;
                  } else if (safeCurrentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = safeCurrentPage - 2 + i;
                  }

                  const isActive = pageNum === safeCurrentPage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-9 h-9 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage === totalPages}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
              >
                <span>Înainte</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
