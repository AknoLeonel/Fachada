(() => {
  const WA = '34694201610';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waLink = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

  /* WhatsApp links */
  $$('[data-wa]').forEach((a) => {
    a.href = waLink('Hola, quiero pedir presupuesto para una fachada ventilada.');
    a.target = '_blank';
    a.rel = 'noopener';
  });
  $('#year').textContent = new Date().getFullYear();

  /* Hero stagger index */
  $$('[data-hero]').forEach((el, i) => el.style.setProperty('--i', i));

  /* Facade panels */
  const grid = $('#facadeGrid');
  const cols = 4, rows = 6;
  const windows = new Set([5, 6, 13, 14, 21, 22, 9, 10, 17, 18]);
  const panels = [];
  for (let i = 0; i < cols * rows; i++) {
    const p = document.createElement('span');
    p.className = 'panel' + (windows.has(i) && i % 4 !== 0 ? ' win' : '');
    grid.appendChild(p);
    panels.push(p);
  }
  // build bottom-up, row by row, like real assembly
  const order = panels.map((p, i) => ({ p, r: Math.floor(i / cols), c: i % cols }))
    .sort((a, b) => b.r - a.r || a.c - b.c);

  const startFacade = () => {
    order.forEach(({ p }, k) => setTimeout(() => p.classList.add('on'), reduce ? 0 : 900 + k * 70));
    setTimeout(() => $('.facade').classList.add('done'), reduce ? 0 : 900 + order.length * 70 + 300);
  };

  /* Loader */
  const ready = () => {
    document.body.classList.add('loaded');
    startFacade();
  };
  if (document.readyState === 'complete') setTimeout(ready, 700);
  else addEventListener('load', () => setTimeout(ready, 700));
  setTimeout(() => document.body.classList.contains('loaded') || ready(), 3000);

  /* Nav + menu */
  const nav = $('#nav');
  const burger = $('.nav__burger');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    $('#menu').setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* Counters */
  const fmt = (n, sep) => (sep ? Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep) : Math.round(n));
  const count = (el) => {
    const to = +el.dataset.count, sep = el.dataset.sep;
    if (reduce) return (el.textContent = fmt(to, sep));
    const t0 = performance.now(), dur = 1800;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(to * (1 - Math.pow(1 - k, 4)), sep);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* Reveal */
  $$('.cards .card').forEach((c, i) => c.style.setProperty('--d', i * 0.1 + 's'));
  $$('.timeline li').forEach((c, i) => c.style.setProperty('--d', i * 0.12 + 's'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.dataset.count) count(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .work, .timeline li, [data-count]').forEach((el) => io.observe(el));

  /* Scroll-driven bits */
  const sys = $('#sistema');
  const layers = $$('#stack .layer');
  const steps = $$('#steps li');
  const bar = $('#sysBar');
  const timeline = $('.timeline');
  const finalS = $('.final__s');
  let lastY = 0, lastStep = -1;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('is-solid', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 500 && !document.body.classList.contains('menu-open'));
    document.body.classList.toggle('scrolled', y > 400);
    lastY = y;

    // system: build layers one by one, then explode them apart
    const r = sys.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh));
    const step = Math.min(3, Math.floor(p * 4));
    const spread = clamp((p - 0.05) / 0.5);
    layers.forEach((l, i) => {
      l.style.setProperty('--z', i * (6 + 62 * spread));
      l.style.opacity = i <= step ? 1 : 0.08;
      l.classList.toggle('is-lit', i === step);
      l.style.setProperty('--bo', i <= step ? 1 : 0);
    });
    if (step !== lastStep) {
      steps.forEach((s, i) => s.classList.toggle('is-active', i === step));
      lastStep = step;
    }
    bar.style.transform = `scaleX(${p})`;

    // timeline fill
    const tr = timeline.getBoundingClientRect();
    timeline.style.setProperty('--tl', clamp((vh * 0.75 - tr.top) / tr.height).toFixed(3));

    // final logo rotation
    const fr = finalS.parentElement.getBoundingClientRect();
    finalS.style.setProperty('--rot', ((vh - fr.top) * 0.05).toFixed(1) + 'deg');
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Works rail */
  const rail = $('#rail');
  $$('.works__nav button').forEach((b) => b.addEventListener('click', () => {
    const w = rail.querySelector('.work').offsetWidth + 14;
    rail.scrollBy({ left: w * +b.dataset.dir, behavior: 'smooth' });
  }));

  /* Magnetic buttons (desktop) */
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    $$('.magnetic').forEach((b) => {
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener('mouseleave', () => (b.style.transform = ''));
    });
    // facade tilt
    const fac = $('.facade__grid');
    $('.hero').addEventListener('mousemove', (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      fac.style.transform = `rotateY(${-14 + x * 10}deg) rotateX(${4 - y * 8}deg)`;
    });
  }

  /* Booking */
  const form = $('#booking');
  const data = { tipo: '', ciudad: '', turno: '', dia: '' };
  let cur = 1;
  const total = 3;

  $$('.chips', form).forEach((group) => {
    group.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      $$('.chip', group).forEach((c) => c.classList.toggle('is-on', c === chip));
      data[group.dataset.name] = chip.textContent.trim();
      $('#bkErr').textContent = '';
    });
  });

  const m2 = $('#m2');
  const setRange = () => {
    $('#m2Out').textContent = (+m2.value).toLocaleString('es-ES') + (m2.value == m2.max ? '+ m²' : ' m²');
    m2.style.setProperty('--p', ((m2.value - m2.min) / (m2.max - m2.min)) * 100 + '%');
  };
  m2.addEventListener('input', setRange);
  setRange();

  // next 10 working days (Mon–Sat)
  const daysEl = $('#days');
  const d = new Date();
  const wd = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const mo = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  let added = 0;
  while (added < 10) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'day';
    b.innerHTML = `<small>${wd[d.getDay()]}</small><b>${d.getDate()}</b><span>${mo[d.getMonth()]}</span>`;
    b.dataset.label = `${wd[d.getDay()]} ${d.getDate()} de ${mo[d.getMonth()]}`;
    daysEl.appendChild(b);
    added++;
  }
  daysEl.addEventListener('click', (e) => {
    const b = e.target.closest('.day');
    if (!b) return;
    $$('.day', daysEl).forEach((x) => x.classList.toggle('is-on', x === b));
    data.dia = b.dataset.label;
    $('#bkErr').textContent = '';
  });

  const show = (n, back) => {
    $$('.bk', form).forEach((f) => {
      const on = +f.dataset.step === n;
      f.classList.toggle('is-current', on);
      f.classList.toggle('back', on && back);
    });
    $('#bkStep').textContent = `Paso ${n} de ${total}`;
    $('#bkBar').style.width = (n / total) * 100 + '%';
    $('#bkBack').hidden = n === 1;
    $('#bkNext').textContent = n === total ? 'Confirmar por WhatsApp' : 'Continuar';
  };

  const validate = () => {
    if (cur === 1 && !data.tipo) return 'Elige el tipo de obra.';
    if (cur === 2 && !data.ciudad) return 'Elige la ciudad de la obra.';
    if (cur === 3) {
      if (!data.dia) return 'Elige un día para la visita.';
      if (!data.turno) return 'Elige mañana o tarde.';
      if ($('#nombre').value.trim().length < 2) return 'Escribe tu nombre.';
    }
    return '';
  };

  $('#bkNext').addEventListener('click', () => {
    const err = validate();
    $('#bkErr').textContent = err;
    if (err) {
      form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 });
      return;
    }
    if (cur < total) return show(++cur);

    const nombre = $('#nombre').value.trim();
    const msg = `Hola, soy ${nombre}. Quiero agendar una visita técnica para una fachada ventilada.\n\n` +
      `• Tipo de obra: ${data.tipo}\n• Superficie aprox.: ${$('#m2Out').textContent}\n• Ciudad: ${data.ciudad}\n• Día: ${data.dia} (${data.turno.toLowerCase()})`;
    const url = waLink(msg);
    window.open(url, '_blank', 'noopener');
    form.classList.add('sent');
    const done = document.createElement('div');
    done.className = 'booking__done';
    done.innerHTML = `<div class="check"><svg viewBox="0 0 34 34"><path d="M7 18l7 7 13-15"/></svg></div>
      <h3>¡Solicitud lista, ${nombre.split(' ')[0]}!</h3>
      <p>${data.dia} · ${data.turno.toLowerCase()} · ${data.ciudad}<br/>Te confirmamos la visita por WhatsApp.</p>
      <a class="btn btn--gold" href="${url}" target="_blank" rel="noopener">Abrir WhatsApp</a>`;
    form.appendChild(done);
  });
  $('#bkBack').addEventListener('click', () => show(--cur, true));
})();
