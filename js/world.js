/* Decor 3D, collisions, chemins et personnages. Tout est construit par le code. */
(function () {
'use strict';
var CS = 2.4;                         /* taille d'une case en metres */
var World = window.World = { CS: CS };

World.rng = function (seed) {
  return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
};

var THEMES = {
  street:   { inside: 0, ground: 0x565c58, road: 0x35393a, wall: [0xa08a6e, 0x8d7a66, 0x9c9180, 0x7d6c5c], trim: 0x4d3a2c, day: 0xb9b49a, h: [5.5, 10] },
  hospital: { inside: 1, ground: 0x8d968f, road: 0x7a837c, wall: [0xaab8ae, 0xa2b1a8], trim: 0x4f7a78, day: 0x9fada3, h: [3.3, 3.3] },
  camp:     { inside: 0, ground: 0x7a7156, road: 0x4a4943, wall: [0x6d7055, 0x77785e, 0x5f6349], trim: 0x3a3b2c, day: 0xc9b98d, h: [3.6, 4.6] },
  village:  { inside: 0, ground: 0x65704a, road: 0x7c6b4e, wall: [0xb7a88b, 0xa7967a, 0xc0b49b], trim: 0x5e3d28, day: 0xb8bfae, h: [3.4, 5.2] },
  metro:    { inside: 1, ground: 0x4c5152, road: 0x26292b, wall: [0x6f7d7f, 0x66757a], trim: 0x9a5a2a, day: 0x2c3539, h: [3.6, 3.6] },
  lab:      { inside: 1, ground: 0x646d72, road: 0x565f64, wall: [0x8e9aa0, 0x87949b], trim: 0x8a2a22, day: 0x39454b, h: [3.5, 3.5] }
};

/* ---- assemblage : beaucoup de formes dans peu de maillages ---- */
var T = {};
function tpl(name) {
  if (T[name]) return T[name];
  var g;
  if (name === 'box') g = new THREE.BoxGeometry(1, 1, 1);
  else if (name === 'cyl') g = new THREE.CylinderGeometry(0.5, 0.5, 1, 7);
  else if (name === 'cone') g = new THREE.CylinderGeometry(0.32, 0.5, 1, 7);
  else if (name === 'ball') g = new THREE.IcosahedronGeometry(0.5, 1);
  else g = new THREE.PlaneGeometry(1, 1);
  if (g.index) g = g.toNonIndexed();
  return (T[name] = g);
}
var M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), N3 = new THREE.Matrix3(), COL = new THREE.Color();
function Build() { this.p = []; this.n = []; this.c = []; }
Build.prototype.add = function (shape, color, x, y, z, sx, sy, sz, ry, rx, rz) {
  var g = tpl(shape), P = g.attributes.position, N = g.attributes.normal, i;
  E.set(rx || 0, ry || 0, rz || 0); Q.setFromEuler(E);
  M.compose(V.set(x, y, z), Q, V2.set(sx, sy, sz)); N3.getNormalMatrix(M);
  COL.set(color);
  for (i = 0; i < P.count; i++) {
    V.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
    V.fromBufferAttribute(N, i).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
    this.c.push(COL.r, COL.g, COL.b);
  }
  return this;
};
Build.prototype.geo = function () {
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
  return g;
};
var mat = new THREE.MeshLambertMaterial({ vertexColors: true });
var glow = new THREE.MeshBasicMaterial({ vertexColors: true });
Build.prototype.mesh = function (m) { return new THREE.Mesh(this.geo(), m || mat); };
World.Build = Build; World.mat = mat;

function shade(c, k) { return new THREE.Color(c).multiplyScalar(k).getHex(); }

/* ---- grille ---- */
World.parse = function (ch) {
  var rows = ch.map, h = rows.length, w = 0, x, y;
  rows.forEach(function (r) { w = Math.max(w, r.length); });
  var g = { w: w, h: h, cell: [], pts: {}, zs: [], doors: {}, open: '', ch: ch, fields: {} };
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    var c = rows[y][x] || '#';
    g.cell.push(c);
    if (c === 'Z') g.zs.push({ x: (x + 0.5) * CS, z: (y + 0.5) * CS });
    else if (c >= 'A' && c <= 'Y') g.pts[c] = { x: (x + 0.5) * CS, z: (y + 0.5) * CS };
    else if (c >= '1' && c <= '4') (g.doors[c] = g.doors[c] || []).push([x, y]);
  }
  g.at = function (cx, cy) { return cx < 0 || cy < 0 || cx >= w || cy >= h ? '#' : g.cell[cy * w + cx]; };
  g.solidC = function (cx, cy) { var c = g.at(cx, cy); return c === '#' || c === 'c' || c === 'b' || c === 't' || c === 's' || c === 'd' || (c >= '1' && c <= '4' && g.open.indexOf(c) < 0); };
  g.tallC = function (cx, cy) { var c = g.at(cx, cy); return c === '#' || (c >= '1' && c <= '4' && g.open.indexOf(c) < 0); };
  g.solid = function (px, pz) { return g.solidC(Math.floor(px / CS), Math.floor(pz / CS)); };
  g.setOpen = function (s) { if (g.open !== s) { g.open = s; g.fields = {}; } };
  /* deplacement avec glissement le long des murs */
  g.move = function (e, dx, dz, r) {
    r = r || 0.38;
    var nx = e.x + dx, nz = e.z + dz, s = Math.sign(dx), t = Math.sign(dz);
    if (dx && !g.solid(nx + s * r, e.z - r * 0.7) && !g.solid(nx + s * r, e.z + r * 0.7)) e.x = nx;
    if (dz && !g.solid(e.x - r * 0.7, nz + t * r) && !g.solid(e.x + r * 0.7, nz + t * r)) e.z = nz;
  };
  g.los = function (ax, az, bx, bz, tall) {
    var d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.4), f = tall ? g.tallC : g.solidC;
    for (var i = 1; i < n; i++) { var k = i / n; if (f(Math.floor((ax + (bx - ax) * k) / CS), Math.floor((az + (bz - az) * k) / CS))) return false; }
    return true;
  };
  g.wide = function (ax, az, bx, bz) {
    var d = Math.hypot(bx - ax, bz - az) || 1, ox = -(bz - az) / d * 0.42, oz = (bx - ax) / d * 0.42;
    return g.los(ax + ox, az + oz, bx + ox, bz + oz) && g.los(ax - ox, az - oz, bx - ox, bz - oz);
  };
  /* distances depuis une case, gardees en memoire */
  g.field = function (px, pz) {
    var cx = Math.max(0, Math.min(w - 1, Math.floor(px / CS))), cy = Math.max(0, Math.min(h - 1, Math.floor(pz / CS))), k = cy * w + cx;
    if (g.fields[k]) return g.fields[k];
    var keys = Object.keys(g.fields); if (keys.length > 60) delete g.fields[keys[0]];
    var D = new Int16Array(w * h).fill(-1), q = [k], i = 0; D[k] = 0;
    while (i < q.length) {
      var a = q[i++], ax = a % w, ay = (a / w) | 0;
      for (var j = 0; j < 4; j++) {
        var bx = ax + (j === 0) - (j === 1), by = ay + (j === 2) - (j === 3), b = by * w + bx;
        if (bx < 0 || by < 0 || bx >= w || by >= h || D[b] >= 0 || g.solidC(bx, by)) continue;
        D[b] = D[a] + 1; q.push(b);
      }
    }
    return (g.fields[k] = D);
  };
  /* prochain point a viser pour aller de a vers b */
  g.next = function (a, bx, bz) {
    if (g.wide(a.x, a.z, bx, bz)) return { x: bx, z: bz };
    var D = g.field(bx, bz), cx = Math.floor(a.x / CS), cy = Math.floor(a.z / CS), best = null, bd = D[cy * w + cx];
    if (bd < 0) return null;
    for (var s = 0; s < 6 && bd > 0; s++) {
      var nx = cx, ny = cy;
      for (var j = 0; j < 4; j++) {
        var x2 = cx + (j === 0) - (j === 1), y2 = cy + (j === 2) - (j === 3);
        if (x2 < 0 || y2 < 0 || x2 >= w || y2 >= h) continue;
        var d = D[y2 * w + x2]; if (d >= 0 && d < bd) { bd = d; nx = x2; ny = y2; }
      }
      cx = nx; cy = ny;
      var p = { x: (cx + 0.5) * CS, z: (cy + 0.5) * CS };
      if (!best || g.wide(a.x, a.z, p.x, p.z)) best = p; else break;
    }
    return best;
  };
  g.dist = function (ax, az, bx, bz) { var d = g.field(bx, bz)[Math.floor(az / CS) * w + Math.floor(ax / CS)]; return d < 0 || d === undefined ? 999 : d * CS; };
  /* objets caches, identiques sur les deux telephones */
  var r = World.rng(ch.id * 977), free = [];
  var F = g.field(g.pts.P.x, g.pts.P.z);
  for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) if (g.at(x, y) === '.' && F[y * w + x] > 3) {
    var near = 0; for (var j = 0; j < 4; j++) if (g.solidC(x + (j === 0) - (j === 1), y + (j === 2) - (j === 3))) near++;
    if (near >= 1) free.push([x, y]);
  }
  g.loot = [];
  ['bottle', 'bandage', 'bottle', 'ammo', 'bottle', 'bandage', 'bottle', 'ammo'].forEach(function (k, i) {
    if (k === 'ammo' && ch.id < 3) k = 'bottle';
    if (!free.length) return;
    var f = free.splice((r() * free.length) | 0, 1)[0];
    g.loot.push({ id: 'L' + i, k: k, x: (f[0] + 0.5) * CS, z: (f[1] + 0.5) * CS });
  });
  return g;
};

