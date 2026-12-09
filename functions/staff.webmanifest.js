// Install the staff app on the phone's home screen.
const M = {name: 'Morgana · الحجوزات', short_name: 'حجوزات Morgana', id: '/staff', start_url: '/staff', scope: '/staff', display: 'standalone',
  background_color: '#f3f1ec', theme_color: '#0f4c5c', lang: 'ar', dir: 'rtl',
  icons: [{src: '/img/app-192.png', sizes: '192x192', type: 'image/png'}, {src: '/img/app-512.png', sizes: '512x512', type: 'image/png'}]};
export const onRequestGet = () => new Response(JSON.stringify(M), {headers: {'content-type': 'application/manifest+json'}});
