/* REBIRTH: Second Silence - moteur du jeu.
   L'hote calcule les creatures, les coups et l'histoire. Chaque joueur deplace son propre personnage. */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var CS = World.CS, CH = STORY.CH;
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var r2 = function (v) { return Math.round(v * 100) / 100; };
function angd(a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }

/* ================= SAUVEGARDE ================= */
var store = {
  get: function (k, d) { try { var v = localStorage.getItem('rbss_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('rbss_' + k, JSON.stringify(v)); } catch (e) { /* stockage bloque : on joue sans sauvegarde */ } }
};
var opt = Object.assign({ lang: -1, vol: 0.8, sens: 1, gfx: 1, vn: 1, nick: '', lv: 1, hero: 'A' }, store.get('opt', {}));
if (!(opt.lang >= 0)) { var nl = (navigator.language || 'fr').slice(0, 2); opt.lang = nl === 'ar' ? 2 : nl === 'en' ? 1 : 0; }
function saveOpt() { store.set('opt', opt); }

/* ================= ETAT ================= */
var G = window.G = {
  on: false, host: false, solo: false, me: 'A', ws: null, grid: null, P: {}, Z: [], evq: [], paused: false, t: 0,
  yaw: 0, pitch: 0.12, cr: false, lamp: false, acts: [], aseq: 0
};
function other(k) { return k === 'A' ? 'I' : 'A'; }
function mkPlayer(k) { return { k: k, x: 0, z: 0, yaw: 0, a: 0, hp: 100, down: 0, bleed: 0, lamp: false, cr: false, nz: 0, hold: '', bot: false, sp: 0, rx: 0, rz: 0, ryaw: 0, cd: 0, rev: 0, seen: 0 }; }
function step() { return CH[G.ws.ch - 1].steps[G.ws.step]; }
function chap() { return CH[G.ws.ch - 1]; }

/* ================= RENDU ================= */
var ren, scene, cam, hemi, sun, spots = {}, flash, root = null, dyn = null, models = {}, zm = {}, npc = null, itemM = {}, panels = [], decals, decN = 0, parts, partA = [], shake = 0, shots = [];
var glOK = true;
try {
  ren = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: opt.gfx > 0, powerPreference: 'high-performance' });
} catch (e) { glOK = false; }
if (glOK) {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(62, 2, 0.1, 90);
  scene.background = new THREE.Color(0x0c161b); scene.fog = new THREE.Fog(0x0c161b, 6, 40);
  hemi = new THREE.HemisphereLight(0xffffff, 0x443c33, 1); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(sun); scene.add(sun.target);
  sun.shadow.mapSize.set(1024, 1024); var sc = sun.shadow.camera; sc.left = sc.bottom = -18; sc.right = sc.top = 18; sc.near = 1; sc.far = 60; sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.05;
  ['A', 'I'].forEach(function (k) { var s = new THREE.SpotLight(0xffe2b0, 0, 24, 0.5, 0.55, 1); scene.add(s); scene.add(s.target); spots[k] = s; });
  flash = new THREE.PointLight(0xffc070, 0, 16, 1.4); scene.add(flash);
  decals = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 9).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5a0d0a, transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 180); decals.frustumCulled = false; scene.add(decals);
  parts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshLambertMaterial({ color: 0x8a1610 }), 70); parts.frustumCulled = false; scene.add(parts);
}
var MX = new THREE.Matrix4(), HID = new THREE.Matrix4().makeScale(0, 0, 0), QT = new THREE.Quaternion(), EU = new THREE.Euler(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
function splat(x, z, s) {
  if (!decals) return;
  EU.set(0, Math.random() * 6, 0); MX.compose(V1.set(x, 0.025 + (decN % 9) * 0.0015, z), QT.setFromEuler(EU), V2.set(s, 1, s * (0.5 + Math.random() * 0.6)));
  decals.setMatrixAt(decN++ % 180, MX); decals.instanceMatrix.needsUpdate = true;
}
function gore(x, y, z, n) {
  for (var i = 0; i < n; i++) { partA.push({ x: x, y: y, z: z, vx: (Math.random() - 0.5) * 4, vy: 1 + Math.random() * 3, vz: (Math.random() - 0.5) * 4 }); if (partA.length > 70) partA.shift(); }
  for (i = 0; i < 1 + n / 7; i++) splat(x + (Math.random() - 0.5) * 1.3, z + (Math.random() - 0.5) * 1.3, 0.3 + Math.random() * 0.8);
}
var ratio = 1, fpsT = 0, fpsN = 0;
function applyGfx() {
  if (!glOK) return;
  ratio = Math.min(window.devicePixelRatio || 1, [0.85, 1.35, 2][opt.gfx]);
  var sh = opt.gfx === 2; if (ren.shadowMap.enabled !== sh) { ren.shadowMap.enabled = sh; sun.castShadow = sh; scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; }); }
  resize();
}
function resize() { if (!glOK) return; var w = innerWidth, h = innerHeight; ren.setPixelRatio(ratio); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);

function light() {
  if (!root) return;
  var n = G.ws && G.ws.night, th = root.th, c = scene.background;
  if (n) { c.set(th.inside ? 0x0a1114 : 0x0f1c22); hemi.color.set(0x7f9fae); hemi.groundColor.set(0x20282a); hemi.intensity = th.inside ? 0.75 : 0.95; sun.color.set(0x9fc0d0); sun.intensity = th.inside ? 0.18 : 0.65; scene.fog.near = 5; scene.fog.far = th.inside ? 30 : 38; }
  else { c.set(th.day); hemi.color.set(0xf1ecdc); hemi.groundColor.set(0x6d6250); hemi.intensity = th.inside ? 1.5 : 1.9; sun.color.set(0xffe6b8); sun.intensity = th.inside ? 0.7 : 2.1; scene.fog.near = 14; scene.fog.far = 62; }
  scene.fog.color.copy(c);
  Snd.ambient(!!n, th.inside);
}

