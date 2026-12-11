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
  const floatingTop = document.getElementById('floatingTop');
  const floatingTopRing = document.getElementById('floatingTopRing');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = [...document.querySelectorAll('main section[id]')];
  const RING_CIRCUMFERENCE = 2 * Math.PI * 21; // ~131.95

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    }
    if (floatingTop) {
      floatingTop.classList.toggle('is-visible', scrollY > 360);
    }
    if (floatingTopRing) {
      floatingTopRing.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 80);
    }
    let currentId = '';
    for (const sec of sections) {
      if (scrollY >= sec.offsetTop - 220) currentId = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + currentId);
    });
  }

  if (floatingTop) {
    floatingTop.addEventListener('click', () => scrollToTarget('#hero'));
  }

  // Show header CTA only after hero CTA scrolls out of view
  const heroCtaEl = document.getElementById('heroCta');
  if (header && heroCtaEl && 'IntersectionObserver' in window) {
    const ctaObserver = new IntersectionObserver(
      (entries) => {
        header.classList.toggle('show-cta', !entries[0].isIntersecting);
      },
      { threshold: 0.05, rootMargin: '-76px 0px 0px 0px' }
    );
    ctaObserver.observe(heroCtaEl);
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     4. NATIVE STICKY SCROLL STACK (DESKTOP) + TAB SWITCHER (MOBILE)
     ------------------------------------------------------------------------ */
  const caseTrack = document.getElementById('caseScrollTrack');
  const caseStage = document.getElementById('caseStage');
  const caseTabs = document.querySelectorAll('[data-case-tab]');
  const caseShots = document.querySelectorAll('[data-case-shot]');
  const caseLabel = document.getElementById('caseViewerLabel');
  const caseLabels = [
    '01 / 03 · EDUCATION & ACCESSIBILITY',
    '02 / 03 · GAME & BRAND LAUNCH',
    '03 / 03 · KWCAG ACCESSIBILITY MARK'
  ];

  let activeCaseIdx = 0;

  function setActiveCaseTab(idx) {
    if (idx === activeCaseIdx) return;
    activeCaseIdx = idx;
    caseTabs.forEach((t, i) => {
      const active = i === idx;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    if (caseLabel && caseLabels[idx]) caseLabel.textContent = caseLabels[idx];
  }

  if (caseTrack && caseStage && caseTabs.length && caseShots.length) {
    const isDesktopSticky = window.matchMedia('(min-width: 1081px)').matches;

    if (hasGSAP && hasScrollTrigger && !prefersReduced && isDesktopSticky) {
      // Base shot 0 visible, shots 1 & 2 tucked below waiting to glide up smoothly
      caseShots.forEach((shot, i) => {
        gsap.set(shot, {
          zIndex: i + 1,
          yPercent: i === 0 ? 0 : 102,
          scale: 1,
          opacity: 1
        });
      });

      const stackTl = gsap.timeline({
        scrollTrigger: {
          trigger: caseTrack,
          start: 'top 96px',
          end: 'bottom bottom',
          scrub: 0.4,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = p < 0.36 ? 0 : p < 0.76 ? 1 : 2;
            setActiveCaseTab(idx);
          }
        }
      });

      stackTl
        // Generous hold on Shot 01 so visitor views it clearly before Shot 02 starts rising
        .to({}, { duration: 0.65 })
        // Transition 01 -> 02
        .to(caseShots[0], { scale: 0.94, opacity: 0.45, duration: 0.85, ease: 'none' }, 'step1')
        .to(caseShots[1], { yPercent: 0, duration: 0.85, ease: 'none' }, 'step1')
        // Comfortable hold on Shot 02
        .to({}, { duration: 0.45 })
        // Transition 02 -> 03
        .to(caseShots[1], { scale: 0.94, opacity: 0.45, duration: 0.85, ease: 'none' }, 'step2')
        .to(caseShots[2], { yPercent: 0, duration: 0.85, ease: 'none' }, 'step2')
        // Final settle hold on Shot 03
        .to({}, { duration: 0.25 });

      const st = stackTl.scrollTrigger;

      // Clicking any tab smoothly scrolls to that project's exact progress
      caseTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => {
          const targets = [0.05, 0.56, 0.96];
          const destY = st.start + (st.end - st.start) * targets[idx];
          if (lenis) lenis.scrollTo(destY, { duration: 0.85 });
          else window.scrollTo({ top: destY, behavior: 'smooth' });
        });
      });
    } else {
      // Mobile / reduced-motion: clean clickable tab switching
      caseTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => {
          setActiveCaseTab(idx);
          caseShots.forEach((s, i) => s.classList.toggle('is-active', i === idx));
        });
      });
    }
  }

  const compareBtns = document.querySelectorAll('[data-compare]');
  const comparePanels = document.querySelectorAll('[data-compare-panel]');
  compareBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-compare');
      compareBtns.forEach((b) => {
        const active = b.getAttribute('data-compare') === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      comparePanels.forEach((p) => {
        p.classList.toggle('is-active', p.getAttribute('data-compare-panel') === mode);
      });
    });
  });

  // Cursor-origin iridescent circle fill coordinates (--x, --y, --d) for all .btn
  document.querySelectorAll('.btn').forEach((btn) => {
    const updateOrigin = (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const d = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y)) * 2.15;
      btn.style.setProperty('--x', x + 'px');
      btn.style.setProperty('--y', y + 'px');
      btn.style.setProperty('--d', d + 'px');
    };
    btn.addEventListener('pointerenter', updateOrigin);
    btn.addEventListener('pointermove', updateOrigin);
  });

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
  const planPreviewText = document.getElementById('planPreviewText');

  function updatePlanPreview() {
    if (!planPreviewText) return;
    const role = roleChipsContainer?.querySelector('.chip-btn.is-selected')?.getAttribute('data-value') || '브랜드 오너 · 창업자';
    const svcs = [...(serviceChipsContainer?.querySelectorAll('.chip-btn.is-selected') || [])]
      .map((b) => b.getAttribute('data-value'));
    const svcSummary = svcs.length ? svcs.join(' + ') : '현황 진단 및 맞춤 범위 제안';
    planPreviewText.innerHTML = `<strong>${role}</strong> — <b>${svcSummary}</b> 중심으로 문제·범위·일정·비용을 정리한 제안서부터 시작합니다.`;
  }

  if (roleChipsContainer) {
    roleChipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-btn');
      if (!btn) return;
      roleChipsContainer.querySelectorAll('.chip-btn').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      updatePlanPreview();
    });
  }

  if (serviceChipsContainer) {
    serviceChipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip-btn');
      if (!btn) return;
      btn.classList.toggle('is-selected');
      updatePlanPreview();
    });
  }
  updatePlanPreview();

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
          formSuccessSummary.textContent = `[${selectedRole}] ${nameEl.value.trim()}님의 문의(${selectedServices || '일반 상담'})가 정상적으로 접수되었습니다. 확인 후 빠르게 회신드리겠습니다.`;
        }
        if (formSuccess) {
          formSuccess.classList.add('is-visible');
          spawnCelebrationParticles(formSuccess);
        }
      } catch (err) {
        alert('문의 전송 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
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
