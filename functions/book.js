import {bookPage} from './_bookpage.js';
export const onRequestGet = ({request, env}) => bookPage(request, env, 'ar');
export const onRequestHead = async ({request, env}) => { const r = await bookPage(request, env, 'ar'); return new Response(null, {status: r.status, headers: r.headers}); };   // Google Business / crawlers check links with HEAD