function loadChapter() {
  var ch = chap();
  if (G.loaded === ch.id && root) return;
  G.loaded = ch.id; G.grid = World.parse(ch); G.grid.setOpen(G.ws.doors); G.Z = []; G.stepSeen = -1; wipeZ();
  if (glOK) {
    if (root) { scene.remove(root); root.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
    if (dyn) scene.remove(dyn);
    root = World.build(G.grid, ch.theme); scene.add(root); dyn = new THREE.Group(); scene.add(dyn); itemM = {}; npc = null; panels = [];
    for (var i = 0; i < 180; i++) decals.setMatrixAt(i, HID); decN = 0;
    var rg = World.rng(ch.id * 55), g = G.grid;
    for (i = 0; i < 55; i++) { var x = (1 + rg() * (g.w - 2)) * CS, z = (1 + rg() * (g.h - 2)) * CS; if (!g.solid(x, z)) splat(x, z, 0.4 + rg() * 1.5); }
    drawBase(); light();
  }
  showTitle();
}
function wipeZ() { Object.keys(zm).forEach(function (k) { if (dyn) dyn.remove(zm[k].m); disposeM(zm[k].m); }); zm = {}; }
function disposeM(m) { m.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }

/* ================= LANCEMENT ================= */
function freshWs(ch, lv) { return { on: 1, ch: ch, step: 0, sub: {}, got: [], loot: [], doors: '', flags: {}, trust: 0, inv: { bottle: 1, bandage: 1, ammo: 0 }, night: 0, dlg: -1, votes: {}, code: '', clock: CH[ch - 1].dayTime, dead: 0, end: '', tp: 1, cp: null, lv: lv, rev: 0 }; }

function begin(ws, solo) {
  G.on = true; G.solo = solo; G.ws = ws; G.loaded = 0; G.stepSeen = -1; G.tpSeen = 0; G.paused = false; G.cr = false; G.lamp = false; G.ackd = 0; G.acts = [];
  G.P = { A: mkPlayer('A'), I: mkPlayer('I') };
  $('menu').hidden = true; $('hud').hidden = false; $('hud').className = 'me-' + G.me; $('log').innerHTML = ''; $('feed').innerHTML = '';
  $('nMe').textContent = P(STORY.NAMES[G.me]); $('nP').textContent = P(STORY.NAMES[other(G.me)]);
  Object.keys(models).forEach(function (k) { scene.remove(models[k]); }); models = {};
  if (glOK) ['A', 'I'].forEach(function (k) { models[k] = World.human(k, 3); scene.add(models[k]); });
  if (G.host) { G.P[other(G.me)].bot = solo || !Net.linked; }
  applyWs();
}
/* L'hote demarre (ou reprend) une etape */
function setStep(i) {
  var ws = G.ws, s = chap().steps[i];
  ws.step = i; ws.sub = {}; ws.got = []; ws.votes = {}; ws.dlg = -1; ws.code = '';
  if (s.night && !ws.night) { ws.night = 1; ev('dusk'); }
  if (s.t === 'scene') ws.dlg = 0;
  if (s.t === 'choice') ws.sub.t = 45;
  if (s.t === 'code') { for (var j = 0; j < 4; j++) ws.code += (Math.random() * 10) | 0; if (G.P[other(G.me)].bot) setTimeout(function () { if (G.on && G.ws === ws && step() === s) botSay(null, 'botCode', ltr(half(other(G.me)).replace(/_/g, '?'))); }, 4500); }
  if (s.t === 'survive' || s.t === 'scare') ws.sub.t = s.secs;
  if (s.t === 'scare') { ev('sting'); spawnNear(s.at, 2); }
  if (s.t === 'end') { finish(); return; }
  if (s.t !== 'scene' && s.t !== 'choice') {
    var p = G.P[G.me]; if (G.placed && !p.down) ws.cp = { x: r2(p.x), z: r2(p.z) };
    save();
  }
  pushWs();
}
function advance() {
  var ws = G.ws, s = step(), d = s.t === 'code' ? s.door : s.open;
  if (d && ws.doors.indexOf(d) < 0) { ws.doors += d; ev('open'); }
  if (ws.step + 1 < chap().steps.length) setStep(ws.step + 1);
  else {
    var n = ws.ch + 1;
    store.set('unl', Math.max(n, store.get('unl', 1)));
    ws.ch = n; ws.doors = ''; ws.loot = []; ws.night = CH[n - 1].dayTime ? 0 : 1; ws.clock = CH[n - 1].dayTime; ws.cp = null; ws.tp++; G.Z = []; G.placed = false;
    ['A', 'I'].forEach(function (k) { G.P[k].hp = 100; G.P[k].down = 0; });
    G.host && (G.loaded = 0); loadChapter(); setStep(0);
  }
}
function save() { if (!G.ws || G.ws.end) return; var w = JSON.parse(JSON.stringify(G.ws)); w.dead = 0; store.set('save', { ws: w, me: G.me, code: Net.active ? Net.code : '' }); }
function finish() {
  var ws = G.ws, o = ws.flags.final; ws.end = STORY.ending(o, ws.trust); ws.dlg = 0; pushWs();
}
var lastW = 0;
function pushWs() { G.ws.rev++; lastW = 0; applyWs(); }

/* Appele des deux cotes quand l'histoire change */
function applyWs() {
  var ws = G.ws; if (!ws) return;
  loadChapter();
  if (G.grid.open !== ws.doors) G.grid.setOpen(ws.doors);
  if (root) Object.keys(root.doors).forEach(function (k) { root.doors[k].visible = ws.doors.indexOf(k) < 0; });
  if (G.tpSeen !== ws.tp) { G.tpSeen = ws.tp; place(); }
  var key = ws.ch * 100 + ws.step;
  if (G.stepSeen !== key) {
    G.stepSeen = key; var s = step();
    if (s.v && s.v[G.me]) setTimeout(function () { if (G.on && G.stepSeen === key) whisper(P(s.v[G.me])); }, 2500);
    if (s.mem) { Snd.play('mem'); $('mem').style.opacity = 0.5; setTimeout(function () { $('mem').style.opacity = 0; }, 700); }
    if (s.tut) tutorial();
    closePad(); buildStep();
    if (!G.host) { G.saveT = 1; save(); store.set('unl', Math.max(ws.ch, store.get('unl', 1))); }
  }
  if (G.nightSeen !== ws.night || G.lightCh !== ws.ch) { G.nightSeen = ws.night; G.lightCh = ws.ch; light(); }
  Object.keys(itemM).forEach(function (k) { itemM[k].visible = ws.got.indexOf(k) < 0 && ws.loot.indexOf(k) < 0; });
  $('dead').hidden = !ws.dead;
  dialog();
}
function free(c, y, m) { var d = 0; while (d < m && !G.grid.solid(c.x + Math.sin(y) * d, c.z + Math.cos(y) * d)) d += 0.5; return d; }
function place() {
  var ws = G.ws, c = ws.cp || G.grid.pts.P;
  ['A', 'I'].forEach(function (k, i) {
    var p = G.P[k], o = i ? 0.7 : -0.7, x = c.x + o, z = c.z;
    if (G.grid.solid(x, z)) x = c.x;
    p.x = p.rx = x; p.z = p.rz = z; p.hp = 100; p.down = 0; p.bleed = 0;
  });
  G.placed = true;
  if (!ws.cp) { var best = -1; for (var a = 0; a < 16; a++) { var y = a * Math.PI / 8, d = free(c, y, 20), sc = d + Math.min(4.5, free(c, y + Math.PI, 4.5)) * 5; if (sc > best) { best = sc; G.yaw = y; } } }
  G.P[G.me].yaw = G.yaw;
}
function ws0() { return G.ws; }
function buildStep() {
  if (!glOK) return;
  var s = step(), g = G.grid, k;
  for (k in itemM) dyn.remove(itemM[k]); itemM = {};
  panels.forEach(function (p) { dyn.remove(p); }); panels = [];
  (s.items || []).forEach(function (it) { var m = World.item(it[1], true), p = g.pts[it[0]]; m.position.set(p.x, 0, p.z); dyn.add(m); itemM[it[0]] = m; });
  g.loot.forEach(function (l) { var m = World.item(l.k, false); m.position.set(l.x, 0, l.z); dyn.add(m); itemM[l.id] = m; });
  var pt = s.t === 'code' ? [s.at] : s.t === 'lever' ? [s.a, s.b] : [];
  pt.forEach(function (q) { var m = World.panel(), p = g.pts[q]; m.position.set(p.x, 0, p.z); dyn.add(m); panels.push(m); });
  if (s.t === 'both' || s.t === 'survive') { var r = s.t === 'both' ? 2.6 : 7, m = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r, 40), new THREE.MeshBasicMaterial({ color: 0xf0b45a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(g.pts[s.at].x, 0.06, g.pts[s.at].z); dyn.add(m); panels.push(m); }
  var ns = s.t === 'choice' && !npc && ws0().step ? chap().steps[ws0().step - 1] : s;
  if (ns.npc) { s = ns; if (npc) dyn.remove(npc); npc = World.human(s.npc, 5); npc.position.set(g.pts[s.at].x, 0, g.pts[s.at].z); dyn.add(npc); }
}

/* ================= EVENEMENTS (sons, sang) ================= */
function ev(k, a, b, c) { if (Net.linked) Net.send({ t: 'e', e: [k, a, b, c] }); doEv([k, a, b, c]); }
function at3(x, z, max) { var p = G.P[G.me], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), v = clamp(1 - d / (max || 26), 0, 1); return [v * v, d < 0.5 ? 0 : clamp((-dx * Math.cos(G.yaw) + dz * Math.sin(G.yaw)) / d, -1, 1) * 0.8]; }
function snd(k, x, z, max) { var a = at3(x, z, max); Snd.play(k, a[0], a[1]); }
function doEv(e) {
  var k = e[0], a = e[1], b = e[2], c = e[3];
  if (!G.on) return;
  switch (k) {
    case 'hit': snd('hit', a, b); gore(a, 1.2, b, c ? 20 : 9); if (zm[c]) zm[c].fl = 0.12; break;
    case 'swing': if (a !== G.me) { snd('swing', G.P[a].rx, G.P[a].rz); if (models[a]) models[a].hitT = 0.35; } break;
    case 'bite': var p = G.P[a]; if (a === G.me) { Snd.play('bite', 1); Snd.play('hurt', 0.8); G.pain = 1; shake = 0.35; if (navigator.vibrate) try { navigator.vibrate(90); } catch (x) { /* non gere */ } } else snd('bite', p.rx, p.rz); gore(p.rx, 1.3, p.rz, 7); break;
    case 'growl': snd('growl', a, b, 22); break;
    case 'scream': snd('scream', a, b, 40); break;
    case 'glass': snd('glass', a, b, 34); break;
    case 'gun': snd('gun', a, b, 80); flash.position.set(a, 1.6, b); flash.intensity = 40; shake = Math.max(shake, 0.12); break;
    case 'throw': if (glOK) { var m = World.item('bottle', false); m.children.length = 1; dyn.add(m); shots.push({ m: m, x: a[0], z: a[1], tx: b[0], tz: b[1], t: 0 }); } break;
    case 'pick': Snd.play('pick'); break;
    case 'heal': snd('heal', G.P[a].rx, G.P[a].rz); break;
    case 'open': Snd.play('open'); break;
    case 'wrong': Snd.play('wrong'); toast(L('wrong')); break;
    case 'dusk': Snd.play('sting'); toast(L('nightFall')); break;
    case 'sting': Snd.play('sting'); shake = 0.3; break;
    case 'panic': toast(L('panic')); break;
    case 'down': if (a !== G.me) toast(P(STORY.NAMES[a]) + ' ' + L('downP')); break;
  }
}

/* ================= ACTIONS DES JOUEURS ================= */
function act(o) {
  if (G.host) return doAct(G.me, o);
  o.q = ++G.aseq; G.acts.push(o); o.at = Date.now(); Net.send({ t: 'a', a: o });
}
function doAct(k, o) {
  var ws = G.ws, p = G.P[k], s = step(), g = G.grid, i;
  if (!ws || !p) return;
  if (o.k === 'next') { if (ws.dlg >= 0 && o.i === ws.dlg && o.s === ws.step) nextLine(); return; }
  if (o.k === 'vote') { if (s.t === 'choice' && ws.sub.r === undefined && s.opts[o.o]) { ws.votes[k] = o.o; if (G.P[other(k)].bot) ws.votes[other(k)] = o.o; if (ws.votes.A === ws.votes.I) decide(o.o); else pushWs(); } return; }
  if (frozen() || p.down) return;
  if (o.k === 'take') {
    var it = (s.items || []).filter(function (t) { return t[0] === o.i; })[0], lo = g.loot.filter(function (t) { return t.id === o.i; })[0];
    if (it && ws.got.indexOf(o.i) < 0 && Math.hypot(g.pts[o.i].x - p.x, g.pts[o.i].z - p.z) < 3.6) {
      ws.got.push(o.i); give(it[1]); ev('pick'); if (ws.got.length >= s.items.length) advance(); else pushWs();
    } else if (lo && ws.loot.indexOf(o.i) < 0 && Math.hypot(lo.x - p.x, lo.z - p.z) < 3.6) { ws.loot.push(o.i); give(lo.k); ev('pick'); pushWs(); }
  } else if (o.k === 'talk') { if (s.t === 'talk' && ws.dlg < 0 && near(p, s.at, 4)) { ws.dlg = 0; pushWs(); } }
  else if (o.k === 'code') { if (s.t === 'code' && near(p, s.at, 4)) { if (o.c === ws.code) advance(); else { ev('wrong'); noise(p.x, p.z, 26); } } }
  else if (o.k === 'hit') { if (p.cd > G.t) return; p.cd = G.t + 0.42; melee(p, k, +o.y || 0); }
  else if (o.k === 'throw') {
    if (ws.inv.bottle < 1) return; ws.inv.bottle--;
    var y = +o.y || 0, d = 1; while (d < 13 && !g.tallC(Math.floor((p.x + Math.sin(y) * (d + 0.5)) / CS), Math.floor((p.z + Math.cos(y) * (d + 0.5)) / CS))) d += 0.4;
    var tx = p.x + Math.sin(y) * d, tz = p.z + Math.cos(y) * d; ev('throw', [r2(p.x), r2(p.z)], [r2(tx), r2(tz)]);
    setTimeout(function () { if (!G.on || !G.host) return; ev('glass', r2(tx), r2(tz)); noise(tx, tz, 24, true); }, 650); pushWs();
  } else if (o.k === 'shoot') {
    if (ws.inv.ammo < 1 || p.cd > G.t) return; ws.inv.ammo--; p.cd = G.t + 0.5; y = +o.y || 0; ev('gun', r2(p.x + Math.sin(y)), r2(p.z + Math.cos(y)));
    var best = null, bd = 28; for (i = 0; i < G.Z.length; i++) { var z = G.Z[i]; if (z.hp <= 0) continue; var dx = z.x - p.x, dz = z.z - p.z; d = Math.hypot(dx, dz); if (d < bd && Math.abs(angd(y, Math.atan2(dx, dz))) < 0.1 + 0.5 / d && g.los(p.x, p.z, z.x, z.z, true)) { bd = d; best = z; } }
    if (best) hurtZ(best, 130, p); noise(p.x, p.z, 45); pushWs();
  } else if (o.k === 'heal') { if (ws.inv.bandage < 1 || p.hp >= 100) return; ws.inv.bandage--; p.hp = Math.min(100, p.hp + 50); ev('heal', k); pushWs(); }
}
function give(k) { var v = G.ws.inv; if (k === 'bottle') v.bottle++; else if (k === 'bandage') v.bandage++; else if (k === 'ammo') v.ammo += 4; else if (k === 'gun') v.ammo += 4; }
function near(p, q, d) { var t = G.grid.pts[q]; return Math.hypot(t.x - p.x, t.z - p.z) < d; }
function lines() {
  var ws = G.ws, s = step();
  if (ws.end) return STORY.ENDINGS[ws.end].lines;
  if (s.t === 'choice') return ws.sub.r !== undefined && s.opts[ws.sub.r].r ? [s.opts[ws.sub.r].r] : [];
  return s.lines || [];
}
function nextLine() {
  var ws = G.ws; ws.dlg++;
  if (ws.dlg < lines().length) return pushWs();
  if (ws.end) { ws.over = 1; ws.rev++; Net.send({ t: 'w', w: ws }); return applyWs(); }
  ws.dlg = -1; advance();
}
function decide(i) {
  var ws = G.ws, s = step(), o = s.opts[i]; ws.sub.r = i; ws.flags[s.id] = o.end || i; if (o.trust) ws.trust++; store.set('trust', ws.trust);
  if (o.gun === -1) ws.inv.ammo = Math.max(0, ws.inv.ammo - 4); else if (o.gun) ws.inv.ammo += 2;
  if (o.r) { ws.dlg = 0; pushWs(); } else advance();
}
function frozen() { var ws = G.ws; return !ws || ws.dlg >= 0 || ws.dead || ws.end || step().t === 'choice'; }

/* ================= CREATURES (hote) ================= */
var zid = 1;
function addZ(x, z) {
  var ch = G.ws.ch, r = Math.random(), ty = ch >= 5 && r < 0.2 ? 2 : ch >= 3 && r < 0.4 ? 1 : 0;
  G.Z.push({ id: zid++, x: x, z: z, yaw: Math.random() * 6, ty: ty, hp: [100, 65, 170][ty], a: 0, mem: 0, stun: 0, wt: 0, atk: 0, cd: 0, gr: 2 + Math.random() * 8, sd: (Math.random() * 999) | 0 });
}
function freeSpawn(min) {
  var g = G.grid, list = g.zs.filter(function (z) { return ['A', 'I'].every(function (k) { var p = G.P[k]; return Math.hypot(p.x - z.x, p.z - z.z) > min; }) && g.dist(z.x, z.z, G.P[G.me].x, G.P[G.me].z) < 900; });
  return list[(Math.random() * list.length) | 0];
}
function spawnNear(q, n) { var c = G.grid.pts[q], f = G.grid.field(c.x, c.z), L2 = []; f.forEach(function (d, i) { if (d >= 4 && d <= 7) L2.push(i); }); while (n-- && L2.length) { var i = L2[(Math.random() * L2.length) | 0]; addZ((i % G.grid.w + 0.5) * CS, ((i / G.grid.w | 0) + 0.5) * CS); } }
function noise(x, z, r, lure) {
  G.Z.forEach(function (q) {
    if (q.hp <= 0) return;
    var d = Math.hypot(q.x - x, q.z - z) * (G.grid.los(q.x, q.z, x, z, true) ? 1 : 1.35) / (q.ty === 2 ? 1.7 : 1);
    if (d > r) return;
    if (lure) { var p = q.tgt && G.P[q.tgt]; if (p && q.mem > 0 && Math.hypot(p.x - q.x, p.z - q.z) < 3) return; q.mem = 0; q.lure = 6; }
    else if (q.lure > 0 && r < 30) return;
    q.ix = x + (Math.random() - 0.5) * 1.6; q.iz = z + (Math.random() - 0.5) * 1.6; if (G.grid.solid(q.ix, q.iz)) { q.ix = x; q.iz = z; } q.inv = 9;
  });
}
function hurtZ(z, d, p) {
  z.hp -= d; z.stun = 0.45; z.mem = 6; z.tgt = p.k; var dx = z.x - p.x, dz = z.z - p.z, l = Math.hypot(dx, dz) || 1;
  G.grid.move(z, dx / l * 0.45, dz / l * 0.45); ev('hit', r2(z.x), r2(z.z), z.id);
  if (z.hp <= 0) { z.a = 5; z.dead = 0; }
}
function melee(p, k, y) {
  ev('swing', k); var hit = false;
  G.Z.forEach(function (z) {
    if (z.hp <= 0 || hit === 2) return; var dx = z.x - p.x, dz = z.z - p.z, d = Math.hypot(dx, dz);
    if (d > 2.1 || (d > 0.7 && Math.abs(angd(y, Math.atan2(dx, dz))) > 0.95)) return;
    var back = p.cr && z.mem <= 0 && Math.cos(angd(z.yaw, y)) > 0.2;
    hurtZ(z, back ? 200 : 36, p); hit = hit ? 2 : 1; if (back) hit = 3;
  });
  noise(p.x, p.z, hit === 3 ? 3 : hit ? 8 : 4);
}
var spT = 0;
function simZ(dt) {
  var ws = G.ws, s = step(), g = G.grid, mul = [0.6, 1, 1.45][ws.lv], want = Math.round((s.z || 0) * mul), alive = 0, i, j;
  if (!ws.night && chap().dayTime && ws.clock <= 0) want += 4;
  G.Z = G.Z.filter(function (z) { if (z.hp > 0) { alive++; return true; } z.dead += dt; return z.dead < 14; });
  spT -= dt; if (alive < want && spT <= 0) { var sp = freeSpawn(13); if (sp) addZ(sp.x + Math.random() - 0.5, sp.z + Math.random() - 0.5); spT = s.t === 'survive' ? 1.6 : alive < want / 2 ? 0.5 : 5; }
  if (s.t === 'survive' && (G.wave = (G.wave || 0) - dt) <= 0) { G.wave = 5; var c = g.pts[s.at]; G.Z.forEach(function (z) { if (z.mem <= 0 && !(z.lure > 0)) { z.ix = c.x; z.iz = c.z; z.inv = 9; } }); }
  for (i = 0; i < G.Z.length; i++) {
    var z = G.Z[i]; if (z.hp <= 0) { z.a = 5; continue; }
    if (z.lure > 0) z.lure -= dt;
    z.cd -= dt; z.gr -= dt;
    if (z.gr <= 0) { z.gr = (z.mem > 0 ? 3 : 8) + Math.random() * 7; ev('growl', r2(z.x), r2(z.z)); }
    /* perception */
    var best = null, bd = 99;
    ['A', 'I'].forEach(function (k) {
      var p = G.P[k]; if (p.down) return;
      var dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz), los = d < 18 && g.los(z.x, z.z, p.x, p.z, true);
      var hear = d * (los ? 1 : 1.5) < p.nz * (z.ty === 2 ? 1.6 : 1);
      var range = (ws.night ? (p.lamp ? 11 : 6) : 8.5) * (p.cr ? 0.5 : 1), see = z.ty !== 2 && los && d < range && (d < 1.6 || Math.cos(angd(z.yaw, Math.atan2(dx, dz))) > 0.25);
      if (z.ty === 2 && d < 2.4) hear = true;
      if (z.lure > 0 && d > 2.4) return;
      if ((hear || see || (z.mem > 0 && z.tgt === k && los && d < 14)) && d < bd) { bd = d; best = k; }
    });
    if (best) { if (z.mem <= 0) { ev(z.ty ? 'scream' : 'growl', r2(z.x), r2(z.z)); if (z.ty === 2) noise(z.x, z.z, 14); } z.mem = z.ty === 2 ? 3.5 : 5; z.tgt = best; }
    else if (z.mem > 0) z.mem -= dt;
    if (z.mem > 0 && G.P[z.tgt].down) z.mem = 0;
    if (z.stun > 0) { z.stun -= dt; z.a = 0; z.sp = 0; continue; }
    var tx, tz, v = 0;
    if (z.mem > 0) {
      var p = G.P[z.tgt], d = Math.hypot(p.x - z.x, p.z - z.z); tx = p.x; tz = p.z; v = [2.9, 4.25, 3.2][z.ty] * (ws.lv === 2 ? 1.08 : ws.lv ? 1 : 0.88);
      if (z.atk > 0) {
        z.atk -= dt; z.a = 6; z.sp = 0; z.yaw += angd(z.yaw, Math.atan2(tx - z.x, tz - z.z)) * Math.min(1, dt * 8);
        if (z.atk <= 0) { if (d < 1.75 && !p.down) hurtP(p, [14, 11, 24][z.ty] * [0.7, 1, 1.35][ws.lv]); z.cd = 0.9; }
        continue;
      }
      if (d < 1.25 && z.cd <= 0) { z.atk = 0.5; continue; }
      if (d < 0.95) v = 0;
    } else if (z.inv > 0) {
      z.inv -= dt; tx = z.ix; tz = z.iz; v = 2.1; if (Math.hypot(tx - z.x, tz - z.z) < 0.8) { v = 0; z.inv = Math.min(z.inv, 2.5); }
    } else {
      z.wt -= dt; if (z.wt <= 0) { z.wt = 4 + Math.random() * 6; for (j = 0; j < 8; j++) { var wx = z.x + (Math.random() - 0.5) * 16, wz = z.z + (Math.random() - 0.5) * 16; if (!g.solid(wx, wz) && g.dist(z.x, z.z, wx, wz) < 20) { z.wx = wx; z.wz = wz; break; } } }
      if (z.wx !== undefined && Math.hypot(z.wx - z.x, z.wz - z.z) > 0.7) { tx = z.wx; tz = z.wz; v = 0.85; }
    }
    z.sp = v;
    if (v) {
      var n = g.next(z, tx, tz); if (!n) { z.inv = 0; z.sp = 0; z.wx = undefined; continue; }
      var a = Math.atan2(n.x - z.x, n.z - z.z); z.yaw += angd(z.yaw, a) * Math.min(1, dt * 7);
      g.move(z, Math.sin(a) * v * dt, Math.cos(a) * v * dt); z.a = v > 2.5 ? 2 : 1;
    } else z.a = 0;
  }
  for (i = 0; i < G.Z.length; i++) for (j = i + 1; j < G.Z.length; j++) {
    var q = G.Z[i], w = G.Z[j]; if (q.hp <= 0 || w.hp <= 0) continue; var ex = q.x - w.x, ez = q.z - w.z, l = Math.hypot(ex, ez);
    if (l < 0.75) { if (l < 0.01) { ex = 0.1; ez = 0.05; l = 0.11; } var f = (0.75 - l) * 0.4 / l; g.move(q, ex * f, ez * f); g.move(w, -ex * f, -ez * f); }
  }
}
function hurtP(p, d) {
  p.hp -= d; p.hurtAt = G.t; ev('bite', p.k);
  if (p.hp <= 0) { p.hp = 0; p.down = 1; p.bleed = 45; p.rev = 0; ev('down', p.k); }
}

