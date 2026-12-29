// 首页幻灯机。作品清单在 works.json：
//   少于三个作品：一块玻璃片原地翻转，每翻一圈换一张；只有一个作品时轮换它自己的几张图。
//   三个及以上：排成转盘，每个作品一块。
// 静止时不跑任何逐帧脚本，只有翻转和拖动时才用 requestAnimationFrame。
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)');
// 语言：先看上次选的（和作品共用 localStorage 的 fm-lang），再看浏览器。works.json 里带 En 后缀的是英文
const WORDS = { zh: { play: '自动播放', pause: '暂停播放', repo: 'GitHub 仓库', pick: '选择幻灯片', swap: 'Switch to English' }, en: { play: 'Play', pause: 'Pause', repo: 'GitHub repository', pick: 'Choose a slide', swap: '切换到中文' } };
let L = null; try { L = localStorage.getItem('fm-lang'); } catch {} if (!WORDS[L]) L = /^zh/i.test(navigator.language) ? 'zh' : 'en';
const loc = (o, k) => (L === 'en' && o[k + 'En']) || o[k];
const HOLD = 6500, TURN = 1500;
const rest = () => new Promise(done => { const f = () => raf ? setTimeout(f, 60) : done(); f(); });
const works = await (await fetch(document.querySelector('link[href^="works.json"]').href)).json();
const ringMode = works.length > 2;
const frames = works.length === 1 ? works[0].slides.map(s => ({ ...s, work: works[0] })) : works.map(w => ({ ...w.slides[0], name: w.title, nameEn: w.titleEn, work: w }));
const N = frames.length, mod = i => ((i % N) + N) % N, cover = (f, k) => `covers/${f.work.id}/${f.img}-${k}.webp`;
const el = (tag, cls, props) => Object.assign(document.createElement(tag), { className: cls ?? '' }, props);
const wideSize = Math.max(innerWidth, innerHeight * 16 / 9) * Math.min(devicePixelRatio, 2) > 1900 && innerWidth > 860 && !navigator.connection?.saveData ? 2560 : 1600;

/* 玻璃片 */
function slide(list) {
  const a = el('a', 'slide', { draggable: false });
  const face = back => {
    const f = el('div', 'face' + (back ? ' back' : '')), pane = el('div', 'pane'), sheen = el('div', 'sheen');
    const imgs = list.map(x => el('img', '', { src: cover(x, 'card'), alt: '', draggable: false, decoding: 'async' }));
    pane.append(...imgs, sheen); f.append(pane); const tag = back ? null : el('span', 'tag'); if (tag) f.append(tag); const dim = el('div', 'dim'); f.append(dim);
    return { f, imgs, sheen, tag, dim, now: -1 };
  };
  const front = face(false), back = face(true); a.append(front.f, back.f, ...'lrtb'.split('').map(s => el('i', 'rim ' + s)));
  const show = (s, i) => { if (s.now === i) return; s.imgs.forEach((m, k) => m.classList.toggle('on', k === i)); if (s.tag) s.tag.textContent = loc(list[i], 'name'); s.now = i; };
  return { a, front, back, show, turn(deg, dim) { for (const s of [front, back]) { s.sheen.style.transform = `translateX(${(((deg % 180) + 270) % 180 - 90) * .9}%)`; s.dim.style.opacity = dim; } } };
}
const cards = ringMode ? frames.map(f => { const s = slide([f]); s.show(s.front, 0); s.show(s.back, 0); s.a.href = f.work.href; s.a.setAttribute('aria-label', loc(f.work, 'enter')); s.a.style.setProperty('--tint', f.tint); return s; }) : [slide(frames)];
$('ring').append(...cards.map(c => c.a));
const LEAN = ringMode ? [3, -3] : [2, innerWidth > 860 ? -13 : -9]; $('tilt').style.transform = `rotateX(${LEAN[0]}deg) rotateY(${LEAN[1]}deg)`;

let pos = still.matches ? 0 : ringMode ? -.8 : -.45, goal = 0, now = -1, jump = null, raf = 0, timer = 0, paused = still.matches, held = false, hover = false;
function draw() {
  if (ringMode) {
    const step = 360 / N, w = cards[0].a.offsetWidth, R = Math.max(w * 1.25, w * .72 / Math.tan(Math.PI / N));
    cards.forEach((c, i) => { let d = mod(i - pos + N / 2) - N / 2; const deg = d * step, rad = deg * Math.PI / 180, z = Math.cos(rad) - 1; // 位置走圆周，朝向只转一半，两侧的画面才看得见
      c.a.style.transform = `translate3d(${Math.sin(rad) * R}px, 0, ${z * R}px) rotateY(${deg * .5}deg)`; c.turn(deg * .5, (-z * .42).toFixed(3)); c.a.tabIndex = i === mod(goal) ? 0 : -1; });
  } else {
    const c = cards[0], base = Math.floor(pos + 1e-6), f = pos - base; c.a.style.transform = `rotateY(${f * -360}deg)`; // 负号：往左拖，正面就往左转，跟手
    c.show(c.front, f >= .5 ? mod(base + 1) : jump?.at === base ? jump.img : mod(base)); c.show(c.back, mod(base + 1)); c.turn(f * -360, 0);
  }
}

