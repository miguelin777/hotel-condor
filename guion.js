// Número de WhatsApp del hotel, con lada (52...). Vacío: WhatsApp deja escoger a quién mandarlo.
const WHATS = '';

const CUARTOS = [
  { v: 'venados', n: 'Venados', t: 'Dos camas y cortina de piso a techo. Caben hasta 4 personas.' },
  { v: 'ventana', n: 'Venados con ventana', t: 'Dos camas y un ventanal que da a la calle. Caben hasta 4 personas.' },
  { v: 'oso', n: 'El oso', t: 'Una cama grande y mesita de noche de madera. Para 2 personas.', x: 68 },
  { v: 'tresosos', n: 'Los tres osos', t: 'Dos camas, para venir en familia. Caben hasta 4 personas.' },
  { v: 'closet', n: 'Venados con clóset', t: 'Dos camas, clóset de madera y caja fuerte. Caben hasta 4 personas.' },
];
const ESPACIOS = [
  { v: 'restaurante', n: 'La barra', t: 'Aquí se sirve el desayuno, de 7 a 9 de la mañana.' },
  { i: 'desayuno-1600', n: 'Pan y fruta', t: 'Panqués, naranja, sandía y plátano.' },
  { i: 'sala-1600', n: 'La sala', t: 'Los sillones rojos, junto a la entrada.' },
  { i: 'salita-1600', n: 'La salita', t: 'Ventanas de arco y vidrio labrado.' },
  { v: 'lobby', n: 'El lobby', t: 'Con el árbol al centro.' },
];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const chico = matchMedia('(max-width:900px)').matches;
const poster = v => `img/${v}-${chico ? 900 : 1600}.webp`;

/* WhatsApp */
const manda = txt => window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
$$('[data-wa]').forEach(b => b.addEventListener('click', () => manda(b.dataset.wa || 'Hola, quiero informes de un cuarto en el Hotel El Cóndor.')));

/* Tarjetas de los cuartos */
const riel = $('#riel');
riel.innerHTML = CUARTOS.map((c, i) => `
  <article class="cuarto">
    <figure><video muted loop playsinline preload="none" poster="img/${c.v}-c.webp" data-v="${c.v}" data-chico aria-label="Video del cuarto ${c.n}"></video></figure>
    <h3>${c.n}</h3><p>${c.t}</p>
    <button class="mas" data-i="${i}">Ver el cuarto <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12.500 8.500L16 12l-3.500 3.500"/></svg></button>
  </article>`).join('');

/* Videos: se cargan y corren solo cuando se ven */
const ojo = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (!isIntersecting) return v.pause();
  if (!v.src) v.src = `video/${v.dataset.v}${v.hasAttribute('data-chico') ? '-c' : chico || v.hasAttribute('data-alto') ? '-m' : ''}.mp4`;
  if (!quieto) v.play().catch(() => {});
}), { rootMargin: '15% 10%', threshold: .05 });
$('.portada video').poster = poster('portada');
$$('video[data-v]').forEach(v => { v.muted = true; ojo.observe(v); });

/* Carrusel */
const paso = () => { const [a, b] = riel.children; return b.offsetLeft - a.offsetLeft; };
const tope = () => riel.scrollWidth - riel.clientWidth;
const mueve = d => {
  let x = riel.scrollLeft + d * paso();
  if (d > 0 && riel.scrollLeft > tope() - 8) x = 0;
  if (d < 0 && riel.scrollLeft < 8) x = tope();
  riel.scrollTo({ left: x, behavior: quieto ? 'auto' : 'smooth' });
};
$('#carro .izq').onclick = () => mueve(-1);
$('#carro .der').onclick = () => mueve(1);
riel.addEventListener('keydown', e => { if (e.target === riel && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); mueve(e.key === 'ArrowRight' ? 1 : -1); } });
if (!chico) requestAnimationFrame(() => riel.scrollTo({ left: paso(), behavior: 'auto' }));
let jala = null, arrastro = false;
riel.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) jala = { x: e.clientX, s: riel.scrollLeft }; arrastro = false; });
addEventListener('pointermove', e => {
  if (!jala) return;
  const d = e.clientX - jala.x;
  if (Math.abs(d) > 6) { arrastro = true; riel.classList.add('arrastra'); }
  if (arrastro) riel.scrollLeft = jala.s - d;
});
addEventListener('pointerup', () => {
  if (!jala) return; jala = null;
  if (!arrastro) return;
  const n = Math.round(riel.scrollLeft / paso());
  riel.classList.remove('arrastra');
  riel.scrollTo({ left: n * paso(), behavior: quieto ? 'auto' : 'smooth' });
});