/* ================= SIMULATION HOTE ================= */
function simHost(dt) {
  var ws = G.ws, s = step(), g = G.grid, me = G.P[G.me], ot = G.P[other(G.me)];
  if (ws.dead) { ws.dead -= dt; if (ws.dead <= 0) respawn(); return; }
  if (s.t === 'choice' && ws.sub.r === undefined) {
    if (ws.votes.A !== undefined && ws.votes.I !== undefined) { ws.sub.t -= dt; if (ws.sub.t <= 0) { ev('panic'); decide(Math.random() < 0.5 ? ws.votes.A : ws.votes.I); } }
    return;
  }
  if (frozen()) return;
  if (!ws.night && chap().dayTime) { ws.clock -= dt; if (ws.clock <= 0) { ws.clock = 0; ws.night = 1; ev('dusk'); pushWs(); } }
  simZ(dt);
  if (ot.bot) simBot(ot, me, dt);
  var steps = [me, ot];
  steps.forEach(function (p) {
    var o = p === me ? ot : me;
    if (p.down) {
      var help = !o.down && o.hold === 'rev' && Math.hypot(o.x - p.x, o.z - p.z) < 2.6;
      p.rev = help ? p.rev + dt : 0; if (!help) p.bleed -= dt;
      if (p.rev >= 2.6) { p.down = 0; p.hp = 45; ev('heal', p.k); }
    }
  });
  if ((me.down && ot.down) || (me.down && me.bleed <= 0) || (ot.down && ot.bleed <= 0)) { ws.dead = 4.5; Snd.play('sting'); pushWs(); return; }
  if (s.t === 'lever') {
    var ok = (me.hold === s.a && ot.hold === s.b) || (me.hold === s.b && ot.hold === s.a);
    ws.sub.p = ok ? (ws.sub.p || 0) + dt / 2.5 : Math.max(0, (ws.sub.p || 0) - dt); if (ws.sub.p >= 1) { noise(me.x, me.z, 16); ev('open'); advance(); }
  } else if (s.t === 'both') { if (!me.down && !ot.down && near(me, s.at, 3) && near(ot, s.at, 3)) advance(); }
  else if (s.t === 'survive') { if ((!me.down && near(me, s.at, 7.4)) || (!ot.down && near(ot, s.at, 7.4))) ws.sub.t -= dt; if (ws.sub.t <= 0) advance(); }
  else if (s.t === 'scare') { ws.sub.t -= dt; if (ws.sub.t <= 0) advance(); }
}
function respawn() {
  var ws = G.ws; ws.dead = 0; ws.tp++; ws.inv.bandage = Math.max(1, ws.inv.bandage); ws.inv.bottle = Math.max(1, ws.inv.bottle);
  G.Z = []; var i = ws.step, c = ws.cp; setStepKeep(i, c);
}
function setStepKeep(i, c) { G.placed = false; setStep(i); G.ws.cp = c; G.placed = true; }

