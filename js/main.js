document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll progress + active nav link
const bar = $('#progress'), links = $$('#menu a[href^="#"]'), secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
function onScroll() {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  let cur = '';
  secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = '#' + s.id; });
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === cur));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Mobile menu
const burger = $('#burger'), menu = $('#menu');
function setMenu(open) { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
links.forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));

// Count-up for the hero numbers (values come from the resume)
$$('.mini b').forEach(b => {
  const end = parseFloat(b.textContent), dec = b.textContent.includes('.') ? 1 : 0;
  if (reduce) return;
  let t0; const step = t => { t0 ??= t; const p = Math.min((t - t0) / 1200, 1); b.textContent = (end * p).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
  b.textContent = (0).toFixed(dec); requestAnimationFrame(step);
});

// Subtle 3D tilt on hero card (desktop pointers only)
const tilt = $('#tilt');
if (tilt && !reduce && matchMedia('(hover:hover)').matches) {
  tilt.addEventListener('pointermove', e => { const r = tilt.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; tilt.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  tilt.addEventListener('pointerleave', () => tilt.style.transform = '');
}

// Filters
function filter(btns, items, attr, key) {
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset[key];
    items.forEach(i => i.classList.toggle('hide', f !== 'all' && !i.dataset[attr].split(' ').includes(f)));
  }));
}
filter($$('[data-f]'), $$('#skills-grid .card'), 'c', 'f');
filter($$('[data-p]'), $$('#bento .proj'), 't', 'p');

// Expandable case study
$$('.more').forEach(b => b.addEventListener('click', () => {
  const box = b.nextElementSibling, open = box.hidden;
  box.hidden = !open; b.setAttribute('aria-expanded', open); b.textContent = open ? 'Hide case study' : 'Case study';
}));

// Contact form: opens the visitor's email app with the message filled in
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, note = $('#note'), v = n => f.elements[n].value.trim();
  const ok = v('name') && /^\S+@\S+\.\S+$/.test(v('email')) && v('msg');
  $$('input,textarea', f).forEach(i => i.classList.toggle('bad', !i.value.trim()));
  if (!ok) { note.textContent = 'Fill in your name, a valid email and a message.'; return; }
  note.textContent = 'Opening your email app…';
  location.href = 'mailto:ganashree.raj19@gmail.com?subject=' + encodeURIComponent('Portfolio message from ' + v('name')) +
    '&body=' + encodeURIComponent(v('msg') + '\n\nReply to: ' + v('email'));
});
