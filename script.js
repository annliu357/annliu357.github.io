// The painting: falling leaves, cranes, tea, steam, wishing ribbons and the wind chime.
// Words and links are in index.html; you should not need to edit this file.
class Scroll {
  constructor() {
    const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
    this.still = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.t = 0; this.wob = 0; this.tea = [1, 0]; this.pouring = false; this.state = {};
    this.paper = $('.paper'); this.hero = $('.hero'); this.contact = $('.contact'); this.river = $('.river');
    this.tree = $('.tree'); this.teaSet = $('.tea'); this.pot = $('[data-ref=pot]'); this.stream = $('[data-ref=stream]'); this.boat = $('[data-ref=Boat]');
    this.steam = all('[data-steam]'); this.links = all('header nav a');
    this.scenes = all('.scene').map((el) => ({ el, w: +el.dataset.width, h: +el.dataset.height, k: 1, x: 0, y: 0 }));
    this.hung = $('.hung'); this.chime = $('.chime'); this.tail = $('[data-ref=tail]'); this.ring = { a: 0, v: 0, b: 0, w: 0 };
    this.makeCranes(); this.makeLeaves(); this.makeWishes();
    this.chime.addEventListener('click', () => this.chimes());
    $('.shake').addEventListener('click', () => this.shake()); this.pot.addEventListener('click', () => this.pour());
    window.addEventListener('resize', () => { this.layout(); this.draw(); });
    window.addEventListener('scroll', () => { this.menu(); if (this.still.matches) this.draw(); }, { passive: true });
    window.addEventListener('load', () => this.layout());
    ['pointermove', 'pointerdown'].forEach((n) => window.addEventListener(n, (e) => this.breeze(e)));
    this.still.addEventListener('change', () => { this.loop = 0; this.run(); });
    this.layout(); this.leaves.forEach((l) => this.seed(l, true)); this.draw(); this.run();
  }
  copy(id, home) { const e = document.getElementById(id).content.firstElementChild.cloneNode(true); home.append(e); return e; }
  makeCranes() {
    // scene, x, y, facing, starts pecking, walks between
    const spots = [[0, 176, 592, 1, 1, 90, 225], [0, 742, 576, -1, 0, 690, 790], [0, 1096, 598, -1, 1, 1010, 1180], [1, 700, 566, -1, 0, 600, 780], [2, 760, 600, 1, 0, 690, 830], [2, 930, 588, -1, 1, 880, 1010]];
    this.birds = spots.map((q, i) => {
      const b = { sc: this.scenes[q[0]], x: q[1], y: q[2], dir: q[3], a: q[4], lo: q[5], hi: q[6], s: 0.86 - (i % 3) * 0.06, z: 0, flap: 0, step: 0, mode: 'wait', n: 40 + i * 47 };
      b.el = this.copy('crane', b.sc.el); b.part = {};
      b.el.querySelectorAll('[data-part]').forEach((p) => { b.part[p.dataset.part] = p; });
      return b;
    });
  }
  makeLeaves() {
    const colours = ['#F4C430', '#E9AC1C', '#FFDB6B'], home = document.querySelector('.leaves');
    this.leaves = Array.from({ length: 46 }, (_, i) => {
      const size = 19 + (i * 7) % 15, l = { ph: i * 1.7, extra: i >= 24, off: i >= 24, tree: i % 2 === 0, el: this.copy('leaf', home) };
      l.el.setAttribute('width', size); l.el.setAttribute('height', size); l.el.style.color = colours[i % 3]; return l;
    });
  }
  // red ribbons tied to the branches: x, y, length
  makeWishes() {
    const home = document.querySelector('.wishes'), ns = 'http://www.w3.org/2000/svg';
    const add = (tag, o) => { const e = document.createElementNS(ns, tag); Object.entries(o).forEach(([k, v]) => e.setAttribute(k, v)); home.append(e); return e; };
    this.wishes = [[118, 338, 74], [176, 345, 92], [232, 352, 70], [462, 322, 84], [528, 306, 66]].map(([x, y, len], i) => {
      const tails = [1, 0].map((n) => add('path', { fill: n ? '#A3241A' : '#CC3524', stroke: '#5E150A', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }));
      add('path', { d: `M${x - 6} ${y + 5}C${x - 8} ${y - 4} ${x - 6} ${y - 15} ${x} ${y - 15}S${x + 8} ${y - 4} ${x + 6} ${y + 5}Z`, fill: '#CC3524', stroke: '#5E150A', 'stroke-width': 1.3, 'stroke-linejoin': 'round' });
      add('path', { d: `M${x - 6.5} ${y + 1}h13v6h-13Z`, fill: '#E0B24A', stroke: '#5E150A', 'stroke-width': 1.2, 'stroke-linejoin': 'round' });
      return { x, y, len, tails, ph: i * 1.9, a: 0, v: 0 };
    });
  }
  // sizes each painting to the window
  layout() {
    const w = this.paper.clientWidth, H = window.innerHeight, small = w < 760;
    this.small = small;
    const [a, r, c] = this.scenes;
    a.k = small ? Math.max(0.62, w / 620) : Math.max(w / 1600, Math.min(w / 1230, (H - 90) / 610));
    a.x = small ? w / 2 - 812 * a.k : 0;
    const tall = small ? 700 * a.k + 235 : Math.max(700 * a.k, H - 56);
    this.hero.style.height = tall + 'px'; a.y = tall - 700 * a.k;
    this.teaSet.style.transform = small ? 'translate(172px, 46px) scale(0.8)' : 'translate(-53px, 22px) scale(0.8)';
    r.k = this.river.clientWidth / 960; r.y = -225 * r.k;
    c.k = small ? Math.max(0.6, w / 640) : Math.max(w / 1640, 0.72); c.x = small ? w / 2 - 890 * c.k : (w - 1640 * c.k) / 2;
    c.y = small ? 230 : -25 * c.k; this.contact.style.height = 660 * c.k + c.y + 'px';
    this.scenes.forEach((s) => { s.el.style.transform = 'translate(' + s.x + 'px,' + s.y + 'px) scale(' + s.k + ')'; });
    this.menu();
  }
  // lights up the section you are in
  menu() {
    const shine = Math.round(-window.scrollY * 0.9 + (this.mx || 0) * 0.35);
    if (shine !== this.shine) { this.shine = shine; document.documentElement.style.setProperty('--sheen', shine + 'px'); }
    const H = window.innerHeight, max = Math.max(1, document.documentElement.scrollHeight - H); let on = -1;
    this.links.forEach((a, i) => { if (document.querySelector(a.hash).getBoundingClientRect().top < H * 0.45) on = i; });
    if (window.scrollY / max > 0.985) on = this.links.length - 1;
    this.links.forEach((a, i) => a.classList.toggle('on', i === on));
  }
  view() { const y = window.scrollY - 56; return { top: y, bottom: y + window.innerHeight }; }
  seed(l, first) {
    const v = this.view(), a = this.scenes[0], w = this.paper.clientWidth;
    if (l.tree && v.top < a.y + 400 * a.k) {
      const y = 90 + Math.random() * 230; l.y = a.y + y * a.k; l.x = a.x + (905 + (Math.random() * 2 - 1) * (90 + (y - 90) * 0.85)) * a.k;
    } else { l.y = v.top - 40 - Math.random() * 200; l.x = Math.random() * w * 1.15; }
    l.vy = 0.75 + Math.random() * 0.6; l.wind = 0.15 - Math.random() * 1.3; l.px = 0; l.py = 0; l.r = Math.random() * 360; l.rest = 0;
    l.ground = a.y + (555 + Math.random() * 60) * a.k;
    if (first && !l.off) { const n = Math.random() * 300; l.y = Math.min(l.ground - 4, l.y + n * l.vy); l.x += n * l.wind; }
  }
  draw() {
    this.menu();
    this.tree.style.transform = 'rotate(' + (Math.sin(this.t / 90) * 0.25 + Math.sin(this.wob * 0.55) * this.wob * 0.035) + 'deg)';
    this.hung.style.transform = this.tree.style.transform;
    if (window.scrollY < window.innerHeight) {
      this.wishes.forEach((q) => q.tails.forEach((e, n) => {
        const L = q.len * (n ? 1 : 0.84), W = 5, left = [], right = [], lean = q.a + (n ? 5 : -5);
        for (let i = 0; i <= 8; i++) {
          const u = i / 8, x = q.x + u * lean + Math.sin(this.t / 34 + q.ph + n * 0.9 - u * 3.4) * u * 7, y = q.y + u * L - Math.abs(lean) * u * 0.18, w = W * (0.82 + 0.18 * Math.cos(this.t / 40 + u * 4 + n));
          left.push((x - w).toFixed(1) + ' ' + y.toFixed(1)); right.unshift((x + w).toFixed(1) + ' ' + y.toFixed(1));
          if (i === 8) left.push(x.toFixed(1) + ' ' + (y - 7).toFixed(1));
        }
        e.setAttribute('d', 'M' + left.join('L') + 'L' + right.join('L') + 'Z');
      }));
      this.chime.style.transform = 'rotate(' + (this.ring.a + Math.sin(this.t / 58) * 1.6) + 'deg)';
      this.tail.style.transform = 'rotate(' + (this.ring.b + Math.sin(this.t / 41 + 1) * 4) + 'deg)';
    }
    this.boat.style.transform = 'translate(' + (300 + Math.sin(this.t / 420) * 90) + 'px,' + (508 + Math.sin(this.t / 38) * 2.5) + 'px) rotate(' + Math.sin(this.t / 52) * 1.4 + 'deg)';
    this.leaves.forEach((l) => {
      const s = l.rest ? 0 : Math.sin(this.t / 32 + l.ph), flip = l.rest ? 1 : 0.35 + 0.65 * Math.abs(Math.cos(this.t / 46 + l.ph));
      l.el.style.transform = 'translate(' + (l.x + s * 22) + 'px,' + l.y + 'px) rotate(' + (l.r + s * 34) + 'deg) scaleX(' + flip + ')';
      l.el.style.opacity = l.off ? 0 : l.rest > 260 ? Math.max(0, 1 - (l.rest - 260) / 60) : 1;
    });
    this.birds.forEach((b) => {
      const air = b.mode === 'fly' || b.mode === 'land', sw = b.mode === 'walk' ? Math.sin(b.step / 9) : 0, p = b.part, lift = this.small && b.sc === this.scenes[0] ? 34 : 0;
      b.lift = lift;
      b.el.style.transform = 'translate(' + b.x + 'px,' + (b.y + lift - b.z) + 'px) scale(' + b.s * b.dir + ',' + b.s + ')';
      b.el.style.opacity = b.mode === 'gone' ? 0 : 1;
      p.stand.style.opacity = air ? 0 : 1; p.air.style.opacity = air ? 1 : 0;
      p.body.style.transform = 'rotate(' + b.a * 19 + 'deg)';
      p.neck.style.transform = 'rotate(' + (b.a * 113 + sw * 5 + Math.sin(this.t / 70 + b.y) * 2.5 * (1 - b.a)) + 'deg)';
      p.l1.style.transform = 'rotate(' + sw * 15 + 'deg)'; p.l2.style.transform = 'rotate(' + -sw * 15 + 'deg)';
      p.wing.style.transform = 'scaleY(' + (Math.cos(b.flap / 9) * 0.95 + 0.12) + ')';
    });
    if (window.scrollY < window.innerHeight) this.steam.forEach((e, q) => {
      const i = q > 2 ? 1 : 0, n = q % 3; let d = '';
      for (let j = 0; j <= 14; j++) {
        const wob = Math.sin(j * 0.55 - this.t / 17 + n * 2.1 + i * 1.3) * (1.5 + j * 0.75) + Math.sin(this.t / 60 + n + i) * j * 0.6;
        d += (j ? 'L' : 'M') + (34 + n * 16 + wob).toFixed(1) + ' ' + (126 - j * 8.6).toFixed(1);
      }
      e.setAttribute('d', d);
    });
  }
  run() {
    let last = 0; const id = this.loop = (this.loop || 0) + 1;
    const tick = (now) => {
      if (id !== this.loop) return;
      const dt = last ? Math.min(3, (now - last) / 16.7) : 1; last = now;
      if (this.still.matches) { this.draw(); return; }
      this.t += dt; this.wob = Math.max(0, this.wob - 0.5 * dt);
      const v = this.view();
      this.leaves.forEach((l) => {
        if (l.off) return;
        l.px *= Math.pow(0.94, dt); l.py *= Math.pow(0.94, dt); l.x += l.px * dt;
        if (l.rest) { l.rest += dt; l.r += l.px * 2 * dt; }
        else {
          const before = l.y;
          l.x += l.wind * dt; l.y += (l.vy * (1 + 0.35 * Math.cos(this.t / 16 + l.ph)) + l.py) * dt; l.r += 0.35 * dt;
          if (before < l.ground && l.y >= l.ground) { l.y = l.ground; l.rest = 1; }
        }
        if (l.rest > 320 || l.y > v.bottom + 60 || l.y < v.top - 700 || l.x < -60) { if (l.extra) l.off = true; else this.seed(l); }
      });
      this.birds.forEach((b) => this.peck(b, dt));
      this.wishes.forEach((q) => { q.v = (q.v - q.a * 0.006 * dt) * Math.pow(0.965, dt); q.a += q.v * dt; });
      const g = this.ring;
      g.v = (g.v - g.a * 0.012 * dt) * Math.pow(0.975, dt); g.a += g.v * dt;
      g.w = (g.w - (g.b + g.a) * 0.02 * dt) * Math.pow(0.97, dt); g.b += g.w * dt;
      this.draw(); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  peck(b, dt) {
    b.n -= dt; b.flap += dt;
    if (b.mode === 'wait') {
      if (b.n > 0) { if (b.a > 0 && b.n < 40) b.a = Math.max(0, b.a - 0.03 * dt); return; }
      if (Math.random() < 0.6) { b.mode = 'peck'; b.p = 0; b.end = 110 + Math.random() * 120; b.from = b.a; }
      else { b.mode = 'walk'; b.a = 0; b.p = 0; b.end = 50 + Math.random() * 90; if (Math.random() < 0.4) b.dir = -b.dir; }
    } else if (b.mode === 'peck') {
      b.p += dt; const ease = (v) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
      const down = Math.max(b.from * (1 - ease(b.p / 34)), ease(b.p / 34)) * (1 - ease((b.p - b.end + 40) / 40));
      b.a = down * (0.93 + 0.07 * Math.cos(b.p * 0.42));
      if (b.p >= b.end) { b.a = 0; b.mode = 'wait'; b.n = 50 + Math.random() * 150; }
    } else if (b.mode === 'walk') {
      b.a = 0; b.p += dt; b.step += dt; b.x += b.dir * 0.55 * dt;
      if (b.x > b.hi) b.dir = -1; if (b.x < b.lo) b.dir = 1;
      if (b.p >= b.end) { b.mode = 'wait'; b.n = 30 + Math.random() * 100; }
    } else if (b.mode === 'fly') {
      if (b.n > 0) return;
      b.v = Math.min(4.2, b.v + 0.05 * dt); b.z += b.v * dt; b.x += b.dir * 4 * dt;
      if (b.z > b.y + 160) { b.mode = 'gone'; b.n = 200 + Math.random() * 260; }
    } else if (b.mode === 'gone') {
      if (b.n > 0) return;
      b.tx = b.lo + Math.random() * (b.hi - b.lo); b.dir = Math.random() < 0.5 ? 1 : -1; b.p = 0; b.mode = 'land';
    } else if (b.mode === 'land') {
      b.p = Math.min(1, b.p + dt / 160); const u = Math.pow(1 - b.p, 2);
      b.x = b.tx - b.dir * 560 * u; b.z = (b.y + 120) * u;
      if (b.p >= 1) { b.z = 0; b.mode = 'wait'; b.n = 70; }
    }
  }
  scare(b, dir, delay) {
    if (b.mode === 'fly' || b.mode === 'gone' || b.mode === 'land') return;
    b.mode = 'fly'; b.dir = dir; b.v = 1.1; b.n = delay; b.a = 0; b.flap = 0;
  }
  // leaves blow away from the pointer, and cranes fly off if it gets too close
  breeze(e) {
    if (this.still.matches) return;
    const box = this.paper.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    const mx = this.mx === undefined ? 0 : Math.max(-40, Math.min(40, x - this.mx)); this.mx = x;
    this.birds.forEach((b) => {
      const s = b.sc.el.getBoundingClientRect(), bx = (e.clientX - s.left) / b.sc.k, by = (e.clientY - s.top) / b.sc.k;
      if (Math.hypot(b.x - bx, (b.y + (b.lift || 0) - 62 - by) * 0.8) < 62) this.scare(b, b.x >= bx ? 1 : -1, 0);
    });
    const h = this.scenes[0], hx = (x - h.x) / h.k - 577, hy = (y - h.y) / h.k - 34, push = Math.max(-1, Math.min(1, mx / 14));
    this.wishes.forEach((q) => { if (Math.abs(hx - q.x) < 34 && hy > q.y - 10 && hy < q.y + q.len + 14) q.v = Math.max(-3, Math.min(3, q.v + push * 1.3)); });
    if (Math.abs(hx - 398) < 44 && hy > 340 && hy < 500) { this.ring.v = Math.max(-1.5, Math.min(1.5, this.ring.v - push * 0.4)); this.ring.w = Math.max(-2.5, Math.min(2.5, this.ring.w - push * 0.7)); }
    this.leaves.forEach((l) => {
      const ax = l.x + 12 - x, ay = l.y + 12 - y, r = Math.hypot(ax, ay);
      if (r < 85 && r > 0) { const g = (1 - r / 85) * 2.2; l.px = Math.max(-7, Math.min(7, l.px + (ax / r) * g + mx * 0.05)); l.py = Math.max(-4, l.py + (ay / r) * g * 0.6); }
    });
  }
  shake() {
    if (this.still.matches) return;
    this.wob = 34; this.ring.v += 1.2; this.ring.w -= 2; this.wishes.forEach((q, i) => { q.v += i % 2 ? 2 : -2; });
    this.birds.forEach((b, i) => { if (i < 3) this.scare(b, i > 1 ? 1 : -1, i * 9); });
    this.leaves.forEach((l) => { if (l.extra && l.off) { const t = l.tree; l.tree = true; this.seed(l); l.tree = t; l.off = false; l.vy += 0.5; l.wind = Math.random() * 2.4 - 1.2; } });
  }
  // a soft glass ting, only when someone taps the chime
  chimes() {
    this.ring.v += 1.3; this.ring.w -= 2.6;
    const Sound = window.AudioContext || window.webkitAudioContext; if (!Sound) return;
    const c = this.sound = this.sound || new Sound(); c.resume();
    [0, 0.34, 0.8].forEach((at, n) => [[1, 0.09], [2.76, 0.035], [5.4, 0.012]].forEach(([m, loud]) => {
      const o = c.createOscillator(), v = c.createGain(), s = c.currentTime + 0.02 + at;
      o.frequency.value = 2093 * m * (n === 1 ? 1.004 : 1);
      v.gain.setValueAtTime(0.0001, s); v.gain.exponentialRampToValueAtTime(loud / (n + 1), s + 0.004); v.gain.exponentialRampToValueAtTime(0.0001, s + 1.9 / Math.sqrt(m));
      o.connect(v).connect(c.destination); o.start(s); o.stop(s + 2);
    }));
  }
  pour() {
    if (this.pouring) return;
    let i = this.tea[0] ? 1 : 0;
    if (this.tea[0] && this.tea[1]) { this.tea = [0, 0]; i = 0; }
    const x = [692, 784][i], show = () => document.querySelectorAll('[data-tea]').forEach((e) => { e.style.opacity = this.tea[+e.dataset.tea]; });
    this.pouring = true; show();
    this.pot.style.transform = 'translate(' + (x - 634) + 'px, -70px) rotate(38deg)';
    setTimeout(() => { this.tea[i] = 1; show(); this.stream.style.left = x - 3 + 'px'; this.stream.hidden = false; }, 640);
    setTimeout(() => { this.stream.hidden = true; this.pot.style.transform = 'none'; this.pouring = false; }, 1900);
  }
}

new Scroll();
