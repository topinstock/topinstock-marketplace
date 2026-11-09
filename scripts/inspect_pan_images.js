const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const p1 = await prisma.product.findFirst({
    where: { sku: 'TIS-1447961257' }
  });
  console.log('TIS-1447961257:', p1.title, p1.images);

  const p2 = await prisma.product.findFirst({
    where: { sku: 'TIS-VIC-200258' }
  });
  console.log('TIS-VIC-200258:', p2 ? p2.title : null, p2 ? p2.images : null);

  const p3 = await prisma.product.findFirst({
    where: { sku: 'TIS-VIC-200457' }
  });
  console.log('TIS-VIC-200457:', p3 ? p3.title : null, p3 ? p3.images : null);

  const p4 = await prisma.product.findFirst({
    where: { sku: 'TIS-VIC-200447' }
  });
  console.log('TIS-VIC-200447:', p4 ? p4.title : null, p4 ? p4.images : null);
}

run().catch(console.error).finally(() => prisma.$disconnect());
