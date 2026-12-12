# Divine storefront (Next.js)

Next.js (App Router), Three.js (react-three-fiber), GSAP and Lenis.

```
npm install
npm run dev     # http://localhost:4176
npm run build
```

- `src/app` routes, `src/views` page components, `src/components` shared parts, `src/three` 3D
- `src/lib/catalog.js` demo catalogue or WooCommerce, read on the server (see BACKEND.md)
- CONTENT.md lists what is still needed from the owner

## Speed

- Pictures are WebP (demo) or WordPress's own sizes (store). Vercel's image resizing is not used, so its quota does not apply.
- Three.js is loaded last on larger screens, on request in the product page's 3D view, and not on phones.
- Product descriptions are sent only to their own page.
- `npm run smoke -- http://localhost:4176` opens every page of a running site and reports failures.
- Set `SITE_INDEXABLE=1` on launch day; until then search engines are asked to stay out.