/* ---- decor ---- */
World.build = function (g, theme) {
  var th = THEMES[theme], root = new THREE.Group(), r = World.rng(g.ch.id * 131), chunks = {}, w = g.w, h = g.h, x, y;
  root.th = th; root.doors = {}; root.lamps = [];
  function B(cx, cy) { var k = (cx >> 3) + '_' + (cy >> 3); return (chunks[k] = chunks[k] || new Build()); }
  /* hauteur par bloc de batiment */
  var hs = {}, cs = {};
  function blk(cx, cy) { return (cx / 5 | 0) + '_' + (cy / 5 | 0); }
  function H(cx, cy) { var k = blk(cx, cy); if (!hs[k]) { hs[k] = th.h[0] + (th.h[1] - th.h[0]) * r(); cs[k] = th.wall[(r() * th.wall.length) | 0]; } return hs[k]; }
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    var c = g.at(x, y), b = B(x, y), X = (x + 0.5) * CS, Z = (y + 0.5) * CS, i;
    if (c !== '#') {
      var road = c === 'r' || (c === 'c' && (g.at(x - 1, y) === 'r' || g.at(x + 1, y) === 'r'));
      b.add('box', shade(road ? th.road : th.ground, 0.9 + r() * 0.2), X, -0.05, Z, CS, 0.1, CS);
      if (road && theme === 'metro') { b.add('box', 0x6b5038, X, 0.03, Z, CS * 0.3, 0.08, CS * 0.95); b.add('box', 0x8a9296, X, 0.1, Z - 0.6, CS, 0.1, 0.1); b.add('box', 0x8a9296, X, 0.1, Z + 0.6, CS, 0.1, 0.1); }
      if (th.inside) { b.add('box', shade(th.wall[0], 0.4), X, th.h[0] + 0.05, Z, CS, 0.1, CS); if (theme !== 'metro' && (x + y) % 2 === 0) { b.add('box', shade(th.ground, 1.12), X, 0.004, Z, CS * 0.98, 0.02, CS * 0.98); } }
      else for (i = 0; i < 2; i++) if (r() < 0.4) b.add('box', shade(theme === 'village' ? 0x54613a : 0x3f423f, 0.7 + r() * 0.5), X + (r() - 0.5) * 2, 0.02, Z + (r() - 0.5) * 2, 0.1 + r() * 0.3, 0.06, 0.1 + r() * 0.3, r() * 3);
    } else {
      var vis = false;
      for (i = 0; i < 4; i++) {
        var dx = (i === 0) - (i === 1), dy = (i === 2) - (i === 3), nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || g.at(nx, ny) === '#') continue;
        vis = true;
        facade(b, x, y, dx, dy, H(x, y), cs[blk(x, y)]);
      }
      var hh = H(x, y);
      if (vis) b.add('box', shade(cs[blk(x, y)], 0.92 + r() * 0.1), X, hh / 2, Z, CS, hh, CS);
      else if (!th.inside) b.add('box', shade(cs[blk(x, y)], 0.7), X, hh - 0.2, Z, CS, 0.4, CS);
      if (vis && !th.inside) b.add('box', shade(th.trim, 0.9), X, hh + 0.1, Z, CS * 1.06, 0.25, CS * 1.06);
    }
    if (c === 'c') car(b, X, Z, r);
    else if (c === 'b') crates(b, X, Z, r, theme);
    else if (c === 't') tree(b, X, Z, r, theme);
    else if (c === 's') shelf(b, X, Z, r, theme);
    else if (c === 'd') bed(b, X, Z, r);
    else if (c === 'l') { b.add('cyl', 0x2b3134, X, 2.4, Z, 0.14, 4.8, 0.14); b.add('box', 0x2b3134, X + 0.5, 4.75, Z, 1.2, 0.1, 0.14); b.add('box', 0xe9c98a, X + 1, 4.68, Z, 0.4, 0.08, 0.2); }
  }
  function facade(b, x, y, dx, dy, hh, col) {
    var X = (x + 0.5 + dx * 0.5) * CS, Z = (y + 0.5 + dy * 0.5) * CS, ry = dx ? Math.PI / 2 : 0, ox = dx * 0.03, oz = dy * 0.03, px = dy ? 1 : 0, pz = dx ? 1 : 0;
    b.add('box', shade(th.trim, 0.8), X + ox, 0.22, Z + oz, CS, 0.44, 0.08, ry);
    if (th.inside) {
      b.add('box', shade(th.trim, 1), X + ox, 1.15, Z + oz, CS, 0.12, 0.08, ry);
      if (theme === 'metro' && r() < 0.35) b.add('box', [0x7a3a2a, 0x2c5560, 0x8a7a3c][(r() * 3) | 0], X + ox, 2.1, Z + oz, 1.3, 1.1, 0.1, ry);
      if (theme === 'lab' && r() < 0.3) { b.add('box', 0x20282c, X + ox, 2, Z + oz, 1.2, 0.8, 0.1, ry); b.add('box', 0x5d1712, X + ox * 2.4, 2.2, Z + oz * 2.4, 0.9, 0.08, 0.06, ry); }
    } else if (theme !== 'camp') for (var f = 0; f * 2.7 + 2.6 < hh; f++) {
      if (r() < 0.22) continue;
      var wy = f * 2.7 + 1.75, lit = r() < 0.04;
      b.add('box', shade(th.trim, 1.1), X + ox, wy, Z + oz, 1.15, 1.35, 0.1, ry);
      b.add('box', lit ? 0xffc870 : 0x10181c, X + ox * 2, wy, Z + oz * 2, 0.95, 1.15, 0.1, ry);
      b.add('box', shade(th.trim, 1.1), X + ox * 2.6, wy, Z + oz * 2.6, 0.06, 1.15, 0.08, ry);
      if (f === 0 && r() < 0.6) for (var p = -1; p <= 1; p += 2) b.add('box', shade(0x6d5134, 0.8 + r() * 0.4), X + ox * 3.4, wy + p * 0.28 + r() * 0.1, Z + oz * 3.4, 1.35, 0.17, 0.05, ry, 0, (r() - 0.5) * 0.4);
    } else if (r() < 0.5) b.add('box', shade(0x3a3f30, 1), X + ox * 2, 1.7, Z + oz * 2, 1.2, 0.8, 0.08, ry);
    /* sang sur les murs */
    if (r() < 0.07) for (var s = 0; s < 5; s++) b.add('box', shade(0x5e0f0c, 0.7 + r() * 0.5), X + ox * 1.6 + px * (r() - 0.5) * 1.2, 0.7 + r() * 1.1, Z + oz * 1.6 + pz * (r() - 0.5) * 1.2, 0.06 + r() * 0.12, 0.2 + r() * 0.9, 0.07, ry);
  }
  Object.keys(chunks).forEach(function (k) { var m = chunks[k].mesh(); m.receiveShadow = m.castShadow = true; m.matrixAutoUpdate = false; root.add(m); });
  Object.keys(g.doors).forEach(function (k) {
    var b = new Build(), grp = new THREE.Group(), hh = th.inside ? th.h[0] : 3.2;
    g.doors[k].forEach(function (p) {
      var X = (p[0] + 0.5) * CS, Z = (p[1] + 0.5) * CS, hz = g.at(p[0] - 1, p[1]) === '#' && g.at(p[0] + 1, p[1]) === '#';
      b.add('box', 0x7a201a, X, hh / 2, Z, hz ? CS : 0.25, hh, hz ? 0.25 : CS);
      b.add('box', 0x3b1210, X, hh / 2, Z, hz ? 0.12 : 0.32, hh, hz ? 0.32 : 0.12);
      b.add('box', 0xe0b060, X + (hz ? 0.5 : 0), 1.2, Z + (hz ? 0 : 0.5), hz ? 0.24 : 0.36, 0.3, hz ? 0.36 : 0.24);
    });
    grp.add(b.mesh()); root.add(grp); root.doors[k] = grp;
  });
  /* le noyau, au bout du laboratoire */
  if (theme === 'lab') { var X0 = g.pts.X, cb = new Build(); cb.add('ball', 0xfff0d0, X0.x, 2.3, X0.z, 0.9, 0.9, 0.9); cb.add('ball', 0xff6a40, X0.x, 2.3, X0.z, 1.5, 0.12, 1.5, 0, 0.5); cb.add('ball', 0xff6a40, X0.x, 2.3, X0.z, 1.7, 0.1, 1.7, 0, -0.6, 0.4); cb.add('cyl', 0xffb070, X0.x, 3, X0.z, 0.12, 1, 0.12); root.add(cb.mesh(glow)); }
  return root;
};

