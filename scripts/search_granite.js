const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: 'granit', mode: 'insensitive' } },
        { title: { contains: 'marmorat', mode: 'insensitive' } },
        { title: { contains: 'fagure', mode: 'insensitive' } }
      ]
    },
    select: { title: true, price: true, sku: true, images: true }
  });
  for (const p of products) {
    let img = '';
    try { img = JSON.parse(p.images)[0]; } catch(e){ img = p.images; }
    console.log(`${p.title} | ${p.price} Lei | SKU: ${p.sku} | ${img}`);
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());

