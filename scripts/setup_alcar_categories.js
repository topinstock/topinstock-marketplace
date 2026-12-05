const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupCategories() {
  const ARTICOLE_AUTO_ID = 'cmvaeejt900cmksv9t8r58woe';

  const parentCat = await prisma.category.upsert({
    where: { slug: 'alcar' },
    update: {
      name: 'ALCAR — Jante, Anvelope & Roți Auto',
      description:
        'Catalog oficial ALCAR România pe TOPinStock: jante din aliaj (AEZ, DOTZ, DEZENT), jante oțel ALCAR Stahlrad, anvelope auto, roți complete și senzori presiune TPMS.',
      parentId: ARTICOLE_AUTO_ID,
      order: 1,
    },
    create: {
      name: 'ALCAR — Jante, Anvelope & Roți Auto',
      slug: 'alcar',
      description:
        'Catalog oficial ALCAR România pe TOPinStock: jante din aliaj (AEZ, DOTZ, DEZENT), jante oțel ALCAR Stahlrad, anvelope auto, roți complete și senzori presiune TPMS.',
      parentId: ARTICOLE_AUTO_ID,
      order: 1,
    },
  });

  console.log('Parent category ready:', parentCat.id, parentCat.slug);

  const subcats = [
    {
      slug: 'jante-alcar',
      name: 'Jante Auto Aliaj & Oțel ALCAR',
      description:
        'Jante aliaj DEZENT, DOTZ, AEZ și jante oțel ALCAR Stahlrad pentru orice model auto (Dacia, Renault, VW, BMW, Audi, Mercedes, Ford).',
      order: 1,
    },
    {
      slug: 'anvelope-alcar',
      name: 'Anvelope Auto ALCAR',
      description:
        'Anvelope de iarnă, vară și all-season din oferta ALCAR pentru autoturisme, SUV-uri și autoutilitare.',
      order: 2,
    },
    {
      slug: 'roti-complete-alcar',
      name: 'Roți Complete Auto ALCAR',
      description:
        'Seturi de roți complete jantă + anvelopă gata de montaj pe mașină, echilibrate și omologate RAR/TÜV.',
      order: 3,
    },
    {
      slug: 'senzori-tpms-alcar',
      name: 'Senzori Presiune TPMS & Accesorii Roți',
      description:
        'Senzori TPMS de monitorizare presiune roți ALCAR și accesorii dedicate pentru montaj și întreținere roți auto.',
      order: 4,
    },
  ];

  const createdSubcats = {};
  for (const sub of subcats) {
    const rec = await prisma.category.upsert({
      where: { slug: sub.slug },
      update: {
        name: sub.name,
        description: sub.description,
        parentId: parentCat.id,
        order: sub.order,
      },
      create: {
        name: sub.name,
        slug: sub.slug,
        description: sub.description,
        parentId: parentCat.id,
        order: sub.order,
      },
    });
    createdSubcats[sub.slug] = rec.id;
    console.log('Subcategory ready:', rec.id, rec.slug);
  }

  console.log('\nSummary of IDs:', JSON.stringify({ alcar: parentCat.id, ...createdSubcats }, null, 2));
}

setupCategories()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
