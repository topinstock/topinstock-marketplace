const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: 'biciclet', mode: 'insensitive' } },
        { title: { contains: 'splendor', mode: 'insensitive' } },
        { attributes: { contains: 'splendor', mode: 'insensitive' } },
        { category: { slug: { contains: 'biciclet' } } }
      ]
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { slug: true, name: true } }
    }
  });

  console.log(`Found ${products.length} bicycle or Splendor products in DB:`);
  products.forEach((p, idx) => {
    console.log(`${idx + 1}. [${p.sku}] (${p.category?.slug}): "${p.title}" | attr: ${p.attributes}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());

