import '../../styles/dome.css';
import DomeShop from '../../views/DomeShop.jsx';
import { loadDomeItems } from '../../lib/demo-dome.js';

export const metadata = { title: 'Demo dome shop', robots: { index: false, follow: false } };
export const revalidate = 300;

export default async function Page() {
  const items = await loadDomeItems();
  return <DomeShop items={items} />;
}
