const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function syncSitemap() {
  console.log('Fetching all published products from database...');
  const products = await prisma.product.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      slug: true,
      sku: true,
      updatedAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  console.log(`Fetched ${products.length} published products from DB.`);

  const sitemapEntries = products.map((p) => {
    const date = p.updatedAt || p.createdAt || new Date();
    const dateStr = date.toISOString().split('T')[0];
    return {
      id: p.id,
      slug: p.slug,
      sku: p.sku || `TIS-${p.id.slice(-8)}`,
      u: dateStr,
    };
  });

  const outPath = './lib/data/all_products_sitemap.json';
  fs.writeFileSync(outPath, JSON.stringify(sitemapEntries), 'utf8');
  console.log(`Successfully updated ${outPath} with ${sitemapEntries.length} verified products.`);

  await prisma.$disconnect();
}

syncSitemap().catch(console.error);

