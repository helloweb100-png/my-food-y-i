/* =====================================================================
   myFood&i · script.js
   - WHATSAPP es la única fuente del número (10 dígitos; se antepone 52).
   - Todo es progresivo: si algo falla, el contenido queda visible.
   - anime.js 3.2.1 es opcional (entrada del hero y conteo de precios).
   ===================================================================== */
(() => {
'use strict';

const WHATSAPP = "8118558530";

const D = document, root = D.documentElement;
root.classList.add('js');
const $ = (s, c = D) => c.querySelector(s);
const $$ = (s, c = D) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waUrl = msg => `https://wa.me/52${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const money = n => '$' + Number(n).toLocaleString('es-MX');

/* ---------------------------------------------------------------------
   WhatsApp: enlaces [data-wa] con data-msg; planes arman su mensaje al clic
   --------------------------------------------------------------------- */
const chosenTimes = new Set();
function planMsg(a) {
  const art = a.closest('.plan');
  const n = art.dataset.n, price = art.dataset.price;
  let m = `Hola myFood&i, quiero el Plan ${n} ${n === '1' ? 'tiempo' : 'tiempos'} (${money(price)} semanales). ¿Me ayudan a empezar?`;
  if (chosenTimes.size) m += ` Me interesan: ${[...chosenTimes].join(', ')}.`;
  return m;
}
if (!WHATSAPP) {
  root.classList.add('no-wa');
} else {
  $$('[data-wa]').forEach(a => {
    const build = () => waUrl(a.dataset.plan ? planMsg(a) : (a.dataset.msg || 'Hola myFood&i, quiero información de los planes semanales.'));
    a.href = build();
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', () => { a.href = build(); });
  });
}

/* ---------------------------------------------------------------------
   Cargador (≤ 2.2 s; respaldo CSS y temporizador en el <head>)
   --------------------------------------------------------------------- */
const loader = $('.loader');
let loaded = false;
function finishLoader() {
  if (loaded) return;
  loaded = true;
  if (loader) {
    loader.classList.add('out');
    setTimeout(() => { loader.style.display = 'none'; }, 650);
  }
  root.classList.remove('loading');
  root.classList.add('ready');
  heroEntrance();
}
(function runLoader() {
  const pct = $('.loader__pct'), bar = $('.loader__bar i');
  const T = RM ? 500 : 1600, t0 = performance.now();
  (function tick(now) {
    const p = clamp(((now || performance.now()) - t0) / T);
    const e = 1 - Math.pow(1 - p, 2.2);
    if (pct) pct.textContent = Math.round(e * 100) + '%';
    if (bar) bar.style.transform = `scaleX(${e})`;
    if (p < 1) requestAnimationFrame(tick); else finishLoader();
  })(t0);
  setTimeout(finishLoader, 2200);
})();

function heroEntrance() {
  const el = $('.orbitin');
  if (!el || RM || !window.anime) return;
  try {
    el.style.transition = 'none';
    el.style.opacity = '0';
    el.style.transform = 'scale(.7)';
    window.anime({
      targets: el, scale: [.7, 1], opacity: [0, 1],
      duration: 1600, easing: 'easeOutElastic(1, .7)',
      complete: () => { el.style.cssText = ''; }
    });
  } catch (e) { el.style.cssText = ''; }
}

/* ---------------------------------------------------------------------
   Rotador tragamonedas del subtítulo
   --------------------------------------------------------------------- */
(() => {
  const rl = $('.rot__list');
  if (!rl) return;
  if (RM) { rl.style.transform = 'translateY(-1.3em)'; return; }
  let i = 0;
  setInterval(() => {
    i++;
    rl.style.transform = `translateY(${-i * 1.3}em)`;
    if (i === 4) {
      setTimeout(() => {
        rl.style.transition = 'none';
        rl.style.transform = 'translateY(0)';
        i = 0;
        void rl.offsetHeight;
        rl.style.transition = '';
      }, 650);
    }
  }, 2000);
})();

/* ---------------------------------------------------------------------
   Menú móvil
   --------------------------------------------------------------------- */
(() => {
  const btn = $('.burger'), menu = $('#menu-mov');
  if (!btn || !menu) return;
  const set = open => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', !open);
    D.body.classList.toggle('menu-open', open);
    root.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  D.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) set(false); });
  matchMedia('(min-width:1024px)').addEventListener('change', e => { if (e.matches) set(false); });
})();

/* ---------------------------------------------------------------------
   Partículas: hojitas con Path2D
   --------------------------------------------------------------------- */
function leaves(canvas, nMobile, nDesk) {
  if (RM || !canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const leaf = new Path2D('M0 -11C9 -6 9 6 0 11C-9 6 -9 -6 0 -11Z');
  const vein = new Path2D('M0 -9L0 9');
  const cols = ['196,214,0', '255,199,44', '196,214,0', '255,199,44', '236,0,140'];
  let w = 0, h = 0, dpr = 1, P = [], vis = false, raf = 0;
  const ptr = { x: -999, y: -999 };
  const count = () => (FINE && innerWidth >= 1024) ? nDesk : nMobile;
  const mk = init => ({
    x: Math.random() * w, y: init ? Math.random() * h : h + 24,
    s: .6 + Math.random() * 1.1, v: .25 + Math.random() * .6, ph: Math.random() * 6.28,
    r: Math.random() * 6.28, vr: (Math.random() - .5) * .02, vx: 0,
    c: cols[Math.random() < .05 ? 4 : Math.floor(Math.random() * 4)], a: .3 + Math.random() * .5
  });
  function size() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = count();
    while (P.length < n) P.push(mk(true));
    P.length = n;
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of P) {
      p.y -= p.v; p.ph += .012; p.r += p.vr;
      p.x += Math.sin(p.ph) * .4 + p.vx; p.vx *= .94;
      const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < 14400 && d2 > 1) { const d = Math.sqrt(d2), f = (120 - d) / 120; p.x += dx / d * f * 3; p.y += dy / d * f * 2; }
      if (p.y < -24 || p.x < -30 || p.x > w + 30) Object.assign(p, mk(false), { x: Math.random() * w });
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(p.s, p.s);
      ctx.fillStyle = `rgba(${p.c},${p.a})`; ctx.fill(leaf);
      ctx.strokeStyle = 'rgba(27,32,48,.35)'; ctx.lineWidth = .8; ctx.stroke(vein);
      ctx.restore();
    }
  }
  function loop() { if (!vis || D.hidden) { raf = 0; return; } draw(); raf = requestAnimationFrame(loop); }
  function start() { if (!raf && vis && !D.hidden) raf = requestAnimationFrame(loop); }
  size();
  addEventListener('resize', () => { size(); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; start(); }, { threshold: 0 }).observe(canvas);
  D.addEventListener('visibilitychange', start);
  if (FINE) {
    const host = canvas.parentElement;
    host.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; });
    host.addEventListener('pointerleave', () => { ptr.x = ptr.y = -999; });
  }
}
leaves($('.hero__canvas'), 18, 42);
leaves($('.close__canvas'), 10, 22);

/* ---------------------------------------------------------------------
   Hero: foco de luz y parallax con el puntero
   --------------------------------------------------------------------- */
const hero = $('#inicio');
if (hero && FINE && !RM) {
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    hero.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    hero.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    hero.style.setProperty('--px', ((x - .5) * 2).toFixed(3));
    hero.style.setProperty('--py', ((y - .5) * 2).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
}

/* ---------------------------------------------------------------------
   Botones magnéticos (solo puntero fino)
   --------------------------------------------------------------------- */
if (FINE && !RM) {
  $$('[data-mag]').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const dx = clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1) * 8;
      const dy = clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1) * 8;
      b.style.translate = `${dx}px ${dy}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
}

/* ---------------------------------------------------------------------
   Marquees: duplicar contenido para bucle perfecto
   --------------------------------------------------------------------- */
const lightList = [...new Set($$('.lane .ph[data-src]').map(b => b.dataset.src))];
$$('[data-marq]').forEach(el => {
  [...el.children].forEach(k => {
    const c = k.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    if (c.tagName === 'BUTTON') c.tabIndex = -1;
    $$('img', c).forEach(i => { i.alt = ''; });
    el.appendChild(c);
  });
});

/* ---------------------------------------------------------------------
   Promesa: palabras que se iluminan
   --------------------------------------------------------------------- */
const promise = $('#promesa');
const pText = $('#promise-text');
let words = [];
if (pText && !RM) {
  const wrapWords = (node, bold) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = D.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(D.createTextNode(' ')); return; }
          const s = D.createElement('span');
          s.className = 'w' + (bold ? ' b' : '');
          s.textContent = t;
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrapWords(n, bold || n.tagName === 'STRONG');
    });
  };
  wrapWords(pText, false);
  words = $$('.w', pText);
  words.forEach(w => { w.style.opacity = .16; });
}
let lastP = -1;
function promiseFrame() {
  if (!promise || RM || !words.length) return;
  const r = promise.getBoundingClientRect();
  if (r.bottom < -50 || r.top > innerHeight + 50) return;
  const span = r.height - innerHeight;
  const p = span > 40 ? clamp(-r.top / span) : 1;
  if (Math.abs(p - lastP) < .0005) return;
  lastP = p;
  promise.style.setProperty('--pp', p.toFixed(4));
  const n = words.length;
  words.forEach((w, i) => {
    const o = .16 + .84 * clamp((p * 1.1 * (n + 3) - i) / 3);
    w.style.opacity = o.toFixed(3);
    w.classList.toggle('lit', o > .92);
  });
}

