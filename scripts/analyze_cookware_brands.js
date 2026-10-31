const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  // Let's inspect all cookware products in DB (oale, seturi-oale-si-tigai, cratite, tigai)
  const cookware = await prisma.product.findMany({
    where: {
      OR: [
        { category: { slug: { in: ['oale', 'seturi-oale-si-tigai', 'tigai', 'cratite-si-oale-sub-presiune'] } } },
        { title: { contains: 'oal', mode: 'insensitive' } },
        { title: { contains: 'cratit', mode: 'insensitive' } },
        { title: { contains: 'ceaun', mode: 'insensitive' } },
        { title: { contains: 'kukta', mode: 'insensitive' } }
      ]
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { name: true, slug: true } }
    }
  });

  console.log(`Total cookware related products in DB: ${cookware.length}`);

  // Let's check which have 'grunberg' or 'grünberg' in title or attributes
  let withGrunberg = 0;
  let withoutGrunberg = [];

  for (const p of cookware) {
    const t = (p.title + ' ' + (p.attributes || '')).toLowerCase();
    if (t.includes('grunberg') || t.includes('grünberg')) {
      withGrunberg++;
    } else {
      withoutGrunberg.push(p);
    }
  }

  console.log(`Cookware ALREADY having Grunberg in title/attributes: ${withGrunberg}`);
  console.log(`Cookware WITHOUT Grunberg in title/attributes: ${withoutGrunberg.length}`);

  console.log('\nInspecting first 30 cookware without Grunberg:');
  withoutGrunberg.slice(0, 30).forEach(p => {
    let brand = 'unknown';
    try {
      const attr = JSON.parse(p.attributes || '{}');
      brand = attr.brand || attr.Brand || attr.marca || 'none';
    } catch (e) {}
    console.log(`[${p.id}] SKU: ${p.sku} | BrandAttr: ${brand} | Cat: ${p.category?.slug} | Title: ${p.title}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());

