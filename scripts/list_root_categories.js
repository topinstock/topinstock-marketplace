const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const rootCategories = await prisma.category.findMany({
    where: { parentId: null },
    include: {
      children: {
        select: { id: true, name: true, slug: true }
      },
      _count: { select: { products: true } }
    },
    orderBy: { name: 'asc' }
  });

  console.log(`Root categories count: ${rootCategories.length}`);
  rootCategories.forEach(c => {
    console.log(`- ${c.name} (slug: ${c.slug}, id: ${c.id}) [${c._count.products} prods, ${c.children.length} subcats]`);
    if (c.children.length > 0) {
      console.log(`    Subcats: ${c.children.map(x => `${x.name} (${x.slug})`).join(', ')}`);
    }
  });
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

