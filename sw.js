/* 직업상담사 2급 카드 — 인터넷 없이도 열리게 저장해 두는 일꾼
   index.html은 늘 새 걸 먼저 받아 오고(고친 게 바로 보이게), 나머지는 저장해 둔 걸 써. */
const CACHE = 'mj-study-1.1.0';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './words.json?v=2', './game.json?v=1', './exam.json?v=1'];
// 글씨체: 따로 저장 — 혹시 하나가 안 올라가 있어도 앱 업데이트는 막지 않음 (그땐 그 글씨만 폰 기본 글씨체로)
// 게임 제목 명조는 모두, 고딕(Pretendard)은 아이폰·아이패드·맥이 아닐 때만 — 애플 기기는 폰에 든 애플 SD 산돌고딕 Neo를 쓰니까 받을 필요 없음
const APPLE = /iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent);
const FONTS = ['./mj-serif-intro.woff2?v=3', ...(APPLE ? [] : ['./mj-sans.woff2?v=1'])];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => Promise.all(FONTS.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('mj-study-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 구글 시트 연결 등은 그대로 통과

  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (isPage) {
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
          return res;
        })
        .catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
