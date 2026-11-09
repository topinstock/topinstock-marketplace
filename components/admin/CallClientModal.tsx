'use client';

import React, { useState } from 'react';
import { Phone, Copy, Check, X, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CallClientModalProps {
  customerName: string;
  phone: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function CallClientModal({
  customerName,
  phone,
  size = 'lg',
  className,
}: CallClientModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!phone || phone === 'N/A') return null;

  // Clean raw phone for tel link
  const rawPhone = phone.replace(/[^\d+]/g, '');

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(phone);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = phone;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch (err) {
      console.error('Failed to copy phone:', err);
    }
  }

  const triggerSizeClasses = {
    sm: 'px-2.5 py-1 rounded-lg text-xs font-bold gap-1',
    md: 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold gap-1.5',
    lg: 'px-5 py-3.5 rounded-2xl text-sm sm:text-base font-extrabold gap-2 shadow-2xs',
  }[size];

  const iconSize = size === 'lg' ? 17 : size === 'md' ? 14 : 12;

  return (
    <>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          'inline-flex items-center justify-center bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 transition-all active:scale-98 cursor-pointer select-none',
          triggerSizeClasses,
          className
        )}
        title={`Afișează numărul de telefon al clientului ${customerName}`}
      >
        <Phone size={iconSize} className="text-emerald-700" />
        <span>Sună Client</span>
      </button>

      {/* Pop-up Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="fixed inset-0"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 z-10 animate-in zoom-in-95 duration-200 text-center space-y-5">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Icon Header */}
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto shadow-inner">
              <Phone size={26} />
            </div>

            {/* Client Info */}
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                Contact Client
              </span>
              <h3 className="text-lg font-black text-gray-950 truncate px-2">
                {customerName}
              </h3>
            </div>

            {/* Big Phone Number Card */}
            <div className="bg-emerald-50/70 border-2 border-emerald-200 rounded-2xl p-4 shadow-2xs">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                Număr de telefon:
              </span>
              <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-950 tracking-wider select-all">
                {phone}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              {/* Copy Phone Button */}
              <button
                type="button"
                onClick={handleCopy}
                className={cn(
                  'w-full py-3.5 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm select-none',
                  copied
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white active:scale-98'
                )}
              >
                {copied ? (
                  <>
                    <Check size={16} className="animate-in zoom-in" />
                    <span>Număr Copiat în Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>Copiază Numărul de Telefon</span>
                  </>
                )}
              </button>

              {/* Direct Call Link (optional for mobile users) */}
              <a
                href={`tel:${rawPhone}`}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-gray-600 hover:text-emerald-800 hover:bg-emerald-50/50 transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Phone size={13} />
                <span>Inițiază apel direct de pe acest dispozitiv</span>
              </a>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
              >
                Închide
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

