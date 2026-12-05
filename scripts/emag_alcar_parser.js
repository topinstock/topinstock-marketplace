const fs = require('fs');
const path = require('path');

function decodeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#44;/g, ',')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCardsFromHtml(html) {
  // Split HTML by card-item blocks
  const parts = html.split(/<div[^>]*class="[^"]*\bcard-item\b[^"]*"/g);
  const products = [];

  for (let i = 1; i < parts.length; i++) {
    const block = '<div class="card-item"' + parts[i];
    // Limit block length to avoid leaking into next unrelated section (usually < 12000 chars per card)
    const cardChunk = block.slice(0, 12000);

    const pidMatch = cardChunk.match(/data-product-id="(\d+)"/);
    const nameMatch = cardChunk.match(/data-name="([^"]+)"/);
    const urlMatch = cardChunk.match(/data-url="([^"]+)"/);
    if (!pidMatch || !nameMatch || !urlMatch) continue;

    const catNameMatch = cardChunk.match(/data-category-name="([^"]+)"/);
    const catTrailMatch = cardChunk.match(/data-category-trail="([^"]+)"/);
    const vcrPriceMatch = cardChunk.match(/data-offer-vcr-price="([^"]+)"/);

    let price = vcrPriceMatch ? parseFloat(vcrPriceMatch[1]) : NaN;
    if (isNaN(price)) {
      const pMatch = cardChunk.match(/class="[^"]*product-new-price[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
      if (pMatch) {
        const clean = decodeHtml(pMatch[1].replace(/<[^>]+>/g, '')).replace(/Lei/i, '').replace(/\./g, '').replace(',', '.').trim();
        price = parseFloat(clean);
      }
    }

    let oldPrice = null;
    const oldPMatch = cardChunk.match(/class="[^"]*product-old-price[^"]*"[^>]*>[\s\S]*?<s>([\s\S]*?)<\/s>/i);
    if (oldPMatch) {
      const cleanOld = decodeHtml(oldPMatch[1].replace(/<[^>]+>/g, '')).replace(/Lei/i, '').replace(/\./g, '').replace(',', '.').trim();
      const parsedOld = parseFloat(cleanOld);
      if (!isNaN(parsedOld) && parsedOld > price) oldPrice = parsedOld;
    }

    // Extract Akamai product image (clean base URL without resize query or keep high-res)
    const imgMatch = cardChunk.match(/https:\/\/s13emagst\.akamaized\.net\/products\/\d+\/\d+\/images\/res_[a-z0-9]+\.(?:jpg|jpeg|png|webp)/i);
    const image = imgMatch ? imgMatch[0] : null;

    // Extract rating & reviews if present
    let rating = 4.8;
    let reviewsCount = 0;
    const ratMatch = cardChunk.match(/class="[^"]*average-rating[^"]*"[^>]*>([\d.,]+)/i);
    if (ratMatch) {
      const r = parseFloat(ratMatch[1].replace(',', '.'));
      if (!isNaN(r) && r > 0) rating = r;
    }
    const revMatch = cardChunk.match(/\((\d+)\s*(?:review|evaluar)/i) || cardChunk.match(/class="[^"]*hidden-xs[^"]*">\s*\((\d+)\)\s*<\/span>/i);
    if (revMatch) {
      reviewsCount = parseInt(revMatch[1], 10) || 0;
    }

    if (!price || isNaN(price) || !image) continue;

    products.push({
      emagId: pidMatch[1],
      title: decodeHtml(nameMatch[1]),
      url: urlMatch[1],
      emagCategory: decodeHtml(catNameMatch ? catNameMatch[1] : ''),
      categoryTrail: decodeHtml(catTrailMatch ? catTrailMatch[1] : ''),
      price,
      oldPrice,
      image,
      rating,
      reviewsCount
    });
  }

  return products;
}

async function testOnePage() {
  const res = await fetch('https://www.emag.ro/vendors/vendor/alcar', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept-Language': 'ro-RO,ro;q=0.9,en;q=0.8'
    }
  });
  if (res.status !== 200) {
    console.log('Non-200 status:', res.status);
    return;
  }
  const html = await res.text();
  if (html.includes('eMAG Captcha')) {
    console.log('Blocked by CAPTCHA');
    return;
  }
  const parsed = parseCardsFromHtml(html);
  console.log('Parsed items count:', parsed.length);
  console.log('Sample 1:', parsed[0]);
  console.log('Sample 10:', parsed[9]);
  console.log('Sample 60:', parsed[parsed.length - 1]);
}

if (require.main === module) {
  testOnePage().catch(console.error);
}

module.exports = { parseCardsFromHtml, decodeHtml };
