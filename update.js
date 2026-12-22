/* Nasr game - start-screen Codevia link, home controls, PWA self-update.
   Loaded from index.html with <script src=./update.js defer></script>.
   Touches nothing in the question bank, the audio rules, the teacher page or the
   registration flow: it only adds elements and a service-worker update check. */
(function () {
  'use strict';

  var CODEVIA_URL = 'https://202500808-commits.github.io/';
  var CODEVIA_LABEL = 'موقع كوديفيا';

  var CSS = [
    '.codevia-cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;',
    'margin:14px 0 2px;padding:13px 16px;border-radius:10px;border:1px solid var(--accent);',
    'background:var(--accent);color:var(--accent-ink);font-family:inherit;font-size:15px;font-weight:800;',
    'text-decoration:none;letter-spacing:.2px;box-shadow:0 8px 20px color-mix(in srgb,var(--accent) 26%,transparent)}',
    '.codevia-cta:active{transform:translateY(1px)}',
    '.codevia-cta:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
    '.codevia-cta .cv-arrow{font-size:13px;opacity:.9}',
    '.home-pill{display:inline-flex;align-items:center;justify-content:center;gap:5px;border:1px solid var(--accent);',
    'background:color-mix(in srgb,var(--accent) 12%,var(--card));color:var(--accent);border-radius:8px;',
    'padding:8px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}',
    '.home-pill:active{transform:translateY(1px)}',
    '.home-pill:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'
  ].join('');

  function addStyle() {
    if (document.getElementById('nasr-update-style')) return;
    var s = document.createElement('style');
    s.id = 'nasr-update-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function cta(where) {
    var a = document.createElement('a');
    a.className = 'codevia-cta';
    a.href = CODEVIA_URL;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.dir = 'rtl';
    a.lang = 'ar';
    a.setAttribute('data-where', where);
    a.innerHTML = '<span>' + CODEVIA_LABEL + '</span><span class="cv-arrow" aria-hidden="true">\u2197</span>';
    return a;
  }

  function placeLinks() {
    var about = document.getElementById('aboutBlock');
    if (about && about.parentNode && !document.querySelector('.codevia-cta[data-where="welcome"]')) {
      about.insertAdjacentElement('afterend', cta('welcome'));
    }
    var homeTitle = document.querySelector('#s-home .home-title');
    if (homeTitle && homeTitle.parentNode && !document.querySelector('.codevia-cta[data-where="home"]')) {
      homeTitle.insertAdjacentElement('afterend', cta('home'));
    }
  }

  function quietAudio() {
    try { if (typeof window.stopWinAudio === 'function') window.stopWinAudio(); } catch (e) {}
  }

  function goHome() {
    quietAudio();
    try { window.show('s-home'); } catch (e) {}
  }

  function homeFromQuiz() {
    quietAudio();
    var quit = document.getElementById('quitBtn');
    if (quit) { quit.click(); return; }
    goHome();
  }

  function placeHomeControls() {
    var quizTop = document.querySelector('#s-quiz .top');
    if (quizTop && !document.getElementById('homePill')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'homePill';
      b.className = 'home-pill';
      b.setAttribute('aria-label', 'رجوع للرئيسية');
      b.innerHTML = '<span aria-hidden="true">\u2302</span><span>الرئيسية</span>';
      b.addEventListener('click', homeFromQuiz);
      var quit = document.getElementById('quitBtn');
      if (quit && quit.parentNode === quizTop) quit.insertAdjacentElement('afterend', b);
      else quizTop.appendChild(b);
    }

    ['homeBtn', 'againBtn'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn || btn.getAttribute('data-nasr-audio') === '1') return;
      btn.setAttribute('data-nasr-audio', '1');
      btn.addEventListener('click', quietAudio, true);
    });

    var homeBtn = document.getElementById('homeBtn');
    if (homeBtn && homeBtn.getAttribute('data-nasr-label') !== '1') {
      homeBtn.setAttribute('data-nasr-label', '1');
      homeBtn.textContent = '\u2302 الرئيسية';
    }
  }

  function swUpdates() {
    if (!('serviceWorker' in navigator)) return;
    var ok = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!ok) return;

    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;

    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading || !hadController) return;
      var guarded = false;
      try { guarded = sessionStorage.getItem('nasrSwReload') === '1'; } catch (e) {}
      if (guarded) return;
      reloading = true;
      try { sessionStorage.setItem('nasrSwReload', '1'); } catch (e) {}
      location.reload();
    });

    function check() {
      navigator.serviceWorker.getRegistration().then(function (r) {
        if (r) { try { r.update(); } catch (e) {} }
      }).catch(function () {});
    }

    window.addEventListener('load', check);
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') check();
    });
    setInterval(check, 30 * 60 * 1000);

    window.addEventListener('load', function () {
      setTimeout(function () {
        try { sessionStorage.removeItem('nasrSwReload'); } catch (e) {}
      }, 8000);
    });
  }

  function start() {
    try { addStyle(); } catch (e) {}
    try { placeLinks(); } catch (e) {}
    try { placeHomeControls(); } catch (e) {}
    try { swUpdates(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
