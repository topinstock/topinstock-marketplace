const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function fixAll() {
  let fixedCdnmp = 0;
  let fixedVeinira = 0;
  let fixedVendors = 0;

  // 1. Fix all 1,672 c.cdnmp.net products (.jpg/.jpeg/.png -> .webp in /p/ URLs)
  const cdnmpProds = await prisma.product.findMany({
    where: {
      OR: [
        { images: { contains: 'c.cdnmp.net' } },
        { description: { contains: 'c.cdnmp.net' } },
      ],
    },
    select: { id: true, sku: true, images: true, description: true },
  });

  console.log(`Processing ${cdnmpProds.length} c.cdnmp.net products...`);
  const CHUNK = 25;
  for (let i = 0; i < cdnmpProds.length; i += CHUNK) {
    const batch = cdnmpProds.slice(i, i + CHUNK);
    await Promise.all(
      batch.map(async (p) => {
        let changed = false;
        let imgs = [];
        try {
          imgs = JSON.parse(p.images);
        } catch {
          imgs = [];
        }
        const newImgs = imgs.map((u) => {
          if (typeof u === 'string' && u.includes('c.cdnmp.net') && u.includes('/p/') && /\.(jpg|jpeg|png)$/i.test(u)) {
            changed = true;
            return u.replace(/\.(jpg|jpeg|png)$/i, '.webp');
          }
          return u;
        });

        let newDesc = p.description || '';
        const replacedDesc = newDesc.replace(
          /(https:\/\/c\.cdnmp\.net\/[^"'\s<>]*\/p\/[^"'\s<>]*)\.(jpg|jpeg|png)/gi,
          '$1.webp'
        );
        if (replacedDesc !== newDesc) {
          changed = true;
          newDesc = replacedDesc;
        }

        if (changed) {
          await prisma.product.update({
            where: { id: p.id },
            data: {
              images: JSON.stringify(newImgs),
              description: newDesc,
            },
          });
          fixedCdnmp++;
        }
      })
    );
  }
  console.log(`Fixed c.cdnmp.net products: ${fixedCdnmp}`);

  // 2. Fix Veinira products: remove dead external https://www.veinira.ro/img/... URLs (local /images/veinira/... already work)
  const veiProds = await prisma.product.findMany({
    where: { images: { contains: 'www.veinira.ro/img/' } },
    select: { id: true, sku: true, images: true },
  });
  for (const p of veiProds) {
    const imgs = JSON.parse(p.images);
    const cleaned = imgs.filter((u) => !u.includes('www.veinira.ro/img/'));
    if (cleaned.length > 0 && cleaned.length !== imgs.length) {
      await prisma.product.update({
        where: { id: p.id },
        data: { images: JSON.stringify(cleaned) },
      });
      fixedVeinira++;
    }
  }
  console.log(`Cleaned dead external Veinira URLs on ${fixedVeinira} products.`);

  // 3. Check Vendors logos
  const vendors = await prisma.vendor.findMany({
    where: { logo: { not: null } },
    select: { id: true, slug: true, logo: true },
  });
  for (const v of vendors) {
    if (v.logo && v.logo.startsWith('http')) {
      try {
        const r = await fetch(v.logo, { signal: AbortSignal.timeout(5000) });
        const b = await r.arrayBuffer();
        if (r.status >= 400 || b.byteLength < 100) {
          console.log(`Broken vendor logo [${v.slug}]: ${r.status} (${b.byteLength}B) ${v.logo}`);
          await prisma.vendor.update({ where: { id: v.id }, data: { logo: null } });
          fixedVendors++;
        }
      } catch (e) {
        console.log(`Vendor logo err [${v.slug}]: ${e.message}`);
      }
    }
  }
  console.log(`Fixed broken vendor logos: ${fixedVendors}`);
}

fixAll()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
