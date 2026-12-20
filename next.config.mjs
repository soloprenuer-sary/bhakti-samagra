/* STORE_URL is the WordPress address. Empty = built-in demo catalogue. */
const store = (process.env.STORE_URL || '').replace(/\/$/, '');

const indexable = process.env.SITE_INDEXABLE === '1';

export default {
  poweredByHeader: false,
  env: { NEXT_PUBLIC_LIVE: store ? '1' : '' },
  async rewrites() {
    /* the browser talks to the store through this site, so there are no cross-origin problems */
    const proxy = store ? [{ source: '/wp-json/:path*', destination: store + '/wp-json/:path*' }] : [];
    /* the temple-gallery draft lives at /home-version2; the home page itself is unchanged */
    return [...proxy, { source: '/home-version2', destination: '/home-version2/index.html' }, { source: '/demo-3d', destination: '/demo-3d/index.html' }];
  },
  async redirects() {
    const q = (key, value) => [{ type: 'query', key, value }];
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/product.html', has: q('p', '(?<id>.+)'), destination: '/product/:id', permanent: true },
      { source: '/category.html', has: [...q('type', '(?<type>.+)'), ...q('key', '(?<key>.+)')], destination: '/category/:type/:key', permanent: true },
      { source: '/category.html', has: q('type', '(?<type>.+)'), destination: '/category/:type', permanent: true },
      { source: '/:page.html', destination: '/:page', permanent: true }
    ];
  },
  async headers() {
    return [{ source: '/(.*)', headers: [
      ...(indexable ? [] : [{ key: 'X-Robots-Tag', value: 'noindex' }]),
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
    ] }];
  }
};
