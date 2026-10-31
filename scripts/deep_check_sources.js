const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  // 1. Check all vendors
  const vendors = await prisma.vendor.findMany({
    include: { _count: { select: { products: true } } }
  });
  console.log('Vendors and product counts:');
  vendors.forEach(v => console.log(`- Vendor: ${v.storeName} (${v.slug}): ${v._count.products} products`));

  // 2. Check SKU prefixes
  const products = await prisma.product.findMany({
    select: { sku: true, category: { select: { slug: true } }, title: true }
  });

  const skuPrefixes = {};
  products.forEach(p => {
    const s = p.sku || 'NO_SKU';
    const prefix = s.split('-').slice(0, 2).join('-');
    skuPrefixes[prefix] = (skuPrefixes[prefix] || 0) + 1;
  });
  console.log('\nSKU Prefixes distribution:', skuPrefixes);

  // 3. Specifically in cookware categories:
  const cookware = await prisma.product.findMany({
    where: {
      category: { slug: { in: ['oale', 'seturi-oale-si-tigai', 'tigai', 'cratite-si-oale-sub-presiune'] } }
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { slug: true } }
    }
  });

  console.log(`\nTotal cookware products: ${cookware.length}`);
  const cookwarePrefixes = {};
  cookware.forEach(p => {
    const s = p.sku || 'NO_SKU';
    const prefix = s.split('-').slice(0, 2).join('-');
    cookwarePrefixes[prefix] = (cookwarePrefixes[prefix] || 0) + 1;
  });
  console.log('Cookware SKU Prefixes:', cookwarePrefixes);

  // 4. Check how many cookware products are from Grunberg (either already have it, or match Victronic raw)
  const vicData = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));
  const vicGrunbergTitles = new Set();
  const vicGrunbergUrls = new Set();
  vicData.forEach(d => {
    if ((d.brand || '').toLowerCase().includes('grunberg') || (d.title || '').toLowerCase().includes('grunberg')) {
      if (d.title) vicGrunbergTitles.add(d.title.toLowerCase().trim());
      if (d.url) vicGrunbergUrls.add(d.url.toLowerCase().trim());
    }
  });

  console.log(`Victronic Grunberg titles in scraped file: ${vicGrunbergTitles.size}`);

  // Let's check how many cookware products have a model code matching Grunberg (GR..., IGR..., etc.)
  const grCodeRegex = /\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+)\b/i;
  let matchesGrCode = 0;
  cookware.forEach(p => {
    if (grCodeRegex.test(p.title) || (p.title.toLowerCase().includes('grunberg') || p.title.toLowerCase().includes('grünberg'))) {
      matchesGrCode++;
    }
  });
  console.log(`Cookware matching GR code or name 'grunberg': ${matchesGrCode}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());