/* Robot : suit, se bat, releve, tient l'autre levier */
function simBot(b, m, dt) {
  var s = step(), g = G.grid, tx = m.x, tz = m.z, stop = 2.3, hold = '', near1 = null, nd = 2.4;
  if (b.down) { b.a = 4; b.hold = ''; b.sp = 0; return; }
  if (b.hp < 100 && G.t - (b.hurtAt || 0) > 6) b.hp = Math.min(100, b.hp + dt * 4);
  G.Z.forEach(function (z) { if (z.hp > 0) { var d = Math.hypot(z.x - b.x, z.z - b.z); if (d < nd && (z.mem > 0 || d < 1.4)) { nd = d; near1 = z; } } });
  if (m.down) { stop = 1; if (Math.hypot(m.x - b.x, m.z - b.z) < 2) hold = 'rev'; }
  else if (s.t === 'lever') {
    var mine = near(m, s.a, 4) ? s.b : near(m, s.b, 4) ? s.a : '';
    if (mine) { var q = g.pts[mine]; tx = q.x; tz = q.z; stop = 0.9; if (G.botL !== G.stepSeen) { G.botL = G.stepSeen; botSay(null, 'botLever', ''); } if (near(b, mine, 2)) hold = mine; else if (g.dist(b.x, b.z, q.x, q.z) > 60 && !visible(b)) { b.x = q.x; b.z = q.z; } }
  } else if (s.t === 'both' && near(m, s.at, 6)) { tx = g.pts[s.at].x; tz = g.pts[s.at].z; stop = 1.2; }
  var d = Math.hypot(tx - b.x, tz - b.z), v = 0;
  if (near1 && !hold) { b.yaw = Math.atan2(near1.x - b.x, near1.z - b.z); if (b.cd <= G.t) { b.cd = G.t + 0.85; melee(b, b.k, b.yaw); } }
  else if (d > stop || !g.los(b.x, b.z, tx, tz)) {
    v = d > 7 ? 4.9 : m.cr && d < 5 ? 1.7 : d > 4 ? 3.6 : 2.7;
    var n = g.next(b, tx, tz); if (n) { var a = Math.atan2(n.x - b.x, n.z - b.z); b.yaw += angd(b.yaw, a) * Math.min(1, dt * 9); g.move(b, Math.sin(a) * v * dt, Math.cos(a) * v * dt); } else v = 0;
  } else b.yaw += angd(b.yaw, m.yaw) * Math.min(1, dt * 2);
  if (!hold && s.t !== 'lever' && d > 30 && !visible(b)) { b.x = m.x - Math.sin(m.yaw) * 1.2; b.z = m.z - Math.cos(m.yaw) * 1.2; if (g.solid(b.x, b.z)) { b.x = m.x; b.z = m.z; } }
  b.cr = m.cr && v < 2.8; b.sp = v; b.a = b.cr ? 3 : v > 3.5 ? 2 : v ? 1 : 0; b.hold = hold; b.nz = b.cr ? 1 : v > 3.5 ? 5 : v ? 2.5 : 0; b.lamp = m.lamp;
}
function visible(b) { var p = G.P[G.me]; return Math.hypot(b.x - p.x, b.z - p.z) < 26 && G.grid.los(p.x, p.z, b.x, b.z, true); }
function botSay(txt, key, extra) { addChat(false, (txt || L(key)) + (extra ? ' ' + extra : '')); }

/* ================= RESEAU ================= */
function packZ() { return G.Z.map(function (z) { return [z.id, r2(z.x), r2(z.z), r2(z.yaw % 6.2832), z.a, z.ty, z.sd, z.mem > 0 ? 1 : 0, r2(z.sp || 0)]; }); }
function packP(p) { return [r2(p.x), r2(p.z), r2(p.yaw % 6.2832), p.a, Math.ceil(p.hp), (p.down ? 1 : 0) | (p.lamp ? 2 : 0) | (p.cr ? 4 : 0), r2(p.sp), p.hold, r2(p.bleed), r2(p.rev), r2(p.nz)]; }
var sendT = 0;
function netTick(dt) {
  if (!Net.linked) return;
  sendT -= dt; if (sendT > 0) return;
  sendT = Net.mode === 'direct' ? 1 / 14 : 1 / 8;
  if (G.host) {
    var ws = G.ws; Net.send({ t: 's', p: { A: packP(G.P.A), I: packP(G.P.I) }, z: packZ(), ack: G.gAck || 0, c: r2(ws.clock), st: ws.sub.t === undefined ? -1 : r2(ws.sub.t), sp: r2(ws.sub.p || 0) });
    if (Date.now() - lastW > 3000) { lastW = Date.now(); Net.send({ t: 'w', w: ws }); }
  } else {
    var p = G.P[G.me]; Net.send({ t: 'i', p: packP(p), tp: G.tpSeen });
    G.acts.forEach(function (a) { if (Date.now() - a.at > 600) { a.at = Date.now(); Net.send({ t: 'a', a: a }); } });
  }
}
function okN(v) { return typeof v === 'number' && isFinite(v); }
Net.onmsg = function (m) {
  if (m.t === 'hello' && Net.isHost) {
    Net.pName = String(m.name || '').slice(0, 14);
    Net.send({ t: 'wel', role: other(G.on ? G.me : opt.hero), name: opt.nick, lob: lobbyInfo(), pos: G.on ? packP(G.P[other(G.me)]) : null, w: G.on ? G.ws : null });
    if (G.on) { var p = G.P[other(G.me)]; if (p.bot) { p.bot = false; p.free = 1; toast(L('backOn')); } G.gAck = 0; } lobbyUi(); return;
  }
  if (m.t === 'wel' && !Net.isHost) { G.me = m.role === 'A' ? 'A' : 'I'; Net.pName = String(m.name || '').slice(0, 14); lobby.info = m.lob; if (m.w) enterGuest(m.w, m.pos); lobbyUi(); return; }
  if (m.t === 'full') { lobby.full = true; lobbyUi(); return; }
  if (m.t === 'lob' && !Net.isHost) { lobby.info = m.lob; G.me = m.lob.guest; lobbyUi(); return; }
  if (m.t === 'c') { if (typeof m.x === 'string') addChat(false, m.x.slice(0, 160)); else if (m.q >= 0 && m.q < 6) addChat(false, L('q' + (m.q | 0))); return; }
  if (m.t === 'v') { Mic.play(m.r, m.d); return; }
  if (m.t === 'bye') { if (G.on) dropped(true); return; }
  if (G.host) {
    if (!G.on) return;
    var k = other(G.me), q = G.P[k];
    if (m.t === 'i' && Array.isArray(m.p) && !q.bot) {
      if (m.tp !== G.ws.tp) return;
      var a = m.p, now = Date.now(), el = Math.min(1.5, (now - (q.seen || now)) / 1000) + 0.35; q.seen = now;
      if (okN(a[0]) && okN(a[1]) && okN(a[2])) {
        var far = Math.hypot(a[0] - q.x, a[1] - q.z);
        if (q.free || (far < 6 * el + 1.5 && !G.grid.solid(a[0], a[1]))) { q.x = a[0]; q.z = a[1]; q.free = 0; } else if (far > 9) q.free = 1;
        q.yaw = a[2];
      }
      q.a = a[3] | 0; q.lamp = !!(a[5] & 2); q.cr = !!(a[5] & 4); q.sp = okN(a[6]) ? a[6] : 0; q.hold = typeof a[7] === 'string' ? a[7].slice(0, 3) : ''; q.nz = okN(a[10]) ? clamp(a[10], 0, 24) : 0;
      if (q.down) { q.a = 4; q.hold = ''; }
    } else if (m.t === 'a' && m.a && m.a.q > (G.gAck || 0)) { G.gAck = m.a.q; doAct(k, m.a); }
    return;
  }
  if (m.t === 'w' && m.w) { if (!G.on) enterGuest(m.w, null); else if (m.w.rev !== G.ws.rev || m.w.ch !== G.ws.ch) { G.ws = m.w; applyWs(); } return; }
  if (!G.on) return;
  if (m.t === 'e') { doEv(m.e); return; }
  if (m.t === 's') {
    G.ws.clock = m.c; if (m.st >= 0) G.ws.sub.t = m.st; G.ws.sub.p = m.sp;
    G.acts = G.acts.filter(function (x) { return x.q > m.ack; });
    ['A', 'I'].forEach(function (c) {
      var s = m.p[c], o = G.P[c]; o.hp = s[4]; o.down = s[5] & 1; o.bleed = s[8]; o.rev = s[9];
      if (c !== G.me) { o.x = s[0]; o.z = s[1]; o.yaw = s[2]; o.a = s[3]; o.lamp = !!(s[5] & 2); o.cr = !!(s[5] & 4); o.sp = s[6]; o.hold = s[7]; }
    });
    G.Z = m.z.map(function (z) { return { id: z[0], x: z[1], z: z[2], yaw: z[3], a: z[4], ty: z[5], sd: z[6], mem: z[7], sp: z[8], hp: z[4] === 5 ? 0 : 60 }; });
  }
};
function enterGuest(w, pos) {
  G.host = false; clearTimeout(lostT);
  if (!G.on) begin(w, false); else { G.ws = w; applyWs(); }
  G.aseq = 0; G.acts = [];
  if (pos) { var p = G.P[G.me]; p.x = p.rx = pos[0]; p.z = p.rz = pos[1]; }
}
var lostT = 0;
Net.onlink = function (v) {
  if (v) { if (G.on && !G.host) toast(L('backOn')); lobbyUi(); return; }
  lobbyUi(); if (G.on && !G.solo) dropped(false);
};
function dropped(left) {
  if (G.host) { var p = G.P[other(G.me)]; if (!p.bot) { p.bot = true; p.hold = ''; toast(L('lost')); } return; }
  toast(L('lostHost')); clearTimeout(lostT);
  lostT = setTimeout(function check() {
    if (!G.on || G.host || (Net.linked && !left)) return;
    if (!left && Date.now() - (Net.hostSeen || 0) < 5000) { lostT = setTimeout(check, 3000); return; }
    takeOver();
  }, left ? 300 : 4000);
}
/* L'invite devient hote et garde la partie ouverte sous le meme code */
function takeOver() {
  var e = Net.epoch + 1, code = Net.code; G.host = true;
  G.Z = G.Z.map(function (z) { return { id: z.id, x: z.x, z: z.z, yaw: z.yaw, ty: z.ty, sd: z.sd, hp: z.a === 5 ? 0 : [100, 65, 170][z.ty], dead: 9, a: z.a, mem: 0, stun: 0, wt: 0, atk: 0, cd: 0, gr: 4 }; });
  zid = 1 + G.Z.reduce(function (a, z) { return Math.max(a, z.id); }, 0);
  G.P[other(G.me)].bot = true; G.gAck = 0; Net.start(code, true, opt.nick, e); toast(L('takeover')); pushWs(); save();
}
Net.onrival = function (e) { var c = Net.code; G.host = false; Net.start(c, false, opt.nick, e); if (G.on) toast(L('lostHost')); };

