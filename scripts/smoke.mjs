// Opens every page of a running site and reports anything that does not answer as expected.
// npm run smoke -- http://localhost:4176
const base = process.argv[2] || 'http://localhost:4176';
const get = (path) => fetch(base + path, { redirect: 'manual' });

const map = await (await get('/sitemap.xml')).text();
const listed = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const checks = [
  ...[...listed, '/cart', '/checkout', '/order-confirmed', '/wishlist', '/track-order', '/account', '/robots.txt'].map((p) => [p, 200]),
  ['/no-such-page', 404], ['/product/no-such-idol', 404],
  ['/shop.html?sort=new', 308], ['/product.html?p=nataraja', 308]
];
let failed = 0;
for (const [path, want] of checks) {
  const got = (await get(path)).status;
  if (got !== want) { failed++; console.log('FAIL', path, 'expected', want, 'got', got); }
}
console.log(checks.length - failed + ' of ' + checks.length + ' pages answered as expected');
process.exit(failed ? 1 : 0);
