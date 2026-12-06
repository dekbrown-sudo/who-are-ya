// WHO ARE YA? app bits: registers the service worker and offers "Add to Home Screen".
// The install tip never shows while a quiz is in progress, so it can't trip the
// leave-the-screen anti-cheat (tapping Install opens a system dialog).
(function () {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) { document.documentElement.classList.add('is-app'); return; }
  if (!/^https?:$/.test(location.protocol)) return;
  try { if (localStorage.getItem('way-install-dismissed')) return; } catch (e) {}

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null;
  // A quiz is in progress whenever the answer box is on screen.
  const playing = () => !!document.getElementById('guess');

  const css = document.createElement('style');
  css.textContent = `.way-install{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:50;
    display:flex;align-items:center;gap:10px;max-width:520px;margin:0 auto;padding:10px 12px;background:#0D0D0D;color:#fff;
    border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.3);font:600 14px/1.3 "Archivo","Helvetica Neue",Arial,sans-serif}
  .way-install img{width:40px;height:40px;border-radius:9px;flex:none}
  .way-install p{margin:0;flex:1}
  .way-install b{color:#FFE600}
  .way-install button{font:inherit;border:0;border-radius:8px;padding:8px 12px;cursor:pointer}
  .way-install .go{background:#FFE600;color:#0D0D0D;font-weight:800}
  .way-install .x{background:transparent;color:#bbb;padding:8px 6px;font-size:18px;line-height:1}`;
  document.head.appendChild(css);

  const bar = document.createElement('div');
  bar.className = 'way-install'; bar.hidden = true;
  bar.innerHTML = '<img src="icons/icon-192.png" alt=""><p></p><button class="go" hidden>Install</button><button class="x" aria-label="Close">✕</button>';
  const text = bar.querySelector('p'), go = bar.querySelector('.go');
  bar.querySelector('.x').onclick = () => { bar.remove(); try { localStorage.setItem('way-install-dismissed', '1'); } catch (e) {} };
  go.onclick = async () => {
    if (!deferred || playing()) return;
    deferred.prompt();
    const r = await deferred.userChoice.catch(() => null);
    deferred = null;
    if (r && r.outcome === 'accepted') bar.remove();
  };

  let ready = false;
  if (isIOS) {
    text.innerHTML = 'Get <b>WHO ARE YA?</b> as an app: tap Share <span aria-hidden="true">⎙</span> then <b>Add to Home Screen</b>.';
    ready = true;
  }
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferred = e;
    text.innerHTML = 'Get <b>WHO ARE YA?</b> on your home screen, like an app.';
    go.hidden = false; ready = true;
  });
  addEventListener('appinstalled', () => bar.remove());

  // Only show between quizzes (before you start, or on the result screen).
  setInterval(() => { if (bar.isConnected) bar.hidden = !ready || playing(); }, 700);
  addEventListener('DOMContentLoaded', () => document.body.appendChild(bar));
  if (document.readyState !== 'loading') document.body.appendChild(bar);
})();
