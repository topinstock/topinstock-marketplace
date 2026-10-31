const fs = require('fs');
const readline = require('readline');

async function checkTeomarket() {
  const stream = fs.createReadStream('scripts/teomarket_all_products_raw.json', { encoding: 'utf8' });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  let grunbergCount = 0;
  let oaleGrunbergCount = 0;
  const samples = [];

  for await (const line of rl) {
    if (line.toLowerCase().includes('grunberg') || line.toLowerCase().includes('grünberg')) {
      grunbergCount++;
      if (samples.length < 10) {
        samples.push(line.slice(0, 150));
      }
    }
  }

  console.log(`Teomarket items mentioning Grunberg: ${grunbergCount}`);
  console.log('Samples:', samples);
}

checkTeomarket().catch(console.error);

