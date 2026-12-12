import { SITE } from '../lib/site.js';

/* search engines stay out until SITE_INDEXABLE=1 is set at launch */
export default function robots() {
  if (process.env.SITE_INDEXABLE !== '1') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: ['/cart', '/checkout', '/order-confirmed', '/account', '/wishlist', '/track-order'] }, sitemap: new URL('/sitemap.xml', SITE).href };
}
