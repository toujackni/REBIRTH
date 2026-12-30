/* Reseau a 2 joueurs : PeerJS (direct) + MQTT (relais) en parallele.
   Chaque message porte un numero : le meme message recu par deux chemins n'est lu qu'une fois. */
(function () {
'use strict';
var C = window.RB_CONFIG;
var LOST = 9000;

var Net = window.Net = {
  sid: Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4),
  code: '', isHost: false, epoch: 0, active: false,
  onmsg: null, onlink: null, onrival: null,
  peerSid: null, linked: false, mode: 'none', lastRx: 0
};

var peer = null, conn = null, directRx = 0, clients = [], bestClient = null;
var seq = 0, seen = {}, seenList = [], timers = [], gen = 0;

function topic(x) { return C.topic + Net.code + '/' + x; }
function pid(e) { return 'rbss1-' + Net.code.toLowerCase() + '-' + e; }

function fresh(env) {
  var k = env.s + ':' + env.n;
  if (seen[k]) return false;
  seen[k] = 1; seenList.push(k);
  if (seenList.length > 3000) delete seen[seenList.shift()];
  return true;
}

function setLink(v) {
  if (Net.linked === v) return;
  Net.linked = v;
  if (!v) Net.mode = 'none';
  if (Net.onlink) Net.onlink(v);
}

function receive(env, via, from) {
  if (!env || !env.s || env.s === Net.sid || !env.m) return;
  if (env.to && env.to !== Net.sid) return;
  if (env.h === (Net.isHost ? 1 : 0)) return;
  var m = env.m;
  if (Net.isHost) {
    if (Net.linked && Net.peerSid && env.s !== Net.peerSid) {
      if (m.t === 'hello') refuse(env.s, from);
      return;
    }
    if (!Net.linked && m.t !== 'hello') { if (Net.peerSid !== env.s) return; }
  } else if (m.t === 'full') { if (Net.onmsg) Net.onmsg(m); return; }
  Net.peerSid = env.s;
  Net.lastRx = Date.now();
  if (via === 'direct') directRx = Date.now();
  if (!fresh(env)) return;
  setLink(true);
  Net.mode = directOk() ? 'direct' : 'relay';
  if (m.t !== 'pg' && Net.onmsg) Net.onmsg(m);
}

/* un troisieme joueur : on lui repond que la partie est complete, sans toucher a la liaison en cours */
function refuse(sid, c) {
  var env = { s: Net.sid, n: ++seq, h: 1, to: sid, m: { t: 'full' } };
  if (c && c.open) { try { c.send(env); } catch (e) { /* deja parti */ } }
  else clients.forEach(function (q) { if (q.connected) q.publish(topic('g'), JSON.stringify(env), { qos: 0 }); });
}
function directOk() { return !!(conn && conn.open && Date.now() - directRx < 5000); }

function raw(m, to) {
  var env = { s: Net.sid, n: ++seq, h: Net.isHost ? 1 : 0, m: m };
  if (Net.isHost) to = to || Net.peerSid;
  if (to) env.to = to;
  if (conn && conn.open) { try { conn.send(env); } catch (e) { /* le relais prend la suite */ } }
  if (!directOk()) {
    var txt = JSON.stringify(env), tp = topic(Net.isHost ? 'g' : 'h');
    var list = bestClient && bestClient.connected ? [bestClient] : clients;
    list.forEach(function (c) { if (c.connected) c.publish(tp, txt, { qos: 0 }); });
  }
}
Net.send = function (m) { if (Net.active) raw(m); };

function bindConn(c) {
  c.on('data', function (d) { if (Net.isHost && Net.linked && d && d.s !== Net.peerSid) return receive(d, 'direct', c); if (!conn || !conn.open) conn = c; receive(d, 'direct', c); });
  c.on('open', function () {
    if (Net.isHost && Net.linked && conn && conn.open && conn !== c && directOk()) return;
    conn = c;
    if (!Net.isHost) hello();
  });
  c.on('close', function () { if (conn === c) conn = null; });
  c.on('error', function () { if (conn === c) conn = null; });
}

function hello() { raw({ t: 'hello', v: 1, name: Net.name || '' }); }

function openPeer() {
  if (typeof Peer === 'undefined') return;
  var g = gen, opt = Object.assign({ debug: 0, config: { iceServers: C.ice } }, C.peer);
  if (peer) { try { peer.destroy(); } catch (e) { /* deja ferme */ } }
  try { peer = Net.isHost ? new Peer(pid(Net.epoch), opt) : new Peer(opt); } catch (e) { return; }
  var p = peer;
  p.on('connection', function (c) { if (g === gen) bindConn(c); });
  p.on('open', function () { if (g === gen && !Net.isHost) dial(); });
  p.on('disconnected', function () { if (g === gen && !p.destroyed) setTimeout(function () { try { if (g === gen && p.disconnected && !p.destroyed) p.reconnect(); } catch (e) { /* nouvel essai plus tard */ } }, 2500); });
  p.on('error', function () { /* pas de direct : le relais MQTT reste actif */ });
}
var tryEpoch = 0;
function dial() {
  if (!peer || peer.destroyed || peer.disconnected || Net.isHost || directOk()) return;
  var e = Net.epoch || (tryEpoch++ % 3);
  var c = peer.connect(pid(e), { reliable: true });
  if (c) bindConn(c);
}

function openMqtt() {
  if (typeof mqtt === 'undefined') return;
  var g = gen;
  C.brokers.forEach(function (url) {
    var c;
    try {
      c = mqtt.connect(url, { clientId: 'rb' + Math.random().toString(36).slice(2, 12), clean: true, keepalive: 30, connectTimeout: 8000, reconnectPeriod: 4000 });
    } catch (e) { return; }
    c.on('connect', function () {
      if (g !== gen) return;
      c.subscribe([topic('hb'), topic(Net.isHost ? 'h' : 'g')], { qos: 0 });
      if (!Net.isHost && !Net.linked) setTimeout(hello, 200);
    });
    c.on('message', function (tp, buf) {
      if (g !== gen) return;
      var o; try { o = JSON.parse(buf.toString()); } catch (e) { return; }
      if (tp === topic('hb')) return beat(o);
      bestClient = c;
      receive(o, 'relay');
    });
    c.on('error', function () { /* mqtt.js reessaie seul */ });
    clients.push(c);
  });
}

/* Battement de l'hote : sert a retrouver la partie et a eviter deux hotes en meme temps. */
function beat(o) {
  if (!o || !o.s || o.s === Net.sid) return;
  if (!Net.isHost) { if (o.e > Net.epoch) { Net.epoch = o.e; dial(); } Net.hostSeen = Date.now(); return; }
  if (o.e > Net.epoch || (o.e === Net.epoch && o.s > Net.sid)) { if (Net.onrival) Net.onrival(o.e); }
}

Net.start = function (code, host, name, epoch) {
  Net.stop();
  gen++;
  Net.code = code.toUpperCase(); Net.isHost = host; Net.name = name; Net.epoch = epoch || 0;
  Net.active = true; Net.peerSid = null; Net.hostSeen = 0; tryEpoch = 0; Net.lastRx = 0;
  openMqtt(); openPeer();
  var n = 0;
  timers.push(setInterval(function () {
    n++;
    if (Net.linked && Date.now() - Net.lastRx > LOST) setLink(false);
    if (Net.linked) raw({ t: 'pg' });
    else if (!Net.isHost) hello();
    if (Net.linked) Net.mode = directOk() ? 'direct' : 'relay';
    if (Net.isHost) clients.forEach(function (c) { if (c.connected) c.publish(topic('hb'), JSON.stringify({ s: Net.sid, e: Net.epoch }), { qos: 0 }); });
    if (!Net.isHost && n % 4 === 0 && !directOk()) dial();
  }, 1500));
};

Net.stop = function () {
  gen++;
  timers.forEach(clearInterval); timers = [];
  clients.forEach(function (c) { try { c.end(true); } catch (e) { /* deja ferme */ } }); clients = []; bestClient = null;
  if (conn) { try { conn.close(); } catch (e) { /* deja ferme */ } conn = null; }
  if (peer) { try { peer.destroy(); } catch (e) { /* deja ferme */ } peer = null; }
  Net.active = false; Net.linked = false; Net.mode = 'none'; Net.peerSid = null;
};

Net.newCode = function () {
  var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = '', r = new Uint32Array(4);
  crypto.getRandomValues(r);
  for (var i = 0; i < 4; i++) s += a[r[i] % a.length];
  return s;
};
})();
