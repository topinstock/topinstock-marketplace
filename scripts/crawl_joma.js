const https = require('https');
const fs = require('fs');
const path = require('path');

// Safe fetch with timeout
function fetchUrl(url, maxRetries = 2) {
  return new Promise((resolve) => {
    let attempts = 0;
    
    function tryFetch() {
      attempts++;
      const req = https.get(encodeURI(url), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'ro-RO,ro;q=0.9,en-US;q=0.8,en;q=0.7'
        },
        timeout: 8000
      }, res => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const redirect = res.headers.location.startsWith('http') 
            ? res.headers.location 
            : 'https://www.joma-sport.com' + res.headers.location;
          return fetchUrl(redirect, maxRetries - 1).then(resolve);
        }
        
        if (res.statusCode !== 200) {
          return resolve('');
        }

        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
      });

      req.on('timeout', () => {
        req.destroy();
        if (attempts <= maxRetries) setTimeout(tryFetch, 300);
        else resolve('');
      });

      req.on('error', () => {
        if (attempts <= maxRetries) setTimeout(tryFetch, 300);
        else resolve('');
      });
    }

    tryFetch();
  });
}

function extractProducts(html, categoryUrl) {
  const products = [];
  
  // 1. JSON-LD ItemList
  const ldMatches = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi) || [];
  for (const s of ldMatches) {
    try {
      const obj = JSON.parse(s.replace(/<script[^>]*>|<\/script>/gi, ''));
      if (obj.itemListElement && Array.isArray(obj.itemListElement)) {
        for (const item of obj.itemListElement) {
          if (item['@type'] === 'Product' || item.name) {
            let price = null;
            if (item.offers) {
              if (typeof item.offers.price === 'number') price = item.offers.price;
              else if (typeof item.offers.price === 'string') price = parseFloat(item.offers.price);
              else if (typeof item.offers.lowprice === 'number') price = item.offers.lowprice;
              else if (typeof item.offers.lowprice === 'string') price = parseFloat(item.offers.lowprice);
            }

            const images = Array.isArray(item.image) ? item.image : (item.image ? [item.image] : []);
            const cleanImages = images.map(img => {
              if (typeof img === 'string') return img.replace(/\?.*$/, '');
              return img;
            }).filter(Boolean);

            products.push({
              sku: item.sku || null,
              name: item.name ? item.name.trim() : '',
              url: item.url || null,
              images: cleanImages,
              price: price || 0,
              currency: item.offers ? (item.offers.priceCurrency || 'RON') : 'RON',
              categoryUrl
            });
          }
        }
      }
    } catch (e) {}
  }

  // 2. GTM ecommerce data
  const gtmMatches = html.match(/<input type="hidden" value="([^"]*view_item_list[^"]*)" id="plp-gtm-data/gi) || [];
  for (const m of gtmMatches) {
    try {
      const valMatch = m.match(/value="([^"]+)"/);
      if (valMatch) {
        const decoded = valMatch[1].replace(/&quot;/g, '"');
        const gtm = JSON.parse(decoded);
        if (gtm.ecommerce && Array.isArray(gtm.ecommerce.items)) {
          for (const item of gtm.ecommerce.items) {
            const existing = products.find(p => p.sku === item.item_id);
            const catPath = [item.item_category, item.item_category2, item.item_category3].filter(Boolean).join(' > ');
            if (existing) {
              if (!existing.categoryPath) existing.categoryPath = catPath;
              if ((!existing.price || existing.price === 0) && item.price) existing.price = item.price;
              if (item.item_variant && !existing.variant) existing.variant = item.item_variant;
            } else {
              products.push({
                sku: item.item_id,
                name: item.item_name || '',
                url: null,
                images: [],
                price: item.price || 0,
                currency: 'RON',
                categoryPath: catPath,
                variant: item.item_variant || null,
                categoryUrl
              });
            }
          }
        }
      }
    } catch (e) {}
  }

  // 3. Fallback extraction from product tiles
  if (products.length === 0) {
    const tileMatches = html.match(/<div class="product"[^>]*data-pid="([^"]+)"[\s\S]*?class="product-tile"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/gi) || [];
    for (const t of tileMatches) {
      const pidMatch = t.match(/data-pid="([^"]+)"/);
      const nameMatch = t.match(/class="link"[^>]*>([\s\S]*?)<\/a>/i) || t.match(/alt="([^"]+)"/i);
      const imgMatch = t.match(/src="([^"]+)"/i);
      const priceMatch = t.match(/class="sales"[\s\S]*?class="value"[^>]*content="([^"]+)"/i) || t.match(/L\s*([\d\.,]+)/i);

      if (pidMatch) {
        const sku = pidMatch[1];
        const name = nameMatch ? nameMatch[1].replace(/<[^>]+>/g, '').trim() : '';
        const img = imgMatch ? imgMatch[1].replace(/\?.*$/, '') : null;
        let price = 0;
        if (priceMatch) {
          price = parseFloat(priceMatch[1].replace(',', '.'));
        }

        products.push({
          sku,
          name,
          url: null,
          images: img ? [img] : [],
          price: isNaN(price) ? 0 : price,
          currency: 'RON',
          categoryUrl
        });
      }
    }
  }

  return products;
}

