import Category from '../../../../views/Category.jsx';
import { loadCatalog } from '../../../../lib/catalog.js';

export async function generateStaticParams() {
  const D = await loadCatalog();
  return [...D.deities.map((g) => ({ type: 'deity', key: g.key })), ...D.collections.map((g) => ({ type: 'collection', key: g.key }))];
}
export async function generateMetadata({ params }) {
  const { type, key } = await params;
  const D = await loadCatalog();
  const list = type === 'collection' ? D.collections : D.deities;
  const found = key && list.find((g) => g.key === key);
  return { title: found ? found.label : type === 'collection' ? 'Collections' : 'Shop by deity', alternates: { canonical: '/category/' + type + '/' + key } };
}
export default function Page() {
  return <Category />;
}
