'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Flame,
  CookingPot,
  Bike,
  Coffee,
  Gift,
  Zap,
} from 'lucide-react';

interface Slide {
  image: string;
  badge: string;
  title: string;
  highlight: string;
  desc: string;
  ctaText: string;
  ctaHref: string;
  type:
    | 'joma'
    | 'blackFriday'
    | 'brazi'
    | 'cookware'
    | 'bike'
    | 'christmas'
    | 'appliances'
    | 'coffee'
    | 'toys';
}

const SLIDES: Slide[] = [
  {
    image: '/images/banners/banner-joma-cluburi.webp',
    badge: '⚽ DISTRIBUITOR OFICIAL JOMA',
    title: 'ECHIPAMENTE & TRENINGURI ECHIPE',
    highlight: 'MINIM 10 COMENZI • OFICIAL',
    desc: 'Distribuitor oficial Joma. Preț la cerere pentru cluburi, academii și echipe. Personalizare la cerere cu stemă și numere.',
    ctaText: 'Solicită Ofertă Joma',
    ctaHref: '/cluburi-fotbal',
    type: 'joma',
  },
  {
    image: '/images/hero-black-friday.jpg',
    badge: '🔥 BLACK FRIDAY',
    title: 'BLACK FRIDAY',
    highlight: '20 - 30 NOIEMBRIE',
    desc: 'Mii de produse originale cu reduceri masive și livrare rapidă din depozit.',
    ctaText: 'Descoperă Ofertele',
    ctaHref: '/produse',
    type: 'blackFriday',
  },
  {
    image: '/images/banner-black-friday-brazi.jpg',
    badge: '🎄 REDUCERI DE SEZON',
    title: 'BRAZI DE CRĂCIUN',
    highlight: 'REDUCERI SPECIALE',
    desc: 'Brazi artificiali cu aspect natural, pin dens și suport inclus, gata de livrare din stoc.',
    ctaText: 'Vezi Toți Brazii',
    ctaHref: '/brazi-de-craciun/c',
    type: 'brazi',
  },
  {
    image: '/images/promo_cookware.jpg',
    badge: '🍳 GĂTIT & BUCĂTĂRIE • GRÜNBERG',
    title: 'SETURI OALE & INOX GRÜNBERG',
    highlight: 'GAMA PROFESIONALĂ',
    desc: 'Oale, cratițe și tigăi din inox alimentar Grünberg cu bază termică multistrat pentru gătit profesional.',
    ctaText: 'Vezi Oalele Grünberg',
    ctaHref: '/oale/c',
    type: 'cookware',
  },
  {
    image: '/images/promo_bike.jpg',
    badge: '🚲 SPORT & TIMP LIBER • SPLENDOR',
    title: 'BICICLETE COPII SPLENDOR',
    highlight: 'CADOU PERFECT',
    desc: 'Biciclete robuste, sigure și atractive pentru copii de toate vârstele, direct din stoc.',
    ctaText: 'Vezi Bicicletele Splendor',
    ctaHref: '/biciclete-pentru-copii/c',
    type: 'bike',
  },
  {
    image: '/images/promo_christmas_lights.jpg',
    badge: '✨ MAGIA CRĂCIUNULUI',
    title: 'INSTALAȚII & DECORAȚIUNI',
    highlight: 'ATMOSFERĂ DE SĂRBĂTOARE',
    desc: 'Turturi LED, perdele luminoase și ghirlande festive direct din stoc pentru casă și exterior.',
    ctaText: 'Vezi Instalațiile',
    ctaHref: '/turturi-franjuri/c',
    type: 'christmas',
  },
  {
    image: '/images/hero-victronic-electrocasnice.webp',
    badge: '⚡ CONFORT TERMIC',
    title: 'ELECTROCASNICE & ÎNCĂLZIRE',
    highlight: 'VICTRONIC & OLIVER VOLTZ',
    desc: 'Calorifere electrice, aeroterme și aparate eficiente de bucătărie gata de livrare.',
    ctaText: 'Vezi Produsele',
    ctaHref: '/calorifere-tip-panou/c',
    type: 'appliances',
  },
  {
    image: '/images/promo_coffee.jpg',
    badge: '☕ CAFEA & AROMĂ',
    title: 'ESPRESSOARE & CAFETIERE',
    highlight: 'DIMINEȚI PERFECTE',
    desc: 'Aparate de cafea și espressoare automate pentru savoare autentică acasă.',
    ctaText: 'Descoperă Gama',
    ctaHref: '/produse?search=cafea',
    type: 'coffee',
  },
  {
    image: '/images/promo_toys.jpg',
    badge: '🎁 PENTRU CEI MICI',
    title: 'JUCĂRII & CADOURI DE SĂRBĂTORI',
    highlight: 'BUCURIA COPIILOR',
    desc: 'Jocuri educative, păpuși, mașinuțe și seturi creative cu livrare rapidă.',
    ctaText: 'Alege Cadourile',
    ctaHref: '/jucarii-si-jocuri/c',
    type: 'toys',
  },
];

