const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const prods = await prisma.product.findMany({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: 'jucarie', mode: 'insensitive' } },
        { title: { contains: 'patura', mode: 'insensitive' } },
        { title: { contains: 'casti', mode: 'insensitive' } },
        { title: { contains: 'ceas', mode: 'insensitive' } },
        { title: { contains: 'suport', mode: 'insensitive' } }
      ]
    },
    select: { title: true, price: true, sku: true, images: true },
    take: 15
  });

  for (const p of prods) {
    let img = '';
    try { img = JSON.parse(p.images)[0]; } catch(e) { img = p.images; }
    console.log(`- [${p.sku}] ${p.title} | ${p.price} Lei | Img: ${img}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
