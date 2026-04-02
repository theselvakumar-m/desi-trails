/* ============================================================
   desi trails — script.js v2
   Features: Theme, Navbar, Scroll Reveal, Testimonial Slider,
             Form Validation, Back-to-Top, Page Transition,
             Counter Animation, Hero Canvas, Scroll-Spy Nav
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── 0. Remove nav animations ─── */
  const noAnimStyle = document.createElement('style');
  noAnimStyle.textContent = `
    .mobile-menu { animation: none !important; }
    .nav-links a { transition: color 0.2s ease, background 0.2s ease !important; }
    .navbar { transition: box-shadow 0.3s ease, background 0.3s ease !important; }
  `;
  document.head.appendChild(noAnimStyle);

  /* ─── 1. Theme Toggle ─── */
  const html   = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const saved  = localStorage.getItem('cv-theme') || 'light';
  html.setAttribute('data-theme', saved);
  setThemeIcon(saved);

  if (toggle) {
    toggle.addEventListener('click', () => {
      const cur  = html.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('cv-theme', next);
      setThemeIcon(next);
    });
  }
  function setThemeIcon(t) {
    if (!toggle) return;
    const icon = toggle.querySelector('i');
    if (icon) {
      icon.className = t === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
  }

  /* ─── 2. Sticky Navbar ─── */
  const navbar = document.querySelector('.navbar');
  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 48);
    toggleBackTop();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ─── 3. Hamburger / Mobile Menu ─── */
  const burger   = document.getElementById('hamburger');
  const mMenu    = document.getElementById('mobileMenu');
  if (burger && mMenu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      mMenu.classList.toggle('open');
    });
    mMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('open');
      mMenu.classList.remove('open');
    }));
    document.addEventListener('click', e => {
      if (navbar && !navbar.contains(e.target) && !mMenu.contains(e.target)) {
        burger.classList.remove('open');
        mMenu.classList.remove('open');
      }
    });
  }

  /* ─── 4. Active Nav Link — file-based + scroll-spy ─── */
  const allNavLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');
  const page = window.location.pathname.split('/').pop() || 'index.html';

  // File-based active state for page links
  allNavLinks.forEach(a => {
    const h = a.getAttribute('href');
    if (h && !h.startsWith('#') && !h.includes('#')) {
      if (h === page || (page === '' && h === 'index.html')) {
        a.classList.add('active');
      }
    }
  });

  // Scroll-spy: highlight nav link matching the visible section
  // Only activates when navbar has matching hash links (e.g. index.html)
  const sections = document.querySelectorAll('section[id]');
  const hashNavLinks = [...allNavLinks].filter(a => a.getAttribute('href')?.startsWith('#'));

  if (sections.length > 0 && hashNavLinks.length > 0) {
    const spyObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.getAttribute('id');
          hashNavLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === id);
          });
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px' });

    sections.forEach(s => spyObs.observe(s));
  }

  /* ─── 5. Smooth Scrolling for all anchor links ─── */
  // Covers both navbar hash links and any in-page anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const targetId = a.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navH = navbar ? navbar.offsetHeight : 0;
        const top = target.getBoundingClientRect().top + window.scrollY - navH - 12;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ─── 6. Scroll Reveal ─── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.11 });
  revealEls.forEach(el => obs.observe(el));

  /* ─── 7. Back to Top ─── */
  const bt = document.getElementById('backTop');
  function toggleBackTop() {
    if (!bt) return;
    bt.classList.toggle('show', window.scrollY > 380);
  }
  if (bt) bt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ─── 8. Page Transition ─── */
  const overlay = document.getElementById('pageTransition');
  if (overlay) {
    // Enter: overlay starts opaque (via .in), fade it out to reveal page
    overlay.classList.add('in');
    // Two rAF frames ensure the browser has painted .in before we remove it,
    // so the CSS transition actually runs (opacity 1 → 0)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.remove('in');
      });
    });

    // Exit: on internal navigation, fade overlay in, then navigate
    document.querySelectorAll('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (
        h &&
        !h.startsWith('#') &&
        !h.startsWith('mailto:') &&
        !h.startsWith('tel:') &&
        !h.startsWith('http') &&
        !h.startsWith('//')
      ) {
        a.addEventListener('click', e => {
          e.preventDefault();
          overlay.classList.remove('in');
          overlay.classList.add('out');
          setTimeout(() => { window.location.href = h; }, 100);
        });
      }
    });
  }

  /* ─── 9. Testimonial Slider ─── */
  const track   = document.querySelector('.t-track');
  const dots    = document.querySelectorAll('.t-dot');
  const prevBtn = document.getElementById('tPrev');
  const nextBtn = document.getElementById('tNext');

  if (track) {
    let cur = 0;
    const cards = track.querySelectorAll('.t-card');
    const total = cards.length;
    const visible = () => window.innerWidth > 1024 ? 3 : window.innerWidth > 640 ? 2 : 1;

    function goTo(idx) {
      const max = total - visible();
      cur = Math.max(0, Math.min(idx, max));
      const w = (cards[0]?.offsetWidth || 0) + 22;
      track.style.transform = `translateX(-${cur * w}px)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === cur));
    }
    if (prevBtn) prevBtn.addEventListener('click', () => goTo(cur - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(cur + 1 > total - visible() ? 0 : cur + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
    let timer = setInterval(() => goTo(cur + 1 > total - visible() ? 0 : cur + 1), 4800);
    track.addEventListener('mouseenter', () => clearInterval(timer));
    track.addEventListener('mouseleave', () => {
      timer = setInterval(() => goTo(cur + 1 > total - visible() ? 0 : cur + 1), 4800);
    });
    window.addEventListener('resize', () => goTo(0));
  }

  /* ─── 10. Booking Form ─── */
  const bookForm = document.getElementById('bookingForm');
  if (bookForm) {
    bookForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validateBook()) return;

      const btn = bookForm.querySelector('.sub-btn');
      const origText = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
      btn.disabled = true;

      const payload = {
        name:        document.getElementById('bookName')?.value.trim(),
        phone:       document.getElementById('bookPhone')?.value.trim(),
        email:       document.getElementById('bookEmail')?.value.trim(),
        destination: document.getElementById('bookDest')?.value.trim(),
        travel_type: document.getElementById('bookType')?.value.trim(),
        travel_date: document.getElementById('bookDate')?.value.trim(),
        message:     document.getElementById('bookMsg')?.value.trim(),
      };

      try {
        const res  = await fetch('/api/booking', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Something went wrong.');
        document.getElementById('bookOk')?.classList.add('show');
        bookForm.reset();
        setTimeout(() => document.getElementById('bookOk')?.classList.remove('show'), 6000);
      } catch (err) {
        alert('Submission failed: ' + err.message);
      } finally {
        btn.innerHTML = origText;
        btn.disabled = false;
      }
    });
    bookForm.querySelectorAll('.fc-in').forEach(f => {
      f.addEventListener('input',  () => clearErr(f));
      f.addEventListener('blur',   () => validateField(f));
    });
  }

  function validateBook() {
    const rules = [
      { id: 'bookName',  min: 2,   label: 'Full Name' },
      { id: 'bookPhone', pat: /^[\d\s+\-()]{7,15}$/, label: 'Phone' },
      { id: 'bookEmail', pat: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, label: 'Email' },
      { id: 'bookDest',  min: 2,   label: 'Destination' },
      { id: 'bookType',  req: true, label: 'Travel Type' },
      { id: 'bookDate',  date: true, label: 'Travel Date' },
    ];
    let ok = true;
    rules.forEach(r => {
      const el = document.getElementById(r.id);
      if (!el) return;
      const v = el.value.trim();
      let msg = '';
      if (!v)                         msg = `${r.label} is required.`;
      else if (r.min && v.length < r.min) msg = `${r.label} is too short.`;
      else if (r.pat && !r.pat.test(v))   msg = `Enter a valid ${r.label}.`;
      else if (r.date) {
        const d = new Date(v);
        if (isNaN(d) || d < new Date()) msg = 'Please select a future date.';
      }
      if (msg) { showErr(el, msg); ok = false; }
    });
    return ok;
  }

  function validateField(el) {
    if (!el.value.trim() && el.hasAttribute('required')) showErr(el, 'Required.');
  }

  function showErr(el, msg) {
    el.classList.add('err');
    const e = el.parentElement?.querySelector('.ferr');
    if (e) { e.textContent = msg; e.classList.add('show'); }
  }
  function clearErr(el) {
    el.classList.remove('err');
    const e = el.parentElement?.querySelector('.ferr');
    if (e) e.classList.remove('show');
  }

  /* ─── 11. Contact Form ─── */
  const ctForm = document.getElementById('contactForm');
  if (ctForm) {
    ctForm.addEventListener('submit', async e => {
      e.preventDefault();
      const nameEl  = document.getElementById('cName');
      const emailEl = document.getElementById('cEmail');
      const msgEl   = document.getElementById('cMsg');
      let ok = true;
      if (!nameEl?.value.trim())                                   { showErr(nameEl,  'Name is required.');    ok = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl?.value))     { showErr(emailEl, 'Valid email required.'); ok = false; }
      if ((msgEl?.value.trim().length ?? 0) < 10)                  { showErr(msgEl,   'Message too short.');   ok = false; }
      if (!ok) return;

      const btn  = ctForm.querySelector('.sub-btn');
      const orig = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
      btn.disabled  = true;

      const payload = {
        name:    nameEl.value.trim(),
        email:   emailEl.value.trim(),
        phone:   document.getElementById('cPhone')?.value.trim(),
        subject: document.getElementById('cSubject')?.value.trim(),
        message: msgEl.value.trim(),
      };

      try {
        const res  = await fetch('/api/contact', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Something went wrong.');
        document.getElementById('ctOk')?.classList.add('show');
        ctForm.reset();
      } catch (err) {
        alert('Failed to send: ' + err.message);
      } finally {
        btn.innerHTML = orig;
        btn.disabled  = false;
      }
    });
    ctForm.querySelectorAll('.fc-in').forEach(f => f.addEventListener('input', () => clearErr(f)));
  }

  /* ─── 12. Number Counter ─── */
  const counters = document.querySelectorAll('.count-up');
  const cObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animCount(e.target); cObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cObs.observe(c));

  function animCount(el) {
    const end = parseInt(el.getAttribute('data-end'));
    const suf = el.getAttribute('data-suffix') || '';
    const dur = 2000;
    const step = end / (dur / 16);
    let n = 0;
    const t = setInterval(() => {
      n = Math.min(n + step, end);
      el.textContent = Math.floor(n) + suf;
      if (n >= end) clearInterval(t);
    }, 16);
  }

  /* ─── 13. Hero Canvas Particles ─── */
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, pts = [];
    const resize = () => {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    for (let i = 0; i < 38; i++) {
      pts.push({
        x: Math.random() * 1920, y: Math.random() * 900,
        r: Math.random() * 1.5 + 0.4,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        a: Math.random() * 0.5 + 0.15
      });
    }
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249,115,22,${p.a * 0.4})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ─── 14. FAQ Accordion ─── */
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item   = q.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

});