/* 幕布 */
let shot = null;
const load = src => { const i = el('img', '', { src, alt: '' }); return i.decode().then(() => i, () => i); };
async function project(i) {
  const f = frames[i], box = el('div', 'shot'), old = shot; shot = box; box.dataset.i = i;
  const soft = await load(cover(f, 'soft')); if (shot !== box) return; soft.className = 'soft'; box.append(soft); $('screen').append(box); box.offsetWidth; box.classList.add('lit'); document.body.style.setProperty('--tint', f.tint);
  const [sharp] = await Promise.all([load(cover(f, wideSize)), rest()]); // 等翻完再对焦，不和翻转抢时间
  if (shot !== box) { return; } sharp.className = 'sharp'; box.append(sharp); box.offsetWidth; box.classList.add('focus');
  setTimeout(() => { if (shot === box) for (const b of [...$('screen').children]) if (b !== box) b.remove(); }, 1200);
}

/* 文字和目录 */
let told = null;
function tell(w) {
  if (told === w) return; const put = () => { for (const k of ['title', 'line', 'enter']) $(k).textContent = loc(w, k); $('enter').href = w.href; if (!ringMode) { cards[0].a.href = w.href; cards[0].a.setAttribute('aria-label', loc(w, 'enter')); } $('about').classList.remove('swap'); };
  if (told) { $('about').classList.add('swap'); setTimeout(put, 350); } else put(); told = w;
}
const picks = frames.map((f, i) => { const b = el('button', '', { type: 'button', textContent: loc(f, 'name') }); b.onclick = () => go(goal + near(i)); return b; });
$('picks').append(...picks);
const near = i => { let d = mod(i - goal); return ringMode && d > N / 2 ? d - N : d; };

function settle(i) { if (i === now) return; now = i; project(i); tell(frames[i].work); picks.forEach((b, k) => b.setAttribute('aria-current', k === i)); if (innerWidth <= 860) picks[i].parentNode.scrollTo({ left: picks[i].offsetLeft - 40, behavior: 'smooth' }); }

/* 转动 */
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
function go(to, ms = TURN) {
  // 原地翻转时，隔几张跳过去也只翻一圈
  jump = null; if (!ringMode && Math.abs(to - pos) > 1.01) { jump = { at: to - 1, img: now }; pos = to - 1; }
  goal = to; clearTimeout(timer); cancelAnimationFrame(raf); if (still.matches) { pos = to; draw(); settle(mod(to)); return; }
  const from = pos, t0 = performance.now(); let told = false;
  const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); pos = from + (to - from) * ease(k); draw(); if (!told && k > .42) { told = true; settle(mod(to)); } if (k < 1) raf = requestAnimationFrame(step); else { raf = 0; jump = null; pos = goal = to; draw(); wait(); } };
  raf = requestAnimationFrame(step);
}
function wait() { clearTimeout(timer); if (paused || held || hover || document.hidden || raf || N < 2) return; const next = frames[mod(goal + 1)]; new Image().src = cover(next, wideSize); timer = setTimeout(() => go(goal + 1), HOLD); }
const label = () => { $('play').textContent = WORDS[L][paused ? 'play' : 'pause']; };
$('play').onclick = () => { paused = !paused; label(); paused ? clearTimeout(timer) : go(goal + 1); }; label();
document.addEventListener('visibilitychange', wait);

/* 拖动、点击、键盘 */
const stage = $('stage'); let x0 = 0, p0 = 0, moved = 0, v = 0, xl = 0;
stage.addEventListener('pointerdown', e => { if (e.button) return; held = true; jump = null; moved = 0; v = 0; x0 = xl = e.clientX; cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); p0 = pos; });
addEventListener('pointermove', e => {
  if (!held) { if (e.pointerType === 'mouse' && !still.matches) $('tilt').style.transform = `rotateX(${LEAN[0] + (.5 - e.clientY / innerHeight) * 8}deg) rotateY(${LEAN[1] + (e.clientX / innerWidth - .5) * 16}deg)`; return; }
  const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); if (moved < 6) return; v = e.clientX - xl; xl = e.clientX; pos = p0 - dx / (cards[0].a.offsetWidth * (ringMode ? 1.1 : 1.8)); draw();
});
const drop = () => { if (!held) return; held = false; if (moved < 6 && pos === goal) return wait(); let to = Math.round(pos - Math.max(-.45, Math.min(.45, v * .04))); go(to, 700); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
cards.forEach((c, i) => {
  c.a.addEventListener('click', e => { if (moved >= 6) return e.preventDefault(); if (ringMode && i !== mod(goal)) { e.preventDefault(); go(goal + near(i)); } });
  c.a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; clearTimeout(timer); } }); c.a.addEventListener('pointerleave', () => { hover = false; wait(); });
});
addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && !e.altKey && !e.metaKey && !e.ctrlKey) go(Math.round(goal) + d); });
addEventListener('resize', draw);

/* 切换语言 */
function speak() {
  const w = WORDS[L]; document.documentElement.lang = L === 'en' ? 'en' : 'zh-CN'; label(); picks.forEach((b, i) => b.textContent = loc(frames[i], 'name'));
  cards.forEach((c, i) => { const f = ringMode ? frames[i] : frames[c.front.now]; if (f) c.front.tag.textContent = loc(f, 'name'); if (ringMode) c.a.setAttribute('aria-label', loc(f.work, 'enter')); });
  for (const [id, t] of [['repo', w.repo], ['lang', w.swap]]) { $(id).title = t; $(id).setAttribute('aria-label', t); } $('nav').setAttribute('aria-label', w.pick); if (told) { const t = told; told = null; tell(t); }
}
$('lang').onclick = () => { L = L === 'en' ? 'zh' : 'en'; try { localStorage.setItem('fm-lang', L); } catch {} speak(); };

draw(); speak(); settle(0); go(0, 1700);