function car(b, x, z, r) {
  var c = [0x5c6f73, 0x7a5a46, 0x4f5548, 0x77736a][(r() * 4) | 0], a = r() * 0.6 - 0.3;
  b.add('box', c, x, 0.62, z, 2.35, 0.6, 1.5, a); b.add('box', shade(c, 0.8), x, 1.15, z, 1.35, 0.55, 1.3, a); b.add('box', 0x0e1518, x, 1.16, z, 1.42, 0.38, 1.33, a);
  [[-0.75, -0.7], [0.75, -0.7], [-0.75, 0.7], [0.75, 0.7]].forEach(function (p) { var ca = Math.cos(a), sa = Math.sin(a); b.add('cyl', 0x0c0f10, x + p[0] * ca + p[1] * sa, 0.33, z - p[0] * sa + p[1] * ca, 0.62, 0.24, 0.62, a, Math.PI / 2); });
}
function crates(b, x, z, r, th) {
  if (th === 'camp') { for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) b.add('ball', shade(0x9b8a62, 0.8 + r() * 0.3), x + (j - 1) * 0.76, 0.2 + i * 0.33, z + (r() - 0.5) * 0.3, 0.95, 0.42, 0.95, r()); return; }
  b.add('box', shade(0x7b5d3c, 0.9 + r() * 0.2), x - 0.4, 0.5, z, 1, 1, 1, r() * 0.5); b.add('box', shade(0x6d5134, 0.9 + r() * 0.2), x + 0.55, 0.38, z + 0.3, 0.8, 0.76, 0.8, r()); b.add('box', shade(0x86683f, 1), x - 0.2, 1.25, z + 0.1, 0.65, 0.5, 0.65, r());
}
function tree(b, x, z, r, th) {
  var dead = th !== 'village';
  b.add('cone', 0x3e3024, x, 1.3, z, 0.42, 2.6, 0.42);
  if (dead) for (var i = 0; i < 4; i++) { var a = i * 1.6 + r(); b.add('cone', 0x3e3024, x + Math.cos(a) * 0.55, 2.6 + r() * 0.5, z + Math.sin(a) * 0.55, 0.14, 1.7, 0.14, -a, 0, -0.75); }
  else { b.add('ball', shade(0x3f5a34, 0.8 + r() * 0.4), x, 3.2, z, 2.5, 2.1, 2.5, r()); b.add('ball', shade(0x4c6a3b, 0.8 + r() * 0.4), x + 0.6, 2.7, z + 0.4, 1.6, 1.3, 1.6, r()); }
}
function shelf(b, x, z, r, th) {
  var c = th === 'lab' ? 0x59666c : th === 'metro' ? 0x7a5a36 : 0x6f7a72;
  if (th === 'metro') { b.add('box', c, x, 0.45, z, 2, 0.12, 0.6); b.add('box', c, x, 0.8, z + 0.28, 2, 0.5, 0.08); b.add('box', 0x2a2f31, x - 0.8, 0.2, z, 0.1, 0.4, 0.5); b.add('box', 0x2a2f31, x + 0.8, 0.2, z, 0.1, 0.4, 0.5); return; }
  b.add('box', shade(c, 0.6), x, 0.9, z, 1.9, 1.8, 0.7);
  for (var i = 0; i < 3; i++) { b.add('box', c, x, 0.35 + i * 0.6, z, 2, 0.07, 0.9); for (var j = 0; j < 5; j++) if (r() < 0.7) b.add(r() < 0.5 ? 'box' : 'cyl', [0xb9c4b8, 0x9c4a38, 0x4a7a80, 0xc8a860][(r() * 4) | 0], x - 0.75 + j * 0.37, 0.52 + i * 0.6, z + (j % 2 ? 0.42 : -0.42), 0.2, 0.28, 0.16); }
}
function bed(b, x, z, r) {
  b.add('box', 0xc3cbc4, x, 0.6, z, 1, 0.2, 2); b.add('box', 0x6c7a7a, x, 0.4, z, 1.05, 0.12, 2.05); b.add('box', 0xe0e5de, x, 0.75, z - 0.7, 0.7, 0.14, 0.4);
  [[-0.45, -0.9], [0.45, -0.9], [-0.45, 0.9], [0.45, 0.9]].forEach(function (p) { b.add('box', 0x505c5c, x + p[0], 0.2, z + p[1], 0.08, 0.4, 0.08); });
  if (r() < 0.6) b.add('box', 0x6a1512, x + 0.1, 0.71, z + 0.2, 0.5, 0.03, 0.8, r());
}

