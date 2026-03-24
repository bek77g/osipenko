/* =========================================
   БГС ОСИПЕНКО — main.js
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────
     1. NAVBAR — scroll effect + burger menu
  ───────────────────────────────────────── */
  const navbar    = document.getElementById('navbar');
  const burgerBtn = document.getElementById('burgerBtn');
  const navMenu   = document.getElementById('navMenu');
  const navLinks  = document.querySelectorAll('.navbar__link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  burgerBtn.addEventListener('click', () => {
    burgerBtn.classList.toggle('active');
    navMenu.classList.toggle('open');
    document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      burgerBtn.classList.remove('active');
      navMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /* ─────────────────────────────────────────
     2. SCROLL REVEAL — Intersection Observer
  ───────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach((el, i) => {
    el.dataset.delay = (i % 6) * 80;
    revealObserver.observe(el);
  });


  /* ─────────────────────────────────────────
     3. GALLERY SLIDER + touch swipe + lightbox
  ───────────────────────────────────────── */
  const track      = document.getElementById('galleryTrack');
  const slides     = document.querySelectorAll('.gallery__slide');
  const prevBtn    = document.getElementById('galleryPrev');
  const nextBtn    = document.getElementById('galleryNext');
  const dotsWrap   = document.getElementById('galleryDots');

  if (track && slides.length > 0) {
    const SLIDES_VISIBLE = () => window.innerWidth < 480 ? 1 : window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;
    let current = 0;
    let isDragging = false;
    let startX = 0;
    let dragDelta = 0;

    function totalSteps() {
      return Math.max(0, slides.length - SLIDES_VISIBLE());
    }

    function getSlideWidth() {
      return slides[0].getBoundingClientRect().width;
    }

    function goTo(index) {
      const max = totalSteps();
      current = Math.max(0, Math.min(index, max));
      track.style.transform = `translateX(-${current * getSlideWidth()}px)`;
      updateDots();
    }

    function buildDots() {
      dotsWrap.innerHTML = '';
      const count = totalSteps() + 1;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('button');
        dot.className = 'gallery__dot' + (i === current ? ' active' : '');
        dot.setAttribute('aria-label', `Слайд ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      }
    }

    function updateDots() {
      const dots = dotsWrap.querySelectorAll('.gallery__dot');
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    function onDragStart(e) {
      isDragging = true;
      startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
      dragDelta = 0;
      track.style.transition = 'none';
    }

    function onDragMove(e) {
      if (!isDragging) return;
      const x = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
      dragDelta = x - startX;
      track.style.transform = `translateX(${-current * getSlideWidth() + dragDelta}px)`;
    }

    function onDragEnd() {
      if (!isDragging) return;
      isDragging = false;
      track.style.transition = '';
      if (dragDelta < -50) goTo(current + 1);
      else if (dragDelta > 50) goTo(current - 1);
      else goTo(current);
    }

    track.addEventListener('mousedown',   onDragStart);
    track.addEventListener('mousemove',   onDragMove);
    track.addEventListener('mouseup',     onDragEnd);
    track.addEventListener('mouseleave',  onDragEnd);
    track.addEventListener('touchstart',  onDragStart, { passive: true });
    track.addEventListener('touchmove',   onDragMove,  { passive: true });
    track.addEventListener('touchend',    onDragEnd);

    window.addEventListener('resize', () => {
      goTo(Math.min(current, totalSteps()));
      buildDots();
    });

    buildDots();
    goTo(0);
  }


  /* ─────────────────────────────────────────
     4. LIGHTBOX
  ───────────────────────────────────────── */
  const lightbox      = document.getElementById('lightbox');
  const lightboxImg   = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev  = document.getElementById('lightboxPrev');
  const lightboxNext  = document.getElementById('lightboxNext');
  const slideImgs     = document.querySelectorAll('.gallery__slide img');
  let lightboxIndex   = 0;

  function openLightbox(index) {
    lightboxIndex = index;
    lightboxImg.src   = slideImgs[index].src;
    lightboxImg.alt   = slideImgs[index].alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    lightboxPrev.style.display = '';
    lightboxNext.style.display = '';
  }

  function lightboxStep(dir) {
    lightboxIndex = (lightboxIndex + dir + slideImgs.length) % slideImgs.length;
    lightboxImg.src = slideImgs[lightboxIndex].src;
    lightboxImg.alt = slideImgs[lightboxIndex].alt;
  }

  slideImgs.forEach((img, i) => {
    img.addEventListener('click', () => openLightbox(i));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => lightboxStep(-1));
  lightboxNext.addEventListener('click', () => lightboxStep(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  lightboxStep(-1);
    if (e.key === 'ArrowRight') lightboxStep(1);
  });


  /* ─────────────────────────────────────────
     5. FLOORPLAN ZOOM (opens as lightbox)
  ───────────────────────────────────────── */
  const floorplanImg  = document.getElementById('floorplanImg');
  const floorplanZoom = document.getElementById('floorplanZoom');

  function openFloorplanLightbox() {
    lightboxImg.src = floorplanImg.src;
    lightboxImg.alt = floorplanImg.alt;
    lightbox.classList.add('open');
    lightboxPrev.style.display = 'none';
    lightboxNext.style.display = 'none';
    document.body.style.overflow = 'hidden';
  }

  if (floorplanImg) {
    floorplanImg.addEventListener('click', openFloorplanLightbox);
  }
  if (floorplanZoom) {
    floorplanZoom.addEventListener('click', openFloorplanLightbox);
  }



  /* ─────────────────────────────────────────
     6. CONTACT FORM + MODAL
  ───────────────────────────────────────── */
  const form       = document.getElementById('contactForm');
  const thankModal = document.getElementById('thankModal');
  const modalClose = document.getElementById('modalClose');
  const modalOk    = document.getElementById('modalOk');
  const nameInput  = document.getElementById('formName');
  const phoneInput = document.getElementById('formPhone');
  const nameError  = document.getElementById('nameError');
  const phoneError = document.getElementById('phoneError');

  function validateField(input, errorEl, validator) {
    const valid = validator(input.value.trim());
    input.classList.toggle('error', !valid);
    errorEl.classList.toggle('show', !valid);
    return valid;
  }

  const isNotEmpty  = (v) => v.length > 1;
  const isPhone     = (v) => /^[\d\s\+\(\)\-]{7,}$/.test(v);

  nameInput.addEventListener('input', () => {
    validateField(nameInput, nameError, isNotEmpty);
  });

  phoneInput.addEventListener('input', () => {
    validateField(phoneInput, phoneError, isPhone);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameOk  = validateField(nameInput,  nameError,  isNotEmpty);
    const phoneOk = validateField(phoneInput, phoneError, isPhone);
    if (!nameOk || !phoneOk) return;

    thankModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    form.reset();
  });

  function closeModal() {
    thankModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeModal);
  modalOk.addEventListener('click',    closeModal);
  thankModal.addEventListener('click', (e) => {
    if (e.target === thankModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && thankModal.classList.contains('open')) closeModal();
  });

});
