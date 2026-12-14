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
  var ctx, master, dry, wet, started = false;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function bell(f, when, dur, vol, bus) {
    [[1, 1], [2.01, 0.3], [3.0, 0.12]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * p[0];
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol * p[1], when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(2.6, dur * 1.9 + 0.5));
      o.connect(g); g.connect(bus || dry);
      o.start(when); o.stop(when + Math.min(2.7, dur * 1.9 + 0.6));
    });
  }
  function playTune(t, t0) {
    var acc = 0;
    t.notes.forEach(function (n) {
      var d = n[1] * t.beat;
      if (n[0] !== null) { bell(hz(n[0]), t0 + acc, d, 0.2); bell(hz(n[0] - 12), t0 + acc, d, 0.07); }
      acc += d;
    });
    return t0 + acc;
  }
  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    var comp = ctx.createDynamicsCompressor();
    master = ctx.createGain(); master.gain.value = VOL;
    dry = ctx.createGain(); wet = ctx.createGain(); wet.gain.value = 0.38;
    var conv = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 2.2), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    conv.buffer = buf;
    dry.connect(master); dry.connect(conv); conv.connect(wet); wet.connect(master);
    master.connect(comp); comp.connect(ctx.destination);
  }
  function start() {
    if (started) { if (ctx && ctx.state === 'suspended') ctx.resume(); return; }
    started = true;
    try {
      build();
      if (ctx.resume) ctx.resume();
      var t = ctx.currentTime + 0.3, i = 0;
      (function sched() {
        var end = playTune(TUNES[i++ % TUNES.length], t);
        t = end + 1.8;
        setTimeout(sched, Math.max(500, (t - ctx.currentTime - 1.2) * 1000));
      })();
    } catch (e) { console.log('music error', e); }
  }
  var CH = { small: [79, 84], medium: [81, 85, 88], bundle: [79, 83, 86, 91], large: [72, 76, 79, 84, 88], royal: [72, 76, 79, 84, 88, 91], limited: [72, 76, 79, 84, 88, 91, 96] };
  function chime(tier) {
    if (!started || !ctx) return;
    try {
      var seq = CH[tier] || CH.small, t = ctx.currentTime + 0.05;
      seq.forEach(function (m, k) { bell(hz(m), t + k * 0.1, 0.4, 0.28); });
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
