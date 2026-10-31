const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const GRUNBERG_BRAND_BLOCK = `

### Despre Brandul Grünberg
**Grünberg** este o marcă recunoscută pentru calitatea și durabilitatea vaselor de gătit din inox alimentar 18/10, oalelor profesionale, cratițelor, tigăilor antiaderente și ustensilelor premium de bucătărie. Produsele Grünberg oferă o distribuție optimă a căldurii și eficiență termică pe plite cu inducție, gaz și vitroceramică, fiind proiectate pentru gătit sănătos și rezistență îndelungată în timp.`;

async function main() {
  console.log('Fetching products from database...');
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

  const excludedBrands = ['caldo', 'crof', 'athome', 'qlux', 'papilla', 'herevin', 'victronic', 'bohmann', 'bachmayer', 'royalty', 'edelhoff', 'cheffinger', 'goldmann', 'rosberg'];

  const targetProducts = [];

  for (const p of allProducts) {
    const tLower = (p.title || '').toLowerCase();
    const aLower = (p.attributes || '').toLowerCase();
    const sLower = (p.sku || '').toLowerCase();

    // Check if explicitly other brand
    const isOtherBrand = excludedBrands.some(b => tLower.includes(b) && !tLower.includes('grunberg') && !tLower.includes('grünberg'));
    if (isOtherBrand) continue;

    let isGrunberg = false;

    if (tLower.includes('grunberg') || tLower.includes('grünberg') || tLower.includes('grunbeg')) {
      isGrunberg = true;
    } else if (aLower.includes('grunberg') || aLower.includes('grünberg')) {
      if (!tLower.includes('caldo') && !tLower.includes('crof') && !tLower.includes('athome') && !tLower.includes('qlux')) {
        isGrunberg = true;
      }
    } else if (sLower === 'tis-vic-200129' || sLower === 'tis-vic-200889' || sLower === 'tis-vic-200182') {
      isGrunberg = true;
    }

    if (isGrunberg) {
      targetProducts.push(p);
    }
  }

  console.log(`\nIdentified ${targetProducts.length} Grünberg products to update in database.`);

  let updatedCount = 0;
  let titleChangeCount = 0;

  for (const p of targetProducts) {
    let newTitle = p.title.trim();

    // Fix typo Grunbeg
    if (newTitle.includes('Grunbeg')) {
      newTitle = newTitle.replace(/Grunbeg/g, 'Grünberg');
    }

    // Clean up ugly scraper suffixes
    if (newTitle.endsWith(')Gift')) {
      newTitle = newTitle.replace(/\)Gift$/, ')');
    }

    // Ensure Grünberg is in the title
    const tLower = newTitle.toLowerCase();
    if (!tLower.includes('grunberg') && !tLower.includes('grünberg')) {
      if (p.sku === 'TIS-VIC-200129') {
        newTitle = 'Rezervă mop Grünberg GR469, REZ469';
      } else if (p.sku === 'TIS-VIC-200889') {
        newTitle = 'Perdea pentru duș Grünberg, 180 x 180 cm, PB008';
      } else if (p.sku === 'TIS-VIC-200182') {
        newTitle = 'Rezervă lavetă microfibră Grünberg MAG201/MAG202R, REZ201';
      } else if (p.sku === 'TIS-VIC-200132') {
        newTitle = 'Brad artificial 240 cm, pin bogat cu vârfuri albe, suport metalic, Grünberg A5';
      } else if (p.sku === 'TIS-VIC-200108') {
        newTitle = 'Brad artificial 120 cm, pin bogat cu vârfuri albe, suport metalic, Grünberg A1';
      } else {
        newTitle = `${newTitle} Grünberg`;
      }
    }

    if (newTitle !== p.title) {
      titleChangeCount++;
    }

    // Parse & standardize attributes
    let attrObj = {};
    try {
      if (p.attributes) attrObj = JSON.parse(p.attributes);
    } catch(e) {}

    attrObj.Brand = 'Grünberg';
    attrObj.brand = 'Grünberg';
    attrObj.Marca = 'Grünberg';
    attrObj['Brand / Producător'] = 'Grünberg';
    if (!attrObj['Garanție']) attrObj['Garanție'] = '24 luni';
    if (!attrObj['Stare produs']) attrObj['Stare produs'] = 'Nou';

    const newAttributes = JSON.stringify(attrObj);

    // Update description with official brand block
    let newDesc = p.description || '';
    if (!newDesc.includes('Brandul Grünberg') && !newDesc.includes('Brand & Producător: Grünberg')) {
      newDesc = newDesc.trim() + GRUNBERG_BRAND_BLOCK;
    }

    await prisma.product.update({
      where: { id: p.id },
      data: {
        title: newTitle,
        attributes: newAttributes,
        description: newDesc
      }
    });

    updatedCount++;
    if (updatedCount % 100 === 0 || updatedCount === targetProducts.length) {
      console.log(`Updated ${updatedCount} / ${targetProducts.length} products...`);
    }
  }

  console.log(`\n✅ MIGRATION COMPLETED SUCCESSFULLY!`);
  console.log(`- Total Grünberg products updated: ${updatedCount}`);
  console.log(`- Titles adjusted/standardized: ${titleChangeCount}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());

