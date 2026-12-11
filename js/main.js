/* ==========================================================================
   U-VIBE — Crisp Modern Commerce Studio Interactions & Motion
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

  if (typeof window.Lenis !== 'undefined' && !prefersReduced) {
    lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35
    });

    lenis.on('scroll', () => {
      if (hasScrollTrigger) ScrollTrigger.update();
    });

    if (hasGSAP) {
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  function scrollToTarget(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -76, duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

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
     2. SNAPPY LIGHT PRELOADER + HERO ENTRANCE
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');

  function playHeroEntrance() {
    document.body.classList.remove('is-loading');
    if (!hasGSAP || prefersReduced) return;

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo(
      '.hero__title .line-inner',
      { yPercent: 112, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1.05, stagger: 0.1 }
    ).fromTo(
      '.reveal-hero',
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, stagger: 0.08 },
      '-=0.7'
    );
  }

  if (preloader && hasGSAP && !prefersReduced) {
    const tl = gsap.timeline();
    tl.to(preloaderBar, { width: '100%', duration: 0.65, ease: 'power3.inOut' })
      .to('.preloader__content', { y: -14, opacity: 0, duration: 0.3, ease: 'power2.in' })
      .to(
        preloader,
        {
          yPercent: -100,
          duration: 0.65,
          ease: 'expo.inOut',
          onStart: () => playHeroEntrance(),
          onComplete: () => { preloader.style.display = 'none'; }
        },
        '-=0.12'
      );
  } else {
    if (preloader) preloader.style.display = 'none';
    playHeroEntrance();
  }

  /* ------------------------------------------------------------------------
     3. HEADER SCROLL STATE, PROGRESS BAR & ACTIVE NAV
     ------------------------------------------------------------------------ */
  const header = document.getElementById('header');
  const progressBar = document.getElementById('scrollProgressBar');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = [...document.querySelectorAll('main section[id]')];

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = (Math.min(1, Math.max(0, scrollY / maxScroll)) * 100).toFixed(2) + '%';
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }
    let currentId = '';
    for (const sec of sections) {
      if (scrollY >= sec.offsetTop - 220) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + currentId);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     4. LIVE HERO INTERACTIVE SHOWCASE + 3D TILT & MAGNETIC BUTTONS
     ------------------------------------------------------------------------ */
  const heroShowcase = document.getElementById('heroShowcase');
  const sbTabs = document.querySelectorAll('[data-sb-tab]');
  const sbPanels = document.querySelectorAll('[data-sb-panel]');

  if (sbTabs.length && sbPanels.length) {
    let sbIndex = 0;
    let sbTimer = null;

    function showShowcaseTab(idx) {
      sbIndex = idx;
      sbTabs.forEach((t, i) => {
        const active = i === idx;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      sbPanels.forEach((p, i) => p.classList.toggle('is-active', i === idx));
    }

    sbTabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        showShowcaseTab(i);
        if (sbTimer) { clearInterval(sbTimer); sbTimer = null; }
      });
    });

    if (!prefersReduced) {
      sbTimer = setInterval(() => {
        showShowcaseTab((sbIndex + 1) % sbTabs.length);
      }, 4200);
      if (heroShowcase) {
        heroShowcase.addEventListener('mouseenter', () => {
          if (sbTimer) { clearInterval(sbTimer); sbTimer = null; }
        });
      }
    }
  }

  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (isFinePointer && !prefersReduced) {
    if (heroShowcase) {
      heroShowcase.addEventListener('pointermove', (e) => {
        const rect = heroShowcase.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -5;
        const ry = ((x / rect.width) - 0.5) * 5;
        heroShowcase.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });
      heroShowcase.addEventListener('pointerleave', () => {
        heroShowcase.style.transform = '';
      });
    }

    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE SERVICE ROWS
     ------------------------------------------------------------------------ */
  const svcRows = document.querySelectorAll('[data-svc-row]');
  svcRows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      svcRows.forEach((r) => r.classList.remove('is-active'));
      row.classList.add('is-active');
    });
  });

  document.querySelectorAll('[data-select-service]').forEach((link) => {
    link.addEventListener('click', () => {
      const svcVal = link.getAttribute('data-select-service');
      const chips = document.querySelectorAll('#serviceChips .chip-btn');
      chips.forEach((c) => {
        if (c.getAttribute('data-value') === svcVal) {
          c.classList.add('is-selected');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. GSAP SCROLL ANIMATIONS
     ------------------------------------------------------------------------ */
  if (hasGSAP && hasScrollTrigger && !prefersReduced) {
    gsap.utils.toArray('.reveal-up').forEach((el) => {
      gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 0.85,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    // Scroll-scrubbed manifesto word lighting
    const manifestoEl = document.getElementById('manifestoText');
    if (manifestoEl) {
      const words = manifestoEl.textContent.trim().split(/\s+/);
      manifestoEl.innerHTML = words.map((w) => `<span class="word">${w}</span>`).join(' ');
      const wordEls = manifestoEl.querySelectorAll('.word');

      ScrollTrigger.create({
        trigger: manifestoEl,
        start: 'top 84%',
        end: 'bottom 48%',
        scrub: true,
        onUpdate: (self) => {
          const litCount = Math.round(self.progress * wordEls.length);
          wordEls.forEach((w, idx) => w.classList.toggle('is-lit', idx < litCount));
        }
      });
    }

    // Process progress bar & step highlight
    const processWrap = document.getElementById('processTimeline');
    const railFill = document.getElementById('processRailFill');
    const stepCards = document.querySelectorAll('.process-card');

    if (processWrap && railFill) {
      ScrollTrigger.create({
        trigger: processWrap,
        start: 'top 78%',
        end: 'bottom 55%',
        scrub: true,
        onUpdate: (self) => {
          railFill.style.width = (self.progress * 100).toFixed(1) + '%';
          const activeIdx = Math.min(stepCards.length - 1, Math.floor(self.progress * stepCards.length));
          stepCards.forEach((card, idx) => card.classList.toggle('is-active', idx <= activeIdx));
        }
      });
    }
  } else {
    document.querySelectorAll('.process-card').forEach((s) => s.classList.add('is-active'));
    const railFill = document.getElementById('processRailFill');
    if (railFill) railFill.style.width = '100%';
  }

  /* ------------------------------------------------------------------------
     7. PARTNER TABS + DIRECT CONTACT PREFILL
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

  document.querySelectorAll('[data-select-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const roleVal = btn.getAttribute('data-select-role');
      document.querySelectorAll('#roleChips .chip-btn').forEach((c) => {
        c.classList.toggle('is-selected', c.getAttribute('data-value') === roleVal);
      });
      scrollToTarget('#contact');
      setTimeout(() => {
        const nameInput = document.getElementById('clientName');
        if (nameInput) nameInput.focus();
      }, 850);
    });
  });

  /* ------------------------------------------------------------------------
     8. FAQ ACCORDION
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
     9. CONTACT FORM (FORMSUBMIT AJAX → sesses66@hanmail.net)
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
    const colors = ['#60a5fa', '#8b5cf6', '#4d248c', '#e879c5', '#94d2fb'];

    for (let i = 0; i < 24; i++) {
      const dot = document.createElement('span');
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
      const dist = 64 + Math.random() * 100;
      const size = 5 + Math.random() * 5;
      dot.style.cssText = `
        position: fixed; left: ${cx}px; top: ${cy}px;
        width: ${size}px; height: ${size}px; border-radius: 50%;
        background: ${colors[i % colors.length]}; pointer-events: none; z-index: 9999;
      `;
      document.body.appendChild(dot);
      dot.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(0)`, opacity: 0 }
        ],
        { duration: 800 + Math.random() * 250, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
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
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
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

        if (!res.ok) throw new Error('FormSubmit error');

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
     10. MOBILE MENU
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
