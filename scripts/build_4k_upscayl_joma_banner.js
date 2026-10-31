const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function main() {
  const upscaled4kPath = path.join(__dirname, '../public/images/banners/banner-joma-upscaled-4k.png');
  const bannersDir = path.join(__dirname, '../public/images/banners');
  const artifactDir = 'C:/Users/Raducanu Igor Daniel/.gemini/antigravity/brain/19d0e857-b06d-41a5-bd0a-1af15803fbec';

  const meta = await sharp(upscaled4kPath).metadata();
  console.log(`Loaded 4K Upscayled image: ${meta.width} x ${meta.height}`);

  // We will produce a stunning High-DPI master banner: 1920 x 854 (ratio 2.25:1)
  // This matches modern high-resolution screens (Full HD, 2K, 4K Retina)
  const W = 1920;
  const H = 854;

  // Scale the 4K upscaled image to width 1920
  // Target raw height:
  const targetH = Math.round(meta.height * (W / meta.width)); // 1268 * (1920 / 4096) = 594px
  console.log(`Scaling upscaled 4K image to ${W} x ${targetH}`);

  const scaledImg = await sharp(upscaled4kPath)
    .resize(W, targetH, { fit: 'fill', kernel: 'lanczos3' })
    .toBuffer();

  // Create atmospheric canvas extension at 1920 x 854:
  // Left half: Deep navy stadium atmosphere (#020814 -> #041226)
  // Right half: Deep green court atmosphere (#021c0e -> #063d21)
  // Divider: Pristine white diagonal line extending all the way through
  const splitTopX = Math.round(W * (760 / 1440)); // 1013
  const splitBottomX = Math.round(W * (580 / 1440)); // 773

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
      <polygon points="0,0 ${splitTopX},0 ${splitBottomX},${H} 0,${H}" fill="url(#stadiumDark)" />
      <!-- Right side: Green Court -->
      <polygon points="${splitTopX},0 ${W},0 ${W},${H} ${splitBottomX},${H}" fill="url(#courtDark)" />
      <!-- Extended Divider Line -->
      <polygon points="${splitTopX - 10},0 ${splitTopX + 11},0 ${splitBottomX + 11},${H} ${splitBottomX - 10},${H}" fill="#FFFFFF" opacity="0.95" />
    </svg>
  `);

  const bgBuffer = await sharp(bgSvg).png().toBuffer();

  // Gentle vertical feathering mask on top/bottom edges of the image (first/last 6%)
  const maskSvg = Buffer.from(`
    <svg width="${W}" height="${targetH}" viewBox="0 0 ${W} ${targetH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vMask" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#000000" stop-opacity="0" />
          <stop offset="6%" stop-color="#000000" stop-opacity="1" />
          <stop offset="94%" stop-color="#000000" stop-opacity="1" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${W}" height="${targetH}" fill="url(#vMask)" />
    </svg>
  `);

  const featheredImg = await sharp(scaledImg)
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const yOffset = Math.round((H - targetH) / 2); // 130px

  const composited = await sharp(bgBuffer)
    .composite([
      { input: featheredImg, top: yOffset, left: 0 }
    ])
    .webp({ quality: 95 })
    .toBuffer();

  const outPathWebp = path.join(bannersDir, 'banner-joma-cluburi.webp');
  const outPathJpg = path.join(bannersDir, 'banner-joma-cluburi.jpg');
  const artifactPath = path.join(artifactDir, 'joma_upscayled_hd_preview.jpg');

  fs.writeFileSync(outPathWebp, composited);
  await sharp(composited).jpeg({ quality: 95 }).toFile(outPathJpg);
  await sharp(composited).jpeg({ quality: 95 }).toFile(artifactPath);

  console.log(`✅ Successfully generated Upscayled HD Joma banner (${W} x ${H})!`);
  console.log(`- ${outPathWebp}`);
  console.log(`- ${outPathJpg}`);
  console.log(`- ${artifactPath}`);
}

main().catch(console.error);
