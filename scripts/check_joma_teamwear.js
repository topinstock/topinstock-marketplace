const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const tricouri = await prisma.product.findMany({
    where: {
      isPublished: true,
      OR: [
        { category: { slug: 'joma' } },
        { category: { slug: 'treninguri-joma' } }
      ],
      title: { contains: 'tricou', mode: 'insensitive' }
    },
    take: 10,
    select: { id: true, title: true, sku: true, price: true, images: true }
  });

  const countTricouri = await prisma.product.count({
    where: {
      isPublished: true,
      OR: [
        { category: { slug: 'joma' } },
        { category: { slug: 'treninguri-joma' } }
      ],
      title: { contains: 'tricou', mode: 'insensitive' }
    }
  });

  const countTreninguri = await prisma.product.count({
    where: {
      isPublished: true,
      OR: [
        { category: { slug: 'treninguri-joma' } },
        { title: { contains: 'trening', mode: 'insensitive' } }
      ]
    }
  });

  console.log(`Tricouri Joma in DB: ${countTricouri}`);
  console.log(`Treninguri Joma in DB: ${countTreninguri}`);
  console.log('Sample tricouri:');
  tricouri.forEach(t => console.log(`  - [${t.sku}] ${t.title} (${t.price} RON)`));
}

run().catch(console.error).finally(() => prisma.$disconnect());

