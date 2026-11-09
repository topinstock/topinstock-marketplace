const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: 'Veinira', mode: 'insensitive' } },
        { description: { contains: 'Veinira', mode: 'insensitive' } },
        { slug: { contains: 'veinira', mode: 'insensitive' } }
      ]
    },
    include: {
      category: true,
      vendor: true
    }
  });

  console.log(`Found ${products.length} products related to Veinira:`);
  for (const p of products) {
    console.log(`- ID: ${p.id}, Title: ${p.title}, Price: ${p.price}, OriginalPrice: ${p.originalPrice}, Category: ${p.category?.name} (${p.category?.slug}), Stock: ${p.stock}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());

