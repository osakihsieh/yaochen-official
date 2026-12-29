/* 耀辰倉儲 — Velar 版型共用互動
   Guards every element so the same script runs on the homepage and interior pages. */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smoothstep = (t) => t * t * (3 - 2 * t);

  /* ---------- Preloader typewriter + hero lift (homepage only) ---------- */
  const preloader = document.getElementById('preloader');
  const preWord = document.getElementById('preWord');
  const heroText = document.getElementById('heroText');
  const houseInner = document.getElementById('houseInner');
  let liftDone = true;

  if (preloader && preWord && heroText && houseInner) {
    const FULL_TEXT = '耀辰倉儲';
    const CHAR_INTERVAL = reduceMotion ? 0 : 140;
    const TYPE_START = reduceMotion ? 0 : 600;
    const LIFT_AT = reduceMotion ? 300 : TYPE_START + [...FULL_TEXT].length * CHAR_INTERVAL + 700;
    const letterEls = [];
    for (const ch of FULL_TEXT) {
      const s = document.createElement('span'); s.className = 'l'; s.textContent = ch;
      preWord.appendChild(s); letterEls.push(s);
    }
    const cursor = document.createElement('span'); cursor.className = 'pre-cursor'; preWord.appendChild(cursor);

    letterEls.forEach((el, i) => setTimeout(() => { el.style.opacity = 1; }, TYPE_START + i * CHAR_INTERVAL));
    setTimeout(() => { cursor.style.display = 'none'; }, Math.max(LIFT_AT - 150, 0));

    liftDone = false;
    setTimeout(() => {
      preloader.style.transform = 'translateY(-100%)';
      houseInner.classList.add('lifting');
    }, LIFT_AT);
    setTimeout(() => { heroText.classList.add('in'); }, LIFT_AT + (reduceMotion ? 0 : 1300));
    setTimeout(() => {
      liftDone = true;
      preloader.style.transition = 'none';
      houseInner.classList.add('lift-done');
      updateHousePosition();
    }, LIFT_AT + (reduceMotion ? 0 : 2100));
  }

  /* ---------- Nav ---------- */
  const navLogo = document.getElementById('navLogo');
  const navToggle = document.getElementById('navToggle');
  const menu = document.getElementById('menu');

  function updateNavColor() {
    const c = 'var(--ink)';
    if (navLogo) navLogo.style.color = c;
    if (navToggle) navToggle.style.color = c;
  }

  function setMenu(open) {
    if (!menu || !navToggle) return;
    menu.classList.toggle('open', open);
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
  }

  if (navToggle && menu) {
    let menuOpen = false;
    navToggle.addEventListener('click', () => {
      menuOpen = !menuOpen;
      setMenu(menuOpen);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      menuOpen = false;
      setMenu(false);
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) { menuOpen = false; setMenu(false); navToggle.focus(); }
    });
  }

  /* ---------- Hero parallax (homepage only) ---------- */
  const hero = document.getElementById('hero');
  const heroBg = document.querySelector('.hero-bg-img');
  const heroPeople = document.querySelector('.hero-people');
  const heroHouse = document.querySelector('.hero-house img');
  const heroPeopleSmall = window.matchMedia('(max-width: 1023px)').matches;
  const heroPeopleDrop = heroPeopleSmall ? window.innerHeight * 0.05 : 0;

  function updateHeroParallax() {
    if (!heroBg || !heroPeople) return;
    const y = window.scrollY;
    if (y > window.innerHeight + 40) return;
    if (reduceMotion) {
      heroBg.style.transform = 'scale(1.1)';
      heroPeople.style.transform = `translate3d(0, ${heroPeopleDrop.toFixed(1)}px, 0) scale(1)`;
      if (heroHouse) heroHouse.style.transform = '';
      return;
    }
    heroBg.style.transform = `translate3d(0, ${(y * 0.12).toFixed(1)}px, 0) scale(1.1)`;
    heroPeople.style.transform = `translate3d(0, ${(heroPeopleDrop + y * 0.16).toFixed(1)}px, 0) scale(1)`;
    if (heroHouse) heroHouse.style.transform = `translate3d(0, ${(y * 0.08).toFixed(1)}px, 0)`;
  }

  /* ---------- Scroll-driven rising image (homepage only) ---------- */
  const houseWrap = document.getElementById('houseWrap');
  const houseImg = document.getElementById('houseImg');
  const darkSection = document.getElementById('darkSection');

  function updateHousePosition() {
    if (!liftDone || !houseWrap || !houseImg || !hero || !darkSection) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const baseW = Math.max(vw, 1400);
    const heroRect = hero.getBoundingClientRect();
    const heroH = heroRect.height;
    const darkRect = darkSection.getBoundingClientRect();
    houseWrap.style.opacity = darkRect.bottom <= 1 ? '0' : '1';
    const imgH = houseImg.offsetHeight || (baseW * (houseImg.naturalHeight / houseImg.naturalWidth)) || 600;

    const triggerPoint = -(heroH * 0.30);
    const endPoint = heroRect.top - (darkRect.bottom - vh);
    const progress = clamp((heroRect.top - triggerPoint) / (endPoint - triggerPoint), 0, 1);

    if (progress <= 0) {
      houseWrap.style.top = '0'; houseWrap.style.left = '0';
      houseWrap.style.bottom = 'auto';
      houseWrap.style.transform = `translate(${(vw - baseW) / 2}px, ${vh}px) scale(1)`;
      houseWrap.style.transformOrigin = '';
      return;
    }
    const t = smoothstep(smoothstep(progress));
    const startX = (vw - baseW) / 2, startY = vh;
    const finalScale = 1.45;
    const finalX = (vw - baseW * finalScale) / 2;
    const ROOF = 0.419; /* 圖片上半部為透明天空，實際屋頂線位置 */
    let roofTarget = vh * 0.58;
    if (vw < 768) {
      const stats = document.querySelector('.s2-stats-row');
      const statsBottom = stats ? stats.getBoundingClientRect().bottom : vh * 0.56;
      roofTarget = Math.min(vh * 0.82, Math.max(vh * 0.56, statsBottom + 16));
    }
    const finalY = roofTarget - imgH * finalScale * ROOF;

    const currentX = startX + (finalX - startX) * t;
    const currentY = startY + (finalY - startY) * t;
    const currentScale = 1 + (finalScale - 1) * t;

    houseWrap.style.bottom = 'auto'; houseWrap.style.left = '0'; houseWrap.style.top = '0';
    houseWrap.style.transform = `translate(${currentX}px, ${currentY}px) scale(${currentScale})`;
    houseWrap.style.transformOrigin = 'top left';
  }

  /* ---------- Footer rooftop parallax (all pages) ---------- */
  const siteFooterEl = document.querySelector('.site-footer');
  const footerHouseEl = document.querySelector('.footer-house');
  function updateFooterParallax() {
    if (!siteFooterEl || !footerHouseEl) return;
    const vh = window.innerHeight;
    const r = siteFooterEl.getBoundingClientRect();
    const bh = footerHouseEl.offsetHeight || 260;
    footerHouseEl.classList.toggle('is-on', r.top < vh - bh);
  }

  window.addEventListener('scroll', () => {
    updateNavColor(); updateHeroParallax(); updateHousePosition(); updateFooterParallax();
  }, { passive: true });
  window.addEventListener('resize', () => {
    updateHeroParallax(); updateHousePosition(); updateFooterParallax();
  }, { passive: true });
  updateNavColor();
  updateHeroParallax();
  updateHousePosition();
  updateFooterParallax();

  /* ---------- CountUp (IntersectionObserver) ---------- */
  const nums = document.querySelectorAll('.s2-num');
  if (nums.length && 'IntersectionObserver' in window) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target; const end = +el.dataset.end; const suffix = el.dataset.suffix || '';
        const numText = document.createTextNode('0');
        const suffixSpan = document.createElement('span');
        suffixSpan.className = 'suffix'; suffixSpan.textContent = suffix;
        el.replaceChildren(numText, suffixSpan);
        const dur = reduceMotion ? 0 : 2000; const t0 = performance.now();
        function step(now) {
          const p = dur === 0 ? 1 : clamp((now - t0) / dur, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          numText.nodeValue = String(Math.round(eased * end));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        countObs.unobserve(el);
      });
    }, { threshold: 0.3 });
    nums.forEach(n => countObs.observe(n));
  }
})();
