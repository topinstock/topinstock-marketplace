const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function testScales() {
  const rawPath = path.join(__dirname, '../public/images/banners/banner-joma-official-raw.jpg');
  const artifactDir = 'C:/Users/Raducanu Igor Daniel/.gemini/antigravity/brain/19d0e857-b06d-41a5-bd0a-1af15803fbec';

  const W = 1440;
  const H = 640;

  // Scale raw image to fit exactly W = 1440:
  // Height = 317 * (1440 / 1024) = 446px
  const targetRawW = W;
  const targetRawH = Math.round(317 * (W / 1024)); // 446px

  console.log(`Scaling raw image to ${targetRawW} x ${targetRawH}`);

  const scaledRaw = await sharp(rawPath)
    .resize(targetRawW, targetRawH, { fit: 'fill' })
    .toBuffer();

  // Create background with seamless atmospheric extension
  const bgSvg = Buffer.from(`
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="stadiumDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020814" />
          <stop offset="50%" stop-color="#041226" />
          <stop offset="100%" stop-color="#020710" />
        </linearGradient>
        <linearGradient id="courtDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#021c0e" />
          <stop offset="50%" stop-color="#063d21" />
          <stop offset="100%" stop-color="#021a0d" />
        </linearGradient>
      </defs>
      <!-- Left side: Blue Stadium -->
      <polygon points="0,0 760,0 580,${H} 0,${H}" fill="url(#stadiumDark)" />
      <!-- Right side: Green Court -->
      <polygon points="760,0 ${W},0 ${W},${H} 580,${H}" fill="url(#courtDark)" />
      <!-- Extended Divider Line -->
      <polygon points="752,0 768,0 588,${H} 572,${H}" fill="#FFFFFF" opacity="0.95" />
    </svg>
  `);

  const bgBuffer = await sharp(bgSvg).png().toBuffer();

  // Feather top and bottom of the raw image
  const maskSvg = Buffer.from(`
    <svg width="${targetRawW}" height="${targetRawH}" viewBox="0 0 ${targetRawW} ${targetRawH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vMask" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#000000" stop-opacity="0" />
          <stop offset="6%" stop-color="#000000" stop-opacity="1" />
          <stop offset="94%" stop-color="#000000" stop-opacity="1" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${targetRawW}" height="${targetRawH}" fill="url(#vMask)" />
    </svg>
  `);

  const featheredRaw = await sharp(scaledRaw)
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const yOffset = Math.round((H - targetRawH) / 2); // 97px

  const composited = await sharp(bgBuffer)
    .composite([
      { input: featheredRaw, top: yOffset, left: 0 }
    ])
    .webp({ quality: 95 })
    .toBuffer();

  const outPathWebp = path.join(__dirname, '../public/images/banners/banner-joma-cluburi.webp');
  const outPathJpg = path.join(__dirname, '../public/images/banners/banner-joma-cluburi.jpg');
  const artifactPath = path.join(artifactDir, 'joma_scaled_beautiful.jpg');

  fs.writeFileSync(outPathWebp, composited);
  await sharp(composited).jpeg({ quality: 95 }).toFile(outPathJpg);
  await sharp(composited).jpeg({ quality: 95 }).toFile(artifactPath);

  console.log('✅ Generated beautiful scaled Joma banner at 1440x640:');
  console.log('- banner-joma-cluburi.webp');
  console.log('- banner-joma-cluburi.jpg');
  console.log('- artifact joma_scaled_beautiful.jpg');
}

testScales().catch(console.error);
