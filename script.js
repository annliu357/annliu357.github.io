// The handscroll: unrolling, falling leaves, cranes, tea and steam.
// Words and links are in index.html; you should not need to edit this file.
class Scroll {
  constructor() {
    this.state = { tea: [1, 0], at: null, stream: false, motion: true, sec: 0 };
    this.p = 0; this.goal = 0; this.open = 1; this.k = 1; this.view = 1200; this.max = 4400;
    this.t = 0; this.wob = 0; this.timers = []; this.steam = []; this.sail = 0;
    this.steamRef = [0, 1, 2, 3, 4, 5].map((i) => (e) => { this.steam[i] = e; });
    this.stops = [0, 1270, 2060, 3020, 3990, 4900];
    this.small = [0, 1310, 2156, 2596, 3116, 3530, 4066, 4454, 4962];
    const cols = ['#F4C430', '#E9AC1C', '#FFDB6B'];
    this.leaves = [];
    for (let i = 0; i < 40; i++) {
      const l = { size: 19 + (i * 7) % 15, color: cols[i % 3], ph: i * 1.7, extra: i >= 22, off: i >= 22 };
      this.seed(l, i % 2 === 0); const age = (i * 53) % 380; if (!l.extra) { l.y = Math.min(l.end - 4, l.y + age * l.vy); l.x += age * l.wind; }
      l.ref = (e) => { l.el = e; }; l.view = { ref: l.ref, size: l.size, color: l.color, o: l.off ? 0 : 1, x: l.x, y: l.y, r: l.r }; this.leaves.push(l);
    }
    const spots = [[176, 590, 1, 1, 90, 225], [742, 574, -1, 0, 690, 790], [1096, 596, -1, 1, 1010, 1180], [1838, 598, -1, 0, 1700, 1930], [5080, 594, 1, 0, 4990, 5130], [5232, 582, -1, 1, 5180, 5330]];
    this.birds = spots.map((q, i) => {
      const b = { x: q[0], y: q[1], hy: q[1], dir: q[2], a: q[3], lo: q[4], hi: q[5], s: 0.86 - (i % 3) * 0.06, z: 0, flap: 0, step: 0, mode: 'wait', n: 40 + i * 47 }, set = (n) => (e) => { b['_' + n] = e; };
      b.view = { x: b.x, y: b.y, s: b.s, sx: b.s * b.dir, br: b.a * 19, nr: b.a * 113, ref: set('el'), stand: set('stand'), air: set('air'), body: set('body'), neck: set('neck'), wing: set('wing'), l1: set('l1'), l2: set('l2') };
      return b;
    });
    this.loop = this.loop.bind(this);
  }
  seed(l, tree) {
    if (tree && this.p < 1000) { const y = 90 + Math.random() * 230; l.y = y; l.x = 895 + (Math.random() * 2 - 1) * (60 + (y - 90) * 0.55); }
    else { l.y = -40 - Math.random() * 160; l.x = this.p + Math.random() * this.view * 1.25; }
    l.vy = 0.7 + Math.random() * 0.6; l.wind = 0.1 - Math.random() * 1.5; l.px = 0; l.py = 0; l.r = Math.random() * 360; l.end = 548 + Math.random() * 46; l.rest = 0;
  }
  start() {
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.onMq = () => this.setState({ motion: !this.mq.matches });
    this.onSize = () => this.wake();
    this.onWheel = (e) => { e.preventDefault(); const u = e.deltaMode === 1 ? 30 : 1; this.aim(this.goal + (e.deltaY + e.deltaX) * u * 1.1 / this.k); };
    this.mq.addEventListener('change', this.onMq); window.addEventListener('resize', this.onSize);
    if (this.stage) this.stage.addEventListener('wheel', this.onWheel, { passive: false });
    if (this.mq.matches) this.setState({ motion: false }); else this.open = 0;
    this.place(); this.wake();
  }
  setState(change) {
    Object.assign(this.state, typeof change === 'function' ? change(this.state) : change);
    this.render(); this.place(); this.wake();
  }
  wake() { if (!this.raf) this.raf = requestAnimationFrame(this.loop); }
  aim(x) { this.goal = Math.max(0, Math.min(this.max, x)); if (!this.state.motion) this.p = this.goal; this.wake(); }
  place() {
    if (!this.stage || !this.world || !this.band) return;
    const w = this.stage.clientWidth, h = this.stage.clientHeight, m = w < 700 ? 0.55 : 1;
    this.stage.scrollLeft = 0; this.band.scrollLeft = 0;
    this.k = (h - 136) / 664;
    this.view = (w - 74 * m) / this.k; this.max = Math.max(1, 5600 - this.view);
    this.p = Math.max(0, Math.min(this.max, this.p));
    const f = this.p / this.max, wl = (20 + 34 * f) * m, wr = (54 - 34 * f) * m, o = 1 - Math.pow(1 - this.open, 3), side = (w / 2 - 30) * (1 - o);
    this.tx = wl - this.p * this.k;
    this.world.style.transform = 'translateX(' + this.tx + 'px) scale(' + this.k + ')';
    this.band.style.clipPath = 'inset(0px ' + side + 'px 0px ' + side + 'px)';
    if (this.rl) { this.rl.style.width = wl + 'px'; this.rl.style.left = side + 'px'; }
    if (this.rr) { this.rr.style.width = wr + 'px'; this.rr.style.right = side + 'px'; }
    const spin = (this.p * 0.6 + o * 300) % 26;
    if (this.gl) this.gl.setAttribute('transform', 'translate(' + (-spin) + ' 0)');
    if (this.gr) this.gr.setAttribute('transform', 'translate(' + (-spin) + ' 0)');
    if (this.mark) this.mark.style.left = f * 100 + '%';
    if (this.tree) this.tree.style.transform = 'rotate(' + (Math.sin(this.t / 90) * 0.25 + Math.sin(this.wob * 0.55) * this.wob * 0.035) + 'deg)';
    if (this.boat) this.boat.style.transform = 'translate(' + Math.sin(this.t / 420) * 70 + 'px,' + Math.sin(this.t / 38) * 2.5 + 'px) rotate(' + Math.sin(this.t / 52) * 1.4 + 'deg)';
    this.leaves.forEach((l) => {
      if (!l.el) return;
      const s = l.rest ? 0 : Math.sin(this.t / 32 + l.ph), flip = l.rest ? 1 : 0.35 + 0.65 * Math.abs(Math.cos(this.t / 46 + l.ph));
      l.el.style.transform = 'translate(' + (l.x + s * 22) + 'px,' + l.y + 'px) rotate(' + (l.r + s * 34) + 'deg) scaleX(' + flip + ')';
      l.el.style.opacity = l.off ? 0 : l.rest > 260 ? Math.max(0, 1 - (l.rest - 260) / 60) : 1;
    });
    this.birds.forEach((b) => {
      if (!b._el || !b._stand || !b._air || !b._body || !b._neck || !b._wing || !b._l1 || !b._l2) return;
      const air = b.mode === 'fly' || b.mode === 'land', sw = b.mode === 'walk' ? Math.sin(b.step / 9) : 0;
      b._el.style.transform = 'translate(' + b.x + 'px,' + (b.y - b.z) + 'px) scale(' + b.s * b.dir + ',' + b.s + ')';
      b._el.style.opacity = b.mode === 'gone' ? 0 : 1;
      b._stand.style.opacity = air ? 0 : 1; b._air.style.opacity = air ? 1 : 0;
      b._body.style.transform = 'rotate(' + b.a * 19 + 'deg)';
      b._neck.style.transform = 'rotate(' + (b.a * 113 + sw * 5 + Math.sin(this.t / 70 + b.hy) * 2.5 * (1 - b.a)) + 'deg)';
      b._l1.style.transform = 'rotate(' + sw * 15 + 'deg)'; b._l2.style.transform = 'rotate(' + -sw * 15 + 'deg)';
      b._wing.style.transform = 'scaleY(' + (Math.cos(b.flap / 9) * 0.95 + 0.12) + ')';
    });
    if (this.p < 700) this.steam.forEach((e, q) => {
      if (!e) return; const i = q > 2 ? 1 : 0, n = q % 3; let d = '';
      for (let j = 0; j <= 14; j++) {
        const wob = Math.sin(j * 0.55 - this.t / 17 + n * 2.1 + i * 1.3) * (1.5 + j * 0.75) + Math.sin(this.t / 60 + n + i) * j * 0.6;
        d += (j ? 'L' : 'M') + (34 + n * 16 + wob).toFixed(1) + ' ' + (126 - j * 8.6).toFixed(1);
      }
      e.setAttribute('d', d);
    });
  }
  loop(now) {
    const dt = this.last ? Math.min(3, (now - this.last) / 16.7) : 1; this.last = now;
    const on = this.state.motion;
    if (!this.drag) this.p += (this.goal - this.p) * (on ? 1 - Math.pow(0.88, dt) : 1);
    if (Math.abs(this.goal - this.p) < 0.3) this.p = this.goal;
    if (this.open < 1) this.open = on ? Math.min(1, this.open + dt / 95) : 1;
    if (on) {
      this.t += dt; this.wob = Math.max(0, this.wob - 0.5 * dt);
      this.leaves.forEach((l, i) => {
        if (l.off) return;
        l.px *= Math.pow(0.94, dt); l.py *= Math.pow(0.94, dt); l.x += l.px * dt;
        const lost = l.x < this.p - 200 || l.x > this.p + this.view * 1.4;
        if (l.rest) { l.rest += dt; l.r += l.px * 2 * dt; }
        else { l.x += l.wind * dt; l.y += (l.vy * (1 + 0.35 * Math.cos(this.t / 16 + l.ph)) + l.py) * dt; l.r += 0.35 * dt; if (l.y >= l.end) { l.y = l.end; l.rest = 1; } }
        if (lost || l.rest > 320) { if (l.extra) l.off = true; else this.seed(l, i % 2 === 0); }
      });
      this.birds.forEach((b) => this.peck(b, dt));
    }
    this.place();
    const c = this.p + this.view * 0.45, sec = c < 1270 ? 0 : c < 2060 ? 1 : c < 4860 && this.p < this.max - 60 ? 2 : 3;
    this.raf = 0;
    if (sec !== this.state.sec) this.setState({ sec });
    if (on || this.p !== this.goal || this.open < 1) this.wake(); else this.last = 0;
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
  at(e) {
    const b = this.stage.getBoundingClientRect(), f = b.width / this.stage.clientWidth || 1;
    return { sx: (e.clientX - b.left) / f, x: ((e.clientX - b.left) / f - this.tx) / this.k, y: ((e.clientY - b.top) / f - 72) / this.k - 26 };
  }
  down(e) {
    if (!this.stage || (e.button && e.button !== 0)) return;
    const q = this.at(e); this.moved = false;
    if (q.y < -26 || q.y > 638) return;
    this.drag = { sx: q.sx, p: this.p, v: 0, last: q.sx }; this.goal = this.p; this.breeze(q);
  }
  move(e) {
    if (!this.stage) return;
    const q = this.at(e), d = this.drag;
    if (d) {
      if (!this.moved && Math.abs(q.sx - d.sx) > 6) { this.moved = true; this.stage.style.cursor = 'grabbing'; try { this.stage.setPointerCapture(e.pointerId); } catch (x) { d.v = 0; } }
      if (this.moved) { d.v = d.v * 0.6 + (q.sx - d.last) * 0.4; d.last = q.sx; this.p = this.goal = Math.max(0, Math.min(this.max, d.p - (q.sx - d.sx) / this.k)); this.wake(); }
    } else this.breeze(q);
  }
  up() {
    const d = this.drag; if (!d) return;
    this.drag = null; this.stage.style.cursor = 'grab';
    if (this.moved) { this.aim(this.p - d.v * 14 / this.k); setTimeout(() => { this.moved = false; }, 60); }
  }
  breeze(q) {
    if (!this.state.motion) return;
    const mx = this.mx === undefined ? 0 : Math.max(-40, Math.min(40, q.x - this.mx)); this.mx = q.x;
    this.birds.forEach((b) => { if (Math.hypot(b.x - q.x, (b.y - 62 - q.y) * 0.8) < 62) this.scare(b, b.x >= q.x ? 1 : -1, 0); });
    this.leaves.forEach((l) => {
      const ax = l.x + 12 - q.x, ay = l.y + 12 - q.y, r = Math.hypot(ax, ay);
      if (r < 85 && r > 0) { const g = (1 - r / 85) * 2.2; l.px = Math.max(-7, Math.min(7, l.px + (ax / r) * g + mx * 0.05)); l.py = Math.max(-4, l.py + (ay / r) * g * 0.6); }
    });
  }
  shake() {
    if (this.moved) return;
    if (!this.state.motion) this.setState({ motion: true });
    this.wob = 34;
    this.birds.forEach((b, i) => { if (i < 3) this.scare(b, i > 1 ? 1 : -1, i * 9); });
    this.leaves.forEach((l) => { if (l.extra && l.off) { this.seed(l, true); l.off = false; l.vy += 0.5; l.wind = Math.random() * 2.4 - 1.2; } });
  }
  pour() {
    if (this.state.at !== null) return;
    let tea = this.state.tea.slice(), i = tea[0] ? 1 : 0;
    if (tea[0] && tea[1]) { tea = [0, 0]; i = 0; }
    this.setState({ tea, at: i });
    const fill = () => this.setState((s) => ({ stream: true, tea: s.tea.map((v, k) => (k === i ? 1 : v)) }));
    this.timers = [setTimeout(fill, 640), setTimeout(() => this.setState({ stream: false, at: null }), 1900)];
  }
  jump(d) {
    const s = this.stage.clientWidth < 700 ? this.small : this.stops, here = this.goal; let t = here;
    if (d > 0) t = s.find((x) => x > here + 40); else t = s.slice().reverse().find((x) => x < here - 40);
    this.aim(t === undefined ? (d > 0 ? this.max : 0) : t);
  }

  // Shows the current state: which cups are full, where the pot is, which menu item is lit.
  render() {
    const { tea, at, stream, motion, sec } = this.state, cup = [692, 784][at || 0];
    document.querySelectorAll('[data-tea]').forEach((e) => { e.style.opacity = tea[+e.dataset.tea]; });
    this.pot.style.transform = at === null ? 'translate(0px, 0px) rotate(0deg)' : 'translate(' + (cup - 634) + 'px, -70px) rotate(38deg)';
    this.stream.hidden = !stream; this.stream.style.left = cup - 3 + 'px';
    this.toggleButton.textContent = motion ? 'Pause' : 'Play';
    this.nav.forEach((n, i) => { n.style.color = sec === i ? '#F4C430' : '#F6EBCB'; n.setAttribute('aria-current', sec === i); });
  }
  connect() {
    const ref = (n) => document.querySelector('[data-ref="' + n + '"]');
    this.stage = ref('Stage'); this.band = ref('Band'); this.world = ref('World'); this.tree = ref('Tree'); this.boat = ref('Boat');
    this.rl = ref('RL'); this.rr = ref('RR'); this.gl = ref('GL'); this.gr = ref('GR'); this.mark = ref('Mark');
    this.pot = ref('pot'); this.stream = ref('stream'); this.toggleButton = ref('toggle');
    this.steam = ['a0', 'a1', 'a2', 'b0', 'b1', 'b2'].map((n) => document.querySelector('[data-steam="' + n + '"]'));
    const copy = (id, home) => { const e = document.getElementById(id).content.firstElementChild.cloneNode(true); home.append(e); return e; };
    this.birds.forEach((b) => { const e = copy('crane', ref('cranes')); b.view.ref(e); e.querySelectorAll('[data-part]').forEach((p) => b.view[p.dataset.part](p)); });
    this.leaves.forEach((l) => { l.el = copy('leaf', ref('leaves')); l.el.setAttribute('width', l.size); l.el.setAttribute('height', l.size); l.el.style.color = l.color; });
    const small = () => this.stage.clientWidth < 700;
    this.nav = [...document.querySelectorAll('.nav')];
    [[0, 0], [1270, 1310], [2060, 2156], [4900, 4962]].forEach((x, i) => this.nav[i].addEventListener('click', () => this.aim(x[small() ? 1 : 0])));
    const click = { shake: () => this.shake(), pour: () => { if (!this.moved) this.pour(); }, back: () => this.jump(-1), next: () => this.jump(1), toggle: () => this.setState((s) => ({ motion: !s.motion })) };
    document.querySelectorAll('[data-click]').forEach((e) => e.addEventListener('click', click[e.dataset.click]));
    const on = (n, f) => this.stage.addEventListener(n, f);
    on('pointerdown', (e) => this.down(e)); on('pointermove', (e) => this.move(e)); on('pointerup', () => this.up()); on('pointercancel', () => this.up());
    on('dragstart', (e) => e.preventDefault());
    on('click', (e) => { const a = e.target.closest('a'); if (a && (this.moved || a.getAttribute('href') === '#')) e.preventDefault(); });
    on('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); this.aim(this.goal + (e.key === 'ArrowRight' ? 220 : -220)); } });
    // tabbing to something further along unrolls the painting to it
    on('focusin', (e) => {
      if (!this.world.contains(e.target) || !e.target.matches(':focus-visible')) return;
      const r = e.target.getBoundingClientRect(), x = (r.left - this.stage.getBoundingClientRect().left - this.tx) / this.k;
      if (x < this.p + 20 || x + r.width / this.k > this.p + this.view - 20) this.aim(x - 120);
    });
    this.render(); this.start();
  }
}

new Scroll().connect();
