const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const queries = [
    { cat: 'Air Fryer / Friteuza', filter: { title: { contains: 'friteuza', mode: 'insensitive' } } },
    { cat: 'Espressor / Cafea', filter: { title: { contains: 'espressor', mode: 'insensitive' } } },
    { cat: 'Mixer / Robot', filter: { OR: [{ title: { contains: 'mixer', mode: 'insensitive' } }, { title: { contains: 'robot', mode: 'insensitive' } }] } },
    { cat: 'Radiator / Aeroterma', filter: { OR: [{ title: { contains: 'aeroterma', mode: 'insensitive' } }, { title: { contains: 'radiator', mode: 'insensitive' } }] } },
    { cat: 'Fierbator electric', filter: { title: { contains: 'fierbator', mode: 'insensitive' } } },
    { cat: 'Aspirator', filter: { title: { contains: 'aspirator', mode: 'insensitive' } } },
    { cat: 'Cutite bucatarie set', filter: { title: { contains: 'cutite', mode: 'insensitive' } } },
    { cat: 'Decorațiuni Crăciun', filter: { title: { contains: 'craciun', mode: 'insensitive' } } }
  ];

  for (const q of queries) {
    const prods = await prisma.product.findMany({
      where: {
        isPublished: true,
        ...q.filter
      },
      select: { id: true, title: true, price: true, sku: true, images: true, rating: true, reviewsCount: true },
      take: 6
    });

    console.log(`\n=== CATEGORIA: ${q.cat} (${prods.length} produse) ===`);
    for (const p of prods) {
      let img = '';
      try { img = JSON.parse(p.images)[0]; } catch(e) { img = p.images; }
      console.log(`- [${p.sku}] ${p.title} | ${p.price} Lei | Img: ${img}`);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
