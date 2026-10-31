const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  console.log('Querying database for Grünberg / Grunberg products and cookware...');

  // 1. Search products by brand or title containing grunberg / grünberg
  const grunbergProducts = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: 'grunberg', mode: 'insensitive' } },
        { title: { contains: 'grünberg', mode: 'insensitive' } },
        { description: { contains: 'grunberg', mode: 'insensitive' } },
        { description: { contains: 'grünberg', mode: 'insensitive' } },
        { attributes: { contains: 'grunberg', mode: 'insensitive' } },
        { attributes: { contains: 'grünberg', mode: 'insensitive' } },
      ]
    },
    select: {
      id: true,
      sku: true,
      title: true,
      price: true,
      stock: true,
      attributes: true,
      category: { select: { name: true, slug: true } }
    }
  });

  console.log(`Found ${grunbergProducts.length} products already mentioning Grunberg/Grünberg in DB:`);
  grunbergProducts.slice(0, 15).forEach(p => {
    console.log(`[${p.id}] SKU: ${p.sku} | Cat: ${p.category?.slug} | Title: ${p.title}`);
  });

  // 2. Check all products in category 'oale' and cookware categories
  const cookwareProducts = await prisma.product.findMany({
    where: {
      category: {
        slug: { in: ['oale', 'seturi-oale-si-tigai', 'tigai', 'cratite-si-oale-sub-presiune'] }
      }
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { name: true, slug: true } }
    }
  });

  console.log(`\nTotal products in cookware categories: ${cookwareProducts.length}`);
  console.log('Sample 20 cookware titles:');
  cookwareProducts.slice(0, 20).forEach(p => {
    console.log(`[${p.id}] SKU: ${p.sku} | Title: ${p.title}`);
  });

  // 3. Check JSON import files for Grünberg
  const rawTeoPath = 'scripts/teomarket_all_products_raw.json';
  if (fs.existsSync(rawTeoPath)) {
    console.log('\nChecking teomarket_all_products_raw.json...');
    const rawTeo = JSON.parse(fs.readFileSync(rawTeoPath, 'utf8'));
    const teoGrunberg = rawTeo.filter(item => {
      const str = JSON.stringify(item).toLowerCase();
      return str.includes('grunberg') || str.includes('grünberg');
    });
    console.log(`Found ${teoGrunberg.length} items in Teomarket raw containing 'grunberg'`);
    teoGrunberg.slice(0, 10).forEach(item => {
      console.log(`- Teo SKU: ${item.sku || item.code} | Name: ${item.name || item.title}`);
    });
  }

  const rawVicPath = 'scripts/victronic_all_products_raw.json';
  if (fs.existsSync(rawVicPath)) {
    console.log('\nChecking victronic_all_products_raw.json...');
    const rawVic = JSON.parse(fs.readFileSync(rawVicPath, 'utf8'));
    const vicGrunberg = rawVic.filter(item => {
      const str = JSON.stringify(item).toLowerCase();
      return str.includes('grunberg') || str.includes('grünberg');
    });
    console.log(`Found ${vicGrunberg.length} items in Victronic raw containing 'grunberg'`);
    vicGrunberg.slice(0, 10).forEach(item => {
      console.log(`- Vic SKU: ${item.sku || item.code} | Name: ${item.name || item.title}`);
    });
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