/* ---- personnages ---- */
var SKIN = { A: 0xa87555, I: 0xc08c6a };
var LOOK = {
  A: { skin: SKIN.A, hair: 0x15100f, top: 0x3e6a78, leg: 0x232c33, pack: 0x2a3b42, short: 1 },
  I: { skin: SKIN.I, hair: 0x22150f, top: 0xb04f2c, leg: 0x20283a, pack: 0x3f3428, long: 1 },
  Elena: { skin: 0xd3a27e, hair: 0x7a4326, top: 0xe1e5dd, leg: 0x3a4650, long: 1, coat: 0xd5dad1 },
  Ryan: { skin: 0xb98a68, hair: 0x2a221c, top: 0x59613f, leg: 0x3f452f, pack: 0x30351f, short: 1 },
  Mia: { skin: 0xd8b08c, hair: 0x18110e, top: 0xb8a23c, leg: 0x5a3a48, long: 1, s: 0.68 },
  Adam: { skin: 0xb59a86, hair: 0x8f8f8a, top: 0x4a4038, leg: 0x2c2a28, coat: 0x3b332c, short: 1 },
  Nora: { skin: 0xc6a184, hair: 0xb9b7b0, top: 0x54405c, leg: 0x54405c, coat: 0x4a3852, long: 1, s: 0.92 }
};
World.human = function (look, seed) {
  var z = look === 'Z0' || look === 'Z1' || look === 'Z2', L = LOOK[look], r = World.rng(seed || 7);
  if (z) {
    var sk = look === 'Z2' ? 0xa39a92 : [0x7d8a70, 0x8b8c78, 0x6f7d6d][(r() * 3) | 0];
    L = { skin: sk, hair: r() < 0.5 ? 0x201a17 : sk, top: [0x5a5348, 0x47565a, 0x6b4b40, 0x55604a, 0x777064][(r() * 5) | 0], leg: [0x2e3234, 0x3b3530, 0x27303a][(r() * 3) | 0], short: 1, gore: 1, thin: look === 'Z1' ? 0.84 : 1, s: look === 'Z2' ? 1.13 : 0.95 + r() * 0.12 };
  }
  var g = new THREE.Group(), hip = new THREE.Group(), k = L.thin || 1; g.add(hip); hip.position.y = 0.86;
  var b = new Build();
  b.add('box', L.leg, 0, 0.02, 0, 0.36 * k, 0.2, 0.22);
  b.add('cone', L.top, 0, 0.34, 0, 0.56 * k, 0.56, 0.32, 0, Math.PI);
  b.add('ball', L.top, 0, 0.55, 0, 0.6 * k, 0.24, 0.32);
  b.add('cyl', L.skin, 0, 0.67, 0, 0.14, 0.12, 0.14);
  if (L.pack) { b.add('box', L.pack, 0, 0.36, -0.24, 0.36, 0.44, 0.2); b.add('box', shade(L.pack, 1.3), 0, 0.27, -0.35, 0.26, 0.2, 0.06); }
  if (L.coat) { b.add('cone', L.coat, 0, 0.02, 0, 0.52, 0.72, 0.38); b.add('box', L.coat, 0.15, 0.36, 0.15, 0.14, 0.5, 0.06); b.add('box', L.coat, -0.15, 0.36, 0.15, 0.14, 0.5, 0.06); }
  if (L.gore) { b.add('box', 0x6a1210, 0.06 * (r() < 0.5 ? 1 : -1), 0.3 + r() * 0.15, 0.15, 0.24, 0.26, 0.08, 0, 0, r()); b.add('box', 0x8f2a20, 0, 0.24, 0.17, 0.1, 0.14, 0.07); }
  var torso = b.mesh(); torso.castShadow = true; hip.add(torso);
  var head = new THREE.Group(); head.position.y = 0.84; b = new Build();
  b.add('ball', L.skin, 0, 0, 0, 0.27, 0.31, 0.28);
  if (L.gore) {
    b.add('box', 0x3a0a08, 0, -0.08, 0.12, 0.13, 0.07, 0.05); b.add('box', 0x6a1210, 0.02, -0.14, 0.11, 0.1, 0.1, 0.05);
    if (look !== 'Z2') { b.add('box', 0x1a0c0a, -0.055, 0.03, 0.12, 0.07, 0.055, 0.04); b.add('box', 0x1a0c0a, 0.055, 0.03, 0.12, 0.07, 0.055, 0.04); } else b.add('box', 0x5e1512, 0, 0.03, 0.12, 0.2, 0.07, 0.05);
  } else { b.add('box', 0x15100f, -0.05, -0.005, 0.128, 0.03, 0.026, 0.02); b.add('box', 0x15100f, 0.05, -0.005, 0.128, 0.03, 0.026, 0.02); }
  b.add('ball', L.hair, 0, 0.1, -0.055, 0.31, 0.24, 0.29);
  if (L.long) b.add('box', L.hair, 0, -0.12, -0.12, 0.25, 0.34, 0.1);
  var hm = b.mesh(); hm.castShadow = true; head.add(hm);
  if (L.gore && look !== 'Z2') { b = new Build(); b.add('box', 0xff4a30, -0.055, 0.03, 0.142, 0.028, 0.022, 0.01); b.add('box', 0xff4a30, 0.055, 0.03, 0.142, 0.028, 0.022, 0.01); head.add(b.mesh(glow)); }
  hip.add(head);
  function limb(x, y, col, col2, len, th, foot) {
    var p = new THREE.Group(); p.position.set(x, y, 0);
    var q = new Build(); q.add('cyl', col, 0, -len / 4, 0, th, len / 2 + 0.03, th); var up = q.mesh(); up.castShadow = true; p.add(up);
    var lo = new THREE.Group(); lo.position.y = -len / 2; q = new Build(); q.add('cyl', col2, 0, -len / 4, 0, th * 0.84, len / 2, th * 0.84);
    if (foot) q.add('box', 0x17191a, 0, -len / 2 + 0.02, 0.06, 0.13, 0.09, 0.27); else q.add('ball', L.skin, 0, -len / 2 - 0.02, 0, 0.11, 0.13, 0.11);
    var lm = q.mesh(); lm.castShadow = true; lo.add(lm); p.add(lo); p.lo = lo; hip.add(p); return p;
  }
  g.lA = limb(-0.31 * k, 0.55, L.top, L.gore ? L.skin : L.top, 0.62, 0.13); g.rA = limb(0.31 * k, 0.55, L.top, L.gore ? L.skin : L.top, 0.62, 0.13);
  g.lL = limb(-0.11, 0, L.leg, L.leg, 0.84, 0.17, 1); g.rL = limb(0.11, 0, L.leg, L.leg, 0.84, 0.17, 1);
  if (look === 'A' || look === 'I') {
    b = new Build(); b.add('cyl', 0x8f9b98, 0, -0.3, 0.3, 0.05, 0.75, 0.05, 0, Math.PI / 2); g.weapon = b.mesh(); g.rA.lo.add(g.weapon);
    b = new Build(); b.add('cyl', 0x22282a, 0, -0.33, 0.1, 0.07, 0.24, 0.07, 0, Math.PI / 2); b.add('cyl', 0xffe2a6, 0, -0.33, 0.23, 0.08, 0.03, 0.08, 0, Math.PI / 2); g.torch = b.mesh(); g.lA.lo.add(g.torch);
  }
  g.hip = hip; g.head = head; g.scale.setScalar(L.s || 1); g.z = z; g.ph = r() * 6; g.hitT = 0; g.fall = 0;
  return g;
};
/* anim : 0 repos, 1 marche, 2 course, 3 accroupi, 4 a terre, 5 mort, 6 attaque (creature) */
World.animate = function (g, dt, a, speed, lamp) {
  g.ph += dt * (a === 2 ? 11 : a === 3 ? 5 : 7.5) * Math.min(1.3, 0.35 + speed * 0.3);
  var mv = speed > 0.25 ? 1 : 0, s = Math.sin(g.ph), amp = mv * (a === 2 ? 0.95 : a === 3 ? 0.5 : 0.6), k = 1 - Math.exp(-dt * 12);
  function to(o, p, v) { o[p] += (v - o[p]) * k; }
  var down = a === 4 || a === 5, cr = a === 3;
  g.fall += ((down ? 1 : 0) - g.fall) * (1 - Math.exp(-dt * 7));
  to(g.hip.position, 'y', down ? 0.2 : cr ? 0.62 + Math.abs(s) * 0.02 : 0.86 + (mv ? Math.abs(s) * 0.045 : Math.sin(g.ph * 0.4) * 0.008));
  g.hip.rotation.x = -g.fall * 1.45 + (cr ? 0.42 : a === 2 ? 0.2 : g.z ? 0.2 : 0.03) * (1 - g.fall);
  g.hip.rotation.z = g.z ? Math.sin(g.ph * 0.5) * 0.1 : 0;
  to(g.lL.rotation, 'x', down ? 0.1 : s * amp + (cr ? -1.15 : 0)); to(g.rL.rotation, 'x', down ? -0.15 : -s * amp + (cr ? -0.7 : 0));
  to(g.lL.lo.rotation, 'x', down ? 0.3 : cr ? 1.5 : Math.max(0, -s) * amp * 1.1 + 0.05); to(g.rL.lo.rotation, 'x', down ? 0.1 : cr ? 1.35 : Math.max(0, s) * amp * 1.1 + 0.05);
  if (g.hitT > 0) g.hitT -= dt;
  var sw = g.hitT > 0 ? Math.sin((1 - g.hitT / 0.35) * Math.PI) : 0;
  if (g.z) {
    var up = a === 5 ? -0.3 : a === 2 || a === 6 ? -1.45 : -0.55, j = Math.sin(g.ph * 1.7) * 0.18, bite = a === 6 ? Math.sin(g.ph * 3) * 0.6 : 0;
    to(g.lA.rotation, 'x', up + j + bite); to(g.rA.rotation, 'x', up - j - bite);
    to(g.head.rotation, 'z', Math.sin(g.ph * 0.6) * 0.3); g.lA.lo.rotation.x = g.rA.lo.rotation.x = -0.35;
  } else {
    to(g.lA.rotation, 'x', down ? -0.4 : lamp ? -1.0 : -s * amp * 0.9); g.lA.lo.rotation.x = lamp ? -0.55 : -0.3;
    g.rA.rotation.x = down ? -0.6 : s * amp * 0.8 - 0.25 - sw * 2.3; g.rA.lo.rotation.x = -0.5 + sw * 0.3;
    if (g.torch) g.torch.visible = !!lamp;
  }
};

