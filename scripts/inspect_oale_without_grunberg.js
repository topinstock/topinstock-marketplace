const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const oale = await prisma.product.findMany({
    where: {
      category: { slug: 'oale' },
      NOT: [
        { title: { contains: 'grunberg', mode: 'insensitive' } },
        { title: { contains: 'grünberg', mode: 'insensitive' } },
      ]
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      images: true,
      description: true
    }
  });

  console.log(`Products in category 'oale' WITHOUT Grunberg in title: ${oale.length}`);

  // Let's inspect where they came from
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

