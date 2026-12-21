"use strict";

/* Punyaarjan Foundation — site scripts (routing, galleries, forms) */

document.getElementById("y").textContent = new Date().getFullYear();
/* ---------- Routing: add a page by adding it to ROUTES and creating <div class="page" id="..."> ---------- */
var ROUTES = {
  "": "home",
  about: "about",
  "wound-healing": "wound",
  "help-to-smile": "smile",
  support: "support",
  "knowledge-philanthropy": "knowledge",
  "other-resources": "other-resources",
};
function route() {
  var s = location.hash.replace(/^#\/?/, ""),
    p = ROUTES[s] || "home";
  document.querySelectorAll(".page").forEach(function (el) {
    el.classList.toggle("on", el.id === p);
  });
  document.querySelectorAll("nav a").forEach(function (a) {
    var r = a.getAttribute("data-r");
    a.classList.toggle(
      "cur",
      r === s ||
        ((s === "wound-healing" || s === "help-to-smile") && r === "projects"),
    );
  });
  var e = (s === "projects" || s === "join") && document.getElementById(s);
  if (e) {
    e.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
}
/* ---------- Photo galleries: arrow buttons scroll the strip ---------- */
addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest(".gb");
  if (!b) return;
  var g = b.parentNode.querySelector(".gal");
  g.scrollBy({
    left: +b.getAttribute("data-d") * g.clientWidth * 0.8,
    behavior: "smooth",
  });
});
addEventListener("hashchange", route);
route();

/* ---------- Header height -> --hh, so the hero can fill exactly the rest of the first screen ---------- */
(function () {
  var h = document.querySelector("header");
  function set() {
    if (h)
      document.documentElement.style.setProperty("--hh", h.offsetHeight + "px");
  }
  set();
  addEventListener("resize", set);
  addEventListener("load", set);
})();
/* ---------- Mobile menu: hamburger toggles the nav; closes on link tap, route change or Escape ---------- */
(function () {
  var h = document.querySelector("header"),
    b = document.querySelector(".menu-btn");
  if (!h || !b) return;
  function set(open) {
    h.classList.toggle("open", open);
    b.setAttribute("aria-expanded", open);
    b.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  b.addEventListener("click", function () {
    set(!h.classList.contains("open"));
  });
  h.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("nav a, .bx")) set(false);
  });
  addEventListener("hashchange", function () {
    set(false);
  });
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") set(false);
  });
  document.addEventListener("click", function (e) {
    if (!h.contains(e.target)) set(false);
  });
})();

/* ---------- Hero wave: rises from the bottom centre as flattening ellipses, hits the top edge, flips and comes back down ---------- */
(function () {
  var svg = document.querySelector(".rip");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg",
    g = svg.querySelector("g");
  if (!g) return;
  while (g.firstChild) g.removeChild(g.firstChild);
  g.removeAttribute("opacity");
  /* ===== WAVE SETTINGS: change these numbers ===== */
  var V = 180 /* speed of the wave going up */,
    BACK = 180 /* speed of the reflected wave coming back down */,
    N = 5 /* number of lines in the wave */,
    G0 = 12,
    G1 = 0.07 /* gap between lines: starting gap, and how much it grows as the wave travels */,
    STRETCH = 0.3 /* how quickly the innermost line flattens into a wide ellipse (0 = stays circular, higher = flatter sooner) */,
    OUTER = 1.2 /* extra flattening for the outer lines: the outermost line flattens (1 + OUTER) times as much as the innermost, lines in between scale evenly. 0 = all lines flatten alike */,
    P = 11 /* length of one loop, in seconds */,
    FADE = 3.4 /* seconds the reflected wave takes to travel back down and fade */,
    OP = 0.3 /* brightness of the wave */,
    SW = 1.5; /* line thickness */
  /* =============================================== */
  var W = 1200,
    H = 600,
    k = 1,
    TC = [],
    i;
  svg.setAttribute("preserveAspectRatio", "none");
  var df = document.createElementNS(NS, "defs"),
    lg = document.createElementNS(NS, "linearGradient");
  lg.setAttribute("id", "wvg");
  lg.setAttribute("gradientUnits", "userSpaceOnUse");
  lg.setAttribute("x1", 0);
  lg.setAttribute("y1", 0);
  lg.setAttribute("y2", 0);
  /* lines are a little fainter towards the left and right edges */
  [
    [0, 0.45],
    [0.3, 1],
    [0.7, 1],
    [1, 0.45],
  ].forEach(function (s) {
    var e = document.createElementNS(NS, "stop");
    e.setAttribute("offset", s[0]);
    e.setAttribute("stop-color", "#fff6df");
    e.setAttribute("stop-opacity", s[1]);
    lg.appendChild(e);
  });
  df.appendChild(lg);
  svg.appendChild(df);
  var rings = [];
  for (i = 0; i < N; i++) {
    var e = document.createElementNS(NS, "ellipse");
    e.setAttribute("fill", "none");
    e.setAttribute("stroke", "url(#wvg)");
    e.setAttribute("stroke-width", SW);
    e.setAttribute("stroke-opacity", 0);
    g.appendChild(e);
    rings.push(e);
  }
  function es(v) {
    v = v < 0 ? 0 : v > 1 ? 1 : v;
    return v * v * (3 - 2 * v);
  }
  /* distance travelled by line i at time t (later lines trail behind the first) */
  function up(i, t) {
    var r = V * k * t;
    return r - i * (G0 * k + G1 * r);
  }
  /* half-width of the ellipse for line i at a given distance travelled: starts circular, gets wider and flatter (outer lines faster) */
  function rx(d, i) {
    var outer =
      N > 1
        ? (N - 1 - i) / (N - 1)
        : 0; /* 1 for the outermost line (0), 0 for the innermost */
    return d * (1 + (STRETCH * (1 + OUTER * outer) * Math.min(d, 2 * H)) / H);
  }
  function size() {
    W = svg.clientWidth || 1200;
    H = svg.clientHeight || 600;
    k = H / 600;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    lg.setAttribute("x2", W);
    for (var i = 0; i < N; i++) {
      var t = 0;
      while (t < 30 && up(i, t) < H) t += 0.005;
      TC[i] = t; /* time at which line i reaches the top edge and turns back */
    }
  }
  function put(e, cx, cy, rX, rY, o) {
    if (o <= 0.003 || rY <= 1) {
      e.setAttribute("stroke-opacity", 0);
      return;
    }
    e.setAttribute("cx", cx.toFixed(1));
    e.setAttribute("cy", cy.toFixed(1));
    e.setAttribute("rx", rX.toFixed(1));
    e.setAttribute("ry", rY.toFixed(1));
    e.setAttribute("stroke-opacity", o.toFixed(3));
  }
  function draw(t) {
    rings.forEach(function (e, i) {
      var d = up(i, t),
        a,
        u;
      if (d <= 1) {
        put(e, 0, 0, 0, 0, 0);
        return;
      }
      if (t < TC[i]) {
        /* going up: ellipse centred on the bottom centre */
        a = es(t / 1.4) * (0.5 + 0.5 * es(d / (H * 0.62)));
        a *= 0.85 + 0.15 * Math.sin((6.2832 * t) / 1.9 + i * 1.4);
        put(e, W / 2, H, rx(d, i), d, OP * a);
      } else {
        /* reflected: the same wave mirrored in the top edge, so it curves the other way and travels back down */
        u = (t - TC[i]) / FADE;
        if (u >= 1) {
          put(e, 0, 0, 0, 0, 0);
          return;
        }
        d = H + BACK * k * (t - TC[i]);
        a = 1 - es(u);
        a *= 0.85 + 0.15 * Math.sin((6.2832 * t) / 1.9 + i * 1.4);
        put(e, W / 2, -H, rx(d, i), d, OP * a);
      }
    });
  }
  size();
  if (window.ResizeObserver) new ResizeObserver(size).observe(svg);
  addEventListener("resize", size);
  if (
    window.matchMedia &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    draw(2.6);
    return;
  }
  var st = null;
  function frame(n) {
    if (st === null) st = n;
    if (svg.getBoundingClientRect().height > 0) draw(((n - st) / 1000) % P);
    requestAnimationFrame(frame);
  }
  draw(0);
  requestAnimationFrame(frame);
})();

