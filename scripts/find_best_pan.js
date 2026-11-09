const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function findPans() {
  const pans = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: 'tigaie', mode: 'insensitive' } },
        { title: { contains: 'tigăi', mode: 'insensitive' } },
        { category: { slug: { contains: 'tigai' } } }
      ]
    },
    take: 10,
    orderBy: { rating: 'desc' },
    select: { id: true, title: true, price: true, originalPrice: true, images: true, sku: true }
  });

  console.log(`Found ${pans.length} pans:`);
  for (const p of pans) {
    let imgs = [];
    try { imgs = JSON.parse(p.images); } catch(e) { imgs = [p.images]; }
    console.log(`- ${p.title} | ${p.price} Lei | SKU: ${p.sku} | Img: ${imgs[0]}`);
  }
}

findPans().finally(() => prisma.$disconnect());

