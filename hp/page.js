// ホームページの動き。絵と字の一覧も、ここに持つ(名前と中身は、ゲームの表と同じにする)
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, touch = matchMedia("(hover:none) and (pointer:coarse)").matches;

const FOES = [
  ["shambler", "徘徊者", "ゆっくり寄って、つかむ。足を失っても、はってくる。"],
  ["runner", "走る屍", "ジグザグに走り、とびつく。銃を向けると、横へとぶ。"],
  ["gunner", "撃つ屍", "物かげから撃って隠れ、別の向きからまた撃つ。"],
  ["brute", "ふくれた屍", "前からは硬い。突進をかわして、背中を撃つ。"],
  ["crawler", "手群れ", "1人でいる人をねらう。見られると、横へ回る。"],
  ["watcher", "眼柱", "頭を開いて、とげを飛ばす。とげは撃ち落とせる。"],
  ["bat", "翼手", "頭の上を回り、叫んで、まっすぐ落ちてくる。"],
  ["snake", "骨の蛇", "床の下から来る。同じ所には、立っていられない。"],
  ["weaver", "織り手", "線を投げる。高い線はしゃがみ、低い線はとぶ。"],
  ["raiser", "起こし手", "倒した敵を、もう一度起こす。"],
  ["claw", "鋏手", "はさみを盾にして寄る。弱い所は、うしろ。"],
  ["centipede", "ムカデ型", "壁を回りこんで、とびかかる。撃つと2匹に分かれる。"]];
const GUNS = [
  ["m4a1", "MC-4", "アサルトライフル", "5.56"], ["m16a1", "MX-16", "アサルトライフル", "5.56"], ["akm", "KM-47", "アサルトライフル", "7.62"], ["stg44", "STORM-44", "アサルトライフル", "7.62"], ["g11", "GK-11", "アサルトライフル", "5.56"], ["ember", "EMBER-40", "アサルトライフル", "4mm wire"],
  ["hk_mp5a5", "SM-5", "サブマシンガン", "9mm"], ["mac10", "MAX-10", "サブマシンガン", "9mm"], ["mp40", "PM-40", "サブマシンガン", "9mm"], ["ppsh41", "PEPESHA", "サブマシンガン", "9mm"], ["thompson", "TOMSON", "サブマシンガン", ".45"],
  ["remington_870", "RS-87", "ショットガン", "12ga"], ["benelli_m4", "BN-4", "ショットガン", "12ga"], ["rpk", "RKP-75", "軽機関銃", "7.62"],
  ["m14", "MR-14", "マークスマンライフル", "7.62"], ["m1_garand", "GARLAND", "マークスマンライフル", "7.62"], ["lance", "LANCE-8", "マークスマンライフル", "8mm coil"],
  ["m24", "MS-24", "スナイパーライフル", "7.62"], ["kar98k", "KAL-98", "スナイパーライフル", "7.62"], ["m1903", "SPRING-03", "スナイパーライフル", "7.62"], ["mosin", "MOSINA-91", "スナイパーライフル", "7.62"],
  ["m1911", "GOV-1911", "ハンドガン", ".45"], ["beretta_92fs", "FS-92", "ハンドガン", "9mm"], ["desert_eagle", "DUNE EAGLE", "ハンドガン", ".357"], ["mateba", "TEBAMA-6", "ハンドガン", ".357"], ["sw_m10", "W-10", "ハンドガン", ".357"], ["gyrojet", "SPINJET", "ハンドガン", "13mm"], ["hound", "HOUND-5", "ハンドガン", "13mm"]];
