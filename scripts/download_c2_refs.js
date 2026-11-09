const fs = require('fs');
const path = require('path');

const brainDir = 'C:\\Users\\Raducanu Igor Daniel\\.gemini\\antigravity\\brain\\19d0e857-b06d-41a5-bd0a-1af15803fbec';

const refs = [
  { name: 'ref_c2_airfryer.jpg', url: 'https://www.victronic.ro/img/friteuza-cu-aer-cald-cronometru-0-60-min-350-l-1400-w-victronic-vc302-negruargintiu_viq7-37749-large.jpg' },
  { name: 'ref_c2_mixer.jpg', url: 'https://www.victronic.ro/img/mixer-cu-bol-200w-6-viteze-victronic-vc1121_viq7-35769-large.jpg' },
  { name: 'ref_c2_radiator.jpg', url: 'https://cdn.dsmcdn.com/mnresize/400/-/ty1773/prod/QC_PREP/20251017/09/47e837ef-6a83-3a8b-b694-29870b3e7d89/1_org_zoom.jpg' },
  { name: 'ref_c2_cafetiera.jpg', url: 'https://cdn.dsmcdn.com/mnresize/400/-/ty1929/prod/QC_PREP/20260503/00/e4c062a1-c68c-3765-a253-5f355c065351/1_org_zoom.jpg' },
  { name: 'ref_c2_patura.jpg', url: 'https://images-teomarket.s3.eu-central-1.amazonaws.com/6426485537024/patura-2in1-pentru-pat-sau-canapea-flippy-model-jucarie-tigru-cu-spatiu-de-depozitare-patura-microfi-main-678e4463826c5.jpg' }
];

async function downloadRefs() {
  for (const item of refs) {
    try {
      const res = await fetch(item.url);
      const buf = await res.arrayBuffer();
      const dest = path.join(brainDir, item.name);
      fs.writeFileSync(dest, Buffer.from(buf));
      console.log(`Saved ${item.name} (${buf.byteLength} bytes)`);
    } catch(err) {
      console.error(`Error downloading ${item.name}:`, err.message);
    }
  }
}

downloadRefs();
