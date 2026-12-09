(function () {
  var year = document.getElementById('year');
  if (year) { year.textContent = String(new Date().getFullYear()); }

  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('siteNav');

  function closeMenu() {
    if (!nav || !menuBtn) { return; }
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', '開啟導覽選單');
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
      if (open) {
        var first = nav.querySelector('a');
        if (first) { first.focus(); }
      }
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) { closeMenu(); }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) { closeMenu(); }
    });
  }

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  var heroBg = document.querySelector('.hero-bg');
  if (heroBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var ticking = false;
    var applyParallax = function () {
      var offset = window.innerWidth > 900 ? Math.min(window.scrollY * 0.055, 28) : 0;
      heroBg.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(applyParallax);
        ticking = true;
      }
    }, { passive: true });
    applyParallax();
  }

  var form = document.getElementById('inquiryForm');
  if (!form) { return; }

  var success = document.getElementById('formSuccess');
  var again = document.getElementById('formAgain');
  var fields = [
    {
      el: document.getElementById('f-name'),
      msg: document.getElementById('e-name'),
      text: '請填寫聯絡人姓名',
      test: function (value) { return value.trim().length > 0; }
    },
    {
      el: document.getElementById('f-contact'),
      msg: document.getElementById('e-contact'),
      text: '請留下電話或 Email，方便我們與你聯繫',
      test: function (value) { return value.trim().length > 2; }
    },
    {
      el: document.getElementById('f-type'),
      msg: document.getElementById('e-type'),
      text: '請選擇需求類型',
      test: function (value) { return value.trim().length > 0; }
    }
  ];

  function setError(field, isBad) {
    if (!field.el) { return; }
    field.el.classList.toggle('invalid', isBad);
    field.el.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    if (field.msg) {
      field.msg.textContent = isBad ? field.text : '';
      field.msg.hidden = !isBad;
    }
  }

  fields.forEach(function (field) {
    if (!field.el) { return; }
    field.el.addEventListener('blur', function () {
      setError(field, !field.test(field.el.value));
    });
    field.el.addEventListener('input', function () {
      if (field.el.classList.contains('invalid') && field.test(field.el.value)) {
        setError(field, false);
      }
    });
    field.el.addEventListener('change', function () {
      if (field.el.classList.contains('invalid') && field.test(field.el.value)) {
        setError(field, false);
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var firstBad = null;
    var ok = true;
    fields.forEach(function (field) {
      if (!field.el) { return; }
      var bad = !field.test(field.el.value);
      setError(field, bad);
      if (bad) {
        ok = false;
        if (!firstBad) { firstBad = field.el; }
      }
    });
    if (!ok) {
      if (firstBad) { firstBad.focus(); }
      return;
    }
    if (success) {
      success.hidden = false;
      success.focus();
    }
    form.reset();
    fields.forEach(function (field) { setError(field, false); });
  });

  if (again) {
    again.addEventListener('click', function () {
      if (success) { success.hidden = true; }
      if (fields[0].el) { fields[0].el.focus(); }
    });
  }
})();
