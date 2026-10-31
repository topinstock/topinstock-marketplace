const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const vic = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));
  console.log(`Victronic scraped items: ${vic.length}`);

  // Fetch some TIS-VIC products
  const tisVic = await prisma.product.findMany({
    where: { sku: { startsWith: 'TIS-VIC-' } },
    select: { id: true, sku: true, title: true, attributes: true, images: true, description: true },
    take: 10
  });

  console.log(`Found ${tisVic.length} sample TIS-VIC products:`);
  for (const p of tisVic) {
    console.log(`- ${p.sku}: ${p.title}`);
  }

  // How many total TIS-VIC products are in DB?
  const totalVic = await prisma.product.count({
    where: { sku: { startsWith: 'TIS-VIC-' } }
  });
  console.log(`Total TIS-VIC in DB: ${totalVic}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());

