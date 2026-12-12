import { Checkout } from '../../views/Flow.jsx';
export const metadata = { title: 'Checkout', alternates: { canonical: '/checkout' }, robots: { index: false } };

export default function Page() {
  return <Checkout />;
}
