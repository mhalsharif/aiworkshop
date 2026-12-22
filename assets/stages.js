/* The workshop as one picture, seen from further and further away: a network with one hidden layer is the MLP of a transformer block, the block
   is one of the 12 blocks of a GPT, and a model like it works in a loop with tools as an agent.
   Real numbers: the network's values are computed below from its weights; the word vectors (first 6 of 768 numbers), the attention
   weights (block 5, head 4, as in session 6) and the three next words come from GPT-2 small. */
(function () {
  var box = document.getElementById("stages"); if (!box) return;
  var cv = box.querySelector("canvas"), ctx = cv.getContext("2d"), nameEl = document.getElementById("st-name"), doesEl = document.getElementById("st-does"), text = box.querySelector(".st-text"), dots = [].slice.call(box.querySelectorAll(".st-dots button:not(#st-btn)")), btn = document.getElementById("st-btn");
  var STAGE = [["A network with one hidden layer", "weighted sums, then activations"], ["One transformer block", "attention, then an MLP: the same kind of network"], ["GPT", "12 blocks, then the next word"], ["Agent", "a model in a loop: think, act, observe"]];
  var WORDS = ["The", "animal", "didn", "’t", "cross", "the", "street", "because", "it"];
  var EMB = [[-2, -1, 2, -2, -4, -2], [3, -2, 0, -6, -6, 5], [0, -2, 6, 0, 4, -4], [1, -2, 2, 1, 4, -2], [3, -1, 2, -5, -3, -5], [-1, 0, 2, 1, -1, -2], [-2, -2, 1, -3, -2, 1], [3, 2, 1, -6, 3, -2], [1, -2, 1, 2, -2, -1]];
  var ATT = [[100], [90, 10], [10, 89, 1], [16, 80, 4, 1], [9, 87, 2, 0, 1], [62, 28, 2, 1, 6, 2], [59, 28, 3, 2, 4, 3, 1], [12, 20, 7, 2, 48, 6, 2, 3], [9, 85, 2, 0, 1, 0, 0, 1, 2]];
  var NEXT = [["was", 41], ["didn", 9], ["had", 7]];
  /* a small network that really computes: h = ReLU(W1 x), y = W2 h */
  var IN = [.9, -.4, .6, .2], W1 = [[.8, .3, -.5, .4], [-.6, .5, .2, .9], [.4, -.9, .7, -.3], [-.7, -.2, -.4, .6], [.2, .6, .9, -.8], [-.3, -.8, .1, .5], [.9, -.1, .4, .2], [-.5, .7, -.6, -.4]], W2 = [[.6, -.4, .5, .3, -.7, .2, .4, -.5], [-.3, .8, .6, -.6, .4, .7, -.2, .3], [.5, .2, -.7, .4, .6, -.3, .8, .1], [-.6, .3, .4, .7, -.2, .5, .5, -.8]];
  var dot = function (a, b) { return a.reduce(function (t, v, i) { return t + v * b[i]; }, 0); }, HID = W1.map(function (w) { return Math.max(0, dot(w, IN)); }), OUTV = W2.map(function (w) { return dot(w, HID); }), VAL = [IN, HID, OUTV], WT = [W1, W2];

  var HOLD = [4.6, 5.4, 6.0, 8.4], MOVE = [2.0, 2.0, 2.0, 2.6], START = [0], FONT = "'Source Sans 3', sans-serif", PALE = [190, 226, 240], AMBER = [255, 190, 84];
  for (var i = 0; i < 4; i++) START.push(START[i] + HOLD[i] + MOVE[i]); var LOOP = START[4];
  var clamp = function (t) { return Math.max(0, Math.min(1, t)); }, ramp = function (x, a, b) { var t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, ease = function (t) { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); };
  var col = function (m, a) { return "rgba(" + PALE.map(function (v, i) { return Math.round(v + (AMBER[i] - v) * m); }).join(",") + "," + a + ")"; };

  /* ---------- the one picture, in its own units; the network is at the centre ---------- */
  var NX = [-1.12, 0, 1.12], NET = [4, 8, 4].map(function (n, l) { var o = []; for (var i = 0; i < n; i++) o.push([NX[l], ((n - 1) / 2 - i) * (l === 1 ? .335 : .60)]); return o; });
  var KX = -4.55, QX = -2.55, RX = 2.42, VX = -5.02, WY = function (i) { return (4 - i) * .335; }, F = { x0: -4.92, x1: 2.80, y0: -2.02, y1: 1.98 }, OFF = [.40, .20], CELL = .092;
  var MID = [1.14, 1.08], RING = 7.0, PANEL = { x: 20.6, y: 1.08, w: 6.6, h: 15.4 }, TOOLS = [["search", 5.7], ["calculator", .85], ["code", -4.0]];
  var VIEW = [{ x: 0, y: -.10, w: 2.9, h: 3.25 }, { x: -2.02, y: -.02, w: 10.0, h: 4.25 }, { x: 1.42, y: .86, w: 17.2, h: 7.1 }, { x: 8.9, y: 1.08, w: 31.4, h: 21.6 }];
  var W, H, dpr, U, CX, CY, clock = 0;
  var unit = function (v) { return Math.min(W / v.w, H / v.h); }, X = function (x) { return W / 2 + (x - CX) * U; }, Y = function (y) { return H / 2 - (y - CY) * U; };

  function halo(x, y, r, m, a) { if (a <= 0) return; var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col(m, a)); g.addColorStop(1, col(m, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function node(x, y, r, m, a) { var px = Math.max(1.4, r * U); x = X(x); y = Y(y); if (m > .05) halo(x, y, px * 2.4, 1, .38 * m * a); ctx.fillStyle = col(m, a); ctx.beginPath(); ctx.arc(x, y, px, 0, 7); ctx.fill(); }
  function plus(x, y, m, a) { var r = .10 * U; if (r < 3.2) return node(x, y, .075, m, a); x = X(x); y = Y(y); if (m > .05) halo(x, y, r * 2.4, 1, .38 * m * a); ctx.fillStyle = "rgba(2,58,84," + a + ")"; ctx.strokeStyle = col(m, a); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - r * .5, y); ctx.lineTo(x + r * .5, y); ctx.moveTo(x, y - r * .5); ctx.lineTo(x, y + r * .5); ctx.stroke(); }
  function line(p, q, m, a, w) { ctx.strokeStyle = col(m, a); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(q[0]), Y(q[1])); ctx.stroke(); }
  function curve(p, q, m, a, w) { var d = (q[0] - p[0]) * .5; ctx.strokeStyle = col(m, a); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.bezierCurveTo(X(p[0] + d), Y(p[1]), X(q[0] - d), Y(q[1]), X(q[0]), Y(q[1])); ctx.stroke(); }
  function onCurve(p, q, f) { var d = (q[0] - p[0]) * .5, n = 1 - f, a = n * n * n, b = 3 * n * n * f, c = 3 * n * f * f, e = f * f * f; return [a * p[0] + b * (p[0] + d) + c * (q[0] - d) + e * q[0], (a + b) * p[1] + (c + e) * q[1]]; }
  function spark(p, r, a) { if (a <= 0) return; halo(X(p[0]), Y(p[1]), r * 3, 1, .55 * a); ctx.fillStyle = "rgba(255,244,220," + a + ")"; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), r, 0, 7); ctx.fill(); }
  function round(x0, y0, w, h, r) { ctx.beginPath(); ctx.moveTo(x0 + r, y0); ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, r); ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, r); ctx.arcTo(x0, y0 + h, x0, y0, r); ctx.arcTo(x0, y0, x0 + w, y0, r); ctx.closePath(); }
  function frame(dx, dy, m, a, solid) { round(X(F.x0 + dx), Y(F.y1 + dy), (F.x1 - F.x0) * U, (F.y1 - F.y0) * U, Math.min(10, .16 * U + 2)); if (solid) { ctx.fillStyle = "rgba(2,58,84," + solid + ")"; ctx.fill(); } if (m > .05) { ctx.fillStyle = col(1, .16 * m * a); ctx.fill(); } ctx.strokeStyle = col(m, a); ctx.lineWidth = 1.2 + m * .8; ctx.stroke(); }
  function word(t, x, y, size, m, a, align, bold, dark) { if (a <= 0) return; ctx.globalAlpha = a; ctx.font = (bold ? "700 " : "600 ") + size + "px " + FONT; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; ctx.fillStyle = dark ? "#04304a" : m ? "#ffc163" : "#ffffff"; ctx.fillText(t, x, y); ctx.globalAlpha = 1; }
  function arrow(p, a1, a2, q, m, a) { ctx.strokeStyle = col(m, a); ctx.lineWidth = 1.8 + m; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.bezierCurveTo(X(a1[0]), Y(a1[1]), X(a2[0]), Y(a2[1]), X(q[0]), Y(q[1])); ctx.stroke(); var t = Math.atan2(Y(q[1]) - Y(a2[1]), X(q[0]) - X(a2[0])), s = 8; ctx.beginPath(); ctx.moveTo(X(q[0]) - s * Math.cos(t - .5), Y(q[1]) - s * Math.sin(t - .5)); ctx.lineTo(X(q[0]), Y(q[1])); ctx.lineTo(X(q[0]) - s * Math.cos(t + .5), Y(q[1]) - s * Math.sin(t + .5)); ctx.stroke(); }
  function bez(p, a, b, q, f) { var n = 1 - f, w = [n * n * n, 3 * n * n * f, 3 * n * f * f, f * f * f]; return [0, 1].map(function (k) { return w[0] * p[k] + w[1] * a[k] + w[2] * b[k] + w[3] * q[k]; }); }
  var ICON = [
    function (g) { g.beginPath(); g.arc(-14, -16, 54, 0, 7); g.stroke(); g.beginPath(); g.moveTo(27, 25); g.lineTo(72, 70); g.stroke(); },
    function (g) { g.strokeRect(-56, -78, 112, 156); g.strokeRect(-32, -54, 64, 22); [-6, 22, 50].forEach(function (y) { [-28, 0, 28].forEach(function (x) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke(); }); }); },
    function (g) { g.beginPath(); g.moveTo(-34, -44); g.lineTo(-78, 0); g.lineTo(-34, 44); g.moveTo(34, -44); g.lineTo(78, 0); g.lineTo(34, 44); g.moveTo(13, -60); g.lineTo(-13, 60); g.stroke(); }];

  /* where the camera is at time t: s runs 0 → 3 while it pulls back, then it dives in again */
  function camera(T) {
    var k = 0; while (T >= START[k + 1]) k++; var u = T - START[k], e = ease((u - HOLD[k]) / MOVE[k]), a = VIEW[k], b = VIEW[(k + 1) % 4], ua = unit(a), ub = unit(b);
    U = Math.exp(Math.log(ua) + (Math.log(ub) - Math.log(ua)) * e); var f = Math.abs(ua - ub) < 1e-6 ? e : (1 / ua - 1 / U) / (1 / ua - 1 / ub); CX = a.x + (b.x - a.x) * f; CY = a.y + (b.y - a.y) * f;
    return { k: k, u: u, e: e, s: k < 3 ? k + e : 3 * (1 - e) };
  }

  var shown = -1;
  function draw(time, still) {
    var T = time % LOOP, c = camera(T), s = c.s, i, j, l, n; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = ctx.lineJoin = "round";
    var A2 = ramp(s, .12, .62), A3 = ramp(s, 1.1, 1.7), A4 = ramp(s, 2.05, 2.75), far = 1 - ramp(s, 2.05, 2.4), wordsA = ramp(s, .45, .85) * far, solo = 1 - ramp(s, .05, .45), narrow = W < 420;
    /* one signal per step: it passes from left to right, stays a moment and fades */
    var ph = still ? .84 : clamp(c.u / HOLD[c.k]), end = still ? 1 : 1 - ramp(ph, .93, 1), wx = -99, lit = -1, done = 0;
    if (c.k === 0) wx = -1.45 + clamp((ph - .06) / .56) * 3.2; else if (c.k === 1) wx = -6.0 + clamp((ph - .04) / .74) * 9.2;
    else if (c.k === 2) { wx = -6.0 + clamp((ph - .02) / .30) * 9.2; lit = (ph - .32) / .34 * 11.5; done = ramp(ph, .66, .74) * end; } else wx = 9;
    var on = function (x) { return ramp(wx - x, 0, .28) * end; }, near = function (x) { var d = (x - wx) / .28; return Math.exp(-d * d) * end; };

    /* the agent: the model in a loop with its tools */
    if (A4 > 0) {
      var lap = 2.5, v = Math.max(0, c.k === 3 ? c.u : 0), nlap = Math.floor(v / lap), z = still ? .52 : (v % lap) / lap, tool = nlap % 3, over = c.k === 3 && nlap >= 3, live = c.k === 3 && !over ? 1 : 0; if (still) live = 1;
      var think = live * (1 - ramp(z, .20, .28) + ramp(z, .92, 1)), act = live * ramp(z, .20, .26) * (1 - ramp(z, .42, .48)), use = live * ramp(z, .42, .48) * (1 - ramp(z, .64, .70)), obs = live * ramp(z, .64, .70) * (1 - ramp(z, .90, .96)), fs = narrow ? 13 : 16;
      var a0 = [MID[0] + RING * .80, MID[1] + RING * .60 + .4], a3 = [PANEL.x - PANEL.w / 2 - .4, MID[1] + 4.6], a1 = [a0[0] + 2.6, a0[1] + 2.4], a2 = [a3[0] - 2.8, a3[1] + 2.2], b0 = [a3[0], MID[1] - 4.6], b3 = [a0[0], MID[1] - RING * .60 - .4], b1 = [b0[0] - 2.8, b0[1] - 2.2], b2 = [b3[0] + 2.6, b3[1] - 2.4];
      halo(X(MID[0]), Y(MID[1]), RING * 1.5 * U, 1, (.10 + .22 * think) * A4); ctx.strokeStyle = col(1, A4 * (.55 + .45 * think)); ctx.lineWidth = 2 + think; ctx.beginPath(); ctx.arc(X(MID[0]), Y(MID[1]), RING * U, 0, 7); ctx.stroke();
      arrow(a0, a1, a2, a3, act, A4 * (.5 + .5 * act)); arrow(b0, b1, b2, b3, obs, A4 * (.5 + .5 * obs));
      word("think", X(MID[0]), Y(MID[1] + RING) - 14, fs, think > .5, A4, "center", think > .5); word("act", X((a0[0] + a3[0]) / 2), Y(a0[1] + 1.95) - 13, fs, act > .5, A4, "center", act > .5); word("observe", X((b0[0] + b3[0]) / 2), Y(b0[1] - 1.95) + 13, fs, obs > .5, A4, "center", obs > .5);
      if (act > .05) spark(bez(a0, a1, a2, a3, ramp(z, .22, .46)), 3, act * A4); if (obs > .05) spark(bez(b0, b1, b2, b3, ramp(z, .66, .92)), 3, obs * A4);
      round(X(PANEL.x - PANEL.w / 2), Y(PANEL.y + PANEL.h / 2), PANEL.w * U, PANEL.h * U, 10); ctx.fillStyle = "rgba(2,58,84," + .55 * A4 + ")"; ctx.fill(); ctx.strokeStyle = col(0, .6 * A4); ctx.lineWidth = 1.2; ctx.stroke();
      var icon = 2.75 * U / 200; TOOLS.forEach(function (t, n) { var m = n === tool ? use : 0, y = PANEL.y - .85 + t[1]; if (m > .05) halo(X(PANEL.x), Y(y), 2.6 * U, 1, .4 * m * A4); ctx.save(); ctx.translate(X(PANEL.x), Y(y)); ctx.scale(icon, icon); ctx.lineWidth = 2.2 / icon; ctx.strokeStyle = col(m, A4); ICON[n](ctx); ctx.restore(); word(t[0], X(PANEL.x), Y(y - 1.35) + 9, narrow ? 11 : 13, m > .5, A4); });
      word("tools", X(PANEL.x), Y(PANEL.y + PANEL.h / 2) - 13, fs, 0, A4);
      var ans = over ? ramp(v, 3 * lap, 3 * lap + .4) : 0, ax = X(MID[0]), ay = Y(MID[1] - RING); ctx.strokeStyle = col(1, A4 * (.30 + .70 * ans)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay + 5); ctx.lineTo(ax, ay + 19); ctx.moveTo(ax - 4, ay + 14); ctx.lineTo(ax, ay + 19); ctx.lineTo(ax + 4, ay + 14); ctx.stroke(); word("answer", ax, ay + 30, fs, 1, A4 * (.35 + .65 * ans), "center", true);
    }

    /* the other 11 blocks, behind the first one */
    if (A3 > 0) for (l = 11; l >= 1; l--) { var m = Math.exp(-(lit - l) * (lit - l) / .9) * end, out = ramp(A3 * 14, l * .9, l * .9 + 4); if (out > 0) { frame(l * OFF[0] * out, l * OFF[1] * out, m, .62 * out + .38 * m, .90 * out); } }
    if (A3 > 0 && far > 0) {
      var a = A3 * far, bx = X(F.x1 + 11 * OFF[0]), top = Y(.06), lx = X(6.95), ls3 = narrow ? 11 : 14, rowH = Math.max(15, .56 * U), full = 1.55 * U, y0 = Y(-1.12);
      ctx.strokeStyle = col(1, a * (.30 + .70 * done)); ctx.lineWidth = 1.8; ctx.beginPath(); var qx = bx - .5 * U; ctx.moveTo(qx, top); ctx.lineTo(qx, y0 - rowH * .95); ctx.moveTo(qx - 4, y0 - rowH * .95 - 5); ctx.lineTo(qx, y0 - rowH * .95); ctx.lineTo(qx + 4, y0 - rowH * .95 - 5); ctx.stroke();
      NEXT.forEach(function (w, n) { var y = y0 + (n - .15) * rowH, bw = full * w[1] / 41; ctx.fillStyle = col(n ? 0 : 1, a * (n ? .16 + .34 * done : .22 + .78 * done)); ctx.fillRect(lx, y - rowH * .31, Math.max(2, bw * (.25 + .75 * done)), rowH * .62); word(w[0], lx - 6, y, ls3, n === 0, a * (.35 + .65 * done), "right", n === 0); word(w[1] + " %", lx + bw + 5, y, ls3 - 1, n === 0, a * done, "left"); });
      word("× 12", X(F.x0 + 5.5 * OFF[0]) - 6, Y(F.y1 + 5.5 * OFF[1]) - 11, narrow ? 13 : 15, 0, ramp(s, 1.6, 1.95) * far, "right");
    }

    /* the first block: words as vectors, attention, then the network, with skip connections */
    if (A2 > 0) {
      frame(0, 0, 0, .75 * A2, .90 * A3);
      if (wordsA > 0) for (i = 0; i < 9; i++) { var key = i === 1 || i === 8 ? 1 : 0; EMB[i].forEach(function (v, n) { ctx.fillStyle = col(v > 0 ? 1 : 0, wordsA * (.14 + .80 * Math.pow(Math.abs(v) / 6, .8))); ctx.fillRect(X(VX - (6 - n) * CELL), Y(WY(i) + .105), CELL * U - .8, .21 * U); }); word(WORDS[i], X(VX - 6 * CELL) - 6, Y(WY(i)), Math.max(10, Math.min(15, .245 * U)), key, wordsA * clamp((.335 * U - 8.4) / 1.6), "right"); }
      for (i = 0; i < 9; i++) line([VX, WY(i)], [KX, WY(i)], on(VX) * .7, wordsA * .35, lw2());
      for (i = 0; i < 9; i++) for (j = 0; j <= i; j++) { var v = ATT[i][j] / 100; if (v < .015) continue; var hot = i === 8 && j === 1, p0 = [KX, WY(j)], q0 = [QX, WY(i)], f2 = clamp((wx - KX) / (QX - KX)); curve(p0, q0, hot ? 1 : 0, A2 * (hot ? .55 + .45 * on(KX) : .08 + .42 * v), hot ? Math.max(1.8, .075 * U) : Math.max(.5, (.4 + 2.4 * v) * Math.min(1, U / 60)));
        if (v > .08 && f2 > 0 && f2 < 1) spark(onCurve(p0, q0, f2), Math.max(1, (.9 + 1.7 * v) * Math.min(1.1, U / 60)), A2 * Math.min(1, v * 1.6) * far); }
      for (i = 0; i < 9; i++) for (j = 0; j < 4; j++) { var it = i === 8; line([QX, WY(i)], NET[0][j], it ? on(QX) : 0, A2 * (it ? .22 + .45 * on(QX) : .09), lw2()); line(NET[2][j], [RX, WY(i)], it ? on(1.2) : 0, A2 * (it ? .22 + .45 * on(1.2) : .09), lw2()); }
      /* the skip connections of "it": around attention, then around the network */
      [[KX, QX], [QX, RX]].forEach(function (q) { var y = WY(8), low = y - .34, m = on(q[0]); ctx.strokeStyle = col(m, A2 * (.40 + .50 * m)); ctx.lineWidth = Math.max(1, Math.min(1.8, U / 34)); ctx.beginPath(); ctx.moveTo(X(q[0]), Y(y)); ctx.bezierCurveTo(X(q[0] + .10), Y(low), X(q[0] + .15), Y(low), X(q[0] + .45), Y(low)); ctx.lineTo(X(q[1] - .45), Y(low)); ctx.bezierCurveTo(X(q[1] - .15), Y(low), X(q[1] - .10), Y(low), X(q[1]), Y(y) + .10 * U); ctx.stroke(); });
      for (i = 0; i < 9; i++) { var am = i === 1 || i === 8 ? 1 : 0; node(KX, WY(i), .075, Math.max(am * .9, on(KX) * .5), A2); plus(QX, WY(i), Math.max(i === 8 ? on(QX) : 0, near(QX)), A2); plus(RX, WY(i), Math.max(i === 8 ? on(RX) : 0, near(RX)), A2); }
      var la = A2 * far, ls = Math.max(11, Math.min(16, .27 * U)); word("attention", X((KX + QX) / 2), Y(1.70), ls, 0, la); word("MLP", X(0), Y(1.70), ls, 0, la);
      var small = Math.max(10, Math.min(13, .215 * U)), d2 = ramp(s, .6, .95) * (1 - ramp(s, 1.05, 1.4)); word("skip connections", X(0), Y(-1.86), small, 0, .8 * d2);
      if (d2 > 0) { var mp = onCurve([KX, WY(1)], [QX, WY(8)], narrow ? .50 : .56), tw = small * 2.5; ctx.fillStyle = "rgba(2,58,84," + .9 * d2 + ")"; ctx.fillRect(X(mp[0]) + (narrow ? 5 : 8), Y(mp[1]) - small * .75, tw, small * 1.5); word("85 %", X(mp[0]) + (narrow ? 5 : 8) + tw / 2, Y(mp[1]), small, 1, d2, "center", true); }
    }
    function lw2() { return Math.max(.6, Math.min(1.2, U / 60)); }

    /* the network: always here, first alone, then as one part of the block */
    for (l = 0; l < 2; l++) NET[l].forEach(function (p, a) { NET[l + 1].forEach(function (q, b) {
      var w = Math.abs(WT[l][b][a]), alive = l === 0 || HID[a] > 0 ? 1 : 0, f = clamp((wx - p[0]) / (q[0] - p[0])), m = on(p[0]) * alive * (l === 1 || HID[b] > 0 ? 1 : .25);
      line(p, q, m * .9, (.10 + .30 * w) * (1 + .5 * m), Math.max(.6, (.5 + 2.1 * w) * Math.min(1, U / 105))); if (f > 0 && f < 1 && alive && w > .45) spark([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], Math.max(1, Math.min(2.8, U * .022)), .95 * end); }); });
    NET.forEach(function (layer, n) { layer.forEach(function (p, a) {
      var v = VAL[n][a], o = on(p[0]), zero = n === 1 && v === 0, r = n === 1 ? .128 : .145, big = clamp((r * U - 9) / 5);
      if (zero && o > 0) { node(p[0], p[1], r, 0, 1 - o * .999); ctx.globalAlpha = 1; var px = Math.max(1.4, r * U); ctx.fillStyle = "rgba(4,48,74," + o + ")"; ctx.strokeStyle = col(0, .55 * o); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), px, 0, 7); ctx.fill(); ctx.stroke(); }
      else node(p[0], p[1], r, o * (n === 1 ? .45 + .55 * clamp(v) : n === 2 ? 1 : .55), 1);
      if (big > 0 && o > 0) word(v === 0 ? "0" : v.toFixed(1).replace("-", "−"), X(p[0]), Y(p[1]) + .5, Math.min(15, r * U * .95), 0, big * o, "center", true, !zero);
    }); });
    if (solo > 0) ["inputs", "hidden layer", "outputs"].forEach(function (t, n) { word(t, X(NX[n]), Y(-1.53), narrow ? 12 : 14, 0, .85 * solo); });

    var now = c.e > .5 ? (c.k + 1) % 4 : c.k;
    if (now !== shown) { shown = now; nameEl.textContent = STAGE[now][0]; doesEl.textContent = STAGE[now][1]; dots.forEach(function (d, i) { d.setAttribute("aria-current", i === now ? "true" : "false"); }); }
    text.style.opacity = c.e > 0 && c.e < 1 ? Math.min(1, Math.abs(c.e - .5) * 3) : 1;
  }

  /* ---------- running it ---------- */
  var prev = 0, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches, seen = true, raf = 0, manual = false;
  function size() { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  function tick(now) { raf = 0; clock += Math.max(0, Math.min(.05, (now - prev) / 1000 || 0)); prev = now; draw(clock); if (playing && seen && !manual) raf = requestAnimationFrame(tick); }
  function go() { if (playing && seen && !raf && !manual) { prev = performance.now(); raf = requestAnimationFrame(tick); } }
  function label() { btn.textContent = playing ? "Pause" : "Play"; }
  function again() { size(); draw(clock, !playing); }
  again(); label(); btn.hidden = false;
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("600 15px 'Source Sans 3'"), document.fonts.load("700 19px 'Source Sans 3'")]).then(again);
  btn.addEventListener("click", function () { playing = !playing; label(); go(); });
  dots.forEach(function (d, i) { d.addEventListener("click", function () { clock = START[i] + .01; draw(clock, !playing); }); });
  addEventListener("resize", again);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; go(); }).observe(box);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) go(); });
  go();
  window.stageAnimation = { at: function (t) { manual = true; clock = t; draw(t); }, start: START, hold: HOLD, move: MOVE };
})();
