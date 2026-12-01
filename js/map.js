/* ============================================================
   Illustrated area map, drawn in the hero's dusk palette.
   A sketch, not a survey: landmark positions are approximate and the
   page says so. Real routes come from the Get directions button.
   ============================================================ */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var CL = { x: 624, y: 360 };      // clinic
  var LT = { x: 1140, y: 506 };     // Lotus Tower base
  var FORT = { x: 768, y: 188 };    // Colombo Fort station
  var BASE_W = 1340, BASE_H = 640;

  function rng(seed) { var s = seed; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function f(n) { return Math.round(n * 10) / 10; }

  var LAKE = "M672 380C712 346 792 350 832 368C892 344 952 376 968 426C984 478 930 530 866 548C812 570 732 562 688 526C642 490 626 420 672 380Z";

  function blocks() {
    var r = rng(21), out = "", i;
    for (i = 0; i < 230; i++) {
      var x = 320 + r() * 1020, y = r() * 640, w = 22 + r() * 64, h = 16 + r() * 44;
      // keep the lake, the clinic's road and the sea clear
      if (x > 610 && x < 990 && y > 330 && y < 590) continue;
      if (Math.abs(x - (500 + (y - 360) * .08)) < 34) continue;
      out += '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="2"/>';
    }
    return out;
  }

  function waves() {
    var r = rng(8), out = "", i;
    for (i = 0; i < 26; i++) {
      var y = 20 + r() * 600, x = 30 + r() * 180, w = 24 + r() * 50;
      out += "M" + f(x) + " " + f(y) + "q" + f(w / 4) + " -5 " + f(w / 2) + " 0t" + f(w / 2) + " 0";
    }
    return out;
  }

  function markup() {
    var T = LotusTower.build({ haze: "#5b3f66" });
    var S = 0.25, tx = LT.x - T.cx * S, ty = LT.y - T.groundY * S;
    var mid = { x: (CL.x + LT.x) / 2, y: (CL.y + LT.y) / 2 - 14 };

    return '<svg xmlns="' + NS + '" class="lt-svg mapsvg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated map: Glow Dental on Sir Chittampalam A. Gardiner Mawatha, Colombo 02, with Beira Lake, Colombo Fort station and the Lotus Tower nearby">'
      + '<style>'
      + '.mp-t{font-family:"Hanken Grotesk",system-ui,sans-serif;font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;fill:#e8dcdf;opacity:.62}'
      + '.mp-s{font-family:"Fraunces",Georgia,serif;font-style:italic;font-size:17px;fill:#bfe6e2;opacity:.8}'
      + '.mp-r{font-family:"Hanken Grotesk",sans-serif;font-size:9.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;fill:#f3e7e9;opacity:.55}'
      + '.mp-h{font-family:"Fraunces",Georgia,serif;font-size:17px;font-weight:500;fill:#241820}'
      + '.mp-k{font-family:"Hanken Grotesk",sans-serif;font-size:10.5px;font-weight:600;letter-spacing:.1em;fill:#241820}'
      + '</style>'
      + '<defs>'
      + '<linearGradient id="mp-bg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#241a2c"/><stop offset=".6" stop-color="#2e2236"/><stop offset="1" stop-color="#3a2a42"/></linearGradient>'
      + '<linearGradient id="mp-sea" x1="0" x2="1"><stop offset="0" stop-color="#10343e"/><stop offset="1" stop-color="#1a4d58"/></linearGradient>'
      + '<linearGradient id="mp-lake" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#2a8087"/><stop offset="1" stop-color="#1a5a64"/></linearGradient>'
      + '<radialGradient id="mp-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff5fb7" stop-opacity=".42"/><stop offset="1" stop-color="#ff5fb7" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="mp-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffbd80" stop-opacity=".35"/><stop offset="1" stop-color="#ffbd80" stop-opacity="0"/></radialGradient>'
      + '<clipPath id="mp-logo"><circle cx="0" cy="0" r="25"/></clipPath>'
      + '<filter id="mp-soft"><feGaussianBlur stdDeviation="1.4"/></filter>'
      + '<path id="mp-roadpath" d="M486 30C496 200 504 400 526 700"/>'
      + '</defs>'
      // ground
      + '<rect x="-600" y="-500" width="2600" height="1700" fill="url(#mp-bg)"/>'
      + '<g fill="#34263f" opacity=".95">' + blocks() + '</g>'
      // sea + Galle Face Green
      + '<path d="M-600 -500H282C302 -400 276 -120 292 40C312 160 276 260 296 340C316 420 280 520 300 640C312 760 296 900 300 1200H-600Z" fill="url(#mp-sea)"/>'
      + '<path d="M-600 -500H282C302 -400 276 -120 292 40C312 160 276 260 296 340C316 420 280 520 300 640C312 760 296 900 300 1200" fill="none" stroke="#6ec4c4" stroke-opacity=".35" stroke-width="1.4"/>'
      + '<g fill="none" stroke="#7fcfcf" stroke-opacity=".22" stroke-width="1.1" stroke-linecap="round" transform="translate(-4 0)">' + (function () { var d = waves(); return '<path d="' + d + '"/>'; })() + '</g>'
      + '<path d="M300 150C312 300 292 420 320 640L346 640C320 430 340 300 322 150Z" fill="#3b5a50" opacity=".85"/>'
      + '<g transform="translate(104 0)">'
      // roads
      + '<g fill="none" stroke-linecap="round">'
      + '<path d="M200 300C500 290 640 276 1400 250" stroke="#4d3b58" stroke-width="5"/>'
      + '<path d="M200 600C560 580 840 628 1400 604" stroke="#4d3b58" stroke-width="5"/>'
      + '<path d="M560 20C600 110 640 210 770 330" stroke="#4d3b58" stroke-width="4"/>'
      + '<path d="M980 20C1000 200 1020 330 1090 650" stroke="#4d3b58" stroke-width="4"/>'
      + '<path d="M230 460C440 470 560 480 650 560" stroke="#4d3b58" stroke-width="4"/>'
      + '<path d="M486 30C496 200 504 400 526 700" stroke="#2a1f33" stroke-width="12"/>'
      + '<path d="M486 30C496 200 504 400 526 700" stroke="#8a7096" stroke-width="7"/>'
      + '</g>'
      + '<text class="mp-r" dy="-12"><textPath href="#mp-roadpath" startOffset="54%" text-anchor="middle">Sir Chittampalam A. Gardiner Mw.</textPath></text>'
      // railway
      + '<path d="M500 170C700 160 980 140 1400 96" fill="none" stroke="#b48c4e" stroke-opacity=".5" stroke-width="1.4"/>'
      + '<path d="M500 170C700 160 980 140 1400 96" fill="none" stroke="#e2c28a" stroke-width="4.5" stroke-dasharray="1.6 8" stroke-linecap="butt"/>'
      // lake
      + '<path d="' + LAKE + '" fill="url(#mp-lake)" stroke="#6ec4c4" stroke-opacity=".5" stroke-width="1.3"/>'
      + '<path d="M700 410C740 396 800 402 836 420" fill="none" stroke="#bfe6e2" stroke-opacity=".25" stroke-width="1"/>'
      + '<path d="M716 460C770 446 830 452 888 476" fill="none" stroke="#bfe6e2" stroke-opacity=".2" stroke-width="1"/>'
      + '<ellipse cx="800" cy="480" rx="20" ry="9" fill="#2c4a3f"/><ellipse cx="800" cy="476" rx="9" ry="6" fill="#f0dcc8" opacity=".85"/>'
      + '<text class="mp-s" x="756" y="438" text-anchor="middle">Beira Lake</text>'
      // area labels
      + '<text class="mp-t" x="150" y="330" text-anchor="middle" transform="rotate(-90 150 330)">Indian Ocean</text>'
      + '<text class="mp-t" x="331" y="500" text-anchor="middle" transform="rotate(-90 331 500)" opacity=".75" style="font-size:9.5px">Galle Face Green</text>'
      + '<text class="mp-t" x="800" y="602" text-anchor="middle">Slave Island</text>'
      + '<text class="mp-t" x="900" y="102" text-anchor="middle">Pettah</text>'
      + '</g>'
      // Fort station
      + '<g transform="translate(' + FORT.x + ' ' + FORT.y + ')"><circle r="9" fill="#241820" stroke="#e2c28a" stroke-width="2"/><rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="1.4" fill="#e2c28a"/>'
      + '<text class="mp-t" x="16" y="4" style="opacity:.85">Colombo Fort station</text></g>'
      // distance line
      + '<path d="M' + CL.x + " " + CL.y + "Q" + f(mid.x) + " " + f(mid.y - 36) + " " + LT.x + " " + (LT.y - 10) + '" fill="none" stroke="#f7f2ec" stroke-opacity=".6" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round"/>'
      + '<g transform="translate(' + f(mid.x) + ' ' + f(mid.y - 22) + ')"><rect x="-50" y="-14" width="100" height="26" rx="13" fill="#f7f2ec"/><text class="mp-k" text-anchor="middle" y="4">about 1.3 km</text></g>'
      // Lotus Tower
      + '<ellipse cx="' + LT.x + '" cy="' + (LT.y - 120) + '" rx="150" ry="190" fill="url(#mp-glow)"/>'
      + '<g class="map-tower" transform="translate(' + f(tx) + ' ' + f(ty) + ') scale(' + S + ')">' + T.inner + '</g>'
      + '<g transform="translate(' + LT.x + ' ' + (LT.y + 34) + ')"><rect x="-56" y="-14" width="112" height="26" rx="13" fill="#241820" stroke="#e2c28a" stroke-opacity=".6"/><text class="mp-t" text-anchor="middle" y="4" style="opacity:1;fill:#f7f2ec;letter-spacing:.12em">Lotus Tower</text></g>'
      // clinic pin
      + '<g transform="translate(' + CL.x + ' ' + CL.y + ')">'
      + '<circle r="30" fill="url(#mp-warm)"/>'
      + '<circle r="26" fill="none" stroke="#ffd59a" stroke-width="2"><animate attributeName="r" values="26;74" dur="2.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="2.8s" repeatCount="indefinite"/></circle>'
      + '<circle r="26" fill="none" stroke="#ffd59a" stroke-width="2"><animate attributeName="r" values="26;74" dur="2.8s" begin="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="2.8s" begin="1.4s" repeatCount="indefinite"/></circle>'
      + '<path d="M-9 26L0 42L9 26Z" fill="#f7f2ec"/>'
      + '<circle r="30" fill="#f7f2ec"/>'
      + '<g clip-path="url(#mp-logo)"><image href="assets/img/logo.png" x="-25" y="-25" width="50" height="50"/></g>'
      + '<g transform="translate(30 -82)"><rect width="148" height="46" rx="10" fill="#f7f2ec"/><path d="M14 46l8 9l8-9z" fill="#f7f2ec"/><text class="mp-h" x="14" y="20">Glow Dental</text><text class="mp-k" x="14" y="36" style="opacity:.65">by Dr. Abi</text></g>'
      + '</g>'
      // north arrow
      + '<g transform="translate(352 64)" opacity=".8"><circle r="20" fill="none" stroke="#f7f2ec" stroke-opacity=".35"/><path d="M0 -13L5 6L0 2L-5 6Z" fill="#f7f2ec"/><text class="mp-t" y="-26" text-anchor="middle" style="font-size:9px;opacity:.8">N</text></g>'
      + '</svg>';
  }

  function mount(host) {
    host.innerHTML = markup();
    var svg = host.querySelector("svg");
    Array.prototype.forEach.call(svg.querySelectorAll("[data-o]"), function (el) { el.style.setProperty("--o", el.getAttribute("data-o")); });
    var anim = LotusTower.animate(host, svg.querySelector(".lt").getAttribute("data-p"));

    function fit() {
      var W = host.clientWidth || 1000, H = host.clientHeight || 560, a = W / H, vw, vh, cx, cy = 330;
      if (a >= 1.5) {
        // desktop: the info panel floats over the left of the map, so park the clinic pin clear of it
        if (a >= BASE_W / BASE_H) { vw = BASE_W; vh = vw / a; }
        else { vh = BASE_H; vw = vh * a; }
        var x0 = CL.x - .45 * vw;
        if (x0 + vw < LT.x + 150) x0 = LT.x + 150 - vw;
        cx = x0 + vw / 2; cy = 330;
      } else {
        // narrow: keep the clinic and the Lotus Tower both in frame
        var need = (LT.x + 110) - (CL.x - 70);
        vh = BASE_H; vw = vh * a;
        if (vw < need) { vw = need; vh = vw / a; }
        cx = (CL.x - 70 + LT.x + 110) / 2;
        cy = 340;
      }
      svg.setAttribute("viewBox", f(cx - vw / 2) + " " + f(cy - vh / 2) + " " + f(vw) + " " + f(vh));
    }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(host); else window.addEventListener("resize", fit);

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { svg.classList.add("is-lit"); io.disconnect(); } }, { threshold: .2 });
      io.observe(host);
    } else svg.classList.add("is-lit");
    return { svg: svg, fit: fit };
  }

  window.LotusMap = { mount: mount };
})();
