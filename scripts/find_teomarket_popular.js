const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const prods = await prisma.product.findMany({
    where: {
      isPublished: true,
      sku: { startsWith: 'TIS-TEO' },
      stock: { gt: 10 }
    },
    select: { title: true, price: true, sku: true, images: true, rating: true, reviewsCount: true },
    orderBy: { reviewsCount: 'desc' },
    take: 20
  });

  console.log('Top Teomarket popular products:');
  for (const p of prods) {
    let img = '';
    try { img = JSON.parse(p.images)[0]; } catch(e) { img = p.images; }
    console.log(`- [${p.sku}] ${p.title} | ${p.price} Lei | Rating: ${p.rating} (${p.reviewsCount}) | Img: ${img}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
