const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const otherGrunberg = await prisma.product.findMany({
    where: {
      NOT: { sku: { startsWith: 'TIS-VIC-' } },
      OR: [
        { title: { contains: 'grunberg', mode: 'insensitive' } },
        { title: { contains: 'grünberg', mode: 'insensitive' } },
        { attributes: { contains: 'grunberg', mode: 'insensitive' } },
        { attributes: { contains: 'grünberg', mode: 'insensitive' } },
      ]
    },
    select: { id: true, sku: true, title: true, attributes: true, category: { select: { slug: true } } }
  });

  console.log(`Found ${otherGrunberg.length} other Grunberg products (not TIS-VIC-):`);
  otherGrunberg.forEach((p, i) => {
    console.log(`${i+1}. [${p.sku}] (${p.category?.slug}): "${p.title}"`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());

