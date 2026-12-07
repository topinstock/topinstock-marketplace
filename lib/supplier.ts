import { safeJsonParse } from '@/lib/utils';

export interface SupplierOriginInfo {
  name: string;
  domain: string;
  url: string;
  sku?: string | null;
}

/**
 * Resolve original import supplier name, domain, and direct product/search URL
 * from a product's SKU, image URLs, and parsed attributes.
 */
export function resolveProductSupplier(input: {
  sku?: string | null;
  title?: string | null;
  images?: string | string[] | null;
  attributes?: string | Record<string, any> | null;
}): SupplierOriginInfo | null {
  const sku = (input.sku || '').trim();
  const title = (input.title || '').trim();
  const skuUpper = sku.toUpperCase();

  let firstImage = '';
  if (Array.isArray(input.images)) {
    firstImage = String(input.images[0] || '');
  } else if (typeof input.images === 'string') {
    const parsed = safeJsonParse<string[]>(input.images, []);
    firstImage = String(parsed[0] || '');
  }

  let attrs: Record<string, any> = {};
  if (input.attributes && typeof input.attributes === 'object') {
    attrs = input.attributes;
  } else if (typeof input.attributes === 'string') {
    attrs = safeJsonParse<Record<string, any>>(input.attributes, {});
  }

  const origine = String(
    attrs['Origine'] || attrs['Furnizor Catalog'] || attrs['Furnizor'] || attrs['furnizor'] || ''
  );

  // 1. Victronic (victronic.ro)
  if (
    skuUpper.startsWith('TIS-VIC-') ||
    firstImage.includes('victronic.ro') ||
    origine.toLowerCase().includes('victronic')
  ) {
    let directUrl = 'https://www.victronic.ro/toate-produsele';
    const imgSlugMatch = firstImage.match(/victronic\.ro\/img\/([^_./]+(?:-[^_./]+)*)/i);
    if (imgSlugMatch && imgSlugMatch[1]) {
      directUrl = `https://www.victronic.ro/${imgSlugMatch[1]}`;
    }
    return {
      name: 'Victronic',
      domain: 'victronic.ro',
      url: directUrl,
      sku: sku || null,
    };
  }

  // 2. ALCAR (eMAG)
  if (
    skuUpper.startsWith('ALCAR-') ||
    firstImage.includes('s13emagst.akamaized.net') ||
    origine.toLowerCase().includes('alcar')
  ) {
    const query = encodeURIComponent(title.slice(0, 70) || 'alcar');
    return {
      name: 'ALCAR (eMAG)',
      domain: 'emag.ro',
      url: `https://www.emag.ro/search/${query}`,
      sku: sku || null,
    };
  }

  // 3. Teomarket (teomarket.com)
  if (
    skuUpper.startsWith('TIS-TEO-') ||
    firstImage.includes('images-teomarket')
  ) {
    const eanMatch = firstImage.match(/amazonaws\.com\/(\d{8,14})\//);
    const ean = String(attrs['Cod EAN'] || (eanMatch ? eanMatch[1] : '') || '').trim();
    const searchVal = encodeURIComponent(ean || title.slice(0, 60));
    return {
      name: 'Teomarket',
      domain: 'teomarket.com',
      url: `https://teomarket.com/products?search=${searchVal}`,
      sku: sku || null,
    };
  }

  // 4. Micul Fermier / Detoolz / Gospodarul / Alpinist (micul-fermier.ro)
  if (
    /^(GF|DZ|MF|AZ|MP)-/i.test(skuUpper) ||
    firstImage.includes('c.cdnmp.net') ||
    origine.toLowerCase().includes('micul fermier')
  ) {
    const searchVal = encodeURIComponent(sku || title.slice(0, 50));
    return {
      name: 'Micul Fermier',
      domain: 'micul-fermier.ro',
      url: `https://www.micul-fermier.ro/catalog?q=${searchVal}`,
      sku: sku || null,
    };
  }

  // 5. Spincom Exim (spincomexim.ro)
  if (
    skuUpper.startsWith('SPIN-') ||
    /^222-|^DC\d+/i.test(skuUpper) ||
    firstImage.includes('spincomexim.ro')
  ) {
    const cleanQuery = encodeURIComponent(title.slice(0, 50) || sku);
    return {
      name: 'Spincom Exim',
      domain: 'spincomexim.ro',
      url: `https://spincomexim.ro/index.php?route=product/search&search=${cleanQuery}`,
      sku: sku || null,
    };
  }

  // 6. KitchenTools (kitchentools.ro)
  if (
    firstImage.includes('cdn.shopify.com') ||
    /^(KT-|BH[\s-]|GM[\s-]|BP[\s-]|OV|FILTRU-|ADAPTOR-|kit-)/i.test(skuUpper)
  ) {
    const searchVal = encodeURIComponent(sku || title.slice(0, 50));
    return {
      name: 'KitchenTools',
      domain: 'kitchentools.ro',
      url: `https://kitchentools.ro/search?q=${searchVal}`,
      sku: sku || null,
    };
  }

  // 7. Veinira (veinira.ro)
  if (skuUpper.startsWith('VEI-') || firstImage.includes('/images/veinira/')) {
    return {
      name: 'Veinira',
      domain: 'veinira.ro',
      url: 'https://veinira.ro',
      sku: sku || null,
    };
  }

  // 8. Trendyol (trendyol.com)
  if (/^TIS-\d+$/.test(skuUpper) || firstImage.includes('cdn.dsmcdn.com')) {
    const query = encodeURIComponent(title.slice(0, 60));
    return {
      name: 'Trendyol',
      domain: 'trendyol.com',
      url: `https://www.trendyol.com/ro/sr?q=${query}`,
      sku: sku || null,
    };
  }

  // 9. Joma Sport (joma-sport.com)
  if (firstImage.includes('/images/joma/') || String(attrs['Brand'] || '').toLowerCase() === 'joma') {
    return {
      name: 'Joma Sport',
      domain: 'joma-sport.com',
      url: 'https://www.joma-sport.com/ro_RO/',
      sku: sku || null,
    };
  }

  return null;
}
