'use client';

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CopyAwbButtonProps {
  textToCopy: string;
  label?: string;
  className?: string;
  showIconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'outline';
}

export default function CopyAwbButton({
  textToCopy,
  label = 'Copiază Adresă AWB',
  className,
  showIconOnly = false,
  size = 'md',
  variant = 'primary',
}: CopyAwbButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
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
      console.error('Failed to copy address:', err);
    }
  }

  // Size styling
  const sizeClasses = {
    sm: showIconOnly ? 'p-1.5 rounded-lg text-xs' : 'px-2.5 py-1 rounded-lg text-[11px]',
    md: showIconOnly ? 'p-2 rounded-xl text-sm' : 'px-4 py-2 rounded-xl text-xs sm:text-sm',
    lg: showIconOnly ? 'p-3.5 rounded-2xl text-base' : 'px-6 py-3.5 rounded-2xl text-sm sm:text-base',
  }[size];

  // Variant styling
  const getVariantClasses = () => {
    if (copied) {
      return 'bg-emerald-600 text-white shadow-md scale-102';
    }
    switch (variant) {
      case 'primary':
        return 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md active:scale-98 border border-blue-700';
      case 'outline':
        return 'bg-white hover:bg-blue-50 text-blue-900 border-2 border-blue-200 active:scale-98';
      case 'secondary':
      default:
        return 'bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200/80 active:scale-98';
    }
  };

  const iconSize = size === 'lg' ? 18 : size === 'md' ? 15 : 13;

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Adresă copiată!' : 'Copiază detaliile adresei pentru curier'}
      className={cn(
        'inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer font-extrabold select-none',
        sizeClasses,
        getVariantClasses(),
        className
      )}
    >
      {copied ? (
        <>
          <Check size={iconSize} className="animate-in zoom-in text-white" />
          {!showIconOnly && <span>Adresă Copiată!</span>}
        </>
      ) : (
        <>
          <Copy size={iconSize} />
          {!showIconOnly && <span>{label}</span>}
        </>
      )}
    </button>
  );
}
