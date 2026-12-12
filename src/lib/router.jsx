'use client';
import NextLink from 'next/link';
import { useParams, usePathname, useRouter, useSearchParams as useNextSearchParams } from 'next/navigation';

export { useParams, usePathname };
export const Link = ({ to, ...rest }) => <NextLink href={to} {...rest} />;
export function useNavigate() {
  const router = useRouter();
  return (to) => router.push(to);
}
export function useSearchParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useNextSearchParams();
  const set = (next, { replace } = {}) => {
    const q = next.toString();
    router[replace ? 'replace' : 'push'](pathname + (q ? '?' + q : ''), { scroll: false });
  };
  return [new URLSearchParams(params.toString()), set];
}