/* ================= COMMANDES ================= */
var keys = {}, joy = { x: 0, y: 0, id: null }, look = { id: null }, useDown = false, useK = 0;
var stick = $('stick'), knob = stick.firstElementChild;
stick.addEventListener('pointerdown', function (e) { joy.id = e.pointerId; stick.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault(); });
stick.addEventListener('pointermove', function (e) { if (e.pointerId === joy.id) joyMove(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { stick.addEventListener(n, function (e) { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; } }); });
function joyMove(e) { var r = stick.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / 50, y = (e.clientY - r.top - r.height / 2) / 50, l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = -y; knob.style.transform = 'translate(' + x * 40 + 'px,' + y * 40 + 'px)'; }
var lk = $('look');
lk.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'mouse') { if (document.pointerLockElement !== lk && lk.requestPointerLock) { try { var q = lk.requestPointerLock(); if (q && q.catch) q.catch(function () { /* refuse par le navigateur */ }); } catch (x) { /* non gere */ } } else if (e.button === 0) doHit(); else if (e.button === 2) shoot(); }
  look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; try { lk.setPointerCapture(e.pointerId); } catch (x) { /* pointeur deja libere */ }
});
lk.addEventListener('pointermove', function (e) {
  var dx, dy; if (document.pointerLockElement === lk) { dx = e.movementX * 0.55; dy = e.movementY * 0.55; } else { if (e.pointerId !== look.id) return; dx = e.clientX - look.x; dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; }
  G.yaw -= dx * 0.0062 * opt.sens; G.pitch = clamp(G.pitch + dy * 0.0042 * opt.sens, -0.35, 0.75);
});
['pointerup', 'pointercancel'].forEach(function (n) { lk.addEventListener(n, function (e) { if (e.pointerId === look.id) look.id = null; }); });
addEventListener('contextmenu', function (e) { e.preventDefault(); });
function tap(id, f) { $(id).addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); Snd.unlock(); f(); }); $(id).addEventListener('click', function (e) { if (e.detail === 0) f(); }); }
tap('aHit', doHit); tap('aCr', toggleCr); tap('aLamp', toggleLamp); tap('aBot', bottle); tap('aGun', shoot); tap('aHeal', heal);
$('btUse').addEventListener('pointerdown', function (e) { e.preventDefault(); useDown = true; try { this.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } useTap(); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { $('btUse').addEventListener(n, function () { useDown = false; }); });
function canAct() { var p = G.P[G.me]; return G.on && !frozen() && !p.down; }
function doHit() {
  if (!canAct() || (G.hitCd || 0) > G.t) return; G.hitCd = G.t + 0.45;
  var p = G.P[G.me], b = null, bd = 2.7; G.Z.forEach(function (z) { if (z.hp <= 0) return; var d = Math.hypot(z.x - p.x, z.z - p.z); if (d < bd && (d < 1.4 || Math.abs(angd(G.yaw, Math.atan2(z.x - p.x, z.z - p.z))) < 1.3)) { bd = d; b = z; } });
  p.yaw = b ? Math.atan2(b.x - p.x, b.z - p.z) : G.yaw; p.yl = G.t + 0.4; if (models[G.me]) models[G.me].hitT = 0.35; Snd.play('swing'); act({ k: 'hit', y: r2(p.yaw) });
}
function toggleCr() { G.cr = !G.cr; $('aCr').classList.toggle('on', G.cr); }
function toggleLamp() { G.lamp = !G.lamp; $('aLamp').classList.toggle('on', G.lamp); Snd.play('click'); }
function bottle() { if (canAct() && G.ws.inv.bottle > 0) act({ k: 'throw', y: r2(G.yaw) }); }
function shoot() { if (canAct() && G.ws.inv.ammo > 0) { var p = G.P[G.me]; p.yaw = G.yaw; p.yl = G.t + 0.4; act({ k: 'shoot', y: r2(aim()) }); } }
/* aide a la visee legere */
function aim() { var p = G.P[G.me], b = G.yaw, bd = 0.2; G.Z.forEach(function (z) { if (z.hp <= 0) return; var a = Math.atan2(z.x - p.x, z.z - p.z), d = Math.abs(angd(G.yaw, a)); if (d < bd && G.grid.los(p.x, p.z, z.x, z.z, true)) { bd = d; b = a; } }); return b; }
function heal() { if (canAct() && G.ws.inv.bandage > 0 && G.P[G.me].hp < 100) act({ k: 'heal' }); }

addEventListener('keydown', function (e) {
  if (!G.on) return; var ae = document.activeElement;
  if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'SELECT')) { if (e.key === 'Escape') { ae.blur(); $('chat').hidden = true; } return; }
  document.body.classList.add('pc');
  if (!$('pad').hidden) { if (/^\d$/.test(e.key)) padKey(e.key); if (e.key === 'Escape') closePad(); return; }
  if (e.repeat) return; keys[e.code] = 1;
  if (!$('dlg').hidden && !$('dN').hidden && (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter')) { e.preventDefault(); $('dN').onclick(); return; }
  switch (e.code) { case 'KeyC': toggleCr(); break; case 'KeyF': toggleLamp(); break; case 'KeyG': bottle(); break; case 'KeyR': shoot(); break; case 'KeyH': heal(); break; case 'KeyV': toggleMic(); break; case 'KeyE': useDown = true; useTap(); break; case 'Space': doHit(); break; case 'Enter': e.preventDefault(); openChat(true); break; case 'Escape': case 'KeyP': openSet(true); break; }
});
addEventListener('keyup', function (e) { keys[e.code] = 0; if (e.code === 'KeyE') useDown = false; });
addEventListener('blur', function () { keys = {}; useDown = false; });

/* ce que fait le bouton d'action ici */
function usable() {
  if (!canAct()) return null;
  var p = G.P[G.me], o = G.P[other(G.me)], s = step(), ws = G.ws, g = G.grid, b = null, bd = 2.5;
  if (o.down && Math.hypot(o.rx - p.x, o.rz - p.z) < 2.3) return { k: 'rev', hold: 'rev', l: L('revive') };
  if (s.t === 'talk' && near(p, s.at, 3)) return { k: 'talk', l: L('talk') };
  if (s.t === 'code' && near(p, s.at, 2.4)) return { k: 'pad', l: L('use') };
  if (s.t === 'lever') { var q = near(p, s.a, 2.1) ? s.a : near(p, s.b, 2.1) ? s.b : ''; if (q) return { k: 'lev', hold: q, l: L('hold') }; }
  (s.items || []).forEach(function (t) { var d = Math.hypot(g.pts[t[0]].x - p.x, g.pts[t[0]].z - p.z); if (ws.got.indexOf(t[0]) < 0 && d < bd) { bd = d; b = t[0]; } });
  g.loot.forEach(function (t) { var d = Math.hypot(t.x - p.x, t.z - p.z); if (ws.loot.indexOf(t.id) < 0 && d < bd - 0.4) { bd = d; b = t.id; } });
  return b ? { k: 'take', i: b, l: L('take') } : null;
}
function useTap() { var u = usable(); if (!u) return; if (u.k === 'talk') act({ k: 'talk' }); else if (u.k === 'take') act({ k: 'take', i: u.i }); else if (u.k === 'pad') openPad(); }

/* ================= BOUCLE ================= */
function move(dt) {
  var p = G.P[G.me], fz = frozen() || G.paused, mx = joy.x, my = joy.y, g = G.grid;
  if (keys.KeyW || keys.KeyZ || keys.ArrowUp) my += 1; if (keys.KeyS || keys.ArrowDown) my -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1; if (keys.KeyA || keys.KeyQ || keys.ArrowLeft) mx -= 1;
  var l = Math.hypot(mx, my), run = joy.id !== null ? l > 0.93 : !!(keys.ShiftLeft || keys.ShiftRight); if (l > 1) { mx /= l; my /= l; l = 1; }
  p.lamp = G.lamp; p.cr = G.cr; p.hold = '';
  if (fz || p.down || !$('pad').hidden) { p.sp = 0; p.a = p.down ? 4 : 0; p.nz = 0; stepN = 0; return; }
  var u = usable(); if (useDown && u && u.hold) { p.hold = u.hold; l = 0; }
  if (l > 0.12) {
    var v = G.cr ? 1.6 : run ? 4.75 : 1.2 + 1.7 * l, dx = Math.sin(G.yaw) * my - Math.cos(G.yaw) * mx, dz = Math.cos(G.yaw) * my + Math.sin(G.yaw) * mx;
    if (!(p.yl > G.t)) p.yaw += angd(p.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 12);
    var ox = p.x, oz = p.z; g.move(p, dx * v * dt, dz * v * dt); var real = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, 0.001);
    p.sp = Math.min(v, real); p.a = G.cr ? 3 : run ? 2 : 1; p.nz = p.sp < 0.3 ? 0 : G.cr ? 1.3 : run ? 13 : 5;
    stepN += p.sp * dt; if (stepN > (run ? 1.7 : 1.15)) { stepN = 0; Snd.play('step', G.cr ? 0.25 : run ? 1.2 : 0.7); }
  } else { p.sp = 0; p.a = G.cr ? 3 : 0; p.nz = 0; }
  if (Mic.on && opt.vn && Mic.level > 0.05) p.nz = Math.max(p.nz, 4 + Mic.level * 18);
}
var stepN = 0, last = 0, hudT = 0, beatT = 0, warnT = 14;
function frame(now) {
  requestAnimationFrame(frame);
  var dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now;
  if (!glOK) return;
  if (!G.on) { menuCam(now); ren.render(scene, cam); return; }
  tick(dt); draw(dt); ren.render(scene, cam);
  fpsT += dt; fpsN++; if (fpsT > 3) { var f = fpsN / fpsT; G.fps = f; fpsT = fpsN = 0; if (f < 27 && ratio > 0.6) { ratio = Math.max(0.6, ratio * 0.84); resize(); } }
}
function tick(dt) {
  G.t += dt; move(dt);
  if (G.host && !(G.paused && G.solo)) simHost(dt);
  netTick(dt);
  hudT -= dt; if (hudT <= 0) { hudT = 0.1; hud(); }
  voices(dt);
}
G.tick = tick;
/* si l'ecran de l'hote est cache, la partie continue doucement pour l'invite */
setInterval(function () { if (document.hidden && G.on && G.host && !G.solo) { for (var i = 0; i < 4; i++) tick(0.0625); } }, 250);