// Deadlock-free worker queue
async function runWorkerQueue(items, concurrency, fn) {
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const i = index++;
      const item = items[i];
      try {
        await fn(item, i);
      } catch (err) {}
    }
  }
  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);
}

function saveCatalog(allProducts) {
  const productsArray = Array.from(allProducts.values());
  const tracksuits = [];
  const generalProducts = [];

  for (const p of productsArray) {
    const isTracksuit = /trening|tracksuit|chandal|costum.*trening|pantalon.*trening|bluz[aă].*trening/i.test(p.name) ||
      (p.url && /trening|tracksuit|chandal/i.test(p.url)) ||
      (p.categoryPath && /trening|tracksuit|chandal/i.test(p.categoryPath)) ||
      (p.categoryUrl && /trening|tracksuit|chandal/i.test(p.categoryUrl));

    if (isTracksuit) {
      p.isCustomizable = true;
      p.classification = 'trening_personalizabil';
      tracksuits.push(p);
    } else {
      p.isCustomizable = false;
      p.classification = 'joma_general';
      generalProducts.push(p);
    }
  }

  const outPath = path.join(__dirname, 'joma_scraped_catalog.json');
  fs.writeFileSync(outPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    total: productsArray.length,
    tracksuitsCount: tracksuits.length,
    generalCount: generalProducts.length,
    tracksuits,
    generalProducts
  }, null, 2));

  return { total: productsArray.length, tracksuits: tracksuits.length, general: generalProducts.length, path: outPath };
}

async function main() {
  console.log('=== STARTING JOMA ROBUST SCRAPER ===');
  console.log('Step 1: Downloading sitemaps...');
  
  const [s0, s1] = await Promise.all([
    fetchUrl('https://www.joma-sport.com/ro_RO/sitemap_0.xml'),
    fetchUrl('https://www.joma-sport.com/ro_RO/sitemap_1.xml')
  ]);

  const allLocs = [
    ...(s0.match(/<loc>(.*?)<\/loc>/g) || []),
    ...(s1.match(/<loc>(.*?)<\/loc>/g) || [])
  ].map(l => decodeURIComponent(l.replace(/<\/?loc>/g, '')))
   .filter(l => l.includes('/ro_RO/'));

  const uniqueUrls = Array.from(new Set(allLocs));
  console.log(`Total URLs found: ${uniqueUrls.length}`);

  // STRICT OUTLET EXCLUSION
  const validCategoryUrls = uniqueUrls.filter(u => {
    const low = u.toLowerCase();
    if (low.includes('outlet')) return false;
    if (low.includes('/inside-joma/')) return false;
    if (low.includes('/sponsor/')) return false;
    if (low.includes('/tiri/')) return false;
    return true;
  });

  console.log(`Valid NON-OUTLET categories: ${validCategoryUrls.length}`);

  const allProducts = new Map();
  let completed = 0;
  const total = validCategoryUrls.length;

  console.log('\nStep 2: Crawling category landing pages (concurrency: 12)...');

  await runWorkerQueue(validCategoryUrls, 12, async (catUrl, idx) => {
    const html = await fetchUrl(catUrl);
    if (!html) return;

    const prods = extractProducts(html, catUrl);
    for (const p of prods) {
      if (!p.sku) continue;
      if (!allProducts.has(p.sku)) {
        allProducts.set(p.sku, p);
      } else {
        const exist = allProducts.get(p.sku);
        if (p.images.length > exist.images.length) exist.images = p.images;
        if (!exist.url && p.url) exist.url = p.url;
        if (!exist.categoryPath && p.categoryPath) exist.categoryPath = p.categoryPath;
        if ((!exist.price || exist.price === 0) && p.price > 0) exist.price = p.price;
      }
    }

    completed++;
    if (completed % 100 === 0 || completed === total) {
      console.log(`[${completed}/${total}] Categories scraped. Total unique products: ${allProducts.size}`);
      // Periodic autosave
      saveCatalog(allProducts);
    }
  });

  console.log(`\nCrawl complete! Saving catalog...`);
  const summary = saveCatalog(allProducts);

  console.log('\n=== CATALOG CLASSIFICATION SUMMARY ===');
  console.log(`Total Products: ${summary.total}`);
  console.log(`Tracksuits (Personalizabile pentru Echipe): ${summary.tracksuits}`);
  console.log(`General Joma Products (Subcategorie Joma & Haine): ${summary.general}`);
  console.log(`Saved to: ${summary.path}`);
}

main().catch(console.error);
