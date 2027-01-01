// ページの中の射撃場。敵の絵(range-*.webp)は、ゲームの敵の体と動きを正面から撮った物。数字はゲームの MC-4 と敵の表に合わせてある
{
const $ = s => document.querySelector(s), box = $("#range"), cv = $("#range canvas"), c = cv.getContext("2d"), { play, touch, calm } = ROT;
const SEC = 30, MAG = 30, GAP = 75, LOAD = 2650, DMG = 28, HEAD = 2.3, EYE = 1.6, TALL = 2.39, SOLE = .088, MOST = 7;
const KIND = {      // hp 体力・v 速さ(m/秒)・top 頭の中心の高さ・r 頭の半径・w 胴のはば(m)・anim 1 歩の長さ(秒)
  shambler: { hp: 100, v: 1.5, top: 1.58, r: .17, w: .3, walk: 1.5 }, runner: { hp: 65, v: 3.9, top: 1.45, r: .17, w: .32, walk: .62 }, brute: { hp: 420, v: 1.5, top: 1.66, r: .18, w: .46, walk: 1.3 } };
let meta, sheet = {}, gun, W, H, D, on = false, raf = 0, last, S;
const A = { x: 0, y: 0, down: false };

const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const ready = () => meta ? Promise.resolve() : Promise.all([fetch("hp/range.json").then(r => r.json()), ...Object.keys(KIND).map(k => pic(`hp/range-${k}.webp`).then(i => sheet[k] = i)), pic("hp/range-hand.webp").then(i => gun = i).catch(() => {}), ...["shot1", "shot2", "shot3", "head", "hit", "magout", "magin", "dry"].map(n => ROT.load(n).catch(() => {}))]).then(r => { meta = r[0]; });
const size = () => { D = Math.min(devicePixelRatio, 2); W = box.clientWidth; H = box.clientHeight; cv.width = W * D; cv.height = H * D; };
const hz = () => H * .47, F = () => Math.max(H, W * .62);

function spawn() {
  const t = S.t, pick = Math.random(), k = t > 9 && !S.foes.some(f => f.k === "brute") && S.brutes < 2 && pick < .12 ? "brute" : pick < .25 + t * .012 ? "runner" : "shambler";
  if (k === "brute") S.brutes++;
  const z = 15 + Math.random() * 6, half = W / 2 / F() * z * .8;
  S.foes.push({ k, z, x: (Math.random() * 2 - 1) * half, hp: KIND[k].hp, act: "walk", a: Math.random(), v: KIND[k].v * (.85 + Math.random() * .3), born: t, flash: 0 });
}
const bite = () => { S.hp -= 20; S.hurt = 1; if (navigator.vibrate && touch) navigator.vibrate(60); if (S.hp <= 0) finish(false); };
function step(dt) {
  S.t += dt; S.next -= dt; const live = S.foes.filter(f => f.act !== "death").length;
  if (S.next <= 0 && live < MOST) { spawn(); S.next = Math.max(.42, 1.5 - S.t * .036); }
  for (const f of S.foes) {
    const K = KIND[f.k]; f.flash = Math.max(0, f.flash - dt * 7);
    if (f.act === "walk") {
      f.a += dt / K.walk; f.z -= f.v * dt; f.x += (Math.sign(f.x) * .5 - f.x) * dt * .1 + (f.k === "runner" ? Math.sin(S.t * 3.2 + f.born * 9) * dt * 1.5 : 0);
      if (f.z < 2) { f.z = 2; f.act = "attack"; f.a = 0; f.bit = false; }
    } else if (f.act === "attack") { f.a += dt / .95; if (!f.bit && f.a > .55) { f.bit = true; bite(); if (!on) return; } if (f.a >= 1) { f.a = 0; f.bit = false; } }
    else if (f.act === "stagger") { f.a += dt / .34; if (f.a >= 1) { f.act = "walk"; f.a = 0; } }
    else { f.a += dt / 1.1; }
  }
  S.foes = S.foes.filter(f => f.act !== "death" || f.a < 3.4);
  for (const b of S.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += H * 2.4 * dt; b.t -= dt; } S.bits = S.bits.filter(b => b.t > 0);
  S.shake = Math.max(0, S.shake - dt * 9); S.kick = Math.max(0, S.kick - dt * 11); S.fire = Math.max(0, S.fire - dt * 1000); S.mark = Math.max(0, S.mark - dt * 5); S.hurt = Math.max(0, S.hurt - dt * 1.4); S.wild = Math.max(0, S.wild - dt * 26);
  if (S.load > 0 && (S.load -= dt * 1000) <= 0) { S.mag = MAG; S.load = 0; play("magin", .5); }
  S.cool -= dt * 1000; if (A.down && S.cool <= 0) shoot();
  if (S.t >= SEC) finish(true);
}
function reload() { if (!S.load && S.mag < MAG) { S.load = LOAD; play("magout", .5); } }
function shoot() {
  if (S.load) return; if (!S.mag) { play("dry", .5); reload(); return; }
  S.cool = GAP; S.mag--; S.shots++; S.fire = 46; S.kick = 1; S.shake = Math.min(1, S.shake + .5); play("shot" + (1 + S.shots % 3), .36, .97 + Math.random() * .06);
  const q = Math.random() * 7, w = Math.random() * S.wild, x = A.x + Math.cos(q) * w, y = A.y + Math.sin(q) * w - S.wild * .35; S.wild = Math.min(H * .045, S.wild + H * .006);
  let hit = null, head = false; const f0 = F();
  for (const f of [...S.foes].sort((a, b) => a.z - b.z)) {
    if (f.act === "death") continue; const K = KIND[f.k], s = f0 / f.z, fx = W / 2 + f.x * s, gy = hz() + EYE * s, low = f.act === "stagger" ? .16 : 0;
    const aid = touch ? 1.6 : 1.12; if (Math.hypot(x - fx, y - (gy - (K.top - low) * s)) < K.r * s * aid) { hit = f; head = true; break; }
    if (Math.abs(x - fx) < K.w * s * aid && y < gy && y > gy - (K.top - low) * s) { hit = f; break; }
  }
  if (!hit) { if (!S.mag) reload(); return; }
  hit.hp -= DMG * (head ? HEAD : 1); hit.flash = 1; S.mark = 1; S.hits++; const dead = hit.hp <= 0; S.how = dead ? "kill" : head ? "head" : "hit"; play(head ? "head" : "hit", head ? .6 : .4);
  const many = calm ? 4 : head ? 13 : 7, big = f0 / hit.z * .03; for (let i = 0; i < many; i++) S.bits.push({ x, y, vx: (Math.random() - .5) * H * .7, vy: -Math.random() * H * .6, t: .25 + Math.random() * .4, r: big * (.4 + Math.random()) });
  if (dead) { hit.act = "death"; hit.a = 0; S.kills++; if (head) S.heads++; } else if (hit.k !== "brute" ? hit.act !== "attack" || head : head && Math.random() < .3) { hit.act = "stagger"; hit.a = 0; hit.z += .12; }
  if (!S.mag) reload();
}

function frame(k, act, a) { const [from, n] = meta[k][act], i = from + (act === "walk" ? Math.floor((a % 1) * n) : Math.min(n - 1, Math.floor(a * n))); return [i % meta.cols * meta.w, Math.floor(i / meta.cols) * meta.h]; }
function draw() {
  c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const sh = calm ? 0 : S.shake * 5; c.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh); const f0 = F();
  let z = 22; const fog = d => { const k = 1 - Math.exp(-d * .075); if (k > .004) { const g = c.createLinearGradient(0, hz() - H * .3, 0, H); g.addColorStop(0, `rgba(66,73,74,0)`); g.addColorStop(.42, `rgba(66,73,74,${k * .8})`); g.addColorStop(1, `rgba(10,12,12,${k * .55})`); c.fillStyle = g; c.fillRect(-9, hz() - H * .3, W + 18, H); } };
  for (const f of [...S.foes].sort((a, b) => b.z - a.z)) {
    fog(Math.max(0, z - f.z)); z = Math.min(z, f.z); const s = f0 / f.z, h = TALL * s, w = h * meta.w / meta.h, [sx, sy] = frame(f.k, f.act, f.a), gy = hz() + EYE * s;
    const grow = f.k === "brute" ? 1.08 : 1, dw = w * grow, dh = h * grow, x = W / 2 + f.x * s - dw / 2, y = gy - dh * (1 - SOLE);
    c.save(); c.translate(W / 2 + f.x * s, gy); c.scale(1, .2); const sd = c.createRadialGradient(0, 0, 0, 0, 0, .62 * s); sd.addColorStop(0, "rgba(0,0,0,.8)"); sd.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = sd; c.fillRect(-s, -s, s * 2, s * 2); c.restore();
    c.globalAlpha = Math.min(1, (S.t - f.born) * 1.6) * (f.act === "death" ? Math.max(0, Math.min(1, 3.4 - f.a)) : 1); c.drawImage(sheet[f.k], sx, sy, meta.w, meta.h, x, y, dw, dh);
    if (f.flash > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = f.flash * .8; c.drawImage(sheet[f.k], sx, sy, meta.w, meta.h, x, y, dw, dh); c.globalCompositeOperation = "source-over"; }
    c.globalAlpha = 1;
  }
  c.fillStyle = "#3d0d0a"; for (const b of S.bits) { c.beginPath(); c.ellipse(b.x, b.y, b.r, b.r * 1.7, Math.atan2(b.vy, b.vx) + 1.57, 0, 7); c.fill(); }
  const gx = (A.x - W / 2) * .16, gy = Math.max(0, A.y - H / 2) * .1, sway = calm ? 0 : Math.sin(S.t * 1.7) * 2.5;
  if (gun) {      // 手と銃は、画面の高さに合わせて、ゲームと同じ場所に置く
    const m = meta.hand, n = S.load ? Math.min(m.n - 1, 1 + Math.floor((1 - S.load / LOAD) * (m.n - 1))) : 0, h = m.s * H, w = h * m.w / m.h, k = S.kick, px = W / 2 + gx + H * .065, py = H * .565 + gy + sway;
    if (S.fire > 0 && !S.load) { const r = H * (calm ? .3 : .8), g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, "rgba(255,236,200,.95)"); g.addColorStop(.05, "rgba(255,196,120,.55)"); g.addColorStop(.25, "rgba(255,160,80,.14)"); g.addColorStop(1, "rgba(255,150,70,0)"); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(-9, -9, W + 18, H + 18); c.globalCompositeOperation = "source-over"; }
    c.drawImage(gun, n % m.cols * m.w, Math.floor(n / m.cols) * (m.h + 4), m.w, m.h, W / 2 + m.x * H + gx + k * 3, m.y * H + gy + sway + k * 9, w, h + 1);
  }
  if (S.hurt > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, "rgba(120,14,8,0)"); g.addColorStop(1, `rgba(120,14,8,${S.hurt * .75})`); c.fillStyle = g; c.fillRect(-9, -9, W + 18, H + 18); }
  const gap = 6 + S.wild * .8, x = A.x, y = A.y; c.lineWidth = 1.6; c.shadowColor = "#000"; c.shadowBlur = 3;
  if (!touch || A.down) { c.strokeStyle = S.load ? "rgba(246,242,231,.35)" : "rgba(246,242,231,.95)"; c.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(x + a * gap, y + b * gap); c.lineTo(x + a * (gap + 9), y + b * (gap + 9)); } c.stroke(); }
  if (S.mark > 0) { c.globalAlpha = S.mark; c.strokeStyle = S.how === "kill" ? "#e2503c" : S.how === "head" ? "#ecc46a" : "#fff"; c.lineWidth = S.how === "hit" ? 1.8 : 3; c.beginPath(); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { c.moveTo(x + a * 8, y + b * 8); c.lineTo(x + a * 17, y + b * 17); } c.stroke(); c.globalAlpha = 1; }
  if (S.load) { c.strokeStyle = "rgba(246,242,231,.9)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 24, -1.57, -1.57 + 6.283 * (1 - S.load / LOAD)); c.stroke(); }
  c.shadowBlur = 0;
}
const T = $(".hud .t"), K = $(".hud .k"), P = $(".hud .hp i"), M = $(".hud .am"), MB = $(".hud .am b");
const put = (e, v) => { if (e.textContent !== v) e.textContent = v; };
function tick(now) {
  if (!on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; step(dt); if (!on) return; draw();
  const left = Math.max(0, Math.ceil(SEC - S.t)); put(T, "0:" + String(left).padStart(2, "0")); put(K, S.kills ? S.kills + "体" : ""); put(MB, String(S.mag)); M.classList.toggle("low", S.mag <= 6); P.style.transform = `scaleX(${Math.max(0, S.hp) / 100})`;
  raf = requestAnimationFrame(tick);
}
function stop() { on = false; cancelAnimationFrame(raf); box.classList.remove("on"); document.body.classList.remove("shooting"); A.down = false; }
function finish(won) {
  stop(); const o = $(".over"), url = document.querySelector("link[rel=canonical]").href; o.hidden = false;
  $(".res").textContent = won ? "奪還" : "全滅"; $(".num b").textContent = S.kills; $(".num span").textContent = `体を倒した(頭で${S.heads}体)・命中 ${S.shots ? Math.round(S.hits / S.shots * 100) : 0}%`;
  $("#post").href = "https://x.com/intent/post?" + new URLSearchParams({ text: `${won ? "30秒、持ちこたえた。" : `${Math.floor(S.t)}秒で、やられた。`}${S.kills}体。\n『Return Or Terminate』`, url: url + "#play" });
  $("#again").focus({ preventScroll: true });
}
const at = e => { const r = cv.getBoundingClientRect(); A.x = e.clientX - r.left; A.y = e.clientY - r.top; };
cv.addEventListener("pointermove", at);
cv.addEventListener("pointerdown", e => { if (!on || e.button > 0) return; e.preventDefault(); at(e); A.down = true; try { cv.setPointerCapture(e.pointerId); } catch {} if (S.cool <= 0) shoot(); });
for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(n, () => A.down = false);
cv.addEventListener("contextmenu", e => on && e.preventDefault());
addEventListener("keydown", e => { if (!on) return; if (e.key === "Escape") { stop(); c.clearRect(0, 0, cv.width, cv.height); $(".gate").hidden = false; $("#fire").focus({ preventScroll: true }); } else if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey) reload(); });
addEventListener("resize", () => { if (on) size(); });
// 画面の外へ送った時と、ほかの窓へ移った時は、やめる
new IntersectionObserver(([e]) => { if (on && !e.isIntersecting) { stop(); $(".gate").hidden = false; } }, { threshold: .15 }).observe(box);
document.addEventListener("visibilitychange", () => { last = performance.now(); });
ROT.start = () => ready().then(() => {
  $("#fire").textContent = "撃ちはじめる"; $(".gate").hidden = true; $(".over").hidden = true; box.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  size(); A.x = W / 2; A.y = H * .5; A.down = false; S = { t: 0, next: .3, foes: [], bits: [], mag: MAG, load: 0, cool: 0, hp: 100, kills: 0, heads: 0, hits: 0, shots: 0, brutes: 0, shake: 0, kick: 0, fire: 0, mark: 0, hurt: 0, wild: 0, how: "" };
  on = true; ROT.state = () => S; box.classList.add("on"); document.body.classList.add("shooting"); cv.focus({ preventScroll: true }); last = performance.now(); raf = requestAnimationFrame(tick);
});
}
