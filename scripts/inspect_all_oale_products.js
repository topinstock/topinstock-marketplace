const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const oale = await prisma.product.findMany({
    where: {
      category: { slug: 'oale' }
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      price: true,
      stock: true
    },
    orderBy: { createdAt: 'desc' }
  });

  console.log(`Total products in category 'oale': ${oale.length}`);
  oale.forEach((p, idx) => {
    let brand = 'none';
    try {
      const a = JSON.parse(p.attributes || '{}');
      brand = a.brand || a.Brand || a.marca || 'none';
    } catch(e) {}
    console.log(`${idx + 1}. [${p.id}] SKU: ${p.sku} | Brand: ${brand} | Title: ${p.title}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());

