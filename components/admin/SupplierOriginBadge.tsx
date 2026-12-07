'use client';

import { ExternalLink, PackageSearch } from 'lucide-react';
import type { SupplierOriginInfo } from '@/lib/supplier';

interface SupplierOriginBadgeProps {
  supplier?: SupplierOriginInfo | null;
}

export default function SupplierOriginBadge({ supplier }: SupplierOriginBadgeProps) {
  if (!supplier) return null;

  return (
    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
      <a
        href={supplier.url}
        target="_blank"
        rel="noopener noreferrer"
        title={`Deschide produsul pe site-ul furnizorului (${supplier.domain})`}
        className="inline-flex items-center gap-1 font-semibold text-teal-800 bg-teal-50/90 hover:bg-teal-100 border border-teal-200/80 px-2 py-0.5 rounded-md transition-colors"
      >
        <PackageSearch size={11} className="text-teal-700 flex-shrink-0" />
        <span>
          Furnizor: <strong>{supplier.name}</strong> ({supplier.domain})
        </span>
        <ExternalLink size={10} className="flex-shrink-0 opacity-75" />
      </a>
      {supplier.sku && (
        <span className="font-mono text-[10px] text-gray-500 bg-gray-100 border border-gray-200/70 px-1.5 py-0.5 rounded">
          SKU: {supplier.sku}
        </span>
      )}
    </div>
  );
}
