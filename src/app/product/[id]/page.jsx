import { notFound } from 'next/navigation';
import Product from '../../../views/Product.jsx';
import { loadCatalog } from '../../../lib/catalog.js';
import { SITE } from '../../../lib/site.js';

const find = async (id) => (await loadCatalog()).products.find((p) => p.id === id || p.id === encodeURIComponent(id));

export async function generateStaticParams() {
  return (await loadCatalog()).products.map((p) => ({ id: decodeURIComponent(p.id) }));
}
export async function generateMetadata({ params }) {
  const p = await find((await params).id);
  if (!p) return { title: 'Idol not found' };
  const title = p.name + ' – ' + p.deityLabel + ' idol';
  return { title, description: p.desc, alternates: { canonical: '/product/' + p.id }, openGraph: { title, description: p.desc, images: [p.img] } };
}
export default async function Page({ params }) {
  const p = await find((await params).id);
  if (!p) notFound();
  const data = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, image: [new URL(p.img, SITE).href],
    material: 'UV resin', color: p.finish, brand: { '@type': 'Brand', name: 'Divine' },
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: String(p.price) }
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
      <Product html={p.html} />
    </>
  );
}
