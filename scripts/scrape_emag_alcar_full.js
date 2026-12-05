const fs = require('fs');
const path = require('path');
const { parseCardsFromHtml } = require('./emag_alcar_parser');

const OUT_FILE = path.join(__dirname, 'alcar_catalog_scraped.json');
const DELAY_MS = 850;
const MAX_PAGES = 110;

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function run() {
  let state = {
    completedPages: [],
    productsById: {}
  };

  if (fs.existsSync(OUT_FILE)) {
    try {
      const existing = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
      if (existing && existing.productsById) {
        state = existing;
        console.log(`Resuming from ${Object.keys(state.productsById).length} products (${state.completedPages.length} pages done).`);
      }
    } catch (e) {
      console.log('Could not parse existing checkpoint, starting fresh.');
    }
  }

  let totalExpected = null;
  let consecutiveEmpty = 0;

  for (let page = 1; page <= MAX_PAGES; page++) {
    if (state.completedPages.includes(page)) {
      continue;
    }

    const url = page === 1
      ? 'https://www.emag.ro/vendors/vendor/alcar'
      : `https://www.emag.ro/vendors/vendor/alcar/p${page}`;

    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'ro-RO,ro;q=0.9,en;q=0.8'
        },
        signal: AbortSignal.timeout(15000)
      });

      const html = await res.text();

      if (res.status === 511 || html.includes('eMAG Captcha')) {
        console.error(`\n[STOPPED] eMAG returned CAPTCHA / Status ${res.status} on page ${page}. Saved ${Object.keys(state.productsById).length} products.`);
        process.exit(2);
      }

      if (res.status !== 200) {
        console.log(`[Page ${page}] Non-200 status: ${res.status}, stopping.`);
        break;
      }

      if (totalExpected === null) {
        const tm = html.match(/<span class="title-phrasing[^"]*">\s*([\d\s.,]+)\s*de?\s*produse/i);
        if (tm) {
          totalExpected = parseInt(tm[1].replace(/[\s.,]/g, ''), 10);
          console.log(`Expected total from eMAG: ${totalExpected} products (~${Math.ceil(totalExpected / 60)} pages)`);
        }
      }

      const items = parseCardsFromHtml(html);
      if (items.length === 0) {
        consecutiveEmpty++;
        console.log(`[Page ${page}] 0 items found.`);
        if (consecutiveEmpty >= 2) {
          console.log('End of catalog reached.');
          break;
        }
      } else {
        consecutiveEmpty = 0;
        let newlyAdded = 0;
        for (const item of items) {
          if (!state.productsById[item.emagId]) newlyAdded++;
          state.productsById[item.emagId] = item;
        }
        state.completedPages.push(page);
        fs.writeFileSync(OUT_FILE, JSON.stringify(state, null, 2));
        console.log(`[Page ${page}] Parsed ${items.length} (+${newlyAdded} new) | Total unique: ${Object.keys(state.productsById).length}`);

        // Check if pagination shows this is the last page
        if (items.length < 60 && page > 90) {
          console.log(`Last partial page reached (${items.length} items on page ${page}). Done!`);
          break;
        }
      }
    } catch (err) {
      console.error(`[Page ${page}] Error: ${err.message}`);
      break;
    }

    await sleep(DELAY_MS);
  }

  console.log(`\nSCRAPE COMPLETE: ${Object.keys(state.productsById).length} unique ALCAR products saved to ${OUT_FILE}`);
}

run();
