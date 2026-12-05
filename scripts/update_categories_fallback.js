const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  const [allCats, catCounts] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true, slug: true, parentId: true, order: true },
      orderBy: { order: 'asc' },
    }),
    prisma.product.groupBy({
      by: ['categoryId'],
      where: { isPublished: true },
      _count: { id: true },
    }),
  ]);

  const countMap = new Map(catCounts.map((c) => [c.categoryId, c._count.id]));
  const categoriesData = allCats.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    parentId: c.parentId,
    count: countMap.get(c.id) || 0,
  }));

  const outPath = path.join(__dirname, '..', 'lib', 'data', 'categories_catalog_fallback.json');
  fs.writeFileSync(outPath, JSON.stringify(categoriesData), 'utf-8');
  console.log(`Updated ${categoriesData.length} categories in ${outPath}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
