const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const vicData = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));
  console.log(`Loaded ${vicData.length} items from victronic_complete_scraped.json`);

  // Build map of victronic items
  const vicGrunberg = vicData.filter(d => (d.brand || '').toLowerCase().includes('grunberg'));
  console.log(`Victronic items with brand=Grunberg: ${vicGrunberg.length}`);

  // Fetch all products in cookware categories: oale, seturi-oale-si-tigai, tigai, cratite...
  const allCookware = await prisma.product.findMany({
    where: {
      category: {
        slug: { in: ['oale', 'seturi-oale-si-tigai', 'tigai', 'cratite-si-oale-sub-presiune'] }
      }
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      description: true,
      images: true,
      category: { select: { slug: true, name: true } }
    }
  });

  console.log(`Total cookware in DB: ${allCookware.length}`);

  // Let's check how many cookware products can be matched to Grunberg
  // Matching criteria:
  // 1. Title already contains 'grunberg' or 'grünberg'
  // 2. Attributes already contains 'grunberg' or 'grünberg'
  // 3. Title contains a Grunberg code (GR..., IGR..., HXG..., UG...PS, etc.)
  // 4. Matches victronic item by image filename, URL, or clean title
  // 5. SKU is TIS-VIC-... and is in vicGrunberg

  const grCodeRegex = /\b([IJT]?GR[-\s]?\d+|HXG[-\s]?\d+|UG\d+PS)\b/i;

  const matches = [];

  for (const p of allCookware) {
    const tLower = p.title.toLowerCase();
    const hasGrunbergInTitle = tLower.includes('grunberg') || tLower.includes('grünberg');
    const hasGrunbergInAttr = (p.attributes || '').toLowerCase().includes('grunberg') || (p.attributes || '').toLowerCase().includes('grünberg');
    const codeMatch = p.title.match(grCodeRegex) || (p.sku || '').match(grCodeRegex);

    let fromVic = null;
    if (p.sku && p.sku.startsWith('TIS-VIC-')) {
      const pid = p.sku.replace('TIS-VIC-', '');
      fromVic = vicGrunberg.find(v => v.pid === pid);
    }

    if (!fromVic) {
      // Check image filename match
      try {
        const imgs = JSON.parse(p.images || '[]');
        if (imgs.length > 0) {
          const imgFile = imgs[0].split('/').pop().split('?')[0];
          fromVic = vicGrunberg.find(v => v.image && v.image.includes(imgFile));
        }
      } catch (e) {}
    }

    const isGrunberg = hasGrunbergInTitle || hasGrunbergInAttr || Boolean(codeMatch) || Boolean(fromVic);

    if (isGrunberg) {
      matches.push({
        p,
        hasGrunbergInTitle,
        hasGrunbergInAttr,
        code: codeMatch ? codeMatch[0] : (fromVic ? 'VIC-MATCH' : null),
        fromVic: Boolean(fromVic)
      });
    }
  }

  console.log(`\nMatched ${matches.length} cookware products as Grünberg!`);
  const needingTitleUpdate = matches.filter(m => !m.hasGrunbergInTitle);
  console.log(`Cookware products needing 'Grünberg' added to TITLE: ${needingTitleUpdate.length}`);

  needingTitleUpdate.forEach((m, i) => {
    console.log(`${i+1}. [${m.p.id}] [${m.p.sku}] code=${m.code}: "${m.p.title}"`);
  });

  const needingAttrUpdate = matches.filter(m => !m.hasGrunbergInAttr);
  console.log(`\nCookware products needing 'Grünberg' in ATTRIBUTES (brand field): ${needingAttrUpdate.length}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());

