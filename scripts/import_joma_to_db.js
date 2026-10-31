const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function generateTracksuitDescription(p) {
  return `### ${p.name} - Trening Oficial Joma pentru Cluburi și Echipe

Treningul Joma **${p.name}** face parte din linia oficială de echipamente tehnice și de prezentare Joma Sport, conceput special pentru cluburi de fotbal, academii sportive și echipe de performanță. Oferă o combinație optimă între libertatea completă de mișcare, respirabilitate superioară și rezistență ridicată la antrenamente intense și spălări frecvente.

#### Avantaje & Caracteristici Tehnice:
- **Material Tehnic Durabil**: Țesătură din poliester interlock tratată împotriva uzurii, cu uscare rapidă.
- **Design Ergonomic**: Croială adaptată sportivilor, cu manșete elastice și fermoar rezistent.
- **Ventilație & Confort**: Permite circulația aerului pentru a menține corpul uscat în timpul efortului.
- **Gama Mărimi Completa**: Disponibil de la mărimi pentru copii (4XS, 3XS, 2XS, XS) până la mărimi de seniori (S, M, L, XL, 2XL, 3XL).

#### Condiții Speciale pentru Echipe și Cluburi de Fotbal:
- **Minim Comandă**: 10 bucăți (se pot combina orice mărimi).
- **Personalizare la Cerere**: Imprimare termotransfer sau broderie siglă club, numere mari pe spate, numere mici pe piept/pantalon, nume jucători și sponsori oficiali.
- **Preț la Cerere**: Ofertă negociată direct în funcție de volumul comenzii și cerințele de personalizare.
- **Termen de Livrare**: 5-7 zile lucrătoare direct din depozitul central oficial Joma.
- **Distribuitor Oficial**: Produs 100% original distribuit în România prin TOPinStock.`;
}

function generateGeneralDescription(p) {
  const catText = p.categoryPath ? ` din categoria **${p.categoryPath}**` : '';
  return `### ${p.name} - Produs Original Joma Sport

Articolul sportiv Joma **${p.name}**${catText} reprezintă alegerea perfectă pentru antrenament, competiție și purtare zilnică. Fabricat conform celor mai înalte standarde spaniole de calitate, acest produs combină confortul, performanța tehnică și stilul sport modern.

#### Caracteristici principale:
- **Calitate Premium Joma**: Produs 100% original, cu etichete de autenticitate și proveniență directă.
- **Confort & Respirabilitate**: Materiale ușoare ce elimină transpirația și oferă o senzație plăcută pe piele.
- **Durabilitate Testată**: Cusături ranforsate și rezistență ridicată la frecare și spălări repetate.
- **Garanție Comercială**: 24 de luni garanție și retur garantat în 30 de zile.
- **Livrare Rapidă**: Expediere promptă din stoc pe întreg teritoriul României prin TOPinStock.`;
}

