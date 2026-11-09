'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Truck, CheckCircle, XCircle, ChevronDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OrderStatusSelectorProps {
  orderId: string;
  initialStatus: string;
  size?: 'sm' | 'md' | 'lg';
}

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; icon: any }
> = {
  PENDING: {
    label: 'În așteptare',
    bg: 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200/80',
    text: 'text-amber-800',
    icon: Clock,
  },
  PROCESSING: {
    label: 'În procesare',
    bg: 'bg-blue-100 text-blue-900 border-blue-300 hover:bg-blue-200/80',
    text: 'text-blue-800',
    icon: Truck,
  },
  DELIVERED: {
    label: 'Livrat',
    bg: 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200/80',
    text: 'text-emerald-800',
    icon: CheckCircle,
  },
  COMPLETED: {
    label: 'Finalizat',
    bg: 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200/80',
    text: 'text-emerald-800',
    icon: CheckCircle,
  },
  CANCELLED: {
    label: 'Anulat',
    bg: 'bg-red-100 text-red-900 border-red-300 hover:bg-red-200/80',
    text: 'text-red-800',
    icon: XCircle,
  },
};

export default function OrderStatusSelector({
  orderId,
  initialStatus,
  size = 'md',
}: OrderStatusSelectorProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const current = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  const CurrentIcon = current.icon;

  async function handleStatusChange(newStatus: string) {
    if (newStatus === status || loading) return;
    setLoading(true);
    setIsOpen(false);

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatus(newStatus);
        router.refresh();
      } else {
        alert(data.error || 'Nu am putut actualiza statusul comenzii.');
      }
    } catch {
      alert('Eroare de conexiune la actualizarea statusului.');
    } finally {
      setLoading(false);
    }
  }

  const sizeClasses = {
    sm: 'text-[11px] px-2.5 py-1 rounded-full gap-1.5',
    md: 'text-xs sm:text-sm px-3.5 py-2 rounded-xl gap-2',
    lg: 'text-sm sm:text-base px-5 py-3 rounded-2xl gap-2.5 font-black',
  }[size];

  const iconSize = size === 'lg' ? 18 : size === 'md' ? 14 : 12;

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        disabled={loading}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'inline-flex items-center font-black border transition-all cursor-pointer shadow-xs active:scale-95',
          sizeClasses,
          current.bg
        )}
        title="Apasă pentru a schimba statusul comenzii"
      >
        {loading ? (
          <Loader2 size={iconSize} className="animate-spin" />
        ) : (
          <CurrentIcon size={iconSize} />
        )}
        <span>{current.label}</span>
        <ChevronDown size={iconSize - 2} className="opacity-70 ml-1" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white shadow-2xl border border-gray-200 py-2 z-50 text-sm animate-in fade-in zoom-in-95">
            <div className="px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-gray-400">
              Schimbă Status Comandă:
            </div>
            {Object.entries(STATUS_CONFIG)
              .filter(([key]) => key !== 'COMPLETED')
              .map(([key, config]) => {
                const Icon = config.icon;
                const isSelected = key === status;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleStatusChange(key)}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-4 py-2.5 text-left hover:bg-gray-100 transition-colors cursor-pointer text-xs sm:text-sm',
                      isSelected ? 'font-black bg-blue-50/70 text-blue-900' : 'text-gray-700 font-bold'
                    )}
                  >
                    <Icon size={16} className={config.text} />
                    <span>{config.label}</span>
                    {isSelected && <span className="ml-auto text-xs text-blue-600 font-black">✓</span>}
                  </button>
                );
              })}
          </div>
        </>
      )}
    </div>
  );
}
