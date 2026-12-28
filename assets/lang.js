/* Nyelvváltó: magyar ↔ angol, minden oldalon. A választás megmarad oldalról oldalra.
   Az angol változat a Google Fordító automatikus fordítása; ahol van kézzel írt angol oldal
   (pl. karrier-en.html), oda irányít át. */
(function () {
  var KEY = 'nz-lang';
  var PAIRS = { 'karrier.html': 'karrier-en.html' }; // magyar oldal -> kézzel írt angol oldal
  var page = location.pathname.split('/').pop() || 'index.html';
  var pageLang = (document.documentElement.getAttribute('lang') || 'hu').slice(0, 2);

  function getPref() {
    try { var v = localStorage.getItem(KEY); if (v) return v; } catch (e) {}
    return /googtrans=\/hu\/en/.test(document.cookie) ? 'en' : 'hu';
  }
  function setCookie(val) {
    var host = location.hostname, exp = val ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT';
    var v = 'googtrans=' + (val || '') + exp + ';path=/';
    document.cookie = v;
    if (host.indexOf('.') > -1) { document.cookie = v + ';domain=' + host; document.cookie = v + ';domain=.' + host; }
  }
  function setPref(l) {
    try { localStorage.setItem(KEY, l); } catch (e) {}
    setCookie(l === 'en' ? '/hu/en' : '');
  }

  var pref = getPref();
  // kézzel írt párok
  if (pref === 'en' && PAIRS[page]) { location.replace(PAIRS[page] + location.hash); return; }
  for (var hu in PAIRS) { if (PAIRS[hu] === page && pref === 'hu') { location.replace(hu + location.hash); return; } }

  // stílus: a Google-sáv elrejtése + lebegő gomb
  var css = '.goog-te-banner-frame,iframe.skiptranslate,#goog-gt-tt,.goog-te-balloon-frame,#google_translate_element{display:none!important}' +
    'body{top:0!important;position:static!important}.goog-text-highlight{background:none!important;box-shadow:none!important}' +
    '.lang-float{position:fixed;right:16px;bottom:16px;z-index:9999;box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
    '.site-header .lang-btn{order:3}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    // meglévő, kézzel írt nyelvi linkek (pl. karrier-en.html HU gombja): csak a választást mentjük
    var existing = document.querySelectorAll('a.lang-btn[hreflang]');
    for (var i = 0; i < existing.length; i++) {
      existing[i].addEventListener('click', function () { setPref(this.getAttribute('hreflang') === 'en' ? 'en' : 'hu'); });
    }
    if (pageLang !== 'hu' || existing.length) return;

    var showEn = pref !== 'en';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'lang-btn notranslate';
    b.setAttribute('translate', 'no');
    b.textContent = showEn ? 'EN' : 'HU';
    b.title = showEn ? 'Read in English' : 'Magyar változat';
    b.setAttribute('aria-label', b.title);
    b.setAttribute('data-umami-event', showEn ? 'nyelv-en' : 'nyelv-hu');
    b.addEventListener('click', function () { setPref(showEn ? 'en' : 'hu'); location.reload(); });

    var anchor = document.querySelector('.site-header .theme-btn');
    if (anchor) anchor.parentNode.insertBefore(b, anchor);
    else { b.className += ' lang-float'; document.body.appendChild(b); }

    if (pref === 'en') {
      setCookie('/hu/en');
      var holder = document.createElement('div'); holder.id = 'google_translate_element'; document.body.appendChild(holder);
      window.nzGT = function () { new google.translate.TranslateElement({ pageLanguage: 'hu', includedLanguages: 'en', autoDisplay: false }, 'google_translate_element'); };
      var s = document.createElement('script');
      s.src = 'https://translate.google.com/translate_a/element.js?cb=nzGT';
      document.body.appendChild(s);
    }
  });
})();
