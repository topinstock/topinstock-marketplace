const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const vicData = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));
  console.log(`Loaded ${vicData.length} scraped Victronic items`);

  // Build lookup maps by URL, by title, and by pid / model code
  const grunbergItems = vicData.filter(d => (d.brand || '').toLowerCase().includes('grunberg'));
  console.log(`Total Grunberg items in victronic scraped: ${grunbergItems.length}`);

  // Also check if any other items have Grunberg in title
  const allGrunbergInVic = vicData.filter(d => {
    const s = ((d.brand || '') + ' ' + (d.title || '') + ' ' + (d.url || '')).toLowerCase();
    return s.includes('grunberg') || s.includes('grünberg');
  });
  console.log(`Total Grunberg items (brand OR title OR url): ${allGrunbergInVic.length}`);

  // Fetch all products in DB
  const allDbProducts = await prisma.product.findMany({
    select: {
      id: true,
      sku: true,
      title: true,
      slug: true,
      attributes: true,
      categoryId: true,
      category: { select: { name: true, slug: true } }
    }
  });
  console.log(`Total DB products: ${allDbProducts.length}`);

  // Cross-reference:
  // 1. Direct SKU match:
  // Products imported from Victronic often have SKU = TIS-VIC-{pid} or TIS-{hash}
  // Let's check how many DB products match by title, SKU, or model code (GR..., IGR..., etc.)
  const grunbergCodes = new Set();
  grunbergItems.forEach(item => {
    const m = (item.title || '').match(/\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+)\b/i);
    if (m) {
      grunbergCodes.add(m[1].replace(/[-\s]/g, '').toUpperCase());
    }
  });
  console.log(`Extracted ${grunbergCodes.size} unique Grunberg model codes from scraped data`);

  let dbMatchedByTitle = 0;
  let dbMatchedByCode = 0;
  let dbAlreadyHasGrunberg = 0;
  const dbGrunbergList = [];

  for (const p of allDbProducts) {
    const tLower = p.title.toLowerCase();
    const attrLower = (p.attributes || '').toLowerCase();
    const hasWord = tLower.includes('grunberg') || tLower.includes('grünberg') || attrLower.includes('grunberg') || attrLower.includes('grünberg');

    if (hasWord) {
      dbAlreadyHasGrunberg++;
    }

    // Check model code in title or sku
    const codeMatch = p.title.match(/\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+)\b/i) || (p.sku || '').match(/\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+)\b/i);
    let matchedCode = null;
    if (codeMatch) {
      const clean = codeMatch[1].replace(/[-\s]/g, '').toUpperCase();
      if (grunbergCodes.has(clean)) {
        matchedCode = clean;
        dbMatchedByCode++;
      }
    }

    // Check if title matches any victronic grunberg title
    const isFromVic = p.sku?.startsWith('TIS-VIC') || p.sku?.startsWith('TIS-1');

    if (hasWord || matchedCode) {
      dbGrunbergList.push({
        id: p.id,
        sku: p.sku,
        title: p.title,
        matchedCode,
        category: p.category?.slug,
        hasWord
      });
    }
  }

  console.log(`DB products already having 'grunberg' in text: ${dbAlreadyHasGrunberg}`);
  console.log(`Total DB products identified as Grunberg: ${dbGrunbergList.length}`);

  // Filter specifically for cookware / oale
  const grunbergCookware = dbGrunbergList.filter(p => {
    const s = (p.category + ' ' + p.title).toLowerCase();
    return s.includes('oal') || s.includes('cratit') || s.includes('tigaie') || s.includes('tigai') || s.includes('ceaun') || s.includes('kukta') || s.includes('vas') || s.includes('inox') || s.includes('oale');
  });

  console.log(`Grunberg Cookware (oale / cratite / tigai / etc.) in DB: ${grunbergCookware.length}`);
  console.log('\nSample 25 Grunberg cookware in DB:');
  grunbergCookware.slice(0, 25).forEach(p => {
    console.log(`- [${p.id}] [${p.sku}] (${p.category}) ${p.title} | hasWord=${p.hasWord} | code=${p.matchedCode}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());

