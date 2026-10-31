const https = require('https');

https.get('https://www.joma-sport.com/ro_RO/sitemap_0.xml', { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const urls = data.match(/<loc>[^<]+<\/loc>/g) || [];
    const roUrls = urls.map(u => u.replace(/<\/?loc>/g, '')).filter(u => u.includes('/ro_RO/'));
    console.log(`Total URLs in sitemap_0: ${urls.length}`);
    console.log(`Total ro_RO URLs in sitemap_0: ${roUrls.length}`);
    
    // Categorize
    const categories = roUrls.filter(u => !u.endsWith('.html'));
    const products = roUrls.filter(u => u.endsWith('.html'));
    const outlet = roUrls.filter(u => u.toLowerCase().includes('outlet'));

    console.log(`Categories: ${categories.length}`);
    console.log(`Products: ${products.length}`);
    console.log(`Outlet URLs: ${outlet.length}`);

    console.log('\nSample categories:');
    categories.slice(0, 15).forEach(c => console.log('  ', c));

    console.log('\nSample products:');
    products.slice(0, 10).forEach(p => console.log('  ', p));
  });
}).on('error', console.error);

