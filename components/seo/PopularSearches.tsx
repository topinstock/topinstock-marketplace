import Link from 'next/link';
import { Compass } from 'lucide-react';
import { SEOManager } from '@/lib/seo';

interface PopularSearchesProps {
  categorySlug: string;
  categoryName?: string;
  title?: string;
  className?: string;
}

export default function PopularSearches({
  categorySlug,
  categoryName,
  title,
  className = '',
}: PopularSearchesProps) {
  const links = SEOManager.getPopularSearchLinks(categorySlug);
  if (!links || links.length === 0) return null;

  return (
    <section
      aria-label="Căutări populare și produse recomandate"
      className={`my-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs ${className}`}
    >
      <div className="flex items-center gap-2 mb-4 text-[#008fa8]">
        <Compass size={18} className="shrink-0" />
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">
          {title || `Căutări Populare în ${categoryName || 'Catalog'}`}
        </h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.url}
            href={link.url}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 hover:bg-cyan-50 border border-slate-200 hover:border-cyan-200 text-slate-700 hover:text-[#007b91] text-xs font-semibold transition-all duration-150"
          >
            <span>{link.title}</span>
            {link.badge && (
              <span className="text-[10px] font-black uppercase bg-slate-200/60 text-slate-600 px-1.5 py-0.5 rounded-full">
                {link.badge}
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