var ICON = {
  food: function (b) { b.add('cyl', 0xb9402c, 0, 0.2, 0, 0.3, 0.36, 0.3); b.add('cyl', 0xd0d4d0, 0, 0.39, 0, 0.3, 0.03, 0.3); },
  water: function (b) { b.add('cyl', 0x6fb4cc, 0, 0.24, 0, 0.22, 0.46, 0.22); b.add('cyl', 0xf0f0ea, 0, 0.5, 0, 0.1, 0.08, 0.1); },
  bandage: function (b) { b.add('box', 0xe9ece6, 0, 0.18, 0, 0.44, 0.3, 0.26); b.add('box', 0xc0301f, 0, 0.19, 0.01, 0.08, 0.2, 0.28); b.add('box', 0xc0301f, 0, 0.19, 0.01, 0.22, 0.07, 0.28); },
  bottle: function (b) { b.add('cyl', 0x4f7a52, 0, 0.18, 0, 0.17, 0.34, 0.17); b.add('cyl', 0x4f7a52, 0, 0.42, 0, 0.07, 0.18, 0.07); },
  ammo: function (b) { b.add('box', 0x6d6a3c, 0, 0.12, 0, 0.32, 0.22, 0.22); b.add('box', 0xd9b050, 0, 0.24, 0, 0.24, 0.05, 0.14); },
  gun: function (b) { b.add('box', 0x2a2e30, 0, 0.3, 0, 0.44, 0.1, 0.08); b.add('box', 0x2a2e30, -0.15, 0.18, 0, 0.1, 0.2, 0.08); },
  vial: function (b) { b.add('cyl', 0x9fd8c0, 0, 0.2, 0, 0.13, 0.36, 0.13); b.add('cyl', 0xc0301f, 0, 0.41, 0, 0.15, 0.08, 0.15); },
  battery: function (b) { b.add('box', 0x2f3b40, 0, 0.18, 0, 0.46, 0.32, 0.28); b.add('box', 0xe0a040, -0.13, 0.37, 0, 0.08, 0.07, 0.08); b.add('box', 0xe0a040, 0.13, 0.37, 0, 0.08, 0.07, 0.08); },
  radio: function (b) { b.add('box', 0x4c553c, 0, 0.24, 0, 0.42, 0.42, 0.18); b.add('cyl', 0x1a1e1f, 0.14, 0.68, 0, 0.03, 0.5, 0.03); },
  doc: function (b) { b.add('box', 0xe3d6ae, 0, 0.12, 0, 0.42, 0.06, 0.54, 0.3); b.add('box', 0xb0402c, 0, 0.16, 0, 0.42, 0.02, 0.08, 0.3); }
};
ICON.photo = ICON.log = ICON.doc; ICON.badge = function (b) { b.add('box', 0xe9ece6, 0, 0.25, 0, 0.3, 0.42, 0.04); b.add('box', 0xb0402c, 0, 0.42, 0, 0.31, 0.08, 0.05); };
ICON.tape = function (b) { b.add('box', 0x23282a, 0, 0.2, 0, 0.46, 0.3, 0.08); b.add('box', 0xe3d6ae, 0, 0.24, 0, 0.36, 0.14, 0.09); };
World.item = function (k, quest) {
  var g = new THREE.Group(), b = new Build(); (ICON[k] || ICON.doc)(b);
  var m = b.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: quest ? 0x554020 : 0x222a2a })); m.position.y = 0.35; g.add(m); g.spin = m;
  var ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 20), new THREE.MeshBasicMaterial({ color: quest ? 0xf0b45a : 0x8fb7bd, transparent: true, opacity: 0.75, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  if (quest) { var col = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xf0b45a, transparent: true, opacity: 0.28, depthWrite: false })); col.position.y = 2.5; g.add(col); }
  return g;
};
World.panel = function () {
  var g = new THREE.Group(), b = new Build();
  b.add('box', 0x2b3538, 0, 0.6, 0, 0.5, 1.2, 0.35); b.add('box', 0x47565a, 0, 1.24, 0.06, 0.6, 0.12, 0.5, 0, 0.45);
  g.add(b.mesh()); b = new Build(); b.add('box', 0xffb24a, 0, 1.31, 0.09, 0.4, 0.03, 0.26, 0, 0.45); g.add(b.mesh(glow));
  var ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.86, 24), new THREE.MeshBasicMaterial({ color: 0xf0b45a, transparent: true, opacity: 0.7, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  return g;
};
})();
