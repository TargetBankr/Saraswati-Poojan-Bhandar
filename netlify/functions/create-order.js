// Razorpay order banata hai. Amount server par ginte hain, browser ke number par bharosa nahi.
// Demo limit: rate core.js ki default list se lagte hain (admin ke badlaav sirf phone mein save hain).
const SPB = require('../../public/js/core.js');
const reply = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'POST only' });
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (!id || !secret) return reply(503, { error: 'Payment keys set nahi hain' });

  let body;
  try { body = JSON.parse(event.body); } catch { return reply(400, { error: 'Bad request' }); }
  const q = SPB.quote(SPB.seed(), body.cart || {}, body.mode);
  if (!q.total) return reply(400, { error: 'Cart khaali hai' });
  if (q.total !== body.total) return reply(409, { error: 'Rate match nahi hua' });

  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') },
    body: JSON.stringify({ amount: q.total * 100, currency: 'INR' }),
  });
  if (!res.ok) return reply(502, { error: 'Razorpay error' });
  const order = await res.json();
  return reply(200, { orderId: order.id, amount: order.amount });
};
