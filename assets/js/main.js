/* Ownexis — site behaviour: menu, appearance, current section, language choice, year. */
(function () {
  'use strict';

  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ------------------------------------------------------------- menu -- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  var setNav = function (open) {
    nav.setAttribute('data-open', open ? 'true' : 'false');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setNav(nav.getAttribute('data-open') !== 'true'); });
    nav.addEventListener('click', function (event) { if (event.target.closest('a')) { setNav(false); } });
  }

  /* ------------------------------------------------------- appearance -- */
  var themeBtn = document.querySelector('.theme__btn');
  var themeMenu = document.getElementById('theme-menu');
  var system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var options = themeMenu ? themeMenu.querySelectorAll('[data-theme-set]') : [];

  var applyTheme = function (pref) {
    var dark = pref === 'dark' || (pref === 'auto' && system && system.matches);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.setAttribute('data-theme-pref', pref);
    options.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-theme-set') === pref ? 'true' : 'false'); });
  };
  var setThemeMenu = function (open) {
    themeMenu.hidden = !open;
    themeBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  if (themeBtn && themeMenu) {
    applyTheme(root.getAttribute('data-theme-pref') || 'auto');
    themeBtn.addEventListener('click', function () { setThemeMenu(themeMenu.hidden); });
    options.forEach(function (b) {
      b.addEventListener('click', function () {
        var pref = b.getAttribute('data-theme-set');
        store.set('ownexis-theme', pref);
        applyTheme(pref);
        setThemeMenu(false);
        themeBtn.focus();
      });
    });
    document.addEventListener('click', function (event) {
      if (!themeMenu.hidden && !event.target.closest('.theme')) { setThemeMenu(false); }
    });
    if (system && system.addEventListener) {
      system.addEventListener('change', function () { if (root.getAttribute('data-theme-pref') === 'auto') { applyTheme('auto'); } });
    }
  }

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') { return; }
    if (nav && nav.getAttribute('data-open') === 'true') { setNav(false); toggle.focus(); }
    if (themeMenu && !themeMenu.hidden) { setThemeMenu(false); themeBtn.focus(); }
  });

  /* -------------------------------------------------- current section -- */
  var links = {};
  document.querySelectorAll('.nav a[href^="#"]:not(.btn)').forEach(function (a) { links[a.hash.slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var visible = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      var current = null;
      document.querySelectorAll('main > section[id]').forEach(function (s) { if (!current && visible[s.id]) { current = s.id; } });
      Object.keys(links).forEach(function (id) {
        if (id === current) { links[id].setAttribute('aria-current', 'true'); } else { links[id].removeAttribute('aria-current'); }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('main > section[id]').forEach(function (s) { observer.observe(s); });
  }

  /* Remember the language the visitor picks, so it wins over the automatic one next time. */
  document.querySelectorAll('a[hreflang]').forEach(function (link) {
    link.addEventListener('click', function () { store.set('ownexis-lang', link.getAttribute('hreflang')); });
  });

  /* On wide screens the cases sit side by side: open and close their details together. */
  var caseDetails = document.querySelectorAll('.cases .case__more');
  caseDetails.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (window.innerWidth < 1240) { return; }
      caseDetails.forEach(function (o) { o.open = d.open; });
    });
  });

  var year = document.querySelector('[data-year]');
  if (year) { year.textContent = String(new Date().getFullYear()); }
})();
