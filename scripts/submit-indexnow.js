/**
 * Submits all URLs from the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver).
 * Run after deploying so that https://shekhardental.in/4547316cabd6463fa7151e86dc97ba27.txt is live.
 *
 * Usage: node scripts/submit-indexnow.js
 */

const HOST = 'shekhardental.in';
const KEY = '4547316cabd6463fa7151e86dc97ba27';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/IndexNow';

async function submitIndexNow() {
  // 1. Verify the key file is live on production
  console.log(`Checking key file at ${KEY_LOCATION}...`);
  const keyRes = await fetch(KEY_LOCATION);
  if (!keyRes.ok) {
    throw new Error(
      `Key file not reachable (HTTP ${keyRes.status}). Deploy your changes to production before running IndexNow submission.`
    );
  }
  const keyText = (await keyRes.text()).trim();
  if (keyText !== KEY) {
    throw new Error(`Key file mismatch. Expected "${KEY}", got "${keyText}".`);
  }
  console.log('✓ Key file verified on production.');

  // 2. Fetch live sitemap URLs
  console.log(`Fetching URLs from ${SITEMAP_URL}...`);
  const sitemapRes = await fetch(SITEMAP_URL);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch sitemap (HTTP ${sitemapRes.status}).`);
  }
  const xml = await sitemapRes.text();
  const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());

  if (urlList.length === 0) {
    throw new Error('No <loc> URLs found in sitemap.');
  }
  console.log(`✓ Found ${urlList.length} URLs in sitemap.`);

  // 3. Submit to IndexNow API
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  console.log(`Submitting ${urlList.length} URLs to ${INDEXNOW_ENDPOINT}...`);
  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const body = await res.text();
  if (res.ok || res.status === 202) {
    console.log(`✓ IndexNow submission succeeded (HTTP ${res.status}).`);
    if (body) console.log('Response:', body);
  } else {
    throw new Error(`IndexNow submission failed (HTTP ${res.status}): ${body}`);
  }
}

submitIndexNow().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
