const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const oaleGrunberg = await prisma.product.count({
    where: {
      category: { slug: 'oale' },
      attributes: { contains: 'Grünberg' }
    }
  });

  const totalGrunberg = await prisma.product.count({
    where: {
      attributes: { contains: 'Grünberg' }
    }
  });

  console.log(`Total Grünberg products in DB: ${totalGrunberg}`);
  console.log(`Grünberg products in category 'oale': ${oaleGrunberg}`);

  // Fetch 5 samples
  const samples = await prisma.product.findMany({
    where: { attributes: { contains: 'Grünberg' } },
    select: { sku: true, title: true, attributes: true, description: true },
    take: 5
  });

  console.log('\nSamples:');
  for (const s of samples) {
    console.log(`\n- [${s.sku}] ${s.title}`);
    console.log(`  Attrs: ${s.attributes}`);
    console.log(`  Desc ending: ${s.description.slice(-150)}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());

