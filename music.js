/* Christmas music (public-domain carols, synthesized live) + gift chimes */
(function () {
  var P = new URLSearchParams(location.search);
  if (P.get('music') === '0') return;
  var VOL = Math.min(1, Math.max(0, parseFloat(P.get('vol')) || 0.45));
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) {
    if (n === 'R') return null;
    var m = /^([A-G])([#b]?)(\d)$/.exec(n);
    return 12 * (parseInt(m[3], 10) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function parse(s) {
    return s.trim().split(/\s+/).map(function (x) { var p = x.split(':'); return [midi(p[0]), parseFloat(p[1])]; });
  }
  var TUNES = [
    { // Silent Night (Gruber, 1818)
      beat: 0.7,
      notes: parse('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:1.5 E4:1.5 G4:.5 F4:1 D4:2 C4:4')
    },
    { // We Wish You a Merry Christmas (traditional)
      beat: 0.5,
      notes: parse('D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3 R:1 D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3')
    },
    { // Jingle Bells (Pierpont, 1857)
      beat: 0.42,
      notes: parse('B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 B4:1 A4:1 A4:1 B4:1 A4:2 D5:2 B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 D5:1 D5:1 C5:1 A4:1 G4:4')
    },
    { // Deck the Halls (Welsh, traditional)
      beat: 0.45,
      notes: parse('G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:3 R:1 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:3 R:1')
    },
    { // Greensleeves / What Child Is This (traditional)
      beat: 0.5,
      notes: parse('A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:3 A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3')
    }
  ];
  var TEMPO = 0.78, ORDER = [2, 3, 1, 4, 0], SR = 22050, ctx, master, started = false, tuneIdx = 0, nextT = 0;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function bell(c, bus, f, when, dur, vol) {
    [[1, 1], [2.01, 0.22]].forEach(function (p) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * p[0];
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol * p[1], when + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(1.8, dur * 1.5 + 0.4));
      o.connect(g); g.connect(bus);
      o.start(when); o.stop(when + Math.min(1.9, dur * 1.5 + 0.5));
    });
  }
  /* Render a whole tune ahead of time into one audio buffer: playing a ready buffer is far lighter than hundreds of live oscillators, so no crackle. */
  function renderTune(t) {
    var total = 0;
    var bt = t.beat * TEMPO;
    t.notes.forEach(function (n) { total += n[1] * bt; });
    total += 2.5;
    var oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(total * SR), SR);
    var dry = oc.createGain(), wet = oc.createGain(), conv = oc.createConvolver(), out = oc.createGain();
    wet.gain.value = 0.22; out.gain.value = 1;
    var len = Math.floor(SR * 1.2), ir = oc.createBuffer(1, len, SR), d = ir.getChannelData(0), lp = 0;
    for (var i = 0; i < len; i++) { lp = lp * 0.85 + (Math.random() * 2 - 1) * 0.15; d[i] = lp * 4 * Math.pow(1 - i / len, 3); }
    conv.buffer = ir;
    dry.connect(out); dry.connect(conv); conv.connect(wet); wet.connect(out); out.connect(oc.destination);
    var acc = 0;
    t.notes.forEach(function (n) {
      var du = n[1] * bt;
      if (n[0] !== null) bell(oc, dry, hz(n[0]), acc, du, 0.16);
      acc += du;
    });
    /* light sleigh-bell shaker for a livelier feel */
    var nl = Math.floor(SR * 0.05), nb = oc.createBuffer(1, nl, SR), nd = nb.getChannelData(0), q;
    for (q = 0; q < nl; q++) nd[q] = (Math.random() * 2 - 1) * Math.pow(1 - q / nl, 2);
    for (var k = 0; k * bt / 2 < total - 2.5; k++) {
      var sh = oc.createBufferSource(), hp = oc.createBiquadFilter(), sg = oc.createGain();
      sh.buffer = nb; hp.type = 'highpass'; hp.frequency.value = 5500; sg.gain.value = (k % 2 ? 0.05 : 0.1);
      sh.connect(hp); hp.connect(sg); sg.connect(out); sh.start(k * bt / 2);
    }
    return oc.startRendering().then(function (buf) {
      var a = buf.getChannelData(0), pk = 0, k;
      for (k = 0; k < a.length; k++) { var v = Math.abs(a[k]); if (v > pk) pk = v; }
      if (pk > 0) { var g = 0.7 / pk; for (k = 0; k < a.length; k++) a[k] *= g; }
      return buf;
    });
  }
  function nextTune() {
    renderTune(TUNES[ORDER[tuneIdx++ % ORDER.length]]).then(function (buf) {
      var src = ctx.createBufferSource();
      src.buffer = buf; src.connect(master);
      nextT = Math.max(nextT, ctx.currentTime + 0.1);
      src.start(nextT);
      nextT += buf.duration - 1.2;
      setTimeout(nextTune, Math.max(300, (nextT - ctx.currentTime - 6) * 1000));
    }).catch(function (e) { console.log('music error', e); });
  }
  function start() {
    if (started) { if (ctx && ctx.state === 'suspended') ctx.resume(); return; }
    started = true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { ctx = new AC(); }
      master = ctx.createGain(); master.gain.value = VOL;
      master.connect(ctx.destination);
      if (ctx.resume) ctx.resume();
      nextT = ctx.currentTime + 0.1;
      nextTune();
    } catch (e) { console.log('music error', e); }
  }
  var CH = { small: [79, 84], medium: [81, 85, 88], bundle: [79, 83, 86, 91], large: [72, 76, 79, 84, 88], royal: [72, 76, 79, 84, 88, 91], limited: [72, 76, 79, 84, 88, 91, 96] };
  function chime(tier) {
    if (!started || !ctx) return;
    try {
      var seq = CH[tier] || CH.small, t = ctx.currentTime + 0.05;
      seq.forEach(function (m, k) { bell(ctx, master, hz(m), t + k * 0.1, 0.4, 0.28); });
    } catch (e) {}
  }
  ['click', 'touchend', 'keydown'].forEach(function (ev) { document.addEventListener(ev, start); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && ctx && ctx.state === 'suspended') ctx.resume(); });
  var tries = 0, iv = setInterval(function () {
    if (typeof window.sendGift === 'function' && !window.sendGift.__w) {
      var orig = window.sendGift;
      window.sendGift = function () { try { chime(arguments[0]); } catch (e) {} return orig.apply(this, arguments); };
      window.sendGift.__w = true; clearInterval(iv);
    } else if (++tries > 40) clearInterval(iv);
  }, 250);
  window.__ttMusic = { start: start, chime: chime, tunes: TUNES };
})();