const slug = g => g[1].toLowerCase().replace(/[^a-z0-9]+/g, "");      // ファイルの名前は、ゲームの画面に出る呼び名から
const PARTS = [
  ["legs", "脚", "走る速さ", "スライド蹴り / スタミナ長持ち"], ["arms", "腕", "反動・弾の散り・装填時間", "頭撃ち装填 / 近接強化"], ["eyes", "目", "敵の出現に気づく距離", "指さし強化 / 頭撃ち強化"],
  ["skin", "皮膚", "最大体力", "一発ガード / 反撃のトゲ"], ["heart", "心臓", "倒れてから助かる時間", "一度だけ耐える / 倒して回復"], ["nerve", "神経", "次に回避できるまで", "2連続回避 / 回避アタック"]];
const CREW = [
  ["cor", "COR", "倒れた仲間を、半分の時間で起こす。"], ["manus", "MANUS", "重い箱を持ったまま、走れる。"],
  ["oculus", "OCULUS", "敵を1体指さすと、まわりの敵にも印が付く。"], ["crus", "CRUS", "踏み込みで通りぬけた敵が、よろける。"]];
const TOWNS = [
  ["garden", "GARDEN HILL", ["傾いた坂", "灰の並木", "沈む家並み", "灯の消えぬ家"]], ["valley", "VALLEY CROSS", ["傾かぬ塔", "途切れた高架", "火渡りの路地", "帰らずの交差点"]],
  ["docks", "PLOVER DOCKS", ["はじまりの棟", "眠らぬタンク", "うなだれた倉庫", "底へ続く坂"]], ["canal", "KAISER CANAL", ["主なき舟", "見送りの橋", "閉ざされた裏庭", "水の辻"]]];

$(".line").innerHTML = FOES.map(([id, n, t]) => `<li><img src="hp/foe-${id}.webp" width="600" height="800" alt="" loading="lazy"><div><h3>${n}</h3><p>${t}</p></div></li>`).join("");
$(".crew ul").innerHTML = CREW.map(([id, n, t]) => `<li><img src="hp/crew-${id}.webp" width="800" height="1200" alt="${n}" loading="lazy"><div><h3>${n}</h3><p>${t}</p></div></li>`).join("");
$(".towns ul").innerHTML = TOWNS.map(([id, n, p]) => `<li><img src="hp/town-${id}.webp" alt="" loading="lazy"><div><h3>${n}</h3><p>${p.map(q => `<span>${q}</span>`).join("・")}</p></div></li>`).join("");

