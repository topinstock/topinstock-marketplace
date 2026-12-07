'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  ArrowLeft,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  CreditCard,
  Banknote,
  MapPin,
  Phone,
  Mail,
  User,
  AlertCircle,
  Search,
  Filter,
  Check,
  ExternalLink,
} from 'lucide-react';
import OrderStatusSelector from './OrderStatusSelector';
import OrderDetailsModal, { OrderModalData } from './OrderDetailsModal';
import CopyAwbButton from './CopyAwbButton';
import CallClientModal from './CallClientModal';
import SupplierOriginBadge from './SupplierOriginBadge';
import { cn } from '@/lib/utils';

interface OrdersManagerProps {
  orders: OrderModalData[];
}

export default function OrdersManager({ orders }: OrdersManagerProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Counts
  const counts = useMemo(() => {
    return {
      all: orders.length,
      processing: orders.filter((o) => o.status === 'PROCESSING').length,
      pending: orders.filter((o) => o.status === 'PENDING').length,
      completed: orders.filter((o) => o.status === 'COMPLETED' || o.status === 'DELIVERED').length,
      cancelled: orders.filter((o) => o.status === 'CANCELLED').length,
    };
  }, [orders]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      // Status filter
      if (selectedStatus === 'PROCESSING' && o.status !== 'PROCESSING') return false;
      if (selectedStatus === 'PENDING' && o.status !== 'PENDING') return false;
      if (selectedStatus === 'COMPLETED' && o.status !== 'COMPLETED' && o.status !== 'DELIVERED') return false;
      if (selectedStatus === 'CANCELLED' && o.status !== 'CANCELLED') return false;

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = o.customerName.toLowerCase().includes(q);
        const matchesPhone = o.customerPhone.toLowerCase().includes(q);
        const matchesOrder = o.orderNumber.toLowerCase().includes(q);
        const matchesCity = o.city.toLowerCase().includes(q);
        const matchesAddress = o.streetAddress.toLowerCase().includes(q);
        return matchesName || matchesPhone || matchesOrder || matchesCity || matchesAddress;
      }

      return true;
    });
  }, [orders, selectedStatus, searchQuery]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* ── Header Simplificat ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <Link
            href="/admin"
            className="text-xs font-bold text-gray-500 hover:text-blue-900 inline-flex items-center gap-1.5 mb-2 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Înapoi la Panoul Principal</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
            Comenzi Primite ({orders.length})
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Vezi adresele clienților, copiază datele de AWB pentru curier și actualizează statusul comenzilor.
          </p>
        </div>
      </div>

      {/* ── Butoane Filtru Mari & Căutare ── */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Butoane Mari de Filtrare Status */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedStatus('ALL')}
            className={cn(
              'px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer shadow-2xs',
              selectedStatus === 'ALL'
                ? 'bg-gray-900 text-white shadow-xs'
                : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
            )}
          >
            Toate ({counts.all})
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus('PROCESSING')}
            className={cn(
              'px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer shadow-2xs',
              selectedStatus === 'PROCESSING'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50/80 hover:bg-blue-100 text-blue-900 border border-blue-200'
            )}
          >
            🚚 De Expediat ({counts.processing})
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus('PENDING')}
            className={cn(
              'px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer shadow-2xs',
              selectedStatus === 'PENDING'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50/80 hover:bg-amber-100 text-amber-900 border border-amber-200'
            )}
          >
            ⏳ În așteptare ({counts.pending})
          </button>

          <button
            type="button"
            onClick={() => setSelectedStatus('COMPLETED')}
            className={cn(
              'px-4 py-2.5 rounded-2xl font-black text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer shadow-2xs',
              selectedStatus === 'COMPLETED'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 border border-emerald-200'
            )}
          >
            ✓ Finalizate ({counts.completed})
          </button>
        </div>

        {/* Căutare Rapidă */}
        <div className="relative min-w-[240px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Caută client, telefon, oraș..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-gray-200 text-xs sm:text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ── Lista de Comenzi (Carduri Mari, Aerisite și Ușor de Citit) ── */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200/80 p-12 text-center space-y-3 shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-900 flex items-center justify-center mx-auto">
            <ShoppingBag size={28} />
          </div>
          <h3 className="font-extrabold text-gray-900 text-lg">
            {searchQuery ? 'Nu am găsit nicio comandă potrivită căutării' : 'Nu există comenzi în această categorie'}
          </h3>
          <p className="text-gray-500 text-xs sm:text-sm max-w-sm mx-auto">
            {searchQuery ? 'Încearcă să ștergi căutarea pentru a vedea toate comenzile.' : 'Comenzile noi vor apărea aici automat.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((o) => {
            const formattedDate = new Date(o.createdAt).toLocaleDateString('ro-RO', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={o.id}
                className="bg-white rounded-3xl border border-gray-200/80 shadow-xs hover:border-blue-300 transition-all overflow-hidden"
              >
                {/* ── CARD HEADER: Număr Comandă, Dată & Status Mare ── */}
                <div className="bg-gray-50/80 px-6 py-4 border-b border-gray-200/70 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <OrderDetailsModal
                      order={o}
                      triggerButton={
                        <span className="font-mono font-black text-gray-950 text-base sm:text-lg hover:text-blue-700 hover:underline">
                          {o.orderNumber}
                        </span>
                      }
                    />
                    <span className="text-xs text-gray-500 flex items-center gap-1 font-medium">
                      <Clock size={12} className="text-gray-400" />
                      <span>{formattedDate}</span>
                    </span>
                  </div>

                  {/* Selector Status Mare */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 hidden sm:inline">Status:</span>
                    <OrderStatusSelector orderId={o.id} initialStatus={o.status} size="lg" />
                  </div>
                </div>

                {/* ── CARD BODY: Doar Informațiile Esențiale ── */}
                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  {/* Secțiunea 1: Destinatar & Adresă Livrare (Lg: 7 cols) */}
                  <div className="lg:col-span-7 space-y-3">
                    {/* Nume & Telefon */}
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-lg sm:text-xl font-black text-gray-950">
                        {o.customerName}
                      </h3>
                      {o.customerPhone !== 'N/A' && (
                        <span className="text-sm sm:text-base font-extrabold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200/60">
                          {o.customerPhone}
                        </span>
                      )}
                    </div>

                    {/* Adresă Livrare Vizibilă și Clară */}
                    <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200/80 space-y-1.5">
                      <div className="flex items-start gap-2 text-gray-950">
                        <MapPin size={18} className="text-blue-700 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-base font-black text-gray-950 leading-snug">
                            {o.streetAddress}
                          </p>
                          <p className="text-sm font-bold text-blue-950 mt-0.5">
                            {o.city ? `${o.city}, ` : ''}{o.county ? `Județul ${o.county}` : 'România'}
                            {o.postalCode ? ` (CP: ${o.postalCode})` : ''}
                          </p>
                        </div>
                      </div>

                      {/* Notă / Mențiuni Curier */}
                      {o.notes && (
                        <div className="mt-2 pt-2 border-t border-blue-200/60 flex items-start gap-1.5 text-xs text-amber-900 bg-amber-50/80 p-2 rounded-xl">
                          <AlertCircle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
                          <span>
                            <strong className="font-bold">Mențiune client:</strong> {o.notes}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Secțiunea 2: Produse & Total Financiar (Lg: 5 cols) */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-4 bg-gray-50/60 p-4 rounded-2xl border border-gray-100">
                    {/* Articole */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-gray-400 block">
                        Produse Comandate:
                      </span>
                      <div className="space-y-3">
                        {o.items.map((item) => {
                          const content = (
                            <>
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-12 h-12 object-cover rounded-xl bg-white border border-gray-200 group-hover/prod:border-blue-300 flex-shrink-0 transition-colors"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="font-black text-xs sm:text-sm text-gray-900 group-hover/prod:text-blue-700 group-hover/prod:underline line-clamp-1 flex items-center gap-1 transition-colors">
                                  <span className="truncate">
                                    <span className="text-blue-700 font-black">{item.quantity}x</span> {item.title}
                                  </span>
                                  {item.productUrl && (
                                    <ExternalLink size={13} className="text-blue-600 flex-shrink-0 opacity-60 group-hover/prod:opacity-100" />
                                  )}
                                </p>
                                <p className="text-xs text-gray-500 font-semibold mt-0.5">
                                  {item.price.toFixed(2)} LEI / buc.
                                </p>
                              </div>
                            </>
                          );

                          return (
                            <div key={item.id}>
                              {item.productUrl ? (
                                <Link
                                  href={item.productUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Deschide pagina produsului pe site"
                                  className="group/prod flex items-center gap-3 rounded-xl p-1.5 -m-1.5 hover:bg-blue-50/80 transition-colors cursor-pointer"
                                >
                                  {content}
                                </Link>
                              ) : (
                                <div className="flex items-center gap-3">{content}</div>
                              )}
                              <div className="pl-[60px]">
                                <SupplierOriginBadge supplier={item.supplier} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Total & Modalitate Plată */}
                    <div className="pt-3 border-t border-gray-200/80 flex items-end justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                          Total de Încasat:
                        </span>
                        <div className="text-xl sm:text-2xl font-black text-gray-950">
                          {o.totalAmount.toFixed(2)} LEI
                        </div>
                      </div>

                      {o.paymentMethod === 'CARD_ONLINE' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-black text-blue-800 bg-blue-100/80 border border-blue-200 px-3 py-1.5 rounded-xl">
                          <CreditCard size={14} />
                          <span>Card Online Achitat</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-black text-amber-900 bg-amber-100 border border-amber-300 px-3 py-1.5 rounded-xl">
                          <Banknote size={15} />
                          <span>Ramburs la Curier</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* ── CARD FOOTER: BUTOANE MARI ȘI UȘOR DE FOLOSIT ── */}
                <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-200/70 flex flex-wrap items-center gap-3">
                  {/* BUTON MARE: Copiază AWB */}
                  <CopyAwbButton
                    textToCopy={o.copyableAwbText}
                    label="Copiază Adresă AWB"
                    size="lg"
                    variant="primary"
                    className="flex-1 sm:flex-initial"
                  />

                  {/* BUTON MARE: Sună Clientul (Pop-up cu numărul clientului) */}
                  <CallClientModal
                    customerName={o.customerName}
                    phone={o.customerPhone}
                    size="lg"
                  />

                  {/* BUTON: Detalii Complete */}
                  <OrderDetailsModal
                    order={o}
                    size="lg"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

