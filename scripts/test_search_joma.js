const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('Testing search query for "joma" as executed in lib/products.ts:');

  const searchTerms = ['joma'];
  const buildSearchOr = (term) => [
    { title: { contains: term, mode: 'insensitive' } },
    { sku: { contains: term, mode: 'insensitive' } },
    { attributes: { contains: term, mode: 'insensitive' } },
    { category: { name: { contains: term, mode: 'insensitive' } } },
    { category: { slug: { contains: term, mode: 'insensitive' } } },
  ];

  const where = {
    isPublished: true,
    OR: buildSearchOr('joma')
  };

  const count = await prisma.product.count({ where });
  console.log(`Total products found for search "joma": ${count}`);

  const sample = await prisma.product.findMany({
    where,
    take: 5,
    select: { id: true, title: true, sku: true, price: true, category: { select: { slug: true } } }
  });

  console.log('Sample results:');
  sample.forEach(s => console.log(`  - [${s.sku}] ${s.title} (${s.price} RON, Cat: ${s.category.slug})`));
}

run().catch(console.error).finally(() => prisma.$disconnect());