(function () {
  var f = document.getElementById("sform");
  if (!f) return;
  var TO = "";
  var note = document.getElementById("fnote");
  function say(t, e) {
    note.textContent = t;
    note.className = e ? "err" : "";
  }
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var d = new FormData(f),
      n = (d.get("name") || "").trim(),
      m = (d.get("email") || "").trim();
    if (!n || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) {
      say("Please add your name and a valid email address.", true);
      return;
    }
    var how = d.getAll("how").join(", ") || "Not specified";
    var body =
      "Name: " +
      n +
      "\nEmail: " +
      m +
      "\nPhone: " +
      ((d.get("phone") || "").trim() || "-") +
      "\nOrganization: " +
      ((d.get("org") || "").trim() || "-") +
      "\nWays to support: " +
      how +
      "\n\nMessage:\n" +
      ((d.get("msg") || "").trim() || "-");
    if (!TO) {
      say("Thank you. This form is not connected to an inbox yet.", true);
      return;
    }
    var a = document.createElement("a");
    a.href =
      "mailto:" +
      TO +
      "?subject=" +
      encodeURIComponent("Support enquiry from " + n) +
      "&body=" +
      encodeURIComponent(body);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    say("Your email app should open with your message ready to send.");
  });
})();

(function () {
  var s = document.getElementById("msc");
  if (!s) return;
  var p = s.querySelector(".pun"),
    a = s.querySelector(".aar"),
    q = 0;
  var red =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function es(t) {
    return t * t * (3 - 2 * t);
  }
  function upd() {
    q = 0;
    var r = s.getBoundingClientRect();
    if (!r.height) return;
    var t = cl(
      (innerHeight * 0.8 - (r.top + r.height / 2)) / (innerHeight * 0.3),
    );
    var u = red ? 1 : es(cl(t / 0.5)),
      w = red ? 1 : es(cl((t - 0.5) / 0.5));
    p.style.opacity = u;
    p.style.transform =
      "translate(" +
      (-16 * (1 - u)).toFixed(1) +
      "px," +
      (10 * (1 - u)).toFixed(1) +
      "px)";
    a.style.opacity = w;
    a.style.transform =
      "translate(" +
      (16 * (1 - w)).toFixed(1) +
      "px," +
      (-10 * (1 - w)).toFixed(1) +
      "px)";
  }
  function sch() {
    if (!q) q = requestAnimationFrame(upd);
  }
  addEventListener("scroll", sch, { passive: true });
  addEventListener("resize", sch);
  addEventListener("hashchange", function () {
    setTimeout(upd, 30);
  });
  upd();
})();
