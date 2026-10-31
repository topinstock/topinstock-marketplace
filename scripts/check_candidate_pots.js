const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const vicData = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));

  const candidateIds = [
    'cmuvusq8k007c131fgg6545o9', // TIS-1401783261
    'cmuvusqbh007s131f4jem3ggj', // TIS-1491224246
    'cmuvusqoc009o131fgl6ob8hx', // TIS-1508116557
    'cmuvusree00d8131fk3u2baav', // TIS-1686371741
    'cmuvusr5n00c2131f2v0bn21x', // TIS-1622664001
    'cmuvusrme00e8131fahtnyq6u', // TIS-1447971454
    'cmuvusrs800f2131fd447wed9', // TIS-1508929229
    'cmuvuss0s00g6131f8ae5pa7p', // TIS-1686356018
    'cmuvussf300i6131f0050f0eu', // TIS-1595838031
    'cmuvusspp00j6131f2udx8xts', // TIS-1626936818
    'cmuvustaq00l4131fu2vh83z6'  // TIS-1686369194
  ];

  const products = await prisma.product.findMany({
    where: { id: { in: candidateIds } },
    select: { id: true, sku: true, title: true, images: true, description: true }
  });

  for (const p of products) {
    let imgName = '';
    try {
      const imgs = JSON.parse(p.images || '[]');
      imgName = imgs[0] ? imgs[0].split('/').pop() : '';
    } catch(e) {}

    // Find in vicData by image or description or URL keywords
    const match = vicData.find(v => {
      if (v.image && imgName && v.image.includes(imgName)) return true;
      if (v.url && p.title.toLowerCase().includes(v.title.toLowerCase())) return true;
      return false;
    });

    console.log(`\nProduct [${p.id}] ${p.sku}: "${p.title}"`);
    console.log(`  Img: ${imgName}`);
    if (match) {
      console.log(`  MATCHED in Victronic: ${match.title} | Brand: ${match.brand} | URL: ${match.url}`);
    } else {
      console.log(`  No exact image match in vicData`);
    }
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());

