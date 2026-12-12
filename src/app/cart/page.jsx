import { Cart } from '../../views/Flow.jsx';
export const metadata = { title: 'Your bag', alternates: { canonical: '/cart' }, robots: { index: false } };

export default function Page() {
  return <Cart />;
}
