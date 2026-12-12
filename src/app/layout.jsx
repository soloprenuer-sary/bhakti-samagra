import '../styles/tokens.css';
import '../styles/site.css';
import '../styles/gates.css';
import '../styles/shop.css';
import '../styles/home.css';
import '../styles/pages.css';
import '../styles/store.css';
import '../styles/polish.css';
import '../styles/three.css';
import '../styles/fx.css';
import { Marcellus, Mukta } from 'next/font/google';
import { loadCatalog } from '../lib/catalog.js';
import { ShopProvider } from '../lib/shop.jsx';
import { Header, Footer, Overlays } from '../components/Shell.jsx';
import Fx from '../components/Fx.jsx';
import { SITE } from '../lib/site.js';

/* fetched once when the site is built, then served from the site itself */
const display = Marcellus({ weight: '400', subsets: ['latin', 'latin-ext'], variable: '--f-display' });
const ui = Mukta({ weight: ['400', '500', '600'], subsets: ['latin', 'latin-ext'], variable: '--f-ui' });

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Divine – Heritage Idols & Divine Art', template: '%s – Divine Heritage Idols' },
  description: 'Handcrafted devotional sculptures in UV resin, finished by hand.',
  icons: { icon: '/assets/art/lotus-mark.svg' }
};
export const viewport = { themeColor: '#63252B' };

export default async function Layout({ children }) {
  const full = await loadCatalog();
  /* long descriptions go only to their own product page, not into every page */
  const catalog = { ...full, products: full.products.map(({ html, ...p }) => p) };
  return (
    <html lang="en" className={'js ' + display.variable + ' ' + ui.variable} suppressHydrationWarning>
      <body>
        <ShopProvider catalog={catalog}>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Overlays />
          <Fx />
        </ShopProvider>
      </body>
    </html>
  );
}
