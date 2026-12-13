const crypto = require('crypto');
const reply = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { ok: false });
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return reply(503, { ok: false });
  let b;
  try { b = JSON.parse(event.body); } catch { return reply(400, { ok: false }); }
  const want = crypto.createHmac('sha256', secret).update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`).digest('hex');
  const got = String(b.razorpay_signature || '');
  const ok = got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want));
  return reply(ok ? 200 : 400, { ok });
};
