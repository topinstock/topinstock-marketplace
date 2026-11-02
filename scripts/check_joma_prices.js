const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const prods = await prisma.product.findMany({
    where: {
      OR: [
        { category: { slug: 'joma' } },
        { category: { slug: 'treninguri-joma' } }
      ]
    },
    take: 20,
    select: { id: true, title: true, sku: true, price: true, originalPrice: true, category: { select: { slug: true } } }
  });

  console.log(`Sample 20 Joma products in DB:`);
  prods.forEach(p => {
    console.log(`- [${p.sku}] ${p.title.slice(0, 50)}... | Pret: ${p.price} RON | Ref: ${p.originalPrice} RON | Cat: ${p.category.slug}`);
  });

  // Check how many have price > 0 vs price === 0
  const total = await prisma.product.count({
    where: {
      OR: [{ category: { slug: 'joma' } }, { category: { slug: 'treninguri-joma' } }]
    }
  });

  const zeroPrice = await prisma.product.count({
    where: {
      price: 0,
      OR: [{ category: { slug: 'joma' } }, { category: { slug: 'treninguri-joma' } }]
    }
  });

  const defaultPrice = await prisma.product.count({
    where: {
      price: 149.99,
      OR: [{ category: { slug: 'joma' } }, { category: { slug: 'treninguri-joma' } }]
    }
  });

  console.log(`\nPrice stats: Total: ${total}, price === 0: ${zeroPrice}, price === 149.99 (fallback): ${defaultPrice}`);
}

run().catch(console.error).finally(() => prisma.$disconnect());