// ---- 音:はじめは鳴らさない。銃を押した時と、射撃場では鳴らす。「音 切」を自分で押した人には、どこでも鳴らさない ----
let ctx, music, choice = null; const store = {};
const snd = $("#snd");
const wake = () => { ctx ||= new (window.AudioContext || webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
const load = n => store[n] ||= fetch(`hp/snd/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(n)).then(b => wake().decodeAudioData(b));
const play = (n, vol = .5, rate = 1) => {
  if (choice === false) return; wake();
  load(n).then(b => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(ctx.destination); s.start(); }).catch(() => {});
};
snd.onclick = () => {
  choice = !(choice === true); snd.textContent = choice ? "音 入" : "音 切"; snd.setAttribute("aria-pressed", choice);
  if (!music) { music = new Audio("hp/snd/theme.mp3"); music.loop = true; music.volume = .45; }
  choice ? music.play().catch(() => {}) : music.pause();
};
document.addEventListener("visibilitychange", () => { if (music && choice) document.hidden ? music.pause() : music.play().catch(() => {}); });

// ---- 映像:見えている時だけ流す ----
const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  if (on && v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; }
  if (calm) return;
  on ? v.play().catch(() => {}) : v.pause();
}), { rootMargin: "200px 0px" });
$$("video").forEach(v => { v.muted = true; if (calm) v.controls = !v.closest(".hero"); seen.observe(v); });

// ---- はじめの画面:マウスのライトと、押した所の弾のあと ----
const hero = $(".hero"), holes = $(".holes"), hc = holes.getContext("2d"); let marks = [];
if (!touch && !calm) {
  let x = innerWidth * .68, y = innerHeight * .5, tx = x, ty = y, go = 0;
  const step = () => { x += (tx - x) * .14; y += (ty - y) * .14; hero.style.setProperty("--x", x + "px"); hero.style.setProperty("--y", y + "px"); go = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(step) : 0; };
  const aim = e => { const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; go ||= requestAnimationFrame(step); };
  hero.classList.add("lit"); step(); hero.addEventListener("pointermove", aim);
  hero.addEventListener("pointerdown", e => {
    if (e.button || e.target.closest("a,button,p,h1")) return; e.preventDefault();
    const r = hero.getBoundingClientRect(); marks.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), s: Math.random() * 6 }); if (marks.length > 24) marks.shift();
    play("shot" + (1 + marks.length % 3), .32); hero.classList.add("kick"); setTimeout(() => hero.classList.remove("kick"), 60); if (marks.length === 1 || !drawing) draw();
  });
}
let drawing = false;
function draw() {
  drawing = true; const d = Math.min(devicePixelRatio, 2), w = hero.clientWidth, h = hero.clientHeight, now = performance.now();
  if (holes.width !== w * d) holes.width = w * d; if (holes.height !== h * d) holes.height = h * d;
  hc.setTransform(d, 0, 0, d, 0, 0); hc.clearRect(0, 0, w, h); marks = marks.filter(m => now - m.t < 5000);
  for (const m of marks) {
    const a = now - m.t, k = Math.min(1, (5000 - a) / 1200);
    if (a < 70) { const g = hc.createRadialGradient(m.x, m.y, 0, m.x, m.y, 190); g.addColorStop(0, "rgba(255,240,208,.95)"); g.addColorStop(.12, "rgba(255,196,120,.45)"); g.addColorStop(1, "rgba(255,150,60,0)"); hc.fillStyle = g; hc.fillRect(m.x - 190, m.y - 190, 380, 380); }
    hc.save(); hc.translate(m.x, m.y); hc.rotate(m.s); hc.globalAlpha = k;
    hc.strokeStyle = "rgba(214,208,194,.34)"; hc.lineWidth = .8; hc.beginPath();
    for (let i = 0; i < 7; i++) { const q = i * .9 + m.s, l = 9 + (i * 37 % 13); hc.moveTo(Math.cos(q) * 5, Math.sin(q) * 5); hc.lineTo(Math.cos(q + .1) * l, Math.sin(q + .1) * l); } hc.stroke();
    hc.fillStyle = "#000"; hc.beginPath(); hc.ellipse(0, 0, 4.6, 3.9, 0, 0, 7); hc.fill(); hc.strokeStyle = "rgba(200,194,180,.4)"; hc.stroke(); hc.restore();
  }
  marks.length ? requestAnimationFrame(draw) : drawing = false;
}

// ---- 送った量で動く物:上の目盛り・流れの絵・敵の並び・下のボタン ----
const gauge = $(".gauge"), pics = $$(".pics img"), steps = $$(".steps li"), foes = $(".foes"), line = $(".line"), stay = $(".stay"), nav = $$(".bar nav a"), secs = nav.map(a => $(a.hash));
const wide = matchMedia("(min-width:900px) and (hover:hover)");
const lay = () => { const on = wide.matches && !calm; foes.classList.toggle("run", on); foes.style.height = on ? innerHeight + line.scrollWidth - line.clientWidth + "px" : ""; };
let wait = false;
const roll = () => {
  wait = false; const y = scrollY, h = innerHeight; gauge.style.setProperty("--go", -y / 9 + "px");
  if (foes.classList.contains("run")) line.scrollLeft = Math.max(0, -foes.getBoundingClientRect().top);
  if (wide.matches) { let n = 0; steps.forEach((s, i) => { if (s.getBoundingClientRect().top < h * .55) n = i; }); pics.forEach((p, i) => p.classList.toggle("on", i === n)); }
  let at = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < h * .4) at = i; }); nav.forEach((a, i) => a.classList.toggle("on", i === at));
  const d = $("#download").getBoundingClientRect().top; stay.classList.toggle("up", y > h * .9 && d > h * .8 && !document.body.classList.contains("shooting"));
};
addEventListener("scroll", () => { if (!wait) { wait = true; requestAnimationFrame(roll); } }, { passive: true });
addEventListener("resize", () => { lay(); roll(); }); addEventListener("load", () => { lay(); roll(); }); lay(); roll();
// 敵の並びを、キーで送れるように(縦に送る形の時は、ページの方を動かす)
line.addEventListener("keydown", e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k && foes.classList.contains("run")) { e.preventDefault(); scrollBy({ top: k * 320, behavior: "smooth" }); } });

// ---- 銃:押すと、その銃の本当の音で撃つ ----
const big = $(".big"), rack = $(".rack"); let now = 0;
rack.innerHTML = GUNS.map((g, i) => `<button type="button" aria-pressed="false" data-i="${i}"><img src="hp/gun-${slug(g)}.webp" width="512" height="160" alt="" loading="lazy">${g[1]}</button>`).join("");
const show = i => {
  now = i; const g = GUNS[i], im = $("img", big); im.src = `hp/gun-${slug(g)}-big.webp`; im.alt = g[1]; $("b", big).textContent = g[1]; $("span", big).textContent = g[2] + "  " + g[3];
  $$("button", rack).forEach((b, k) => b.setAttribute("aria-pressed", k === i));
};
const shoot = () => { play("gun-" + slug(GUNS[now]), .55); big.classList.remove("shot"); void big.offsetWidth; big.classList.add("shot"); };
rack.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { show(+b.dataset.i); shoot(); } });
$("img", big).addEventListener("click", shoot); $("img", big).style.cursor = "pointer"; show(0);

// ---- 体 ----
const fig = $(".fig"), parts = $(".parts");
fig.innerHTML = `<img src="hp/body-base.webp" alt="" loading="lazy">` + PARTS.map(p => `<img src="hp/body-${p[0]}.webp" alt="" loading="lazy">`).join("");
parts.innerHTML = PARTS.map(p => `<li><button type="button" aria-pressed="false"><img src="hp/part-${p[0]}.webp" width="144" height="144" alt="" loading="lazy"><b>${p[1]}</b><span>${p[2]}<small>${p[3]}</small></span></button></li>`).join("");
const pick = i => { $$("img", fig).forEach((m, k) => m.classList.toggle("on", k === i + 1)); $$("button", parts).forEach((b, k) => b.setAttribute("aria-pressed", k === i)); };
$$("button", parts).forEach((b, i) => { b.onclick = b.onfocus = b.onpointerenter = () => pick(i); }); pick(4);

// ---- スマホの人が、パソコンで開けるように ----
// 手に持っている物では落としても遊べないので、ダウンロードのボタンは「リンクを送る」に替える
const send = async e => {
  const url = $("link[rel=canonical]").href, b = e.currentTarget; e.preventDefault();
  try { if (navigator.share) await navigator.share({ title: "Return Or Terminate", url }); else { await navigator.clipboard.writeText(url); b.textContent = "コピーしました"; } } catch { /* やめた時は、何もしない */ }
};
$("#send").onclick = send;
if (touch) $$("[data-get]:not(.wide)").forEach(a => { a.textContent = "パソコンへリンクを送る"; a.removeAttribute("download"); a.onclick = send; });

// ---- 射撃場は、始める時に読む ----
window.ROT = { play, wake, load, calm, touch, get muted() { return choice === false; } };
let range; const begin = () => { wake(); $("#fire").textContent = "読みこみ中"; (range ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = "hp/range.js" + new URL(document.querySelector("script[src*='page.js']").src).search; s.onload = ok; s.onerror = no; document.body.append(s); })).then(() => ROT.start()).catch(() => { range = null; $("#fire").textContent = "もう一度"; }); };
$("#fire").onclick = begin; $("#again").onclick = () => ROT.start();
}
