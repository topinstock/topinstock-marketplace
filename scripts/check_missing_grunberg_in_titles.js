const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const vicData = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));
  
  // Grunberg items from Victronic
  const vicGrunberg = vicData.filter(d => (d.brand || '').toLowerCase().includes('grunberg'));
  console.log(`Victronic items with brand=Grunberg: ${vicGrunberg.length}`);

  // Fetch all products in DB from Victronic (SKU starts with TIS-VIC or TIS-1...)
  const dbProducts = await prisma.product.findMany({
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { slug: true, name: true } }
    }
  });

  // Let's match by:
  // 1) PID if SKU is TIS-VIC-{pid}
  // 2) Title similarity / clean title
  // 3) Model code (GR..., IGR..., etc.)
  const vicByPid = new Map();
  const vicByTitle = new Map();
  const vicByCode = new Map();

  vicGrunberg.forEach(item => {
    if (item.pid) vicByPid.set(item.pid, item);
    if (item.title) vicByTitle.set(item.title.toLowerCase().trim(), item);
    const m = (item.title || '').match(/\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+|UG\d+PS)\b/i);
    if (m) {
      const code = m[1].replace(/[-\s]/g, '').toUpperCase();
      vicByCode.set(code, item);
    }
  });

  const missingGrunbergInTitle = [];

  for (const p of dbProducts) {
    const tLower = p.title.toLowerCase();
    const hasWord = tLower.includes('grunberg') || tLower.includes('grünberg');

    // Is this product from Victronic Grunberg?
    let matchedVic = null;
    if (p.sku && p.sku.startsWith('TIS-VIC-')) {
      const pid = p.sku.replace('TIS-VIC-', '');
      matchedVic = vicByPid.get(pid);
    }
    if (!matchedVic) {
      matchedVic = vicByTitle.get(p.title.toLowerCase().trim());
    }
    if (!matchedVic) {
      const m = p.title.match(/\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+|UG\d+PS)\b/i) || (p.sku || '').match(/\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+|UG\d+PS)\b/i);
      if (m) {
        const code = m[1].replace(/[-\s]/g, '').toUpperCase();
        matchedVic = vicByCode.get(code);
      }
    }

    if (matchedVic && !hasWord) {
      missingGrunbergInTitle.push({
        dbProduct: p,
        vicItem: matchedVic
      });
    }
  }

  console.log(`Found ${missingGrunbergInTitle.length} DB products that ARE Grünberg from Victronic, but DO NOT have 'Grünberg' in title!`);
  missingGrunbergInTitle.forEach(({ dbProduct, vicItem }) => {
    console.log(`- [${dbProduct.id}] [${dbProduct.sku}] (${dbProduct.category?.slug}): "${dbProduct.title}" -> Vic title: "${vicItem.title}"`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());