function draw(dt) {
  var me = G.P[G.me], k, s = 1 - Math.exp(-dt * 13);
  ['A', 'I'].forEach(function (c) {
    var p = G.P[c], m = models[c], q = c === G.me ? 1 : s;
    if (Math.hypot(p.x - p.rx, p.z - p.rz) > 6) q = 1;
    p.rx += (p.x - p.rx) * q; p.rz += (p.z - p.rz) * q; p.ryaw += angd(p.ryaw, p.yaw) * (c === G.me ? 1 : s);
    m.position.set(p.rx, 0, p.rz); m.rotation.y = p.ryaw; World.animate(m, dt, p.down ? 4 : p.a, p.sp, p.lamp);
    var sp = spots[c], yw = c === G.me ? G.yaw : p.ryaw, on = p.lamp && !p.down; sp.intensity = on ? (G.ws.night ? 34 : 8) * (Math.random() < 0.012 ? 0.3 : 1) : 0;
    sp.position.set(p.rx + Math.sin(yw) * 0.4, 1.45, p.rz + Math.cos(yw) * 0.4); sp.target.position.set(p.rx + Math.sin(yw) * 9, c === G.me ? 1.2 - G.pitch * 6 : 0.7, p.rz + Math.cos(yw) * 9);
  });
  var seen = {};
  G.Z.forEach(function (z) {
    seen[z.id] = 1; var o = zm[z.id];
    if (!o) { o = zm[z.id] = { m: World.human('Z' + z.ty, z.sd + 1), x: z.x, z: z.z, y: z.yaw, fl: 0 }; dyn.add(o.m); }
    o.x += (z.x - o.x) * s; o.z += (z.z - o.z) * s; o.y += angd(o.y, z.yaw) * s; o.m.position.set(o.x, 0, o.z); o.m.rotation.y = o.y;
    o.m.visible = Math.hypot(o.x - me.x, o.z - me.z) < 45; if (o.m.visible) World.animate(o.m, dt, z.a, z.sp || 0);
    if (z.a === 5 && !o.dead) { o.dead = 1; splat(o.x, o.z, 2.2); splat(o.x + 0.4, o.z - 0.3, 1.5); }
  });
  for (k in zm) if (!seen[k]) { dyn.remove(zm[k].m); disposeM(zm[k].m); delete zm[k]; }
  if (npc) { World.animate(npc, dt, 0, 0); npc.rotation.y += angd(npc.rotation.y, Math.atan2(me.x - npc.position.x, me.z - npc.position.z)) * s * 0.3; }
  for (k in itemM) if (itemM[k].visible && itemM[k].spin) { itemM[k].spin.rotation.y += dt * 1.4; itemM[k].spin.position.y = 0.35 + Math.sin(G.t * 2 + k.charCodeAt(0)) * 0.06; }
  flash.intensity *= Math.exp(-dt * 18);
  shots = shots.filter(function (h) { h.t += dt / 0.65; var t = Math.min(1, h.t); h.m.position.set(h.x + (h.tx - h.x) * t, 1.2 + Math.sin(t * Math.PI) * 1.8 - t * 1.2, h.z + (h.tz - h.z) * t); h.m.rotation.x += dt * 9; if (h.t >= 1) { dyn.remove(h.m); return false; } return true; });
  for (var i = 0; i < 70; i++) { var a = partA[i]; if (a) { a.vy -= 12 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; if (a.y < 0.03) { partA.splice(i, 1); parts.setMatrixAt(i, HID); } else { MX.makeTranslation(a.x, a.y, a.z); parts.setMatrixAt(i, MX); } } else parts.setMatrixAt(i, HID); } parts.instanceMatrix.needsUpdate = true;
  /* camera derriere l'epaule, qui ne traverse pas les murs */
  var g = G.grid, dlg = talkCam(), yw2 = G.yaw, dd = 3.5, hgt = (me.cr ? 1.25 : 1.62) - (me.down ? 0.7 : 0), sx = -Math.cos(yw2) * 0.55, sz = Math.sin(yw2) * 0.55;
  if (g.tallC(Math.floor((me.x + sx * 1.6) / CS), Math.floor((me.z + sz * 1.6) / CS))) { sx *= 0.2; sz *= 0.2; }
  var bx = me.x + sx, bz = me.z + sz, cp = Math.cos(G.pitch), d = 0.3; while (d < dd && !hitTall(bx - Math.sin(yw2) * cp * (d + 0.25), bz - Math.cos(yw2) * cp * (d + 0.25))) d += 0.12;
  G.cd = G.cd === undefined ? d : d < G.cd ? d : G.cd + (d - G.cd) * Math.min(1, dt * 5);
  var cy = clamp(hgt + Math.sin(G.pitch) * G.cd + 0.12, 0.35, root.th.inside ? root.th.h[0] - 0.25 : 9);
  if (dlg) { V1.set(dlg.cx, 1.75, dlg.cz); cam.position.lerp(V1, Math.min(1, dt * 3)); V2.set(dlg.x, dlg.h, dlg.z); G.lk = (G.lk || V2.clone()).lerp(V2, Math.min(1, dt * 4)); cam.lookAt(G.lk); }
  else { cam.position.set(bx - Math.sin(yw2) * cp * G.cd, cy, bz - Math.cos(yw2) * cp * G.cd); G.lk = V2.set(bx + Math.sin(yw2) * 6, hgt - Math.sin(G.pitch) * 5, bz + Math.cos(yw2) * 6).clone(); cam.lookAt(G.lk); }
  models[G.me].visible = G.cd > 0.75 || !!dlg; var pm = models[other(G.me)].position; models[other(G.me)].visible = Math.hypot(pm.x - cam.position.x, pm.z - cam.position.z) > 1;
  if (shake > 0) { shake = Math.max(0, shake - dt); cam.position.x += (Math.random() - 0.5) * shake * 0.35; cam.position.y += (Math.random() - 0.5) * shake * 0.35; }
  if (ren.shadowMap.enabled || G.t < 1) { sun.position.set(me.x + 12, 24, me.z + 8); sun.target.position.set(me.x, 0, me.z); }
  G.pain = Math.max(0, (G.pain || 0) - dt * 1.5); $('blood').style.opacity = clamp(G.pain * 0.8 + (me.hp < 40 ? (40 - me.hp) / 55 : 0), 0, 1);
}
function hitTall(x, z) { return G.grid.tallC(Math.floor(x / CS), Math.floor(z / CS)); }
/* cadrage des dialogues : on voit la personne qui parle */
function talkCam() {
  var ws = G.ws, s = step(); if (!npc || ws.end || !((s.t === 'talk' && ws.dlg >= 0) || s.t === 'choice')) return null; if (s.id === 'final') return null;
  var n = npc.position, m = G.P[G.me], a = Math.atan2(m.x - n.x, m.z - n.z), r = 2.3; while (r > 0.9 && hitTall(n.x + Math.sin(a + 0.35) * (r + 0.3), n.z + Math.cos(a + 0.35) * (r + 0.3))) r -= 0.2;
  return { x: n.x, z: n.z, h: 1.42 * (npc.scale.x || 1), cx: n.x + Math.sin(a + 0.35) * r, cz: n.z + Math.cos(a + 0.35) * r };
}
var mc = null;
function menuCam(now) {
  if (!mc) { var ch = CH[0]; G.grid = World.parse(ch); root = World.build(G.grid, ch.theme); scene.add(root); dyn = new THREE.Group(); scene.add(dyn); G.ws = { night: 1 }; light(); G.ws = null; G.loaded = -1; mc = []; [[14, 9, 0], [12.6, 12, 1], [14.2, 14, 0]].forEach(function (p, i) { var h = World.human('Z' + p[2], i * 31 + 4); h.position.set(p[0] * CS, 0, p[1] * CS); h.rotation.y = i - 0.6; dyn.add(h); mc.push(h); }); for (var i = 0; i < 180; i++) decals.setMatrixAt(i, HID); }
  var t = now / 1000; mc.forEach(function (h) { World.animate(h, 0.016, 0, 0); });
  cam.position.set(13.5 * CS + Math.sin(t * 0.13) * 1.2, 1.7, 3.6 * CS); cam.lookAt(13.6 * CS + Math.sin(t * 0.09), 1.5, 14 * CS);
  spots.A.intensity = Math.sin(t * 9) > 0.96 ? 8 : 60; spots.A.position.set(13.5 * CS, 2, 5 * CS); spots.A.target.position.set(13.7 * CS, 0.9, 13 * CS); spots.I.intensity = 0;
}

