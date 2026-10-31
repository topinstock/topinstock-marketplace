const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const vicScraped = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));

  // Get all products in DB
  const allDb = await prisma.product.findMany({
    select: {
      id: true,
      sku: true,
      title: true,
      slug: true,
      attributes: true,
      categoryId: true,
      category: { select: { slug: true, name: true } },
      vendorId: true,
      vendor: { select: { storeName: true } }
    }
  });

  console.log(`Total products in DB: ${allDb.length}`);

  // Let's see how many products have Grunberg/Grünberg anywhere
  const dbGrunberg = allDb.filter(p => {
    const t = (p.title || '').toLowerCase();
    const a = (p.attributes || '').toLowerCase();
    return t.includes('grunberg') || t.includes('grünberg') || a.includes('grunberg') || a.includes('grünberg');
  });

  console.log(`DB products with Grunberg in title/attributes: ${dbGrunberg.length}`);

  // Let's check how many have Grunberg in title
  const withInTitle = dbGrunberg.filter(p => {
    const t = (p.title || '').toLowerCase();
    return t.includes('grunberg') || t.includes('grünberg');
  });
  console.log(`Of which, having Grunberg in TITLE: ${withInTitle.length}`);

  const missingInTitle = dbGrunberg.filter(p => {
    const t = (p.title || '').toLowerCase();
    return !t.includes('grunberg') && !t.includes('grünberg');
  });
  console.log(`Of which, MISSING Grunberg in TITLE (only in attributes): ${missingInTitle.length}`);

  if (missingInTitle.length > 0) {
    console.log('\nProducts with Grunberg in attributes but NOT in title:');
    missingInTitle.forEach(p => console.log(`- [${p.id}] [${p.sku}] ${p.title} (attr: ${p.attributes})`));
  }

  // Build a lookup map of vicScraped items where brand == 'Grunberg'
  const vicGrunberg = vicScraped.filter(v => (v.brand || '').toLowerCase().includes('grunberg'));
  console.log(`\nScraped Grunberg items: ${vicGrunberg.length}`);

  let matchedVicGrunberg = 0;
  const missedInDb = [];

  for (const v of vicGrunberg) {
    const sku = `TIS-VIC-${v.pid}`;
    const p = allDb.find(d => d.sku === sku);
    if (p) {
      matchedVicGrunberg++;
      const hasGInTitle = (p.title || '').toLowerCase().includes('grunberg') || (p.title || '').toLowerCase().includes('grünberg');
      const hasGInAttr = (p.attributes || '').toLowerCase().includes('grunberg') || (p.attributes || '').toLowerCase().includes('grünberg');
      if (!hasGInTitle || !hasGInAttr) {
        missedInDb.push({
          dbProduct: p,
          vicItem: v,
          hasGInTitle,
          hasGInAttr
        });
      }
    }
  }

  console.log(`Matched scraped Grunberg in DB by TIS-VIC-{pid}: ${matchedVicGrunberg}`);
  console.log(`Of matched, needing update: ${missedInDb.length}`);
  missedInDb.forEach(m => {
    console.log(`- [${m.dbProduct.id}] [${m.dbProduct.sku}] inTitle=${m.hasGInTitle} inAttr=${m.hasGInAttr}: "${m.dbProduct.title}"`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
