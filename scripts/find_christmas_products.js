const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('=== SEARCHING TOP CHRISTMAS PRODUCTS ===');

  // Search for keywords related to Christmas gifts, winter, holiday cooking, toys, lighting, etc.
  const keywords = ['craciun', 'cadou', 'lumini', 'instalatie', 'proiector', 'robot', 'mixer', 'espresso', 'cafea', 'ceas', 'casti', 'difuzor', 'aromaterapie', 'termos', 'patura', 'incalzitor', 'lampa'];

  for (const kw of keywords) {
    const prods = await prisma.product.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: kw, mode: 'insensitive' } },
          { description: { contains: kw, mode: 'insensitive' } }
        ]
      },
      select: { id: true, title: true, price: true, sku: true, images: true, rating: true, reviewsCount: true },
      take: 5
    });
    if (prods.length > 0) {
      console.log(`\n--- Keyword: "${kw}" (${prods.length} found) ---`);
      for (const p of prods) {
        let img = '';
        try { img = JSON.parse(p.images)[0]; } catch(e) { img = p.images; }
        console.log(`- [${p.sku}] ${p.title} | ${p.price} Lei | Rating: ${p.rating} (${p.reviewsCount}) | Img: ${img}`);
      }
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
