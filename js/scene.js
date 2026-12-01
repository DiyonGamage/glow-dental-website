/* ============================================================
   Hero scene: dusk over Colombo, the Lotus Tower, Beira Lake, palms.
   One SVG; the viewBox is recomputed on resize so the tower keeps its
   place on desktop and phone. Needs tower.js.
   ============================================================ */
(function () {
  "use strict";

  var GY = 770;          // ground / shoreline y in scene units
  var TX = 1180;         // tower centre x
  var S = 0.62;          // tower scale
  var X0 = -2200, X1 = 4600;
  var NS = "http://www.w3.org/2000/svg";

  function f(n) { return Math.round(n * 10) / 10; }
  function rng(seed) { var s = seed; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  /* ---------- skyline ---------- */
  function skyline(seed, base, minH, maxH, fill, opts) {
    opts = opts || {};
    var r = rng(seed), x = X0, rects = "", win = "";
    while (x < X1) {
      var w = 16 + r() * 44, h = minH + r() * (maxH - minH);
      if (r() < .1) h *= 1.6;
      // keep the sky around the tower clear of tall blocks
      var near = Math.abs(x + w / 2 - TX) < 90;
      if (near) h = Math.min(h, minH * .8);
      var y = base - h;
      rects += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h + 2) + '"/>';
      if (r() < .25) rects += '<rect x="' + f(x + w * .3) + '" y="' + f(y - 6 - r() * 8) + '" width="' + f(w * .4) + '" height="10"/>';
      if (opts.windows) {
        var cols = Math.floor(w / 7), rows = Math.floor(h / 9);
        for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
          if (r() < (opts.density || .22)) win += '<rect x="' + f(x + 3 + i * 7) + '" y="' + f(y + 5 + j * 9) + '" width="3" height="3.4"/>';
        }
      }
      x += w + r() * 5;
    }
    return '<g fill="' + fill + '">' + rects + '</g>' + (win ? '<g fill="#ffd9a0" opacity=".78">' + win + '</g>' : "");
  }

  // recognisable shapes: twin glass towers and a white dagoba
  function landmarks() {
    var out = "", b = GY - 10;
    // twin towers
    [[TX - 372, 250], [TX - 312, 232]].forEach(function (t) {
      out += '<rect x="' + t[0] + '" y="' + (b - t[1]) + '" width="44" height="' + t[1] + '" fill="#3a2a43"/>';
      out += '<path d="M' + t[0] + " " + (b - t[1]) + "L" + (t[0] + 8) + " " + (b - t[1] - 8) + "H" + (t[0] + 36) + "L" + (t[0] + 44) + " " + (b - t[1]) + 'Z" fill="#3a2a43"/>';
      out += '<path d="M' + (t[0] + 22) + " " + (b - t[1] - 8) + "v-16" + '" stroke="#3a2a43" stroke-width="2"/>';
      var win = "";
      for (var y = b - t[1] + 8; y < b - 6; y += 9) for (var x = t[0] + 4; x < t[0] + 40; x += 7) if (((x * 7 + y * 3) % 5) < 2) win += '<rect x="' + x + '" y="' + y + '" width="3.2" height="3.6"/>';
      out += '<g fill="#ffd9a0" opacity=".7">' + win + '</g>';
    });
    // dagoba
    var dx = TX + 290, dy = b;
    out += '<path d="M' + (dx - 70) + " " + dy + "Q" + (dx - 70) + " " + (dy - 70) + " " + dx + " " + (dy - 78) + "Q" + (dx + 70) + " " + (dy - 70) + " " + (dx + 70) + " " + dy + 'Z" fill="#e9d4cf" opacity=".55"/>';
    out += '<rect x="' + (dx - 12) + '" y="' + (dy - 98) + '" width="24" height="20" fill="#e9d4cf" opacity=".55"/>';
    out += '<path d="M' + dx + " " + (dy - 98) + "l-5 -34 h10z" + '" fill="#e9d4cf" opacity=".55"/>';
    return out;
  }

  /* ---------- coconut palm ---------- */
  function palm(x, y, h, lean, seed, color) {
    var r = rng(seed), tx = x + lean, ty = y - h, cx = x + lean * .15, cy = y - h * .55;
    function bez(t) { var u = 1 - t; return [u * u * x + 2 * u * t * cx + t * t * tx, u * u * y + 2 * u * t * cy + t * t * ty]; }
    var L = [], R = [], i;
    for (i = 0; i <= 22; i++) {
      var t = i / 22, p = bez(t), q = bez(Math.min(1, t + .02)), dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len, ny = dx / len, w = 7.5 - 4.2 * t;
      L.push((p[0] + nx * w).toFixed(1) + " " + (p[1] + ny * w).toFixed(1));
      R.push((p[0] - nx * w).toFixed(1) + " " + (p[1] - ny * w).toFixed(1));
    }
    var trunk = '<path d="M' + L.join("L") + "L" + R.reverse().join("L") + 'Z"/>';
    var fronds = "", n = 11;
    for (i = 0; i < n; i++) {
      var ang = (-165 + i * (150 / (n - 1)) + (r() - .5) * 14) * Math.PI / 180;
      var Lf = h * (.34 + r() * .12), droop = .75 + r() * .7;
      var seg = "", leaf = "", prev = null;
      for (var k = 0; k <= 16; k++) {
        var tt = k / 16;
        var px = tx + Math.cos(ang) * Lf * tt, py = ty + Math.sin(ang) * Lf * tt + droop * Lf * .55 * tt * tt;
        seg += (k ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1);
        if (k > 1 && prev) {
          var tdx = px - prev[0], tdy = py - prev[1], tl = Math.hypot(tdx, tdy) || 1;
          var ll = Lf * .2 * Math.sin(Math.PI * Math.min(1, tt * 1.05)) + 3;
          [1, -1].forEach(function (sd) {
            var ax = -tdy / tl * sd, ay = tdx / tl * sd;
            leaf += "M" + px.toFixed(1) + " " + py.toFixed(1) + "l" + (ax * ll * .8 + tdx / tl * ll * .35).toFixed(1) + " " + (Math.abs(ay) * ll * .5 + ll * .75).toFixed(1);
          });
        }
        prev = [px, py];
      }
      fronds += '<path d="' + seg + '" fill="none" stroke-width="2.2"/><path d="' + leaf + '" fill="none" stroke-width="1.1"/>';
    }
    var nuts = '<circle cx="' + (tx - 4) + '" cy="' + (ty + 6) + '" r="4.4"/><circle cx="' + (tx + 4) + '" cy="' + (ty + 7) + '" r="4.2"/>';
    return '<g fill="' + color + '" stroke="' + color + '" stroke-linecap="round">' + trunk + fronds + nuts + "</g>";
  }

  /* ---------- scene markup ---------- */
  function build() {
    var T = LotusTower.build({ haze: "#e9a58f" });
    var p = T.p;
    var tx = TX - T.cx * S, ty = GY - T.groundY * S;
    var r = rng(3), i, stars = "", clouds = "", glints = "", streaks = "";

    for (i = 0; i < 110; i++) {
      var sx = -1400 + r() * 4800, sy = -900 + r() * 1150;
      var o = Math.max(.08, .75 * (1 - (sy + 900) / 1150));
      stars += '<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + (r() < .12 ? 1.5 : .9) + '" opacity="' + o.toFixed(2) + '"' + (r() < .3 ? ' class="tw" style="animation-delay:' + (r() * 5).toFixed(1) + 's"' : "") + '/>';
    }
    [[-300, 250, 380, 20, .34], [500, 130, 520, 24, .28], [1500, 210, 420, 18, .34], [2300, 90, 560, 26, .26], [-1000, 160, 460, 22, .3], [900, 360, 360, 14, .3], [1900, 420, 520, 18, .28], [30, 440, 400, 14, .28]].forEach(function (c, k) {
      clouds += '<g class="cl cl' + (k % 3) + '"><ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="' + c[3] + '" opacity="' + c[4] + '"/><ellipse cx="' + (c[0] + c[2] * .25) + '" cy="' + (c[1] - c[3] * .6) + '" rx="' + (c[2] * .55) + '" ry="' + (c[3] * .8) + '" opacity="' + (c[4] * .9) + '"/></g>';
    });
    for (i = 0; i < 70; i++) {
      var gx = -600 + r() * 3000, gy = GY + 14 + Math.pow(r(), 1.7) * 560, gw = 14 + r() * 70 * (1 + (gy - GY) / 200);
      glints += '<rect x="' + f(gx) + '" y="' + f(gy) + '" width="' + f(gw) + '" height="1.3" rx=".6" class="gl" style="animation-delay:' + (r() * 6).toFixed(1) + 's"/>';
    }
    for (i = 0; i < 46; i++) {
      var lx = TX - 1500 + r() * 2300, lh = 14 + r() * 40;
      streaks += '<rect x="' + f(lx) + '" y="' + (GY + 3) + '" width="1.6" height="' + f(lh) + '" opacity="' + (.18 + r() * .3).toFixed(2) + '"/>';
    }

    var svg = ''
      + '<defs>'
      + '<linearGradient id="sc-sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + (GY - 1250) + '" y2="' + GY + '">'
      + '<stop offset="0" stop-color="#2f2840"/><stop offset=".22" stop-color="#4f4161"/><stop offset=".48" stop-color="#85607c"/><stop offset=".7" stop-color="#cf8590"/><stop offset=".86" stop-color="#f09f82"/><stop offset="1" stop-color="#ffc07e"/></linearGradient>'
      + '<radialGradient id="sc-sun" gradientUnits="userSpaceOnUse" cx="' + (TX - 90) + '" cy="' + (GY - 4) + '" r="760"><stop offset="0" stop-color="#ffd59a" stop-opacity=".95"/><stop offset=".25" stop-color="#ffb07c" stop-opacity=".55"/><stop offset=".6" stop-color="#f08a95" stop-opacity=".14"/><stop offset="1" stop-color="#f08a95" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="sc-water" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + GY + '" y2="' + (GY + 760) + '">'
      + '<stop offset="0" stop-color="#e99c88"/><stop offset=".08" stop-color="#b9708b"/><stop offset=".25" stop-color="#6c4a70"/><stop offset=".55" stop-color="#352942"/><stop offset="1" stop-color="#1c1426"/></linearGradient>'
      + '<linearGradient id="sc-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + GY + '" y2="' + (GY + 150) + '"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
      + '<mask id="sc-rmask" maskUnits="userSpaceOnUse" x="' + (TX - 300) + '" y="' + GY + '" width="600" height="400"><rect x="' + (TX - 300) + '" y="' + GY + '" width="600" height="400" fill="url(#sc-fade)"/></mask>'
      + '<filter id="sc-blur20" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="20"/></filter>'
      + '<filter id="sc-blur3"><feGaussianBlur stdDeviation="3"/></filter>'
      + '<filter id="sc-ripple" x="-10%" y="-5%" width="120%" height="110%"><feTurbulence type="turbulence" baseFrequency="0.006 0.12" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.1 .5"/></filter>'
      + '<radialGradient id="sc-moon" ><stop offset="0" stop-color="#fff4e0" stop-opacity=".5"/><stop offset="1" stop-color="#fff4e0" stop-opacity="0"/></radialGradient>'
      + '</defs>'
      // sky
      + '<rect x="' + X0 + '" y="-2400" width="' + (X1 - X0) + '" height="' + (GY + 2400) + '" fill="url(#sc-sky)"/>'
      + '<g fill="#fff6ea" class="stars">' + stars + '</g>'
      + '<rect x="' + X0 + '" y="' + (GY - 900) + '" width="' + (X1 - X0) + '" height="900" fill="url(#sc-sun)"/>'
      + '<g class="clouds" fill="#ffc3b0" filter="url(#sc-blur20)">' + clouds + '</g>'
      // moon (crescent)
      + '<g transform="translate(' + (TX - 330) + ' 130)"><circle r="54" fill="url(#sc-moon)" opacity=".7"/><path d="M0 -22A22 22 0 1 0 0 22A30 30 0 0 1 0 -22Z" fill="#fff4e0" transform="rotate(-28)"/></g>'
      // far + mid city
      + '<g opacity=".9">' + skyline(11, GY - 8, 26, 120, "#a77e92") + '</g>'
      + '<g>' + landmarks() + '</g>'
      + skyline(5, GY - 4, 20, 70, "#4d3856", { windows: true, density: .2 })
      + '<rect x="' + X0 + '" y="' + (GY - 16) + '" width="' + (X1 - X0) + '" height="18" fill="#3a2a47"/>'
      // tower
      + '<g class="tower-g"><g transform="translate(' + f(tx) + ' ' + f(ty) + ') scale(' + S + ')">' + T.inner + "</g></g>"
      // water
      + '<rect x="' + X0 + '" y="' + GY + '" width="' + (X1 - X0) + '" height="1300" fill="url(#sc-water)"/>'
      + '<g mask="url(#sc-rmask)" opacity=".85"><g filter="url(#sc-ripple)"><use href="#' + p + 'tower" transform="translate(' + f(tx) + ' ' + f(2 * GY - ty) + ') scale(' + S + ' ' + (-S) + ')"/></g></g>'
      + '<g fill="#ffd9a0" filter="url(#sc-blur3)">' + streaks + '</g>'
      + '<g fill="#ffe2c2" opacity=".45">' + glints + '</g>'
      + '<rect x="' + X0 + '" y="' + (GY - 1) + '" width="' + (X1 - X0) + '" height="2" fill="#ffd6a8" opacity=".35"/>'
      // foreground palms (positions set on layout)
      + '<g class="palms" id="scPalms"></g>';
    return svg;
  }

  function palms(vb, phone) {
    var x0 = vb[0], w = vb[2], bottom = vb[1] + vb[3];
    var col = "#1a1021", out = "";
    var by = GY + 120;
    if (phone) {
      out += palm(x0 + w * .02, by + 150, 330, 40, 4, col);
      out += palm(x0 + w * .985, by + 170, 380, -60, 12, col);
    } else {
      out += palm(x0 + w * .028, by + 110, 200, 26, 4, col);
      out += palm(x0 + w * .07, by + 130, 140, 18, 9, "#231629");
      out += palm(x0 + w * .985, by + 70, 520, -80, 12, col);
      out += palm(x0 + w * .93, by + 130, 360, -30, 5, "#231629");
    }
    if (!phone) {
    // dark bank in the foreground so the palms have somewhere to stand
    out += '<path d="M' + (x0 - 40) + " " + (by + 60) + "Q" + (x0 + w * .12) + " " + (by + 20) + " " + (x0 + w * .2) + " " + (by + 90) + "L" + (x0 + w * .2) + " " + (bottom + 40) + "L" + (x0 - 40) + " " + (bottom + 40) + 'Z" fill="#150c1b"/>';
    out += '<path d="M' + (x0 + w + 40) + " " + (by + 80) + "Q" + (x0 + w * .9) + " " + (by + 40) + " " + (x0 + w * .82) + " " + (by + 120) + "L" + (x0 + w * .82) + " " + (bottom + 40) + "L" + (x0 + w + 40) + " " + (bottom + 40) + 'Z" fill="#150c1b"/>';
    }
    return out;
  }

  function mount(container) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "lt-svg scene-svg");
    svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = build();
    container.appendChild(svg);
    Array.prototype.forEach.call(svg.querySelectorAll("[data-o]"), function (el) { el.style.setProperty("--o", el.getAttribute("data-o")); });
    var pg = svg.querySelector("#scPalms");
    var tower = svg.querySelector(".tower-g");
    var anim = LotusTower.animate(svg, svg.querySelector(".lt").getAttribute("data-p"));
    var vb = [0, 0, 1600, 900], lastPhone = false;

    function layout() {
      var W = container.clientWidth || 1200, H = container.clientHeight || 800, a = W / H;
      var phone = a < .9, fh = phone ? .42 : .76, fb = phone ? .47 : .15, fx = phone ? .6 : .75;
      if (!phone && a > 1.9) { fh = .72; fx = .76; }
      var k = fh * H / (1180 * S);
      var vw = W / k, vh = H / k;
      lastPhone = phone;
      vb = [TX - fx * vw, GY - vh * (1 - fb), vw, vh];
      svg.setAttribute("viewBox", vb.map(f).join(" "));
      pg.innerHTML = palms(vb, phone);
      return vb;
    }
    layout();
    var ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(container); else window.addEventListener("resize", layout);

    return {
      svg: svg,
      ignite: function () { svg.classList.add("is-lit"); },
      parallax: function (y, H) {
        var t = Math.min(1, y / (H || 800));
        tower.style.transform = "translateY(" + (t * 18).toFixed(1) + "px)";
      },
      layout: layout
    };
  }

  window.LotusScene = { mount: mount };
})();