export default function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  }, []);

  // Auto-play la fiecare 5 secunde, cu pauză la hover sau touch
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, nextSlide]);

  // Touch Swipe pentru Mobil
  const minSwipeDistance = 40;

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const distance = touchStartX.current - touchEndX.current;
      if (distance > minSwipeDistance) {
        nextSlide();
      } else if (distance < -minSwipeDistance) {
        prevSlide();
      }
    }
    // Reluăm auto-play după o scurtă pauză
    setTimeout(() => setIsPaused(false), 2000);
  };

  return (
    <section className="container-app pt-3 sm:pt-5 pb-2">
      {/* ── UNIFIED BANNER CAROUSEL (Stil eMAG) ── */}
      <div
        className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-marketplace group bg-slate-950 border border-slate-800/40 select-none touch-pan-y h-[200px] sm:h-[270px] md:h-[370px] lg:h-[420px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides Track */}
        <div
          className="flex h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {SLIDES.map((slide, index) => (
            <div key={index} className="relative min-w-full w-full h-full flex-shrink-0 overflow-hidden">
              {/* Entire slide is an active link */}
              <Link
                href={slide.ctaHref}
                className="absolute inset-0 z-10 cursor-pointer"
                aria-label={slide.title}
              />

              {/* Background Image */}
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'low'}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1360px"
                unoptimized
                className="object-cover object-center scale-100 transition-transform duration-700 group-hover:scale-[1.02]"
              />

              {/* Dynamic Gradient Overlay */}
              <div
                className={`absolute inset-0 pointer-events-none transition-colors ${
                  slide.type === 'joma'
                    ? 'bg-gradient-to-r from-slate-950/95 via-slate-950/70 sm:via-slate-950/40 to-transparent'
                    : slide.type === 'cookware'
                    ? 'bg-gradient-to-r from-slate-950/95 via-[#004f61]/85 sm:via-[#004f61]/50 to-transparent'
                    : slide.type === 'bike'
                    ? 'bg-gradient-to-r from-slate-950/95 via-[#8e2038]/85 sm:via-[#8e2038]/50 to-transparent'
                    : slide.type === 'brazi'
                    ? 'bg-gradient-to-r from-slate-950/95 via-emerald-950/80 sm:via-slate-950/50 to-transparent'
                    : 'bg-gradient-to-r from-slate-950/95 via-slate-950/75 sm:via-slate-950/50 to-transparent'
                }`}
              />

              {/* Slide Content Layer */}
              <div className="absolute inset-0 z-15 flex flex-col justify-center px-4 sm:px-8 md:px-12 text-white pointer-events-none">
                <div className="max-w-[85%] sm:max-w-[560px]">
                  {/* Badge */}
                  <div className="mb-1.5 sm:mb-2.5">
                    {slide.type === 'joma' ? (
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-amber-400 text-slate-950 text-[9px] sm:text-xs font-black px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider shadow-md">
                        <ShieldCheck size={11} className="text-slate-950 shrink-0" />
                        <span>{slide.badge}</span>
                      </span>
                    ) : slide.type === 'blackFriday' ? (
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-amber-500 to-[#F5436A] text-white text-[9px] sm:text-xs font-black px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider shadow-md">
                        <Flame size={11} className="text-amber-200 fill-amber-200 shrink-0" />
                        <span>{slide.badge}</span>
                      </span>
                    ) : slide.type === 'cookware' ? (
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-[#29DCFA] to-[#008fa8] text-slate-950 text-[9px] sm:text-xs font-black px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider shadow-md">
                        <CookingPot size={11} className="text-slate-950 shrink-0" />
                        <span>{slide.badge}</span>
                      </span>
                    ) : slide.type === 'bike' ? (
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-amber-400 to-[#F5436A] text-slate-950 text-[9px] sm:text-xs font-black px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider shadow-md">
                        <Bike size={11} className="text-slate-950 shrink-0" />
                        <span>{slide.badge}</span>
                      </span>
                    ) : slide.type === 'brazi' ? (
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[9px] sm:text-xs font-black px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider shadow-md">
                        <Sparkles size={11} className="text-amber-200 shrink-0" />
                        <span>{slide.badge}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 bg-white/20 backdrop-blur-md text-white text-[9px] sm:text-xs font-black px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider">
                        <Sparkles size={11} className="text-amber-300 shrink-0" />
                        <span>{slide.badge}</span>
                      </span>
                    )}
                  </div>

                  {/* Title & Highlight */}
                  <h2 className="text-base sm:text-2xl md:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-[1.05] mb-1 sm:mb-2 drop-shadow-md">
                    <span className="text-white block line-clamp-1">{slide.title}</span>
                    <span
                      className={`block text-xs sm:text-lg md:text-2xl font-black tracking-normal mt-0.5 ${
                        slide.type === 'joma'
                          ? 'text-amber-300'
                          : slide.type === 'blackFriday'
                          ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 bg-clip-text text-transparent'
                          : slide.type === 'cookware'
                          ? 'text-[#29DCFA]'
                          : slide.type === 'bike'
                          ? 'text-amber-200'
                          : slide.type === 'brazi'
                          ? 'bg-gradient-to-r from-emerald-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent'
                          : 'text-amber-300'
                      }`}
                    >
                      {slide.highlight}
                    </span>
                  </h2>

                  {/* Description (ascuns pe telefoane mici pentru a menține design curat și aerisit) */}
                  <p className="hidden sm:block text-slate-200 text-xs md:text-sm leading-relaxed mb-3 sm:mb-5 font-medium max-w-[460px] line-clamp-2">
                    {slide.desc}
                  </p>

                  {/* CTA Button */}
                  <div className="mt-1 sm:mt-2 pointer-events-auto">
                    <Link
                      href={slide.ctaHref}
                      className={`inline-flex items-center gap-1.5 text-[11px] sm:text-xs md:text-sm font-black px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer uppercase tracking-wider ${
                        slide.type === 'joma'
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-300/40'
                          : slide.type === 'cookware'
                          ? 'bg-[#29DCFA] hover:bg-[#1eb9d4] text-slate-950'
                          : slide.type === 'bike'
                          ? 'bg-gradient-to-r from-[#F5436A] to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white'
                          : slide.type === 'brazi'
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400 text-slate-950 font-black'
                          : 'bg-gradient-to-r from-[#F5436A] to-[#C03653] hover:from-[#C03653] hover:to-[#A02B44] text-white'
                      }`}
                    >
                      <span>{slide.ctaText}</span>
                      <ArrowRight size={13} className="shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Desktop Navigation Arrows ── */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            prevSlide();
          }}
          aria-label="Slide precedent"
          className="hidden md:flex absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 sm:w-11 h-10 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-900 items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-xl hover:scale-105 cursor-pointer backdrop-blur-xs z-20"
        >
          <ChevronLeft size={22} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            nextSlide();
          }}
          aria-label="Slide următor"
          className="hidden md:flex absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 sm:w-11 h-10 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-900 items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-xl hover:scale-105 cursor-pointer backdrop-blur-xs z-20"
        >
          <ChevronRight size={22} />
        </button>

        {/* ── Slide Progress Indicators (Dots) ── */}
        <div className="absolute bottom-2.5 sm:bottom-4 left-4 sm:left-8 flex items-center gap-1.5 z-20">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide(i);
              }}
              aria-label={`Mergi la slide ${i + 1}`}
              className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                currentSlide === i
                  ? 'w-6 sm:w-8 bg-[#F5436A] shadow-md'
                  : 'w-2 sm:w-2.5 bg-white/50 hover:bg-white'
              }`}
            />
          ))}
        </div>

        {/* ── eMAG Style Counter Pill (Bottom Right) ── */}
        <div className="absolute bottom-2.5 sm:bottom-4 right-3 sm:right-6 z-20">
          <span className="inline-flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border border-white/15 text-white text-[10px] sm:text-xs font-black px-2.5 sm:px-3 py-1 rounded-full shadow-lg">
            <span>{currentSlide + 1}</span>
            <span className="text-white/50">/</span>
            <span className="text-white/80">{SLIDES.length}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
