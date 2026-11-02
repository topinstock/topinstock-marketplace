const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const categories = await prisma.category.findMany({
    where: {
      OR: [
        { name: { contains: 'vopsea', mode: 'insensitive' } },
        { name: { contains: 'par', mode: 'insensitive' } },
        { name: { contains: 'păr', mode: 'insensitive' } },
        { name: { contains: 'sampon', mode: 'insensitive' } },
        { name: { contains: 'șampon', mode: 'insensitive' } },
        { name: { contains: 'frumuse', mode: 'insensitive' } },
        { name: { contains: 'cosmetic', mode: 'insensitive' } },
        { name: { contains: 'barbat', mode: 'insensitive' } },
        { name: { contains: 'bărbat', mode: 'insensitive' } },
        { name: { contains: 'ingrijire', mode: 'insensitive' } },
        { name: { contains: 'îngrijire', mode: 'insensitive' } },
        { name: { contains: 'veinira', mode: 'insensitive' } }
      ]
    }
  });

  console.log(`Found ${categories.length} relevant categories:`);
  for (const c of categories) {
    console.log(`- ${c.name} (slug: ${c.slug}, id: ${c.id}, parentId: ${c.parentId})`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
