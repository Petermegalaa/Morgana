import {myPage} from './_mypage.js';
export const onRequestGet = ({request, env}) => myPage(request, env, 'ar');
export const onRequestHead = async ({request, env}) => { const r = await myPage(request, env, 'ar'); return new Response(null, {status: r.status, headers: r.headers}); };
