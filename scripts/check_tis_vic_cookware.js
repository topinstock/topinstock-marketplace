const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const tisVicCookware = await prisma.product.findMany({
    where: {
      sku: { startsWith: 'TIS-VIC-' },
      OR: [
        { category: { slug: { in: ['oale', 'seturi-oale-si-tigai', 'tigai', 'cratite-si-oale-sub-presiune'] } } },
        { title: { contains: 'oala', mode: 'insensitive' } },
        { title: { contains: 'oale', mode: 'insensitive' } },
        { title: { contains: 'tigaie', mode: 'insensitive' } },
        { title: { contains: 'tigai', mode: 'insensitive' } },
        { title: { contains: 'cratita', mode: 'insensitive' } },
        { title: { contains: 'cratite', mode: 'insensitive' } },
        { title: { contains: 'ceaun', mode: 'insensitive' } },
        { title: { contains: 'ibric', mode: 'insensitive' } }
      ]
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      category: { select: { slug: true, name: true } }
    }
  });

  console.log(`Found ${tisVicCookware.length} cookware items in TIS-VIC`);

  let withGrunbergTitle = 0;
  let withoutGrunbergTitle = 0;
  const needTitleFix = [];

  for (const p of tisVicCookware) {
    let brand = 'UNKNOWN';
    try {
      const a = JSON.parse(p.attributes || '{}');
      brand = a.Brand || a.brand || 'UNKNOWN';
    } catch(e) {}

    const tLower = p.title.toLowerCase();
    const hasWord = tLower.includes('grunberg') || tLower.includes('grünberg');

    if (hasWord) {
      withGrunbergTitle++;
    } else {
      withoutGrunbergTitle++;
      needTitleFix.push({ p, brand });
    }
  }

  console.log(`With Grunberg/Grünberg in title: ${withGrunbergTitle}`);
  console.log(`WITHOUT Grunberg in title: ${withoutGrunbergTitle}`);

  if (needTitleFix.length > 0) {
    console.log('\nItems needing review / fix:');
    needTitleFix.forEach(({ p, brand }) => {
      console.log(`- [${p.sku}] (brand=${brand}) (${p.category?.slug}): "${p.title}"`);
    });
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());

