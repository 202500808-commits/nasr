/* Nasr game - start-screen Codevia link, home controls, registration preview,
   PWA self-update. Loaded from index.html with <script src=./update.js defer></script>.
   Touches nothing in the question bank, the audio rules, the teacher page or the
   registration flow: it only adds elements, a read-only preview of the welcome
   screen, and a service-worker update check. */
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
    '.home-pill:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
    '.nasr-preview-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;',
    'margin:0 0 14px;padding:10px 12px;border:1px dashed var(--accent);border-radius:10px;',
    'background:color-mix(in srgb,var(--accent) 10%,var(--card));font-size:12px;line-height:1.7;color:var(--ink)}',
    '.nasr-preview-bar b{color:var(--accent)}',
    '.nasr-preview-back{border:1px solid var(--accent);background:var(--accent);color:var(--accent-ink);',
    'border-radius:8px;padding:8px 12px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}',
    '.nasr-preview-back:active{transform:translateY(1px)}',
    '#s-welcome.nasr-preview #nameIn,#s-welcome.nasr-preview .choice{pointer-events:none;opacity:.7}',
    '#s-welcome.nasr-preview #pickHelp{display:none!important}',
    '.home-reg{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;',
    'margin:10px 0 12px;padding:11px 16px;border-radius:999px;',
    'border:1px solid color-mix(in srgb,var(--purple) 72%,#fff);',
    'background:linear-gradient(180deg,var(--purple),color-mix(in srgb,var(--purple) 78%,#000));',
    'color:#1b1626;font-family:inherit;font-size:14.5px;font-weight:900;cursor:pointer;text-align:right;',
    'box-shadow:0 8px 22px color-mix(in srgb,var(--purple) 30%,transparent)}',
    '.home-reg[hidden]{display:none}',
    '.home-reg:active{transform:translateY(1px)}',
    '.home-reg:focus-visible{outline:2px solid var(--purple);outline-offset:2px}',
    '.home-reg .hr-ico{font-size:17px;line-height:1}',
    '.home-reg .hr-txt{display:block;line-height:1.4}',
    '.home-reg small{display:block;font-size:11px;font-weight:700;color:rgba(27,22,38,.72);margin-top:2px}'
  ].join('');

  var previewing = false;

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

  /* ---------- registration screen: visible way in from home ---------- */
  /* The same read-only preview, reachable in one tap from the home screen so he
     does not have to go through settings. Nothing on the device changes. */

  function syncHomeReg() {
    var b = document.getElementById('homeRegBtn');
    if (b) b.hidden = !isRegistered();
  }

  function placeHomeRegistration() {
    var home = document.getElementById('s-home');
    if (!home || document.getElementById('homeRegBtn')) { syncHomeReg(); return; }
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'homeRegBtn';
    b.className = 'home-reg';
    b.dir = 'rtl';
    b.setAttribute('aria-label', 'افتح صفحة التسجيل - صورة المدرّس ونبذة عنه');
    b.innerHTML = '<span class="hr-ico" aria-hidden="true">\uD83D\uDDBC\uFE0F</span>' +
      '<span class="hr-txt">صفحة التسجيل<small>صورة المدرّس ونبذة عنه</small></span>';
    b.addEventListener('click', openRegistration);
    var ctaEl = document.querySelector('.codevia-cta[data-where="home"]');
    if (ctaEl && ctaEl.parentNode) {
      ctaEl.insertAdjacentElement('afterend', b);
    } else {
      var title = home.querySelector('.home-title');
      if (title && title.parentNode) title.insertAdjacentElement('afterend', b);
      else home.insertBefore(b, home.firstChild);
    }
    syncHomeReg();
  }

  /* ---------- registration screen (read-only preview) ---------- */
  /* A registered student never sees the welcome screen again, and there was no
     way back to it from inside the installed app short of clearing site data
     (which loses xp/lessons and re-registers under a new token). This shows the
     same screen with everything on the device left exactly as it is: the name
     field and the gender buttons are inert, «سجّل وابدأ» becomes a way back, and
     no registration call is ever made. */

  function studentName() {
    try { return (typeof S !== 'undefined' && S && S.name) ? String(S.name) : ''; } catch (e) { return ''; }
  }

  function isRegistered() {
    try {
      return !!(S.name && S.openRegistered && /^[a-f0-9]{64}$/.test(S.openToken || ''));
    } catch (e) { return false; }
  }

  function setPreview(on) {
    var w = document.getElementById('s-welcome');
    if (!w) return;
    var start = document.getElementById('startBtn');
    var bar = document.getElementById('nasrPreviewBar');
    if (on) {
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'nasrPreviewBar';
        bar.className = 'nasr-preview-bar';
        bar.setAttribute('role', 'status');
        w.insertBefore(bar, w.firstChild);
      }
      var name = studentName();
      bar.textContent = '';
      var txt = document.createElement('span');
      txt.appendChild(document.createTextNode(name ? 'إنت مسجل باسم ' : 'دي صفحة التسجيل.'));
      if (name) {
        var b = document.createElement('b');
        b.textContent = name;
        txt.appendChild(b);
      }
      txt.appendChild(document.createTextNode('. دي صفحة التسجيل زي أول مرة، وتسجيلك وتقدمك محفوظين.'));
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'nasr-preview-back';
      back.textContent = 'رجوع للرئيسية';
      bar.appendChild(txt);
      bar.appendChild(back);
      w.classList.add('nasr-preview');
      if (start) { start.textContent = 'رجوع للرئيسية'; start.classList.add('ghost'); }
      var ni = document.getElementById('nameIn');
      if (ni) { ni.value = name; ni.readOnly = true; }
      var homeTab = document.getElementById('tabHome');
      if (homeTab) homeTab.disabled = false;
    } else {
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      w.classList.remove('nasr-preview');
      if (start) { start.textContent = 'سجّل وابدأ'; start.classList.remove('ghost'); }
      var inp = document.getElementById('nameIn');
      if (inp) inp.readOnly = false;
    }
  }

  function clearHash() {
    try {
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    } catch (e) {}
  }

  function openRegistration() {
    if (!isRegistered()) {
      try { window.show('s-welcome'); } catch (e) {}
      return;
    }
    previewing = true;
    try { window.show('s-welcome'); } catch (e) {}
    setPreview(true);
    var homeTab = document.getElementById('tabHome');
    if (homeTab) homeTab.disabled = false;
  }

  function closePreview() {
    if (!previewing) return;
    previewing = false;
    setPreview(false);
    clearHash();
  }

  function hookShow() {
    if (typeof window.show !== 'function' || window.show.__nasrWrapped) return;
    var orig = window.show;
    var wrapped = function (id) {
      if (previewing && id !== 's-welcome') closePreview();
      var out = orig.apply(this, arguments);
      try { if (id === 's-home') syncHomeReg(); } catch (e) {}
      return out;
    };
    wrapped.__nasrWrapped = true;
    window.show = wrapped;
  }

  function wireRegistrationRoute() {
    var setName = document.getElementById('setName');
    if (setName && !document.getElementById('regPreviewBtn')) {
      var card = setName.closest('.card') || setName.parentNode;
      var sect = document.createElement('div');
      sect.className = 'sect';
      sect.textContent = 'صفحة التسجيل';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'regPreviewBtn';
      btn.className = 'btn ghost sm';
      btn.textContent = 'افتح صفحة التسجيل';
      btn.addEventListener('click', openRegistration);
      var hint = document.createElement('p');
      hint.className = 'small muted';
      hint.style.cssText = 'margin:8px 0 0;line-height:1.6';
      hint.textContent = 'هتشوف صفحة البداية وكارت المدرّب زي أول مرة. اسمك وتقدمك مش هيتغيروا.';
      var reset = document.getElementById('resetBtn');
      var anchor = (reset && reset.parentNode === card) ? reset : null;
      if (anchor) {
        card.insertBefore(sect, anchor);
        card.insertBefore(btn, anchor);
        card.insertBefore(hint, anchor);
      } else {
        card.appendChild(sect);
        card.appendChild(btn);
        card.appendChild(hint);
      }
    }

    /* taps on the welcome screen while previewing: never start a registration */
    document.addEventListener('click', function (e) {
      if (!previewing) return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#startBtn') || t.closest('#tabHome') || t.closest('.nasr-preview-back')) {
        e.preventDefault();
        e.stopPropagation();
        closePreview();
        try { window.show('s-home'); } catch (err) {}
        return;
      }
      if (t.closest('#s-welcome .choice')) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    /* a link he can keep: .../nasr/#register */
    function fromHash() {
      if (location.hash === '#register') {
        clearHash();
        openRegistration();
      }
    }
    window.addEventListener('hashchange', fromHash);
    fromHash();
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

  /* ---------- device type for the teacher roster ---------- */
  /* The teacher page shows which kind of device a student registered from. This
     sends one short label per device, once, so the roster never has to guess.
     It touches nothing else: no name, no progress, no token, no registration. */

  var DEVICE_URL = 'https://hdljgmzfmavvsmvomhfc.supabase.co';
  var DEVICE_KEY = 'sb_publishable_GjWLsty4KEpr2l_qnVz6mg_aA0lAO6X';

  function deviceLabel() {
    try {
      var ua = navigator.userAgent || '';
      if (/iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iPad';
      if (/iPhone|iPod/.test(ua)) return 'iPhone';
      if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android' : 'Android tablet';
      if (/Windows/.test(ua)) return 'Windows';
      if (/Macintosh|Mac OS X/.test(ua)) return 'Mac';
      if (/Linux|X11/.test(ua)) return 'Linux';
    } catch (e) {}
    return '';
  }

  var deviceBusy = false;
  function sendDevice() {
    if (deviceBusy || !isRegistered()) return;
    var label = deviceLabel();
    if (!label) return;
    var key = 'nasrDevice.' + label;
    try { if (localStorage.getItem(key) === '1') return; } catch (e) {}
    var token = S.openToken;
    if (!/^[a-f0-9]{64}$/.test(token || '')) return;
    deviceBusy = true;
    fetch(DEVICE_URL + '/rest/v1/rpc/nasr_open_set_device', {
      method: 'POST', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json', apikey: DEVICE_KEY },
      body: JSON.stringify({ p_token: token, p_device: label }),
      signal: (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(9000) : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('device_failed');
      try { localStorage.setItem(key, '1'); } catch (e) {}
    }).catch(function () {}).then(function () { deviceBusy = false; });
  }

  function watchRegistration() {
    var btn = document.getElementById('startBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var tries = 0;
      var timer = setInterval(function () {
        tries++;
        if (isRegistered()) { clearInterval(timer); sendDevice(); }
        else if (tries > 12) clearInterval(timer);
      }, 1500);
    }, true);
  }

  function deviceStart() {
    setTimeout(sendDevice, 2500);
    watchRegistration();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') sendDevice();
    });
  }

  function start() {
    try { addStyle(); } catch (e) {}
    try { placeLinks(); } catch (e) {}
    try { placeHomeRegistration(); } catch (e) {}
    try { placeHomeControls(); } catch (e) {}
    try { hookShow(); } catch (e) {}
    try { wireRegistrationRoute(); } catch (e) {}
    try { deviceStart(); } catch (e) {}
    try { swUpdates(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
