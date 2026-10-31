const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const cats = await prisma.category.findMany({
    where: {
      OR: [
        { slug: { contains: 'fotbal' } },
        { slug: { contains: 'club' } },
        { slug: { contains: 'echip' } },
        { slug: { contains: 'personal' } },
        { name: { contains: 'personal', mode: 'insensitive' } },
        { name: { contains: 'fotbal', mode: 'insensitive' } }
      ]
    }
  });

  console.log('Categories found:', cats);
}

run().catch(console.error).finally(() => prisma.$disconnect());

