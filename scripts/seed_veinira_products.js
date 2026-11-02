const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');
const path = require('path');

const PRODUCTS_DATA = [
  {
    sku: 'VEI-COL-10X25-BLK',
    title: 'Șampon colorant fără amoniac Veinira, Negru, plicuri 10 x 25 ml',
    slug: 'sampon-colorant-fara-amoniac-veinira-negru-plicuri-10-x-25ml',
    price: 69,
    originalPrice: 123,
    discountPercentage: 44,
    stock: 85,
    colors: ['Negru'],
    sizes: ['10 x 25 ml'],
    categorySlug: 'vopsele-de-par',
    images: [
      '/images/veinira/sampon-colorant-veinira-negru.jpg',
      '/images/veinira/sampon-colorant-negru-barbati-par-si-barba.jpg',
      '/images/veinira/sampon-colorant-veinira-trei-nuante.jpg',
      '/images/veinira/sampon-colorant-din-plante-naturale.jpg',
      'https://www.veinira.ro/img/sampon-colorant-veinira-negru.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Șampon colorant / Vopsea de păr fără amoniac',
      'Nuanță': 'Negru Natural',
      'Format': 'Cutie cu 10 plicuri x 25 ml (250 ml total)',
      'Timp de acțiune': '5 - 10 minute',
      'Durabilitate': 'Până la 3-4 săptămâni',
      'Compoziție': '100% extracte naturale din plante, fără amoniac',
      'Destinație': 'Păr, barbă și sprâncene (Bărbați și Femei)',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Șampon colorant fără amoniac Veinira – Nuanța Negru Natural (10 x 25 ml)</h3>
<p><strong>Soluția 3-în-1 completă pentru păr, barbă și sprâncene:</strong> formulat din ingrediente 100% naturale din plante, șamponul colorant Veinira acoperă în totalitate firele albe de păr în doar 5-10 minute, fără a ataca sau usca scalpul.</p>

<h4>Beneficii principale:</h4>
<ul>
  <li><strong>Fără amoniac sau substanțe chimice dure:</strong> Nu provoacă usturimi, iritații sau mirosuri chimice înțepătoare.</li>
  <li><strong>Acoperire 100% a părului grizonat:</strong> Oferă o culoare neagră intensă, profundă și naturală.</li>
  <li><strong>Acțiune ultra-rapidă:</strong> Aplicare extrem de ușoară, direct sub duș, exact ca un șampon obișnuit. În doar 5-10 minute părul redevine negru și plin de vitalitate.</li>
  <li><strong>Rezistență îndelungată:</strong> Culoarea se menține strălucitoare între 3 și 4 săptămâni.</li>
  <li><strong>Format economic și igienic:</strong> Cutia conține 10 plicuri individuale a câte 25 ml (250 ml total), gata dozate pentru 10 utilizări complete.</li>
</ul>

<h4>Mod de utilizare:</h4>
<ol>
  <li>Puneți mănușile de protecție.</li>
  <li>Stoarceți conținutul plicului într-un vas, amestecați și aplicați uniform pe părul umezit în prealabil.</li>
  <li>Masați delicat până când șamponul formează spumă și acoperă toate zonele dorite.</li>
  <li>Lăsați să acționeze timp de 5-10 minute.</li>
  <li>Clătiți bine cu apă călduță.</li>
</ol>`
  },
  {
    sku: 'VEI-COL-10X25-DKBRN',
    title: 'Șampon colorant fără amoniac Veinira, Șaten Închis, plicuri 10 x 25 ml',
    slug: 'sampon-colorant-fara-amoniac-veinira-saten-inchis-plicuri-10-x-25ml',
    price: 69,
    originalPrice: 123,
    discountPercentage: 44,
    stock: 65,
    colors: ['Șaten Închis'],
    sizes: ['10 x 25 ml'],
    categorySlug: 'vopsele-de-par',
    images: [
      '/images/veinira/sampon-colorant-veinira-saten-inchis.jpg',
      '/images/veinira/sampon-colorant-veinira-femei-saten.jpg',
      '/images/veinira/sampon-colorant-veinira-trei-nuante.jpg',
      '/images/veinira/sampon-colorant-din-plante-naturale.jpg',
      'https://www.veinira.ro/img/sampon-colorant-veinira-saten-inchis.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Șampon colorant / Vopsea de păr fără amoniac',
      'Nuanță': 'Șaten Închis (Dark Brown)',
      'Format': 'Cutie cu 10 plicuri x 25 ml (250 ml total)',
      'Timp de acțiune': '10 - 15 minute',
      'Durabilitate': 'Până la 3-4 săptămâni',
      'Compoziție': '100% extracte naturale din plante, fără amoniac',
      'Destinație': 'Păr, barbă și sprâncene (Bărbați și Femei)',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Șampon colorant fără amoniac Veinira – Nuanța Șaten Închis (10 x 25 ml)</h3>
<p>Creat special pentru persoanele care își doresc o nuanță caldă, bogată de șaten închis, cu reflexii naturale și fără efectul artificial de „vopsea tip cască”. Formula naturală din plante protejează fibra capilară și acoperă impecabil firele albe.</p>

<h4>Beneficii:</h4>
<ul>
  <li>Culoare naturală de șaten profund, strălucitoare și uniformă.</li>
  <li>0% amoniac, parabeni sau substanțe agresive.</li>
  <li>Previne uscarea părului și a scalpului prin formarea unei pelicule hidratante protectoare.</li>
  <li>Potrivit atât pentru părul femeilor, cât și pentru părul și barba bărbaților.</li>
  <li>Pachet cu 10 plicuri x 25 ml pentru utilizare facilă acasă.</li>
</ul>`
  },
  {
    sku: 'VEI-COL-10X25-LTBRN',
    title: 'Șampon colorant fără amoniac Veinira, Șaten Deschis, plicuri 10 x 25 ml',
    slug: 'sampon-colorant-fara-amoniac-veinira-saten-deschis-plicuri-10-x-25ml',
    price: 69,
    originalPrice: 123,
    discountPercentage: 44,
    stock: 55,
    colors: ['Șaten Deschis'],
    sizes: ['10 x 25 ml'],
    categorySlug: 'vopsele-de-par',
    images: [
      '/images/veinira/sampon-colorant-veinira-saten-deschis.jpg',
      '/images/veinira/par-saten-deschis-2.jpg',
      '/images/veinira/sampon-colorant-veinira-trei-nuante.jpg',
      '/images/veinira/sampon-colorant-din-plante-naturale.jpg',
      'https://www.veinira.ro/img/sampon-colorant-veinira-saten-deschis.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Șampon colorant / Vopsea de păr fără amoniac',
      'Nuanță': 'Șaten Deschis (Light Brown)',
      'Format': 'Cutie cu 10 plicuri x 25 ml (250 ml total)',
      'Timp de acțiune': '15 - 20 minute',
      'Durabilitate': 'Până la 3-4 săptămâni',
      'Compoziție': '100% extracte naturale din plante, fără amoniac',
      'Destinație': 'Păr și barbă (Bărbați și Femei)',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Șampon colorant fără amoniac Veinira – Nuanța Șaten Deschis (10 x 25 ml)</h3>
<p>Oferă părului tău o luminozitate caldă și un ton natural de castaniu / șaten deschis. Formula inovatoare pe bază de extracte vegetale oferă acoperire uniformă pe toată lungimea firului de păr, stimulând în același timp rezistența și strălucirea.</p>

<h4>De ce să alegi Veinira Șaten Deschis:</h4>
<ul>
  <li>Culoare radiantă și aspect mătăsos.</li>
  <li>Acoperire excelentă a firelor albe sau grizonate.</li>
  <li>Fără amoniac, fără usturimi la nivelul scalpului.</li>
  <li>10 plicuri individuale sigilate ermetic pentru prospețime maximă.</li>
</ul>`
  },
  {
    sku: 'VEI-FLA-200-BLK',
    title: 'Șampon colorant fără amoniac Veinira, Negru, flacon 200 ml cu pompiță',
    slug: 'sampon-colorant-fara-amoniac-veinira-negru-flacon-200-ml',
    price: 69,
    originalPrice: 123,
    discountPercentage: 44,
    stock: 90,
    colors: ['Negru'],
    sizes: ['200 ml'],
    categorySlug: 'vopsele-de-par',
    images: [
      '/images/veinira/sampon-colorant-veinira-flacon-negru.jpg',
      '/images/veinira/sampon-colorant-pentru-par-si-barba.jpg',
      '/images/veinira/rezultat-vopsire-inainte-dupa.jpg',
      '/images/veinira/sampon-colorant-veinira-3-flacoane.png',
      'https://www.veinira.ro/img/sampon-colorant-veinira-flacon-negru.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Șampon colorant / Vopsea de păr fără amoniac',
      'Nuanță': 'Negru (Black)',
      'Format': 'Flacon 200 ml cu pompiță dozatoare',
      'Timp de acțiune': '10 - 15 minute',
      'Durabilitate': 'Până la 4 săptămâni',
      'Compoziție': 'Extracte naturale din plante, 0% amoniac',
      'Destinație': 'Păr și barbă (Bărbați și Femei)',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Șampon colorant fără amoniac Veinira – Flacon 200 ml Negru</h3>
<p><strong>Dozare inteligentă și aplicare ultra-simplă:</strong> Flaconul de 200 ml include atât colorantul cât și revelatorul într-un sistem cu două compartimente și pompiță ergonomică, asigurând amestecul perfect la fiecare pompare.</p>

<h4>Avantaje:</h4>
<ul>
  <li>Gata de utilizare: doar apeși pompița și aplici direct pe păr sau barbă.</li>
  <li>Formulă fără amoniac: acoperă 100% părul alb în 10-15 minute fără miros înțepător.</li>
  <li>Flacon generos de 200 ml: suficient pentru multiple aplicări (până la 8-10 utilizări pentru păr scurt sau barbă).</li>
  <li>Rezistență de lungă durată, până la 4 săptămâni.</li>
</ul>`
  },
  {
    sku: 'VEI-FLA-200-DKBRN',
    title: 'Șampon colorant fără amoniac Veinira, Șaten Închis, flacon 200 ml cu pompiță',
    slug: 'sampon-colorant-fara-amoniac-veinira-saten-inchis-flacon-200-ml',
    price: 69,
    originalPrice: 123,
    discountPercentage: 44,
    stock: 75,
    colors: ['Șaten Închis'],
    sizes: ['200 ml'],
    categorySlug: 'vopsele-de-par',
    images: [
      '/images/veinira/sampon-colorant-veinira-flacon-satent-inchis.jpg',
      '/images/veinira/rezultat-vopsire-inainte-dupa.jpg',
      '/images/veinira/sampon-colorant-veinira-3-flacoane.png',
      'https://www.veinira.ro/img/sampon-colorant-veinira-flacon-satent-inchis.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Șampon colorant / Vopsea de păr fără amoniac',
      'Nuanță': 'Șaten Închis (Dark Brown)',
      'Format': 'Flacon 200 ml cu pompiță dozatoare',
      'Timp de acțiune': '15 - 20 minute',
      'Durabilitate': 'Până la 4 săptămâni',
      'Compoziție': 'Extracte naturale din plante, 0% amoniac',
      'Destinație': 'Păr și barbă (Bărbați și Femei)',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Șampon colorant fără amoniac Veinira – Flacon 200 ml Șaten Închis</h3>
<p>Formulat pentru o nuanță naturală de maro / șaten închis, plină de profunzime. Pompița dublă amestecă automat componentele în proporția ideală.</p>

<h4>Caracteristici:</h4>
<ul>
  <li>Culoare uniformă și reflexii bogate de șaten închis.</li>
  <li>Nutriție din plante: fortifică rădăcinile și reduce căderea părului.</li>
  <li>Fără risipă: folosești exact cantitatea de care ai nevoie la fiecare spălare.</li>
</ul>`
  },
  {
    sku: 'VEI-FLA-200-LTBRN',
    title: 'Șampon colorant fără amoniac Veinira, Șaten Deschis, flacon 200 ml cu pompiță',
    slug: 'sampon-colorant-fara-amoniac-veinira-saten-deschis-flacon-200-ml',
    price: 69,
    originalPrice: 123,
    discountPercentage: 44,
    stock: 70,
    colors: ['Șaten Deschis'],
    sizes: ['200 ml'],
    categorySlug: 'vopsele-de-par',
    images: [
      '/images/veinira/sampon-colorant-saten-deschis-200ml.jpg',
      '/images/veinira/rezultat-vopsire-inainte-dupa.jpg',
      '/images/veinira/sampon-colorant-veinira-3-flacoane.png',
      'https://www.veinira.ro/img/sampon-colorant-saten-deschis-200ml.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Șampon colorant / Vopsea de păr fără amoniac',
      'Nuanță': 'Șaten Deschis (Light Brown)',
      'Format': 'Flacon 200 ml cu pompiță dozatoare',
      'Timp de acțiune': '15 - 20 minute',
      'Durabilitate': 'Până la 4 săptămâni',
      'Compoziție': 'Extracte naturale din plante, 0% amoniac',
      'Destinație': 'Păr și barbă (Bărbați și Femei)',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Șampon colorant fără amoniac Veinira – Flacon 200 ml Șaten Deschis</h3>
<p>O nuanță deschisă și luminoasă, perfectă pentru părul șaten sau castaniu deschis. Acoperire excelentă și aspect mătăsos încă de la prima spălare.</p>`
  },
  {
    sku: 'VEI-NUANT-BLD-200',
    title: 'Șampon nuanțator profesional Veinira (Violet) anti-îngălbenire păr blond, 200 ml',
    slug: 'sampon-nuantator-profesional-violet-veinira-par-blond-200-ml',
    price: 49,
    originalPrice: 103,
    discountPercentage: 52,
    stock: 80,
    colors: ['Violet'],
    sizes: ['200 ml'],
    categorySlug: 'vopsele-de-par',
    images: [
      '/images/veinira/sampon-nuantator-veinira.jpg',
      '/images/veinira/sampon-nuantator.jpg',
      '/images/veinira/nuantare-par-inainte-dupa.jpg',
      'https://www.veinira.ro/img/sampon-nuantator-veinira.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Șampon nuanțator profesional / Toner anti-îngălbenire',
      'Nuanță': 'Violet (Silver / Anti-Yellow)',
      'Format': 'Flacon 200 ml',
      'Destinat pentru': 'Păr blond, gri, argintiu, decolorat sau cu șuvițe',
      'Efect': 'Elimină reflexiile galbene/arămii, redă tonul rece platinat',
      'Compoziție': 'Pigmenți violet de înaltă puritate, fără parabeni',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Șampon nuanțator profesional Veinira Violet pentru păr blond (200 ml)</h3>
<p>Special conceput pentru părul blond, decolorat, argintiu, cărunt sau cu șuvițe. Pigmenții violeti de înaltă puritate neutralizează instant reflexiile inestetice de galben și alamă, menținând un ton platinat, rece și luminos ca la salon.</p>

<h4>Beneficii:</h4>
<ul>
  <li>Efect imediat anti-yellow încă de la prima spălare.</li>
  <li>Hrănește firul de păr sensibilizat în urma decolorării.</li>
  <li>Menține nuanța de blond curată între vopsiri.</li>
</ul>`
  },
  {
    sku: 'VEI-OIL-BRD-60',
    title: 'Ulei pentru barbă pentru bărbați 60 ml – Ulei vegan nutritiv Veinira',
    slug: 'ulei-pentru-barba-pentru-barbati-60ml-ulei-vegan-veinira',
    price: 89,
    originalPrice: 120,
    discountPercentage: 26,
    stock: 60,
    colors: ['Transparent'],
    sizes: ['60 ml'],
    categorySlug: 'ingrijire-personala',
    images: [
      '/images/veinira/ulei-barba-1.jpg',
      '/images/veinira/ulei-barba-2.jpg',
      '/images/veinira/ulei-barba-3.jpg',
      'https://www.veinira.ro/img/ulei-barba-1.jpg'
    ],
    attributes: {
      Brand: 'Veinira',
      'Tip Produs': 'Ulei nutritiv pentru îngrijirea bărbii',
      'Format': 'Flacon 60 ml cu pipetă / picurător',
      'Compoziție': '100% Vegan, uleiuri naturale presate la rece',
      'Destinație': 'Îngrijire barbă și piele bărbați',
      'Efect': 'Înmoaie firul de păr, hidratează pielea, combate iritațiile',
      'Origine': 'Magazin Oficial Veinira',
      'Distribuitor': 'TOPinStock Oficial',
      'Garanție': '24 luni'
    },
    description: `<h3>Ulei vegan nutritiv pentru barbă Veinira (60 ml)</h3>
<p>Formulă 100% vegană bazată pe uleiuri esențiale pure. Înmoaie și disciplinează cele mai aspre fire de păr facial, în timp ce calmează și hrănește pielea de sub barbă, prevenind descuamarea și mâncărimile.</p>`
  }
];

async function syncVeinira() {
  console.log('--- SYNCING VEINIRA PRODUCTS TO PRISMA ---');

  // 1. Get or create category Veinira
  let veiniraCat = await prisma.category.findFirst({
    where: { slug: 'veinira' }
  });

  const parentFrumusete = await prisma.category.findFirst({
    where: { slug: 'frumusete-ingrijire' }
  });

  if (!veiniraCat) {
    veiniraCat = await prisma.category.create({
      data: {
        name: 'Veinira',
        slug: 'veinira',
        description: 'Produse oficiale Veinira: Șampoane colorante și vopsele de păr fără amoniac din extracte naturale din plante',
        parentId: parentFrumusete ? parentFrumusete.id : null,
      }
    });
    console.log(`Created category Veinira: ${veiniraCat.id}`);
  } else {
    console.log(`Found category Veinira: ${veiniraCat.id}`);
  }

  // Find Vopsele de par category
  const vopseleCat = await prisma.category.findFirst({
    where: { slug: 'vopsele-de-par' }
  });
  console.log('Vopsele de par category:', vopseleCat?.id);

  // Find Ingrijire personala category
  const ingrijireCat = await prisma.category.findFirst({
    where: { slug: 'ingrijire-personala' }
  });

  // Find vendor TOPinStock
  const vendor = await prisma.vendor.findFirst({
    where: { slug: 'topinstock-oficial' }
  });
  if (!vendor) throw new Error('Vendor topinstock-oficial not found!');
  console.log('Vendor:', vendor.id, vendor.storeName);

  // 2. Delete any old corrupted duplicates
  const deletedDups = await prisma.product.deleteMany({
    where: {
      id: 'cmvy2vslq0001107nw2e0rt6z'
    }
  });
  if (deletedDups.count > 0) {
    console.log('Deleted duplicate product cmvy2vslq0001107nw2e0rt6z');
  }

  // 3. Upsert all 8 products
  for (const pData of PRODUCTS_DATA) {
    const catId = pData.categorySlug === 'ingrijire-personala'
      ? (ingrijireCat ? ingrijireCat.id : veiniraCat.id)
      : (vopseleCat ? vopseleCat.id : veiniraCat.id);

    const existing = await prisma.product.findFirst({
      where: {
        OR: [
          { sku: pData.sku },
          { slug: pData.slug },
          { title: { contains: pData.sku, mode: 'insensitive' } },
          {
            AND: [
              { title: { contains: 'Veinira', mode: 'insensitive' } },
              { title: { contains: pData.colors[0], mode: 'insensitive' } },
              { title: { contains: pData.sizes[0].includes('plic') ? 'plic' : 'flacon', mode: 'insensitive' } }
            ]
          }
        ]
      }
    });

    const dbPayload = {
      title: pData.title,
      slug: pData.slug,
      sku: pData.sku,
      price: pData.price,
      originalPrice: pData.originalPrice,
      discountPercentage: pData.discountPercentage,
      stock: pData.stock,
      images: JSON.stringify(pData.images),
      sizes: JSON.stringify(pData.sizes),
      colors: JSON.stringify(pData.colors),
      attributes: JSON.stringify(pData.attributes),
      description: pData.description,
      categoryId: catId,
      vendorId: vendor.id,
      isPublished: true,
      rating: 4.9,
      reviewsCount: 38
    };

    if (existing) {
      const updated = await prisma.product.update({
        where: { id: existing.id },
        data: dbPayload
      });
      console.log(`UPDATED: ${updated.title} -> Preț: ${updated.price} Lei (ID: ${updated.id})`);
    } else {
      const created = await prisma.product.create({
        data: dbPayload
      });
      console.log(`CREATED: ${created.title} -> Preț: ${created.price} Lei (ID: ${created.id})`);
    }
  }

  // 4. Update products_catalog_fallback.json
  const fallbackPath = path.join(__dirname, '..', 'lib', 'data', 'products_catalog_fallback.json');
  if (fs.existsSync(fallbackPath)) {
    const raw = fs.readFileSync(fallbackPath, 'utf8');
    let fallbackArr = JSON.parse(raw);

    // Remove old veinira from fallback
    fallbackArr = fallbackArr.filter(p => !p.title.toLowerCase().includes('veinira'));

    // Append new veinira products
    for (const p of PRODUCTS_DATA) {
      fallbackArr.push({
        id: 'veinira-' + p.sku.toLowerCase(),
        vendorId: vendor.id,
        categoryId: p.categorySlug === 'ingrijire-personala' ? (ingrijireCat?.id || 'cat-veinira') : (vopseleCat?.id || 'cat-veinira'),
        title: p.title,
        slug: p.slug,
        description: p.description,
        price: p.price,
        originalPrice: p.originalPrice,
        discountPercentage: p.discountPercentage,
        stock: p.stock,
        sku: p.sku,
        images: p.images,
        sizes: p.sizes,
        colors: p.colors,
        attributes: p.attributes,
        rating: 4.9,
        reviewsCount: 38,
        isPublished: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        vendor: {
          id: vendor.id,
          storeName: vendor.storeName,
          slug: vendor.slug,
          isVerified: true
        },
        category: {
          id: p.categorySlug === 'ingrijire-personala' ? (ingrijireCat?.id || 'cat-veinira') : (vopseleCat?.id || 'cat-veinira'),
          name: p.categorySlug === 'ingrijire-personala' ? 'Îngrijire personală' : 'Vopsele de păr',
          slug: p.categorySlug === 'ingrijire-personala' ? 'ingrijire-personala' : 'vopsele-de-par'
        }
      });
    }

    fs.writeFileSync(fallbackPath, JSON.stringify(fallbackArr, null, 2), 'utf8');
    console.log(`Updated products_catalog_fallback.json (total items: ${fallbackArr.length})`);
  }

  console.log('--- ALL VEINIRA PRODUCTS SUCCESSFULLY SYNCED ---');
}

syncVeinira().catch(console.error).finally(() => prisma.$disconnect());