/* ================= INTERFACE ================= */
function mmss(t) { t = Math.max(0, Math.ceil(t)); return ('0' + (t / 60 | 0)).slice(-2) + ':' + ('0' + t % 60).slice(-2); }
function ltr(s) { return '\u2066' + s + '\u2069'; }
function half(k) { var c = G.ws.code; return c.length < 4 ? '' : k === 'A' ? c[0] + ' ' + c[1] + ' _ _' : '_ _ ' + c[2] + ' ' + c[3]; }
function txt(id, v) { var e = $(id); if (e.textContent !== v) e.textContent = v; }
function hud() {
  var ws = G.ws, me = G.P[G.me], o = G.P[other(G.me)], s = step(), fz = frozen();
  txt('vMe', '' + Math.ceil(me.hp)); txt('vP', '' + Math.ceil(o.hp)); $('bMe').style.width = me.hp + '%'; $('bP').style.width = o.hp + '%';
  var c = s.t === 'survive' || s.t === 'scare' ? L('left') + ' ' + mmss(ws.sub.t || 0) : ws.night ? (chap().dayTime ? L('night') : L('under')) : L('day') + ' ' + mmss(ws.clock); txt('clock', c);
  txt('goal', fz ? '' : P(s.o) + (s.items && s.items.length > 1 ? ' (' + ws.got.length + '/' + s.items.length + ')' : ''));
  var h = s.t === 'code' && !fz ? half(G.me) : ''; $('half').hidden = !h; if (h && $('half').dataset.v !== h + I18N.l) { $('half').dataset.v = h + I18N.l; $('half').textContent = L('half'); var b = document.createElement('b'); b.textContent = h; $('half').appendChild(b); }
  var n = Math.min(5, Math.ceil(me.nz / 3.4)), hunt = G.Z.some(function (z) { return z.mem > 0 && z.hp > 0; }), close = 99; G.Z.forEach(function (z) { if (z.hp > 0) close = Math.min(close, Math.hypot(z.x - me.x, z.z - me.z)); });
  for (var i = 0; i < 5; i++) $('nz').children[i].className = i < n ? 'on' : ''; $('nz').className = n > 3 ? 'hot' : ''; txt('nzT', hunt ? L('hunted') : close < 13 ? L('heard') : '');
  $('aBot').innerHTML = ''; $('aBot').append(L('bottle'), document.createElement('br'), '×' + ws.inv.bottle); $('aBot').className = ws.inv.bottle ? '' : 'none';
  $('aGun').hidden = ws.inv.ammo < 1; txt('aGun', L('shoot') + ' ×' + ws.inv.ammo); $('aHeal').hidden = !(ws.inv.bandage > 0 && me.hp < 90 && !me.down); txt('aHeal', L('heal') + ' ×' + ws.inv.bandage);
  var u = usable(); $('btUse').hidden = !u; if (u) { txt('btUse', u.l); $('btUse').style.setProperty('--k', u.k === 'rev' ? o.rev / 2.6 : u.k === 'lev' ? clamp(ws.sub.p || 0, 0, 1) : 0); } else useDown = useDown && !!keys.KeyE;
  $('downed').hidden = !me.down || !!ws.dead; if (me.down) { $('downed').children[0].textContent = L('downYou') + ' ' + mmss(me.bleed); $('downed').children[1].textContent = L('downHelp'); }
  $('btMic').className = 'rnd' + (Mic.on ? ' on' : '') + (Mic.on && Mic.level > 0.1 ? ' hot' : '');
  if (!G.solo) { txt('link', Net.linked ? L(Net.mode === 'direct' ? 'direct' : 'relay') : L('off')); $('link').style.color = Net.linked ? '#bfe3ee' : '#ff9a84'; } else txt('link', '');
  $('stick').style.visibility = $('acts').style.visibility = $('noise').style.visibility = fz ? 'hidden' : '';
  Mic.relay = Net.mode !== 'direct';
  if (s.t === 'choice' && ws.sub.r === undefined) dialog();
  minimap(); beatT -= 0.1; if (close < 7 && !fz && beatT <= 0) { beatT = close < 3.5 ? 0.55 : 1; Snd.play('beat', close < 3.5 ? 0.8 : 0.4); }
}
var base = null;
function drawBase() { var g = G.grid, q = 6; base = document.createElement('canvas'); base.width = g.w * q; base.height = g.h * q; var c = base.getContext('2d'); for (var y = 0; y < g.h; y++) for (var x = 0; x < g.w; x++) { var t = g.at(x, y); c.fillStyle = t === '#' ? '#0a1216' : 'cbtsd'.indexOf(t) >= 0 ? '#34474c' : t === 'r' ? '#6b7d80' : '#54686c'; c.fillRect(x * q, y * q, q, q); } }
function minimap() {
  var cv = $('map'), c = cv.getContext('2d'), p = G.P[G.me], o = G.P[other(G.me)], g = G.grid, k = 3.6, s = step(), ws = G.ws, R = 88;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 176, 176); if (!base) return; c.save(); c.translate(R, R); c.rotate(G.yaw + Math.PI); c.imageSmoothingEnabled = false;
  c.drawImage(base, -p.x * k, -p.z * k, g.w * CS * k, g.h * CS * k);
  function dot(x, z, col, r, sq, edge) { var dx = (x - p.x) * k, dz = (z - p.z) * k, l = Math.hypot(dx, dz); if (l > R - 9) { if (!edge) return; dx *= (R - 11) / l; dz *= (R - 11) / l; } c.fillStyle = col; c.beginPath(); if (sq) c.rect(dx - r, dz - r, r * 2, r * 2); else c.arc(dx, dz, r, 0, 7); c.fill(); }
  Object.keys(g.doors).forEach(function (d) { if (ws.doors.indexOf(d) < 0) g.doors[d].forEach(function (q) { dot((q[0] + 0.5) * CS, (q[1] + 0.5) * CS, '#c8402a', 5, 1); }); });
  if (!frozen()) {
    (s.items || []).forEach(function (t, i) { var mine = G.solo || o.bot || s.items.length < 2 || (i % 2 === 0) === (G.me === 'A'); if (mine && ws.got.indexOf(t[0]) < 0) dot(g.pts[t[0]].x, g.pts[t[0]].z, '#f0b45a', 7, 1, 1); });
    if (s.at) dot(g.pts[s.at].x, g.pts[s.at].z, '#f0b45a', 7, 1, 1); if (s.a) { dot(g.pts[s.a].x, g.pts[s.a].z, '#f0b45a', 7, 1, 1); dot(g.pts[s.b].x, g.pts[s.b].z, '#f0b45a', 7, 1, 1); }
  }
  G.Z.forEach(function (z) { if (z.hp > 0 && (z.mem > 0 || (z.sp || 0) > 1.5) && Math.hypot(z.x - p.x, z.z - p.z) < 20) dot(z.x, z.z, '#ff5138', 5); });
  dot(o.rx, o.rz, G.me === 'A' ? '#e8743f' : '#7fb4c4', 7, 0, 1); c.restore();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(R, R - 10); c.lineTo(R + 7, R + 8); c.lineTo(R, R + 4); c.lineTo(R - 7, R + 8); c.fill();
}

/* dialogues et choix */
var dlgKey = '';
function dialog() {
  var ws = G.ws, s = step(), el = $('dlg'), ln = lines(), ch = s.t === 'choice' && ws.sub.r === undefined && !ws.end;
  if (ws.over) { showEnd(); return; }
  if (!ch && !(ws.dlg >= 0 && ln[ws.dlg])) { el.hidden = true; dlgKey = ''; return; }
  if (document.pointerLockElement) document.exitPointerLock();
  el.hidden = false; $('chat').hidden = $('chat').hidden || !ch; closePad();
  var key = ws.ch + '.' + ws.step + '.' + ws.dlg + '.' + I18N.l + JSON.stringify(ws.votes) + ws.end + ws.sub.r;
  if (key !== dlgKey) {
    dlgKey = key; $('dT').textContent = ''; $('dO').textContent = ''; $('dN').hidden = ch;
    if (ch) {
      $('dT').textContent = P(s.q);
      s.opts.forEach(function (o, i) { var b = document.createElement('button'); b.textContent = P(o.x); if (ws.votes.A === i) b.classList.add('vA'); if (ws.votes.I === i) b.classList.add('vI'); b.onclick = function () { Snd.play('click'); act({ k: 'vote', o: i }); }; $('dO').appendChild(b); });
    } else {
      var l = ln[ws.dlg]; if (l[0] !== 'N') { var b = document.createElement('b'); b.textContent = P(STORY.NAMES[l[0]]); $('dT').appendChild(b); } $('dT').append(l[1 + I18N.l]);
      var di = ws.dlg, st = ws.step; $('dN').onclick = function () { Snd.play('click'); act({ k: 'next', i: di, s: st }); };
    }
  }
  $('dH').textContent = !ch ? '' : ws.votes.A !== undefined && ws.votes.I !== undefined ? L('agree') + ' ' + mmss(ws.sub.t || 0) : G.solo || G.P[other(G.me)].bot ? '' : L('voteBoth');
}
function showEnd() {
  if (!G.on) return; var ws = G.ws, e = STORY.ENDINGS[ws.end], f = store.get('ends', []); if (f.indexOf(ws.end) < 0) { f.push(ws.end); store.set('ends', f); }
  store.set('save', null); $('eT').textContent = P(e.title); $('eL').textContent = e.lines[e.lines.length - 1][1 + I18N.l]; $('eS').textContent = L('trust') + ' ' + ws.trust + '/5. ' + L('endCount') + ' ' + f.length + '/5'; toMenu('ending');
}
function showTitle() { var c = chap(), t = $('title'); txt('tiN', L('chapter') + ' ' + c.id); txt('tiT', P(c.title)); t.hidden = false; t.style.opacity = 1; clearTimeout(showTitle.t); showTitle.t = setTimeout(function () { t.style.opacity = 0; showTitle.t = setTimeout(function () { t.hidden = true; }, 1000); }, 2400); }
var wT = 0;
function whisper(s) { var e = $('whisper'); e.textContent = s; e.style.opacity = 1; Snd.play('whisper'); clearTimeout(wT); wT = setTimeout(function () { e.style.opacity = 0; }, 7500); }
/* les voix previennent un joueur du danger qui menace l'autre */
function voices(dt) {
  warnT -= dt; if (warnT > 0 || frozen() || G.solo) return; var k = other(G.me), o = G.P[k]; if (o.down) return;
  var z = G.Z.some(function (q) { var d = Math.hypot(q.x - o.x, q.z - o.z); return q.hp > 0 && d < 8 && d > 1.5 && Math.cos(angd(o.yaw, Math.atan2(q.x - o.x, q.z - o.z))) < -0.2; }); if (z) { warnT = 22; whisper(L('warn' + k)); } else warnT = 0.5;
}
var toT = 0;
function toast(s) { var e = $('toast'); e.textContent = s; e.style.opacity = 1; clearTimeout(toT); toT = setTimeout(function () { e.style.opacity = 0; }, 3600); }
function tutorial() { var pc = document.body.classList.contains('pc') || matchMedia('(pointer:fine)').matches, l = [L(pc ? 'tutPC' : 'tut'), L('tut2'), L('tut3')]; l.forEach(function (s, i) { setTimeout(function () { if (G.on && G.ws.ch === 1) toast(s); }, 9500 + i * 5000); }); }

/* clavier du code */
var padV = '';
for (var d0 = 1; d0 <= 10; d0++) (function (n) { var b = document.createElement('button'); b.textContent = n; b.onclick = function () { padKey('' + n); }; $('pdK').appendChild(b); })(d0 % 10);
function openPad() { padV = ''; if (document.pointerLockElement) document.exitPointerLock(); $('pad').hidden = false; $('pdH').textContent = L('half') + ' : ' + ltr(half(G.me)); padShow(); }
function closePad() { $('pad').hidden = true; }
function padShow() { $('pdV').textContent = (padV + '____').slice(0, 4); }
function padKey(n) { Snd.play('click'); padV += n; padShow(); if (padV.length >= 4) { var c = padV; padV = ''; setTimeout(function () { act({ k: 'code', c: c }); closePad(); }, 220); } }
$('pdX').onclick = closePad;

