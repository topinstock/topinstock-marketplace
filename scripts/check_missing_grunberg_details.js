const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const allProducts = await prisma.product.findMany({
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { slug: true } }
    }
  });

  const missingTitle = [];
  const missingAttr = [];

  for (const p of allProducts) {
    const tLower = (p.title || '').toLowerCase();
    const aLower = (p.attributes || '').toLowerCase();

    // Is it one of our 720 Grunberg products?
    const hasWord = tLower.includes('grunberg') || tLower.includes('grünberg') || tLower.includes('grunbeg') || aLower.includes('grunberg') || aLower.includes('grünberg');
    if (hasWord) {
      if (tLower.includes('caldo') || tLower.includes('qlux') || tLower.includes('papilla') || tLower.includes('herevin') || tLower.includes('victronic')) {
        continue;
      }
      if (!tLower.includes('grunberg') && !tLower.includes('grünberg')) {
        missingTitle.push(p);
      }
      if (!aLower.includes('grunberg') && !aLower.includes('grünberg')) {
        missingAttr.push(p);
      }
    }
  }

  console.log(`Missing Grünberg in title: ${missingTitle.length}`);
  missingTitle.forEach(p => console.log(`- [${p.sku}] (${p.category?.slug}): "${p.title}"`));

  console.log(`\nMissing Grünberg in attributes: ${missingAttr.length}`);
  missingAttr.slice(0, 15).forEach(p => console.log(`- [${p.sku}] (${p.category?.slug}): "${p.title}"`));
}

main().catch(console.error).finally(() => prisma.$disconnect());

