const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function verify() {
  const totalProducts = await prisma.product.count({ where: { isPublished: true } });
  const alcarCount = await prisma.product.count({ where: { sku: { startsWith: 'ALCAR-' }, isPublished: true } });
  const nonAlcarCount = totalProducts - alcarCount;

  console.log(`Total published products: ${totalProducts}`);
  console.log(`Non-ALCAR existing products (untouched): ${nonAlcarCount}`);
  console.log(`ALCAR imported products: ${alcarCount}`);

  const slugs = ['alcar', 'jante-alcar', 'anvelope-alcar', 'roti-complete-alcar', 'senzori-tpms-alcar', 'roti-auto', 'anvelope', 'articole-auto'];
  for (const slug of slugs) {
    const cat = await prisma.category.findUnique({
      where: { slug },
      include: { _count: { select: { products: true } } },
    });
    if (!cat) {
      console.error(`MISSING category: ${slug}`);
      continue;
    }
    console.log(`- Category ${cat.slug} (${cat.name}): ${cat._count.products} direct products`);
  }

  // Sample 1 from each ALCAR category
  for (const slug of ['jante-alcar', 'anvelope-alcar', 'roti-complete-alcar', 'senzori-tpms-alcar']) {
    const sample = await prisma.product.findFirst({
      where: { category: { slug }, sku: { startsWith: 'ALCAR-' } },
      select: { id: true, sku: true, title: true, slug: true, price: true, images: true, attributes: true, description: true },
    });
    if (sample) {
      console.log(`\nSample [${slug}]:`, {
        sku: sample.sku,
        title: sample.title,
        price: sample.price,
        url: `/${sample.slug}/pd/${sample.id}`,
        images: JSON.parse(sample.images),
        attrs: JSON.parse(sample.attributes),
        descLength: sample.description.length,
      });
    }
  }

  // Verify fallbacks
  const catFallback = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'lib', 'data', 'categories_catalog_fallback.json'), 'utf8'));
  const alcarInFallback = catFallback.filter((c) => c.slug.includes('alcar'));
  console.log('\nALCAR in categories_catalog_fallback.json:', alcarInFallback);
}

verify()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
