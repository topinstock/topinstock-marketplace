'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  X,
  MapPin,
  Phone,
  Mail,
  User,
  Truck,
  CreditCard,
  Banknote,
  Package,
  Calendar,
  ExternalLink,
  FileText,
  AlertCircle,
  Eye,
  Store,
} from 'lucide-react';
import CopyAwbButton from './CopyAwbButton';
import OrderStatusSelector from './OrderStatusSelector';
import CallClientModal from './CallClientModal';
import { cn, formatPrice } from '@/lib/utils';

export interface OrderItemModalData {
  id: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  vendor: string;
  productUrl?: string;
  sku?: string | null;
}

export interface OrderModalData {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string | Date;
  totalAmount: number;
  subtotal?: number;
  deliveryFee?: number;
  discountAmount?: number;
  promoCode?: string | null;
  paymentMethod: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  streetAddress: string;
  city: string;
  county: string;
  postalCode?: string;
  notes?: string;
  fullAddressFormatted: string;
  copyableAwbText: string;
  items: OrderItemModalData[];
}

interface OrderDetailsModalProps {
  order: OrderModalData;
  triggerButton?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export default function OrderDetailsModal({
  order,
  triggerButton,
  size = 'md',
}: OrderDetailsModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${order.streetAddress}, ${order.city}, ${order.county}, Romania`
  )}`;

  const formattedDate = new Date(order.createdAt).toLocaleDateString('ro-RO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const buttonClasses = {
    sm: 'px-3 py-1.5 rounded-xl text-xs font-bold gap-1.5',
    md: 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold gap-2',
    lg: 'px-5 py-3.5 rounded-2xl text-sm sm:text-base font-extrabold gap-2.5',
  }[size];

  const iconSize = size === 'lg' ? 18 : size === 'md' ? 15 : 13;

  return (
    <>
      {triggerButton ? (
        <div onClick={() => setIsOpen(true)} className="inline-block cursor-pointer">
          {triggerButton}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={cn(
            'inline-flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200/80 transition-all cursor-pointer active:scale-95 shadow-2xs',
            buttonClasses
          )}
          title="Vezi toate detaliile comenzii și adresa completă"
        >
          <Eye size={iconSize} />
          <span>Detalii Comandă</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="fixed inset-0"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-200">
            {/* ── Modal Header ── */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold">
                  <Package size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-gray-900">
                      Comandă {order.orderNumber}
                    </h2>
                    <span className="text-[11px] font-mono text-gray-400">
                      (ID: {order.id.slice(-8)})
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                    <Calendar size={12} />
                    <span>{formattedDate}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <OrderStatusSelector orderId={order.id} initialStatus={order.status} />
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-200/80 hover:bg-gray-300 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
                  title="Închide"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* ── Modal Body (Scrollable) ── */}
            <div className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* ── LEFT: Client & Delivery Address ── */}
                <div className="space-y-5">
                  {/* Address Card */}
                  <div className="bg-blue-50/40 rounded-2xl p-5 border border-blue-100 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-blue-100/80">
                      <div className="flex items-center gap-2 text-blue-950 font-black text-sm">
                        <MapPin size={17} className="text-blue-700" />
                        <span>Adresă de Livrare Completă</span>
                      </div>
                      <CopyAwbButton textToCopy={order.copyableAwbText} label="Copiază AWB" />
                    </div>

                    {/* Full Address Highlight */}
                    <div className="bg-white rounded-xl p-3.5 border border-blue-200/60 shadow-2xs space-y-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                          Stradă, număr &amp; detalii adresă:
                        </span>
                        <p className="text-sm font-extrabold text-gray-950 select-all leading-snug">
                          {order.streetAddress}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-100">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                            Oraș / Localitate:
                          </span>
                          <p className="text-xs font-bold text-gray-900 select-all">
                            {order.city || 'Nespecificat'}
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                            Județ:
                          </span>
                          <p className="text-xs font-bold text-gray-900 select-all">
                            {order.county || 'Nespecificat'}
                          </p>
                        </div>
                      </div>

                      {order.postalCode && (
                        <div className="pt-1 border-t border-gray-100">
                          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                            Cod Poștal:
                          </span>
                          <p className="text-xs font-bold text-gray-900 select-all">
                            {order.postalCode}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Delivery Notes */}
                    {order.notes ? (
                      <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/70 text-xs text-amber-900 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-amber-950">
                          <AlertCircle size={14} className="text-amber-600" />
                          <span>Mențiuni / Instrucțiuni de la client:</span>
                        </div>
                        <p className="italic pl-5 select-all">{order.notes}</p>
                      </div>
                    ) : (
                      <p className="text-[11px] text-gray-400 italic">
                        Clientul nu a adăugat mențiuni speciale de livrare.
                      </p>
                    )}

                    {/* Google Maps link */}
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      <ExternalLink size={13} />
                      <span>Deschide adresa în Google Maps</span>
                    </a>
                  </div>

                  {/* Customer Contact Card */}
                  <div className="bg-gray-50/70 rounded-2xl p-4 border border-gray-100 space-y-3">
                    <div className="flex items-center gap-2 text-gray-900 font-bold text-xs pb-2 border-b border-gray-200/60">
                      <User size={15} className="text-gray-500" />
                      <span>Date Contact Client</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-gray-400 text-[10px] uppercase font-semibold">Nume:</span>
                        <p className="font-extrabold text-gray-900 text-sm">{order.customerName}</p>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-semibold">Telefon:</span>
                          <p className="font-bold text-gray-900">{order.customerPhone}</p>
                        </div>
                        <CallClientModal
                          customerName={order.customerName}
                          phone={order.customerPhone}
                          size="sm"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-semibold">Email:</span>
                          <p className="font-bold text-gray-900 break-all">{order.customerEmail}</p>
                        </div>
                        {order.customerEmail !== 'N/A' && (
                          <a
                            href={`mailto:${order.customerEmail}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 text-xs font-bold transition-colors"
                          >
                            <Mail size={12} />
                            <span>Email</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── RIGHT: Items & Payment Summary ── */}
                <div className="space-y-5">
                  {/* Products Ordered Card */}
                  <div className="bg-gray-50/70 rounded-2xl p-5 border border-gray-100 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                      <div className="flex items-center gap-2 text-gray-900 font-bold text-xs">
                        <Truck size={15} className="text-gray-500" />
                        <span>Articole Comandate ({order.items.reduce((sum, it) => sum + it.quantity, 0)} buc.)</span>
                      </div>
                    </div>

                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-gray-100">
                      {order.items.map((item) => (
                        <div key={item.id} className="pt-2 first:pt-0 flex items-center gap-3">
                          {item.productUrl ? (
                            <a
                              href={item.productUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Deschide pagina produsului pe site"
                              className="group/item flex items-center gap-3 min-w-0 flex-1 rounded-xl p-1 -m-1 hover:bg-blue-50/70 transition-colors"
                            >
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-12 h-12 rounded-xl object-cover bg-white border border-gray-200 group-hover/item:border-blue-300 flex-shrink-0 transition-colors"
                              />
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-xs text-gray-900 group-hover/item:text-blue-700 group-hover/item:underline line-clamp-2 flex items-start gap-1">
                                  <span className="flex-1">{item.title}</span>
                                  <ExternalLink size={12} className="text-blue-600 flex-shrink-0 mt-0.5 opacity-70 group-hover/item:opacity-100" />
                                </h4>
                                <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-0.5">
                                  <span>Vândut de {item.vendor}</span>
                                  <span>•</span>
                                  <span className="font-bold text-gray-700">
                                    {item.quantity} x {item.price.toFixed(2)} LEI
                                  </span>
                                </div>
                              </div>
                            </a>
                          ) : (
                            <>
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-12 h-12 rounded-xl object-cover bg-white border border-gray-200 flex-shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-xs text-gray-900 line-clamp-2">
                                  {item.title}
                                </h4>
                                <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-0.5">
                                  <span>Vândut de {item.vendor}</span>
                                  <span>•</span>
                                  <span className="font-bold text-gray-700">
                                    {item.quantity} x {item.price.toFixed(2)} LEI
                                  </span>
                                </div>
                              </div>
                            </>
                          )}
                          <div className="text-right flex-shrink-0">
                            <span className="font-black text-xs text-gray-900">
                              {(item.price * item.quantity).toFixed(2)} LEI
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial & Payment Card */}
                  <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs space-y-3">
                    <h4 className="font-bold text-xs text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100">
                      Sumar Plată &amp; Total
                    </h4>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-gray-600">
                        <span>Subtotal produse:</span>
                        <span className="font-bold text-gray-900">
                          {((order.subtotal !== undefined && order.subtotal > 0)
                            ? order.subtotal
                            : order.items.reduce((sum, it) => sum + it.price * it.quantity, 0)
                          ).toFixed(2)} LEI
                        </span>
                      </div>

                      <div className="flex justify-between text-gray-600">
                        <span>Taxă livrare curier:</span>
                        <span className="font-bold text-gray-900">
                          {(order.deliveryFee ?? 19).toFixed(2)} LEI
                        </span>
                      </div>

                      {order.discountAmount && order.discountAmount > 0 ? (
                        <div className="flex justify-between text-emerald-700 font-medium">
                          <span>Discount aplicat {order.promoCode ? `(${order.promoCode})` : ''}:</span>
                          <span className="font-bold">-{order.discountAmount.toFixed(2)} LEI</span>
                        </div>
                      ) : null}

                      <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline">
                        <span className="text-sm font-black text-gray-900">Total de Încasat:</span>
                        <span className="text-lg font-black text-blue-900">
                          {order.totalAmount.toFixed(2)} LEI
                        </span>
                      </div>
                    </div>

                    {/* Payment Method Badge */}
                    <div className="pt-3 border-t border-gray-100">
                      {order.paymentMethod === 'CARD_ONLINE' ? (
                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold">
                          <CreditCard size={16} className="text-blue-700" />
                          <div>
                            <p>Plată Online cu Cardul</p>
                            <p className="text-[10px] font-normal text-blue-700">Comanda a fost achitată prin Stripe</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                          <Banknote size={16} className="text-amber-700" />
                          <div>
                            <p>Plată Ramburs la Curier</p>
                            <p className="text-[10px] font-normal text-amber-700">
                              Curierul va încasa {order.totalAmount.toFixed(2)} LEI la livrare
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Modal Footer ── */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-gray-500">
                Copiază datele de mai sus pentru emiterea AWB-ului în Sameday, Fan Courier sau DPD.
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <CopyAwbButton
                  textToCopy={order.copyableAwbText}
                  label="Copiază AWB pentru Curier"
                  className="w-full sm:w-auto py-2 px-4"
                />
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs transition-colors cursor-pointer"
                >
                  Închide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

