const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('Setting up Joma category structure...');

  // 1. Root Moda / Incaltaminte
  const moda = await prisma.category.findUnique({
    where: { slug: 'moda-incaltaminte' }
  });

  if (!moda) {
    throw new Error('moda-incaltaminte not found!');
  }
  console.log('Found Moda & Incaltaminte:', moda.id);

  // 2. Ensure "Haine" category exists under Moda & Incaltaminte
  let haine = await prisma.category.findUnique({
    where: { slug: 'haine' }
  });

  if (!haine) {
    haine = await prisma.category.create({
      data: {
        name: 'Haine',
        slug: 'haine',
        description: 'Colecții complete de haine, îmbrăcăminte sport și casual pentru bărbați, femei și copii.',
        parentId: moda.id,
        order: 1
      }
    });
    console.log('Created category Haine:', haine.id);
  } else {
    console.log('Category Haine already exists:', haine.id);
  }

  // 3. Ensure subcategory "Joma" exists under Haine
  let joma = await prisma.category.findUnique({
    where: { slug: 'joma' }
  });

  if (!joma) {
    joma = await prisma.category.create({
      data: {
        name: 'Joma',
        slug: 'joma',
        description: 'Produse oficiale Joma Sport: tricouri, pantaloni, hanorace, jachete, echipamente sportive și accesorii.',
        parentId: haine.id,
        order: 1
      }
    });
    console.log('Created subcategory Joma under Haine:', joma.id);
  } else {
    // Ensure parentId is haine.id
    if (joma.parentId !== haine.id) {
      joma = await prisma.category.update({
        where: { id: joma.id },
        data: { parentId: haine.id }
      });
      console.log('Updated subcategory Joma parent to Haine:', joma.id);
    } else {
      console.log('Subcategory Joma already exists under Haine:', joma.id);
    }
  }

  // 4. Ensure "Treninguri Joma Personalizabile" exists under Sport, Grădină & Camping
  const sport = await prisma.category.findUnique({
    where: { slug: 'sport-outdoor' }
  });

  let treninguriJoma = await prisma.category.findUnique({
    where: { slug: 'treninguri-joma' }
  });

  if (!treninguriJoma) {
    treninguriJoma = await prisma.category.create({
      data: {
        name: 'Treninguri Joma Personalizabile',
        slug: 'treninguri-joma',
        description: 'Treninguri oficiale Joma pentru cluburi de fotbal, academii și echipe sportive. Preț la cerere, minim 10 comenzi cu personalizare completă.',
        parentId: sport ? sport.id : null,
        order: 1
      }
    });
    console.log('Created category Treninguri Joma Personalizabile:', treninguriJoma.id);
  } else {
    console.log('Category Treninguri Joma already exists:', treninguriJoma.id);
  }

  console.log('\n=== CATEGORY SETUP COMPLETE ===');
  console.log(`Haine ID: ${haine.id} (slug: ${haine.slug})`);
  console.log(`Joma ID: ${joma.id} (slug: ${joma.slug})`);
  console.log(`Treninguri Joma ID: ${treninguriJoma.id} (slug: ${treninguriJoma.slug})`);
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

