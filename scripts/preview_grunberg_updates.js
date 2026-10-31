const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const allProducts = await prisma.product.findMany({
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      description: true,
      category: { select: { slug: true, name: true } }
    }
  });

  const excludedBrands = ['caldo', 'qlux', 'papilla', 'herevin', 'victronic', 'bohmann', 'bachmayer', 'royalty', 'edelhoff', 'cheffinger', 'goldmann', 'rosberg'];

  const targetProducts = [];

  for (const p of allProducts) {
    const tLower = (p.title || '').toLowerCase();
    const aLower = (p.attributes || '').toLowerCase();
    const sLower = (p.sku || '').toLowerCase();

    // Check if explicitly other brand
    const isOtherBrand = excludedBrands.some(b => tLower.includes(b) && !tLower.includes('grunberg') && !tLower.includes('grünberg'));
    if (isOtherBrand) continue;

    let isGrunberg = false;
    let reason = '';

    if (tLower.includes('grunberg') || tLower.includes('grünberg') || tLower.includes('grunbeg')) {
      isGrunberg = true;
      reason = 'title_word';
    } else if (aLower.includes('grunberg') || aLower.includes('grünberg')) {
      // make sure title doesn't contradict
      if (!tLower.includes('caldo') && !tLower.includes('crof') && !tLower.includes('athome') && !tLower.includes('qlux')) {
        isGrunberg = true;
        reason = 'attr_word';
      }
    } else if (sLower === 'tis-vic-200129' || sLower === 'tis-vic-200889' || sLower === 'tis-vic-200182') {
      isGrunberg = true;
      reason = 'vic_grunberg_sku';
    }

    if (isGrunberg) {
      targetProducts.push({ p, reason });
    }
  }

  console.log(`Found ${targetProducts.length} verified Grünberg products to standardize!`);

  // Let's preview title changes
  let titlesToChange = 0;
  let attrsToChange = 0;
  let descToChange = 0;

  const samples = [];

  for (const { p } of targetProducts) {
    let newTitle = p.title;

    // Fix typo Grunbeg
    if (newTitle.includes('Grunbeg')) {
      newTitle = newTitle.replace(/Grunbeg/g, 'Grünberg');
    }

    // If title doesn't have Grunberg/Grünberg
    const tLower = newTitle.toLowerCase();
    if (!tLower.includes('grunberg') && !tLower.includes('grünberg')) {
      // Append or prepend Grünberg
      newTitle = `${newTitle} Grünberg`;
    }

    if (newTitle !== p.title) {
      titlesToChange++;
      samples.push({ id: p.id, sku: p.sku, old: p.title, next: newTitle });
    }

    // Check attributes
    let attrObj = {};
    try {
      if (p.attributes) attrObj = JSON.parse(p.attributes);
    } catch(e) {}
    if (attrObj.Brand !== 'Grünberg' || attrObj.brand !== 'Grünberg' || attrObj.Marca !== 'Grünberg') {
      attrsToChange++;
    }

    // Check description
    const d = p.description || '';
    if (!d.includes('Brand Oficial: Grünberg') && !d.includes('Producător: Grünberg')) {
      descToChange++;
    }
  }

  console.log(`Titles needing update: ${titlesToChange}`);
  console.log(`Attributes needing update: ${attrsToChange}`);
  console.log(`Descriptions needing brand text: ${descToChange}`);

  console.log('\nSample title changes:');
  samples.forEach((s, idx) => {
    console.log(`${idx+1}. [${s.sku}]`);
    console.log(`   OLD: ${s.old}`);
    console.log(`   NEW: ${s.next}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());

