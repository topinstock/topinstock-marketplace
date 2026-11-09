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
    }
  });

  for (const p of products) {
    console.log(JSON.stringify({
      id: p.id,
      title: p.title,
      slug: p.slug,
      price: p.price,
      originalPrice: p.originalPrice,
      sku: p.sku,
      categoryId: p.categoryId,
      images: p.images
    }, null, 2));
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());

