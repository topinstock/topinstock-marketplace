const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const bikes = await prisma.product.findMany({
    where: {
      category: { slug: 'biciclete-pentru-copii' }
    },
    select: {
      id: true,
      sku: true,
      title: true,
      attributes: true,
      description: true
    }
  });

  console.log(`Found ${bikes.length} bikes in category biciclete-pentru-copii:`);
  
  let updatedCount = 0;

  for (const b of bikes) {
    let newTitle = b.title.trim();
    const isSplendorCode = /\bBIC\d+[A-Z]*\b/i.test(newTitle) || /\bCTB\d+[A-Z]*\b/i.test(newTitle) || (b.sku && (b.sku.startsWith('TIS-VIC-') || b.sku.startsWith('TIS-1')));
    
    // Check if it's Splendor or should be Splendor
    const hasSplendor = newTitle.toLowerCase().includes('splendor') || (b.attributes || '').toLowerCase().includes('splendor');

    if (hasSplendor || isSplendorCode) {
      if (!newTitle.toLowerCase().includes('splendor') && !newTitle.toLowerCase().includes('jolly kids')) {
        // Insert Splendor into title
        if (newTitle.includes('BIC')) {
          newTitle = newTitle.replace(/(BIC\d+[A-Z]*)/i, 'Splendor $1');
        } else {
          newTitle = `${newTitle}, Splendor`;
        }
      }

      // Update attributes
      let attrObj = {};
      try {
        if (b.attributes) attrObj = JSON.parse(b.attributes);
      } catch(e) {}

      attrObj.Brand = 'Splendor';
      attrObj.brand = 'Splendor';
      attrObj.Marca = 'Splendor';
      attrObj['Brand / Producător'] = 'Splendor';
      if (!attrObj['Garanție']) attrObj['Garanție'] = '24 luni';
      if (!attrObj['Stare produs']) attrObj['Stare produs'] = 'Nou';

      let newDesc = b.description || '';
      if (!newDesc.includes('Splendor')) {
        newDesc = newDesc.trim() + '\n\n---\n**Brand & Producător: Splendor**\nBicicletă originală marca **Splendor**, proiectată special pentru siguranța, confortul și dezvoltarea armonioasă a copiilor. Echipată cu cadru rezistent, roți ajutătoare detașabile, protecție lanț și frâne eficiente.';
      }

      await prisma.product.update({
        where: { id: b.id },
        data: {
          title: newTitle,
          attributes: JSON.stringify(attrObj),
          description: newDesc
        }
      });

      console.log(`Updated [${b.sku}] -> "${newTitle}"`);
      updatedCount++;
    }
  }

  console.log(`\n✅ Updated ${updatedCount} Splendor bikes!`);
}

main().catch(console.error).finally(() => prisma.$disconnect());

