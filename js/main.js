/* Glow Dental by Dr. Abi: page behaviour. Native scrolling throughout; nothing here hijacks the wheel. */
(function () {
  "use strict";

  var WA = "94771300691";
  var ADDRESS = "Glow Dental by Dr. Abi, 90 Sir Chittampalam A. Gardiner Mawatha, Colombo 00200, Sri Lanka";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Colombo time helpers ---------- */
  function colomboNow() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { day: map[o.weekday], mins: (+o.hour % 24) * 60 + (+o.minute) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() }; }
  }
  // opening hours in minutes; Sunday closed
  function hoursFor(day) { if (day === 0) return null; return { open: (day === 6 ? 10 : 9) * 60, close: 18 * 60 + 30 }; }
  function fmt(m) { var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + (mm ? ":" + ("0" + mm).slice(-2) : ":00") + " " + ap; }

  function updateStatus() {
    var n = colomboNow(), h = hoursFor(n.day), open = !!h && n.mins >= h.open && n.mins < h.close;
    var el = $("#navStatus"), txt = el && $("span", el);
    if (el) { el.classList.toggle("is-closed", !open); txt.textContent = open ? "Open now · until " + fmt(h.close) : "Closed now"; }
    var pill = $("#openNow");
    if (pill) { pill.textContent = open ? "Open now" : "Closed now"; pill.classList.toggle("closed", !open); }
    $$("#hours tr").forEach(function (tr) { tr.classList.toggle("is-today", +tr.getAttribute("data-d") === n.day); });
  }
  updateStatus(); setInterval(updateStatus, 60000);

  /* ---------- header, menu, dock ---------- */
  var nav = $("#nav"), burger = $("#burger"), menu = $("#menu"), dock = $("#dock");
  function onScroll() {
    var y = window.scrollY || 0;
    nav.classList.toggle("is-solid", y > 40 && !menu.classList.contains("is-open"));
    if (dock) dock.classList.toggle("is-on", y > window.innerHeight * .55);
    if (scene && y < window.innerHeight * 1.2) scene.parallax(y, window.innerHeight);
  }
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("menu-open", open);
    document.body.classList.toggle("is-locked", open);
    onScroll();
  }
  burger.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMenu(false); closeSheet(); } });

  // active section link
  var links = $$(".nav__links a");
  if ("IntersectionObserver" in window) {
    var secs = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("is-on", a.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { so.observe(s); });
  }

  /* ---------- hero scene ---------- */
  var scene = null;
  try {
    scene = LotusScene.mount($("#scene"));
    requestAnimationFrame(function () {
      document.documentElement.classList.add("is-ready");
      setTimeout(scene.ignite, reduce ? 0 : 500);
    });
  } catch (e) { document.documentElement.classList.add("is-ready"); if (window.console) console.warn("Scene failed", e); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- reveal on scroll ---------- */
  (function () {
    if (!("IntersectionObserver" in window) || reduce) return;
    var targets = $$(".section .label, .section .h2, .section .lede, .facts__grid > div, .about__media, .about__copy > *:not(.label):not(.h2):not(.lede), .trow, .m, .ba, .case, .quote, .video, .qa, .visit__head > *, .mapcard, .vbox, .cta__copy > *");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    targets.forEach(function (el, i) {
      el.classList.add("rv");
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty("--d", Math.min(sib, 5) * 70 + "ms");
      io.observe(el);
    });
  })();

  /* ---------- FAQ ---------- */
  $$(".qa button").forEach(function (b) {
    b.addEventListener("click", function () {
      var qa = b.parentElement, open = !qa.classList.contains("open");
      $$(".qa.open").forEach(function (o) { if (o !== qa) { o.classList.remove("open"); $("button", o).setAttribute("aria-expanded", "false"); } });
      qa.classList.toggle("open", open); b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- before / after ---------- */
  $$("[data-compare]").forEach(function (box) {
    var stage = $(".ba__stage", box), range = $(".ba__range", box);
    function set(v) { stage.style.setProperty("--pos", v + "%"); }
    range.addEventListener("input", function () { set(range.value); });
    set(range.value);
  });

  /* ---------- video ---------- */
  var vid = $("#testiVideo"), vbtn = $("#videoPlay");
  if (vid && vbtn) {
    vbtn.addEventListener("click", function () { vid.controls = true; vid.play(); vid.parentElement.classList.add("is-playing"); });
    vid.addEventListener("ended", function () { vid.controls = false; vid.parentElement.classList.remove("is-playing"); vid.load(); });
  }

  /* ---------- map: tabs, live map, copy ---------- */
  var art = $("#mapArt"), live = $("#mapLive"), tA = $("#tabArt"), tL = $("#tabLive");
  try { LotusMap.mount(art); } catch (e) { if (window.console) console.warn("Map failed", e); }
  function showTab(which) {
    var isLive = which === "live";
    tA.setAttribute("aria-selected", String(!isLive)); tL.setAttribute("aria-selected", String(isLive));
    art.hidden = isLive; live.hidden = !isLive;
    if (isLive && !live.firstChild) {
      var q = encodeURIComponent(ADDRESS);
      live.innerHTML = '<iframe title="Live map of Glow Dental by Dr. Abi" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="https://www.google.com/maps?q=' + q + '&output=embed"></iframe>';
    }
  }
  tA.addEventListener("click", function () { showTab("art"); });
  tL.addEventListener("click", function () { showTab("live"); });
  var cp = $("#copyAddr");
  if (cp) cp.addEventListener("click", function () {
    var done = function () { var s = $("span", cp); s.textContent = "Copied"; cp.classList.add("is-done"); setTimeout(function () { s.textContent = "Copy address"; cp.classList.remove("is-done"); }, 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ADDRESS).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement("textarea"); t.value = ADDRESS; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) {} t.remove(); }
  });

  /* ---------- booking sheet ---------- */
  var sheet = $("#sheet"), panel = $("#sheetPanel"), form = $("#bookForm"), lastFocus = null;
  var TREATS = ["Not sure / Consultation", "Cosmetic dentistry", "Teeth whitening", "Braces & aligners", "Dental implants", "Root canal", "Children's dentistry", "Fillings & restorative", "Scaling & gum care", "Pain / urgent visit"];
  var state = { treat: "", date: null, time: "" };
  var DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function mkOpt(label, cls, checked, onPick) {
    var b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", checked ? "true" : "false");
    b.innerHTML = label; b.addEventListener("click", function () { onPick(b); }); return b;
  }
  function pick(group, b) { $$("[role=radio]", group).forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); }); }

  function buildTreat() {
    var g = $("#chipTreat"); g.innerHTML = "";
    TREATS.forEach(function (t) { g.appendChild(mkOpt(t.replace(/&/g, "&amp;"), "opt", state.treat === t, function (b) { state.treat = t; pick(g, b); refresh(); })); });
  }
  function colomboToday() { var n = colomboNow(), d = new Date(); return { d: d, day: n.day, mins: n.mins }; }
  function buildDays() {
    var g = $("#chipDays"); g.innerHTML = ""; var t = colomboToday(), made = 0, i = 0;
    while (made < 14 && i < 30) {
      var d = new Date(Date.now() + i * 864e5);
      // day of week in Colombo
      var wd = (t.day + i) % 7, h = hoursFor(wd);
      var past = i === 0 && h && t.mins >= h.close - 30;
      if (h && !past) {
        (function (d, wd, i) {
          var cd = new Date(Date.now() + i * 864e5);
          var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", day: "numeric", month: "numeric" }).formatToParts(cd), o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
          var key = { wd: wd, offset: i, day: +o.day, month: +o.month - 1 };
          var chk = state.date && state.date.offset === i;
          var label = '<small>' + (i === 0 ? "Today" : DN[wd]) + '</small><b>' + key.day + '</b><span>' + MN[key.month] + '</span>';
          g.appendChild(mkOpt(label, "day", chk, function (b) { state.date = key; state.time = ""; pick(g, b); buildTimes(); refresh(); }));
        })(d, wd, i);
        made++;
      }
      i++;
    }
  }
  function buildTimes() {
    var g = $("#chipTimes"), hint = $("#timeHint"); g.innerHTML = "";
    if (!state.date) { hint.textContent = "Pick a day first to see times."; return; }
    var h = hoursFor(state.date.wd), start = h.open, end = h.close - 30, t = colomboNow(), n = 0;
    for (var m = start; m <= end; m += 30) {
      if (state.date.offset === 0 && m <= t.mins + 30) continue;
      (function (m) { g.appendChild(mkOpt(fmt(m), "opt", state.time === fmt(m), function (b) { state.time = fmt(m); pick(g, b); refresh(); })); })(m); n++;
    }
    hint.textContent = n ? "Times are in Sri Lanka time. We’ll confirm the exact slot on WhatsApp." : "No more slots today. Please pick another day.";
  }
  function whenText() { return state.date && state.time ? DN[state.date.wd] + " " + state.date.day + " " + MN[state.date.month] + ", " + state.time : "—"; }
  function refresh() {
    $("#sTreat").textContent = state.treat || "—"; $("#sWhen").textContent = whenText();
    $$(".bstep").forEach(function (s) {
      var k = +s.getAttribute("data-step"), done = (k === 1 && state.treat) || (k === 2 && state.date) || (k === 3 && state.time) || (k === 4 && $("#fName").value.trim() && $("#fPhone").value.trim());
      s.classList.toggle("is-done", !!done);
    });
    $("#bookErr").textContent = "";
  }

  function openSheet(treat) {
    lastFocus = document.activeElement;
    state = { treat: "", date: null, time: "" };
    if (treat && TREATS.indexOf(treat) > -1) state.treat = treat;
    panel.classList.remove("is-done"); $("#bookDone").hidden = true; form.hidden = false;
    buildTreat(); buildDays(); buildTimes(); refresh();
    sheet.classList.add("is-open"); sheet.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked");
    setTimeout(function () { $(".sheet__x").focus(); }, 350);
  }
  function closeSheet() {
    if (!sheet.classList.contains("is-open")) return;
    sheet.classList.remove("is-open"); sheet.setAttribute("aria-hidden", "true");
    if (!menu.classList.contains("is-open")) document.body.classList.remove("is-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-book]");
    if (b) { e.preventDefault(); setMenu(false); openSheet(b.getAttribute("data-book") || ""); return; }
    if (e.target.closest("[data-close]")) closeSheet();
  });
  ["fName", "fPhone"].forEach(function (id) { $("#" + id).addEventListener("input", function () { this.classList.remove("is-bad"); refresh(); }); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#fName"), phone = $("#fPhone"), err = $("#bookErr"), msg = "";
    if (!state.treat) msg = "Please choose what we can help with.";
    else if (!state.date) msg = "Please pick a day.";
    else if (!state.time) msg = "Please choose a time.";
    else if (!name.value.trim()) { msg = "Please tell us your name."; name.classList.add("is-bad"); name.focus(); }
    else if (phone.value.replace(/\D/g, "").length < 7) { msg = "Please enter a phone number we can reach."; phone.classList.add("is-bad"); phone.focus(); }
    if (msg) { err.textContent = msg; return; }
    var note = $("#fNote").value.trim();
    var text = "Hello Glow Dental, I'd like to request an appointment.\n\n"
      + "Treatment: " + state.treat + "\nPreferred time: " + whenText() + "\nName: " + name.value.trim() + "\nPhone: " + phone.value.trim()
      + (note ? "\nNote: " + note : "") + "\n\nThank you!";
    var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
    $("#waLink").href = url;
    form.hidden = true; $("#bookDone").hidden = false; panel.classList.add("is-done");
    window.open(url, "_blank", "noopener");
  });
  $("#bookAgain").addEventListener("click", function () { openSheet(""); });
})();
