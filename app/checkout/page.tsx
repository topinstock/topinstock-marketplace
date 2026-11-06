'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  ArrowLeft,
  Lock,
  ShoppingBag,
  Store,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useHydratedCart, FLAT_DELIVERY_FEE, MINIMUM_ORDER_AMOUNT } from '@/lib/store/useCartStore';
import { useAuth } from '@/lib/hooks/useAuth';
import { cn } from '@/lib/utils';

// Romanian Counties list for convenient selection
const JUDETE = [
  'București', 'Alba', 'Arad', 'Argeș', 'Bacău', 'Bihor', 'Bistrița-Năsăud', 'Botoșani',
  'Brașov', 'Brăila', 'Buzău', 'Caraș-Severin', 'Călărași', 'Cluj', 'Constanța',
  'Covasna', 'Dâmbovița', 'Dolj', 'Galați', 'Giurgiu', 'Gorj', 'Harghita',
  'Hunedoara', 'Ialomița', 'Iași', 'Ilfov', 'Maramureș', 'Mehedinți', 'Mureș',
  'Neamț', 'Olt', 'Prahova', 'Satu Mare', 'Sălaj', 'Sibiu', 'Suceava',
  'Teleorman', 'Timiș', 'Tulcea', 'Vaslui', 'Vâlcea', 'Vrancea'
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    deliveryFee,
    grandTotal,
    isReady,
    clearCart,
    isMinimumMet,
    minimumDifference,
    minimumOrderAmount,
  } = useHydratedCart();
  const { user } = useAuth();

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    county: 'București',
    city: '',
    address: '',
    notes: '',
  });

  // Pre-fill user data if logged in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address || '',
      }));
    }
  }, [user]);

  const paymentMethod = 'ramburs';
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Promo Code State
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
    freeShipping: boolean;
    message: string;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);

  // Dynamic calculations taking promo and Romanian TVA (19%) into account
  const currentDiscount = appliedPromo?.discountAmount || 0;
  const isFreeShipping = subtotal >= 300 || Boolean(appliedPromo?.freeShipping);
  const effectiveDeliveryFee = items.length > 0 ? (isFreeShipping ? 0 : 19) : 0;
  const calculatedGrandTotal = Math.max(0, subtotal - currentDiscount) + effectiveDeliveryFee;
  const vatIncluded = Math.round((calculatedGrandTotal - calculatedGrandTotal / 1.19) * 100) / 100;

  async function handleApplyPromo() {
    if (!promoCodeInput.trim()) return;
    setIsCheckingPromo(true);
    setPromoError(null);

    try {
      const res = await fetch('/api/cart/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          promoCode: promoCodeInput.trim().toUpperCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.promo?.isValid) {
        setPromoError(data.promo?.message || data.error || 'Codul promoțional nu este valid.');
        setAppliedPromo(null);
      } else {
        setAppliedPromo({
          code: data.promo.code,
          discountAmount: data.promo.discountAmount,
          freeShipping: data.promo.freeShipping,
          message: data.promo.message,
        });
        setPromoCodeInput('');
      }
    } catch {
      setPromoError('A apărut o problemă la verificarea codului promoțional.');
    } finally {
      setIsCheckingPromo(false);
    }
  }

  function handleRemovePromo() {
    setAppliedPromo(null);
    setPromoError(null);
  }

  // Form field change handler
  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  // Client validation
  function validate() {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Introduceți numele și prenumele complet.';
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      newErrors.email = 'Introduceți o adresă de email validă.';
    }
    if (!formData.phone.trim() || formData.phone.length < 8) {
      newErrors.phone = 'Introduceți un număr de telefon valid.';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'Introduceți orașul sau localitatea.';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Introduceți adresa de livrare (stradă, număr etc.).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // Submit order
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;
    if (items.length === 0) {
      setApiError('Coșul este gol.');
      return;
    }
    if (!isMinimumMet) {
      setApiError(
        `Comanda minimă pe TOPinStock este de ${minimumOrderAmount} LEI. Valoarea produselor din coș este de ${subtotal.toFixed(2)} LEI. Vă rugăm să mai adăugați produse de minim ${minimumDifference.toFixed(2)} LEI.`
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
          },
          shipping: {
            county: formData.county,
            city: formData.city,
            address: formData.address,
            notes: formData.notes,
          },
          paymentMethod,
          promoCode: appliedPromo?.code || undefined,
          items: items.map((i) => ({
            productId: i.productId,
            title: i.title,
            price: i.price,
            quantity: i.quantity,
            vendorId: i.vendorId,
            size: i.size,
            color: i.color,
            image: i.image,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'A apărut o problemă la plasarea comenzii.');
      }


      // Store summary in sessionStorage for the confirmation screen
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          `order_${data.orderId}`,
          JSON.stringify({
            orderId: data.orderId,
            orderNumber: data.orderNumber || `TS-${data.orderId.slice(-6).toUpperCase()}`,
            customer: formData,
            paymentMethod,
            items,
            subtotal,
            deliveryFee,
            grandTotal: data.totalAmount || grandTotal,
            date: new Date().toISOString(),
          })
        );
      }

      // Clear client cart after successful order creation
      clearCart();

      // Redirect to confirmation page
      router.push(`/comanda-plasata/${data.orderId}`);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || 'A apărut o eroare neașteptată. Te rugăm să încerci din nou.');
      setIsSubmitting(false);
    }
  }

  if (!isReady) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="w-8 h-8 border-4 border-blue-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 mb-4 shadow-sm">
          <ShoppingBag size={40} strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Coșul tău este gol
        </h1>
        <p className="text-gray-500 text-sm max-w-sm mb-6">
          Adaugă cel puțin un produs în coș pentru a putea finaliza comanda.
        </p>
        <Link
          href="/produse"
          className="bg-blue-800 hover:bg-blue-900 text-white font-semibold text-sm px-6 py-3 rounded-full transition-colors shadow-sm"
        >
          Explorează catalogul de produse
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 pb-24 md:pb-8">
      <div className="container-app max-w-6xl">
        {/* ── Top Header Navigation ── */}
        <div className="flex items-center justify-between pb-6 border-b border-gray-200/80 mb-8">
          <Link
            href="/produse"
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-blue-900 transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Continuă cumpărăturile</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <Lock size={13} />
            <span>Checkout securizat SSL 256-bit</span>
          </div>
        </div>

        {apiError && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ── Left Column: Shipping & Payment Form (7 cols) ── */}
            <div className="lg:col-span-7 space-y-6">
              {/* Section 1: Contact & Adresă Livrare */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-gray-100">
                <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Date de contact &amp; Livrare
                  </h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Nume și Prenume *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      autoComplete="name"
                      placeholder="ex: Ion Popescu"
                      className={cn(
                        'w-full border rounded-xl px-4 py-3 text-sm text-gray-900 outline-none transition-all',
                        errors.fullName
                          ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                          : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10'
                      )}
                    />
                    {errors.fullName && (
                      <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Adresă de Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        inputMode="email"
                        placeholder="ion.popescu@exemplu.ro"
                        className={cn(
                          'w-full border rounded-xl px-4 py-3 text-sm text-gray-900 outline-none transition-all',
                          errors.email
                            ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                            : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10'
                        )}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Număr de Telefon *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="07xxxxxxxx"
                        className={cn(
                          'w-full border rounded-xl px-4 py-3 text-sm text-gray-900 outline-none transition-all',
                          errors.phone
                            ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                            : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10'
                        )}
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Județ *
                      </label>
                      <select
                        name="county"
                        value={formData.county}
                        onChange={handleChange}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 outline-none bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
                      >
                        {JUDETE.map((j) => (
                          <option key={j} value={j}>
                            {j}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Oraș / Localitate *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        autoComplete="address-level2"
                        placeholder="ex: Sector 1, Cluj-Napoca..."
                        className={cn(
                          'w-full border rounded-xl px-4 py-3 text-sm text-gray-900 outline-none transition-all',
                          errors.city
                            ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                            : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10'
                        )}
                      />
                      {errors.city && (
                        <p className="text-red-500 text-xs mt-1">{errors.city}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Adresă completă *
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      autoComplete="street-address"
                      placeholder="Stradă, număr, bloc, scară, apartament..."
                      className={cn(
                        'w-full border rounded-xl px-4 py-3 text-sm text-gray-900 outline-none transition-all',
                        errors.address
                          ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                          : 'border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10'
                      )}
                    />
                    {errors.address && (
                      <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Observații pentru curier (opțional)
                    </label>
                    <textarea
                      name="notes"
                      rows={2}
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="ex: Cod interfon 12, sunați înainte de livrare..."
                      className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Modalitate de Plată */}
              <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-gray-100">
                <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Modalitate de plată
                  </h2>
                </div>

                <div className="space-y-3">
                  <div className="p-4 sm:p-5 rounded-2xl border-2 border-emerald-600 bg-emerald-50/40 shadow-xs flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Banknote size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm sm:text-base font-extrabold text-gray-900">
                          Ramburs la livrare (Plată curier)
                        </p>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                          Activ &amp; Sigur
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                        Plătești în numerar sau cu cardul direct la curier la recepția coletului. Fără plăți anticipate, fără niciun risc.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-500">
                    <CreditCard size={16} className="text-gray-400 shrink-0" />
                    <span>Plata online cu cardul este temporar indisponibilă (procesator de plăți în curs de integrare).</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Right Column: Order Review & Price Breakdown (5 cols) ── */}
            <div className="lg:col-span-5 sticky top-24 space-y-6">
              <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-xs border border-gray-100">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 text-base">
                    Rezumatul comenzii
                  </h3>
                  <span className="text-xs font-semibold text-gray-500">
                    {items.reduce((sum, i) => sum + i.quantity, 0)} articole
                  </span>
                </div>

                {/* Items preview */}
                <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 mb-5 pr-1">
                  {items.map((item) => (
                    <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex gap-3">
                      <div className="relative w-14 h-14 rounded-md overflow-hidden bg-white flex-shrink-0 border border-gray-100 p-1 flex items-center justify-center">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="56px"
                          className="object-contain object-center"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-semibold text-gray-900 leading-snug line-clamp-1">
                            {item.title}
                          </p>
                          <div className="flex items-center gap-1 text-[10px] text-gray-500 mt-0.5">
                            <span>Vândut de {item.vendorName}</span>
                            {item.size && <span>• Mărime: {item.size}</span>}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs mt-1">
                          <span className="text-gray-500">Cantitate: {item.quantity}</span>
                          <span className="font-bold text-gray-900">
                            {(item.price * item.quantity).toFixed(2)} LEI
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Voucher / Promo Code Box */}
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Cod promoțional (ex: TOP10)"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyPromo();
                        }
                      }}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 uppercase outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={isCheckingPromo || !promoCodeInput.trim()}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {isCheckingPromo ? 'Verific...' : 'Aplică'}
                    </button>
                  </div>
                  {promoError && (
                    <p className="text-red-500 text-[11px] font-medium mt-1.5">{promoError}</p>
                  )}
                  {appliedPromo && (
                    <div className="mt-2 p-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span>✓ {appliedPromo.code}</span>
                        <span className="font-medium text-emerald-700">
                          ({appliedPromo.freeShipping ? 'Livrare gratuită' : `-${appliedPromo.discountAmount.toFixed(2)} LEI`})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        className="text-emerald-700 hover:text-red-600 text-[11px] font-bold hover:underline cursor-pointer"
                      >
                        Șterge
                      </button>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 pt-4 border-t border-gray-100 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal produse:</span>
                    <span className="font-semibold text-gray-900">{subtotal.toFixed(2)} LEI</span>
                  </div>
                  {currentDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Reducere cupon ({appliedPromo?.code}):</span>
                      <span>-{currentDiscount.toFixed(2)} LEI</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <Truck size={14} className="text-gray-400" />
                      <span>Livrare (curier rapid):</span>
                    </span>
                    <span className="font-semibold text-gray-900">
                      {effectiveDeliveryFee === 0 ? (
                        <span className="text-emerald-600 font-bold uppercase text-xs">Gratuit</span>
                      ) : (
                        `${effectiveDeliveryFee.toFixed(2)} LEI`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400 text-xs pt-1">
                    <span>TVA inclusă (19%):</span>
                    <span>{vatIncluded.toFixed(2)} LEI</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
                    <span className="text-base font-extrabold text-gray-900">Total de plată:</span>
                    <span className="text-2xl font-black text-blue-900">
                      {calculatedGrandTotal.toFixed(2)} <span className="text-sm font-bold">LEI</span>
                    </span>
                  </div>
                </div>

                {/* Minimum Order Warning & Progress */}
                {!isMinimumMet && (
                  <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs space-y-2.5">
                    <div className="flex items-start gap-2.5 text-amber-900 font-semibold leading-relaxed">
                      <AlertTriangle size={17} className="text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        Comandă minimă pe TOPinStock: <strong>{minimumOrderAmount} LEI</strong>. Valoarea produselor este de <strong>{subtotal.toFixed(2)} LEI</strong>. Mai adăugați produse de minim <strong>{minimumDifference.toFixed(2)} LEI</strong> pentru a putea trimite comanda.
                      </span>
                    </div>
                    <div className="w-full bg-amber-200/60 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.round((subtotal / minimumOrderAmount) * 100))}%` }}
                      />
                    </div>
                    <Link
                      href="/produse"
                      className="block text-center text-xs font-bold text-orange-600 hover:text-orange-700 hover:underline pt-1"
                    >
                      ← Înapoi în catalog pentru a adăuga produse
                    </Link>
                  </div>
                )}

                {/* CTA Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting || !isMinimumMet}
                  className={cn(
                    "w-full mt-6 font-bold py-3.5 px-4 rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98",
                    isMinimumMet
                      ? "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white disabled:opacity-70 disabled:cursor-not-allowed"
                      : "bg-gray-200 text-gray-500 cursor-not-allowed shadow-none"
                  )}
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Se procesează comanda...</span>
                    </div>
                  ) : !isMinimumMet ? (
                    <span>Minim de comandă 50 LEI (mai adaugă {minimumDifference.toFixed(2)} LEI)</span>
                  ) : (
                    <>
                      <span>Plasează comanda</span>
                      <span>({calculatedGrandTotal.toFixed(2)} LEI)</span>
                    </>
                  )}
                </button>

                {/* Badges */}
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-600" />
                    <span>Livrare rapidă în 2-3 zile lucrătoare</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={14} className="text-emerald-600" />
                    <span>Garanție de retur în 30 de zile</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── STICKY MOBILE CHECKOUT BAR (md:hidden) ── */}
          <div
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_25px_rgba(0,0,0,0.1)]"
            style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Total Comandă</span>
              <span className="text-lg font-black text-slate-900 leading-tight">
                {calculatedGrandTotal.toFixed(2)} <span className="text-xs font-bold">LEI</span>
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isMinimumMet}
              className={cn(
                "flex-1 h-11 px-4 rounded-xl font-bold text-xs uppercase tracking-wide shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all",
                isMinimumMet
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-[0_3px_12px_rgba(249,115,22,0.35)]"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed shadow-none"
              )}
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : !isMinimumMet ? (
                <span>Minim 50 LEI</span>
              ) : (
                <span>Plasează Comanda</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