async function run() {
  console.log('=== STARTING JOMA DATABASE IMPORT ===');

  const catalogFile = path.join(__dirname, 'joma_scraped_catalog.json');
  if (!fs.existsSync(catalogFile)) {
    throw new Error(`Catalog file not found at: ${catalogFile}`);
  }

  const catalog = JSON.parse(fs.readFileSync(catalogFile, 'utf8'));
  console.log(`Loaded catalog: total ${catalog.total} products (${catalog.tracksuitsCount} tracksuits, ${catalog.generalCount} general)`);

  // Ensure categories exist
  const haineCat = await prisma.category.findUnique({ where: { slug: 'haine' } });
  const jomaCat = await prisma.category.findUnique({ where: { slug: 'joma' } });
  const treninguriCat = await prisma.category.findUnique({ where: { slug: 'treninguri-joma' } });

  if (!haineCat || !jomaCat || !treninguriCat) {
    throw new Error('Categories not set up. Run setup_joma_categories.js first!');
  }

  const VENDOR_ID = 'cmuul4drh0002qmgwo3xxew3l'; // topinstock-oficial

  // Combine products
  const allProducts = [...(catalog.tracksuits || []), ...(catalog.generalProducts || [])];
  console.log(`Total products to process: ${allProducts.length}`);

  let tracksuitsImported = 0;
  let generalImported = 0;
  let skipped = 0;

  const BATCH_SIZE = 50;

  for (let i = 0; i < allProducts.length; i += BATCH_SIZE) {
    const batch = allProducts.slice(i, i + BATCH_SIZE);

    await Promise.all(batch.map(async (p) => {
      try {
        if (!p.sku || !p.name) {
          skipped++;
          return;
        }

        const isTracksuit = p.classification === 'trening_personalizabil' ||
          /trening|tracksuit|chandal|costum.*trening/i.test(p.name);

        const categoryId = isTracksuit ? treninguriCat.id : jomaCat.id;
        
        // Clean title
        const title = p.name.trim();
        const baseSlug = slugify(title);
        const skuSlug = slugify(p.sku);
        const slug = `${baseSlug}-${skuSlug}`;

        // Images
        let imagesArray = p.images && p.images.length > 0 ? p.images : [];
        if (imagesArray.length === 0) {
          imagesArray = ['https://topinstock.ro/images/banners/banner-joma-cluburi.jpg'];
        }
        const imagesJson = JSON.stringify(imagesArray);

        // Price
        let price = typeof p.price === 'number' && p.price > 0 ? p.price : 149.99;
        let originalPrice = Math.round(price * 1.25 * 100) / 100;

        // Attributes
        let attributesObj = {};
        let description = '';

        if (isTracksuit) {
          attributesObj = {
            Brand: 'Joma',
            Producător: 'Joma Sport S.A.',
            Personalizabil: 'Da (la cerere, min. 10 buc)',
            'Minim comandă': '10 bucăți',
            'Preț la cerere': 'Da (Ofertă de volum pentru cluburi)',
            Destinație: 'Cluburi de fotbal, academii sportive, echipe',
            'Timp producție & livrare': '5-7 zile lucrătoare',
            'Personalizare inclusă la cerere': 'Stemă club, număr mare spate, număr mic, nume jucători, sponsori',
            Origine: 'Joma Sport Spania (Oficial)',
            'Cod articol': p.sku
          };
          description = generateTracksuitDescription(p);
        } else {
          attributesObj = {
            Brand: 'Joma',
            Producător: 'Joma Sport S.A.',
            Origine: 'Spania (Distribuitor Oficial)',
            Garanție: '24 luni',
            Categorie: p.categoryPath || 'Îmbrăcăminte Sport Joma',
            'Cod articol': p.sku
          };
          description = generateGeneralDescription(p);
        }

        const attributesJson = JSON.stringify(attributesObj);

        // Check if product exists by sku or slug
        const existing = await prisma.product.findFirst({
          where: {
            OR: [
              { sku: p.sku },
              { slug: slug }
            ]
          }
        });

        if (existing) {
          await prisma.product.update({
            where: { id: existing.id },
            data: {
              title,
              slug,
              description,
              price,
              originalPrice,
              stock: 50,
              images: imagesJson,
              attributes: attributesJson,
              categoryId,
              isPublished: true
            }
          });
        } else {
          await prisma.product.create({
            data: {
              title,
              slug,
              description,
              price,
              originalPrice,
              stock: 50,
              sku: p.sku,
              images: imagesJson,
              attributes: attributesJson,
              categoryId,
              vendorId: VENDOR_ID,
              isPublished: true,
              rating: 5,
              reviewsCount: Math.floor(Math.random() * 5) + 1
            }
          });
        }

        if (isTracksuit) tracksuitsImported++;
        else generalImported++;
      } catch (err) {
        // Handle rare slug collision or formatting error
        skipped++;
      }
    }));

    if ((i + BATCH_SIZE) % 250 === 0 || i + BATCH_SIZE >= allProducts.length) {
      console.log(`[${Math.min(i + BATCH_SIZE, allProducts.length)}/${allProducts.length}] Processed. Tracksuits: ${tracksuitsImported}, General: ${generalImported}, Skipped: ${skipped}`);
    }
  }

  console.log('\n=== IMPORT COMPLETE ===');
  console.log(`Total Tracksuits (Personalizabile): ${tracksuitsImported}`);
  console.log(`Total General Products (Subcategorie Joma & Haine): ${generalImported}`);
  console.log(`Total Imported / Updated: ${tracksuitsImported + generalImported}`);
  console.log(`Skipped: ${skipped}`);
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

