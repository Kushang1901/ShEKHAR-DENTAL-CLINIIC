const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function generateOgImages() {
  const logoPath = path.join(__dirname, '..', 'public', 'logo.png');
  const clinicImgPath = path.join(__dirname, '..', 'public', 'About_us_img.webp');

  let logoBase64 = '';
  if (fs.existsSync(logoPath)) {
    const logoBuf = await sharp(logoPath).resize(128, 128, { fit: 'contain' }).png().toBuffer();
    logoBase64 = logoBuf.toString('base64');
  }

  let clinicCardBase64 = '';
  if (fs.existsSync(clinicImgPath)) {
    const buf = await sharp(clinicImgPath)
      .resize(440, 490, { fit: 'cover', position: 'top' })
      .png()
      .toBuffer();
    clinicCardBase64 = buf.toString('base64');
  }

  let clinicSquareBase64 = '';
  if (fs.existsSync(clinicImgPath)) {
    const buf = await sharp(clinicImgPath)
      .resize(800, 800, { fit: 'cover', position: 'top' })
      .png()
      .toBuffer();
    clinicSquareBase64 = buf.toString('base64');
  }

  // 1) Wide 1200x630 bright professional OG / Social Share image
  const ogSvg = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f8fbff"/>
        <stop offset="50%" stop-color="#e7f1fe"/>
        <stop offset="100%" stop-color="#c9e0fb"/>
      </linearGradient>
      <linearGradient id="royal" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#1b66f0"/>
        <stop offset="100%" stop-color="#1247b8"/>
      </linearGradient>
      <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="14" stdDeviation="20" flood-color="#143269" flood-opacity="0.18"/>
      </filter>
      <clipPath id="photoClip">
        <rect x="708" y="64" width="432" height="502" rx="28"/>
      </clipPath>
    </defs>

    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="110" cy="80" r="240" fill="#dbeafe" opacity="0.65"/>
    <circle cx="620" cy="590" r="220" fill="#bfdbfe" opacity="0.45"/>

    <!-- Official / Original Pill Badge -->
    <g transform="translate(58, 56)">
      <rect width="420" height="40" rx="20" fill="#ffffff" stroke="#d4e4fb" stroke-width="1.5"/>
      <circle cx="24" cy="20" r="6" fill="#10b981"/>
      <text x="40" y="25" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="800" fill="#0f2557" letter-spacing="0.6">
        OFFICIAL &bull; ORIGINAL CLINIC &bull; SAGARPUR, DELHI
      </text>
    </g>

    <!-- Brand Lockup -->
    <g transform="translate(58, 122)">
      ${logoBase64 ? `<image href="data:image/png;base64,${logoBase64}" width="62" height="62" x="0" y="0"/>` : ''}
      <text x="78" y="29" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#1b66f0" letter-spacing="0.3">
        SHEKHAR DENTAL CLINIC
      </text>
      <text x="78" y="51" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" fill="#475569">
        &amp; Orthodontic Centre &bull; Est. 2016 &bull; Delhi 110046
      </text>
    </g>

    <!-- Main Headline -->
    <g transform="translate(58, 242)">
      <text x="0" y="0" font-family="'Segoe UI', Arial, sans-serif" font-size="52" font-weight="900" fill="#0a1f55" letter-spacing="-0.8">
        Original Dental Care
      </text>
      <text x="0" y="56" font-family="'Segoe UI', Arial, sans-serif" font-size="40" font-weight="800" fill="#1b66f0" letter-spacing="-0.5">
        in Sagarpur East, Delhi
      </text>
      <!-- Tapered Swoosh -->
      <path d="M2 74 C36 62, 78 62, 118 72 C152 80, 186 78, 212 64 C188 86, 148 88, 114 78 C78 68, 36 68, 2 74 Z" fill="#1b66f0"/>
    </g>

    <!-- Doctor Info Card -->
    <g transform="translate(58, 358)">
      <rect width="612" height="82" rx="18" fill="#ffffff" stroke="#d9e7fa" stroke-width="1.5"/>
      <text x="24" y="34" font-family="'Segoe UI', Arial, sans-serif" font-size="19" font-weight="800" fill="#0a1f55">
        Dr. Prakash Thakur (BDS, MIDA)
      </text>
      <text x="24" y="60" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" fill="#475569">
        Founder &amp; Lead Dental Surgeon &bull; 15+ Yrs Experience &bull; DDC Lic: A-13143
      </text>
    </g>

    <!-- Service Chips -->
    <g transform="translate(58, 462)">
      <rect width="178" height="38" rx="19" fill="url(#royal)"/>
      <text x="89" y="24" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="13.5" font-weight="700" fill="#ffffff">Dental Implants</text>

      <rect x="190" width="194" height="38" rx="19" fill="#ffffff" stroke="#1b66f0" stroke-width="1.5"/>
      <text x="287" y="24" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="13.5" font-weight="700" fill="#0a1f55">Braces &amp; Aligners</text>

      <rect x="396" width="216" height="38" rx="19" fill="#ffffff" stroke="#1b66f0" stroke-width="1.5"/>
      <text x="504" y="24" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="13.5" font-weight="700" fill="#0a1f55">Painless Root Canal</text>
    </g>

    <!-- Footer Strip -->
    <g transform="translate(58, 530)">
      <text x="0" y="22" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="800" fill="#0a1f55">
        &#9733; 4.9/5 Google Rating &nbsp;&bull;&nbsp; Free Sunday Checkup &nbsp;&bull;&nbsp; +91 98702 94558
      </text>
      <text x="0" y="48" font-family="'Segoe UI', Arial, sans-serif" font-size="13.5" font-weight="600" fill="#1b66f0">
        shekhardental.in &nbsp;|&nbsp; Kailashpuri Road, Near Baraat Ghar, Sagarpur East, New Delhi
      </text>
    </g>

    <!-- Right Framed Clinic Photo -->
    <g filter="url(#cardShadow)">
      <rect x="702" y="58" width="444" height="514" rx="32" fill="#ffffff"/>
      ${clinicCardBase64 ? `<image href="data:image/png;base64,${clinicCardBase64}" width="432" height="502" x="708" y="64" clip-path="url(#photoClip)" preserveAspectRatio="xMidYMid slice"/>` : ''}
      <rect x="708" y="476" width="432" height="90" clip-path="url(#photoClip)" fill="#0a1f55" fill-opacity="0.82"/>
      <text x="734" y="514" font-family="'Segoe UI', Arial, sans-serif" font-size="19" font-weight="800" fill="#ffffff">
        Dr. Prakash Thakur &amp; Team
      </text>
      <text x="734" y="542" font-family="'Segoe UI', Arial, sans-serif" font-size="13.5" font-weight="600" fill="#93c5fd">
        Original Shekhar Dental Clinic &bull; New Delhi
      </text>
    </g>
  </svg>
  `;

  // 2) Crisp Square 800x800 thumbnail for Google Search right-side rich snippet (zero letterboxing!)
  const thumbSvg = `
  <svg width="800" height="800" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="tFade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#0a1f55" stop-opacity="0"/>
        <stop offset="55%" stop-color="#0a1f55" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#0a1f55" stop-opacity="0.94"/>
      </linearGradient>
    </defs>
    <rect width="800" height="800" fill="#e7f1fe"/>
    ${clinicSquareBase64 ? `<image href="data:image/png;base64,${clinicSquareBase64}" width="800" height="800" x="0" y="0" preserveAspectRatio="xMidYMid slice"/>` : ''}
    <rect y="360" width="800" height="440" fill="url(#tFade)"/>
    <!-- Top Official Badge -->
    <g transform="translate(36, 36)">
      <rect width="318" height="58" rx="29" fill="#ffffff" fill-opacity="0.96"/>
      ${logoBase64 ? `<image href="data:image/png;base64,${logoBase64}" width="40" height="40" x="14" y="9"/>` : ''}
      <text x="64" y="36" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#0a1f55">
        OFFICIAL CLINIC
      </text>
    </g>
    <!-- Bottom Clean Label -->
    <text x="48" y="692" font-family="'Segoe UI', Arial, sans-serif" font-size="44" font-weight="900" fill="#ffffff" letter-spacing="-0.6">
      Shekhar Dental Clinic
    </text>
    <text x="48" y="742" font-family="'Segoe UI', Arial, sans-serif" font-size="27" font-weight="700" fill="#93c5fd">
      Sagarpur East, Delhi &bull; Dr. Prakash Thakur
    </text>
  </svg>
  `;

  // Replace HTML named entities with XML-safe numeric entities
  const toXml = (s) => s.replace(/&bull;/g, '&#8226;').replace(/&nbsp;/g, '&#160;');
  const ogBuffer = await sharp(Buffer.from(toXml(ogSvg))).png({ compressionLevel: 9 }).toBuffer();
  const thumbBuffer = await sharp(Buffer.from(toXml(thumbSvg))).png({ compressionLevel: 9 }).toBuffer();

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'og-image.png'), ogBuffer);
  fs.writeFileSync(path.join(__dirname, '..', 'app', 'opengraph-image.png'), ogBuffer);
  fs.writeFileSync(path.join(__dirname, '..', 'app', 'twitter-image.png'), ogBuffer);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'search-thumbnail.png'), thumbBuffer);

  console.log('Generated:');
  console.log('- public/og-image.png (1200x630)', Math.round(ogBuffer.length / 1024), 'KB');
  console.log('- app/opengraph-image.png');
  console.log('- app/twitter-image.png');
  console.log('- public/search-thumbnail.png (800x800)', Math.round(thumbBuffer.length / 1024), 'KB');
}

generateOgImages().catch(console.error);
