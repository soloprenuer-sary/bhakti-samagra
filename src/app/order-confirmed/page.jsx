import { Confirmed } from '../../views/Flow.jsx';
export const metadata = { title: 'Order confirmed', alternates: { canonical: '/order-confirmed' }, robots: { index: false } };
export const dynamic = 'force-dynamic';

export default function Page() {
  return <Confirmed />;
}
