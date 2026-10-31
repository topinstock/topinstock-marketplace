const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const cookware = await prisma.product.findMany({
    where: {
      category: {
        slug: { in: ['oale', 'seturi-oale-si-tigai', 'tigai', 'cratite-si-oale-sub-presiune', 'oale-sub-presiune'] }
      }
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { slug: true } }
    }
  });

  console.log(`Total cookware items across categories: ${cookware.length}`);

  let grunbergCount = 0;
  let nonGrunbergCount = 0;
  const nonGrunbergByBrand = {};

  for (const p of cookware) {
    const tLower = (p.title || '').toLowerCase();
    const aLower = (p.attributes || '').toLowerCase();

    if (tLower.includes('grunberg') || tLower.includes('grünberg') || tLower.includes('grunbeg') || aLower.includes('grunberg') || aLower.includes('grünberg')) {
      grunbergCount++;
    } else {
      nonGrunbergCount++;
      let brand = 'UNKNOWN';
      try {
        const a = JSON.parse(p.attributes || '{}');
        brand = a.Brand || a.brand || 'UNKNOWN';
      } catch(e) {}
      if (brand === 'UNKNOWN') {
        if (tLower.includes('bohmann') || (p.sku || '').startsWith('BH')) brand = 'Bohmann';
        else if (tLower.includes('bachmayer') || tLower.includes('bm-') || tLower.includes('bm ')) brand = 'Bachmayer';
        else if (tLower.includes('cheffinger')) brand = 'Cheffinger';
        else if (tLower.includes('royalty') || tLower.includes('rl-') || tLower.includes('rl ')) brand = 'Royalty Line';
        else if (tLower.includes('edelhoff')) brand = 'EdelHOFF';
        else if (tLower.includes('papilla')) brand = 'Papilla';
        else if (tLower.includes('berlinger')) brand = 'Berlinger Haus';
        else if (p.sku?.startsWith('TIS-1')) brand = 'Import-Trendyol';
      }
      nonGrunbergByBrand[brand] = (nonGrunbergByBrand[brand] || 0) + 1;
    }
  }

  console.log(`Grünberg cookware: ${grunbergCount}`);
  console.log(`Non-Grünberg cookware: ${nonGrunbergCount}`);
  console.log('Non-Grünberg cookware by brand:', nonGrunbergByBrand);
}

main().catch(console.error).finally(() => prisma.$disconnect());

