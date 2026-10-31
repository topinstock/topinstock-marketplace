const https = require('https');

const urls = [
  'https://topinstock.ro/',
  'https://topinstock.ro/joma/c',
  'https://topinstock.ro/haine/c',
  'https://topinstock.ro/cluburi-fotbal',
  'https://topinstock.ro/treninguri-joma/c'
];

async function checkUrl(u) {
  return new Promise((resolve) => {
    https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        resolve({
          url: u,
          status: res.statusCode,
          length: data.length,
          title: (data.match(/<title>(.*?)<\/title>/i) || [])[1] || 'No title'
        });
      });
    }).on('error', err => resolve({ url: u, error: err.message }));
  });
}

async function run() {
  console.log('Testing live production URLs on topinstock.ro...');
  for (const u of urls) {
    const res = await checkUrl(u);
    console.log(`[${res.status}] ${res.url} - ${res.title} (${res.length} bytes)`);
  }
}

run();

