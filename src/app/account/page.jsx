import { Account } from '../../views/Flow.jsx';
export const metadata = { title: 'My account', alternates: { canonical: '/account' }, robots: { index: false } };

export default function Page() {
  return <Account />;
}
