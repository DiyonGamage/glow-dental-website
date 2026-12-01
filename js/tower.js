/* ============================================================
   Colombo Lotus Tower — procedural SVG model
   Built from the real structure: tapering teal shaft, two LED ring
   platforms, a teal calyx bowl, a lotus bud made of three staggered
   rows of ribbed LED petals, a dark cap, a gold-lit crown and a mast.
   Coordinates: local box 520 x 1180, centre line x = 260, ground y = 1180.
   ============================================================ */
(function () {
  "use strict";

  var CX = 260;
  var G = {
    mastTop: 6, mastBot: 190,
    crownTop: 190, crownBot: 214,
    capTop: 214, capBot: 228,
    budTop: 228, budBot: 356,
    calyxBot: 410,
    neckBot: 440,
    shaftTop: 440, shaftBot: 1096,
    ground: 1180
  };
  var TILT = 0.1; // camera looks slightly up: horizontal circles bow upward at the front
  var uid = 0;

  function f(n) { return Math.round(n * 100) / 100; }
  function rad(d) { return d * Math.PI / 180; }

  /* ---------- bud silhouette (egg-shaped, Catmull–Rom through key radii) ---------- */
  var KEY = [[0, 38], [.14, 47], [.4, 53], [.66, 47.5], [.86, 36], [1, 22]];
  var LUT = (function () {
    var pts = [[-.12, 31]].concat(KEY).concat([[1.1, 12]]);
    var out = [];
    for (var i = 1; i < pts.length - 2; i++) {
      var p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2];
      for (var t = 0; t < 1; t += 0.02) {
        var t2 = t * t, t3 = t2 * t;
        var s = .5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        var r = .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([s, r]);
      }
    }
    return out;
  })();
  function R(s) {
    s = Math.max(0, Math.min(1, s));
    for (var i = 1; i < LUT.length; i++) {
      if (LUT[i][0] >= s) {
        var a = LUT[i - 1], b = LUT[i], k = (s - a[0]) / Math.max(1e-6, b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * k;
      }
    }
    return LUT[LUT.length - 1][1];
  }
  function Y(s) { return G.budBot - s * (G.budBot - G.budTop); }
  function P(theta, s) { // project a point on the bud surface
    var r = R(s);
    return [CX + r * Math.sin(theta), Y(s) - TILT * r * Math.cos(theta)];
  }

  /* ---------- petal outline + ribs ---------- */
  function halfW(t, hmax) { return hmax * (1 - Math.pow(t, 2.1)) * (0.72 + 0.28 * Math.sin(Math.min(1, t * 3) * Math.PI / 2)); }

  function petal(row, thetaC) {
    var N = 26, i, t, s, h, pts = [], d = "";
    for (i = 0; i <= N; i++) { t = i / N; s = row.s0 + (row.s1 - row.s0) * t; h = halfW(t, row.h); pts.push(P(thetaC - h, s)); }
    for (i = N; i >= 0; i--) { t = i / N; s = row.s0 + (row.s1 - row.s0) * t; h = halfW(t, row.h); pts.push(P(thetaC + h, s)); }
    var line = "M" + pts.map(function (p) { return f(p[0]) + " " + f(p[1]); }).join("L");
    d = line + "Z";
    var ribs = "", fr = [-.78, -.52, -.26, 0, .26, .52, .78];
    fr.forEach(function (k) {
      var seg = [];
      for (var j = 2; j <= 24; j++) {
        var tt = j / 26, ss = row.s0 + (row.s1 - row.s0) * tt, hh = halfW(tt, row.h) * k;
        var q = P(thetaC + hh, ss); seg.push(f(q[0]) + " " + f(q[1]));
      }
      ribs += "M" + seg.join("L");
    });
    return { d: d, edge: line, ribs: ribs };
  }

  var ROWS = [
    { n: 8, off: 0, s0: .58, s1: 1.0, h: rad(26), name: "top" },
    { n: 10, off: 18, s0: .30, s1: .80, h: rad(21), name: "mid" },
    { n: 10, off: 0, s0: -.02, s1: .53, h: rad(21.5), name: "low" }
  ];

  function budMarkup(p) {
    var petals = "", bloom = "", idx = 0;
    ROWS.forEach(function (row) {
      var list = [];
      for (var k = 0; k < row.n; k++) {
        var deg = row.off + k * (360 / row.n); if (deg > 180) deg -= 360;
        if (Math.abs(deg) > 112) continue;
        list.push(rad(deg));
      }
      list.sort(function (a, b) { return Math.abs(b) - Math.abs(a); });
      list.forEach(function (th) {
        var pe = petal(row, th), face = Math.max(0, Math.cos(th));
        var delay = (idx++ * 0.04).toFixed(3);
        petals += '<g class="lt-pt" style="--d:' + delay + 's">'
          + '<path d="' + pe.d + '" fill="#1b0420"/>'
          + '<path class="lt-pf" d="' + pe.d + '" fill="url(#' + p + 'pf)" data-o="' + (0.42 + 0.5 * face).toFixed(2) + '"/>'
          + '<path class="lt-rib" d="' + pe.ribs + '" fill="none" stroke="url(#' + p + 'led)" stroke-width=".85" stroke-linecap="round" data-o="' + (0.4 + 0.6 * face).toFixed(2) + '"/>'
          + '<path class="lt-led" d="' + pe.edge + '" fill="none" stroke="url(#' + p + 'led)" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" data-o="' + (0.6 + 0.4 * face).toFixed(2) + '"/>'
          + '</g>';
        bloom += '<path d="' + pe.edge + '" opacity="' + (0.35 + 0.65 * face).toFixed(2) + '"/>';
      });
    });
    return { petals: petals, bloom: bloom };
  }

  /* ---------- podium: glass pavilions under overlapping lotus-petal canopies ---------- */
  function canopy(halfW, base, h, n, p) {
    var x0 = CX - halfW, w = (halfW * 2) / n, out = "", i;
    for (i = 0; i < n; i++) {
      var xi = x0 + i * w - w * .08, xe = xi + w * 1.16, xm = (xi + xe) / 2, ww = xe - xi;
      var d = "M" + f(xi) + " " + base + "C" + f(xi + ww * .02) + " " + f(base - h * .34) + " " + f(xm - ww * .3) + " " + f(base - h * .84) + " " + f(xm) + " " + f(base - h)
        + "C" + f(xm + ww * .3) + " " + f(base - h * .84) + " " + f(xe - ww * .02) + " " + f(base - h * .34) + " " + f(xe) + " " + base + "Z";
      out += '<path d="' + d + '" fill="url(#' + p + 'can)"/>';
      out += '<path d="' + d + '" fill="url(#' + p + 'podShade)"/>';
      var rib = "";
      [-.46, -.16, .16, .46].forEach(function (k) {
        rib += "M" + f(xm + k * ww * .9) + " " + (base - 1) + "Q" + f(xm + k * ww * .62) + " " + f(base - h * .5) + " " + f(xm + k * ww * .08) + " " + f(base - h * .93);
      });
      out += '<path d="' + rib + '" fill="none" stroke="#a36f84" stroke-opacity=".32" stroke-width=".6"/>';
      out += '<path d="' + d.replace(/Z$/, "") + '" fill="none" stroke="#fffaf4" stroke-opacity=".95" stroke-width=".9" stroke-linejoin="round"/>';
    }
    return out;
  }

  function pavilion(halfW, y0, y1, n, p, lit) {
    var x0 = CX - halfW, out = "", i;
    out += '<rect x="' + f(x0) + '" y="' + y1 + '" width="' + f(halfW * 2) + '" height="' + (y0 - y1) + '" fill="url(#' + p + 'glass)"/>';
    var mull = "";
    for (i = 0; i <= n * 4; i++) { var mx = x0 + i * (halfW * 2 / (n * 4)); mull += "M" + f(mx) + " " + y1 + "V" + y0; }
    out += '<path d="' + mull + '" stroke="#0b2a31" stroke-opacity=".55" stroke-width=".6" fill="none"/>';
    if (lit) {
      var g = "";
      for (i = 0; i < n * 4; i++) {
        if ((i * 5 + n) % 7 === 0) continue;
        var wx = x0 + i * (halfW * 2 / (n * 4)) + .7;
        g += '<rect x="' + f(wx) + '" y="' + (y0 - 14) + '" width="' + f(halfW * 2 / (n * 4) - 1.4) + '" height="11"/>';
      }
      out += '<g fill="url(#' + p + 'win)" class="lt-win">' + g + '</g>';
    }
    // eave shadow under the canopy
    out += '<rect x="' + f(x0) + '" y="' + y1 + '" width="' + f(halfW * 2) + '" height="7" fill="url(#' + p + 'eave)"/>';
    return out;
  }

  function podiumMarkup(p) {
    var out = "";
    out += '<ellipse cx="' + CX + '" cy="1181" rx="270" ry="11" fill="url(#' + p + 'plaza)"/>';
    // inner tier first so the outer petals overlap it, like the layers of a lotus
    var tiers = [[64, 1104, 5, false], [108, 1122, 7, false], [152, 1140, 9, true], [198, 1158, 11, true]];
    tiers.forEach(function (t) {
      out += pavilion(t[0], t[1] + 20, t[1], t[2], p, t[3]) + canopy(t[0], t[1], 22, t[2], p);
    });
    // tall glazed lobby at the foot of the shaft
    var dots = "";
    for (var i = 0; i < 38; i++) { var x = CX - 259 + i * 14; dots += '<circle cx="' + f(x) + '" cy="1178.8" r="1.1"/>'; }
    out += '<g fill="#ffe2b0" opacity=".9" class="lt-twinkle">' + dots + '</g>';
    return out;
  }

  /* ---------- shaft ---------- */
  function shaftMarkup(p) {
    var hw0 = 20.5, hw1 = 37, y0 = G.shaftTop, y1 = G.shaftBot;
    var d = "M" + (CX - hw0) + " " + y0 + "L" + (CX - hw1) + " " + y1 + "L" + (CX + hw1) + " " + y1 + "L" + (CX + hw0) + " " + y0 + "Z";
    var seams = "", seamsHi = "";
    for (var y = y0 + 22; y < y1 - 4; y += 46) {
      var hw = hw0 + (hw1 - hw0) * ((y - y0) / (y1 - y0));
      seams += "M" + f(CX - hw) + " " + y + "H" + f(CX + hw);
      seamsHi += "M" + f(CX - hw) + " " + (y + 1.1) + "H" + f(CX + hw);
    }
    var out = '<path d="' + d + '" fill="url(#' + p + 'shaft)"/>';
    out += '<path d="' + d + '" fill="url(#' + p + 'rim)"/>';
    out += '<path d="' + seams + '" stroke="#04181c" stroke-opacity=".26" stroke-width=".8" fill="none"/>';
    out += '<path d="' + seamsHi + '" stroke="#7fd1c6" stroke-opacity=".10" stroke-width=".6" fill="none"/>';
    // soft vertical sheen
    out += '<path d="M' + (CX - hw0 * .32) + " " + y0 + "L" + (CX - hw1 * .32) + " " + y1 + '" stroke="#9be8dc" stroke-opacity=".12" stroke-width="5" fill="none"/>';
    // atmospheric haze toward the ground
    out += '<path d="' + d + '" fill="url(#' + p + 'haze)"/>';
    // aviation lights
    var lights = "";
    [496, 640, 800, 960].forEach(function (y, i) {
      var hw = hw0 + (hw1 - hw0) * ((y - y0) / (y1 - y0));
      [-.62, .62].forEach(function (k, j) {
        lights += '<circle class="lt-red" style="--b:' + ((i * .5 + j * .25) % 2).toFixed(2) + 's" cx="' + f(CX + hw * k) + '" cy="' + y + '" r="1.7"/>';
      });
    });
    out += '<g fill="#ff4a3a">' + lights + '</g>';
    return out;
  }

  /* ---------- discs, neck, calyx ---------- */
  function ring(y, hw, cls, p) {
    var tilt = 3.2;
    var d = "M" + (CX - hw) + " " + y + "Q" + CX + " " + (y - tilt * 2) + " " + (CX + hw) + " " + y;
    return d;
  }

  function neckMarkup(p) {
    var out = "";
    // neck (dark band under the bowl)
    out += '<path d="M' + (CX - 21) + " " + (G.calyxBot - 2) + "L" + (CX - 21) + " " + G.neckBot + "L" + (CX + 21) + " " + G.neckBot + "L" + (CX + 21) + " " + (G.calyxBot - 2) + 'Z" fill="url(#' + p + 'dark)"/>';
    // two ring platforms
    [[420, 33, "#9ff5c3"], [434, 31, "#7be0b0"]].forEach(function (r, i) {
      var y = r[0], hw = r[1];
      out += '<path d="M' + (CX - hw) + " " + y + "Q" + CX + " " + (y - 6) + " " + (CX + hw) + " " + y + "L" + (CX + hw - 2) + " " + (y + 5) + "Q" + CX + " " + (y - 1) + " " + (CX - hw + 2) + " " + (y + 5) + 'Z" fill="url(#' + p + 'disc)"/>';
      // dotted LEDs along the front edge
      var dots = "";
      for (var k = -9; k <= 9; k++) {
        var x = CX + k * (hw / 9.6), t = (x - CX) / hw, yy = y - 6 * (1 - t * t) * 0.5 + 2.6 + (1 - t * t) * 0;
        dots += '<circle cx="' + f(x) + '" cy="' + f(y + 3.2 - 3 * (1 - t * t)) + '" r="' + (i ? 1.05 : .95) + '"/>';
      }
      out += '<g fill="' + (i ? "#9ff5c3" : "#fffbe8") + '" class="lt-twinkle">' + dots + '</g>';
      if (i) out += '<path d="M' + (CX - hw + 1) + " " + (y + 5.2) + "Q" + CX + " " + (y - .6) + " " + (CX + hw - 1) + " " + (y + 5.2) + '" stroke="#7bf0b8" stroke-width="1.6" fill="none" opacity=".9"/>';
    });
    return out;
  }

  function calyxMarkup(p) {
    var yb = G.calyxBot, yt = G.budBot - 2;
    var d = "M" + (CX - 22) + " " + yb + "C" + (CX - 22) + " " + (yb - 22) + " " + (CX - 42) + " " + (yt + 18) + " " + (CX - 45) + " " + (yt - 5)
      + "Q" + CX + " " + (yt - 24) + " " + (CX + 45) + " " + (yt - 5)
      + "C" + (CX + 42) + " " + (yt + 18) + " " + (CX + 22) + " " + (yb - 22) + " " + (CX + 22) + " " + yb
      + "Q" + CX + " " + (yb - 5) + " " + (CX - 22) + " " + yb + "Z";
    var out = '<path d="' + d + '" fill="url(#' + p + 'calyx)"/>';
    out += '<path d="' + d + '" fill="url(#' + p + 'rim2)"/>';
    // rim highlight
    out += '<path d="M' + (CX - 45) + " " + (yt - 5) + "Q" + CX + " " + (yt - 24) + " " + (CX + 45) + " " + (yt - 5) + '" fill="none" stroke="#9bf0e0" stroke-opacity=".5" stroke-width="1.2"/>';
    // faint horizontal bands on the bowl
    out += '<path d="M' + (CX - 40) + " " + (yt + 14) + "Q" + CX + " " + (yt - 8) + " " + (CX + 40) + " " + (yt + 14) + '" fill="none" stroke="#052a30" stroke-opacity=".35" stroke-width=".8"/>';
    out += '<path d="M' + (CX - 31) + " " + (yt + 32) + "Q" + CX + " " + (yt + 16) + " " + (CX + 31) + " " + (yt + 32) + '" fill="none" stroke="#052a30" stroke-opacity=".35" stroke-width=".8"/>';
    return out;
  }

  /* ---------- crown + mast ---------- */
  function crownMarkup(p) {
    var out = "";
    // dark cap above the bud
    out += '<path d="M' + (CX - 21) + " " + G.capBot + "L" + (CX - 19) + " " + (G.capTop + 3) + "Q" + CX + " " + (G.capTop - 4) + " " + (CX + 19) + " " + (G.capTop + 3) + "L" + (CX + 21) + " " + G.capBot + "Q" + CX + " " + (G.capBot + 5) + " " + (CX - 21) + " " + G.capBot + 'Z" fill="url(#' + p + 'dark)"/>';
    // golden crown (glowing drum)
    var cd = "M" + (CX - 19) + " " + G.crownBot + "L" + (CX - 17) + " " + (G.crownTop + 4) + "Q" + CX + " " + (G.crownTop - 1) + " " + (CX + 17) + " " + (G.crownTop + 4) + "L" + (CX + 19) + " " + G.crownBot + "Q" + CX + " " + (G.crownBot + 4) + " " + (CX - 19) + " " + G.crownBot + "Z";
    out += '<path d="' + cd + '" fill="url(#' + p + 'gold)"/>';
    out += '<path d="M' + (CX - 18) + " " + (G.crownTop + 10) + "Q" + CX + " " + (G.crownTop + 6) + " " + (CX + 18) + " " + (G.crownTop + 10) + 'M' + (CX - 18.5) + " " + (G.crownTop + 17) + "Q" + CX + " " + (G.crownTop + 13) + " " + (CX + 18.5) + " " + (G.crownTop + 17) + '" fill="none" stroke="#a5640a" stroke-opacity=".5" stroke-width=".8"/>';
    // mast
    var m = "M" + (CX - 4.6) + " " + (G.crownTop + 2) + "L" + (CX - 2.2) + " " + (G.mastTop + 40) + "L" + (CX + 2.2) + " " + (G.mastTop + 40) + "L" + (CX + 4.6) + " " + (G.crownTop + 2) + "Z";
    out += '<path d="' + m + '" fill="url(#' + p + 'mast)"/>';
    // collars
    [[G.crownTop - 22, 9.5], [G.crownTop - 58, 7.2], [G.crownTop - 104, 5.6]].forEach(function (c) {
      out += '<path d="M' + (CX - c[1]) + " " + c[0] + "Q" + CX + " " + (c[0] - 2.4) + " " + (CX + c[1]) + " " + c[0] + "L" + (CX + c[1] - 1) + " " + (c[0] + 3.6) + "Q" + CX + " " + (c[0] + 1) + " " + (CX - c[1] + 1) + " " + (c[0] + 3.6) + 'Z" fill="url(#' + p + 'gold)"/>';
    });
    // upper mast (slimmer, lit bands)
    out += '<rect x="' + (CX - 1.5) + '" y="' + G.mastTop + '" width="3" height="40" fill="url(#' + p + 'mast)"/>';
    var bands = "";
    for (var y = G.mastTop + 4; y < G.mastTop + 40; y += 8) bands += '<rect x="' + (CX - 1.8) + '" y="' + y + '" width="3.6" height="3" fill="#ffe9a8"/>';
    out += '<g opacity=".85">' + bands + '</g>';
    out += '<path d="M' + CX + " " + (G.mastTop - 1) + "V" + (G.mastTop - 12) + '" stroke="#e7c36a" stroke-width="1"/>';
    out += '<circle class="lt-beacon" cx="' + CX + '" cy="' + (G.mastTop - 3) + '" r="2.5" fill="#ff5a46"/>';
    return out;
  }

  /* ---------- defs ---------- */
  function defs(p, o) {
    var haze = o.haze || "#e6a08f";
    return '<defs>'
      + '<linearGradient id="' + p + 'shaft" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#06262c"/><stop offset=".2" stop-color="#0f4a50"/><stop offset=".42" stop-color="#23807f"/><stop offset=".62" stop-color="#1a6767"/><stop offset=".86" stop-color="#0b3c43"/><stop offset="1" stop-color="#05222a"/></linearGradient>'
      + '<linearGradient id="' + p + 'rim" x1="0" x2="1" y1="0" y2="0"><stop offset=".72" stop-color="#ffb27a" stop-opacity="0"/><stop offset=".94" stop-color="#ffb27a" stop-opacity=".30"/><stop offset="1" stop-color="#ffd0a0" stop-opacity=".5"/></linearGradient>'
      + '<linearGradient id="' + p + 'haze" x1="0" x2="0" y1="' + G.shaftTop + '" y2="' + G.shaftBot + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + haze + '" stop-opacity="0"/><stop offset=".55" stop-color="' + haze + '" stop-opacity=".08"/><stop offset="1" stop-color="' + haze + '" stop-opacity=".46"/></linearGradient>'
      + '<linearGradient id="' + p + 'calyx" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#062a31"/><stop offset=".28" stop-color="#14585c"/><stop offset=".5" stop-color="#1f7471"/><stop offset=".75" stop-color="#145157"/><stop offset="1" stop-color="#05242b"/></linearGradient>'
      + '<linearGradient id="' + p + 'rim2" x1="0" x2="1" y1="0" y2="0"><stop offset=".75" stop-color="#ffb27a" stop-opacity="0"/><stop offset="1" stop-color="#ffc08e" stop-opacity=".4"/></linearGradient>'
      + '<linearGradient id="' + p + 'dark" x1="0" x2="1"><stop offset="0" stop-color="#030f12"/><stop offset=".5" stop-color="#0b2328"/><stop offset="1" stop-color="#020b0e"/></linearGradient>'
      + '<linearGradient id="' + p + 'disc" x1="0" x2="1"><stop offset="0" stop-color="#0a2b30"/><stop offset=".5" stop-color="#1f6c6a"/><stop offset="1" stop-color="#0a2b30"/></linearGradient>'
      + '<linearGradient id="' + p + 'gold" x1="0" x2="1"><stop offset="0" stop-color="#b86a0e"/><stop offset=".3" stop-color="#ffcf4d"/><stop offset=".55" stop-color="#fff4b8"/><stop offset=".8" stop-color="#f2a622"/><stop offset="1" stop-color="#a65a0a"/></linearGradient>'
      + '<linearGradient id="' + p + 'mast" x1="0" x2="1"><stop offset="0" stop-color="#c88a1a"/><stop offset=".5" stop-color="#ffe38a"/><stop offset="1" stop-color="#bf7c12"/></linearGradient>'
      + '<radialGradient id="' + p + 'body" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#7a1d6e"/><stop offset=".6" stop-color="#3a0c3e"/><stop offset="1" stop-color="#16041c"/></radialGradient>'
      + '<linearGradient id="' + p + 'pf" x1="0" x2="0" y1="' + G.budBot + '" y2="' + G.budTop + '" gradientUnits="userSpaceOnUse"><stop id="' + p + 'pf0" offset="0" stop-color="#a5157a"/><stop id="' + p + 'pf1" offset=".6" stop-color="#d8309a"/><stop id="' + p + 'pf2" offset="1" stop-color="#ff63b8"/></linearGradient>'
      + '<linearGradient id="' + p + 'led" x1="0" x2="0" y1="' + G.budBot + '" y2="' + G.budTop + '" gradientUnits="userSpaceOnUse"><stop id="' + p + 'led0" offset="0" stop-color="#ff6fcf"/><stop id="' + p + 'led1" offset="1" stop-color="#ffb0ea"/></linearGradient>'
      + '<radialGradient id="' + p + 'aura"><stop offset="0" stop-color="#ff4fb4" stop-opacity=".55"/><stop offset=".45" stop-color="#d4308f" stop-opacity=".2"/><stop offset="1" stop-color="#d4308f" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + p + 'auraG"><stop offset="0" stop-color="#ffd35a" stop-opacity=".7"/><stop offset=".35" stop-color="#ffd35a" stop-opacity=".28"/><stop offset=".7" stop-color="#ffc24a" stop-opacity=".07"/><stop offset="1" stop-color="#ffd35a" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + p + 'podShade" x1="0" x2="1"><stop offset="0" stop-color="#3a2536" stop-opacity=".55"/><stop offset=".3" stop-color="#3a2536" stop-opacity=".05"/><stop offset=".7" stop-color="#ffb08a" stop-opacity=".0"/><stop offset="1" stop-color="#ffb08a" stop-opacity=".28"/></linearGradient>'
      + '<linearGradient id="' + p + 'win" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe7b8"/><stop offset="1" stop-color="#ffbf70"/></linearGradient>'
      + '<linearGradient id="' + p + 'can" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff3ef"/><stop offset=".55" stop-color="#f1cfd4"/><stop offset="1" stop-color="#c99aaa"/></linearGradient>'
      + '<linearGradient id="' + p + 'glass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0d2f38"/><stop offset=".55" stop-color="#27555c"/><stop offset="1" stop-color="#c58a6c"/></linearGradient>'
      + '<linearGradient id="' + p + 'eave" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1a0d18" stop-opacity=".7"/><stop offset="1" stop-color="#1a0d18" stop-opacity="0"/></linearGradient>'
      + '<radialGradient id="' + p + 'plaza"><stop offset="0" stop-color="#3b2733"/><stop offset="1" stop-color="#241621"/></radialGradient>'
      + '<filter id="' + p + 'g1" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter>'
      + '<filter id="' + p + 'g2" x="-80%" y="-40%" width="260%" height="180%"><feGaussianBlur stdDeviation="11"/></filter>'
      + '</defs>';
  }

  /* ---------- assemble ---------- */
  function markup(o) {
    o = o || {};
    var p = "lt" + (++uid) + "-";
    var bud = budMarkup(p);
    var body = 'M' + (CX - R(0)) + " " + G.budBot;
    var left = "", right = "";
    for (var i = 0; i <= 30; i++) { var s = i / 30; left += "L" + f(CX - R(s)) + " " + f(Y(s)); }
    for (i = 30; i >= 0; i--) { s = i / 30; right += "L" + f(CX + R(s)) + " " + f(Y(s)); }
    body = "M" + f(CX - R(0)) + " " + G.budBot + left + right + "Z";

    var m = defs(p, o);
    m += '<g class="lt" data-p="' + p + '">';
    // halos
    m += '<g class="lt-aura"><circle cx="' + CX + '" cy="' + (G.budTop + 66) + '" r="170" fill="url(#' + p + 'auraG)" opacity="0"/>'
      + '<ellipse cx="' + CX + '" cy="' + (G.budTop + 66) + '" rx="150" ry="170" fill="url(#' + p + 'aura)"/>'
      + '<circle cx="' + CX + '" cy="' + (G.crownTop + 12) + '" r="60" fill="url(#' + p + 'auraG)"/></g>';
    m += '<g id="' + p + 'tower">';
    m += shaftMarkup(p);
    m += podiumMarkup(p);
    m += neckMarkup(p);
    // bud body + petals (each petal group is drawn in order so outer petals occlude inner ones)
    m += '<path d="' + body + '" fill="url(#' + p + 'body)"/>';
    m += '<g class="lt-petals">' + bud.petals + '</g>';
    m += '<use href="#' + p + 'bloomSrc" class="lt-bloom lt-bloom1" filter="url(#' + p + 'g1)" opacity=".8"/>';
    m += '<use href="#' + p + 'bloomSrc" class="lt-bloom lt-bloom2" filter="url(#' + p + 'g2)" opacity=".75"/>';
    // glass sheen and shading on the bud sides
    m += '<path d="' + body + '" fill="url(#' + p + 'budShade)"/>';
    m += '<ellipse cx="' + (CX - 26) + '" cy="' + (G.budTop + 62) + '" rx="5" ry="40" fill="#fff" opacity=".13" transform="rotate(6 ' + (CX - 26) + ' ' + (G.budTop + 62) + ')"/>';
    m += calyxMarkup(p);
    m += crownMarkup(p);
    m += '<use href="#' + p + 'crownGlow"/>';
    m += '</g></g>';
    return { p: p, svg: m, bloom: bud.bloom };
  }

  function extras(p) {
    // shading gradient for the bud sides + crown glow (needs unique ids, appended to defs)
    return '<linearGradient id="' + p + 'budShade" x1="0" x2="1"><stop offset="0" stop-color="#14041c" stop-opacity=".62"/><stop offset=".22" stop-color="#14041c" stop-opacity="0"/><stop offset=".8" stop-color="#ffb08a" stop-opacity="0"/><stop offset="1" stop-color="#ffb08a" stop-opacity=".2"/></linearGradient>'
      + '<g id="' + p + 'crownGlow"><use href="#' + p + 'crownSrc" filter="url(#' + p + 'g1)" opacity=".9"/></g>';
  }

  /* Build a complete standalone <svg>, or return the inner markup for a scene. */
  function build(opts) {
    opts = opts || {};
    var o = markup(opts), p = o.p;
    var inner = o.svg
      .replace("</defs>", extras(p) + '<g id="' + p + 'bloomSrc" fill="none" stroke="url(#' + p + 'led)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + o.bloom + '</g>' + '<g id="' + p + 'crownSrc"><rect x="' + (CX - 19) + '" y="' + G.crownTop + '" width="38" height="26" rx="6" fill="#ffd84a"/><rect x="' + (CX - 3) + '" y="' + (G.mastTop + 30) + '" width="6" height="170" fill="#ffd25a"/></g></defs>');
    return { p: p, inner: inner, w: 520, h: 1180, cx: CX, tipY: G.mastTop - 12, groundY: G.ground };
  }

  function mount(el, opts) {
    var b = build(opts);
    el.innerHTML = '<svg class="lt-svg" viewBox="0 0 520 1180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of the Colombo Lotus Tower lit at dusk">' + b.inner + "</svg>";
    return animate(el, b.p);
  }

  /* ---------- animation: LED colour drift, ignition, blinking ---------- */
  function hsl(h, s, l) { return "hsl(" + h.toFixed(1) + "," + s + "%," + l + "%)"; }

  function animate(root, p, opts) {
    opts = opts || {};
    var q = function (id) { return root.querySelector("#" + p + id); };
    var pf = [q("pf0"), q("pf1"), q("pf2")], led = [q("led0"), q("led1")];
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var t0 = performance.now(), raf = 0, running = true, last = 0;
    var svg = root.querySelector("svg") || root;
    function tick(now) {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      if (now - last < 50) return; last = now;
      var t = (now - t0) / 1000;
      // a slow drift through the real tower's palette: magenta → violet → rose
      var h = 318 + 16 * Math.sin(t / 7) + 8 * Math.sin(t / 3.1 + 1);
      pf[0].setAttribute("stop-color", hsl(h - 14, 82, 30));
      pf[1].setAttribute("stop-color", hsl(h - 2, 78, 48));
      pf[2].setAttribute("stop-color", hsl(h + 6, 95, 66));
      led[0].setAttribute("stop-color", hsl(h + 4, 100, 70));
      led[1].setAttribute("stop-color", hsl(h + 12, 100, 84));
    }
    if (!reduce) raf = requestAnimationFrame(tick); else tick(1e6);
    function ignite() { svg.classList.add("is-lit"); }
    return { ignite: ignite, stop: function () { running = false; cancelAnimationFrame(raf); } };
  }

  window.LotusTower = { build: build, mount: mount, animate: animate, geometry: G };
})();
