const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('Testing case-sensitive vs insensitive search for "joma":');

  // Case-sensitive (current)
  const caseSensitive = await prisma.product.count({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: 'joma' } },
        { sku: { contains: 'joma' } },
        { attributes: { contains: 'joma' } }
      ]
    }
  });
  console.log(`Case-sensitive "joma" found: ${caseSensitive} products`);

  // Case-insensitive (fixed)
  const caseInsensitive = await prisma.product.count({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: 'joma', mode: 'insensitive' } },
        { sku: { contains: 'joma', mode: 'insensitive' } },
        { attributes: { contains: 'joma', mode: 'insensitive' } },
        { category: { slug: { contains: 'joma', mode: 'insensitive' } } }
      ]
    }
  });
  console.log(`Case-insensitive "joma" found: ${caseInsensitive} products!`);
}

run().catch(console.error).finally(() => prisma.$disconnect());

