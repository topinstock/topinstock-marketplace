const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const cats = await prisma.category.findMany({
    where: {
      OR: [
        { slug: { contains: 'haine' } },
        { name: { contains: 'haine', mode: 'insensitive' } },
        { slug: { contains: 'imbracaminte' } },
        { name: { contains: 'îmbrăcăminte', mode: 'insensitive' } },
        { slug: { contains: 'joma' } },
        { name: { contains: 'joma', mode: 'insensitive' } }
      ]
    },
    include: { parent: true, children: true }
  });

  console.log(`Found ${cats.length} matching categories:`);
  for (const c of cats) {
    console.log(`- ${c.name} (slug: "${c.slug}", id: "${c.id}") Parent: ${c.parent ? c.parent.name : 'ROOT'}`);
  }
}

run().catch(console.error).finally(() => prisma.$disconnect());

