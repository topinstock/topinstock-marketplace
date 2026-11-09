const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.product.findFirst({
    where: { title: { contains: 'Veinira', mode: 'insensitive' } },
    include: { vendor: true }
  });
  console.log('Vendor:', p ? p.vendor : 'No product found');
}

main().catch(console.error).finally(() => prisma.$disconnect());

