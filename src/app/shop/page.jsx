import Shop from '../../views/Shop.jsx';
export const metadata = { title: 'The Collection', alternates: { canonical: '/shop' } };
export const dynamic = 'force-dynamic';

export default function Page() {
  return <Shop />;
}
