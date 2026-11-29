/* Shared behaviour for every page: theme, phone menu, career rail, lightbox. */
(function () {
  function init() {
    var root = document.documentElement;

    /* Theme: navy (or high contrast) <-> light. The choice is remembered across pages. */
    function navyTheme() {
      return window.matchMedia && matchMedia('(prefers-contrast: more)').matches ? 'contrast' : 'dark';
    }
    function setTheme(t) {
      root.setAttribute('data-theme', t);
      try { localStorage.setItem('theme', t); } catch (e) {}
    }
    document.querySelectorAll('#theme-toggle, [data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setTheme(root.getAttribute('data-theme') === 'light' ? navyTheme() : 'light');
      });
    });

    /* Phone menu */
    var burger = document.getElementById('nav-burger');
    var mnav = document.getElementById('mnav');
    if (burger && mnav) {
      var setMenu = function (open) {
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        mnav.hidden = !open;
        document.body.style.overflow = open ? 'hidden' : '';
      };
      burger.addEventListener('click', function () { setMenu(mnav.hidden); });
      mnav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mnav.hidden) setMenu(false); });
      window.addEventListener('resize', function () { if (window.innerWidth > 860 && !mnav.hidden) setMenu(false); });
    }

    /* Career rail: click to jump, highlight the release in view. */
    var rail = document.getElementById('log-rail');
    if (rail && 'IntersectionObserver' in window) {
      var buttons = rail.querySelectorAll('button');
      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          var t = document.getElementById(b.dataset.target);
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            buttons.forEach(function (b) { b.classList.remove('active'); });
            var match = rail.querySelector('[data-target="' + entry.target.id + '"]');
            if (match) match.classList.add('active');
          }
        });
      }, { rootMargin: '-20% 0px -65% 0px' });
      document.querySelectorAll('#career article[id]').forEach(function (r) { obs.observe(r); });
    }

    /* Writing page: filter articles by topic */
    var chips = document.querySelectorAll('.topic-chip');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var topic = chip.dataset.topic;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        document.querySelectorAll('.writing-row[data-topic], .writing-featured[data-topic]').forEach(function (row) {
          row.hidden = !!topic && row.dataset.topic !== topic;
        });
      });
    });

    /* Lightbox for zoomable images */
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxBlur = document.getElementById('lightbox-blur');
    var lightboxClose = document.getElementById('lightbox-close');
    if (lightbox && lightboxImg) {
      var openLightbox = function (img) {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || '';
        if (lightboxBlur) lightboxBlur.hidden = img.dataset.blur !== 'center';
        lightbox.classList.add('open');
      };
      var closeLightbox = function () {
        lightbox.classList.remove('open');
        lightboxImg.src = '';
      };
      document.querySelectorAll('img.zoomable').forEach(function (img) {
        img.addEventListener('click', function () { openLightbox(img); });
      });
      lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
      if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
