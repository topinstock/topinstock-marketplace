const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const vicScraped = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));
  const vicGrunbergPids = new Set(
    vicScraped
      .filter(v => (v.brand || '').toLowerCase().includes('grunberg'))
      .map(v => v.pid)
  );

  console.log(`Scraped Grunberg items: ${vicGrunbergPids.size}`);

  const allProducts = await prisma.product.findMany({
    select: {
      id: true,
      sku: true,
      title: true,
      slug: true,
      attributes: true,
      description: true,
      categoryId: true,
      category: { select: { slug: true, name: true } }
    }
  });

  console.log(`Total DB products: ${allProducts.length}`);

  // Identification criteria for genuine Grünberg products:
  // 1. SKU starts with TIS-VIC- and brand attribute or vicScraped is Grunberg
  // 2. Title or attributes contains "grunberg", "grünberg", or "grunbeg"
  // 3. Title contains a known Grünberg model pattern: GR\d+, IGR\d+, TGR\d+, JGR\d+, HXG\d+, UG\d+PS, CP\d+, BM\d+, BB\d+, BF\d+, CD\d+, etc. where source is Victronic
  
  const grunbergProducts = [];
  const nonGrunbergProducts = [];

  for (const p of allProducts) {
    const tLower = (p.title || '').toLowerCase();
    const aLower = (p.attributes || '').toLowerCase();
    const dLower = (p.description || '').toLowerCase();
    const sLower = (p.sku || '').toLowerCase();

    let isGrunberg = false;
    let reason = '';

    // Check if explicitly marked as Grunberg
    if (tLower.includes('grunberg') || tLower.includes('grünberg') || tLower.includes('grunbeg')) {
      isGrunberg = true;
      reason = 'word_in_title';
    } else if (aLower.includes('grunberg') || aLower.includes('grünberg')) {
      // Exclude if it's explicitly another brand in title like "Caldo" or "Qlux" or "Papilla"
      if (tLower.includes('caldo') || tLower.includes('qlux') || tLower.includes('papilla') || tLower.includes('herevin') || tLower.includes('victronic')) {
        isGrunberg = false;
      } else {
        isGrunberg = true;
        reason = 'word_in_attributes';
      }
    } else if (sLower.startsWith('tis-vic-')) {
      // Check if it's in vicGrunberg
      const num = sLower.replace('tis-vic-', '');
      // Some victronic items had Grunberg in description or title
      if (tLower.includes('rez469') || tLower.includes('mag201') || tLower.includes('pb008')) {
        isGrunberg = true;
        reason = 'grunberg_model_accessory';
      }
    }

    if (isGrunberg) {
      grunbergProducts.push({ p, reason });
    } else {
      nonGrunbergProducts.push(p);
    }
  }

  console.log(`\nIdentified total Grünberg products: ${grunbergProducts.length}`);

  // Category breakdown of Grünberg products
  const catBreakdown = {};
  for (const { p } of grunbergProducts) {
    const cat = p.category?.slug || 'unknown';
    catBreakdown[cat] = (catBreakdown[cat] || 0) + 1;
  }
  console.log('\nTop categories of Grünberg products:');
  console.log(Object.entries(catBreakdown).sort((a,b) => b[1] - a[1]).slice(0, 15));

  // Check how many have Grünberg in:
  // 1. Title
  // 2. Description
  // 3. Attributes
  let inTitle = 0;
  let inDesc = 0;
  let inAttr = 0;

  for (const { p } of grunbergProducts) {
    const tLower = (p.title || '').toLowerCase();
    const dLower = (p.description || '').toLowerCase();
    const aLower = (p.attributes || '').toLowerCase();

    if (tLower.includes('grunberg') || tLower.includes('grünberg')) inTitle++;
    if (dLower.includes('grunberg') || dLower.includes('grünberg')) inDesc++;
    if (aLower.includes('grunberg') || aLower.includes('grünberg')) inAttr++;
  }

  console.log(`\nStatus of ${grunbergProducts.length} Grünberg products:`);
  console.log(`- Has Grünberg in TITLE: ${inTitle} / ${grunbergProducts.length}`);
  console.log(`- Has Grünberg in DESCRIPTION: ${inDesc} / ${grunbergProducts.length}`);
  console.log(`- Has Grünberg in ATTRIBUTES: ${inAttr} / ${grunbergProducts.length}`);

  // Filter specifically for cookware (oale, cratite, tigai)
  const cookwareCats = ['oale', 'seturi-oale-si-tigai', 'tigai', 'cratite-si-oale-sub-presiune', 'oale-sub-presiune'];
  const grunbergCookware = grunbergProducts.filter(({ p }) => {
    const cat = p.category?.slug || '';
    const t = (p.title || '').toLowerCase();
    return cookwareCats.includes(cat) || t.includes('oal') || t.includes('cratit') || t.includes('tigaie') || t.includes('tigai') || t.includes('ceaun') || t.includes('ibric');
  });

  console.log(`\nSpecifically Cookware Grünberg items (oale/cratite/tigai): ${grunbergCookware.length}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());

