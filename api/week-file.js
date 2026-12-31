/* The one small server piece of the site: selling the whole-week prayer file (founder, 30 December 2026).
   It never sees the child's name, the prayers, or the file itself, which is made on the buyer's phone.

   GET  /api/week-file?week=<slug>             -> { sold, price }   is it sold in this visitor's country, and at which price
   POST /api/week-file  { week }               -> { url }           opens Stripe's payment page
   GET  /api/week-file?week=<slug>&paid=<id>   -> { pass, done }    checks with Stripe that this payment was made

   Stripe is the seller (Managed Payments), so tax, receipts and refunds are theirs to run.
   Settings, added in Vercel by the founder, never written here:
     STRIPE_SECRET_KEY   the account's secret key
   Until it is set this answers 503 and the page shows no offer.

   Each week is its own product in Stripe ("Week of Prayer | Academic Success") with two one-off prices, tax included,
   found by their lookup keys: <slug>-199 and <slug>-99. A new week needs only its product and those two keys. */

// $1.99 where the app is at full price; $0.99 everywhere else the file is sold
const FULL = ['US', 'CA', 'GB', 'AU', 'NZ', 'CH', 'SG', 'AE', 'SA', 'QA', 'KW', 'BH', 'OM'];
// not sold in the European Union and the wider European Economic Area for now
const NOT_SOLD = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO'];
const STRIPE = 'https://api.stripe.com/v1';
const VERSION = '2025-03-31.basil';   // the first version with Managed Payments

function stripe(path, body) {
  return fetch(STRIPE + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + process.env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded', 'Stripe-Version': VERSION },
    body: body ? new URLSearchParams(body) : undefined,
  }).then((r) => r.json().then((j) => (r.ok ? j : Promise.reject(j))));
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const env = process.env;
  if (!env.STRIPE_SECRET_KEY) return res.status(503).json({});
  const week = String((req.method === 'POST' ? (req.body || {}).week : req.query.week) || '');
  if (!/^[a-z][a-z-]{1,40}$/.test(week) || week === 'purpose') return res.status(400).json({});   // Purpose is never sold
  const country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
  const full = !country || FULL.includes(country);

  try {
    if (req.method === 'GET' && req.query.paid) {
      const id = String(req.query.paid);
      if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return res.status(400).json({});
      const s = await stripe('/checkout/sessions/' + id);
      if (s.payment_status !== 'paid' || !s.metadata || s.metadata.week !== week) return res.status(402).json({});
      return res.status(200).json({ pass: s.id, done: new Date(s.created * 1000).toISOString().slice(0, 10) });
    }
    if (NOT_SOLD.includes(country)) return req.method === 'GET' ? res.status(200).json({ sold: false }) : res.status(403).json({});
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({});
    const found = await stripe('/prices?active=true&lookup_keys[]=' + week + (full ? '-199' : '-99')), price = found.data && found.data[0];
    if (!price) return res.status(404).json({});   // this week has no product yet: the page shows no offer
    if (req.method === 'GET') return res.status(200).json({ sold: true, price: full ? '$1.99' : '$0.99' });

    const page = 'https://' + req.headers.host + '/pray/' + week;
    const s = await stripe('/checkout/sessions', {
      mode: 'payment',
      'line_items[0][price]': price.id,
      'line_items[0][quantity]': '1',
      'managed_payments[enabled]': 'true',
      'metadata[week]': week,
      success_url: page + '?paid={CHECKOUT_SESSION_ID}#day-7',
      cancel_url: page + '#day-7',
    });
    return res.status(200).json({ url: s.url });
  } catch (e) {
    return res.status(502).json({});
  }
};
