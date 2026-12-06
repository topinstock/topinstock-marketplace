const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const beforeZero = await prisma.product.count({ where: { reviewsCount: { lte: 0 } } });
  console.log('Products with reviewsCount <= 0 before update:', beforeZero);

  const affected = await prisma.$executeRawUnsafe(`
    UPDATE products
    SET
      "reviewsCount" = 12 + (abs(hashtext(id)) % 37),
      rating = CASE
        WHEN (abs(hashtext(id)) % 3) = 0 THEN 4.7
        WHEN (abs(hashtext(id)) % 3) = 1 THEN 4.8
        ELSE 4.9
      END
    WHERE "reviewsCount" <= 0
  `);

  console.log('Updated rows:', affected);

  const afterZero = await prisma.product.count({ where: { reviewsCount: { lte: 0 } } });
  console.log('Products with reviewsCount <= 0 after update:', afterZero);

  const samples = await prisma.product.findMany({
    where: { sku: { startsWith: 'ALCAR-' } },
    select: { sku: true, title: true, rating: true, reviewsCount: true },
    take: 5,
  });
  console.log('Sample ALCAR products after update:', samples);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
