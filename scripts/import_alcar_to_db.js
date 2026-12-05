const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const VENDOR_ID = 'cmuul4drh0002qmgwo3xxew3l'; // TOPinStock official vendor
const SCRAPED_FILE = path.join(__dirname, 'alcar_catalog_scraped.json');

const CATEGORY_IDS = {
  'jante-alcar': 'cmx1e7c6i0003rhilrjop9qqf',
  'anvelope-alcar': 'cmx1e7ce00005rhil5n8cc6bn',
  'roti-complete-alcar': 'cmx1e7clh0007rhiljq0gafc1',
  'senzori-tpms-alcar': 'cmx1e7csy0009rhilkystat2d',
};

const BRAND_PATTERNS = [
  { regex: /\bALCAR\s+STAHLRAD\b/i, name: 'ALCAR Stahlrad' },
  { regex: /\bDOTZ\s*4x4\b/i, name: 'DOTZ 4x4' },
  { regex: /\bDEZENT\b/i, name: 'DEZENT' },
  { regex: /\bDOTZ\b/i, name: 'DOTZ' },
  { regex: /\bAEZ\b/i, name: 'AEZ' },
  { regex: /\bALCAR\b/i, name: 'ALCAR' },
  { regex: /\bAC[EÉ]LFELNI\b/i, name: 'ALCAR Stahlrad' },
  { regex: /\bDOUBLE\s*STAR\b/i, name: 'DOUBLESTAR' },
  { regex: /\bNEXEN\b/i, name: 'NEXEN' },
  { regex: /\bSAILUN\b/i, name: 'Sailun' },
  { regex: /\bROADX\b/i, name: 'ROADX' },
  { regex: /\bKUMHO\b/i, name: 'Kumho' },
  { regex: /\bLASSA\b/i, name: 'Lassa' },
  { regex: /\bGT\s*RADIAL\b/i, name: 'GT RADIAL' },
  { regex: /\bFALKEN\b/i, name: 'Falken' },
  { regex: /\bWESTLAKE\b/i, name: 'Westlake' },
  { regex: /\bCEAT\b/i, name: 'Ceat' },
  { regex: /\bGOODRIDE\b/i, name: 'GOODRIDE' },
  { regex: /\bTRIANGLE\b/i, name: 'TRIANGLE' },
  { regex: /\bGITI\b/i, name: 'GITI' },
  { regex: /\bDUNLOP\b/i, name: 'Dunlop' },
  { regex: /\bLANVIGATOR\b/i, name: 'Lanvigator' },
  { regex: /\bMICHELIN\b/i, name: 'MICHELIN' },
  { regex: /\bBRIDGESTONE\b/i, name: 'Bridgestone' },
  { regex: /\bJINYU\b/i, name: 'Jinyu' },
  { regex: /\bNOKIAN\b/i, name: 'Nokian' },
  { regex: /\bYOKOHAMA\b/i, name: 'Yokohama' },
  { regex: /\bCONTINENTAL\b/i, name: 'Continental' },
  { regex: /\bPIRELLI\b/i, name: 'Pirelli' },
  { regex: /\bSENTURY\b/i, name: 'Sentury' },
  { regex: /\bSUMITOMO\b/i, name: 'Sumitomo' },
];

const CAR_MAKES = [
  'Dacia', 'Renault', 'Volkswagen', 'VW', 'Audi', 'BMW', 'Mercedes', 'Skoda',
  'Ford', 'Opel', 'Toyota', 'Hyundai', 'Kia', 'Suzuki', 'Nissan', 'Peugeot',
  'Citroen', 'Fiat', 'Volvo', 'Seat', 'Mazda', 'Honda', 'Jeep', 'Land Rover',
  'Mitsubishi', 'Subaru', 'Porsche', 'Tesla', 'Mini', 'Lexus', 'Alfa Romeo',
  'Duster', 'Logan', 'Sandero', 'Spring', 'Jogger', 'Dokker', 'Lodgy'
];

