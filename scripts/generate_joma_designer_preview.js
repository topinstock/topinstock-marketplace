const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function main() {
  const rawPath = path.join(__dirname, '../public/images/banners/banner-joma-official-raw.jpg');
  const artifactDir = 'C:/Users/Raducanu Igor Daniel/.gemini/antigravity/brain/19d0e857-b06d-41a5-bd0a-1af15803fbec';

  const W = 1376;
  const H = 768;

  // Let's create the ultimate clean backdrop:
  // We want BOTH players (footballer on left, padel player on right) to be fully visible and centered.
  // Raw is 1024 x 317 (ratio 3.23:1).
  // If we scale raw so height is 580px (leaving subtle 94px top/bottom extension):
  // scale = 580 / 317 = 1.83
  // scaledWidth = Math.round(1024 * 1.83) = 1874px.
  // Notice that in 1024px raw:
  // Footballer starts at x=260 (25% of width).
  // Ball is at x=440.
  // Divider is at x=490.
  // Padel player ends at x=830 (81% of width).
  // Total span of athletes in raw: from x=250 to x=840 = 590px!
  // In the 1874px scaled image, the athletes span from x=457 to x=1537 (span 1080px).
  // If we extract 1376px width centered around x=1000 (offset left = 1000 - 688 = 312px):
  // Then the footballer is at x = 457 - 312 = 145px!
  // The padel player is at x = 1537 - 312 = 1225px!
  // BOTH ATHLETES ARE 100% IN FRAME!
  // Neither the footballer nor the padel player is cut off!

  const scaledH = 640;
  const scale = scaledH / 317;
  const scaledW = Math.round(1024 * scale); // 2068px

  console.log(`Scaling raw image to ${scaledW} x ${scaledH}`);

  const scaledImg = await sharp(rawPath)
    .resize(scaledW, scaledH, { fit: 'cover' })
    .toBuffer();

  // In scaled 2068px image:
  // Footballer starts at ~ 260 * 2.019 = 525px.
  // Padel player ends at ~ 830 * 2.019 = 1675px.
  // Center of athletes is (525 + 1675) / 2 = 1100px.
  // Canvas width is 1376. Half is 688.
  // So left offset should be 1100 - 688 = 412px!
  // Let's extract left: 390 to give football player breathing room on left!

  const croppedMiddle = await sharp(scaledImg)
    .extract({ left: 390, top: 0, width: W, height: scaledH })
    .toBuffer();

  // Now create the 1376 x 768 canvas with extended atmospheric colors:
  // Left half: Deep navy stadium blue (#030B17 -> #061830)
  // Right half: Deep court green (#022212 -> #084D2A)
  // Divider: White diagonal continued to top and bottom
  const bgSvg = Buffer.from(`
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="stadiumDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#020813" />
          <stop offset="40%" stop-color="#041224" />
          <stop offset="100%" stop-color="#030c18" />
        </linearGradient>
        <linearGradient id="courtDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#021c0f" />
          <stop offset="40%" stop-color="#053e22" />
          <stop offset="100%" stop-color="#022414" />
        </linearGradient>
      </defs>
      <!-- Left side: Blue Stadium -->
      <polygon points="0,0 735,0 555,${H} 0,${H}" fill="url(#stadiumDark)" />
      <!-- Right side: Green Court -->
      <polygon points="735,0 ${W},0 ${W},${H} 555,${H}" fill="url(#courtDark)" />
      <!-- Extended Divider Line -->
      <polygon points="727,0 743,0 563,${H} 547,${H}" fill="#FFFFFF" opacity="0.95" />
    </svg>
  `);

  const bgBuffer = await sharp(bgSvg).png().toBuffer();

  // Top/bottom feather mask for seamless blending
  const maskSvg = Buffer.from(`
    <svg width="${W}" height="${scaledH}" viewBox="0 0 ${W} ${scaledH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vMask" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#000000" stop-opacity="0" />
          <stop offset="8%" stop-color="#000000" stop-opacity="1" />
          <stop offset="92%" stop-color="#000000" stop-opacity="1" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${W}" height="${scaledH}" fill="url(#vMask)" />
    </svg>
  `);

  const feathered = await sharp(croppedMiddle)
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const yOffset = Math.round((H - scaledH) / 2); // 64px

  // Subtle vignette ONLY at the top 15% and bottom 15% so the text pills have contrast,
  // but the middle 70% (athletes' bodies, ball, racket) is 100% UNTOUCHED!
  const edgesVignetteSvg = Buffer.from(`
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="topVignette" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(2, 6, 23, 0.75)" />
          <stop offset="100%" stop-color="rgba(2, 6, 23, 0.0)" />
        </linearGradient>
        <linearGradient id="bottomVignette" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(2, 6, 23, 0.0)" />
          <stop offset="100%" stop-color="rgba(2, 6, 23, 0.75)" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${W}" height="140" fill="url(#topVignette)" />
      <rect x="0" y="${H - 160}" width="${W}" height="160" fill="url(#bottomVignette)" />
    </svg>
  `);

  const cleanHeroFinal = await sharp(bgBuffer)
    .composite([
      { input: feathered, top: yOffset, left: 0 },
      { input: edgesVignetteSvg, top: 0, left: 0 }
    ])
    .webp({ quality: 95 })
    .toBuffer();

  const outputPathWebp = path.join(__dirname, '../public/images/banners/banner-joma-cluburi.webp');
  const outputPathJpg = path.join(__dirname, '../public/images/banners/banner-joma-cluburi.jpg');
  const artifactPath = path.join(artifactDir, 'joma_designer_banner_clean.webp');

  fs.writeFileSync(outputPathWebp, cleanHeroFinal);
  await sharp(cleanHeroFinal).jpeg({ quality: 95 }).toFile(outputPathJpg);
  fs.writeFileSync(artifactPath, cleanHeroFinal);

  console.log('✅ Generated ultimate clean Joma hero banner at:');
  console.log(`- ${outputPathWebp}`);
  console.log(`- ${outputPathJpg}`);
  console.log(`- ${artifactPath}`);
}

main().catch(console.error);

