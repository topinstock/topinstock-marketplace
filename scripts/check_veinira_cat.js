const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const cats = await prisma.category.findMany({
    where: {
      OR: [
        { slug: { contains: 'veinira' } },
        { name: { contains: 'veinira', mode: 'insensitive' } }
      ]
    }
  });
  console.log('Veinira categories:', cats);
}

run().finally(() => prisma.$disconnect());

