const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const skus = [
    'TIS-1401783261',
    'TIS-1491224246',
    'TIS-1508116557',
    'TIS-1686371741',
    'TIS-1622664001',
    'TIS-1447971454',
    'TIS-1508929229',
    'TIS-1686356018',
    'TIS-1595838031',
    'TIS-1626936818',
    'TIS-1686369194',
    'TIS-1384593687'
  ];

  const products = await prisma.product.findMany({
    where: { sku: { in: skus } },
    select: { id: true, sku: true, title: true, images: true, description: true, attributes: true }
  });

  for (const p of products) {
    console.log(`\n========================================`);
    console.log(`SKU: ${p.sku} | Title: ${p.title}`);
    console.log(`Attributes: ${p.attributes}`);
    console.log(`Images: ${p.images}`);
    console.log(`Desc preview: ${(p.description || '').slice(0, 200)}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());

