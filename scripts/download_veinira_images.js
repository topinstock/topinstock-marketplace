const https = require('https');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'public', 'images', 'veinira');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const images = [
  'https://www.veinira.ro/img/sampon-colorant-veinira-negru.jpg',
  'https://www.veinira.ro/img/sampon-colorant-negru-barbati-par-si-barba.jpg',
  'https://www.veinira.ro/img/sampon-colorant-veinira-saten-inchis.jpg',
  'https://www.veinira.ro/img/sampon-colorant-veinira-femei-saten.jpg',
  'https://www.veinira.ro/img/sampon-colorant-veinira-saten-deschis.jpg',
  'https://www.veinira.ro/img/par-saten-deschis-2.jpg',
  'https://www.veinira.ro/img/sampon-colorant-veinira-trei-nuante.jpg',
  'https://www.veinira.ro/img/sampon-colorant-din-plante-naturale.jpg',
  'https://www.veinira.ro/img/sampon-colorant-veinira-flacon-negru.jpg',
  'https://www.veinira.ro/img/sampon-colorant-pentru-par-si-barba.jpg',
  'https://www.veinira.ro/img/sampon-colorant-veinira-flacon-satent-inchis.jpg',
  'https://www.veinira.ro/img/sampon-colorant-saten-deschis-200ml.jpg',
  'https://www.veinira.ro/img/rezultat-vopsire-inainte-dupa.jpg',
  'https://www.veinira.ro/img/sampon-colorant-veinira-3-flacoane.png',
  'https://www.veinira.ro/img/sampon-nuantator-veinira.jpg',
  'https://www.veinira.ro/img/sampon-nuantator.jpg',
  'https://www.veinira.ro/img/nuantare-par-inainte-dupa.jpg',
  'https://www.veinira.ro/img/ulei-barba-1.jpg',
  'https://www.veinira.ro/img/ulei-barba-2.jpg',
  'https://www.veinira.ro/img/ulei-barba-3.jpg'
];

async function downloadAll() {
  for (const url of images) {
    const filename = path.basename(url);
    const dest = path.join(targetDir, filename);
    await new Promise((resolve) => {
      const file = fs.createWriteStream(dest);
      https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
        res.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`Saved ${filename} (${fs.statSync(dest).size} bytes)`);
          resolve();
        });
      }).on('error', (err) => {
        console.error(`Failed ${url}:`, err);
        resolve();
      });
    });
  }
}

downloadAll();