/* Ver en grande */
const ver = $('#ver'); let lista = CUARTOS, cual = 0, regreso = null, bano = false;
function pinta(n) {
  cual = (n + lista.length) % lista.length;
  const c = lista[cual], medio = $('.ver-medio', ver);
  if (lista !== CUARTOS) bano = false;
  medio.classList.toggle('dos', bano);
  medio.innerHTML = bano
    ? '<img src="img/bano-900.webp" alt="Lavabo, espejo y toallas"><img src="img/regadera-900.webp" alt="Regadera con cancel de vidrio">'
    : c.v ? `<video muted loop playsinline ${quieto ? 'controls' : 'autoplay'} poster="${chico ? `img/${c.v}-c.webp` : poster(c.v)}" src="video/${c.v}${chico ? '-c' : ''}.mp4" style="object-position:${c.x || 50}% 12%"></video>`
    : `<img src="img/${chico ? c.i.replace('1600', '900') : c.i}.webp" alt="${c.n}">`;
  $('h3', ver).textContent = c.n;
  $('.ver-txt p', ver).textContent = bano ? 'Baño propio, con regadera, lavabo y toallas.' : c.t;
  $('.cual', ver).hidden = lista !== CUARTOS;
  $$('.cual button', ver).forEach(b => b.setAttribute('aria-pressed', (b.dataset.q === 'bano') === bano));
  $('.ir2', ver).hidden = lista !== CUARTOS;
}
function abre(l, i) { regreso = document.activeElement; lista = l; bano = false; pinta(i); ver.showModal(); document.documentElement.style.overflow = 'hidden'; }
riel.addEventListener('click', e => { const b = e.target.closest('.mas'); if (b && !arrastro) abre(CUARTOS, +b.dataset.i); });
$('#verEspacios').onclick = () => abre(ESPACIOS, 0);
$$('[data-cuarto]').forEach(b => b.onclick = () => abre(CUARTOS, +b.dataset.cuarto));
$$('[data-espacio]').forEach(b => b.onclick = () => abre(ESPACIOS, +b.dataset.espacio));
$('.izq', ver).onclick = () => pinta(cual - 1);
$('.der', ver).onclick = () => pinta(cual + 1);
$$('.cual button', ver).forEach(b => b.onclick = () => { bano = b.dataset.q === 'bano'; pinta(cual); });
$('.cierra', ver).onclick = () => ver.close();
$('.ir2', ver).onclick = () => manda(`Hola, me interesa el cuarto "${lista[cual].n}" del Hotel El Cóndor.${resumen()} ¿Hay lugar y cuánto cuesta?`);
ver.addEventListener('close', () => { $('.ver-medio', ver).innerHTML = ''; document.documentElement.style.overflow = ''; regreso?.focus({ preventScroll: true }); });
ver.addEventListener('keydown', e => { if (e.key === 'ArrowRight') pinta(cual + 1); if (e.key === 'ArrowLeft') pinta(cual - 1); });

/* Precios: la foto grande cambia con el renglón */
const tarifas = $$('.tarifa');
tarifas.forEach(t => ['pointerenter', 'focusin', 'click'].forEach(ev => t.addEventListener(ev, () => tarifas.forEach(o => o.classList.toggle('activa', o === t)))));

/* Encabezado, menú y arcos que se mueven poquito */
const cab = $('#cab'), arcos = $$('.arco img, .arco video, .px img');
let pide = false;
function alBajar() {
  pide = false;
  cab.classList.toggle('baja-ya', scrollY > 60);
  if (!quieto) arcos.forEach(i => {
    const r = i.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    i.style.transform = `translateY(${(-10.700 * p).toFixed(2)}%)`;
  });
}
addEventListener('scroll', () => { if (!pide) { pide = true; requestAnimationFrame(alBajar); } }, { passive: true });
alBajar();
const menu = $('#menu'), abreMenu = $('#abreMenu');
const ponMenu = si => {
  menu.hidden = !si; abreMenu.setAttribute('aria-expanded', si); abreMenu.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
  document.body.classList.toggle('con-menu', si); document.documentElement.style.overflow = si ? 'hidden' : '';
};
abreMenu.onclick = () => ponMenu(menu.hidden);
$$('a', menu).forEach(a => a.addEventListener('click', () => ponMenu(false)));
matchMedia('(min-width:901px)').addEventListener('change', () => ponMenu(false));

