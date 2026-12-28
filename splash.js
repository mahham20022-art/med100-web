// Med100's entrance. One capsule holds a hundred beads, one for each day, coloured by specialty.
// It opens, the beads fly out and build the 100 of the name. Days already taken land red, so the
// name fills up with the reader's own plan; today's bead then opens the app from inside itself.
// Plain canvas, nothing to download: capsule and beads are shaded here, pixel by pixel.
// Loaded before the app so it can also be the loading screen. window.med100Splash is its handle.
(function () {
  var el = document.getElementById('loading-screen'), cv = document.getElementById('sp-cv');
  if (!el || !cv || !cv.getContext) return;
  var x = cv.getContext('2d'), PI = Math.PI, W = 0, H = 0, D = 1;
  // ---- who is opening it: a first visit, the first opening of the day, or a return the same day ----
  var me = {}, today = new Date().toDateString(), last = null;
  try { me = JSON.parse(localStorage.getItem('med100_splash') || '{}') || {}; last = localStorage.getItem('med100_splash_day'); localStorage.setItem('med100_splash_day', today); } catch (e) { /* private mode */ }
  var done = {}, n = 0; (Array.isArray(me.done) ? me.done : []).forEach(function (d) { if (d >= 1 && d <= 100 && !done[d]) { done[d] = 1; n++; } });
  var next = Math.min(100, Math.max(1, me.next | 0 || 1)), first = !last && !n;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mode = calm ? 'still' : first ? 'first' : last === today ? 'again' : 'day';
  // when each part begins, in ms: capsule in, opens, beads land, ready to leave
  var T = { first: [0, 950, 1010, 3700], day: [0, 420, 440, 2150], again: [-9e3, -9e3, -9e3, 700], still: [-9e3, -9e3, -9e3, 500] }[mode];
  var FLY = mode === 'first' ? 1300 : 860;

  // specialty of each day, in the order of the plan (index into HUE)
  var SYS = '01234516789a02345b0123456789ab0123456789ab0123456789ab0123456789ab0123456789ab0123456789ab0468b048bb';
  var HUE = ['#c9372c', '#4d8fb8', '#d79a2b', '#6d9a5b', '#6a57a5', '#3f8f86', '#b8682f', '#a8527f', '#8f2438', '#7d8bb3', '#d9808a', '#2b3444'];
  var RED = '#d9452f', PALE = '#e2d8c8', PAPER = '#faf6ef';
  function rgb(h) { var v = parseInt(h.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function out3(v) { v = 1 - clamp(v, 0, 1); return 1 - v * v * v; }
  function io(v) { v = clamp(v, 0, 1); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; }
  function back(v) { v = clamp(v, 0, 1) - 1; return 1 + 2.3 * v * v * v + 1.3 * v * v; }
  var seed = 7; function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  function paint(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; var k = c.getContext('2d'), im = k.createImageData(w, h), d = im.data, o = [0, 0, 0, 0]; for (var j = 0, p = 0; j < h; j++) for (var i = 0; i < w; i++, p += 4) { o[3] = 0; f(i + 0.5, j + 0.5, o); d[p] = o[0]; d[p + 1] = o[1]; d[p + 2] = o[2]; d[p + 3] = o[3] * 255; } k.putImageData(im, 0, 0); return c; }

  // ---- a sugar bead: soft key from the upper left, light bounced off the paper below ----
  var beads = {};
  function bead(col, soft) {
    var key = col + (soft || 0); if (beads[key]) return beads[key];
    var S = Math.round(clamp(rad * D * (soft ? 3.2 : 2.6), 16, 120)), c = rgb(col), R = S / 2 - (soft ? S * 0.12 : 1), aa = soft ? S * 0.11 : 0.8;
    return (beads[key] = paint(S, S, function (px, py, o) {
      var u = (px - S / 2) / R, v = (py - S / 2) / R, r = Math.sqrt(u * u + v * v); if (r > 1.3) return;
      var z = Math.sqrt(Math.max(0, 1 - r * r)), l = clamp(-u * 0.42 - v * 0.62 + z * 0.66, 0, 1), b = clamp(v * 0.55 + 0.1, 0, 1) * (1 - z) * 0.5, hl = Math.pow(clamp(-u * 0.36 - v * 0.5 + z * 0.79, 0, 1), 26) * 0.6;
      var k = 0.5 + l * 0.62; for (var q = 0; q < 3; q++) o[q] = Math.min(255, c[q] * k + [250, 236, 214][q] * b * 0.35 + 255 * hl);
      o[3] = clamp((1 - r) * R / aa + 0.5, 0, 1) * (soft ? 0.86 : 1);
    }));
  }
  var shadowC = null;
  function shadow() { if (shadowC) return shadowC; var S = 64; return (shadowC = paint(S, S, function (px, py, o) { var r = Math.hypot(px - 32, py - 32) / 32; o[0] = 84; o[1] = 62; o[2] = 40; o[3] = Math.pow(clamp(1 - r, 0, 1), 1.7) * 0.42; })); }

  // ---- the capsule: two halves lying along x, seen in a studio with one long softbox above ----
  var capR = 0, capL = 0, halfRed = null, halfClear = null;
  function half(red) {
    var R = capR * D * (red ? 1.035 : 1), L = capL * D, w = Math.ceil(L + R + R * 0.3 + 4), h = Math.ceil(R * 2 + 4), x0 = R * 0.28 + 2, y0 = h / 2;
    return paint(w, h, function (px, py, o) {
      var X = px - x0, Y = py - y0, v = Y / R, r = X > L ? Math.hypot(X - L, Y) : Math.abs(Y), e = R - r + 0.5; if (e <= 0) return;
      var u = X > L ? (X - L) / R : 0, z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), lip = X + Math.sqrt(Math.max(0, 1 - v * v)) * R * (red ? 0.24 : 0.16); // the open edge, seen a little from the front
      if (lip < 0) return; var a = Math.min(1, e) * Math.min(1, lip);
      var ry = 2 * z * v, rz = 2 * z * z - 1, rx = 2 * z * u, fres = 0.04 + 0.96 * Math.pow(1 - z, 4.2);
      var box = ss(-0.94, -0.84, ry) * (1 - ss(-0.5, -0.42, ry)) * ss(-0.55, -0.2, rz) * (0.72 + 0.28 * ss(-L * 0.2, L * 0.5, X)) * (1 - ss(0.55, 0.85, rx));
      var fill = ss(0.62, 0.8, ry) * (1 - ss(0.93, 0.99, ry)) * 0.3, rim = Math.pow(1 - z, 2.4), edge = Math.exp(-lip / (R * 0.05));
      if (red) { var k = 0.44 + 0.66 * clamp(-v * 0.5 + z * 0.62 + 0.08, 0, 1), s = box * 0.92 + fill * 0.55 + fres * 0.22; o[0] = Math.min(255, 222 * k + 255 * s + 30 * edge); o[1] = Math.min(255, 58 * k + 246 * s + 18 * edge); o[2] = Math.min(255, 38 * k + 238 * s + 12 * edge); o[3] = a; }
      else { var g = clamp(0.1 + rim * 0.62 + edge * 0.34, 0, 0.8), t = clamp(box * 0.95 + fill * 0.7, 0, 1); o[0] = 196 + 59 * t; o[1] = 184 + 71 * t; o[2] = 168 + 87 * t; o[3] = a * clamp(g + t * (1 - g), 0, 1); }
    });
  }

  // ---- the hundred places that spell 100: 22 beads in the one, 39 in each nought ----
  var B = [], rad = 7, box = {}, clearLen = 0;
  function layout() {
    W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; D = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    var u = Math.min(W * 0.8, 470, H * 0.62) / 296, cx = W / 2, cy = H * 0.47, left = cx - 148 * u, top = cy - 87 * u, P = []; rad = 7.75 * u;
    for (var r = 0; r < 10; r++) for (var c = 0; c < 2; c++) P.push([28 + c * 17.6, 7.8 + r * 17.6]);
    P.splice(2, 0, [11.5, 20]); P.splice(5, 0, [0, 34]);
    [118, 237].forEach(function (ox) {
      var ring = []; [[23, 50, 79.4], [16, 32.2, 61.6]].forEach(function (q) { // equal steps along the curve, not equal angles
        var N = 720, len = [0], pt = function (i) { var a = i / N * 2 * PI - PI / 2, s = Math.sin(a), k = Math.cos(a), e = 0.86; return [Math.sign(k) * Math.pow(Math.abs(k), e) * q[1], Math.sign(s) * Math.pow(Math.abs(s), e) * q[2]]; };
        for (var i = 1, a = pt(0); i <= N; i++) { var b = pt(i); len[i] = len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; }
        for (var j = 0, m = 0; j < q[0]; j++) { while (len[m] < len[N] * j / q[0]) m++; var g = pt(m); ring.push([ox + g[0], 87 + g[1]]); }
      }); ring.sort(function (a, b) { return Math.round(a[1] / 13) - Math.round(b[1] / 13) || a[0] - b[0]; }); P = P.concat(ring);
    });
    capR = 47 * u; capL = 52 * u; clearLen = capL + capR * 0.55; seed = 11; box = { left: left, top: top, u: u, cx: cx, cy: cy, bottom: top + 175 * u };
    for (var i = 0; i < 100; i++) {
      var gx, gy, gz; do { gx = rnd() * clearLen + capR * 0.05; gy = (rnd() * 2 - 1) * capR; gz = (rnd() * 2 - 1) * capR; } while (Math.hypot(gy, gz, Math.max(0, gx - capL)) > capR - rad * 0.95);
      var an = rnd() * 2 * PI, sp = (0.5 + rnd() * 0.8) * Math.min(W, H) * 0.42;
      var o = B[i] || {}; o.i = i; o.x = left + P[i][0] * u; o.y = top + P[i][1] * u; o.gx = gx; o.gy = gy; o.gz = gz / capR; o.bx = Math.cos(an) * sp; o.by = Math.sin(an) * sp * 1.15; o.bz = rnd() * 2 - 0.8; o.w = rnd() * 6.28;
      o.hue = HUE[parseInt(SYS[i], 12)]; o.end = first ? o.hue : done[i + 1] ? RED : PALE; B[i] = o;
    }
    beads = {}; halfRed = half(true); halfClear = half(false);
    var med = document.getElementById('sp-med'), line = document.getElementById('sp-line');
    if (med) { med.style.left = (left - 3 * u) + 'px'; med.style.top = (top - 78 * u) + 'px'; med.style.fontSize = 66 * u + 'px'; }
    if (line) { line.style.left = left + 'px'; line.style.top = (box.bottom + 30 * u) + 'px'; line.style.width = Math.max(292 * u, Math.min(280, W - left - 16)) + 'px'; }
  }
  function put(img, px, py, r, sy) { x.drawImage(img, px - r, py - r * (sy || 1), r * 2, r * 2 * (sy || 1)); }

  // ---- one frame at time t (ms) ----
  var hole = 0, holeAt = null;
  function draw(t) {
    x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
    var g = x.createRadialGradient(W * 0.42, H * 0.32, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(226,212,190,.42)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    var cx = box.cx, cy = box.cy, tin = clamp((t - T[0]) / (mode === 'first' ? 700 : 340), 0, 1), op = clamp((t - T[1]) / (mode === 'first' ? 900 : 620), 0, 1), crack = clamp((t - T[1] + 190) / 190, 0, 1);
    var ang = -0.52 + (1 - out3(tin)) * -1.5 + Math.sin(t / 620) * 0.012 * (1 - op), y = cy - (1 - back(tin)) * H * 0.62, shake = crack < 1 && crack > 0 ? Math.sin(t / 9) * 1.6 * crack : 0;
    var gap = -4 * Math.sin(crack * PI) * (op ? 0 : 1) + (op * 0.35 + 0.65 * op * op) * Math.max(W * 0.72, 330) + ss(0, 0.16, op) * capR * 0.55, ca = Math.cos(ang), sa = Math.sin(ang), cap = op < 1 && tin > 0;
    if (cap) { // shadow on the paper
      var far = 1 - back(tin); x.save(); x.globalAlpha = (1 - op) * clamp(1 - far * 1.2, 0, 1); x.translate(cx, cy + capR * 2.05); x.drawImage(shadow(), -(capL + capR) * 1.25, -capR * 0.42, (capL + capR) * 2.5, capR * 0.84); x.restore();
    }
    // place the beads
    var L = [];
    for (var i = 0; i < 100; i++) {
      var o = B[i], q = clamp((t - T[2] - (mode === 'first' ? i * 7 : i * 3)) / FLY, 0, 1), px, py, z = 0, s = 1, col = o.end;
      var jig = (1 - tin) * 6 + crack * (op ? 0 : 3), lx = o.gx + Math.sin(t / 60 + o.w) * jig, ly = o.gy + Math.cos(t / 52 + o.w) * jig;
      if (q <= 0) { if (tin <= 0) continue; px = cx + lx * ca - ly * sa + shake; py = y + lx * sa + ly * ca; z = o.gz - 3; col = o.hue; }
      else if (q >= 1) { px = o.x; py = o.y; }
      else {
        var ax = cx + lx * ca - ly * sa, ay = cy + lx * sa + ly * ca, e = io(q), m = 1 - e, k1 = 3 * m * m * e, k2 = 3 * m * e * e;
        px = m * m * m * ax + k1 * (ax + o.bx * 1.5) + k2 * (o.x + o.bx * 0.7 - o.by * 0.35) + e * e * e * o.x; py = m * m * m * ay + k1 * (ay + o.by * 1.5) + k2 * (o.y + o.by * 0.7 + o.bx * 0.35) + e * e * e * o.y;
        z = Math.sin(PI * e) * o.bz; s = 1 + z * 0.85; col = q < 0.72 ? o.hue : o.end;
      }
      var hit = q >= 1 ? Math.exp(-(t - T[2] - (mode === 'first' ? i * 7 : i * 3) - FLY) / 90) : 0; s *= 1 + hit * 0.22;
      if (q >= 1) py += Math.sin(t / 900 - o.x / 46) * 0.7; // a slow breath while the app loads
      var now = i + 1 === next && !first && q >= 1; if (now) { col = RED; s *= 1.16 + Math.sin(t / 210) * 0.1; }
      L.push([px, py, z, s, col, q, now]);
    }
    L.sort(function (a, b) { return a[2] - b[2]; });
    var flat = shadow(); L.forEach(function (b) { if (b[5] > 0.55 && b[2] < 0.6) { x.globalAlpha = ss(0.55, 1, b[5]); put(flat, b[0] + rad * 0.22, b[1] + rad * 0.5, rad * 1.5); } }); x.globalAlpha = 1;
    var inside = function (b) { return b[2] < -1.5; };
    L.forEach(function (b) { if (inside(b)) put(bead(b[4]), b[0], b[1], rad * 0.98); });
    if (cap) [[halfClear, 1], [halfRed, -1]].forEach(function (h) {
      var im = h[0], w = im.width / D, hh = im.height / D; x.save(); x.globalAlpha = 1 - ss(0.6, 1, op); x.translate(cx + ca * gap * h[1] + shake, y + sa * gap * h[1] + op * op * 60 * h[1]); x.rotate(ang + op * 0.9 * h[1]); x.scale(h[1], 1); x.drawImage(im, -(capR * 0.28 + 2 / D), -hh / 2, w, hh); x.restore();
    });
    L.forEach(function (b) {
      if (inside(b)) return; var soft = b[3] > 1.5; if (soft) put(bead(b[4], 1), b[0], b[1], rad * b[3] * 1.12); else put(bead(b[4]), b[0], b[1], rad * b[3]);
      if (b[6]) { var p = (t / 1300) % 1; x.globalAlpha = (1 - p) * 0.55; x.strokeStyle = RED; x.lineWidth = 2; x.beginPath(); x.arc(b[0], b[1], rad * (1.3 + p * 1.5), 0, 2 * PI); x.stroke(); x.globalAlpha = 1; }
    });
    if (hole > 0 && holeAt) { // today's bead opens onto the app behind
      var R = hole;
      x.fillStyle = RED; x.beginPath(); x.arc(holeAt[0], holeAt[1], R + rad * 2.2, 0, 2 * PI); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(holeAt[0], holeAt[1], R, 0, 2 * PI); x.fill(); x.globalCompositeOperation = 'source-over';
    }
  }

  // ---- words ----
  var line = document.getElementById('sp-line');
  if (line) {
    var b = document.createElement('b'), s = document.createElement('span');
    if (n >= 100) { b.textContent = 'All 100 days taken'; s.textContent = 'The plan is yours. Revisit any topic.'; }
    else if (first) { b.textContent = 'One hundred days of medicine'; s.textContent = 'Twelve specialties. One dose a day.'; }
    else { b.textContent = 'Day ' + next + ' of 100'; s.textContent = me.title ? String(me.title).slice(0, 60) : 'One dose of medicine a day'; }
    line.textContent = ''; line.appendChild(b); line.appendChild(s);
  }
  var t0 = performance.now(), raf = 0, gone = false, leaving = 0, after = null, wordsAt = mode === 'first' ? 2700 : mode === 'day' ? 1450 : 0;
  function loop() {
    if (gone) return; var t = performance.now() - t0; if (t > wordsAt) el.classList.add('sp-words');
    if (leaving) { var k = clamp((performance.now() - leaving) / 620, 0, 1), far = Math.hypot(Math.max(holeAt[0], W - holeAt[0]), Math.max(holeAt[1], H - holeAt[1])); hole = 0.01 + io(0.12 + k * 0.88) * far * 1.05; if (k > 0.05) el.classList.remove('sp-words'); if (k >= 1) { gone = true; el.classList.add('hidden'); cv.width = cv.height = 1; if (after) after(); return; } }
    draw(t); raf = requestAnimationFrame(loop);
  }
  layout(); el.classList.add('sp-on', 'sp-' + mode);
  window.addEventListener('resize', function () { if (!gone) layout(); });
  loop();
  window.med100Splash = {
    /** Shortest time the entrance should stay, in ms from the moment it began. */
    min: T[3], start: t0, mode: mode,
    /** Open today's bead onto the app. The app must already be drawn underneath. */
    leave: function (cb) {
      after = cb; if (calm) { el.classList.add('is-leaving'); setTimeout(function () { gone = true; el.classList.add('hidden'); if (cb) cb(); }, 300); return; }
      var o = B[(first ? 1 : next) - 1]; holeAt = [o.x, o.y]; leaving = performance.now();
    },
    /** For tests: draw a given moment. */
    at: function (t, h) { cancelAnimationFrame(raf); gone = true; if (h) { var o = B[(first ? 1 : next) - 1]; holeAt = [o.x, o.y]; hole = h; } draw(t); el.classList.toggle('sp-words', t > wordsAt && !h); },
  };
  // a tap goes straight in as soon as the app is ready
  el.addEventListener('pointerdown', function () { window.med100Splash.min = 0; window.dispatchEvent(new Event('med100-skip')); });
})();
