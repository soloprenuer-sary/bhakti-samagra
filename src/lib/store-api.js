/* WooCommerce Store API calls made from the browser (cart and checkout). No keys are needed. */
export const config = {
  accountUrl: process.env.NEXT_PUBLIC_ACCOUNT_URL || '',
  trackUrl: process.env.NEXT_PUBLIC_TRACK_URL || ''
};
export const live = process.env.NEXT_PUBLIC_LIVE === '1';

const base = '/wp-json/wc/store/v1'; // same address as the site: next.config forwards it to WordPress
  var token = null, nonce = null;
  if (typeof window !== 'undefined') { try { token = localStorage.getItem('dh.token'); } catch (e) { /* storage unavailable */ } }

  function call(path, opts) {
    opts = opts || {};
    var headers = { 'Accept': 'application/json' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    if (token) headers['Cart-Token'] = token;
    if (nonce) headers['Nonce'] = nonce;
    return fetch(base + path, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined }).then(function (r) {
      var t = r.headers.get('Cart-Token'), n = r.headers.get('Nonce');
      if (t) { token = t; try { localStorage.setItem('dh.token', t); } catch (e) { /* ignore */ } }
      if (n) nonce = n;
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error(String(j.message || 'The store did not respond (' + r.status + ')').replace(/<[^>]*>/g, ''));
        return j;
      });
    });
  }

export { call };
