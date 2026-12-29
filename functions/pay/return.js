// GET /pay/return — customer comes back from Kashier. Verify the signature, record the payment, show the invoice.
import {verifyRedirect, applyPayment} from '../_kashier.js';
import {release} from '../api/book/release.js';
const page = (ar, en, href, ok) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Morgana</title><body style="font-family:Tahoma,system-ui,sans-serif;background:#f5f4f0;display:grid;place-items:center;min-height:100vh;margin:0">
<div style="background:#fff;border-radius:20px;padding:28px;max-width:420px;text-align:center;box-shadow:0 4px 30px rgba(0,0,0,.08)">
<div style="font-size:48px">${ok ? '✅' : '❌'}</div><h2 dir="rtl">${ar}</h2><p>${en}</p>
<a href="${href}" style="display:inline-block;margin-top:10px;background:#D9583B;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none">${ok ? 'فاتورة الحجز · Invoice' : 'رجوع · Back'}</a>${ok ? `<p dir="rtl" style="margin:16px 0 4px;font-size:15px">رقم الحجز · Booking no. <b style="letter-spacing:2px">${ok.ref}</b></p>
<a href="https://wa.me/?text=${encodeURIComponent('حجز Morgana · Morgana booking ' + ok.ref + '\nhttps://www.morganayacht.com' + href)}" style="display:block;margin-top:10px;background:#25D366;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none">📲 ابعت الفاتورة لنفسك على واتساب · Save to WhatsApp</a>
<a href="/my" style="display:block;margin-top:10px;color:#243f3b;padding:10px;border:1px solid #243f3b;border-radius:12px;text-decoration:none">📋 حجوزاتي · My bookings</a>` : ''}</div>${ok && ok.tx ? `<script>addEventListener('load',function(){if(window.gtag)gtag('event','purchase',{transaction_id:${JSON.stringify(String(ok.tx))},value:${+ok.val||0},currency:'EGP'})});(function w(n){var f=window.fbq;if(f&&f.getState){var h=location.href;history.replaceState(null,'','/pay/return');f('track','Purchase',{value:${+ok.val||0},currency:'EGP'},{eventID:${JSON.stringify(String(ok.tx))}});history.replaceState(null,'',h)}else if(n<40)setTimeout(function(){w(n+1)},250)})(0)</script>` : ''}</body></html>`,
  {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}});

export async function onRequestGet({request, env}) {
  const u = new URL(request.url), p = u.searchParams;
  const valid = env.KASHIER_API_KEY && await verifyRedirect(env, p);
  const orderId = p.get('merchantOrderId') || '';
  const id = orderId.split('-')[0];
  const date = id && await env.BOATS.get('bi:' + id);
  const raw = date && await env.BOATS.get(`bk:${date}:${id}`);
  const b0 = raw && JSON.parse(raw);
  if (!valid || !b0) return page('مقدرناش نتأكد من الدفع', 'We could not verify this payment. Please contact us on WhatsApp.', '/book', false);
  const inv = `/invoice/${b0.id}/${b0.tok}`;
  if (String(p.get('paymentStatus')).toUpperCase() !== 'SUCCESS') {
    await release(env, b0.id, b0.tok);   // not paid → the day is free again now; "try again" re-checks and holds it
    return page('الدفع ما تمّش', 'The payment did not go through. You can try again.', `/api/pay/kashier?id=${b0.id}&tok=${b0.tok}`, false);
  }
  const pb = await applyPayment(env, {orderId, transactionId: p.get('transactionId'), amount: p.get('amount')});
  if (pb && pb.conflict) return page('استلمنا الدفع، بس الميعاد ده اتحجز قبلك', 'We received your payment, but this time was booked just before you paid. Our team will contact you on WhatsApp right away to move your day or refund you in full.', 'https://wa.me/201028816191', false);
  return page('تم الدفع وتأكيد حجزك 🎉', 'Payment received — your booking is confirmed.', inv, {ref: b0.id.slice(0, 6).toUpperCase(), val: Number(p.get('amount')) || 0, tx: orderId, date: b0.date, boat: ({morgana: 'Morgana', portofino2: 'Portofino 2', coquette: 'Coquette'})[b0.boat] || b0.boatName || 'Morgana'});
}
