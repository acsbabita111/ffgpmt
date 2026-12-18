/* FFGPMT shared script v2.7.0: top-bar offset, active menu, language choice, auto language (home page only) */
(function () {
  'use strict';
  var CODES = ['hi','en','zh','es','ar','fr','bn','pt','ru','id','ur','de','ja','mr','te','ko','he','ta','kn','gu','ml','pa','or','as','ne','ms','tl','vi','th','sw','tr','fa','uz','kk','az','so','am','ha','yo','zu','si','my','km','ps','sd'];
  var PAGE = document.documentElement.getAttribute('lang') || 'hi';
  function valid(c) { return typeof c === 'string' && CODES.indexOf(c) > -1; }
  function pathFor(c) { return c === 'hi' ? '/' : '/' + c + '/'; }
  function keepQuery() {
    var q = ''; try { var u = new URLSearchParams(location.search); u.delete('lang'); q = u.toString(); } catch (e) {}
    return (q ? '?' + q : '') + (location.hash || '');
  }
  function save(c) { if (valid(c)) { try { localStorage.setItem('ff_lang', c); } catch (e) {} } }
  function getSaved() {
    var v = ''; try { v = localStorage.getItem('ff_lang') || ''; } catch (e) {}
    if (v && !valid(v)) { try { localStorage.removeItem('ff_lang'); } catch (e) {} return ''; }
    return v;
  }

  /* ---- fixed top bar height and active menu ---- */
  var topNav = document.getElementById('information');
  function setNavOffset() {
    if (!topNav) return;
    var h = Math.ceil(topNav.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--nav-h', h + 'px');
  }
  window.addEventListener('resize', setNavOffset, { passive: true });
  window.addEventListener('load', setNavOffset);
  if ('ResizeObserver' in window && topNav) { new ResizeObserver(setNavOffset).observe(topNav); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(setNavOffset); }
  setNavOffset();
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('#information .navlinks a[href^="#"]'));
  var sections = navLinks.map(function (a) { return { link: a, sec: document.querySelector(a.getAttribute('href')) }; }).filter(function (x) { return x.sec; });
  function updateActive() {
    var off = (topNav ? topNav.getBoundingClientRect().height : 56) + 28, y = window.scrollY + off, active = null, i;
    for (i = 0; i < sections.length; i++) { if (sections[i].sec.offsetTop <= y) active = sections[i].link; }
    navLinks.forEach(function (a) {
      var on = a === active;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  window.addEventListener('resize', updateActive, { passive: true });
  updateActive();

  /* ---- language choice ---- */
  var sel = document.getElementById('lang45');
  if (sel) {
    sel.value = PAGE;
    sel.addEventListener('change', function () {
      var c = sel.value; if (!valid(c)) return;
      save(c); location.href = pathFor(c) + keepQuery();
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('a[data-lang]'), function (a) {
    a.addEventListener('click', function (ev) {
      var c = a.getAttribute('data-lang'); save(c);
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
      ev.preventDefault(); location.href = pathFor(c) + keepQuery();
    });
  });

  /* ---- notice after an automatic language switch ---- */
  var note = document.getElementById('ffNote');
  if (note && PAGE !== 'hi') {
    var flag = ''; try { flag = sessionStorage.getItem('ff_auto_note') || ''; sessionStorage.removeItem('ff_auto_note'); } catch (e) {}
    if (flag === PAGE) { note.classList.add('on'); setNavOffset(); }
  }

  /* ---- automatic language: ONLY on the Hindi home page, never on other pages ----
     order: 1) language the visitor chose earlier  2) browser language (not English)
            3) time zone  4) for India only: state (one lookup at ipwho.is)  5) stay Hindi */
  var isHome = PAGE === 'hi' && /^\/(index\.html)?$/.test(location.pathname);
  if (!isHome) return;
  var ua = navigator.userAgent || '';
  if (/bot|crawl|spider|lighthouse|facebookexternalhit|slurp|headless/i.test(ua) || navigator.webdriver) return;
  function go(c, byPlace) {
    if (!valid(c) || c === 'hi') return;
    if (byPlace) { try { sessionStorage.setItem('ff_auto_note', c); } catch (e) {} }
    location.replace(pathFor(c) + keepQuery());
  }
  /* IP state is only a hint (mobile networks often show another state), so we SUGGEST, never redirect */
  function suggest(c) {
    if (!valid(c) || c === 'hi') return;
    var name = c, o = sel && sel.querySelector('option[value="' + c + '"]');
    if (o) name = String(o.textContent || c).split('\u00b7')[0].trim();
    var bar = document.createElement('div'); bar.className = 'ff-suggest on'; bar.setAttribute('role', 'status');
    var t = document.createElement('span'); t.textContent = '\u0915\u094d\u092f\u093e \u0906\u092a \u092f\u0939 \u092a\u0947\u091c \u0905\u092a\u0928\u0940 \u092d\u093e\u0937\u093e \u092e\u0947\u0902 \u0926\u0947\u0916\u0928\u093e \u091a\u093e\u0939\u0947\u0902\u0917\u0947?';
    var a = document.createElement('a'); a.href = pathFor(c) + keepQuery(); a.textContent = name; a.lang = c;
    a.addEventListener('click', function () { save(c); });
    var b = document.createElement('button'); b.type = 'button'; b.textContent = '\u0928\u0939\u0940\u0902, \u0939\u093f\u0902\u0926\u0940';
    b.addEventListener('click', function () { save('hi'); bar.className = 'ff-suggest'; });
    bar.appendChild(t); bar.appendChild(a); bar.appendChild(b); document.body.appendChild(bar);
  }
  var qp = null; try { qp = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  if (qp !== null) { if (valid(qp)) { save(qp); if (qp !== 'hi') { location.replace(pathFor(qp) + keepQuery()); } } return; }
  var saved = getSaved();
  if (saved) { if (saved !== 'hi') { location.replace(pathFor(saved) + keepQuery()); } return; }
  var otherLang = false;
  var L = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''], i, c;
  for (i = 0; i < L.length; i++) {
    c = String(L[i]).toLowerCase().split('-')[0];
    if (c === 'fil') c = 'tl'; if (c === 'iw') c = 'he'; if (c === 'in') c = 'id';
    if (c === 'en' || c === '') continue;
    if (valid(c)) { go(c, false); return; }
    otherLang = true; /* a browser language we do not have: never send anything to the IP service */
  }
  var TZ = { 'Asia/Tokyo':'ja','Asia/Seoul':'ko','Asia/Shanghai':'zh','Asia/Hong_Kong':'zh','Asia/Taipei':'zh','Asia/Macau':'zh','Europe/Berlin':'de','Europe/Vienna':'de','Europe/Zurich':'de','Europe/Paris':'fr','Europe/Brussels':'fr','Europe/Madrid':'es','America/Mexico_City':'es','America/Bogota':'es','America/Lima':'es','America/Santiago':'es','America/Argentina/Buenos_Aires':'es','America/Caracas':'es','Europe/Lisbon':'pt','America/Sao_Paulo':'pt','Europe/Moscow':'ru','Asia/Dhaka':'bn','Asia/Karachi':'ur','Asia/Kathmandu':'ne','Asia/Katmandu':'ne','Asia/Colombo':'si','Asia/Jakarta':'id','Asia/Bangkok':'th','Asia/Ho_Chi_Minh':'vi','Asia/Saigon':'vi','Asia/Kuala_Lumpur':'ms','Asia/Manila':'tl','Asia/Tehran':'fa','Asia/Jerusalem':'he','Asia/Tel_Aviv':'he','Europe/Istanbul':'tr','Africa/Nairobi':'sw','Africa/Dar_es_Salaam':'sw','Africa/Kampala':'sw','Africa/Addis_Ababa':'am','Africa/Mogadishu':'so','Asia/Riyadh':'ar','Asia/Dubai':'ar','Africa/Cairo':'ar','Asia/Baghdad':'ar','Asia/Kuwait':'ar','Asia/Qatar':'ar','Asia/Amman':'ar','Asia/Beirut':'ar','Africa/Casablanca':'ar','Africa/Algiers':'ar','Africa/Tunis':'ar','Asia/Tashkent':'uz','Asia/Almaty':'kk','Asia/Baku':'az','Asia/Yangon':'my','Asia/Rangoon':'my','Asia/Phnom_Penh':'km','Asia/Kabul':'ps' };
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  if (TZ[tz]) { go(TZ[tz], true); return; }
  var IN = (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta');
  if (tz && !IN) { go('en', true); return; } /* other countries without a listed language: English */
  if (IN && !otherLang) {
    var STATE = { 'maharashtra':'mr','karnataka':'kn','tamil nadu':'ta','kerala':'ml','telangana':'te','andhra pradesh':'te','gujarat':'gu','punjab':'pa','west bengal':'bn','odisha':'or','orissa':'or','assam':'as' };
    var cached = ''; try { cached = sessionStorage.getItem('ff_auto') || ''; } catch (e) {}
    if (cached) { if (cached !== 'hi') suggest(cached); return; }
    var ac = ('AbortController' in window) ? new AbortController() : null;
    var to = setTimeout(function () { if (ac) ac.abort(); }, 2500);
    fetch('https://ipwho.is/?fields=success,country_code,region', ac ? { signal: ac.signal, cache: 'no-store' } : { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (g) {
        clearTimeout(to);
        var st = (g && g.success !== false && g.country_code === 'IN') ? (STATE[String(g.region || '').toLowerCase()] || 'hi') : 'hi';
        try { sessionStorage.setItem('ff_auto', st); } catch (e) {}
        suggest(st);
      })
      .catch(function () { clearTimeout(to); try { sessionStorage.setItem('ff_auto', 'hi'); } catch (e) {} /* stay Hindi, do not ask again in this session */ });
  }
})();
