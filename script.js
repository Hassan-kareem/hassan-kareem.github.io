(function () {
  'use strict';

  var STORAGE_KEY = 'hk-theme';
  var DEFAULT_PHRASE = 'اردو زبان کی نفاست، ہر اسکرین پر';
  var DEFAULT_SIZE = 44;
  var DEFAULT_WEIGHT = '400';

  var root = document.documentElement;
  var themeMeta = document.getElementById('theme-color-meta');
  var themeToggle = document.getElementById('theme-toggle');
  var header = document.getElementById('site-header');
  var menuToggle = document.getElementById('menu-toggle');
  var drawer = document.getElementById('mobile-drawer');
  var backdrop = document.getElementById('drawer-backdrop');
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-drawer-links a[href^="#"]')
  );

  /* Dynamic copyright year & Intl-formatted count */
  var yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var downloadCountEl = document.getElementById('download-count');
  if (downloadCountEl && typeof Intl !== 'undefined') {
    downloadCountEl.textContent = new Intl.NumberFormat(undefined).format(20315) + '+';
  }

  /* Theme toggle (Ink dark / Paper light) */
  function applyTheme(theme) {
    var next = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    if (themeMeta) {
      themeMeta.setAttribute('content', next === 'light' ? '#f6f3ed' : '#0c0c0e');
    }
    if (themeToggle) {
      var isLight = next === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark ink theme' : 'Switch to light paper theme'
      );
    }
  }

  applyTheme(root.getAttribute('data-theme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        /* Storage unavailable; keep in-memory state */
      }
    });
  }

  function clearNavActive() {
    navLinks.forEach(function (link) {
      link.classList.remove('is-active');
      link.removeAttribute('aria-current');
    });
  }

  /* Header scroll border */
  function onScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    if (window.scrollY < 160) {
      clearNavActive();
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Accessible Mobile Drawer */
  function setDrawerOpen(open) {
    if (!menuToggle || !drawer || !backdrop) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
    drawer.hidden = !open;
    backdrop.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      var firstLink = drawer.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  }

  if (menuToggle && drawer && backdrop) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    backdrop.addEventListener('click', function () {
      setDrawerOpen(false);
      menuToggle.focus();
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
      }
    });
  }

  /* Active Navigation Tracking */
  var sections = ['work', 'specimen', 'about', 'community']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        if (window.scrollY < 160) {
          clearNavActive();
          return;
        }
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var activeHref = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            var match = link.getAttribute('href') === activeHref;
            link.classList.toggle('is-active', match);
            if (match) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* Interactive Urdu Nastaliq Specimen */
  var specimenInput = document.getElementById('specimen-input');
  var sizeSlider = document.getElementById('specimen-size');
  var sizeOut = document.getElementById('specimen-size-out');
  var presetButtons = Array.prototype.slice.call(document.querySelectorAll('[data-preset]'));
  var weightButtons = Array.prototype.slice.call(document.querySelectorAll('[data-weight]'));
  var copyBtn = document.getElementById('specimen-copy');
  var resetBtn = document.getElementById('specimen-reset');
  var statusEl = document.getElementById('specimen-status');
  var statusTimer = null;

  function autoGrowSpecimen() {
    if (!specimenInput) return;
    specimenInput.style.height = 'auto';
    specimenInput.style.height = Math.max(148, specimenInput.scrollHeight + 8) + 'px';
  }

  function announce(message) {
    if (!statusEl) return;
    statusEl.textContent = message;
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
      statusEl.textContent = '';
    }, 2400);
  }

  function applySpecimenSize(px) {
    var val = Math.max(26, Math.min(68, Number(px) || DEFAULT_SIZE));
    if (specimenInput) {
      specimenInput.style.fontSize = val + 'px';
    }
    if (sizeSlider) {
      sizeSlider.value = String(val);
      sizeSlider.setAttribute('aria-valuetext', val + ' pixels');
    }
    if (sizeOut) {
      sizeOut.textContent = val + '\u00a0px';
    }
    autoGrowSpecimen();
  }

  function applySpecimenWeight(weight) {
    var w = weight === '700' ? '700' : '400';
    if (specimenInput) {
      specimenInput.style.fontWeight = w;
    }
    weightButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-weight') === w;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    autoGrowSpecimen();
  }

  function syncPresetHighlight(text) {
    presetButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-preset') === text;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  if (specimenInput) {
    /* Responsive sensible default on narrow phones */
    var initialSize = window.innerWidth < 560 ? 32 : DEFAULT_SIZE;
    applySpecimenSize(initialSize);
    applySpecimenWeight(DEFAULT_WEIGHT);

    window.addEventListener('resize', autoGrowSpecimen, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(autoGrowSpecimen);
    }

    presetButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var phrase = btn.getAttribute('data-preset') || DEFAULT_PHRASE;
        specimenInput.value = phrase;
        syncPresetHighlight(phrase);
        autoGrowSpecimen();
      });
    });

    weightButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applySpecimenWeight(btn.getAttribute('data-weight') || DEFAULT_WEIGHT);
      });
    });

    if (sizeSlider) {
      sizeSlider.addEventListener('input', function () {
        applySpecimenSize(sizeSlider.value);
      });
    }

    specimenInput.addEventListener('input', function () {
      syncPresetHighlight(specimenInput.value.trim());
      autoGrowSpecimen();
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        specimenInput.value = DEFAULT_PHRASE;
        syncPresetHighlight(DEFAULT_PHRASE);
        applySpecimenSize(window.innerWidth < 560 ? 32 : DEFAULT_SIZE);
        applySpecimenWeight(DEFAULT_WEIGHT);
        announce('Specimen reset.');
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = specimenInput.value.trim();
        if (!text) {
          announce('Enter Urdu text first.');
          specimenInput.focus();
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            function () { announce('Text copied.'); },
            function () { fallbackCopy(text); }
          );
        } else {
          fallbackCopy(text);
        }
      });
    }
  }

  function fallbackCopy(text) {
    try {
      var temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(temp);
      announce(ok ? 'Text copied.' : 'Copy manually from the box.');
    } catch (e) {
      announce('Copy manually from the box.');
    }
  }
})();
