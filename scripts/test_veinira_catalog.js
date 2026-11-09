const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testQueries() {
  console.log('--- TEST 1: Prisma findMany by search "veinira" ---');
  const searchWhere = {
    isPublished: true,
    OR: [
      { title: { contains: 'veinira', mode: 'insensitive' } },
      { sku: { contains: 'veinira', mode: 'insensitive' } },
      { attributes: { contains: 'veinira', mode: 'insensitive' } },
      { category: { name: { contains: 'veinira', mode: 'insensitive' } } },
      { category: { slug: { contains: 'veinira', mode: 'insensitive' } } }
    ]
  };

  const dbMatches = await prisma.product.findMany({
    where: searchWhere,
    select: { title: true, price: true, originalPrice: true, sku: true, category: { select: { name: true, slug: true } } }
  });
  console.log(`DB Search results for "veinira": ${dbMatches.length} products found:`);
  dbMatches.forEach(p => console.log(`  * ${p.title} - ${p.price} Lei (Vechi: ${p.originalPrice} Lei) [${p.category?.name}]`));

  console.log('\n--- TEST 2: Products in category "vopsele-de-par" ---');
  const catProducts = await prisma.product.findMany({
    where: {
      isPublished: true,
      category: { slug: 'vopsele-de-par' }
    },
    select: { title: true, price: true, sku: true }
  });
  console.log(`Total in category vopsele-de-par: ${catProducts.length}`);
  catProducts.forEach(p => console.log(`  * ${p.title} - ${p.price} Lei (${p.sku})`));
}

testQueries().catch(console.error).finally(() => prisma.$disconnect());
