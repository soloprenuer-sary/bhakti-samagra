import '../../styles/dome-v1.css';
import DomeShopV1 from '../../views/DomeShopV1.jsx';
import { loadDomeItems } from '../../lib/demo-dome.js';

export const metadata = { title: 'Demo dome shop (video)', robots: { index: false, follow: false } };
export const revalidate = 300;

export default async function Page() {
  const items = await loadDomeItems();
  return <DomeShopV1 items={items} />;
}