/* ---------------------------------------------------------------------
   Pasos: línea que se dibuja + modo horizontal anclado en escritorio
   --------------------------------------------------------------------- */
const stepsSec = $('#como-funciona');
const track = $('.steps__track');
const stepList = $('.steps__list');
const stepLis = $$('.step');
const stepN = $('#step-n');
let hs = false, dist = 0;
function setupSteps() {
  if (!stepsSec || !track) return;
  const want = !RM && innerWidth >= 1024;
  stepsSec.classList.toggle('hs', want);
  track.style.transform = '';
  stepsSec.style.height = '';
  hs = false;
  if (want) {
    dist = track.scrollWidth - innerWidth;
    if (dist > 40) { stepsSec.style.height = (dist + innerHeight) + 'px'; hs = true; }
    else stepsSec.classList.remove('hs');
  }
  stepsFrame(true);
}
function stepsFrame() {
  if (!stepsSec) return;
  const r = stepsSec.getBoundingClientRect();
  if (r.bottom < -120 || r.top > innerHeight + 120) return;
  let lp, n = 0;
  if (hs) {
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    lp = p; n = Math.min(5, Math.floor(p * 5) + 1);
    stepLis.forEach((li, i) => li.classList.toggle('act', i < n || (p > 0 && i === 0)));
  } else {
    const lr = stepList.getBoundingClientRect();
    lp = clamp((innerHeight * .62 - lr.top) / Math.max(1, lr.height));
    stepLis.forEach((li, i) => {
      const on = li.getBoundingClientRect().top < innerHeight * .7;
      li.classList.toggle('act', on);
      if (on) n = i + 1;
    });
  }
  track.style.setProperty('--lp', lp.toFixed(4));
  if (stepN) stepN.textContent = Math.max(1, n);
}

