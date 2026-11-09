const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    where: {
      isPublished: true,
      title: { contains: 'tigaie', mode: 'insensitive' }
    },
    select: { id: true, title: true, price: true, sku: true, images: true, slug: true },
    take: 30
  });

  console.log(`Found ${products.length} pans:`);
  for (const p of products) {
    let img = '';
    try {
      const arr = JSON.parse(p.images);
      img = arr[0];
    } catch(e) {
      img = p.images;
    }
    console.log(`- ${p.title} | ${p.price} Lei | SKU: ${p.sku} | Slug: ${p.slug} | Img: ${img}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());

