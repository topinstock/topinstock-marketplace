const fs = require('fs');

const vic = JSON.parse(fs.readFileSync('scripts/victronic_complete_scraped.json', 'utf8'));

const brands = {};
const categories = {};
let grunbergCount = 0;
let oaleCount = 0;

for (const item of vic) {
  const b = item.brand || 'UNKNOWN';
  brands[b] = (brands[b] || 0) + 1;

  const cat = item.category || 'UNKNOWN';
  categories[cat] = (categories[cat] || 0) + 1;

  if ((item.brand || '').toLowerCase().includes('grunberg') || (item.title || '').toLowerCase().includes('grunberg')) {
    grunbergCount++;
    if ((item.title || '').toLowerCase().includes('oal') || (item.category || '').toLowerCase().includes('oal')) {
      oaleCount++;
    }
  }
}

console.log('Brands in victronic_complete_scraped.json:');
console.log(brands);
console.log(`\nTotal Grunberg items: ${grunbergCount}`);
console.log(`Total Grunberg oale items: ${oaleCount}`);
console.log('\nTop categories in victronic:');
console.log(Object.entries(categories).sort((a,b) => b[1] - a[1]).slice(0, 20));

