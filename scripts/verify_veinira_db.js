const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const products = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: 'Veinira', mode: 'insensitive' } },
        { sku: { startsWith: 'VEI-' } }
      ]
    },
    orderBy: { price: 'asc' }
  });

  console.log(`Total Veinira products in database: ${products.length}`);
  for (const p of products) {
    console.log(`- ${p.title} | Preț: ${p.price} Lei (Vechi: ${p.originalPrice}) | SKU: ${p.sku} | ID: ${p.id} | Img: ${p.images ? JSON.parse(p.images)[0] : ''}`);
  }
}

check().finally(() => prisma.$disconnect());

