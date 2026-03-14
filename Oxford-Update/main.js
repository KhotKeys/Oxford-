/* ══════════════════════════════════════════════
   Gabriel Pawuoi | Oxford Experience
   main.js — essential interactions only
   No preloader · No canvas · No particles
══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  // ── Navbar scroll state & active link highlighting ──
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.ox-nav-link');
  const sections = document.querySelectorAll('section[id]');
  const bttBtn   = document.getElementById('back-to-top');

  function onScroll() {
    const scrollY = window.scrollY;

    // Scrolled shadow
    if (navbar) navbar.classList.toggle('scrolled', scrollY > 60);

    // Back to top visibility
    if (bttBtn) bttBtn.classList.toggle('visible', scrollY > 400);

    // Active nav link
    let current = '';
    sections.forEach(section => {
      if (scrollY >= section.offsetTop - 120) current = section.id;
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('active', href === '#' + current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── Mobile menu toggle ──
  const navToggle = document.getElementById('nav-toggle');
  const navMenu   = document.getElementById('nav-menu');

  function openMenu() {
    navMenu.classList.add('active');
    navToggle.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    navMenu.classList.remove('active');
    navToggle.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (navToggle && navMenu) {
    // Click to toggle
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      navMenu.classList.contains('active') ? closeMenu() : openMenu();
    });

    // Keyboard: Enter / Space on toggle
    navToggle.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        navMenu.classList.contains('active') ? closeMenu() : openMenu();
      }
    });

    // Close on any nav link click
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!navbar.contains(e.target)) closeMenu();
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // ── Global scrollToSection (used by onclick= buttons) ──
  window.scrollToSection = function (sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const offset = navbar ? navbar.offsetHeight + 10 : 80;
    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
  };

  // ── Smooth scroll for href="#..." links ──
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const id = this.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const offset = navbar ? navbar.offsetHeight + 10 : 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    });
  });

  // ── Back to top ──
  if (bttBtn) {
    bttBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ── Scroll reveal (lightweight IntersectionObserver) ──
  // Add reveal class to major grid/card items
  var revealSelectors = [
    '.ox-story-card',
    '.ox-oxford-card',
    '.ox-timeline-item',
    '.ox-gallery-item',
    '.ox-mosaic-item',
    '.ox-carry-card',
    '.ox-heaven-item',
    '.ox-hell-item',
  ].join(',');

  var revealItems = document.querySelectorAll(revealSelectors);

  // Add base CSS for reveal — only if not already set
  var revealStyle = document.createElement('style');
  revealStyle.textContent = `
    .will-reveal {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.5s ease, transform 0.5s ease;
    }
    .will-reveal.revealed {
      opacity: 1;
      transform: none;
    }
  `;
  document.head.appendChild(revealStyle);

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Stagger siblings
          var siblings = Array.from(entry.target.parentNode.children)
            .filter(function (c) { return c.classList.contains('will-reveal'); });
          var idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = (idx * 50) + 'ms';
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealItems.forEach(function (el) {
      el.classList.add('will-reveal');
      observer.observe(el);
    });
  } else {
    // Fallback: show all
    revealItems.forEach(function (el) { el.style.opacity = '1'; });
  }

  // ── Stat counter animation ──
  var statEls = document.querySelectorAll('.ox-stat-number[data-target]');

  function animateStat(el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    var duration = 1400;
    var start = performance.now();
    function tick(now) {
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(eased * target);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && statEls.length) {
    var statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateStat(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    statEls.forEach(function (el) { statObserver.observe(el); });
  }

  // ── Lightbox for gallery, mosaic, journey photos ──
  var lightboxTargets = document.querySelectorAll(
    '.ox-gallery-item, .ox-mosaic-item, .ox-heaven-item, .ox-hell-item, .ox-hero-mini-image'
  );

  // Build lightbox DOM
  var lb = document.createElement('div');
  lb.id = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-hidden', 'true');
  lb.style.cssText = [
    'position:fixed', 'inset:0', 'background:rgba(0,0,0,0.93)',
    'z-index:9999', 'display:flex', 'align-items:center', 'justify-content:center',
    'opacity:0', 'visibility:hidden', 'transition:opacity 0.2s ease,visibility 0.2s'
  ].join(';');

  var lbImg = document.createElement('img');
  lbImg.style.cssText = [
    'max-width:90vw', 'max-height:90vh', 'width:auto', 'height:auto',
    'object-fit:contain', 'border-radius:8px',
    'box-shadow:0 30px 80px rgba(0,0,0,0.6)', 'display:block'
  ].join(';');

  var lbClose = document.createElement('button');
  lbClose.setAttribute('aria-label', 'Close');
  lbClose.style.cssText = [
    'position:absolute', 'top:1.25rem', 'right:1.25rem',
    'width:44px', 'height:44px', 'border-radius:50%',
    'background:rgba(255,255,255,0.12)', 'color:#fff',
    'font-size:1.5rem', 'display:flex', 'align-items:center',
    'justify-content:center', 'cursor:pointer', 'border:none',
    'transition:background 0.2s', 'line-height:1'
  ].join(';');
  lbClose.textContent = '×';
  lbClose.onmouseenter = function () { lbClose.style.background = 'rgba(255,255,255,0.22)'; };
  lbClose.onmouseleave = function () { lbClose.style.background = 'rgba(255,255,255,0.12)'; };

  lb.appendChild(lbImg);
  lb.appendChild(lbClose);
  document.body.appendChild(lb);

  function openLightbox(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.style.opacity = '1';
    lb.style.visibility = 'visible';
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lb.style.opacity = '0';
    lb.style.visibility = 'hidden';
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(function () { lbImg.src = ''; }, 200);
  }

  lightboxTargets.forEach(function (item) {
    item.style.cursor = 'pointer';
    item.addEventListener('click', function () {
      var img = item.querySelector('img');
      if (img) openLightbox(img.src, img.alt);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });

});