/* ---------------------------------------------------------------------
   Planes: puntos, conteo, chips de tiempos
   --------------------------------------------------------------------- */
$$('.dots').forEach(d => {
  const rows = +d.dataset.rows;
  for (let r = 0; r < rows; r++) {
    const row = D.createElement('div');
    row.className = 'dots__row';
    for (let c = 0; c < 5; c++) { const i = D.createElement('i'); i.style.setProperty('--d', r * 5 + c); row.appendChild(i); }
    d.appendChild(row);
  }
});
let counted = false;
function countPrices() {
  if (counted) return;
  counted = true;
  $$('.num[data-count]').forEach(el => {
    const target = +el.dataset.count;
    if (RM) return;
    if (window.anime) {
      const o = { v: 0 };
      el.textContent = money(0);
      window.anime({ targets: o, v: target, round: 1, duration: 1800, easing: 'easeOutExpo', update: () => { el.textContent = money(o.v); }, complete: () => { el.textContent = money(target); } });
    } else {
      const t0 = performance.now();
      (function step(now) {
        const p = clamp((now - t0) / 1500), e = 1 - Math.pow(1 - p, 3);
        el.textContent = money(Math.round(target * e));
        if (p < 1) requestAnimationFrame(step); else el.textContent = money(target);
      })(t0);
    }
  });
}
$$('.tchip').forEach(b => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  on ? chosenTimes.add(b.dataset.t) : chosenTimes.delete(b.dataset.t);
  b.classList.remove('blink'); void b.offsetWidth; b.classList.add('blink');
}));

