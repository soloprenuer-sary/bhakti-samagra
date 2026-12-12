import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { loadCatalog } from './lib/catalog.js';
import { ShopProvider } from './lib/shop.jsx';
import './styles/tokens.css';
import './styles/site.css';
import './styles/gates.css';
import './styles/shop.css';
import './styles/home.css';
import './styles/pages.css';
import './styles/store.css';
import './styles/polish.css';
import './styles/three.css';

const root = createRoot(document.getElementById('root'));

loadCatalog().then(
  (catalog) => root.render(
    <BrowserRouter><ShopProvider catalog={catalog}><App /></ShopProvider></BrowserRouter>
  ),
  (error) => {
    console.error('Store connection:', error.message);
    /* never show demo prices on a connected store: show the problem instead */
    root.render(<div className="blank"><h1>The store is not responding</h1><p>Please try again in a moment.</p>
      <button className="btn btn--primary" type="button" onClick={() => location.reload()}>Try again</button></div>);
  }
);
