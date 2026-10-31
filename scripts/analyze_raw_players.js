const sharp = require('sharp');
const path = require('path');

async function main() {
  const rawPath = path.join(__dirname, '../public/images/banners/banner-joma-official-raw.jpg');
  const metadata = await sharp(rawPath).metadata();
  console.log('Raw metadata:', metadata);

  // In 1024 x 317:
  // Let's examine what height and width will make the players look magnificent.
  // If the container is 2.1:1 (e.g. 900 x 430 in HeroSection, or 1280 x 460 in Cluburi):
  // Let's create an image at 1600 x 600 (ratio 2.67:1) or 1920 x 800 (ratio 2.4:1) or 1280 x 500 (ratio 2.56:1)
  // where the raw image (1024 x 317) is placed with its full natural height or slightly scaled,
  // so BOTH athletes are 100% visible, fully proportioned, with ample breathing room,
  // and NO CROPPING of their heads or feet!
}

main().catch(console.error);

