const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('Testing category queries as done by app/[slug]/c/page.tsx:');

  for (const slug of ['joma', 'haine', 'treninguri-joma']) {
    const cat = await prisma.category.findUnique({
      where: { slug },
      include: {
        children: { select: { id: true, name: true, slug: true } },
        parent: { select: { id: true, name: true, slug: true } },
        _count: { select: { products: true } }
      }
    });

    if (cat) {
      console.log(`\nCategory: "${cat.name}" (slug: ${cat.slug})`);
      console.log(`Parent: ${cat.parent ? `${cat.parent.name} (${cat.parent.slug})` : 'ROOT'}`);
      console.log(`Direct products count: ${cat._count.products}`);
      console.log(`Children subcategories: ${cat.children.map(c => `${c.name} (${c.slug})`).join(', ') || 'None'}`);

      // Sample 3 products
      const prods = await prisma.product.findMany({
        where: { categoryId: cat.id },
        take: 3,
        select: { id: true, title: true, sku: true, price: true, attributes: true }
      });
      console.log('Sample products:');
      prods.forEach(p => console.log(`  - [${p.sku}] ${p.title} (Price: ${p.price} RON)`));
    } else {
      console.log(`Category with slug "${slug}" NOT FOUND!`);
    }
  }
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

