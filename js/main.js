/* ==========================================================================
   U-VIBE Renewal — GSAP ScrollTrigger, Lenis, Magnetic & Micro-Interactions
   ========================================================================== */
(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';

  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL
     ------------------------------------------------------------------------ */
  let lenis = null;
  let scrollVelocity = 0;

  if (typeof window.Lenis !== 'undefined' && !prefersReduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    lenis.on('scroll', (e) => {
      scrollVelocity = e.velocity || 0;
      if (hasScrollTrigger) ScrollTrigger.update();
    });

    if (hasGSAP) {
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => {
        lenis.raf(t);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  function scrollToTarget(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -72, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // Smooth anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      e.preventDefault();
      closeMobileMenu();
      scrollToTarget(href);
    });
  });

  /* ------------------------------------------------------------------------
     2. CINEMATIC PRELOADER + HERO ENTRANCE
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');
  const preloaderPercent = document.getElementById('preloaderPercent');

  function playHeroEntrance() {
    document.body.classList.remove('is-loading');

    if (!hasGSAP || prefersReduced) return;

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo(
      '.hero__title .line-inner',
      { yPercent: 115, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.15, stagger: 0.12 }
    )
      .fromTo(
        '.reveal-hero',
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.1 },
        '-=0.75'
      )
      .fromTo(
        '.scroll-cue',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.8 },
        '-=0.4'
      );
  }

  function runPreloader() {
    if (!preloader) {
      playHeroEntrance();
      return;
    }

    if (prefersReduced || !hasGSAP) {
      preloader.style.display = 'none';
      playHeroEntrance();
      return;
    }

    const counter = { val: 0 };
    const tl = gsap.timeline();

    tl.to(counter, {
      val: 100,
      duration: 1.05,
      ease: 'power3.inOut',
      onUpdate: () => {
        const p = Math.round(counter.val);
        if (preloaderBar) preloaderBar.style.width = p + '%';
        if (preloaderPercent) preloaderPercent.textContent = String(p).padStart(2, '0') + '%';
      }
    })
      .to('.preloader__content', {
        y: -24,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.in'
      })
      .to(
        preloader,
        {
          yPercent: -100,
          duration: 0.85,
          ease: 'expo.inOut',
          onStart: () => playHeroEntrance(),
          onComplete: () => {
            preloader.style.display = 'none';
          }
        },
        '-=0.18'
      );
  }

  runPreloader();

  /* ------------------------------------------------------------------------
     3. HEADER SCROLL STATE & SCROLL PROGRESS BAR
     ------------------------------------------------------------------------ */
  const header = document.getElementById('header');
  const progressBar = document.getElementById('scrollProgressBar');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = [...document.querySelectorAll('main section[id]')];

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    }

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 40);
    }

    // Active nav highlight
    let currentId = '';
    for (const sec of sections) {
      const top = sec.offsetTop - 220;
      if (scrollY >= top) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + currentId);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     4. CUSTOM CURSOR & MAGNETIC BUTTONS (DESKTOP POINTER)
     ------------------------------------------------------------------------ */
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const cursorLabel = document.getElementById('cursorLabel');

  if (isFinePointer && !prefersReduced && cursorDot && cursorRing) {
    document.body.classList.add('has-custom-cursor');

    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let rx = cx;
    let ry = cy;
    let cursorVisible = false;

    window.addEventListener('pointermove', (e) => {
      cx = e.clientX;
      cy = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        cursorDot.style.opacity = '1';
        cursorRing.style.opacity = '1';
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });

    function animateCursor() {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      cursorDot.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      cursorRing.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);

    // Interactive hover targets
    document.querySelectorAll('a, button, [data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        const label = el.getAttribute('data-cursor');
        if (label && cursorLabel) {
          cursorLabel.textContent = label;
          cursorRing.classList.add('is-labeled');
          cursorRing.classList.remove('is-hover');
        } else {
          cursorRing.classList.add('is-hover');
        }
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('is-hover', 'is-labeled');
      });
    });

    // Magnetic button physics
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.28;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. SPOTLIGHT GLOW & 3D TILT CARDS
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');

      if (card.hasAttribute('data-tilt') && isFinePointer && !prefersReduced) {
        const rx = ((y / rect.height) - 0.5) * -9;
        const ry = ((x / rect.width) - 0.5) * 9;
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      if (card.hasAttribute('data-tilt')) {
        card.style.transform = '';
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. REFINED KINETIC CAPABILITY STRIP (SMOOTH & HOVER-SLOW)
     ------------------------------------------------------------------------ */
  const marqueeTrack = document.getElementById('marqueeTrack1');
  if (marqueeTrack && !prefersReduced) {
    let offset = 0;
    let isHovered = false;
    const baseSpeed = 0.5;

    marqueeTrack.addEventListener('mouseenter', () => { isHovered = true; });
    marqueeTrack.addEventListener('mouseleave', () => { isHovered = false; });

    function tickMarquee() {
      const firstGroup = marqueeTrack.firstElementChild;
      if (firstGroup) {
        const groupWidth = firstGroup.offsetWidth;
        const boost = Math.min(Math.abs(scrollVelocity) * 0.08, 3.2);
        const dir = scrollVelocity < -0.5 ? -1 : 1;
        const speed = isHovered ? 0.14 : (baseSpeed + boost);
        offset += speed * dir;

        if (offset >= groupWidth) offset -= groupWidth;
        if (offset < 0) offset += groupWidth;

        marqueeTrack.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      scrollVelocity *= 0.92;
      requestAnimationFrame(tickMarquee);
    }
    requestAnimationFrame(tickMarquee);
  }

  /* ------------------------------------------------------------------------
     7. GSAP SCROLL ANIMATIONS (REVEALS, MANIFESTO, PARALLAX, PROCESS RAIL)
     ------------------------------------------------------------------------ */
  if (hasGSAP && hasScrollTrigger && !prefersReduced) {
    // Generic reveal-up elements
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.from(el, {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Service cards stagger
    gsap.from('.reveal-card', {
      y: 48,
      opacity: 0,
      duration: 0.95,
      stagger: 0.14,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: '.services-grid',
        start: 'top 82%',
        once: true
      }
    });

    // Scroll-scrubbed manifesto word lighting
    const manifestoEl = document.getElementById('manifestoText');
    if (manifestoEl) {
      const rawText = manifestoEl.textContent.trim();
      const words = rawText.split(/\s+/);
      manifestoEl.innerHTML = words.map((w) => `<span class="word">${w}</span>`).join(' ');
      const wordEls = manifestoEl.querySelectorAll('.word');

      ScrollTrigger.create({
        trigger: manifestoEl,
        start: 'top 82%',
        end: 'bottom 45%',
        scrub: true,
        onUpdate: (self) => {
          const litCount = Math.round(self.progress * wordEls.length);
          wordEls.forEach((w, idx) => {
            w.classList.toggle('is-lit', idx < litCount);
          });
        }
      });
    }

    // Layered Parallax in Approach visual stage
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      gsap.to(el, {
        y: () => speed * -320,
        ease: 'none',
        scrollTrigger: {
          trigger: '#approachStage',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });

    // Process Timeline Rail Fill & Step Activation
    const timeline = document.getElementById('processTimeline');
    const railFill = document.getElementById('processRailFill');
    const stepEls = document.querySelectorAll('.process-step');

    if (timeline && railFill) {
      gsap.to(railFill, {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 70%',
          end: 'bottom 60%',
          scrub: true
        }
      });

      stepEls.forEach((step) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 70%',
          onEnter: () => step.classList.add('is-active'),
          onLeaveBack: () => step.classList.remove('is-active')
        });
      });
    }
  } else {
    // Fallback without GSAP
    document.querySelectorAll('.process-step').forEach((s) => s.classList.add('is-active'));
    const railFill = document.getElementById('processRailFill');
    if (railFill) railFill.style.height = '100%';
  }

  /* ------------------------------------------------------------------------
     8. INTERACTIVE PARTNER ROLE TABS + DIRECT CONTACT PREFILL
     ------------------------------------------------------------------------ */
  const partnerTabs = document.querySelectorAll('.partner-tab');
  const partnerCards = document.querySelectorAll('[data-partner-card]');

  function activatePartner(key) {
    partnerTabs.forEach((tab) => {
      const match = tab.getAttribute('data-partner') === key;
      tab.classList.toggle('is-active', match);
      tab.setAttribute('aria-selected', String(match));
    });
    partnerCards.forEach((card) => {
      card.classList.toggle('is-highlighted', card.getAttribute('data-partner-card') === key);
    });
  }

  partnerTabs.forEach((tab) => {
    tab.addEventListener('click', () => activatePartner(tab.getAttribute('data-partner')));
  });

  partnerCards.forEach((card) => {
    card.addEventListener('mouseenter', () => activatePartner(card.getAttribute('data-partner-card')));
  });

  // Clicking "브랜드/셀러/공급사 상황으로 문의하기" scrolls to form & selects role chip
  document.querySelectorAll('[data-select-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const roleVal = btn.getAttribute('data-select-role');
      const roleChips = document.querySelectorAll('#roleChips .chip-btn');
      roleChips.forEach((c) => {
        c.classList.toggle('is-selected', c.getAttribute('data-value') === roleVal);
      });
      scrollToTarget('#contact');
      setTimeout(() => {
        const nameInput = document.getElementById('clientName');
        if (nameInput) nameInput.focus();
      }, 900);
    });
  });

  /* ------------------------------------------------------------------------
     9. FAQ SMOOTH ACCORDION
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const btn = other.querySelector('.faq-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     10. INTERACTIVE CONTACT FORM + CONFETTI BURST
     ------------------------------------------------------------------------ */
  const roleChipsContainer = document.getElementById('roleChips');
  const serviceChipsContainer = document.getElementById('serviceChips');
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const formSuccessSummary = document.getElementById('formSuccessSummary');
  const formResetBtn = document.getElementById('formResetBtn');

  if (roleChipsContainer) {
    roleChipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-btn');
      if (!btn) return;
      roleChipsContainer.querySelectorAll('.chip-btn').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
    });
  }

  if (serviceChipsContainer) {
    serviceChipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-btn');
      if (!btn) return;
      btn.classList.toggle('is-selected');
    });
  }

  function spawnCelebrationParticles(originEl) {
    if (prefersReduced) return;
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ['#94d2fb', '#92a0f9', '#b080f6', '#f492e7', '#ffb3d8'];

    for (let i = 0; i < 28; i++) {
      const dot = document.createElement('span');
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.3;
      const dist = 70 + Math.random() * 110;
      const size = 5 + Math.random() * 6;
      dot.style.cssText = `
        position: fixed;
        left: ${cx}px;
        top: ${cy}px;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${colors[i % colors.length]};
        pointer-events: none;
        z-index: 9999;
        box-shadow: 0 0 12px ${colors[i % colors.length]};
      `;
      document.body.appendChild(dot);

      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;

      dot.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0)`, opacity: 0 }
        ],
        { duration: 850 + Math.random() * 300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      ).onfinish = () => dot.remove();
    }
  }

  if (contactForm) {
    const submitBtn = document.getElementById('formSubmitBtn');
    const submitText = document.getElementById('formSubmitText');

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('clientName');
      const contactEl = document.getElementById('clientContact');
      const msgEl = document.getElementById('clientMessage');

      let valid = true;
      [nameEl, contactEl, msgEl].forEach((input) => {
        const empty = !input.value.trim();
        input.classList.toggle('is-error', empty);
        if (empty) valid = false;
      });

      if (!valid) {
        if (hasGSAP) {
          gsap.fromTo(contactForm, { x: -7 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
        }
        return;
      }

      const selectedRole = roleChipsContainer?.querySelector('.chip-btn.is-selected')?.getAttribute('data-value') || '브랜드';
      const selectedServices = [...(serviceChipsContainer?.querySelectorAll('.chip-btn.is-selected') || [])]
        .map((b) => b.getAttribute('data-value'))
        .join(', ');

      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = '문의 전송 중...';

      try {
        const res = await fetch('https://formsubmit.co/ajax/sesses66@hanmail.net', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            _subject: `[U-VIBE 문의] ${selectedRole} - ${nameEl.value.trim()}`,
            _template: 'table',
            입장: selectedRole,
            필요영역: selectedServices || '일반 상담',
            성함_브랜드명: nameEl.value.trim(),
            연락처_이메일: contactEl.value.trim(),
            문의내용: msgEl.value.trim()
          })
        });

        if (!res.ok) throw new Error('FormSubmit response error');

        if (formSuccessSummary) {
          formSuccessSummary.textContent = `[${selectedRole}] ${nameEl.value.trim()}님의 문의(${selectedServices || '일반 상담'})가 sesses66@hanmail.net으로 전송되었습니다. 확인 후 빠르게 회신드리겠습니다.`;
        }

        if (formSuccess) {
          formSuccess.classList.add('is-visible');
          spawnCelebrationParticles(formSuccess);
        }
      } catch (err) {
        alert('자동 전송 중 오류가 발생했습니다. sesses66@hanmail.net 으로 직접 메일을 보내주시거나 잠시 후 다시 시도해 주세요.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = '프로젝트 문의 보내기';
      }
    });
  }

  if (formResetBtn && contactForm && formSuccess) {
    formResetBtn.addEventListener('click', () => {
      contactForm.reset();
      formSuccess.classList.remove('is-visible');
    });
  }

  /* ------------------------------------------------------------------------
     11. MOBILE MENU
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const opening = !mobileMenu.classList.contains('is-open');
      menuToggle.classList.toggle('is-open', opening);
      menuToggle.setAttribute('aria-expanded', String(opening));
      mobileMenu.classList.toggle('is-open', opening);
      mobileMenu.setAttribute('aria-hidden', String(!opening));
      if (lenis) opening ? lenis.stop() : lenis.start();
    });
  }
})();