const BRAND_DESCRIPTIONS = {
  'DEZENT': 'DEZENT (parte a grupului german-austriac ALCAR) îmbină designul modern, protecția avansată împotriva coroziunii (vopsire SRC rezistentă iarna) și omologarea europeană ECE/TÜV cu un raport calitate-preț excelent.',
  'AEZ': 'AEZ este brandul premium al grupului ALCAR, recunoscut pentru jantele din aliaj cu design sofisticat, precizie de fabricație germană și certificări ECE/TÜV pentru autoturisme premium, SUV-uri și mașini electrice.',
  'DOTZ': 'DOTZ (ALCAR Group) reprezintă stilul dinamic, sportiv și agresiv, oferind jante din aliaj construite pentru performanță, rezistență structurală ridicată și un aspect vizual distinctiv.',
  'DOTZ 4x4': 'DOTZ 4x4 (ALCAR Group) dezvoltă jante ranforsate special pentru vehicule off-road, pick-up-uri și SUV-uri de teren greu, testate pentru sarcini mari.',
  'ALCAR Stahlrad': 'ALCAR Stahlrad este liderul european în producția de jante din oțel (tablă) fabricate la standarde de echipare originală OE, ideale pentru rezistență maximă în sezonul rece și drumuri dificile.',
  'ALCAR': 'ALCAR Wheelbase este unul dintre cei mai mari producători și distribuitori europeni de jante auto, roți complete și sisteme TPMS de monitorizare a presiunii, cu certificări TÜV, ECE și RAR.',
};

function slugify(str, suffix) {
  const base = str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 75);
  return `${base}-${suffix}`;
}

function classifyProduct(item) {
  const cat = (item.emagCategory || '').toLowerCase();
  const title = (item.title || '').toLowerCase();

  if (cat.includes('anvelop') || /^anvelop[aă]/i.test(title)) {
    return 'anvelope-alcar';
  }
  if (cat.includes('roti complete') || cat.includes('roți complete') || /^roat[aă]\s+complet/i.test(title)) {
    return 'roti-complete-alcar';
  }
  if (
    cat.includes('echipamente') ||
    cat.includes('service roti') ||
    cat.includes('tuning') ||
    /\b(tpms|senzor|valv[aă]|prezon|piuli[tț][aă]|capac)\b/i.test(title)
  ) {
    return 'senzori-tpms-alcar';
  }
  return 'jante-alcar';
}

function extractBrand(title) {
  for (const b of BRAND_PATTERNS) {
    if (b.regex.test(title)) return b.name;
  }
  return 'ALCAR';
}

