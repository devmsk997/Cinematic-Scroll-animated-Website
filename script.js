(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileQuery = window.matchMedia('(max-width: 700px)');
  const state = { mode: 'pending', lenis: null, revealObserver: null };

  if (reducedMotion) document.documentElement.classList.add('reduced-motion');
  $('[data-year]').textContent = new Date().getFullYear();

  initNavigation();
  initProgress();
  initVideos();
  initParticles($('[data-particles]'));
  initActiveNavigation();

  if (reducedMotion) {
    $$('.reveal-item').forEach((item) => {
      item.style.opacity = '1';
      item.style.transform = 'none';
    });
    setCountersFinal();
    return;
  }

  loadMotionStack(1500).then((ready) => {
    if (ready) initGSAPMotion();
    else initNativeMotion();
  });

  function initNavigation() {
    const header = $('[data-header]');
    const toggle = $('.menu-toggle');
    const nav = $('.site-nav');

    const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    const closeMenu = () => {
      toggle?.setAttribute('aria-expanded', 'false');
      nav?.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    };

    toggle?.addEventListener('click', () => {
      const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(willOpen));
      nav?.classList.toggle('is-open', willOpen);
      document.body.classList.toggle('menu-open', willOpen);
    });

    $$('.site-nav a').forEach((link) => link.addEventListener('click', closeMenu));
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  function initProgress() {
    const bar = $('[data-progress]');
    if (!bar) return;
    let ticking = false;
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / max))})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  function initVideos() {
    const videos = $$('.scene-video');
    const unlock = $('[data-video-unlock]');
    if (reducedMotion) {
      videos.forEach((video) => {
        video.removeAttribute('src');
        video.load();
      });
      return;
    }

    const chooseSource = (video) => mobileQuery.matches && video.dataset.mobileSrc
      ? video.dataset.mobileSrc
      : video.dataset.desktopSrc;

    const markPlaying = (video) => {
      video.classList.add('is-playing');
      if (video === videos[0] && unlock) unlock.hidden = true;
    };

    const loadVideo = (video) => {
      if (video.dataset.loaded === 'true') return;
      const src = chooseSource(video);
      if (!src) return;
      if (video.getAttribute('src') !== src) video.setAttribute('src', src);
      video.dataset.loaded = 'true';
      video.load();
      video.addEventListener('playing', () => markPlaying(video), { once: true });
      video.addEventListener('loadeddata', () => video.play().catch(() => {}), { once: true });
    };

    videos.forEach((video) => {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.addEventListener('playing', () => markPlaying(video));
    });

    const hero = videos[0];
    if (hero) {
      hero.dataset.loaded = 'true';
      hero.play().catch(() => {
        if (unlock) unlock.hidden = false;
      });
    }

    if ('IntersectionObserver' in window) {
      const loadObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          loadVideo(entry.target);
          loadObserver.unobserve(entry.target);
        });
      }, { rootMargin: '90% 0px', threshold: 0.01 });

      const playObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            loadVideo(video);
            video.play().catch(() => {
              if (video === hero && unlock) unlock.hidden = false;
            });
          } else if (!video.classList.contains('is-priority')) {
            video.pause();
          }
        });
      }, { rootMargin: '15% 0px', threshold: 0.12 });

      videos.forEach((video) => {
        if (video !== hero) loadObserver.observe(video);
        playObserver.observe(video);
      });
    } else {
      videos.forEach(loadVideo);
    }

    unlock?.addEventListener('click', () => {
      videos.forEach((video) => {
        if (video.dataset.loaded === 'true') video.play().catch(() => {});
      });
      unlock.hidden = true;
    });

    window.setTimeout(() => {
      if (hero && hero.paused && hero.readyState >= 2 && unlock) unlock.hidden = false;
    }, 2200);
  }

  function initActiveNavigation() {
    const navLinks = $$('.site-nav a[href^="#"]');
    const sections = navLinks.map((link) => $(link.getAttribute('href'))).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-40% 0px -50%', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  async function loadMotionStack(timeoutMs) {
    // Sublime/Open-in-Browser previews use the native fallback immediately.
    // Deployed HTTP/HTTPS builds load the required GSAP + ScrollTrigger + Lenis stack.
    if (location.protocol === 'file:' || window.__FORCE_NATIVE__) return false;

    const loadScript = (src) => new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });

    const stack = (async () => {
      try {
        await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js');
        await loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js');
        await loadScript('https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js');
        return Boolean(window.gsap && window.ScrollTrigger);
      } catch (error) {
        return false;
      }
    })();

    const deadline = new Promise((resolve) => setTimeout(() => resolve(false), timeoutMs));
    return Promise.race([stack, deadline]);
  }

  function initNativeMotion() {
    if (state.mode !== 'pending') return;
    state.mode = 'native';
    document.documentElement.classList.add('native-motion');

    $$('[data-scene], .final-cta').forEach((section) => {
      $$('.reveal-item', section).forEach((item, index) => item.style.setProperty('--delay', `${index * 70}ms`));
    });

    const reveal = (section) => $$('.reveal-item', section).forEach((item) => item.classList.add('is-revealed'));
    reveal($('#hero'));

    if ('IntersectionObserver' in window) {
      state.revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          if (entry.target.matches('[data-stats], .stats-scene') || $('[data-stats]', entry.target)) animateCountersNative();
          state.revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.18, rootMargin: '0px 0px -8%' });
      $$('[data-scene]:not(#hero), .final-cta').forEach((section) => state.revealObserver.observe(section));
    } else {
      $$('.reveal-item').forEach((item) => item.classList.add('is-revealed'));
      animateCountersNative();
    }
  }

  function initGSAPMotion() {
    if (state.mode !== 'pending' || !window.gsap || !window.ScrollTrigger) return;
    state.mode = 'gsap';
    document.documentElement.classList.add('gsap-motion');
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis) {
      state.lenis = new window.Lenis({ duration: 1.12, smoothWheel: true, wheelMultiplier: .92, touchMultiplier: 1.05 });
      state.lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => state.lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (event) => {
          const target = $(link.getAttribute('href'));
          if (!target) return;
          event.preventDefault();
          state.lenis.scrollTo(target, { duration: 1.18, offset: 0 });
        });
      });
    }

    const heroItems = $$('.reveal-item', $('#hero'));
    gsap.set(heroItems, { yPercent: 110, opacity: 0 });
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .to(heroItems, { yPercent: 0, opacity: 1, duration: 1.05, stagger: .09 }, .15);

    $$('[data-scene]:not(#hero)').forEach((scene) => {
      const items = $$('.reveal-item', scene);
      gsap.set(items, { yPercent: 105, opacity: 0 });
      gsap.timeline({
        scrollTrigger: { trigger: scene, start: 'top 66%', end: 'bottom 28%', toggleActions: 'play none none reverse' }
      }).to(items, { yPercent: 0, opacity: 1, duration: .95, stagger: .075, ease: 'power3.out' });

      const media = $('.scene-media', scene);
      if (media) {
        gsap.fromTo(media, { scale: 1.07 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom top', scrub: 1.1 }
        });
      }
    });

    ScrollTrigger.matchMedia({
      '(min-width: 981px) and (prefers-reduced-motion: no-preference)': () => {
        $$('[data-pin="true"]:not(#hero)').forEach((scene) => {
          ScrollTrigger.create({ trigger: scene, start: 'top top', end: '+=42%', pin: true, pinSpacing: true, anticipatePin: 1 });
        });
      }
    });

    const finalItems = $$('.reveal-item', $('.final-cta'));
    gsap.set(finalItems, { yPercent: 105, opacity: 0 });
    gsap.to(finalItems, {
      yPercent: 0, opacity: 1, duration: 1, stagger: .08, ease: 'power3.out',
      scrollTrigger: { trigger: '.final-cta', start: 'top 68%', once: true }
    });
    gsap.to('.cta-orbit', {
      rotate: 28, scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: '.final-cta', start: 'top bottom', end: 'bottom top', scrub: 1 }
    });

    $$('[data-counter]').forEach((counter) => {
      const target = Number(counter.dataset.counter || 0);
      const decimals = Number(counter.dataset.decimals || 0);
      const value = { n: 0 };
      gsap.to(value, {
        n: target, duration: 1.75, ease: 'power2.out',
        scrollTrigger: { trigger: counter, start: 'top 84%', once: true },
        onUpdate: () => { counter.textContent = value.n.toFixed(decimals); }
      });
    });

    addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  }

  let nativeCountersStarted = false;
  function animateCountersNative() {
    if (nativeCountersStarted) return;
    nativeCountersStarted = true;
    $$('[data-counter]').forEach((counter) => {
      const target = Number(counter.dataset.counter || 0);
      const decimals = Number(counter.dataset.decimals || 0);
      const duration = 1500;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = (target * eased).toFixed(decimals);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function setCountersFinal() {
    $$('[data-counter]').forEach((counter) => {
      const decimals = Number(counter.dataset.decimals || 0);
      counter.textContent = Number(counter.dataset.counter || 0).toFixed(decimals);
    });
  }

  function initParticles(canvas) {
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let pointer = { x: -1000, y: -1000 };
    let particles = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(30, Math.min(92, Math.floor(width / 18)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
        radius: .45 + Math.random() * 1.3, alpha: .18 + Math.random() * .48
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p, index) => {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 150) {
          const force = (150 - distance) / 150;
          p.vx += (dx / distance) * force * .022;
          p.vy += (dy / distance) * force * .022;
        }
        p.vx *= .986; p.vy *= .986; p.x += p.vx; p.y += p.vy;
        if (p.x < -8) p.x = width + 8; if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8; if (p.y > height + 8) p.y = -8;

        ctx.beginPath();
        ctx.fillStyle = `rgba(217,255,103,${p.alpha})`;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        for (let i = index + 1; i < particles.length; i += 1) {
          const q = particles[i];
          const link = Math.hypot(p.x - q.x, p.y - q.y);
          if (link < 88) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(217,255,103,${(1 - link / 88) * .065})`;
            ctx.lineWidth = .55;
            ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      });
      frame = requestAnimationFrame(draw);
    };

    const hero = canvas.closest('.hero');
    hero?.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    }, { passive: true });
    hero?.addEventListener('pointerleave', () => { pointer = { x: -1000, y: -1000 }; });
    addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else draw();
    });
    resize();
    draw();
  }
})();
