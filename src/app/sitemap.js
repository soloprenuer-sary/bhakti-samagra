import { loadCatalog } from '../lib/catalog.js';
import { SITE } from '../lib/site.js';

export default async function sitemap() {
  const D = await loadCatalog();
  const paths = ['/', '/shop', '/category/deity', '/category/collection', '/about', '/contact', '/faq', '/shipping', '/returns', '/privacy', '/terms', '/care',
    ...D.deities.map((g) => '/category/deity/' + g.key), ...D.collections.map((g) => '/category/collection/' + g.key), ...D.products.map((p) => '/product/' + p.id)];
  return paths.map((p) => ({ url: new URL(p, SITE).href }));
}
