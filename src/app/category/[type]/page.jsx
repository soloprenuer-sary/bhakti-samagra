import Category from '../../../views/Category.jsx';
import { loadCatalog } from '../../../lib/catalog.js';

export async function generateStaticParams() {
  return [{ type: 'deity' }, { type: 'collection' }];
}
export async function generateMetadata({ params }) {
  const { type, key } = await params;
  const D = await loadCatalog();
  const list = type === 'collection' ? D.collections : D.deities;
  const found = key && list.find((g) => g.key === key);
  return { title: found ? found.label : type === 'collection' ? 'Collections' : 'Shop by deity', alternates: { canonical: '/category/' + type } };
}
export default function Page() {
  return <Category />;
}
