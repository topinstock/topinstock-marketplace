const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');
const path = require('path');

async function updatePriceTo79() {
  console.log('--- UPDATING VEINIRA PRODUCTS FROM 69 LEI TO 79 LEI ---');

  // 1. Update in Prisma
  const res = await prisma.product.updateMany({
    where: {
      OR: [
        { sku: { startsWith: 'VEI-COL' } },
        { sku: { startsWith: 'VEI-FLA' } },
        {
          AND: [
            { title: { contains: 'Veinira', mode: 'insensitive' } },
            { price: 69 }
          ]
        }
      ]
    },
    data: {
      price: 79,
      discountPercentage: 36
    }
  });

  console.log(`Updated ${res.count} products in Prisma to 79 Lei.`);

  // 2. Update products_catalog_fallback.json
  const fallbackPath = path.join(__dirname, '..', 'lib', 'data', 'products_catalog_fallback.json');
  if (fs.existsSync(fallbackPath)) {
    const raw = fs.readFileSync(fallbackPath, 'utf8');
    const fallbackArr = JSON.parse(raw);
    let countFallback = 0;

    for (const p of fallbackArr) {
      if ((p.title.toLowerCase().includes('veinira') && p.price === 69) ||
          p.sku === 'VEI-COL-10X25-BLK' ||
          p.sku === 'VEI-COL-10X25-DKBRN' ||
          p.sku === 'VEI-COL-10X25-LTBRN' ||
          p.sku === 'VEI-FLA-200-BLK' ||
          p.sku === 'VEI-FLA-200-DKBRN' ||
          p.sku === 'VEI-FLA-200-LTBRN') {
        p.price = 79;
        p.discountPercentage = 36;
        countFallback++;
      }
    }

    fs.writeFileSync(fallbackPath, JSON.stringify(fallbackArr, null, 2), 'utf8');
    console.log(`Updated ${countFallback} products in products_catalog_fallback.json to 79 Lei.`);
  }

  // 3. Verify all Veinira products in Prisma
  const allVeinira = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: 'Veinira', mode: 'insensitive' } },
        { sku: { startsWith: 'VEI-' } }
      ]
    },
    select: { title: true, price: true, originalPrice: true, sku: true }
  });

  console.log('\nCurrent Veinira products:');
  allVeinira.forEach(p => console.log(` * ${p.title} -> ${p.price} Lei (Vechi: ${p.originalPrice} Lei) [${p.sku}]`));
}

updatePriceTo79().catch(console.error).finally(() => prisma.$disconnect());

