const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const prods = await prisma.product.findMany({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: 'craciun', mode: 'insensitive' } },
        { title: { contains: 'brad', mode: 'insensitive' } },
        { title: { contains: 'cadou', mode: 'insensitive' } },
        { title: { contains: 'cozonac', mode: 'insensitive' } },
        { title: { contains: 'patura', mode: 'insensitive' } },
        { title: { contains: 'cafea', mode: 'insensitive' } }
      ]
    },
    select: { title: true, price: true, sku: true, images: true, category: { select: { name: true } } },
    take: 40
  });

  console.log(`Found ${prods.length} holiday-related products:`);
  for (const p of prods) {
    let img = '';
    try { img = JSON.parse(p.images)[0]; } catch(e) { img = p.images; }
    console.log(`- [${p.sku}] ${p.title} | ${p.price} Lei | Cat: ${p.category?.name} | Img: ${img}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