/* ---------------------------------------------------------------------
   Menú de ejemplo
   --------------------------------------------------------------------- */
const DAYS = {
  lun: [['Empalmes de res', 'Tortilla delgadita, guiso de res, frijoles, queso, salsa y ensalada.'], ['Pollo pasilla', 'Pollo en salsa pasilla, papas, brócoli y calabaza.'], ['Lasaña de res', 'Pasta integral, molida de res, queso, ejotes, zanahoria y salsa verde.'], ['Panqué de naranja', 'Harina de avena, naranja, nuez, chocolate.']],
  mar: [['Frittata', 'Tortilla de huevo con vegetales, frijoles, salsa ranchera, ensalada de nopales.'], ['Res con lentejas', 'Milanesa de res, lentejas guisadas, brócoli con ejotes y zanahoria.'], ['Chicken salad', 'Pollo desmenuzado con yogurt, mostaza y mayonesa, lechuga, tomate, pepino y uvas.'], ['Barra de frutos secos', 'Peanut butter, nuez, almendras, arándano, canela.']],
  mie: [['Burrito ranchero', 'Tortilla integral, huevo con chorizo y queso, frijoles refritos, ensalada.'], ['Chilorio de cerdo', 'Pierna de cerdo desmenuzada con adobo chilorio, papitas, brócoli, ejotes.'], ['Tacos de atún', 'Atún adobado, tortillas delgaditas, vegetales asados, salsa verde.'], ['Amaranto y chocolate', 'Chocolate amargo, amaranto, nuez, cacahuate, almendras, arándano.']],
  jue: [['Banana pancakes', 'Pancakes de avena con plátano, cocoa, miel, yogurt natural, almendras, fruta.'], ['Pastel azteca verde', 'Pollo desmenuzado, salsa poblana, tortilla delgadita, salsa verde, queso, calabaza y pimiento.'], ['Tortitas de pescado', 'Tortitas de pescado, salsa de tomate, hierbas y calabacitas con elote.'], ['Manzana al horno', 'Manzana al horno con miel y canela, arándano y nuez, yogurt natural.']],
  vie: [['Entomatadas', 'Tortilla delgadita rellena de pollo, salsa de tomate con epazote, ensalada.'], ['Burger', 'Molida de res, avena, queso, lechuga, tomate, aderezo, pan integral.'], ['Portobello pizza', 'Portobello al horno, queso, salsa de tomate, pepperoni, lechuga y aderezo.'], ['Pudding de plátano', 'Yogurt natural, chía, cacao, plátano y frutos secos.']]
};
const TIEMPOS = [['des', 'sun', 'Desayuno'], ['com', 'plate', 'Comida'], ['cen', 'moon', 'Cena'], ['snk', 'cookie', 'Snack']];
(() => {
  const tabs = $('#tabs'), grid = $('#dishes');
  if (!tabs || !grid) return;
  const btns = $$('.tab', tabs), ind = $('.tabs__ind', tabs);
  const order = btns.map(b => b.dataset.d);
  let cur = 'lun', busy = false;
  const html = d => DAYS[d].map(([n, i], k) =>
    `<article class="dish dish--${TIEMPOS[k][0]}" style="--n:${k}"><div class="dish__top"><svg aria-hidden="true"><use href="#i-${TIEMPOS[k][1]}"/></svg><span>${TIEMPOS[k][2]}</span></div><h3>${n}</h3><p>${i}</p></article>`).join('');
  function moveInd() {
    const b = btns.find(x => x.dataset.d === cur);
    if (!b || !ind) return;
    ind.style.setProperty('--x', b.offsetLeft + 'px');
    ind.style.setProperty('--w', b.offsetWidth + 'px');
  }
  function set(d, user) {
    if (user) tabs.classList.add('manual');
    if (d === cur && !user) return;
    if (busy) return;
    cur = d;
    btns.forEach(b => { const on = b.dataset.d === d; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    moveInd();
    if (RM) { grid.innerHTML = html(d); return; }
    busy = true;
    $$('.dish', grid).forEach(c => c.classList.add('out'));
    setTimeout(() => {
      grid.innerHTML = html(d);
      const nc = $$('.dish', grid);
      nc.forEach(c => c.classList.add('out'));
      void grid.offsetWidth;
      nc.forEach(c => c.classList.remove('out'));
      busy = false;
    }, 380);
  }
  btns.forEach(b => b.addEventListener('click', () => set(b.dataset.d, true)));
  if (RM) tabs.classList.add('manual');
  tabs.addEventListener('animationend', e => {
    if (e.animationName !== 'fill' || tabs.classList.contains('manual')) return;
    set(order[(order.indexOf(cur) + 1) % order.length], false);
  });
  [tabs, grid].forEach(el => {
    el.addEventListener('pointerenter', () => tabs.classList.add('paused'));
    el.addEventListener('pointerleave', () => tabs.classList.remove('paused'));
  });
  tabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = (order.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length;
    set(order[i], true); btns[i].focus();
  });
  addEventListener('resize', moveInd);
  moveInd();
  D.fonts && D.fonts.ready.then(moveInd);
  addEventListener('load', moveInd);
})();

/* ---------------------------------------------------------------------
   Zoom reveal «Muro de sabor»
   --------------------------------------------------------------------- */
const zoom = $('#galeria');
function zoomFrame() {
  if (!zoom) return;
  if (RM) { zoom.style.setProperty('--k', 1); zoom.style.setProperty('--t', 1); return; }
  const r = zoom.getBoundingClientRect();
  if (r.bottom < -50 || r.top > innerHeight + 50) return;
  const k = clamp(-r.top / Math.max(1, r.height - innerHeight));
  const a = clamp(k / .75), e = a * a * (3 - 2 * a);
  zoom.style.setProperty('--k', e.toFixed(4));
  zoom.style.setProperty('--zk', e.toFixed(4));
  zoom.style.setProperty('--t', clamp((k - .68) / .22).toFixed(3));
}

/* ---------------------------------------------------------------------
   Lightbox
   --------------------------------------------------------------------- */
(() => {
  const dlg = $('#lightbox'), img = $('#lb-img'), box = $('.lanes__box');
  if (!dlg || !img || !box || typeof dlg.showModal !== 'function') return;
  let idx = 0;
  const show = i => { idx = (i + lightList.length) % lightList.length; img.src = lightList[idx]; };
  box.addEventListener('click', e => {
    const b = e.target.closest('.ph');
    if (!b) return;
    show(Math.max(0, lightList.indexOf(b.dataset.src)));
    dlg.showModal();
  });
  $('.lb__x', dlg).addEventListener('click', () => dlg.close());
  $('.lb__n--p', dlg).addEventListener('click', () => show(idx - 1));
  $('.lb__n--n', dlg).addEventListener('click', () => show(idx + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();

/* ---------------------------------------------------------------------
   Recipientes: tarjeta 3D
   --------------------------------------------------------------------- */
const tilt = $('#tilt'), tiltCard = tilt && $('.tilt__card', tilt);
if (tilt && FINE && !RM) {
  tilt.addEventListener('pointermove', e => {
    const r = tilt.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    tiltCard.style.setProperty('--rx', ((.5 - y) * 16).toFixed(2) + 'deg');
    tiltCard.style.setProperty('--ry', ((x - .5) * 18).toFixed(2) + 'deg');
    tilt.dataset.hover = '1';
  });
  tilt.addEventListener('pointerleave', () => { tilt.dataset.hover = ''; tiltCard.style.setProperty('--rx', '0deg'); tiltCard.style.setProperty('--ry', '0deg'); });
}

/* ---------------------------------------------------------------------
   Chat de WhatsApp que se escribe solo
   --------------------------------------------------------------------- */
(() => {
  const chat = $('#chat');
  if (!chat || RM) return;
  const msgs = $$('.msg', chat), typing = $('.typing', chat);
  let run = 0;
  async function loop() {
    const id = ++run;
    while (id === run) {
      msgs.forEach(m => m.classList.add('hid'));
      typing.classList.remove('on');
      await sleep(700);
      for (const m of msgs) {
        if (id !== run) return;
        const bot = m.classList.contains('msg--b');
        if (bot) { typing.classList.add('on'); await sleep(1300); } else await sleep(900);
        if (id !== run) return;
        typing.classList.remove('on');
        m.classList.remove('hid');
        await sleep(bot ? 900 : 500);
      }
      await sleep(4200);
    }
  }
  new IntersectionObserver(es => {
    if (es[0].isIntersecting) { if (!chat.dataset.on) { chat.dataset.on = '1'; loop(); } }
    else { run++; chat.dataset.on = ''; msgs.forEach(m => m.classList.remove('hid')); typing.classList.remove('on'); }
  }, { threshold: .25 }).observe($('#phone'));
})();

/* ---------------------------------------------------------------------
   FAQ con apertura animada
   --------------------------------------------------------------------- */
$$('.faq details').forEach(d => {
  $('summary', d).addEventListener('click', e => {
    e.preventDefault();
    if (RM) { d.open = !d.open; d.classList.toggle('o', d.open); return; }
    if (d.open && d.classList.contains('o')) {
      d.classList.remove('o');
      setTimeout(() => { if (!d.classList.contains('o')) d.open = false; }, 520);
    } else {
      d.open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('o')));
    }
  });
});

/* ---------------------------------------------------------------------
   Formulario → WhatsApp
   --------------------------------------------------------------------- */
(() => {
  const form = $('#form');
  if (!form) return;
  const name = $('#f-nombre'), box = name.parentElement, err = $('.err', box);
  name.addEventListener('input', () => { if (name.value.trim()) { box.classList.remove('bad'); err.textContent = ''; } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!WHATSAPP) return;
    const nombre = name.value.trim();
    if (!nombre) {
      box.classList.add('bad');
      err.textContent = 'Cuéntanos tu nombre para saludarte.';
      name.focus();
      return;
    }
    const sel = $('#f-plan');
    const plan = sel.selectedIndex === 4 ? 'Aún no sé qué plan elegir, ¿me ayudan?' : `Quiero el ${sel.value}.`;
    const tiempos = $$('input[name="t"]:checked', form).map(i => i.value);
    const al = $('#f-alergias').value.trim(), dir = $('#f-dir').value.trim();
    const msg = `Hola myFood&i 👋 Soy ${nombre}. ${plan} Tiempos: ${tiempos.length ? tiempos.join(', ') : 'por definir'}. Restricciones o alergias: ${al || 'ninguna'}. Dirección de entrega: ${dir || 'te la comparto por aquí'}. ¿Me comparten el menú de la semana?`;
    form.classList.add('sending');
    const w = window.open(waUrl(msg), '_blank');
    if (w) { try { w.opener = null; } catch (_) {} } else { location.href = waUrl(msg); }
    setTimeout(() => form.classList.remove('sending'), 1400);
  });
})();

/* ---------------------------------------------------------------------
   Volver arriba, burbuja de WhatsApp
   --------------------------------------------------------------------- */
const totop = $('#totop'), ring = $('.totop__r');
if (totop) totop.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
const waf = $('#wafloat');
if (waf && FINE && WHATSAPP) {
  setTimeout(() => { waf.classList.add('talk'); setTimeout(() => waf.classList.remove('talk'), 7000); }, 4000);
}

/* ---------------------------------------------------------------------
   Revelado al hacer scroll (IntersectionObserver + respaldo por geometría)
   --------------------------------------------------------------------- */
const revealEls = $$('.rv, .foot__word');
function reveal(el) {
  if (el.classList.contains('in')) return;
  el.classList.add('in');
  if (el.id === 'plans-grid') countPrices();
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  revealEls.forEach(el => io.observe(el));
}
function geoReveal() {
  const vh = innerHeight;
  revealEls.forEach(el => {
    if (el.classList.contains('in')) return;
    const r = el.getBoundingClientRect();
    if (r.top < vh * .96 && r.bottom > 0) reveal(el);
  });
}
let geoTick = false;
const geoSoon = () => { if (geoTick) return; geoTick = true; requestAnimationFrame(() => { geoTick = false; geoReveal(); }); };
addEventListener('scroll', geoSoon, { passive: true });
addEventListener('resize', geoSoon);
addEventListener('load', geoSoon);
setTimeout(geoReveal, 2000);
setTimeout(geoReveal, 3500);

/* ---------------------------------------------------------------------
   Bucle principal (rAF): progreso, cabecera, secciones ligadas al scroll
   --------------------------------------------------------------------- */
const prog = $('.prog'), hdr = $('#hdr'), phone = $('#phone');
const lanes = $$('.lane');
let lastY = scrollY, sv = 0, rates = [], lastRate = 1;
function collectAnims() {
  try { rates = D.getAnimations().filter(a => a.animationName === 'marq'); } catch (_) { rates = []; }
}
setTimeout(collectAnims, 800);
addEventListener('load', () => setTimeout(collectAnims, 300));

function frame(now) {
  const y = scrollY, dy = y - lastY;
  lastY = y;
  sv += (dy - sv) * .12;

  // progreso de lectura y botón de subir
  const max = Math.max(1, D.documentElement.scrollHeight - innerHeight);
  const sp = clamp(y / max);
  prog.style.setProperty('--sp', sp.toFixed(4));
  if (ring) ring.style.strokeDashoffset = (157.1 * (1 - sp)).toFixed(1);

  // cabecera
  if (hdr) {
    hdr.classList.toggle('glass', y > 40);
    if (!D.body.classList.contains('menu-open')) {
      if (dy > 3 && y > 220) hdr.classList.add('hide');
      else if (dy < -3 || y < 120) hdr.classList.remove('hide');
    }
  }

  // hero: la órbita se reduce y rota al bajar
  if (hero && y < innerHeight * 1.4) {
    const hp = clamp(y / (hero.offsetHeight * .8));
    hero.style.setProperty('--p', hp.toFixed(4));
  }

  promiseFrame();
  stepsFrame();
  zoomFrame();

  // carriles: inclinación y velocidad según el scroll
  if (!RM) {
    const sk = clamp(sv * .35, -6, 6);
    lanes.forEach(l => l.style.setProperty('--sk', (sk * (l.dataset.dir === '-1' ? -1 : 1)).toFixed(2) + 'deg'));
    const rate = 1 + Math.min(Math.abs(sv) * .25, 4);
    if (Math.abs(rate - lastRate) > .02) { lastRate = rate; rates.forEach(a => { try { a.playbackRate = rate; } catch (_) {} }); }
  }

  // teléfono: se inclina con el scroll
  if (phone) {
    const r = phone.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const c = (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight;
      phone.style.setProperty('--rot', clamp(c * 1.6, -1, 1).toFixed(3));
    }
  }

  // tarjeta 3D: en móvil oscila sola
  if (tilt && !RM && !(FINE && tilt.dataset.hover)) {
    const r = tilt.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const t = now / 1000;
      tiltCard.style.setProperty('--rx', (Math.sin(t * .9) * 6).toFixed(2) + 'deg');
      tiltCard.style.setProperty('--ry', (Math.cos(t * .7) * 6).toFixed(2) + 'deg');
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* Medidas que dependen de fuentes y tamaño de ventana */
let rsz;
addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(setupSteps, 150); });
addEventListener('load', setupSteps);
D.fonts && D.fonts.ready.then(setupSteps);
setupSteps();

})();
