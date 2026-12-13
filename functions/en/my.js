import {myPage} from '../_mypage.js';
export const onRequestGet = ({request, env}) => myPage(request, env, 'en');
export const onRequestHead = async ({request, env}) => { const r = await myPage(request, env, 'en'); return new Response(null, {status: r.status, headers: r.headers}); };
