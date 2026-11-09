const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function findGranitePans() {
  const pans = await prisma.product.findMany({
    where: {
      AND: [
        { title: { contains: 'tigaie', mode: 'insensitive' } },
        {
          OR: [
            { title: { contains: 'granit', mode: 'insensitive' } },
            { title: { contains: 'grunberg', mode: 'insensitive' } },
            { title: { contains: 'berlinger', mode: 'insensitive' } },
            { description: { contains: 'granit', mode: 'insensitive' } }
          ]
        }
      ]
    },
    take: 10,
    select: { id: true, title: true, price: true, originalPrice: true, images: true, sku: true, description: true }
  });

  console.log(`Found ${pans.length} granite/grunberg pans:`);
  for (const p of pans) {
    let imgs = [];
    try { imgs = JSON.parse(p.images); } catch(e) { imgs = [p.images]; }
    console.log(`- ${p.title} | ${p.price} Lei | SKU: ${p.sku} | Img: ${imgs[0]}`);
  }
}

findGranitePans().finally(() => prisma.$disconnect());

