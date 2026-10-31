const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const tisVic = await prisma.product.findMany({
    where: { sku: { startsWith: 'TIS-VIC-' } },
    select: { id: true, sku: true, title: true, attributes: true, category: { select: { slug: true, name: true } } }
  });

  console.log(`Found ${tisVic.length} TIS-VIC products`);

  const brandCounts = {};
  let grunbergCount = 0;
  let oaleGrunbergCount = 0;
  const noGrunbergTitle = [];

  for (const p of tisVic) {
    let brand = 'UNKNOWN';
    try {
      const a = JSON.parse(p.attributes || '{}');
      brand = a.Brand || a.brand || 'UNKNOWN';
    } catch(e) {}

    brandCounts[brand] = (brandCounts[brand] || 0) + 1;

    const tLower = p.title.toLowerCase();
    const isGrunbergBrand = brand.toLowerCase().includes('grunberg');
    const isGrunbergTitle = tLower.includes('grunberg') || tLower.includes('grünberg');

    if (isGrunbergBrand || isGrunbergTitle) {
      grunbergCount++;
      const isOale = p.category?.slug === 'oale' || p.category?.slug === 'seturi-oale-si-tigai' || p.category?.slug === 'tigai' || tLower.includes('oal') || tLower.includes('cratit');
      if (isOale) oaleGrunbergCount++;

      if (!isGrunbergTitle) {
        noGrunbergTitle.push(p);
      }
    }
  }

  console.log('Brands in TIS-VIC:', brandCounts);
  console.log(`Total Grünberg in TIS-VIC: ${grunbergCount}`);
  console.log(`Total Grünberg Cookware (oale/cratite/tigai) in TIS-VIC: ${oaleGrunbergCount}`);
  console.log(`Grunberg products missing brand in title: ${noGrunbergTitle.length}`);
  noGrunbergTitle.forEach(p => console.log(`- [${p.sku}] ${p.title} (brand attr: ${p.attributes})`));
}

main().catch(console.error).finally(() => prisma.$disconnect());

