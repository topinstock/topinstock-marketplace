'use client';

export default function SiteWatermark() {
  return (
    <aside
      aria-label="Site Creator Watermark"
      className="fixed bottom-20 md:bottom-4 right-3 md:right-4 z-30 pointer-events-auto select-none"
    >
      <div className="group flex items-center gap-1.5 bg-slate-950/80 hover:bg-slate-950/95 backdrop-blur-md text-slate-400 hover:text-slate-200 border border-white/10 hover:border-sky-400/40 rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-medium shadow-xl transition-all duration-200 hover:-translate-y-0.5">
        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
        <span className="text-slate-400">Made by</span>
        <span className="font-bold text-slate-200 group-hover:text-[#29DCFA] transition-colors">
          Răducanu Igor Daniel
        </span>
      </div>
    </aside>
  );
}