/* chat et voix */
function addChat(mine, s) {
  var d = document.createElement('div'); d.textContent = s; d.dir = 'auto'; if (mine) d.className = 'mine'; $('log').appendChild(d); while ($('log').children.length > 80) $('log').firstChild.remove(); $('log').scrollTop = 1e6;
  if (!mine) { if ($('chat').hidden) $('unread').hidden = false; var f = document.createElement('div'); f.dir = 'auto'; f.textContent = P(STORY.NAMES[other(G.me)]) + ': ' + s; $('feed').appendChild(f); while ($('feed').children.length > 3) $('feed').firstChild.remove(); setTimeout(function () { f.remove(); }, 7000); Snd.play('click'); }
}
function openChat(focus) { if (document.pointerLockElement) document.exitPointerLock(); $('chat').hidden = false; $('unread').hidden = true; $('chT').textContent = L('chat') + ' ' + P(STORY.NAMES[other(G.me)]); $('log').scrollTop = 1e6; if (focus) $('chI').focus(); }
$('btChat').onclick = function () { if ($('chat').hidden) openChat(false); else $('chat').hidden = true; }; $('chX').onclick = function () { $('chat').hidden = true; };
$('chF').onsubmit = function (e) { e.preventDefault(); var s = $('chI').value.trim(); if (!s) { $('chI').blur(); $('chat').hidden = true; return; } $('chI').value = ''; addChat(true, s); Net.send({ t: 'c', x: s }); if (document.body.classList.contains('pc')) { $('chI').blur(); $('chat').hidden = true; } };
for (var q0 = 0; q0 < 6; q0++) (function (q) { var b = document.createElement('button'); b.dataset.t = 'q' + q; b.onclick = function () { addChat(true, L('q' + q)); Net.send({ t: 'c', q: q }); if (G.host && G.P[other(G.me)].bot) setTimeout(function () { if (G.on) botSay(null, q === 0 || q === 4 ? 'q5' : 'q3', ''); }, 900); }; $('quick').appendChild(b); })(q0);
function toggleMic() { if (Mic.on) { Mic.stop(); toast(L('micOff')); return; } Mic.start().then(function () { toast(L('micOn')); }, function () { toast(L('micNo')); }); }
$('btMic').onclick = toggleMic;
Mic.onchunk = function (r, d) { if (G.on && Net.linked) Net.send({ t: 'v', r: r, d: d }); };

/* menus */
var lobby = { info: null, full: false, solo: false, ch: 1 };
function show(id) { ['home', 'lobby', 'how', 'ending'].forEach(function (k) { $(k).hidden = k !== id; }); $('menu').hidden = false; }
function home() {
  var s = store.get('save', null); $('mCont').hidden = !s; if (s) $('mCont').textContent = L('cont') + ' : ' + L('chapter') + ' ' + s.ws.ch; $('mNick').value = opt.nick; show('home');
}
function toMenu(p) {
  if (Net.linked) Net.send({ t: 'bye' }); setTimeout(function () { if (!G.on) Net.stop(); }, 300);
  G.on = false; Mic.stop(); Snd.quiet(); clearTimeout(lostT); ['hud', 'dlg', 'chat', 'pad', 'dead', 'title', 'set'].forEach(function (k) { $(k).hidden = true; }); $('blood').style.opacity = 0;
  wipeZ(); Object.keys(models).forEach(function (k) { scene.remove(models[k]); }); models = {}; if (root) scene.remove(root); if (dyn) scene.remove(dyn); root = dyn = npc = null; mc = null; G.loaded = -1;
  if (p === 'ending') show('ending'); else home();
}
function lobbyInfo() { return { ch: lobby.ch, lv: opt.lv, guest: other(opt.hero) }; }
function pushLobby() { lobbyUi(); if (Net.linked) Net.send({ t: 'lob', lob: lobbyInfo() }); }
function seg(id, list, cur, f) { var e = $(id); e.textContent = ''; list.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', o[0] === cur); if (o[0] === cur) b.className = 'on'; b.onclick = function () { Snd.unlock(); Snd.play('click'); f(o[0]); }; e.appendChild(b); }); }
function lobbyUi() {
  if ($('lobby').hidden) return; var host = lobby.solo || Net.isHost, N = STORY.NAMES;
  $('lbC').className = lobby.solo ? 'solo' : 'code'; $('lbC').textContent = lobby.solo ? L('solo') : Net.code; $('lbHost').hidden = !host; $('lbGuest').hidden = host || !Net.linked; $('lbS').hidden = lobby.solo || !host;
  $('lbW').textContent = lobby.solo ? '' : lobby.full && !Net.linked ? L('full') : Net.linked ? '' : host ? L('waiting') : lobby.slow ? L('noHost') : L('connecting');
  var mine = host ? opt.hero : G.me, pn = lobby.solo ? L('robot') : Net.linked ? (Net.pName || '...') : '...'; $('lbP').textContent = P(N[mine]) + ' : ' + (opt.nick || L('you')) + '\n' + P(N[other(mine)]) + ' : ' + pn;
  if (!Net.linked && !host) $('lbP').textContent = '';
  if (host) {
    seg('sHero', [['A', P(N.A)], ['I', P(N.I)]], opt.hero, function (v) { opt.hero = v; saveOpt(); if (Net.linked) Net.send({ t: 'lob', lob: lobbyInfo() }); lobbyUi(); });
    seg('sLv', [[0, L('l0')], [1, L('l1')], [2, L('l2')]], opt.lv, function (v) { opt.lv = v; saveOpt(); pushLobby(); });
    var u = store.get('unl', 1), sel = $('sCh'); sel.textContent = ''; CH.forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.disabled = c.id > u; o.textContent = c.id + '. ' + P(c.title) + (c.id > u ? ' (' + L('locked') + ')' : ''); sel.appendChild(o); }); sel.value = lobby.ch;
    $('lbGo').disabled = !lobby.solo && !Net.linked; $('lbGo').style.opacity = $('lbGo').disabled ? 0.45 : 1;
  }
}
$('sCh').onchange = function () { lobby.ch = +this.value; lobby.resume = null; pushLobby(); };
function openLobby(host, solo, code, resume) {
  Snd.unlock(); full(); lobby = { info: null, full: false, solo: solo, ch: resume ? resume.ws.ch : 1, resume: resume || null, slow: false };
  if (resume) opt.hero = resume.me; G.host = host || solo; show('lobby');
  if (!solo) { Net.start(code || Net.newCode(), host, opt.nick, 0); setTimeout(function () { lobby.slow = true; lobbyUi(); }, 14000); } lobbyUi();
}
$('mCreate').onclick = function () { openLobby(true, false); }; $('mSolo').onclick = function () { openLobby(true, true); };
$('mCont').onclick = function () { var s = store.get('save', null); if (!s) return; if (!s.code) { opt.hero = s.me; openLobby(true, true, '', s); } else openLobby(true, false, s.code, s); };
$('mJoin').onsubmit = function (e) { e.preventDefault(); var c = $('mCode').value.trim().toUpperCase(); if (/^[A-Z0-9]{4}$/.test(c)) { $('mCode').blur(); openLobby(false, false, c); } else $('mCode').focus(); };
$('mNick').onchange = function () { opt.nick = this.value.trim(); saveOpt(); };
$('lbX').onclick = function () { Net.stop(); home(); };
$('lbGo').onclick = function () {
  if (!lobby.solo && !Net.linked) return; Snd.unlock(); full(); G.host = true; G.me = opt.hero; G.gAck = 0;
  var r = lobby.resume, ws = r ? r.ws : freshWs(lobby.ch, opt.lv); if (!r && !CH[lobby.ch - 1].dayTime) ws.night = 1;
  /* un chapitre choisi seul : on garde les choix deja faits */
  if (!r && lobby.ch > 1) { ws.trust = Math.min(store.get('trust', 0), lobby.ch - 1); if (lobby.ch > 3) ws.inv.ammo = 4; }
  ws.lv = opt.lv; ws.tp++; ws.dead = 0; var cp = ws.cp; begin(ws, lobby.solo); G.placed = false; setStep(ws.step); if (ws.cp !== cp) ws.cp = cp; G.placed = true;
  if (Net.linked) Net.send({ t: 'w', w: ws });
};
$('lbS').onclick = function () {
  var b = RB_CONFIG.siteUrl || (/^https?:$/.test(location.protocol) && location.hostname !== 'appassets.androidplatform.net' ? location.origin + location.pathname : ''), s = L('inviteMsg') + ' ' + Net.code + (b ? '\n' + b + '?c=' + Net.code : '');
  if (window.AndroidApp && AndroidApp.share) return AndroidApp.share(s); if (navigator.share) return navigator.share({ text: s }).catch(function () { /* annule */ });
  if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { toast(L('copied')); }, function () { toast(Net.code); }); else toast(Net.code);
};
$('mHow').onclick = function () { show('how'); }; document.querySelectorAll('.bk').forEach(function (b) { b.onclick = home; }); $('eX').onclick = home;
$('mCode').oninput = function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };

function openSet(game) {
  G.paused = !!game; if (document.pointerLockElement) document.exitPointerLock(); $('set').hidden = false; $('seQ').hidden = !game; $('seN').hidden = !game || G.solo; $('seT').textContent = L(game ? 'pause' : 'settings'); $('seX').textContent = L(game ? 'resume' : 'close');
  seg('sLang', [[0, 'Français'], [1, 'English'], [2, 'العربية']], opt.lang, function (v) { opt.lang = v; setLang(v); saveOpt(); dlgKey = ''; if (G.on) { $('nMe').textContent = P(STORY.NAMES[G.me]); $('nP').textContent = P(STORY.NAMES[other(G.me)]); dialog(); } else home(); openSet(game); });
  seg('sGfx', [[0, L('g0')], [1, L('g1')], [2, L('g2')]], opt.gfx, function (v) { opt.gfx = v; saveOpt(); applyGfx(); openSet(game); });
  seg('sVN', [[1, L('yes')], [0, L('no')]], opt.vn, function (v) { opt.vn = v; saveOpt(); openSet(game); }); $('sVol').value = opt.vol; $('sSens').value = opt.sens;
}
$('sVol').oninput = function () { opt.vol = +this.value; Snd.setVol(opt.vol); saveOpt(); }; $('sSens').oninput = function () { opt.sens = +this.value; saveOpt(); };
$('seX').onclick = function () { $('set').hidden = true; G.paused = false; }; $('seQ').onclick = function () { save(); G.paused = false; toMenu(); };
$('mSet').onclick = function () { openSet(false); }; $('btPause').onclick = function () { openSet(true); };
/* bouton retour d'Android : renvoie true si le jeu s'en occupe */
window.onAndroidBack = function () {
  if (!$('set').hidden) { $('seX').onclick(); return true; } if (!$('pad').hidden) { closePad(); return true; } if (!$('chat').hidden) { $('chat').hidden = true; return true; }
  if (G.on) { openSet(true); return true; } if ($('home').hidden) { $('lbX').onclick(); return true; } return false;
};
function full() { if (window.AndroidApp || matchMedia('(pointer:fine)').matches) return; var e = document.documentElement; if (e.requestFullscreen && !document.fullscreenElement) e.requestFullscreen().then(function () { if (screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(function () { /* iPhone : pas de plein ecran */ }); }
document.addEventListener('visibilitychange', function () { if (!document.hidden && Snd.ready) Snd.unlock(); if (document.hidden && Mic.on) Mic.stop(); });
addEventListener('pointerdown', function () { Snd.unlock(); }, true);

/* demarrage */
setLang(opt.lang); Snd.vol = opt.vol; home();
if (!glOK) toast(L('noGL')); else { applyGfx(); requestAnimationFrame(frame); }
var qc = /[?&]c=([A-Za-z0-9]{4})\b/.exec(location.search); if (qc) $('mCode').value = qc[1].toUpperCase();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.AndroidApp) navigator.serviceWorker.register('sw.js').catch(function () { /* le site marche aussi sans */ });
G.dbg = { act: act, advance: advance, setStep: setStep, scene: scene };
})();