function extractSpecs(title, catKey) {
  const attrs = {
    Distribuitor: 'TOPinStock Oficial',
    'Furnizor Catalog': 'ALCAR România',
    Stare: 'Nou',
    'Garanție': '24 luni',
    Omologare: 'Certificat european TÜV / ECE',
  };

  const brand = extractBrand(title);
  attrs.Brand = brand;

  // Diametru
  const dimMatch = title.match(/\b(\d{1,2}(?:[.,]\d)?)\s*[xX*]\s*(\d{2})\b/);
  const rMatch = title.match(/\bR\s*(\d{2})\b/i);
  const inchStandalone = title.match(/\b(13|14|15|16|17|18|19|20|21|22)\s*(?:inch|")?\s+\d\s*[xX]\s*\d{2,3}/i);

  let diameterInch = null;
  if (dimMatch) {
    attrs['Lățime Jantă'] = `${dimMatch[1]}J`;
    diameterInch = `${dimMatch[2]} inch`;
  } else if (rMatch) {
    diameterInch = `${rMatch[1]} inch (R${rMatch[1]})`;
  } else if (inchStandalone) {
    diameterInch = `${inchStandalone[1]} inch`;
  }
  if (diameterInch) attrs['Diametru Roată'] = diameterInch;

  // PCD (e.g. 4x100, 5x112, 5x114.3, 6x139.7)
  const pcdMatch = title.match(/\b([456])\s*[xX]\s*(98|100|105|108|110|112|114[.,]?3|115|118|120|127|130|139[.,]?7|150|160)\b/);
  if (pcdMatch) {
    attrs['Prindere Prezoane (PCD)'] = `${pcdMatch[1]}x${pcdMatch[2]}`;
  }

  // ET (Offset)
  const etMatch = title.match(/\bET\s*[-:]?\s*(\d{1,2}(?:[.,]\d)?)\b/i);
  if (etMatch) {
    attrs['Offset (ET)'] = `ET ${etMatch[1]}`;
  }

  // Butuc central (CB / ML)
  const cbMatch = title.match(/\b(?:ML|CB|DIA)\s*(\d{2}(?:[.,]\d)?)\b/i);
  if (cbMatch) {
    attrs['Diametru Butuc (CB)'] = `${cbMatch[1]} mm`;
  }

  // Tire dimensions (e.g. 205/55R16 or 205/55 R16)
  const tireMatch = title.match(/\b(\d{3}\s*\/\s*\d{2}\s*R?\s*\d{2})\b/i);
  if (tireMatch) {
    attrs['Dimensiune Anvelopă'] = tireMatch[1].replace(/\s+/g, ' ').toUpperCase();
  }

  // Tire season
  if (catKey === 'anvelope-alcar' || catKey === 'roti-complete-alcar') {
    if (/iarn[aă]|winter|snow|dw02|frost/i.test(title)) attrs['Sezon'] = 'Iarnă';
    else if (/all\s*-?\s*season|4\s*season/i.test(title)) attrs['Sezon'] = 'All-Season';
    else if (/var[aă]|summer/i.test(title)) attrs['Sezon'] = 'Vară';
  }

  // Wheel material
  if (catKey === 'jante-alcar') {
    if (/o[tț]el|stahlrad|tabl[aă]|ac[eé]lf/i.test(title)) {
      attrs['Material'] = 'Oțel (Tablă)';
    } else if (/hybrid/i.test(title)) {
      attrs['Material'] = 'Hibrid Oțel';
    } else {
      attrs['Material'] = 'Aliaj ușor (Aluminiu)';
    }
  }

  // Color extraction
  const colors = [];
  if (/negru|black|nero|dark/i.test(title)) colors.push('Negru');
  if (/argintiu|silver|grafit|gri|grey|graphite|gunmetal|antracit|anthracite/i.test(title)) colors.push('Argintiu / Gri');
  if (/bronz|bronze/i.test(title)) colors.push('Bronz');
  if (colors.length > 0) attrs['Culoare / Finisaj'] = colors[0];

  // Vehicle compatibility hints
  const compatible = CAR_MAKES.filter((m) => new RegExp(`\\b${m}\\b`, 'i').test(title));
  if (compatible.length > 0) {
    attrs['Compatibilitate Auto'] = [...new Set(compatible)].join(', ');
  }

  // Search keywords so internal search hits "roti pentru masina" / "jante" / "anvelope"
  attrs['Cuvinte cheie'] = 'roti pentru masina, jante auto, anvelope auto, alcar, echipare auto';

  const sizes = [];
  if (diameterInch) sizes.push(diameterInch.split(' ')[0] + '"');
  if (attrs['Prindere Prezoane (PCD)']) sizes.push(attrs['Prindere Prezoane (PCD)']);

  return { attrs, colors, sizes };
}

function buildDescription(item, catKey, specs) {
  const { attrs } = specs;
  const brand = attrs.Brand;
  const brandInfo =
    BRAND_DESCRIPTIONS[brand] ||
    `${brand} oferă componente auto testate și certificate la standarde europene stricte de siguranță și performanță.`;

  let categoryContext = '';
  if (catKey === 'jante-alcar') {
    categoryContext = `Produsul <strong>${item.title}</strong> face parte din gama oficială de jante și roți pentru mașină distribuită de <strong>ALCAR România</strong>. Proiectată pentru siguranță maximă, echilibru dinamic și potrivire precisă conform specificațiilor producătorului auto, această jantă este ideală atât pentru echiparea de sezon, cât și pentru upgrade estetic și funcțional.`;
  } else if (catKey === 'anvelope-alcar') {
    categoryContext = `Anvelopa <strong>${item.title}</strong> din selecția oficială <strong>ALCAR</strong> asigură aderență optimă, distanță redusă de frânare și stabilitate excelentă pe carosabil uscat, umed sau acoperit cu zăpadă, în funcție de sezonul dedicat.`;
  } else if (catKey === 'roti-complete-alcar') {
    categoryContext = `Setul de roată completă <strong>${item.title}</strong> (jantă + anvelopă gata asamblate și echilibrate) din catalogul <strong>ALCAR</strong> îți oferă o soluție rapidă și sigură pentru schimbarea roților mașinii, economisind timp și costuri la vulcanizare.`;
  } else {
    categoryContext = `Accesoriul auto <strong>${item.title}</strong> din gama <strong>ALCAR</strong> este destinat monitorizării precise a presiunii în anvelope (TPMS) și montajului sigur al roților pe autoturism.`;
  }

  const specRows = Object.entries(attrs)
    .filter(([k]) => !['Cuvinte cheie', 'Distribuitor'].includes(k))
    .map(([k, v]) => `<li><strong>${k}:</strong> ${v}</li>`)
    .join('\n  ');

  return `<h3>${item.title}</h3>
<p>${categoryContext}</p>
<p>${brandInfo}</p>

<h4>Specificații tehnice și detalii produs:</h4>
<ul>
  ${specRows}
</ul>

<h4>Avantaje la comanda pe TOPinStock.ro:</h4>
<ul>
  <li><strong>Produs nou, 100% original:</strong> Furnizat cu factură fiscală și garanție de conformitate 24 luni.</li>
  <li><strong>Omologare și siguranță:</strong> Respectă normele europene în vigoare pentru utilizare rutieră.</li>
  <li><strong>Livrare rapidă prin curier:</strong> Expediere națională sigură direct la adresă sau service auto, cu ambalare protectivă pentru roți și jante.</li>
  <li><strong>Retur garantat 30 de zile:</strong> Cumpărătură fără griji, cu verificare ușoară a compatibilității.</li>
</ul>

<p>Comandă acum <strong>${item.title}</strong> de pe <strong>TOPinStock.ro</strong> — soluția ta completă pentru roți, jante și anvelope auto!</p>`;
}

async function runImport() {
  if (!fs.existsSync(SCRAPED_FILE)) {
    console.error('Scraped file not found:', SCRAPED_FILE);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(SCRAPED_FILE, 'utf8'));
  const items = Object.values(raw.productsById || {});
  console.log(`Loaded ${items.length} scraped ALCAR products.`);

  // Check existing ALCAR SKUs & all existing slugs in DB to avoid any collision
  const [existingAlcar, allSlugs] = await Promise.all([
    prisma.product.findMany({
      where: { sku: { startsWith: 'ALCAR-' } },
      select: { id: true, sku: true },
    }),
    prisma.product.findMany({
      select: { slug: true },
    }),
  ]);
  const existingBySku = new Map(existingAlcar.map((e) => [e.sku, e.id]));
  const usedSlugs = new Set(allSlugs.map((s) => s.slug));
  console.log(`Existing ALCAR products in DB: ${existingBySku.size} | Total existing slugs: ${usedSlugs.size}`);

  const stats = {
    created: 0,
    updated: 0,
    errors: 0,
    byCategory: {
      'jante-alcar': 0,
      'anvelope-alcar': 0,
      'roti-complete-alcar': 0,
      'senzori-tpms-alcar': 0,
    },
  };

  const toCreate = [];
  const toUpdate = [];

  for (const item of items) {
    const catKey = classifyProduct(item);
    const categoryId = CATEGORY_IDS[catKey];
    stats.byCategory[catKey]++;

    const sku = `ALCAR-${item.emagId}`;
    let slug = slugify(item.title, item.emagId);
    if (!existingBySku.has(sku) && usedSlugs.has(slug)) {
      slug = `${slug}-alcar-${item.emagId}`;
    }
    usedSlugs.add(slug);

    const specs = extractSpecs(item.title, catKey);
    const description = buildDescription(item, catKey, specs);

    const price = Number(item.price);
    const originalPrice = item.oldPrice && item.oldPrice > price ? Number(item.oldPrice) : null;
    const discountPercentage =
      originalPrice && originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : null;

    const dataPayload = {
      vendorId: VENDOR_ID,
      categoryId,
      title: item.title,
      slug,
      description,
      price,
      originalPrice,
      discountPercentage,
      stock: 40,
      sku,
      images: JSON.stringify([item.image]),
      sizes: JSON.stringify(specs.sizes),
      colors: JSON.stringify(specs.colors),
      attributes: JSON.stringify(specs.attrs),
      rating: item.rating || 4.8,
      reviewsCount: item.reviewsCount || 0,
      isPublished: true,
    };

    if (existingBySku.has(sku)) {
      toUpdate.push({ id: existingBySku.get(sku), data: dataPayload });
    } else {
      toCreate.push(dataPayload);
    }
  }

  console.log(`Prepared ${toCreate.length} new products to insert and ${toUpdate.length} existing to update.`);

  // Fast batch insert in chunks of 250
  const CHUNK = 250;
  for (let i = 0; i < toCreate.length; i += CHUNK) {
    const chunk = toCreate.slice(i, i + CHUNK);
    try {
      const res = await prisma.product.createMany({
        data: chunk,
        skipDuplicates: true,
      });
      stats.created += res.count;
      console.log(`Inserted batch ${Math.floor(i / CHUNK) + 1}/${Math.ceil(toCreate.length / CHUNK)}: +${res.count} (Total created: ${stats.created})`);
    } catch (err) {
      stats.errors += chunk.length;
      console.error('Batch insert error:', err.message);
    }
  }

  // Update existing if any (chunks of 10)
  for (let i = 0; i < toUpdate.length; i += 10) {
    const chunk = toUpdate.slice(i, i + 10);
    await Promise.all(
      chunk.map(async (u) => {
        try {
          await prisma.product.update({ where: { id: u.id }, data: u.data });
          stats.updated++;
        } catch (err) {
          stats.errors++;
        }
      })
    );
  }

  console.log('\nIMPORT COMPLETE:', JSON.stringify(stats, null, 2));
}

runImport()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
