"use strict";
(function () {
  var canvas = document.getElementById("tl-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  function $(id) { return document.getElementById(id); }

  // --- DOM ---
  var systemSel = $("tl-system");
  var rotRange = $("tl-rot-period");
  var orbRange = $("tl-orb-period");
  var orbSpeedRange = $("tl-orb-speed");
  var animSpeedSel = $("tl-anim-speed");
  var autoLockChk = $("tl-auto-lock");
  var librationChk = $("tl-libration");
  var pauseBtn = $("tl-pause");
  var lockNowBtn = $("tl-lock-now");
  var resetBtn = $("tl-reset");
  var viewSpaceBtn = $("tl-view-space");
  var viewEarthBtn = $("tl-view-earth");
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll(".tl-mode-btn[data-mode]"));

  var rotVal = $("tl-rot-period-val");
  var orbVal = $("tl-orb-period-val");
  var orbSpeedVal = $("tl-orb-speed-val");
  var animSpeedVal = $("tl-anim-speed-val");
  var modeBadge = $("tl-mode-badge");
  var systemTitle = $("tl-system-title");
  var overlayStatus = $("tl-overlay-status");
  var overlayTime = $("tl-overlay-time");
  var stageDesc = $("tl-stage-desc");
  var hintEl = $("tl-hint");
  var statSystem = $("stat-system");
  var statRot = $("stat-rot");
  var statOrb = $("stat-orb");
  var statRotSpeed = $("stat-rot-speed");
  var statOrbSpeed = $("stat-orb-speed");
  var statDist = $("stat-dist");
  var statLock = $("stat-lock");
  var statFace = $("stat-face");
  var lockProgressFill = $("tl-lock-progress");
  var lockProgressVal = $("tl-lock-progress-val");
  var timelineNote = $("tl-timeline-note");
  var nearText = $("tl-near-text");
  var farText = $("tl-far-text");

  var nearCanvas = $("tl-near-canvas");
  var farCanvas = $("tl-far-canvas");
  var nearCtx = nearCanvas ? nearCanvas.getContext("2d") : null;
  var farCtx = farCanvas ? farCanvas.getContext("2d") : null;

  // --- DATA ---
  var SYSTEMS = {
    "earth-moon": {
      name: "Earth & Moon",
      planet: { name: "Earth", radiusKm: 6371, color1: "#6bb7ff", color2: "#1e5aa8", color3: "#0b1f3a", land: "#7fb36a", atm: "rgba(120,190,255,0.35)" },
      moon:   { name: "Moon",  radiusKm: 1737.4, color1: "#d8dbe2", color2: "#9aa0ad", color3: "#5e6472", maria: "#7a7f8a" },
      distanceKm: 384400,
      orbPeriod: 27.321661,
      rotPeriod: 27.321661,
      locked: true,
      mutual: false,
      descLocked: "The Moon's rotation period equals its orbital period (about 27.3 days). Because it turns once for every orbit, the same hemisphere always faces Earth. The red marker stays pointed toward Earth.",
      nearNote: "Faces Earth all the time when locked. This is the side we see from Earth, with the familiar dark maria.",
      farNote: "Faces away from Earth. It gets sunlight too, but it never points toward Earth when locked. It has more craters and fewer maria."
    },
    "pluto-charon": {
      name: "Pluto & Charon",
      planet: { name: "Pluto", radiusKm: 1188.3, color1: "#e7c9a8", color2: "#b88a68", color3: "#5a3a2a", land: "#d6a87a", atm: "rgba(210,180,150,0.12)" },
      moon:   { name: "Charon", radiusKm: 606, color1: "#c9cbd2", color2: "#8f949f", color3: "#4e545f", maria: "#6f7682" },
      distanceKm: 19591,
      orbPeriod: 6.38723,
      rotPeriod: 6.38723,
      locked: true,
      mutual: true,
      descLocked: "Pluto and Charon are mutually tidally locked. Each takes 6.39 days to rotate and 6.39 days to orbit their common center, so each always shows the same face to the other.",
      nearNote: "Faces Pluto all the time. In this mutual lock, Pluto would also appear fixed in Charon's sky.",
      farNote: "Faces away from Pluto. Like Earth's Moon, it is not 'dark' - it receives sunlight during its day."
    },
    "jupiter-europa": {
      name: "Jupiter & Europa",
      planet: { name: "Jupiter", radiusKm: 69911, color1: "#f3d7b2", color2: "#d2a06a", color3: "#7a4a2a", land: "#e6c39a", atm: "rgba(255,220,170,0.18)" },
      moon:   { name: "Europa", radiusKm: 1560.8, color1: "#f2efe8", color2: "#d2c9b8", color3: "#8f8778", maria: "#b7ad9a" },
      distanceKm: 670900,
      orbPeriod: 3.551181,
      rotPeriod: 3.551181,
      locked: true,
      mutual: false,
      descLocked: "Europa is tidally locked to Jupiter. It rotates once every 3.55 days, the same time it takes to orbit Jupiter, so the same hemisphere always faces the giant planet.",
      nearNote: "Faces Jupiter all the time when locked. Tidal flexing from Jupiter helps heat Europa's interior.",
      farNote: "Faces away from Jupiter. The surface is icy with long streaks; this side never points toward Jupiter when locked."
    }
  };

  // --- STATE ---
  var state = {
    systemKey: "earth-moon",
    rotPeriod: 27.321661,
    orbPeriod: 27.321661,
    orbitAngle: -Math.PI / 2,   // radians, moon position around planet
    spinAngle: -Math.PI / 2,    // radians, moon rotation (0 = marker faces +x)
    animSpeed: 1,
    orbitSpeed: 1,
    paused: false,
    mode: "locked",
    autoLock: false,
    showLibration: true,
    view: "space",
    lockProgress: 1,
    simDays: 0,
    lastTs: 0,
    acc: 0,
    stars: [],
    dpr: 1,
    W: 0, H: 0
  };

  var BASE_DAYS_PER_SEC = 4.0; // simulated days per real second at 1x

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function fmt(n, d) { return Number(n).toFixed(d == null ? 2 : d); }
  function fmtKm(km) {
    if (km >= 100000) return Math.round(km).toLocaleString("en-US") + " km";
    if (km >= 1000) return Math.round(km).toLocaleString("en-US") + " km";
    return fmt(km, 0) + " km";
  }
  function fmtDays(d) {
    if (Math.abs(d - Math.round(d)) < 0.005) return Math.round(d) + " days";
    return fmt(d, 2) + " days";
  }
  function degPerDay(periodDays) { return 360 / periodDays; }

  function currentSystem() { return SYSTEMS[state.systemKey]; }

  function normalizeAngle(a) {
    var t = Math.PI * 2;
    a = a % t;
    if (a > Math.PI) a -= t;
    if (a < -Math.PI) a += t;
    return a;
  }

  // --- STARFIELD (local, subtle) ---
  function buildStars() {
    state.stars = [];
    for (var i = 0; i < 220; i++) {
      state.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.6 + 0.2,
        a: Math.random() * 0.5 + 0.2,
        tw: Math.random() * 1.5 + 0.4,
        ph: Math.random() * Math.PI * 2
      });
    }
  }

  function resize() {
    var wrap = canvas.parentElement;
    var cssW = wrap && wrap.clientWidth ? wrap.clientWidth : 960;
    cssW = clamp(cssW, 280, 1600);
    var ratio = cssW < 640 ? 0.95 : 760 / 1200;
    var cssH = Math.round(cssW * ratio);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    state.dpr = dpr;
    state.W = canvas.width;
    state.H = canvas.height;
  }

  // --- MODES ---
  function setMode(mode, opts) {
    state.mode = mode;
    var s = currentSystem();
    if (mode === "locked") {
      state.rotPeriod = s.orbPeriod;
      state.orbPeriod = s.orbPeriod;
      // Align phase so the near side faces the planet (tidally locked configuration).
      state.spinAngle = state.orbitAngle + Math.PI;
      state.lockProgress = 1;
    } else if (mode === "faster") {
      state.orbPeriod = s.orbPeriod;
      state.rotPeriod = Math.max(0.5, s.orbPeriod * 0.55);
      state.lockProgress = 0;
    } else if (mode === "slower") {
      state.orbPeriod = s.orbPeriod;
      state.rotPeriod = s.orbPeriod * 1.7;
      state.lockProgress = 0;
    }
    syncControls();
    updateUI();
  }

  function syncControls() {
    if (rotRange) rotRange.value = String(clamp(state.rotPeriod, parseFloat(rotRange.min), parseFloat(rotRange.max)));
    if (orbRange) orbRange.value = String(clamp(state.orbPeriod, parseFloat(orbRange.min), parseFloat(orbRange.max)));
    if (orbSpeedRange) orbSpeedRange.value = String(state.orbitSpeed);
    if (animSpeedSel) animSpeedSel.value = String(state.animSpeed);
    if (autoLockChk) autoLockChk.checked = !!state.autoLock;
    if (librationChk) librationChk.checked = !!state.showLibration;
    modeBtns.forEach(function (b) {
      var on = b.getAttribute("data-mode") === state.mode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (viewSpaceBtn) { viewSpaceBtn.classList.toggle("is-active", state.view === "space"); viewSpaceBtn.setAttribute("aria-pressed", state.view === "space" ? "true" : "false"); }
    if (viewEarthBtn) { viewEarthBtn.classList.toggle("is-active", state.view === "earth"); viewEarthBtn.setAttribute("aria-pressed", state.view === "earth" ? "true" : "false"); }
    if (pauseBtn) pauseBtn.textContent = state.paused ? "Resume" : "Pause";
  }

  function applySystem(key, keepMode) {
    var s = SYSTEMS[key];
    if (!s) return;
    state.systemKey = key;
    state.orbitAngle = -Math.PI / 2;
    state.spinAngle = -Math.PI / 2;
    state.simDays = 0;
    state.lockProgress = s.locked ? 1 : 0;
    // adjust slider ranges to suit system
    var maxP = Math.max(20, Math.ceil(s.orbPeriod * 3));
    var minP = Math.max(0.5, s.orbPeriod * 0.2);
    if (rotRange) { rotRange.min = String(minP.toFixed(2)); rotRange.max = String(maxP.toFixed(2)); rotRange.step = s.orbPeriod < 2 ? "0.01" : "0.1"; }
    if (orbRange) { orbRange.min = String(minP.toFixed(2)); orbRange.max = String(maxP.toFixed(2)); orbRange.step = s.orbPeriod < 2 ? "0.01" : "0.1"; }
    if (!keepMode) state.mode = "locked";
    if (state.mode === "locked") {
      state.rotPeriod = s.orbPeriod;
      state.orbPeriod = s.orbPeriod;
      state.spinAngle = state.orbitAngle + Math.PI; // near side faces planet
      state.lockProgress = 1;
    } else if (state.mode === "faster") {
      state.orbPeriod = s.orbPeriod;
      state.rotPeriod = s.orbPeriod * 0.55;
      state.spinAngle = state.orbitAngle + Math.PI;
    } else if (state.mode === "slower") {
      state.orbPeriod = s.orbPeriod;
      state.rotPeriod = s.orbPeriod * 1.7;
      state.spinAngle = state.orbitAngle + Math.PI;
    } else {
      state.rotPeriod = s.rotPeriod;
      state.orbPeriod = s.orbPeriod;
    }
    syncControls();
    updateUI();
  }
  // --- PHYSICS / UPDATE ---
  function getOrbitOmega() { // rad per simulated day
    return (Math.PI * 2) / state.orbPeriod;
  }
  function getRotOmega() {
    return (Math.PI * 2) / state.rotPeriod;
  }

  function isLocked() {
    var r = state.rotPeriod;
    var o = state.orbPeriod;
    return Math.abs(r - o) <= Math.max(0.05, o * 0.01); // within 1% or 0.05 day
  }

  function lockStatus() {
    if (isLocked()) return "Locked (synchronous)";
    if (state.rotPeriod < state.orbPeriod) return "Not locked (spinning faster)";
    return "Not locked (spinning slower)";
  }

  function faceStatus() {
    if (!isLocked()) {
      // estimate how much of surface is shown over time
      return "All sides rotate into view over time";
    }
    return "Same hemisphere (near side)";
  }

  function currentModeFromPeriods() {
    if (isLocked()) return "locked";
    return state.rotPeriod < state.orbPeriod ? "faster" : "slower";
  }

  function updateLockProgress() {
    var ratio = state.rotPeriod / state.orbPeriod; // 1 = locked
    var dist = Math.abs(1 - ratio);
    // progress 1 when locked, 0 when far (>=0.8 away)
    state.lockProgress = clamp(1 - dist / 0.8, 0, 1);
  }

  function snapToLock() {
    state.rotPeriod = state.orbPeriod;
    state.spinAngle = state.orbitAngle + Math.PI;
    state.mode = "locked";
    state.lockProgress = 1;
    syncControls();
    updateUI();
  }

  function stepSim(dt) {
    // dt is real seconds (smoothed). Convert to simulated days.
    var simDays = dt * BASE_DAYS_PER_SEC * state.animSpeed * state.orbitSpeed;
    // cap to avoid huge jumps
    simDays = Math.min(simDays, 0.5 * Math.max(state.orbPeriod, state.rotPeriod));
    state.simDays += simDays;

    // Auto-lock evolution
    if (state.autoLock && !isLocked()) {
      // time constant scaled so it's visible (a few seconds)
      var k = 0.35 * state.animSpeed;
      var diff = state.orbPeriod - state.rotPeriod;
      state.rotPeriod += diff * (1 - Math.exp(-k * dt));
      // also gently nudge phase toward locked alignment for visual convergence
      var targetSpin = state.orbitAngle + Math.PI;
      var phaseErr = normalizeAngle(targetSpin - state.spinAngle);
      state.spinAngle += phaseErr * (1 - Math.exp(-k * dt * 0.8));
      if (Math.abs(state.rotPeriod - state.orbPeriod) < 0.02) {
        state.rotPeriod = state.orbPeriod;
        state.spinAngle = state.orbitAngle + Math.PI;
        state.mode = "locked";
      } else {
        state.mode = currentModeFromPeriods();
      }
    }

    // Advance angles
    var orbitOmega = getOrbitOmega();
    var rotOmega = getRotOmega();
    state.orbitAngle += orbitOmega * simDays;
    state.spinAngle += rotOmega * simDays;

    // keep bounded
    var tpi = Math.PI * 2;
    if (state.orbitAngle > tpi * 1000) { state.orbitAngle %= tpi; state.spinAngle %= tpi; }
    if (state.orbitAngle < -tpi * 1000) { state.orbitAngle %= tpi; state.spinAngle %= tpi; }

    updateLockProgress();
  }

  // --- DRAW HELPERS ---
  function clear(ctx2, w, h) { ctx2.clearRect(0, 0, w, h); }

  function drawBackground(c, w, h, time) {
    // space gradient
    var g = c.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.75);
    g.addColorStop(0, "#101a32");
    g.addColorStop(0.4, "#080d1d");
    g.addColorStop(0.75, "#04060f");
    g.addColorStop(1, "#010206");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);

    // stars
    c.save();
    for (var i = 0; i < state.stars.length; i++) {
      var s = state.stars[i];
      var tw = 0.65 + 0.35 * Math.sin(time * 0.001 * s.tw + s.ph);
      var a = s.a * tw;
      c.globalAlpha = a;
      c.fillStyle = "#d7e6ff";
      c.beginPath();
      c.arc(s.x * w, s.y * h, s.r * (state.dpr > 1 ? 1 : 1), 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // subtle nebula glow
    c.save();
    c.globalCompositeOperation = "screen";
    var ng = c.createRadialGradient(w * 0.78, h * 0.25, 0, w * 0.78, h * 0.25, w * 0.28);
    ng.addColorStop(0, "rgba(120,90,255,0.10)");
    ng.addColorStop(0.5, "rgba(90,160,255,0.05)");
    ng.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = ng;
    c.fillRect(0, 0, w, h);
    c.restore();

    // vignette
    var v = c.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.55)");
    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
  }

  function drawOrbitPath(c, cx, cy, R) {
    c.save();
    c.strokeStyle = "rgba(140,170,230,0.28)";
    c.lineWidth = Math.max(1, state.dpr);
    c.setLineDash([6 * state.dpr, 8 * state.dpr]);
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  function drawPlanet(c, cx, cy, r, sys, time) {
    var p = sys.planet;
    // glow
    c.save();
    c.globalCompositeOperation = "screen";
    var glow = c.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 2.6);
    glow.addColorStop(0, p.atm || "rgba(120,180,255,0.25)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = glow;
    c.beginPath(); c.arc(cx, cy, r * 2.6, 0, Math.PI * 2); c.fill();
    c.restore();

    // body
    var grad = c.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.2, cx, cy, r);
    grad.addColorStop(0, p.color1);
    grad.addColorStop(0.55, p.color2);
    grad.addColorStop(1, p.color3);
    c.save();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = grad; c.fill();

    // simple surface bands/spots
    c.save();
    c.clip();
    c.globalAlpha = 0.25;
    c.fillStyle = p.land || "#8fbf7a";
    if (sys === SYSTEMS["earth-moon"]) {
      // continents-ish blobs
      c.beginPath(); c.ellipse(cx - r * 0.1, cy - r * 0.1, r * 0.45, r * 0.22, 0.3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(cx + r * 0.25, cy + r * 0.25, r * 0.28, r * 0.18, -0.4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(cx - r * 0.35, cy + r * 0.3, r * 0.18, r * 0.12, 0.2, 0, Math.PI * 2); c.fill();
      // ice caps
      c.globalAlpha = 0.35; c.fillStyle = "#eef6ff";
      c.fillRect(cx - r, cy - r, r * 2, r * 0.22);
      c.fillRect(cx - r, cy + r * 0.78, r * 2, r * 0.25);
    } else if (sys === SYSTEMS["jupiter-europa"]) {
      // bands
      c.globalAlpha = 0.35;
      for (var i = -3; i <= 3; i++) {
        c.fillStyle = i % 2 === 0 ? "#e8cfae" : "#c4875a";
        c.fillRect(cx - r, cy + i * r * 0.22 - r * 0.08, r * 2, r * 0.16);
      }
      // great red spot
      c.globalAlpha = 0.45; c.fillStyle = "#d06a52";
      c.beginPath(); c.ellipse(cx + r * 0.25, cy + r * 0.22, r * 0.28, r * 0.16, 0, 0, Math.PI * 2); c.fill();
    } else {
      // Pluto heart-ish
      c.globalAlpha = 0.3; c.fillStyle = "#f0ddb9";
      c.beginPath(); c.ellipse(cx + r * 0.05, cy + r * 0.1, r * 0.38, r * 0.3, -0.2, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // terminator/shadow
    var sh = c.createRadialGradient(cx + r * 0.35, cy + r * 0.1, r * 0.2, cx + r * 0.2, cy, r * 1.15);
    sh.addColorStop(0, "rgba(0,0,0,0)");
    sh.addColorStop(0.55, "rgba(0,0,0,0.05)");
    sh.addColorStop(1, "rgba(0,0,0,0.62)");
    c.fillStyle = sh;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.restore();

    // atmosphere rim
    c.save();
    c.strokeStyle = "rgba(150,210,255,0.35)";
    c.lineWidth = Math.max(1, r * 0.06);
    c.beginPath(); c.arc(cx, cy, r + c.lineWidth * 0.2, 0, Math.PI * 2); c.stroke();
    c.restore();

    // label
    c.save();
    c.fillStyle = "rgba(220,235,255,0.9)";
    c.font = Math.max(11, Math.round(r * 0.38)) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "top";
    c.fillText(p.name, cx, cy + r + 10 * state.dpr);
    c.restore();
  }
  function drawMoon(c, cx, cy, r, sys, orbitAngle, spinAngle, showMarker) {
    var m = sys.moon;
    // glow
    c.save();
    c.globalCompositeOperation = "screen";
    var glow = c.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.8);
    glow.addColorStop(0, "rgba(220,230,255,0.18)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = glow;
    c.beginPath(); c.arc(cx, cy, r * 1.8, 0, Math.PI * 2); c.fill();
    c.restore();

    // base body
    var grad = c.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.2, cx, cy, r);
    grad.addColorStop(0, m.color1);
    grad.addColorStop(0.55, m.color2);
    grad.addColorStop(1, m.color3);
    c.save();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = grad; c.fill();
    c.clip();

    // surface features rotate with spinAngle
    c.translate(cx, cy);
    c.rotate(spinAngle);

    // maria / patches
    c.globalAlpha = 0.45;
    c.fillStyle = m.maria;
    c.beginPath(); c.ellipse(-r * 0.1, -r * 0.05, r * 0.38, r * 0.24, 0.2, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.35;
    c.beginPath(); c.ellipse(r * 0.25, r * 0.2, r * 0.18, r * 0.12, -0.3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(-r * 0.35, r * 0.25, r * 0.14, r * 0.1, 0.4, 0, Math.PI * 2); c.fill();
    // craters
    c.globalAlpha = 0.18;
    c.strokeStyle = "#3a3f4a";
    c.lineWidth = Math.max(0.8, r * 0.04);
    var craters = [[0.3,-0.35,0.12],[ -0.45,-0.2,0.09],[0.05,0.45,0.1],[0.45,0.0,0.07],[-0.1,-0.45,0.06]];
    for (var i = 0; i < craters.length; i++) {
      var cc = craters[i];
      c.beginPath(); c.arc(cc[0]*r, cc[1]*r, cc[2]*r, 0, Math.PI * 2); c.stroke();
    }

    // Near-side marker (a red stake pointing "outward" along +x in moon-local frame,
    // which we'll align so that +x points toward planet when locked)
    if (showMarker) {
      // marker base on surface toward +x (near side)
      c.globalAlpha = 1;
      c.strokeStyle = "#ff6a6a";
      c.fillStyle = "#ff6a6a";
      c.lineWidth = Math.max(1.5, r * 0.08);
      c.beginPath();
      c.moveTo(r * 0.55, 0);
      c.lineTo(r * 1.25, 0);
      c.stroke();
      // arrow head
      c.beginPath();
      c.moveTo(r * 1.28, 0);
      c.lineTo(r * 1.05, -r * 0.12);
      c.lineTo(r * 1.05, r * 0.12);
      c.closePath();
      c.fill();
      // label dot
      c.fillStyle = "#ffd2d2";
      c.beginPath(); c.arc(r * 0.55, 0, Math.max(2, r * 0.1), 0, Math.PI * 2); c.fill();
    }

    // far side indicator (small blue tick on -x)
    c.globalAlpha = 0.9;
    c.strokeStyle = "#7fdcff";
    c.lineWidth = Math.max(1, r * 0.06);
    c.beginPath(); c.moveTo(-r * 0.95, 0); c.lineTo(-r * 0.65, 0); c.stroke();

    c.restore(); // clip+transform

    // terminator (light from right side of screen for simplicity in space view)
    var sh = c.createRadialGradient(cx + r * 0.35, cy - r * 0.1, r * 0.1, cx + r * 0.15, cy, r * 1.15);
    sh.addColorStop(0, "rgba(0,0,0,0)");
    sh.addColorStop(0.6, "rgba(0,0,0,0.08)");
    sh.addColorStop(1, "rgba(0,0,0,0.68)");
    c.fillStyle = sh;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.restore();

    // outline
    c.save();
    c.strokeStyle = "rgba(200,215,235,0.25)";
    c.lineWidth = Math.max(1, state.dpr);
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  function drawTidalBulges(c, cx, cy, r, angleToPartner, color, strength) {
    // Two bulges along axis pointing to partner and away
    var bulge = r * (0.12 + 0.08 * strength);
    c.save();
    c.translate(cx, cy);
    c.rotate(angleToPartner);
    c.globalAlpha = 0.28;
    c.fillStyle = color;
    // toward partner
    c.beginPath();
    c.ellipse(r + bulge * 0.35, 0, bulge, bulge * 0.55, 0, 0, Math.PI * 2);
    c.fill();
    // away
    c.beginPath();
    c.ellipse(-(r + bulge * 0.35), 0, bulge, bulge * 0.55, 0, 0, Math.PI * 2);
    c.fill();
    // axis line
    c.globalAlpha = 0.18;
    c.strokeStyle = color;
    c.lineWidth = Math.max(1, state.dpr);
    c.setLineDash([4 * state.dpr, 4 * state.dpr]);
    c.beginPath(); c.moveTo(-r - bulge * 1.1, 0); c.lineTo(r + bulge * 1.1, 0); c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  function drawGravityLine(c, x1, y1, x2, y2) {
    c.save();
    c.strokeStyle = "rgba(255,210,120,0.35)";
    c.lineWidth = Math.max(1, state.dpr);
    c.setLineDash([5 * state.dpr, 6 * state.dpr]);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash([]);
    // arrowheads toward each other
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var ah = 8 * state.dpr;
    function arrow(ax, ay, a) {
      c.fillStyle = "rgba(255,210,120,0.55)";
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(ax - Math.cos(a - 0.4) * ah, ay - Math.sin(a - 0.4) * ah);
      c.lineTo(ax - Math.cos(a + 0.4) * ah, ay - Math.sin(a + 0.4) * ah);
      c.closePath(); c.fill();
    }
    var t = 0.22;
    arrow(lerp(x1, x2, t), lerp(y1, y2, t), ang);
    arrow(lerp(x1, x2, 1 - t), lerp(y1, y2, 1 - t), ang + Math.PI);
    // label
    c.fillStyle = "rgba(255,225,160,0.7)";
    c.font = (11 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "bottom";
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    c.fillText("gravity", mx, my - 6 * state.dpr);
    c.restore();
  }

  function drawLibrationIndicator(c, cx, cy, orbitR, orbitAngle, spinAngle) {
    // show angular offset between "facing planet" direction and actual marker direction
    var facingPlanet = orbitAngle + Math.PI; // direction from moon to planet
    var delta = normalizeAngle(spinAngle - facingPlanet); // positive = marker leads
    var arcR = 26 * state.dpr;
    c.save();
    c.strokeStyle = "rgba(127,220,255,0.7)";
    c.lineWidth = Math.max(1.5, 1.5 * state.dpr);
    c.beginPath();
    c.arc(cx, cy, arcR, facingPlanet, facingPlanet + delta, delta < 0);
    c.stroke();
    // small label
    c.fillStyle = "rgba(170,225,255,0.85)";
    c.font = (10 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "left"; c.textBaseline = "middle";
    var deg = delta * 180 / Math.PI;
    c.fillText("offset " + deg.toFixed(1) + "\u00B0", cx + arcR + 6 * state.dpr, cy - arcR * 0.3);
    c.restore();
  }
  // --- MAIN RENDER ---
  function render(time) {
    var w = state.W, h = state.H;
    var c = ctx;
    clear(c, w, h);
    drawBackground(c, w, h, time);

    var sys = currentSystem();
    var cx = w * 0.5;
    var cy = h * 0.52;
    var U = Math.min(w, h);

    // sizes (visual, not to scale but proportional-ish)
    var planetR = U * (sys === SYSTEMS["jupiter-europa"] ? 0.11 : (sys === SYSTEMS["pluto-charon"] ? 0.075 : 0.09));
    var moonR = U * (sys === SYSTEMS["jupiter-europa"] ? 0.032 : (sys === SYSTEMS["pluto-charon"] ? 0.042 : 0.034));
    var orbitR = U * (sys === SYSTEMS["jupiter-europa"] ? 0.34 : (sys === SYSTEMS["pluto-charon"] ? 0.26 : 0.31));

    var orbitAngle = state.orbitAngle;
    // The moon's "near side" marker points along local +x. For tidal lock we want local +x to point toward planet.
    // Direction from moon to planet is (orbitAngle + PI). So locked => spinAngle = orbitAngle + PI.
    var spinAngle = state.spinAngle;

    // Libration (visual): small oscillation in apparent orientation
    var librationOffset = 0;
    if (state.showLibration && isLocked()) {
      // optical libration in longitude ~ +/- 6 degrees (simplified)
      librationOffset = Math.sin(state.orbitAngle * 1.0) * (6 * Math.PI / 180);
    }
    var drawSpin = spinAngle + librationOffset;

    if (state.view === "earth") {
      // Earth/planet view: show planet at bottom, moon in sky showing its face
      drawEarthView(c, w, h, sys, time);
      return;
    }

    // Space view
    drawOrbitPath(c, cx, cy, orbitR);

    // orbit direction arrow
    c.save();
    c.strokeStyle = "rgba(140,200,255,0.35)";
    c.lineWidth = Math.max(1, state.dpr);
    var a0 = -0.6, a1 = -0.15;
    c.beginPath(); c.arc(cx, cy, orbitR, a0, a1); c.stroke();
    var ax = cx + Math.cos(a1) * orbitR;
    var ay = cy + Math.sin(a1) * orbitR;
    var tang = a1 + Math.PI / 2;
    c.fillStyle = "rgba(140,200,255,0.5)";
    c.beginPath();
    c.moveTo(ax + Math.cos(tang) * 8 * state.dpr, ay + Math.sin(tang) * 8 * state.dpr);
    c.lineTo(ax + Math.cos(tang + 2.5) * 6 * state.dpr, ay + Math.sin(tang + 2.5) * 6 * state.dpr);
    c.lineTo(ax + Math.cos(tang - 2.5) * 6 * state.dpr, ay + Math.sin(tang - 2.5) * 6 * state.dpr);
    c.closePath(); c.fill();
    c.fillStyle = "rgba(170,210,255,0.6)";
    c.font = (11 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "left"; c.fillText("orbit direction", cx + orbitR * 0.55, cy - orbitR - 10 * state.dpr);
    c.restore();

    // moon position
    var mx = cx + Math.cos(orbitAngle) * orbitR;
    var my = cy + Math.sin(orbitAngle) * orbitR;

    // gravity line
    drawGravityLine(c, cx, cy, mx, my);

    // tidal bulges on planet toward moon
    var anglePlanetToMoon = Math.atan2(my - cy, mx - cx);
    drawTidalBulges(c, cx, cy, planetR, anglePlanetToMoon, "rgba(120,200,255,0.9)", 0.8);
    // tidal bulges on moon toward planet
    var angleMoonToPlanet = anglePlanetToMoon + Math.PI;
    drawTidalBulges(c, mx, my, moonR, angleMoonToPlanet, "rgba(255,170,120,0.9)", 0.7);

    // planet
    drawPlanet(c, cx, cy, planetR, sys, time);

    // moon (draw after so it can overlap)
    drawMoon(c, mx, my, moonR, sys, orbitAngle, drawSpin, true);

    // label for moon
    c.save();
    c.fillStyle = "rgba(220,235,255,0.9)";
    c.font = Math.max(10, Math.round(moonR * 0.6)) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "top";
    c.fillText(sys.moon.name, mx, my + moonR + 8 * state.dpr);
    c.restore();

    // libration/offset indicator near moon
    if (state.showLibration) {
      drawLibrationIndicator(c, mx, my, orbitR, orbitAngle, drawSpin);
    }

    // locked badge on canvas
    if (isLocked()) {
      c.save();
      c.fillStyle = "rgba(110,255,180,0.12)";
      c.strokeStyle = "rgba(110,255,180,0.55)";
      c.lineWidth = Math.max(1, state.dpr);
      var bw = 210 * state.dpr, bh = 28 * state.dpr, bx = w * 0.5 - bw/2, by = h - bh - 16 * state.dpr;
      roundRect(c, bx, by, bw, bh, 14 * state.dpr);
      c.fill(); c.stroke();
      c.fillStyle = "rgba(170,255,210,0.95)";
      c.font = (12 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("Same hemisphere faces " + sys.planet.name, w * 0.5, by + bh/2);
      c.restore();
    } else {
      c.save();
      c.fillStyle = "rgba(255,180,120,0.10)";
      c.strokeStyle = "rgba(255,180,120,0.5)";
      c.lineWidth = Math.max(1, state.dpr);
      var bw2 = 250 * state.dpr, bh2 = 28 * state.dpr, bx2 = w * 0.5 - bw2/2, by2 = h - bh2 - 16 * state.dpr;
      roundRect(c, bx2, by2, bw2, bh2, 14 * state.dpr);
      c.fill(); c.stroke();
      c.fillStyle = "rgba(255,220,180,0.95)";
      c.font = (12 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("Different hemispheres rotate into view", w * 0.5, by2 + bh2/2);
      c.restore();
    }

    // view label
    c.save();
    c.fillStyle = "rgba(160,185,230,0.65)";
    c.font = (11 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "left"; c.textBaseline = "top";
    c.fillText("Space view (not to scale)", 14 * state.dpr, 12 * state.dpr);
    c.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function drawEarthView(c, w, h, sys, time) {
    // Show the planet surface/observer on the left and the moon in the "sky" on the right.
    // Camera sits on the planet facing the moon. Moon's apparent rotation = spinAngle - (orbitAngle + PI).
    var U = Math.min(w, h);
    var groundY = h * 0.72;

    // sky
    var sky = c.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#040814");
    sky.addColorStop(0.6, "#0a1630");
    sky.addColorStop(1, "#162038");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, groundY);

    // stars
    c.save();
    for (var i = 0; i < state.stars.length; i++) {
      var s = state.stars[i];
      var yy = s.y * groundY;
      if (yy > groundY - 10) continue;
      var tw = 0.65 + 0.35 * Math.sin(time * 0.001 * s.tw + s.ph);
      c.globalAlpha = s.a * tw;
      c.fillStyle = "#d7e6ff";
      c.beginPath(); c.arc(s.x * w, yy, s.r, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // horizon glow
    var hg = c.createLinearGradient(0, groundY - 60 * state.dpr, 0, groundY + 10 * state.dpr);
    hg.addColorStop(0, "rgba(120,170,255,0)");
    hg.addColorStop(1, "rgba(120,170,255,0.25)");
    c.fillStyle = hg;
    c.fillRect(0, groundY - 60 * state.dpr, w, 70 * state.dpr);

    // ground
    var gg = c.createLinearGradient(0, groundY, 0, h);
    gg.addColorStop(0, "#24324a");
    gg.addColorStop(1, "#0c121c");
    c.fillStyle = gg;
    c.fillRect(0, groundY, w, h - groundY);

    // observer label
    c.save();
    c.fillStyle = "rgba(200,225,255,0.75)";
    c.font = (12 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "left"; c.textBaseline = "top";
    c.fillText("View from " + sys.planet.name + " surface (looking up)", 14 * state.dpr, 12 * state.dpr);
    c.restore();

    // big moon in sky
    var moonR = U * 0.22;
    var mx = w * 0.62;
    var my = h * 0.38;

    // direction from planet to moon is orbitAngle. Moon's marker points at spinAngle.
    // In sky view, we want to show which part faces the observer (planet).
    // The angle of the moon's local +x axis relative to "toward planet" is (spinAngle - (orbitAngle + PI)).
    var facingOffset = normalizeAngle(state.spinAngle - (state.orbitAngle + Math.PI));
    // libration
    if (state.showLibration && isLocked()) {
      facingOffset += Math.sin(state.orbitAngle * 1.0) * (6 * Math.PI / 180);
    }
    // draw moon disk as seen from planet: we rotate the surface by -facingOffset so marker offset is visible
    drawMoonSky(c, mx, my, moonR, sys, facingOffset);

    // annotation
    c.save();
    c.fillStyle = "rgba(220,235,255,0.9)";
    c.font = (14 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "top";
    c.fillText(sys.moon.name + " as seen from " + sys.planet.name, mx, my + moonR + 14 * state.dpr);

    c.font = (12 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.fillStyle = isLocked() ? "rgba(160,255,200,0.9)" : "rgba(255,210,150,0.9)";
    var msg = isLocked() ? "Marker stays centered - the same face points here." : "Marker drifts - different faces rotate into view.";
    c.fillText(msg, mx, my + moonR + 36 * state.dpr);
    c.restore();

    // small planet horizon icon
    c.save();
    c.fillStyle = "rgba(180,210,255,0.18)";
    c.strokeStyle = "rgba(180,210,255,0.35)";
    c.lineWidth = 1 * state.dpr;
    var px = w * 0.18, py = groundY + 40 * state.dpr, pr = 28 * state.dpr;
    c.beginPath(); c.arc(px, py, pr, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(210,230,255,0.8)";
    c.font = (11 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "top";
    c.fillText("You are here", px, py + 8 * state.dpr);
    c.restore();
  }

  function drawMoonSky(c, cx, cy, r, sys, facingOffset) {
    var m = sys.moon;
    // glow
    c.save();
    c.globalCompositeOperation = "screen";
    var glow = c.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.6);
    glow.addColorStop(0, "rgba(220,235,255,0.22)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = glow;
    c.beginPath(); c.arc(cx, cy, r * 1.6, 0, Math.PI * 2); c.fill();
    c.restore();

    // disk
    var grad = c.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    grad.addColorStop(0, m.color1);
    grad.addColorStop(0.55, m.color2);
    grad.addColorStop(1, m.color3);
    c.save();
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fillStyle = grad; c.fill();
    c.clip();

    // We map moon-local coordinates to the visible disk.
    // facingOffset = 0 means the near-side marker (+x in local) points to planet/observer center.
    // On the disk, "toward observer" is center. A feature at local angle 'a' appears at x = sin(a - facingOffset)*r, y = -cos(a -?).
    // Simpler: rotate the surface by -facingOffset around the disk center so that local +x points toward observer when offset=0.
    // We'll represent this by drawing features in a frame rotated by (-facingOffset) and using x as depth-projected.
    // For an intuitive 2D: show the hemisphere facing observer as the disk; offset shifts features sideways.
    c.translate(cx, cy);
    var rot = -facingOffset; // how much the near-side marker is rotated away from center
    c.rotate(rot);

    // Draw near-side features around center (these are on the side facing observer when locked)
    c.globalAlpha = 0.45;
    c.fillStyle = m.maria;
    c.beginPath(); c.ellipse(0, -r * 0.05, r * 0.38, r * 0.24, 0.2, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.35;
    c.beginPath(); c.ellipse(r * 0.35, r * 0.2, r * 0.18, r * 0.12, -0.3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(-r * 0.35, r * 0.28, r * 0.14, r * 0.1, 0.4, 0, Math.PI * 2); c.fill();
    // craters
    c.globalAlpha = 0.18; c.strokeStyle = "#3a3f4a"; c.lineWidth = Math.max(0.8, r * 0.03);
    var craters = [[0.2,-0.35,0.12],[-0.5,-0.15,0.09],[0.05,0.45,0.1],[0.55,0.0,0.07],[-0.1,-0.5,0.06],[0.7,0.35,0.06],[-0.7,-0.3,0.05]];
    for (var i = 0; i < craters.length; i++) {
      var cc = craters[i];
      c.beginPath(); c.arc(cc[0]*r, cc[1]*r, cc[2]*r, 0, Math.PI * 2); c.stroke();
    }

    // Near-side marker at center (points toward observer)
    c.globalAlpha = 1;
    c.fillStyle = "#ff6a6a";
    c.beginPath(); c.arc(0, 0, Math.max(4, r * 0.06), 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#ffb0b0";
    c.lineWidth = Math.max(1.5, r * 0.03);
    c.beginPath(); c.moveTo(-r * 0.18, 0); c.lineTo(r * 0.18, 0); c.stroke();
    c.beginPath(); c.moveTo(0, -r * 0.18); c.lineTo(0, r * 0.18); c.stroke();

    // far-side indicator (off to the left side of the local frame)
    c.globalAlpha = 0.8;
    c.strokeStyle = "#7fdcff";
    c.lineWidth = Math.max(1.5, r * 0.03);
    c.beginPath(); c.moveTo(-r * 0.95, 0); c.lineTo(-r * 0.65, 0); c.stroke();

    c.restore(); // clip/transform

    // limb shading
    var sh = c.createRadialGradient(cx + r * 0.3, cy - r * 0.2, r * 0.1, cx, cy, r * 1.05);
    sh.addColorStop(0, "rgba(0,0,0,0)");
    sh.addColorStop(0.7, "rgba(0,0,0,0.06)");
    sh.addColorStop(1, "rgba(0,0,0,0.55)");
    c.fillStyle = sh;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.restore();

    // outline
    c.save();
    c.strokeStyle = "rgba(200,215,235,0.25)";
    c.lineWidth = Math.max(1, state.dpr);
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  // --- MINI SIDE VIEWS ---
  function drawSideView(c2d, showNear) {
    if (!c2d) return;
    var w = c2d.canvas.width, h = c2d.canvas.height;
    c2d.clearRect(0, 0, w, h);
    // bg
    var g = c2d.createRadialGradient(w*0.5, h*0.45, w*0.05, w*0.5, h*0.5, w*0.7);
    g.addColorStop(0, "#121c34"); g.addColorStop(1, "#050912");
    c2d.fillStyle = g; c2d.fillRect(0, 0, w, h);
    // tiny stars
    c2d.fillStyle = "rgba(220,235,255,0.6)";
    for (var i = 0; i < 40; i++) {
      var sx = (i * 97 % 100) / 100 * w;
      var sy = (i * 53 % 100) / 100 * h;
      c2d.fillRect(sx, sy, 1.5, 1.5);
    }
    var sys = currentSystem();
    var r = w * 0.32;
    var cx = w * 0.5, cy = h * 0.52;
    // draw the moon with either near side centered or far side centered
    // near side centered => facingOffset 0. far side => PI
    var offset = showNear ? 0 : Math.PI;
    drawMoonSky(c2d, cx, cy, r, sys, offset);
    // label
    c2d.save();
    c2d.fillStyle = showNear ? "rgba(255,170,170,0.95)" : "rgba(140,220,255,0.95)";
    c2d.font = "bold 13px 'Segoe UI', Arial, sans-serif";
    c2d.textAlign = "center"; c2d.textBaseline = "top";
    c2d.fillText(showNear ? "NEAR SIDE (marker)" : "FAR SIDE", cx, 10);
    c2d.restore();
  }
  // --- UI ---
  function updateUI() {
    var sys = currentSystem();
    var locked = isLocked();
    var mode = currentModeFromPeriods();
    state.mode = mode;

    if (modeBadge) {
      modeBadge.textContent = mode === "locked" ? "Tidally locked" : (mode === "faster" ? "Faster rotation" : "Slower rotation");
      modeBadge.style.borderColor = locked ? "rgba(110,255,180,0.45)" : "rgba(255,179,71,0.45)";
      modeBadge.style.color = locked ? "#9ff0c6" : "#ffd79a";
      modeBadge.style.background = locked ? "rgba(110,255,180,0.08)" : "rgba(255,179,71,0.08)";
    }
    if (systemTitle) systemTitle.textContent = sys.name;
    if (overlayStatus) overlayStatus.textContent = locked ? "Synchronous rotation" : (mode === "faster" ? "Faster rotation (not locked)" : "Slower rotation (not locked)");
    if (overlayTime) overlayTime.textContent = "Orbit " + (state.simDays / state.orbPeriod).toFixed(2) + " | Day " + state.simDays.toFixed(1);

    if (rotVal) rotVal.textContent = fmtDays(state.rotPeriod);
    if (orbVal) orbVal.textContent = fmtDays(state.orbPeriod);
    if (orbSpeedVal) orbSpeedVal.textContent = fmt(state.orbitSpeed, 1) + "x";
    if (animSpeedVal) animSpeedVal.textContent = fmt(state.animSpeed, 2).replace(/\.00$/, ".0").replace(/0$/, "") + "x";
    if (animSpeedVal) animSpeedVal.textContent = (state.animSpeed % 1 === 0 ? state.animSpeed.toFixed(0) : state.animSpeed.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")) + "x";

    if (statSystem) statSystem.textContent = sys.name;
    if (statRot) statRot.textContent = fmtDays(state.rotPeriod);
    if (statOrb) statOrb.textContent = fmtDays(state.orbPeriod);
    if (statRotSpeed) statRotSpeed.textContent = fmt(degPerDay(state.rotPeriod), 2) + " \u00B0/day";
    if (statOrbSpeed) statOrbSpeed.textContent = fmt(degPerDay(state.orbPeriod), 2) + " \u00B0/day";
    if (statDist) statDist.textContent = fmtKm(sys.distanceKm);
    if (statLock) {
      statLock.textContent = lockStatus();
      statLock.style.color = locked ? "#9ff0c6" : "#ffd79a";
    }
    if (statFace) statFace.textContent = faceStatus();

    var pct = Math.round(state.lockProgress * 100);
    if (lockProgressFill) lockProgressFill.style.width = pct + "%";
    if (lockProgressVal) lockProgressVal.textContent = pct + "%";
    if (timelineNote) {
      if (locked) timelineNote.textContent = "Synchronous state: rotation and orbit are matched. Tidal torque is balanced.";
      else if (state.autoLock) timelineNote.textContent = "Tidal torque is acting... rotation period is drifting toward the orbital period.";
      else timelineNote.textContent = "Not synchronous. Enable 'Automatic tidal locking' to watch the rotation evolve toward lock.";
    }

    if (stageDesc) {
      if (locked) {
        stageDesc.textContent = sys.descLocked + (state.showLibration ? " Libration is on: a small wobble reveals a bit more than 50% over time." : "");
      } else if (mode === "faster") {
        stageDesc.textContent = "Rotation is faster than orbit (" + fmtDays(state.rotPeriod) + " rotation vs " + fmtDays(state.orbPeriod) + " orbit). The " + sys.moon.name.toLowerCase() + " spins ahead, so its far side gradually swings into view from " + sys.planet.name + ".";
      } else {
        stageDesc.textContent = "Rotation is slower than orbit (" + fmtDays(state.rotPeriod) + " rotation vs " + fmtDays(state.orbPeriod) + " orbit). The " + sys.moon.name.toLowerCase() + " lags behind, so different longitudes face " + sys.planet.name + " over time.";
      }
    }

    if (hintEl) {
      if (locked) hintEl.textContent = "Locked: the red marker stays pointed at " + sys.planet.name + ". Try 'Faster rotation' or move the sliders to break the lock.";
      else hintEl.textContent = "Not locked: watch the marker drift. Press 'Lock Now' or enable 'Automatic tidal locking' to synchronize.";
    }

    if (nearText) nearText.textContent = sys.nearNote;
    if (farText) farText.textContent = sys.farNote;

    // keep mode buttons in sync
    modeBtns.forEach(function (b) {
      var on = b.getAttribute("data-mode") === mode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    // update side canvases
    drawSideView(nearCtx, true);
    drawSideView(farCtx, false);
  }
  // --- LOOP ---
  function frame(ts) {
    if (!state.lastTs) state.lastTs = ts;
    var rawDt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    // smooth dt
    state.smoothDt = state.smoothDt ? (state.smoothDt * 0.85 + rawDt * 0.15) : rawDt;
    var dt = state.smoothDt;

    if (!state.paused) {
      // fixed-ish accumulation for stability
      state.acc += dt;
      var step = 1 / 120;
      var steps = 0;
      while (state.acc >= step && steps < 8) {
        stepSim(step);
        state.acc -= step;
        steps++;
      }
      if (steps === 0) {
        // small frame, still advance smoothly
        stepSim(state.acc);
        state.acc = 0;
      } else if (steps === 8) {
        state.acc = 0;
      }
    }

    render(ts);

    // throttle UI text updates
    if (!state._lastUI || ts - state._lastUI > 120) {
      state._lastUI = ts;
      updateUI();
    }

    requestAnimationFrame(frame);
  }

  // --- EVENTS ---
  function bind() {
    if (systemSel) {
      systemSel.addEventListener("change", function () {
        applySystem(systemSel.value, false);
      });
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var m = btn.getAttribute("data-mode");
        setMode(m);
      });
    });

    if (rotRange) {
      rotRange.addEventListener("input", function () {
        state.rotPeriod = clamp(parseFloat(rotRange.value) || state.rotPeriod, parseFloat(rotRange.min), parseFloat(rotRange.max));
        state.mode = currentModeFromPeriods();
        if (state.autoLock && isLocked()) state.spinAngle = state.orbitAngle + Math.PI;
        updateUI();
      });
    }
    if (orbRange) {
      orbRange.addEventListener("input", function () {
        state.orbPeriod = clamp(parseFloat(orbRange.value) || state.orbPeriod, parseFloat(orbRange.min), parseFloat(orbRange.max));
        // when in locked mode, keep rotation matched
        if (state.mode === "locked") state.rotPeriod = state.orbPeriod;
        state.mode = currentModeFromPeriods();
        updateUI();
      });
    }
    if (orbSpeedRange) {
      orbSpeedRange.addEventListener("input", function () {
        state.orbitSpeed = clamp(parseFloat(orbSpeedRange.value) || 1, 0.2, 3);
        updateUI();
      });
    }
    if (animSpeedSel) {
      animSpeedSel.addEventListener("change", function () {
        state.animSpeed = clamp(parseFloat(animSpeedSel.value) || 1, 0.1, 10);
        updateUI();
      });
    }
    if (autoLockChk) {
      autoLockChk.addEventListener("change", function () {
        state.autoLock = !!autoLockChk.checked;
        updateUI();
      });
    }
    if (librationChk) {
      librationChk.addEventListener("change", function () {
        state.showLibration = !!librationChk.checked;
        updateUI();
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        state.paused = !state.paused;
        syncControls();
        updateUI();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.autoLock = false;
        state.orbitSpeed = 1;
        state.animSpeed = 1;
        state.paused = false;
        state.showLibration = true;
        state.view = "space";
        if (animSpeedSel) animSpeedSel.value = "1";
        if (orbSpeedRange) orbSpeedRange.value = "1";
        applySystem(state.systemKey, false);
        state.spinAngle = state.orbitAngle + Math.PI;
        syncControls();
        updateUI();
      });
    }
    if (lockNowBtn) {
      lockNowBtn.addEventListener("click", function () {
        snapToLock();
      });
    }

    if (viewSpaceBtn) viewSpaceBtn.addEventListener("click", function () { state.view = "space"; syncControls(); updateUI(); });
    if (viewEarthBtn) viewEarthBtn.addEventListener("click", function () { state.view = "earth"; syncControls(); updateUI(); });

    window.addEventListener("resize", function () {
      // debounce
      clearTimeout(state._resizeTimer);
      state._resizeTimer = setTimeout(function () { resize(); }, 100);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        state._wasPaused = state.paused;
        // don't force pause, but avoid big dt jump
        state.lastTs = 0;
      } else {
        state.lastTs = 0;
      }
    });
  }

  // --- INIT ---
  function init() {
    buildStars();
    resize();
    applySystem("earth-moon", false);
    // ensure locked initial state
    state.spinAngle = state.orbitAngle + Math.PI;
    bind();
    syncControls();
    updateUI();
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();


