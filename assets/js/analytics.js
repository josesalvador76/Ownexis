/* Ownexis — audience measurement, only with the visitor's consent.
   Nothing from Google is requested until the visitor presses "Accept". */
(function () {
  'use strict';

  var ID = 'G-RX5D4W5280';
  var KEY = 'ownexis-consent';
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;      /* ask again after a year */
  var LIVE = /(^|\.)ownexis\.com$/.test(location.hostname);
  var es = document.documentElement.lang === 'es';
  var link = document.querySelector('[data-privacy]');
  var T = es ? {
    label: 'Aviso de cookies',
    text: 'Con su permiso, Ownexis usa cookies de Google Analytics para saber cuántas personas visitan la web y qué páginas leen. Si las rechaza, la web funciona igual.',
    more: 'Privacidad y cookies', yes: 'Aceptar', no: 'Rechazar'
  } : {
    label: 'Cookie notice',
    text: 'With your permission, Ownexis uses Google Analytics cookies to see how many people visit this site and which pages they read. If you reject them, the site works just the same.',
    more: 'Privacy and cookies', yes: 'Accept', no: 'Reject'
  };

  var memory = null;
  var read = function () {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && (c.v === 'granted' || c.v === 'denied') && Date.now() - c.t < MAX_AGE) { return c.v; }
    } catch (e) {}
    return memory;
  };
  var write = function (v) {
    memory = v;
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  };

  /* ------------------------------------------------------ measurement -- */
  var loaded = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  var start = function () {
    window['ga-disable-' + ID] = false;
    if (loaded || !LIVE) { return; }
    loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 34128000, cookie_update: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  };

  var stop = function () {
    window['ga-disable-' + ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) { return; }
      ['', '; domain=' + location.hostname, '; domain=.ownexis.com'].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  };

  /* The actions that matter. No address or number is sent, only which one was pressed. */
  document.addEventListener('click', function (event) {
    var a = event.target.closest ? event.target.closest('a[href]') : null;
    if (!a || read() !== 'granted') { return; }
    var href = a.getAttribute('href'), name = '', topic = 'general';
    if (href.indexOf('mailto:') === 0) {
      name = 'contact_email';
      if (/subject=(Segunda|Second)/i.test(href)) { topic = 'second_opinion'; }
    } else if (href.indexOf('tel:') === 0) { name = 'contact_phone'; }
    else if (href.indexOf('https://wa.me/') === 0) { name = 'contact_whatsapp'; }
    else if (/Dossier.*\.pdf/i.test(href)) { name = 'dossier_download'; }
    if (name) { gtag('event', name, { topic: topic, site_language: es ? 'es' : 'en' }); }
  });

  /* ----------------------------------------------------------- notice -- */
  var box = null;
  var close = function () { if (box) { box.remove(); box = null; } };
  var choose = function (v) {
    write(v);
    if (v === 'granted') { start(); } else { stop(); }
    close();
  };
  var open = function (focus) {
    if (!box) {
      box = document.createElement('section');
      box.className = 'consent';
      box.setAttribute('aria-label', T.label);
      box.innerHTML = '<p class="consent__text"></p><div class="consent__actions"><button type="button" class="consent__btn" data-v="denied"></button><button type="button" class="consent__btn" data-v="granted"></button></div>';
      var p = box.querySelector('p'), b = box.querySelectorAll('button');
      p.textContent = T.text + ' ';
      if (link) {
        var a = document.createElement('a');
        a.href = link.href; a.textContent = T.more; p.appendChild(a);
      }
      b[0].textContent = T.no; b[1].textContent = T.yes;
      b.forEach(function (x) { x.addEventListener('click', function () { choose(x.getAttribute('data-v')); }); });
      document.body.appendChild(box);
    }
    if (focus) { box.querySelector('button').focus(); }
  };

  document.querySelectorAll('[data-consent-open]').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () { open(true); });
  });

  var choice = read();
  if (choice === 'granted') { start(); } else if (!choice) { open(false); }
})();