/* Las fotos se abren como cortina al llegar a ellas, igual que en la hacienda */
if (!quieto) {
  document.documentElement.classList.add('mueve');
  // Una foto recortada por completo no se carga sola: se pide desde antes de llegar a ella
  const pideFoto = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $('img', e.target).loading = 'eager'; pideFoto.unobserve(e.target); } }), { rootMargin: '900px 0px' });
  const abreFoto = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    abreFoto.unobserve(e.target);
    const i = $('img', e.target); i.loading = 'eager';
    Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => e.target.classList.add('ya'));
  }), { threshold: .12 });
  $$('.rev').forEach(f => pideFoto.observe(f));
  $$('.rev').forEach(f => abreFoto.observe(f));
}

/* Barra para reservar */
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
let mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1), llega = null, sale = null, per = 2, cua = 1;
const gF = $('#gFechas'), gG = $('#gGente'), bF = $('#bFechas'), bG = $('#bGente');
const corto = f => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
const largo = f => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
const plural = (n, s) => `${n} ${s}${n > 1 ? 's' : ''}`;
const resumen = () => llega && sale ? ` Llego el ${largo(llega)} y salgo el ${largo(sale)}, ${plural(per, 'persona')}, ${plural(cua, 'cuarto')}.` : '';
function calendario() {
  const a = mes.getFullYear(), m = mes.getMonth(), hueco = (new Date(a, m, 1).getDay() + 6) % 7, total = new Date(a, m + 1, 0).getDate();
  const nombre = mes.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
  let h = `<div class="mes"><button type="button" data-m="-1" aria-label="Mes anterior" ${mes <= hoy ? 'disabled' : ''}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><b>${nombre[0].toUpperCase() + nombre.slice(1)}</b><button type="button" data-m="1" aria-label="Mes siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="dias">`;
  h += ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<i aria-hidden="true">${x}</i>`).join('') + '<span></span>'.repeat(hueco);
  for (let d = 1; d <= total; d++) {
    const f = new Date(a, m, d), pun = +f === +llega || +f === +sale, en = llega && sale && f > llega && f < sale;
    h += `<button type="button" data-d="${d}" class="${pun ? 'pun' : en ? 'en' : ''}" ${f < hoy ? 'disabled' : ''} aria-label="${largo(f)}">${d}</button>`;
  }
  gF.innerHTML = h + `</div><p class="globo-pie">${!llega ? 'Escoge el día de llegada.' : !sale ? 'Ahora el día de salida.' : `${plural(Math.round((sale - llega) / 864e5), 'noche')}.`}</p>`;
}
const cierraGlobos = () => { gF.hidden = gG.hidden = true; bF.setAttribute('aria-expanded', false); bG.setAttribute('aria-expanded', false); };
const alterna = (g, b) => { const abrir = g.hidden; cierraGlobos(); if (abrir) { if (g === gF) calendario(); g.hidden = false; b.setAttribute('aria-expanded', true); } };
bF.onclick = () => alterna(gF, bF);
bG.onclick = () => alterna(gG, bG);
gF.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  e.stopPropagation();
  if (b.dataset.m) { mes = new Date(mes.getFullYear(), mes.getMonth() + +b.dataset.m, 1); return calendario(); }
  const f = new Date(mes.getFullYear(), mes.getMonth(), +b.dataset.d);
  if (!llega || sale || f <= llega) { llega = f; sale = null; } else sale = f;
  $('#tFechas').textContent = sale ? `${corto(llega)} al ${corto(sale)}` : `${corto(llega)}, ¿y la salida?`;
  calendario();
  if (sale) setTimeout(cierraGlobos, 350);
});
const gente = () => {
  $('#nP').textContent = per; $('#nC').textContent = cua; bG.querySelector('em').dataset.n = per;
  $('#tGente').textContent = `${plural(per, 'persona')}, ${plural(cua, 'cuarto')}`;
  bG.setAttribute('aria-label', `${plural(per, 'persona')}, ${plural(cua, 'cuarto')}`);
};
gG.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  per = Math.min(12, Math.max(1, per + +(b.dataset.p || 0))); cua = Math.min(6, Math.max(1, cua + +(b.dataset.c || 0))); gente();
});
gente();
document.addEventListener('click', e => { if (!e.target.closest('#barra')) cierraGlobos(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { cierraGlobos(); if (!menu.hidden) ponMenu(false); } });
$('#barra').addEventListener('submit', e => {
  e.preventDefault();
  if (!sale) { if (gF.hidden) alterna(gF, bF); return; }
  cierraGlobos();
  manda(`Hola, quiero reservar en el Hotel El Cóndor.${resumen()} ¿Hay lugar y cuánto cuesta?`);
});
