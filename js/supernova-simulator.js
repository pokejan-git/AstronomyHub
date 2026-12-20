"use strict";
(function () {
  var canvas = document.getElementById("sn-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  function $(id) { return document.getElementById(id); }
  var massSel = $("sn-mass");
  var speedSel = $("sn-speed");
  var densityRange = $("sn-density");
  var intensityRange = $("sn-intensity");
  var startBtn = $("sn-start");
  var triggerBtn = $("sn-trigger");
  var pauseBtn = $("sn-pause");
  var resetBtn = $("sn-reset");
  var soundBtn = $("sn-sound-btn");
  var massVal = $("sn-mass-val");
  var speedVal = $("sn-speed-val");
  var densityVal = $("sn-density-val");
  var intensityVal = $("sn-intensity-val");
  var stageBadge = $("sn-stage-badge");
  var stageTitle = $("sn-stage-title");
  var stageDesc = $("sn-stage-desc");
  var overlayStage = $("sn-overlay-stage");
  var overlayTime = $("sn-overlay-time");
  var progressFill = $("sn-progress-fill");
  var progressLabel = $("sn-progress-label");
  var progressHint = $("sn-progress-hint");
  var hint = $("sn-hint");
  var statMass = $("stat-mass");
  var statStage = $("stat-stage");
  var statTemp = $("stat-temp");
  var statRadius = $("stat-radius");
  var statCore = $("stat-core");
  var statProgress = $("stat-progress");
  var statRemnant = $("stat-remnant");

  var STAGES = [
    { name: "Main Sequence Star", short: "Main sequence", hint: "Stable hydrogen fusion in the core", progress: 8,
      desc: "A massive star spends most of its life on the main sequence, fusing hydrogen into helium in its core. The outward pressure from fusion balances gravity, keeping the star stable." },
    { name: "Red Supergiant", short: "Red supergiant", hint: "Core contracts, outer layers swell and cool", progress: 35,
      desc: "Hydrogen in the core runs low. The core contracts and heats up while the outer layers expand and cool, turning the star into a red supergiant hundreds of times larger than the Sun." },
    { name: "Core Collapse", short: "Core collapse", hint: "Iron core collapses in a fraction of a second", progress: 62,
      desc: "Fusion builds an iron core that cannot produce energy. Gravity overwhelms the core, which collapses catastrophically. Protons and electrons are crushed into neutrons as the inner core stiffens." },
    { name: "Supernova Explosion", short: "Supernova explosion", hint: "Shockwave blasts the star apart", progress: 82,
      desc: "The collapsing core rebounds and launches a powerful shockwave. The star's outer layers are blown into space in a brilliant explosion that can briefly outshine a whole galaxy." },
    { name: "Supernova Remnant", short: "Expanding remnant", hint: "Glowing debris expands into space", progress: 93,
      desc: "The ejected material expands as a glowing supernova remnant. Shock-heated gas and dust carry heavy elements into interstellar space, seeding future stars and planets." },
    { name: "Final Remnant", short: "Final remnant", hint: "The compact core remains", progress: 100,
      desc: "After the blast, the compact core remains. Depending on the star's mass, it becomes either an ultra-dense neutron star or a black hole." }
  ];

  var MASS_DATA = {
    8:  { temp: 24000, radius: 5.5, core: 2.5, life: 35,  remnant: "Neutron star", remnantType: "ns" },
    12: { temp: 28000, radius: 7,   core: 2.8, life: 18,  remnant: "Neutron star", remnantType: "ns" },
    15: { temp: 30000, radius: 8,   core: 3.0, life: 12,  remnant: "Neutron star", remnantType: "ns" },
    20: { temp: 35000, radius: 10,  core: 3.5, life: 8,   remnant: "Neutron star", remnantType: "ns" },
    25: { temp: 38000, radius: 13,  core: 4.2, life: 6,   remnant: "Black hole",   remnantType: "bh" },
    40: { temp: 42000, radius: 18,  core: 5.5, life: 4.5, remnant: "Black hole",   remnantType: "bh" }
  };

  var state = {
    mass: 20, speed: 1, density: 0.7, intensity: 0.75, sound: true,
    stage: 0, phaseT: 0, running: false, paused: false,
    particles: [], streaks: [], debris: [], puffs: [], shockwaves: [],
    meteors: [], winds: [], neutrinos: [], embers: [],
    windAcc: 0, neutrinoAcc: 0, emberAcc: 0,
    neutrinoFired: false, lastStarR: 0, meteorTimer: 3.5,
    bgStars: [], bgNebula: [],
    flash: 0, afterglow: 0, shake: 0,
    sinceExplosion: 0, lastTs: 0, lastUI: 0, animId: 0, dead: false,
    cx: 0, cy: 0, U: 0,
    bgGrad: null, vignetteGrad: null
  };

  function getMass() { return MASS_DATA[state.mass] || MASS_DATA[20]; }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function easeOutCubic(t) { t = clamp(t, 0, 1); var u = 1 - t; return 1 - u * u * u; }
  function easeInCubic(t) { t = clamp(t, 0, 1); return t * t * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function rgba(r, g, b, a) { return "rgba(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(b) + "," + a + ")"; }
  function col(c, a) { return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a + ")"; }
  function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function mixC(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

  // ---------- SPRITES (pre-rendered for performance) ----------
  var GLOW_COLORS = {
    white:  [255, 255, 255],
    warm:   [255, 228, 186],
    orange: [255, 152, 72],
    red:    [255, 82, 54],
    gold:   [255, 208, 110],
    blue:   [150, 202, 255],
    cyan:   [118, 228, 255],
    violet: [182, 132, 255],
    pink:   [255, 150, 200],
    teal:   [90, 230, 202]
  };
  var glowSprites = {};

  function makeGlowSprite(c) {
    var cv = document.createElement("canvas");
    cv.width = cv.height = 96;
    var g2 = cv.getContext("2d");
    var g = g2.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, rgba(255, 255, 255, 1));
    g.addColorStop(0.18, rgba(c[0], c[1], c[2], 0.95));
    g.addColorStop(0.45, rgba(c[0], c[1], c[2], 0.42));
    g.addColorStop(0.75, rgba(c[0] * 0.8, c[1] * 0.8, c[2] * 0.9, 0.12));
    g.addColorStop(1, rgba(c[0], c[1], c[2], 0));
    g2.fillStyle = g;
    g2.fillRect(0, 0, 96, 96);
    return cv;
  }

  function makePuffSprite(main, second) {
    var cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    var g2 = cv.getContext("2d");
    g2.globalCompositeOperation = "lighter";
    function blob(x, y, r, c, a) {
      var g = g2.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(c[0], c[1], c[2], a));
      g.addColorStop(0.45, rgba(c[0], c[1], c[2], a * 0.45));
      g.addColorStop(1, rgba(c[0], c[1], c[2], 0));
      g2.fillStyle = g;
      g2.fillRect(x - r, y - r, r * 2, r * 2);
    }
    blob(128, 128, 120, main, 0.42);
    for (var i = 0; i < 7; i++) {
      var ang = rand(0, Math.PI * 2), dist = rand(18, 62), r = rand(38, 74);
      var c = i % 2 ? second : main;
      blob(128 + Math.cos(ang) * dist, 128 + Math.sin(ang) * dist, r, c, rand(0.16, 0.3));
    }
    return cv;
  }

  var puffSprites = [];
  var PUFF_KEYS = ["orange", "red", "gold", "blue", "violet", "teal", "pink"];
  var puffIndex = {};

  function buildSprites() {
    var k;
    for (k in GLOW_COLORS) {
      if (Object.prototype.hasOwnProperty.call(GLOW_COLORS, k)) glowSprites[k] = makeGlowSprite(GLOW_COLORS[k]);
    }
    var pairs = {
      orange: [GLOW_COLORS.orange, GLOW_COLORS.gold],
      red:    [GLOW_COLORS.red, GLOW_COLORS.orange],
      gold:   [GLOW_COLORS.gold, GLOW_COLORS.warm],
      blue:   [GLOW_COLORS.blue, GLOW_COLORS.cyan],
      violet: [GLOW_COLORS.violet, GLOW_COLORS.pink],
      teal:   [GLOW_COLORS.teal, GLOW_COLORS.cyan],
      pink:   [GLOW_COLORS.pink, GLOW_COLORS.red]
    };
    PUFF_KEYS.forEach(function (key, idx) {
      puffSprites.push(makePuffSprite(pairs[key][0], pairs[key][1]));
      puffIndex[key] = idx;
    });
  }

  // ---------- PHOTO ASSETS (real NASA imagery, processed into WebP) ----------
  var ASSET_BASE = "../images/supernova/";
  var STAR_DISC_FRAC = 0.41;
  var PULSAR_DISC_FRAC = 0.263;
  var IMG = {
    bg:        { file: "bg-space.webp" },
    starBlue:  { file: "star-blue.webp" },
    starRed:   { file: "star-red.webp" },
    fire:      { file: "fireball.webp" },
    snrViolet: { file: "snr-violet.webp" },
    snrCrab:   { file: "snr-crab.webp" },
    pulsar:    { file: "pulsar.webp" },
    bhScene:   { file: "bh-scene.webp" }
  };

  function loadAssets() {
    var IC = (typeof Image !== "undefined") ? Image : (typeof window !== "undefined" ? window.Image : null);
    if (typeof IC !== "function") return;
    for (var key in IMG) {
      if (!Object.prototype.hasOwnProperty.call(IMG, key)) continue;
      (function (k) {
        var spec = IMG[k];
        if (spec.img) return;
        try {
          var im = new IC();
          spec.img = im;
          spec.ready = false;
          im.onload = function () { spec.ready = !!((im.naturalWidth || im.width) > 0); };
          im.onerror = function () { spec.ready = false; };
          im.src = ASSET_BASE + spec.file;
        } catch (e) { spec.ready = false; }
      })(key);
    }
  }

  function imgReady(key) {
    var spec = IMG[key];
    if (!spec || !spec.img || !spec.ready) return null;
    return (spec.img.naturalWidth || spec.img.width) ? spec.img : null;
  }

  // ---------- BACKGROUND ----------
  function buildBackground() {
    state.bgStars = [];
    var keys = ["white", "white", "white", "blue", "blue", "warm", "gold", "cyan"];
    for (var i = 0; i < 420; i++) {
      state.bgStars.push({
        x: Math.random(), y: Math.random(),
        r: rand(0.45, 2.2), a: rand(0.25, 0.95),
        tw: rand(0.5, 2.4), ph: rand(0, Math.PI * 2),
        key: pick(keys), cross: Math.random() < 0.07
      });
    }
    state.bgNebula = [];
    var nebKeys = ["blue", "violet", "red", "teal", "pink", "orange"];
    for (var n = 0; n < 7; n++) {
      state.bgNebula.push({
        x: Math.random(), y: Math.random(), r: rand(0.3, 0.66),
        key: nebKeys[n % nebKeys.length], alpha: rand(0.07, 0.16),
        rot: rand(0, Math.PI * 2), spin: rand(-0.06, 0.06),
        driftX: rand(0.5, 1.3), driftY: rand(0.4, 1.1),
        phase: rand(0, Math.PI * 2), spd: rand(0.5, 1.3)
      });
    }
  }

  function buildGradients() {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    var g = ctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.02, W * 0.5, H * 0.5, W * 0.74);
    g.addColorStop(0, "#101a32");
    g.addColorStop(0.38, "#080d1d");
    g.addColorStop(0.74, "#04060f");
    g.addColorStop(1, "#010206");
    state.bgGrad = g;
    var v = ctx.createRadialGradient(W * 0.5, H * 0.5, U * 0.32, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.65, "rgba(0,0,0,0.16)");
    v.addColorStop(1, "rgba(0,0,0,0.62)");
    state.vignetteGrad = v;
  }

  function drawBackgroundStars(t, mul, sparse) {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var k = U / 700;
    for (var s = 0; s < state.bgStars.length; s++) {
      if (sparse && (s % 3) !== 0) continue;
      var st = state.bgStars[s];
      var sx = st.x * W, sy = st.y * H;
      var tw = 0.7 + 0.3 * Math.sin(t * 0.001 * st.tw + st.ph);
      var a2 = st.a * tw * mul;
      var rr = Math.max(0.5, st.r * k);
      ctx.globalAlpha = a2;
      var spr = glowSprites[st.key] || glowSprites.white;
      var ds = rr * (st.cross ? 9 : 4.6);
      ctx.drawImage(spr, sx - ds * 0.5, sy - ds * 0.5, ds, ds);
      if (st.cross) {
        ctx.globalAlpha = a2 * 0.55;
        ctx.strokeStyle = "rgba(210,230,255,1)";
        ctx.lineWidth = Math.max(0.7, 0.7 * k);
        ctx.beginPath();
        ctx.moveTo(sx - rr * 4.5, sy); ctx.lineTo(sx + rr * 4.5, sy);
        ctx.moveTo(sx, sy - rr * 4.5); ctx.lineTo(sx, sy + rr * 4.5);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBackground(t) {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    var bg = imgReady("bg");
    if (bg) {
      ctx.fillStyle = "#03050c";
      ctx.fillRect(0, 0, W, H);
      var zoom = 1.08 + 0.03 * Math.sin(t * 0.000017);
      var sc = Math.max(W / bg.naturalWidth, H / bg.naturalHeight) * zoom;
      var dw = bg.naturalWidth * sc, dh = bg.naturalHeight * sc;
      var dx = (W - dw) * 0.5 + Math.sin(t * 0.000013) * W * 0.012;
      var dy = (H - dh) * 0.5 + Math.cos(t * 0.000011) * H * 0.009;
      ctx.drawImage(bg, dx, dy, dw, dh);

      var tg = ctx.createRadialGradient(W * 0.5, H * 0.46, U * 0.05, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      tg.addColorStop(0, "rgba(4,8,20,0.04)");
      tg.addColorStop(0.55, "rgba(3,6,16,0.26)");
      tg.addColorStop(1, "rgba(1,3,10,0.62)");
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, W, H);

      drawBackgroundStars(t, 0.6, true);
      return;
    }

    ctx.fillStyle = state.bgGrad || "#04060d";
    ctx.fillRect(0, 0, W, H);

    // slow drifting nebula clouds (procedural fallback)
    for (var pass = 0; pass < 2; pass++) {
      ctx.globalCompositeOperation = pass === 0 ? "screen" : "soft-light";
      for (var i = 0; i < state.bgNebula.length; i++) {
        var nb = state.bgNebula[i];
        var px = (nb.x + Math.sin(t * 0.000028 * nb.spd * nb.driftX + nb.phase) * 0.025) * W;
        var py = (nb.y + Math.cos(t * 0.000022 * nb.spd * nb.driftY + nb.phase) * 0.02) * H;
        var rad = nb.r * U * (pass === 0 ? 1 : 0.72);
        var pulse = 0.72 + 0.28 * Math.sin(t * 0.00032 * nb.spd + nb.phase);
        var a = nb.alpha * pulse * (pass === 0 ? 1.35 : 1.9);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(nb.rot + t * 0.000012 * nb.spin * 60 * (pass === 0 ? 1 : -1.6));
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.drawImage(puffSprites[puffIndex[nb.key]], -rad, -rad, rad * 2, rad * 2);
        ctx.restore();
      }
    }

    drawBackgroundStars(t, 1, false);
  }

  function updateMeteors(dt) {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    state.meteorTimer -= dt;
    if (state.meteorTimer <= 0) {
      state.meteorTimer = rand(2.8, 8.0);
      if (state.meteors.length < 3) {
        var fromLeft = Math.random() < 0.5;
        var ang = rand(0.18, 0.42) * Math.PI;
        if (!fromLeft) ang = Math.PI - ang;
        var sp = U * rand(0.75, 1.25);
        var ml = rand(1.1, 1.9);
        state.meteors.push({
          x: (fromLeft ? rand(-0.02, 0.55) : rand(0.45, 1.02)) * W,
          y: rand(-0.02, 0.28) * H,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          len: rand(0.09, 0.17),
          width: U * rand(0.0012, 0.0024),
          life: ml, maxLife: ml,
          key: pick(["white", "white", "cyan", "warm"])
        });
      }
    }
    for (var i = state.meteors.length - 1; i >= 0; i--) {
      var m = state.meteors[i];
      m.life -= dt;
      if (m.life <= 0) { state.meteors.splice(i, 1); continue; }
      m.x += m.vx * dt; m.y += m.vy * dt;
    }
  }

  function drawMeteors() {
    if (!state.meteors.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (var i = 0; i < state.meteors.length; i++) {
      var m = state.meteors[i];
      var f = clamp(m.life / m.maxLife, 0, 1);
      var a = Math.sin(f * Math.PI) * 0.9;
      if (a <= 0.01) continue;
      var tx = m.x - m.vx * m.len, ty = m.y - m.vy * m.len;
      var g = ctx.createLinearGradient(m.x, m.y, tx, ty);
      g.addColorStop(0, rgba(255, 255, 255, a));
      g.addColorStop(0.3, col(GLOW_COLORS[m.key], a * 0.55));
      g.addColorStop(1, col(GLOW_COLORS[m.key], 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = m.width;
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
      var spr = glowSprites[m.key] || glowSprites.white;
      var hs = Math.max(4, m.width * 8);
      ctx.globalAlpha = a * 0.85;
      ctx.drawImage(spr, m.x - hs, m.y - hs, hs * 2, hs * 2);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function updateAmbient(dt) {
    var U = Math.min(canvas.width, canvas.height);
    var cx = canvas.width * 0.5, cy = canvas.height * 0.5;
    var i, s;
    for (i = state.winds.length - 1; i >= 0; i--) {
      s = state.winds[i];
      s.life -= dt;
      if (s.life <= 0) { state.winds.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      var fw = Math.exp(-0.45 * dt);
      s.vx *= fw; s.vy *= fw;
    }
    for (i = state.neutrinos.length - 1; i >= 0; i--) {
      s = state.neutrinos[i];
      s.life -= dt;
      if (s.life <= 0) { state.neutrinos.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      var fn = Math.exp(-0.9 * dt);
      s.vx *= fn; s.vy *= fn;
    }
    for (i = state.embers.length - 1; i >= 0; i--) {
      s = state.embers[i];
      s.life -= dt;
      if (s.life <= 0) { state.embers.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      var fe = Math.exp(-0.22 * dt);
      s.vx *= fe; s.vy *= fe;
      s.rot += s.spin * dt;
    }

    if (state.stage === 1 && state.lastStarR > 4) {
      var p1 = clamp(state.phaseT / stageDuration(1), 0, 1);
      var rate = (14 + 46 * state.density) * (0.35 + 0.65 * p1) * smoothstep(0.05, 0.3, p1);
      state.windAcc += rate * dt;
      while (state.windAcc >= 1) {
        state.windAcc -= 1;
        if (state.winds.length >= 150) break;
        var R = state.lastStarR;
        var ang = rand(0, Math.PI * 2);
        var dist = R * rand(0.98, 1.08);
        var out = U * rand(0.012, 0.045);
        var tang = U * rand(-0.012, 0.012);
        var lf = rand(1.4, 3.4);
        state.winds.push({
          x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist,
          vx: Math.cos(ang) * out - Math.sin(ang) * tang,
          vy: Math.sin(ang) * out + Math.cos(ang) * tang,
          r: U * rand(0.004, 0.011) * (0.8 + 0.4 * state.density),
          key: pick(["red", "red", "orange", "orange", "gold", "warm"]),
          life: lf, maxLife: lf,
          tw: rand(0.7, 2.1), ph: rand(0, Math.PI * 2),
          alpha: rand(0.16, 0.42)
        });
      }
    } else {
      state.windAcc = Math.min(state.windAcc, 1);
    }

    if (state.stage === 2) {
      var p2 = clamp(state.phaseT / stageDuration(2), 0, 1);
      if (p2 > 0.76) {
        if (!state.neutrinoFired) {
          state.neutrinoFired = true;
          var burst = Math.floor(60 * state.density) + 24;
          for (i = 0; i < burst; i++) {
            var na = rand(0, Math.PI * 2);
            var nsp = U * rand(0.55, 1.5) * (0.7 + 0.5 * state.intensity);
            var nl = rand(0.32, 0.85);
            state.neutrinos.push({
              x: cx + Math.cos(na) * U * rand(0, 0.02),
              y: cy + Math.sin(na) * U * rand(0, 0.02),
              vx: Math.cos(na) * nsp, vy: Math.sin(na) * nsp,
              r: U * rand(0.0012, 0.0036),
              key: pick(["cyan", "cyan", "white", "blue", "violet"]),
              life: nl, maxLife: nl,
              tw: rand(0.8, 2.4), ph: rand(0, Math.PI * 2)
            });
          }
        }
        state.neutrinoAcc += dt * 46 * state.density;
        while (state.neutrinoAcc >= 1) {
          state.neutrinoAcc -= 1;
          if (state.neutrinos.length >= 220) break;
          var ca = rand(0, Math.PI * 2);
          var csp = U * rand(0.4, 1.25);
          var cl = rand(0.25, 0.6);
          state.neutrinos.push({
            x: cx + Math.cos(ca) * U * rand(0.005, 0.03),
            y: cy + Math.sin(ca) * U * rand(0.005, 0.03),
            vx: Math.cos(ca) * csp, vy: Math.sin(ca) * csp,
            r: U * rand(0.001, 0.0028),
            key: pick(["cyan", "white", "blue"]),
            life: cl, maxLife: cl,
            tw: rand(0.8, 2.4), ph: rand(0, Math.PI * 2)
          });
        }
      }
    }

    if (state.stage === 3 || state.stage === 4) {
      state.emberAcc += dt * 15 * state.density * (state.stage === 3 ? 1 : 0.6);
      while (state.emberAcc >= 1) {
        state.emberAcc -= 1;
        if (state.embers.length >= 130) break;
        var ea = rand(0, Math.PI * 2);
        var ed = U * rand(0, 0.2);
        var esp = U * rand(0.004, 0.016);
        var el = rand(4, 9);
        state.embers.push({
          x: cx + Math.cos(ea) * ed, y: cy + Math.sin(ea) * ed,
          vx: Math.cos(ea) * esp + rand(-1, 1) * U * 0.004,
          vy: Math.sin(ea) * esp + rand(-1, 1) * U * 0.004,
          sz: U * rand(0.006, 0.014),
          rot: rand(0, Math.PI * 2), spin: rand(-0.8, 0.8),
          key: pick(["orange", "gold", "red", "warm", "pink"]),
          life: el, maxLife: el,
          tw: rand(0.8, 2.2), ph: rand(0, Math.PI * 2),
          alpha: rand(0.22, 0.5)
        });
      }
    }
  }

  function drawWinds(t) {
    if (!state.winds.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < state.winds.length; i++) {
      var w = state.winds[i];
      var f = clamp(w.life / w.maxLife, 0, 1);
      var a = w.alpha * Math.sin(f * Math.PI) * (0.7 + 0.3 * Math.sin(t * 0.002 * w.tw + w.ph));
      if (a <= 0.006) continue;
      var spr = glowSprites[w.key] || glowSprites.warm;
      var sz = w.r * (2.6 - 0.8 * f);
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.drawImage(spr, w.x - sz, w.y - sz, sz * 2, sz * 2);
    }
    ctx.restore();
  }

  function drawNeutrinos(t) {
    if (!state.neutrinos.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < state.neutrinos.length; i++) {
      var n = state.neutrinos[i];
      var f = clamp(n.life / n.maxLife, 0, 1);
      var a = Math.pow(f, 1.3) * (0.72 + 0.28 * Math.sin(t * 0.006 * n.tw + n.ph));
      if (a <= 0.008) continue;
      var spr = glowSprites[n.key] || glowSprites.cyan;
      var sz = n.r * (2.8 + 1.4 * (1 - f));
      ctx.globalAlpha = clamp(a * 0.35, 0, 1);
      ctx.drawImage(spr, n.x - n.vx * 0.02 - sz * 0.8, n.y - n.vy * 0.02 - sz * 0.8, sz * 1.6, sz * 1.6);
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.drawImage(spr, n.x - sz, n.y - sz, sz * 2, sz * 2);
    }
    ctx.restore();
  }

  function drawEmbers(t) {
    if (!state.embers.length) return;
    ctx.save();
    for (var i = 0; i < state.embers.length; i++) {
      var e = state.embers[i];
      var f = clamp(e.life / e.maxLife, 0, 1);
      var a = e.alpha * Math.pow(f, 0.8) * (0.65 + 0.35 * Math.sin(t * 0.0018 * e.tw + e.ph));
      if (a <= 0.008) continue;
      var spr = glowSprites[e.key] || glowSprites.orange;
      var sz = e.sz * (0.75 + 0.5 * (1 - f));
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(a * 0.7, 0, 1);
      var hs = sz * 2.1;
      ctx.drawImage(spr, e.x - hs, e.y - hs, hs * 2, hs * 2);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.drawImage(spr, e.x - sz, e.y - sz, sz * 2, sz * 2);
    }
    ctx.restore();
  }

  function drawBlastRays(cx, cy, t, p) {
    var env = smoothstep(0, 0.05, p) * (1 - smoothstep(0.18, 0.5, p));
    if (env <= 0.01) return;
    var U = Math.min(canvas.width, canvas.height);
    var grow = easeOutCubic(clamp(p / 0.5, 0, 1));
    var rays = 18;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.00007);
    for (var i = 0; i < rays; i++) {
      var len = U * (0.2 + 0.42 * grow) * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + 1.1 + t * 0.0008)));
      var w0 = U * 0.012 * (0.6 + 0.6 * env);
      ctx.save();
      ctx.rotate((i / rays) * Math.PI * 2);
      var lg = ctx.createLinearGradient(0, 0, len, 0);
      lg.addColorStop(0, rgba(255, 248, 235, 0.34 * env));
      lg.addColorStop(0.35, rgba(255, 214, 150, 0.16 * env));
      lg.addColorStop(1, rgba(255, 150, 80, 0));
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, -w0); ctx.lineTo(len, 0); ctx.lineTo(0, w0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPulsarWind(cx, cy, t) {
    var U = Math.min(canvas.width, canvas.height);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(cx, cy);
    ctx.lineCap = "round";
    var arms = 3, segs = 54;
    for (var a = 0; a < arms; a++) {
      var base = t * 0.00055 + a * Math.PI * 2 / 3;
      for (var pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 0 ? rgba(110, 175, 255, 0.16) : rgba(215, 240, 255, 0.4);
        ctx.lineWidth = Math.max(0.8, U * (pass === 0 ? 0.008 : 0.0018));
        ctx.beginPath();
        for (var s = 0; s <= segs; s++) {
          var q = s / segs;
          var ang = base + q * Math.PI * 3.1;
          var rr = U * (0.018 + 0.105 * q) * (1 + 0.04 * Math.sin(t * 0.002 + q * 9 + a));
          var x = Math.cos(ang) * rr, y = Math.sin(ang) * rr;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------- PALETTES ----------
  function mixPal(a, b, t) {
    return {
      center: mixC(a.center, b.center, t),
      mid: mixC(a.mid, b.mid, t),
      edge: mixC(a.edge, b.edge, t),
      rim: mixC(a.rim, b.rim, t),
      glow: mixC(a.glow, b.glow, t),
      flare: mixC(a.flare, b.flare, t),
      cells: t < 0.5 ? a.cells : b.cells
    };
  }

  function makePalette(stage, p) {
    var blue = { center: [255,255,255], mid: [166,208,255], edge: [62,106,205], rim: [208,236,255], glow: [108,168,255], flare: [168,220,255], cells: "blue" };
    var red = { center: [255,238,198], mid: [255,116,50], edge: [128,24,9], rim: [255,168,96], glow: [255,90,42], flare: [255,152,72], cells: "orange" };
    var white = { center: [255,255,255], mid: [255,232,196], edge: [255,142,82], rim: [255,242,224], glow: [255,208,152], flare: [255,234,200], cells: "warm" };
    if (stage === 1) return mixPal(blue, red, smoothstep(0, 0.5, p));
    if (stage === 2) return mixPal(red, white, smoothstep(0.08, 0.8, p));
    if (stage >= 3) return white;
    return blue;
  }

  // ---------- STAR SURFACE ----------
  var starCells = [];
  var starFlares = [];
  function buildStarDetails() {
    starCells = [];
    for (var i = 0; i < 74; i++) {
      starCells.push({
        ang: rand(0, Math.PI * 2),
        orbit: Math.sqrt(rand(0, 1)) * 0.9,
        spd: rand(0.5, 1.5) * (i % 2 ? 1 : -1),
        size: rand(0.055, 0.135),
        heat: rand(0.55, 1.25),
        tw: rand(0.6, 1.8),
        ph: rand(0, Math.PI * 2)
      });
    }
    starFlares = [];
    for (var f = 0; f < 8; f++) {
      starFlares.push({
        ang: (f / 8) * Math.PI * 2 + rand(-0.3, 0.3),
        span: rand(0.22, 0.62),
        ph: rand(0, Math.PI * 2),
        spd: rand(0.55, 1.4),
        width: rand(0.022, 0.05),
        drift: rand(-0.6, 0.6)
      });
    }
  }

  function drawFlares(cx, cy, R, pal, t, isGiant) {
    var n = isGiant ? starFlares.length : Math.min(starFlares.length, 4);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < n; i++) {
      var f = starFlares[i];
      var ph = Math.sin(t * 0.001 * f.spd + f.ph);
      var a = (isGiant ? 0.34 : 0.2) * (0.35 + 0.65 * Math.abs(ph));
      var radius = R * (1.015 + 0.028 * ph);
      var ang = f.ang + t * 0.00005 * f.drift;
      ctx.strokeStyle = col(pal.flare, a);
      ctx.lineWidth = Math.max(1.2, R * f.width);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, ang, ang + f.span);
      ctx.stroke();
      if (isGiant) {
        ctx.strokeStyle = col(pal.center, a * 0.45);
        ctx.lineWidth = Math.max(0.8, R * f.width * 0.3);
        ctx.beginPath();
        ctx.arc(cx, cy, radius - R * 0.012, ang + f.span * 0.1, ang + f.span * 0.9);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------- PHOTO STAR (SDO/AIA solar imagery) ----------
  function drawPhotoLayer(key, cx, cy, size, rot, alpha) {
    var im = imgReady(key);
    if (!im || alpha <= 0.004 || size <= 1) return false;
    ctx.save();
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.drawImage(im, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
    return true;
  }

  function drawPhotoStar(cx, cy, R, stage, p, t, isGiant) {
    var pal = makePalette(stage, p);
    var pulse = 1 + 0.012 * Math.sin(t * 0.0021) + 0.005 * Math.sin(t * 0.0059);
    var rot = t * (isGiant ? 0.000014 : 0.000028);
    var drawn = false;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var glowR = R * (isGiant ? 2.3 : 2.0) * pulse;
    var g = ctx.createRadialGradient(cx, cy, R * 0.62, cx, cy, glowR);
    g.addColorStop(0, col(pal.glow, isGiant ? 0.30 : 0.24));
    g.addColorStop(0.28, col(pal.glow, 0.12));
    g.addColorStop(0.6, col(pal.edge, 0.05));
    g.addColorStop(1, col(pal.edge, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, glowR, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var S = (R / STAR_DISC_FRAC) * pulse;
    if (stage === 0) {
      drawn = drawPhotoLayer("starBlue", cx, cy, S, rot, 1);
    } else if (stage === 1) {
      var mix = smoothstep(0.02, 0.55, p);
      if (mix < 0.996) drawn = drawPhotoLayer("starBlue", cx, cy, S, rot, 1 - mix) || drawn;
      if (mix > 0.004) drawn = drawPhotoLayer("starRed", cx, cy, S, rot, mix) || drawn;
    } else if (stage === 2) {
      var w = smoothstep(0.1, 0.82, p);
      var spin = t * 0.00004;
      if (w < 0.996) drawn = drawPhotoLayer("starRed", cx, cy, S, spin, 1 - w) || drawn;
      if (w > 0.004) drawn = drawPhotoLayer("starBlue", cx, cy, S, spin, w) || drawn;
      var hot = smoothstep(0.7, 1, p);
      if (hot > 0.01) drawn = drawPhotoLayer("fire", cx, cy, S * (1 + 0.12 * hot), -spin * 0.6, hot * 0.75) || drawn;
    }
    ctx.restore();
    return drawn;
  }

  function drawStar(cx, cy, R, stage, p, t, isGiant) {
    if (R < 1) return;
    var pal = makePalette(stage, p);
    var pulse = 1 + 0.014 * Math.sin(t * 0.0021) + 0.006 * Math.sin(t * 0.0059);

    // outer corona + volumetric glow
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var glowR = R * (isGiant ? 2.4 : 2.15) * pulse;
    var g = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, glowR);
    g.addColorStop(0, col(pal.glow, isGiant ? 0.3 : 0.38));
    g.addColorStop(0.22, col(pal.glow, 0.15));
    g.addColorStop(0.55, col(pal.edge, 0.07));
    g.addColorStop(1, col(pal.edge, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, glowR, 0, Math.PI * 2); ctx.fill();

    if (isGiant) {
      var rays = 16;
      for (var i = 0; i < rays; i++) {
        var ra = (i / rays) * Math.PI * 2 + t * 0.00009;
        var len = R * (0.42 + 0.3 * Math.sin(t * 0.0011 + i * 1.7));
        var x1 = cx + Math.cos(ra) * R * 0.92;
        var y1 = cy + Math.sin(ra) * R * 0.92;
        var x2 = cx + Math.cos(ra) * (R + len);
        var y2 = cy + Math.sin(ra) * (R + len);
        var rg = ctx.createLinearGradient(x1, y1, x2, y2);
        rg.addColorStop(0, col(pal.mid, 0.09));
        rg.addColorStop(1, col(pal.mid, 0));
        ctx.strokeStyle = rg;
        ctx.lineWidth = R * 0.085;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }
    ctx.restore();

    // base sphere with solar limb colour
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    var bg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.34, R * 0.04, cx, cy, R * 1.02);
    bg.addColorStop(0, col(pal.center, 1));
    bg.addColorStop(0.42, col(pal.mid, 1));
    bg.addColorStop(0.82, col(pal.edge, 1));
    bg.addColorStop(1, col(mixC(pal.edge, [18, 4, 0], 0.35), 1));
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

    // boiling convection cells, clipped to photosphere
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.995, 0, Math.PI * 2); ctx.clip();
    var spr = glowSprites[pal.cells] || glowSprites.warm;
    for (var c = 0; c < starCells.length; c++) {
      var cell = starCells[c];
      var ang = cell.ang + t * 0.00024 * cell.spd * (isGiant ? 0.5 : 1.05);
      var rr = cell.orbit * R * 0.96;
      var px = cx + Math.cos(ang) * rr;
      var py = cy + Math.sin(ang) * rr * 0.94;
      var cs = R * cell.size * (isGiant ? 1.6 : 1) * (0.82 + 0.18 * Math.sin(t * 0.0016 * cell.tw + cell.ph));
      var ca = cell.heat * (isGiant ? 0.062 : 0.1) * (0.7 + 0.3 * Math.sin(t * 0.0019 + cell.ph));
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = clamp(ca * 1.8, 0, 1);
      var os = cs * 1.5;
      ctx.drawImage(spr, px - os, py - os, os * 2, os * 2);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(ca, 0, 1);
      ctx.drawImage(spr, px - cs, py - cs, cs * 2, cs * 2);
    }
    ctx.restore();

    // limb darkening
    var ld = ctx.createRadialGradient(cx, cy, R * 0.56, cx, cy, R);
    ld.addColorStop(0, "rgba(0,0,0,0)");
    ld.addColorStop(0.72, "rgba(0,0,0,0.1)");
    ld.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = ld;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

    // bright chromosphere rim
    ctx.globalCompositeOperation = "lighter";
    var rim = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.04);
    rim.addColorStop(0, col(pal.rim, 0));
    rim.addColorStop(0.82, col(pal.rim, 0.24));
    rim.addColorStop(1, col(pal.rim, 0));
    ctx.fillStyle = rim;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    drawFlares(cx, cy, R, pal, t, isGiant);
  }

  // inward-falling streams during core collapse
  var infallSeeds = [];
  function buildInfallSeeds() {
    infallSeeds = [];
    for (var i = 0; i < 86; i++) {
      infallSeeds.push({
        ang: rand(0, Math.PI * 2),
        start: rand(0.25, 1),
        len: rand(0.06, 0.2),
        speed: rand(0.7, 1.4),
        width: rand(0.004, 0.011),
        warm: Math.random() < 0.35,
        ph: rand(0, 1)
      });
    }
  }

  function drawInfall(cx, cy, R, p, t, pal) {
    var aBase = smoothstep(0.02, 0.35, p) * (0.35 + 0.65 * p);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < infallSeeds.length; i++) {
      var s = infallSeeds[i];
      var local = ((p * 2.2 * s.speed + s.ph) % 1);
      var dist = R * (1.7 + s.start * 1.7) * (1 - local * 0.85);
      var ang = s.ang + Math.sin(t * 0.0005 + i) * 0.04;
      var inner = Math.max(R * 0.55, dist - R * s.len * (0.5 + local));
      var x1 = cx + Math.cos(ang) * dist;
      var y1 = cy + Math.sin(ang) * dist;
      var x2 = cx + Math.cos(ang) * inner;
      var y2 = cy + Math.sin(ang) * inner;
      var a = aBase * Math.sin(local * Math.PI) * 0.75;
      var lg = ctx.createLinearGradient(x1, y1, x2, y2);
      lg.addColorStop(0, col(s.warm ? [255, 200, 150] : [190, 225, 255], 0));
      lg.addColorStop(0.7, col(s.warm ? [255, 170, 110] : [150, 205, 255], a));
      lg.addColorStop(1, col([255, 255, 255], a * 1.1));
      ctx.strokeStyle = lg;
      ctx.lineWidth = Math.max(1, R * s.width * 2.4);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- EXPLOSION SPAWNING ----------
  var EJECTA_KEYS = ["white", "warm", "orange", "orange", "red", "red", "gold", "gold", "blue", "cyan", "violet", "pink", "teal"];

  function spawnExplosion() {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    var cx = W * 0.5, cy = H * 0.5;
    var dens = state.density, inten = state.intensity;

    state.particles = [];
    state.streaks = [];
    state.debris = [];
    state.puffs = [];
    state.shockwaves = [];
    state.flash = 1;
    state.afterglow = 1;
    state.shake = 1.15;

    var axis = rand(0, Math.PI);

    // glowing ejecta clouds
    var puffCount = Math.min(34, Math.floor(16 + 16 * dens));
    var pkeys = ["orange", "red", "gold", "blue", "violet", "teal", "pink"];
    for (var i = 0; i < puffCount; i++) {
      var ang = rand(0, Math.PI * 2);
      var sp = U * rand(0.06, 0.27) * (0.7 + inten * 0.55);
      sp *= 0.82 + 0.26 * Math.cos(2 * (ang - axis));
      var life = rand(5.5, 11);
      state.puffs.push({
        x: cx + Math.cos(ang) * U * rand(0, 0.035),
        y: cy + Math.sin(ang) * U * rand(0, 0.035),
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        r: U * rand(0.035, 0.09) * (0.72 + inten * 0.5),
        grow: U * rand(0.009, 0.03),
        rot: rand(0, Math.PI * 2), spin: rand(-0.25, 0.25),
        life: life, maxLife: life,
        dragK: rand(1.25, 2.1),
        alpha: rand(0.28, 0.58),
        atm: rand(0, 10),
        sprite: puffIndex[pkeys[i % pkeys.length]]
      });
    }

    // bright ejecta particles
    var baseCount = 820 * dens * (0.5 + inten * 0.65);
    var maxCount = U < 620 ? 560 : 920;
    var count = Math.min(maxCount, Math.floor(baseCount));
    for (var p = 0; p < count; p++) {
      var a = rand(0, Math.PI * 2);
      var speed = U * rand(0.05, 0.66) * (0.55 + inten * 0.72);
      speed *= 0.82 + 0.28 * Math.cos(2 * (a - axis));
      var lifeP = rand(1.4, 4.8);
      state.particles.push({
        x: cx + Math.cos(a) * U * rand(0, 0.02),
        y: cy + Math.sin(a) * U * rand(0, 0.02),
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        r: U * rand(0.0022, 0.0078) * (0.72 + inten * 0.52),
        key: pick(EJECTA_KEYS),
        life: lifeP, maxLife: lifeP,
        dragK: rand(0.75, 2.3),
        tw: rand(0.6, 2.2), ph: rand(0, Math.PI * 2),
        trail: Math.random() < 0.5
      });
    }

    // fast linear streaks
    var streakCount = Math.min(130, Math.floor(70 * dens * (0.6 + inten * 0.55)));
    for (var s = 0; s < streakCount; s++) {
      var sa = rand(0, Math.PI * 2);
      var ssp = U * rand(0.5, 1.15) * (0.6 + inten * 0.58);
      var sl = rand(0.9, 2.3);
      state.streaks.push({
        x: cx + Math.cos(sa) * U * rand(0, 0.015),
        y: cy + Math.sin(sa) * U * rand(0, 0.015),
        vx: Math.cos(sa) * ssp, vy: Math.sin(sa) * ssp,
        width: U * rand(0.0012, 0.0034) * (0.8 + inten * 0.5),
        rgb: pick([[255, 245, 225], [255, 214, 160], [170, 215, 255], [255, 180, 120]]),
        trail: rand(0.035, 0.075),
        life: sl, maxLife: sl,
        dragK: rand(1.5, 2.4)
      });
    }

    // solid debris chunks
    var debrisCount = Math.min(90, Math.floor(52 * dens));
    for (var d = 0; d < debrisCount; d++) {
      var da = rand(0, Math.PI * 2);
      var dsp = U * rand(0.05, 0.3) * (0.55 + inten * 0.6);
      var dl = rand(2.6, 6);
      var grey = Math.floor(rand(70, 190));
      state.debris.push({
        x: cx, y: cy,
        vx: Math.cos(da) * dsp, vy: Math.sin(da) * dsp,
        sz: U * rand(0.002, 0.0062),
        rot: rand(0, Math.PI * 2), vr: rand(-2.4, 2.4),
        life: dl, maxLife: dl,
        dragK: rand(0.9, 1.7),
        rgb: [Math.floor(grey + rand(20, 60)), Math.floor(grey * 0.82), Math.floor(grey * 0.66)]
      });
    }

    // expanding shockwave shells
    var swColors = [[205, 232, 255], [255, 222, 170], [255, 150, 86], [255, 118, 190]];
    for (var w = 0; w < 4; w++) {
      state.shockwaves.push({
        r: U * (0.022 + w * 0.012),
        speed: U * (0.58 + inten * 0.4) * (1 - w * 0.11),
        dragK: 0.72 + w * 0.1,
        alpha: 0.95 - w * 0.2,
        width: U * (0.021 - w * 0.004),
        color: swColors[w],
        wobAmp: rand(0.018, 0.052),
        wobFreq: rand(3, 7),
        wobPh: rand(0, Math.PI * 2),
        wobSpd: rand(0.5, 1.3),
        rot: rand(-0.4, 0.4),
        squash: rand(0.82, 1)
      });
    }
  }

  function spawnRemnantClouds() {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    var cx = W * 0.5, cy = H * 0.5;
    var dens = state.density, inten = state.intensity;
    var keys = ["orange", "red", "blue", "violet", "teal", "gold", "pink"];
    var cnt = Math.min(26, Math.floor(12 + 10 * dens));
    for (var i = 0; i < cnt; i++) {
      var ang = rand(0, Math.PI * 2);
      var dist = U * rand(0.07, 0.17);
      var sp = U * rand(0.012, 0.04) * (0.7 + inten * 0.5);
      var life = rand(9, 17);
      state.puffs.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        r: U * rand(0.05, 0.12) * (0.7 + inten * 0.45),
        grow: U * rand(0.003, 0.012),
        rot: rand(0, Math.PI * 2), spin: rand(-0.1, 0.1),
        life: life, maxLife: life,
        dragK: rand(0.4, 0.9),
        alpha: rand(0.22, 0.46),
        atm: rand(0, 10),
        sprite: puffIndex[keys[i % keys.length]]
      });
    }
  }

  // ---------- EXPLOSION UPDATE ----------
  function updateExplosion(dt) {
    var U = Math.min(canvas.width, canvas.height);
    var i;
    for (i = state.puffs.length - 1; i >= 0; i--) {
      var pf = state.puffs[i];
      pf.life -= dt;
      if (pf.life <= 0) { state.puffs.splice(i, 1); continue; }
      var f = Math.exp(-pf.dragK * dt);
      pf.vx *= f; pf.vy *= f;
      pf.x += pf.vx * dt; pf.y += pf.vy * dt;
      pf.r += pf.grow * dt;
      pf.rot += pf.spin * dt;
    }
    for (i = state.particles.length - 1; i >= 0; i--) {
      var p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) { state.particles.splice(i, 1); continue; }
      var fp = Math.exp(-p.dragK * dt);
      p.vx *= fp; p.vy *= fp;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (i = state.streaks.length - 1; i >= 0; i--) {
      var s = state.streaks[i];
      s.life -= dt;
      if (s.life <= 0) { state.streaks.splice(i, 1); continue; }
      var fs = Math.exp(-s.dragK * dt);
      s.vx *= fs; s.vy *= fs;
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    for (i = state.debris.length - 1; i >= 0; i--) {
      var d = state.debris[i];
      d.life -= dt;
      if (d.life <= 0) { state.debris.splice(i, 1); continue; }
      var fd = Math.exp(-d.dragK * dt);
      d.vx *= fd; d.vy *= fd;
      d.x += d.vx * dt; d.y += d.vy * dt;
      d.rot += d.vr * dt;
    }
    for (i = state.shockwaves.length - 1; i >= 0; i--) {
      var sw = state.shockwaves[i];
      sw.r += sw.speed * dt;
      sw.speed *= Math.exp(-sw.dragK * dt);
      sw.alpha *= Math.exp(-1.0 * dt);
      if (sw.alpha < 0.012 || sw.r > U * 1.35) state.shockwaves.splice(i, 1);
    }
    state.flash = Math.max(0, state.flash - dt * 2.4);
    state.afterglow = Math.max(0, state.afterglow - dt * 0.42);
    state.shake = Math.max(0, state.shake - dt * 1.85);
  }

  // ---------- EXPLOSION DRAW ----------
  function drawPuffs(t) {
    if (!state.puffs.length) return;
    ctx.save();
    for (var i = 0; i < state.puffs.length; i++) {
      var p = state.puffs[i];
      var fade = clamp(p.life / p.maxLife, 0, 1);
      var a = p.alpha * Math.min(1, fade * 2.2) * Math.pow(fade, 0.55);
      if (a <= 0.004) continue;
      var spr = puffSprites[p.sprite];
      var flick = clamp(a * (0.82 + 0.18 * Math.sin(t * 0.0013 + p.atm)), 0, 1);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + Math.sin(t * 0.0004 + p.atm) * 0.16);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(flick * 1.05, 0, 1);
      var big = p.r * 1.38;
      ctx.drawImage(spr, -big, -big, big * 2, big * 2);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = clamp(flick * 0.6, 0, 1);
      ctx.drawImage(spr, -p.r, -p.r, p.r * 2, p.r * 2);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawShockwaves(t, cx, cy) {
    if (!state.shockwaves.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < state.shockwaves.length; i++) {
      var sw = state.shockwaves[i];
      if (sw.alpha <= 0.012) continue;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(sw.rot);
      ctx.scale(1, sw.squash);
      var segs = 88;
      for (var pass = 0; pass < 3; pass++) {
        var width = pass === 0 ? sw.width * 3.4 : (pass === 1 ? sw.width : sw.width * 0.38);
        var alpha = sw.alpha * (pass === 0 ? 0.22 : (pass === 1 ? 0.62 : 0.95));
        var scaleR = pass === 2 ? 0.985 : 1;
        ctx.globalCompositeOperation = pass === 0 ? "screen" : "lighter";
        ctx.strokeStyle = col(sw.color, clamp(alpha, 0, 1));
        ctx.lineWidth = Math.max(0.8, width);
        ctx.beginPath();
        for (var s = 0; s <= segs; s++) {
          var ang = (s / segs) * Math.PI * 2;
          var wob = 1
            + sw.wobAmp * Math.sin(ang * sw.wobFreq + t * 0.001 * sw.wobSpd + sw.wobPh)
            + sw.wobAmp * 0.45 * Math.sin(ang * (sw.wobFreq + 3) - t * 0.0007 + i);
          var rr = sw.r * scaleR * wob;
          var x = Math.cos(ang) * rr, y = Math.sin(ang) * rr;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawStreaks() {
    if (!state.streaks.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (var i = 0; i < state.streaks.length; i++) {
      var s = state.streaks[i];
      var a = clamp(s.life / s.maxLife, 0, 1);
      var x2 = s.x - s.vx * s.trail;
      var y2 = s.y - s.vy * s.trail;
      ctx.strokeStyle = col(s.rgb, a * 0.45);
      ctx.lineWidth = s.width * 2.6;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = col([255, 246, 230], a * 0.85);
      ctx.lineWidth = s.width * 0.75;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo((s.x + x2) * 0.5, (s.y + y2) * 0.5); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(t) {
    if (!state.particles.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < state.particles.length; i++) {
      var p = state.particles[i];
      var life = clamp(p.life / p.maxLife, 0, 1);
      var tw = 0.78 + 0.22 * Math.sin(t * 0.009 * p.tw + p.ph);
      var a = Math.pow(life, 0.65) * tw;
      var size = p.r * (0.78 + 0.95 * (1 - life));
      var spr = glowSprites[p.key] || glowSprites.white;
      if (p.trail) {
        ctx.globalAlpha = a * 0.32;
        var ts = size * 0.82;
        ctx.drawImage(spr, p.x - p.vx * 0.038 - ts, p.y - p.vy * 0.038 - ts, ts * 2, ts * 2);
      }
      ctx.globalAlpha = a;
      ctx.drawImage(spr, p.x - size, p.y - size, size * 2, size * 2);
    }
    ctx.restore();
  }

  function drawDebris() {
    if (!state.debris.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    for (var i = 0; i < state.debris.length; i++) {
      var d = state.debris[i];
      var a = clamp(d.life / d.maxLife, 0, 1) * 0.9;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.fillStyle = col(d.rgb, a);
      ctx.fillRect(-d.sz, -d.sz * 0.62, d.sz * 2, d.sz * 1.24);
      ctx.fillStyle = col([255, 210, 170], a * 0.35);
      ctx.fillRect(-d.sz, -d.sz * 0.62, d.sz * 1.2, d.sz * 0.4);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- REMNANT NEBULA ----------
  var nebFilaments = [];
  var nebClouds = [];
  function buildNebulaSeeds() {
    nebFilaments = [];
    for (var i = 0; i < 60; i++) {
      nebFilaments.push({
        ang: rand(0, Math.PI * 2),
        r0: rand(0.36, 0.74),
        r1: rand(0.84, 1.12),
        bend: rand(-0.16, 0.16),
        ph: rand(0, Math.PI * 2),
        ci: Math.floor(rand(0, 7)),
        a: rand(0.45, 1),
        w: rand(0.0008, 0.0023)
      });
    }
    nebClouds = [];
    var cloudKeys = ["orange", "blue", "violet", "teal", "pink", "gold", "red"];
    for (var c = 0; c < 9; c++) {
      nebClouds.push({
        ang: (c / 9) * Math.PI * 2 + rand(-0.35, 0.35),
        dist: rand(0.36, 0.66),
        size: rand(0.52, 0.95),
        key: cloudKeys[c % cloudKeys.length],
        alpha: rand(0.12, 0.26),
        spinSign: c % 2 ? 1 : -1,
        ph: rand(0, Math.PI * 2)
      });
    }
  }

  var REMNANT_COLORS = [[255, 120, 70], [120, 205, 255], [255, 200, 110], [176, 126, 255], [255, 150, 190], [95, 230, 205], [255, 165, 90]];

  function drawRemnantNebula(cx, cy, t, p, final) {
    var U = Math.min(canvas.width, canvas.height);
    var e = final ? 1 : easeOutCubic(clamp(p, 0, 1));
    var Rn = U * (0.17 + 0.26 * e);
    var emerge = final ? 1 : smoothstep(0, 0.22, p);
    if (emerge <= 0.005) return;

    ctx.save();

    ctx.globalCompositeOperation = "soft-light";
    var wash = ctx.createRadialGradient(cx, cy, Rn * 0.05, cx, cy, Rn * 1.15);
    wash.addColorStop(0, rgba(255, 190, 130, 0.5 * emerge));
    wash.addColorStop(0.4, rgba(170, 120, 230, 0.38 * emerge));
    wash.addColorStop(0.75, rgba(80, 150, 230, 0.26 * emerge));
    wash.addColorStop(1, rgba(0, 0, 0, 0));
    ctx.fillStyle = wash;
    ctx.beginPath(); ctx.arc(cx, cy, Rn * 1.15, 0, Math.PI * 2); ctx.fill();

    ctx.globalCompositeOperation = "lighter";
    // soft interior glow
    var g = ctx.createRadialGradient(cx, cy, Rn * 0.08, cx, cy, Rn * 1.05);
    g.addColorStop(0, rgba(255, 190, 130, 0.12 * emerge));
    g.addColorStop(0.35, rgba(160, 120, 220, 0.08 * emerge));
    g.addColorStop(0.7, rgba(80, 150, 220, 0.05 * emerge));
    g.addColorStop(1, rgba(0, 0, 0, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, Rn * 1.05, 0, Math.PI * 2); ctx.fill();

    // soft volumetric gas clouds
    for (var c = 0; c < nebClouds.length; c++) {
      var nc = nebClouds[c];
      var ca = nc.ang + Math.sin(t * 0.00018 * nc.spinSign + nc.ph) * 0.12;
      var cd = Rn * nc.dist * (1 + 0.035 * Math.sin(t * 0.00025 + nc.ph));
      var sz = U * nc.size * (0.72 + 0.28 * e);
      var cSpr = puffSprites[puffIndex[nc.key]];
      if (!cSpr) continue;
      var cloudFlick = 0.78 + 0.22 * Math.sin(t * 0.0006 + nc.ph);
      ctx.save();
      ctx.translate(cx + Math.cos(ca) * cd, cy + Math.sin(ca) * cd * 0.92);
      ctx.rotate(ca + t * 0.00003 * nc.spinSign + nc.ph);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(nc.alpha * emerge * cloudFlick * 1.25, 0, 1);
      ctx.drawImage(cSpr, -sz * 0.5, -sz * 0.5, sz, sz);
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = clamp(nc.alpha * emerge * cloudFlick * 1.15, 0, 1);
      var sz2 = sz * 0.66;
      ctx.rotate(-0.6);
      ctx.drawImage(cSpr, -sz2 * 0.5, -sz2 * 0.5, sz2, sz2);
      ctx.restore();
    }

    // filamentary shell rings
    var rings = 7;
    var segs = 96;
    for (var i = 0; i < rings; i++) {
      var rrBase = Rn * (0.42 + i * 0.092) * (1 + 0.012 * Math.sin(t * 0.0004 + i * 1.3));
      var colr = REMNANT_COLORS[i % REMNANT_COLORS.length];
      var alphaMul = (0.95 - i * 0.075) * emerge;
      for (var pass = 0; pass < 3; pass++) {
        var w = pass === 0 ? U * 0.012 : (pass === 1 ? U * 0.0034 : U * 0.0011);
        var a = alphaMul * (pass === 0 ? 0.12 : (pass === 1 ? 0.32 : 0.58));
        ctx.globalCompositeOperation = pass === 0 ? "screen" : "lighter";
        ctx.strokeStyle = col(colr, clamp(a, 0, 1));
        ctx.lineWidth = Math.max(0.8, w);
        ctx.beginPath();
        for (var s = 0; s <= segs; s++) {
          var ang = (s / segs) * Math.PI * 2;
          var wob = 1
            + 0.055 * Math.sin(ang * (3 + i % 3) + t * 0.00035 * (i % 2 ? 1 : -1) + i * 1.7)
            + 0.03 * Math.sin(ang * (7 + i) - t * 0.00055 + i * 0.9);
          var rr = rrBase * wob;
          var x = cx + Math.cos(ang) * rr;
          var y = cy + Math.sin(ang) * rr * 0.92;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    // radial gaseous filaments
    ctx.globalCompositeOperation = "screen";
    for (var f = 0; f < nebFilaments.length; f++) {
      var nf = nebFilaments[f];
      var a0 = nf.ang + Math.sin(t * 0.00028 + nf.ph) * 0.035;
      var r0 = Rn * nf.r0, r1 = Rn * nf.r1;
      var x0 = cx + Math.cos(a0) * r0, y0 = cy + Math.sin(a0) * r0 * 0.92;
      var a1 = a0 + nf.bend * (0.6 + 0.4 * Math.sin(t * 0.0004 + nf.ph));
      var x1 = cx + Math.cos(a1) * r1, y1 = cy + Math.sin(a1) * r1 * 0.92;
      var mx = (x0 + x1) * 0.5 + Math.cos(a0 + Math.PI / 2) * Rn * nf.bend * 0.2;
      var my = (y0 + y1) * 0.5 + Math.sin(a0 + Math.PI / 2) * Rn * nf.bend * 0.2;
      var c = REMNANT_COLORS[nf.ci % REMNANT_COLORS.length];
      ctx.strokeStyle = col(c, 0.22 * nf.a * emerge);
      ctx.lineWidth = Math.max(0.7, U * nf.w);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- PHOTO EXPLOSION / REMNANT (Hubble & Herschel imagery) ----------
  function drawPhotoExplosion(cx, cy, t, p, alphaMul) {
    var U = Math.min(canvas.width, canvas.height);
    var am = (alphaMul == null) ? 1 : alphaMul;
    if (am <= 0.004) return;
    ctx.save();

    var fire = imgReady("fire");
    if (fire) {
      var fa = smoothstep(0, 0.05, p) * (1 - smoothstep(0.28, 0.72, p));
      if (fa > 0.004) {
        var fs = U * lerp(0.46, 1.18, easeOutCubic(clamp(p / 0.8, 0, 1)));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.00003 + p * 0.35);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = clamp(fa * 0.95 * am, 0, 1);
        ctx.drawImage(fire, -fs * 0.5, -fs * 0.5, fs, fs);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = clamp(fa * 0.55 * am, 0, 1);
        var fcore = fs * 0.72;
        ctx.rotate(0.25);
        ctx.drawImage(fire, -fcore * 0.5, -fcore * 0.5, fcore, fcore);
        ctx.restore();
      }
      var fa2 = smoothstep(0.02, 0.12, p) * (1 - smoothstep(0.34, 0.82, p));
      if (fa2 > 0.004) {
        var fs2 = U * lerp(0.36, 1.04, easeOutCubic(clamp(p / 0.85, 0, 1)));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-t * 0.000045 + p * 0.9);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = clamp(fa2 * 0.45 * am, 0, 1);
        ctx.drawImage(fire, -fs2 * 0.5, -fs2 * 0.5, fs2, fs2);
        ctx.restore();
      }
    }

    var snr = imgReady("snrViolet");
    if (snr) {
      var grow = easeOutCubic(clamp(p, 0, 1));
      var size = U * lerp(0.24, 0.92, grow);
      var a = smoothstep(0.03, 0.42, p) * 0.95;
      if (a > 0.004) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.000042);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = clamp(a * 0.55 * am, 0, 1);
        var hsize = size * (1.12 + 0.02 * Math.sin(t * 0.0009));
        ctx.drawImage(snr, -hsize * 0.5, -hsize * 0.5, hsize, hsize);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = clamp(a * am, 0, 1);
        ctx.drawImage(snr, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawPhotoShock(cx, cy, t, p) {
    var U = Math.min(canvas.width, canvas.height);
    var fade = smoothstep(0.01, 0.1, p) * (1 - smoothstep(0.55, 1, p));
    if (fade <= 0.012) return;
    var R = U * (0.2 + 0.7 * easeOutCubic(clamp(p, 0, 1)));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(cx, cy);
    for (var pass = 0; pass < 3; pass++) {
      var width = pass === 0 ? U * 0.03 : (pass === 1 ? U * 0.007 : U * 0.002);
      var alpha = fade * (pass === 0 ? 0.07 : (pass === 1 ? 0.24 : 0.45));
      ctx.strokeStyle = pass === 2 ? rgba(235, 245, 255, alpha) : rgba(170, 205, 255, alpha);
      ctx.lineWidth = Math.max(0.8, width);
      ctx.beginPath();
      var segs = 96;
      for (var s = 0; s <= segs; s++) {
        var ang = (s / segs) * Math.PI * 2;
        var wob = 1
          + 0.010 * Math.sin(ang * 4 + t * 0.0007)
          + 0.006 * Math.sin(ang * 9 - t * 0.0009 + 1.7)
          + 0.003 * Math.sin(ang * 15 + t * 0.0005 + 0.4);
        var rr = R * (pass === 2 ? 0.994 : 1) * wob;
        var x = Math.cos(ang) * rr, y = Math.sin(ang) * rr;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPhotoRemnant(cx, cy, t, p) {
    var U = Math.min(canvas.width, canvas.height);
    var e = easeOutCubic(clamp(p, 0, 1));
    var size = U * lerp(0.92, 1.28, e);
    var mix = smoothstep(0.04, 0.78, p);
    var rot = t * 0.000042;
    var aBase = 0.95;
    ctx.save();
    if (mix < 0.996) {
      var iv = imgReady("snrViolet");
      if (iv) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = clamp(aBase * (1 - mix) * 0.6, 0, 1);
        var hs = size * (1.1 + 0.02 * Math.sin(t * 0.0007));
        ctx.drawImage(iv, -hs * 0.5, -hs * 0.5, hs, hs);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = clamp(aBase * (1 - mix), 0, 1);
        ctx.drawImage(iv, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      }
    }
    if (mix > 0.004) {
      var ic = imgReady("snrCrab");
      if (ic) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot + 0.3);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = clamp(aBase * mix * 0.6, 0, 1);
        var hc = size * (1.1 + 0.02 * Math.sin(t * 0.0007 + 1.4));
        ctx.drawImage(ic, -hc * 0.5, -hc * 0.5, hc, hc);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = clamp(aBase * mix, 0, 1);
        ctx.drawImage(ic, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawPhotoFinalNebula(cx, cy, t, p5) {
    var U = Math.min(canvas.width, canvas.height);
    var key = imgReady("snrCrab") ? "snrCrab" : (imgReady("snrViolet") ? "snrViolet" : null);
    if (!key) return;
    var im = imgReady(key);
    var size = U * (lerp(1.28, 1.38, smoothstep(0, 0.6, p5)) + 0.012 * Math.sin(t * 0.00038));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.000042 + (key === "snrCrab" ? 0.3 : 0));
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.55;
    var hsize = size * (1.12 + 0.02 * Math.sin(t * 0.0006));
    ctx.save();
    ctx.rotate(-t * 0.000085 - 0.25);
    ctx.drawImage(im, -hsize * 0.5, -hsize * 0.5, hsize, hsize);
    ctx.restore();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.92;
    ctx.drawImage(im, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
  }

  function drawPhotoPulsarStar(cx, cy, t, fade) {
    var im = imgReady("pulsar");
    if (!im || fade <= 0.004) return;
    var U = Math.min(canvas.width, canvas.height);
    var pulse = 0.92 + 0.08 * Math.sin(t * 0.0032);
    var rp = U * 0.024 * (0.72 + 0.28 * fade) * pulse;
    var size = rp / PULSAR_DISC_FRAC;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var hr = U * 0.16;
    var hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, hr);
    hg.addColorStop(0, rgba(210, 235, 255, 0.5 * fade));
    hg.addColorStop(0.3, rgba(120, 180, 255, 0.16 * fade));
    hg.addColorStop(1, rgba(60, 100, 220, 0));
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(cx, cy, hr, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.00042);
    ctx.globalAlpha = clamp(fade, 0, 1);
    ctx.drawImage(im, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();

    var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rp * 2.4);
    gr.addColorStop(0, rgba(255, 255, 255, 0.92 * fade));
    gr.addColorStop(0.25, rgba(200, 232, 255, 0.5 * fade));
    gr.addColorStop(1, rgba(110, 170, 255, 0));
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(cx, cy, rp * 2.4, 0, Math.PI * 2); ctx.fill();

    var spikeLen = rp * (3.2 + 0.5 * Math.sin(t * 0.004));
    for (var s = 0; s < 2; s++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(s * Math.PI / 2 + 0.32);
      var lg = ctx.createLinearGradient(-spikeLen, 0, spikeLen, 0);
      lg.addColorStop(0, "rgba(150,200,255,0)");
      lg.addColorStop(0.42, "rgba(190,225,255," + (0.35 * fade) + ")");
      lg.addColorStop(0.5, "rgba(255,255,255," + (0.9 * fade) + ")");
      lg.addColorStop(0.58, "rgba(190,225,255," + (0.35 * fade) + ")");
      lg.addColorStop(1, "rgba(150,200,255,0)");
      ctx.fillStyle = lg;
      var sw = Math.max(1.2, rp * 0.11);
      ctx.fillRect(-spikeLen, -sw * 0.5, spikeLen * 2, sw);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBHScene(t, alpha) {
    var im = imgReady("bhScene");
    if (!im || alpha <= 0.004) return false;
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = clamp(alpha, 0, 1);
    var zoom = 1.07 + 0.035 * Math.sin(t * 0.000026 + 0.5);
    var sc = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom;
    var dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
    var dx = (W - dw) * 0.5 + Math.sin(t * 0.000019) * W * 0.009;
    var dy = (H - dh) * 0.5 + Math.cos(t * 0.000015) * H * 0.007;
    ctx.drawImage(im, dx, dy, dw, dh);
    ctx.restore();

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = clamp(alpha * 0.45, 0, 1);
    var og = ctx.createRadialGradient(W * 0.49, H * 0.475, U * 0.03, W * 0.5, H * 0.5, U * 0.62);
    og.addColorStop(0, "rgba(255, 205, 140, 0.5)");
    og.addColorStop(0.45, "rgba(255, 140, 70, 0.22)");
    og.addColorStop(0.8, "rgba(80, 90, 190, 0.2)");
    og.addColorStop(1, "rgba(10, 20, 60, 0)");
    ctx.fillStyle = og;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    var pulse = 0.8 + 0.2 * Math.sin(t * 0.0011) + 0.06 * Math.sin(t * 0.0037 + 1.2);
    var gx = W * 0.5, gy = H * 0.5;
    var pr = U * 0.34;
    var g = ctx.createRadialGradient(gx, gy, 0, gx, gy, pr);
    g.addColorStop(0, rgba(255, 235, 190, 0.34 * alpha * pulse));
    g.addColorStop(0.16, rgba(255, 170, 85, 0.18 * alpha * pulse));
    g.addColorStop(0.45, rgba(255, 120, 60, 0.06 * alpha));
    g.addColorStop(1, rgba(0, 0, 0, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(gx, gy, pr, 0, Math.PI * 2); ctx.fill();

    var spike = U * 0.12 * (0.85 + 0.15 * pulse);
    for (var s = 0; s < 2; s++) {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(s * Math.PI / 2 + 0.1);
      var lg = ctx.createLinearGradient(-spike, 0, spike, 0);
      lg.addColorStop(0, "rgba(255,180,90,0)");
      lg.addColorStop(0.45, "rgba(255,225,170," + (0.22 * alpha * pulse) + ")");
      lg.addColorStop(0.5, "rgba(255,250,235," + (0.65 * alpha * pulse) + ")");
      lg.addColorStop(0.55, "rgba(255,225,170," + (0.22 * alpha * pulse) + ")");
      lg.addColorStop(1, "rgba(255,180,90,0)");
      ctx.fillStyle = lg;
      var sw = Math.max(1.2, U * 0.0022);
      ctx.fillRect(-spike, -sw * 0.5, spike * 2, sw);
      ctx.restore();
    }

    var jx0 = dx + dw * 0.49, jy0 = dy + dh * 0.475;
    var jx1 = dx + dw * 0.30, jy1 = dy - dh * 0.04;
    for (var k = 0; k < 5; k++) {
      var ph = (t * 0.00042 + k * 0.2) % 1;
      var px = lerp(jx0, jx1, ph), py = lerp(jy0, jy1, ph);
      var pa = Math.sin(ph * Math.PI) * 0.75 * alpha;
      var ps = U * (0.006 + 0.012 * ph);
      ctx.globalAlpha = clamp(pa * 0.55, 0, 1);
      ctx.drawImage(glowSprites.cyan, px - ps, py - ps, ps * 2, ps * 2);
      ctx.globalAlpha = clamp(pa, 0, 1);
      ctx.drawImage(glowSprites.white, px - ps * 0.45, py - ps * 0.45, ps * 0.9, ps * 0.9);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    return true;
  }

  // ---------- COMPACT REMNANTS ----------
  function drawNeutronStar(cx, cy, t, em) {
    if (em <= 0.01) return;
    var U = Math.min(canvas.width, canvas.height);
    var rcore = U * 0.0115 * (0.6 + 0.4 * em);
    var pulse = 0.75 + 0.25 * Math.sin(t * 0.006);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    var hr = U * 0.12;
    var halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, hr);
    halo.addColorStop(0, rgba(220, 240, 255, 0.72 * em));
    halo.addColorStop(0.22, rgba(145, 200, 255, 0.32 * em));
    halo.addColorStop(0.55, rgba(90, 140, 255, 0.09 * em));
    halo.addColorStop(1, rgba(60, 90, 220, 0));
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, hr, 0, Math.PI * 2); ctx.fill();

    // rotating lighthouse beams
    var beamAng = t * 0.00075;
    var L = U * 0.62;
    ctx.save();
    ctx.translate(cx, cy);
    for (var side = 0; side < 2; side++) {
      ctx.save();
      ctx.rotate(beamAng + side * Math.PI);
      var w0 = Math.max(2, rcore * 0.55);
      var w1 = L * 0.115;
      var lg = ctx.createLinearGradient(0, 0, L, 0);
      lg.addColorStop(0, rgba(230, 245, 255, 0.62 * em));
      lg.addColorStop(0.22, rgba(150, 210, 255, 0.25 * em));
      lg.addColorStop(0.62, rgba(90, 160, 255, 0.075 * em));
      lg.addColorStop(1, rgba(70, 120, 255, 0));
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, -w0); ctx.lineTo(L, -w1); ctx.lineTo(L, w1); ctx.lineTo(0, w0);
      ctx.closePath(); ctx.fill();
      var lg2 = ctx.createLinearGradient(0, 0, L * 0.82, 0);
      lg2.addColorStop(0, rgba(255, 255, 255, 0.85 * em));
      lg2.addColorStop(0.35, rgba(185, 228, 255, 0.4 * em));
      lg2.addColorStop(1, rgba(140, 200, 255, 0));
      ctx.strokeStyle = lg2;
      ctx.lineWidth = Math.max(1.2, rcore * 0.34);
      ctx.beginPath(); ctx.moveTo(rcore * 0.5, 0); ctx.lineTo(L * 0.82, 0); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // magnetic equatorial ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32);
    ctx.strokeStyle = rgba(160, 215, 255, 0.55 * em);
    ctx.lineWidth = Math.max(1.2, U * 0.0016);
    ctx.beginPath(); ctx.ellipse(0, 0, U * 0.043, U * 0.013, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = rgba(255, 255, 255, 0.28 * em);
    ctx.lineWidth = Math.max(0.7, U * 0.0008);
    ctx.beginPath(); ctx.ellipse(0, 0, U * 0.031, U * 0.009, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // expanding pulse rings
    for (var i = 0; i < 3; i++) {
      var phase = ((t * 0.00028 + i / 3) % 1);
      var rr = U * 0.02 + phase * U * 0.17;
      ctx.strokeStyle = rgba(170, 220, 255, (1 - phase) * 0.3 * em);
      ctx.lineWidth = Math.max(1, U * 0.0015 * (1 - phase * 0.6));
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
    }

    // stellar core
    var core = ctx.createRadialGradient(cx - rcore * 0.3, cy - rcore * 0.3, 0, cx, cy, rcore * 1.3);
    core.addColorStop(0, rgba(255, 255, 255, 0.98 * em));
    core.addColorStop(0.42, rgba(206, 236, 255, 0.95 * em));
    core.addColorStop(1, rgba(110, 175, 255, 0.3 * em));
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, rcore * (1 + 0.07 * pulse), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBlackHole(cx, cy, t, em) {
    if (em <= 0.01) return;
    var U = Math.min(canvas.width, canvas.height);
    var Rh = U * 0.044 * (0.55 + 0.45 * em);
    var Rd = U * 0.2;
    var tilt = -0.16;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    var haze = ctx.createRadialGradient(cx, cy, Rh * 0.9, cx, cy, U * 0.3);
    haze.addColorStop(0, rgba(255, 180, 110, 0.34 * em));
    haze.addColorStop(0.45, rgba(200, 110, 60, 0.14 * em));
    haze.addColorStop(1, rgba(80, 50, 120, 0));
    ctx.fillStyle = haze; ctx.beginPath(); ctx.arc(cx, cy, U * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var halo = ctx.createRadialGradient(cx, cy, Rh * 0.8, cx, cy, U * 0.23);
    halo.addColorStop(0, rgba(255, 190, 120, 0.3 * em));
    halo.addColorStop(0.35, rgba(255, 130, 70, 0.1 * em));
    halo.addColorStop(0.7, rgba(120, 90, 255, 0.055 * em));
    halo.addColorStop(1, rgba(0, 0, 0, 0));
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, U * 0.23, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(cx, cy);
    ctx.rotate(tilt + Math.PI / 2);
    for (var js = 0; js < 2; js++) {
      var dir = js ? -1 : 1;
      var jl = U * (0.3 + 0.14 * em) * (0.9 + 0.1 * Math.sin(t * 0.0013 + js));
      var flick = 0.75 + 0.25 * Math.sin(t * 0.0021 + js * 2.1);
      var jg = ctx.createLinearGradient(0, 0, jl * dir, 0);
      jg.addColorStop(0, rgba(255, 246, 230, 0.55 * em * flick));
      jg.addColorStop(0.18, rgba(190, 225, 255, 0.34 * em * flick));
      jg.addColorStop(0.55, rgba(140, 175, 255, 0.12 * em));
      jg.addColorStop(1, rgba(120, 120, 255, 0));
      ctx.fillStyle = jg;
      var bw = Rh * 0.42, jtw = Rh * 0.16;
      ctx.beginPath();
      ctx.moveTo(0, -bw); ctx.lineTo(jl * dir, -jtw); ctx.lineTo(jl * dir, jtw); ctx.lineTo(0, bw);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgba(245, 250, 255, 0.5 * em * flick);
      ctx.lineWidth = Math.max(1, Rh * 0.08);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(jl * 0.82 * dir, 0); ctx.stroke();
    }
    ctx.restore();

    // accretion disk
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(1, 0.3);
    ctx.globalCompositeOperation = "screen";
    var sx = ctx.createRadialGradient(0, 0, Rh * 0.9, 0, 0, Rd * 1.2);
    sx.addColorStop(0, rgba(255, 200, 130, 0.55 * em));
    sx.addColorStop(0.5, rgba(255, 120, 60, 0.24 * em));
    sx.addColorStop(1, rgba(120, 40, 20, 0));
    ctx.fillStyle = sx;
    ctx.beginPath(); ctx.arc(0, 0, Rd * 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "lighter";
    var rg = ctx.createRadialGradient(0, 0, Rh * 0.85, 0, 0, Rd);
    rg.addColorStop(0, rgba(255, 242, 214, 0.85 * em));
    rg.addColorStop(0.2, rgba(255, 206, 132, 0.75 * em));
    rg.addColorStop(0.5, rgba(255, 130, 55, 0.46 * em));
    rg.addColorStop(0.8, rgba(170, 60, 28, 0.16 * em));
    rg.addColorStop(1, rgba(90, 25, 10, 0));
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, 0, Rd, 0, Math.PI * 2); ctx.fill();
    for (var k = 0; k < 6; k++) {
      var a0 = t * 0.00048 * (k % 2 ? 1 : -1) + k * 1.12;
      var rr = Rd * (0.46 + 0.085 * k);
      ctx.strokeStyle = rgba(255, 238, 205, 0.34 * em);
      ctx.lineWidth = Math.max(1.4, U * 0.0038);
      ctx.beginPath(); ctx.arc(0, 0, rr, a0, a0 + 0.55 + k * 0.05); ctx.stroke();
    }
    ctx.restore();

    // gravitational lensing arcs
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var m = 0; m < 3; m++) {
      var a = (0.46 - m * 0.12) * em;
      if (a <= 0.01) continue;
      ctx.strokeStyle = rgba(255, 222, 174, a);
      ctx.lineWidth = Math.max(1.2, U * (0.0042 - m * 0.0009));
      var rx = Rh * (1.3 + m * 0.24);
      var ry = Rh * (2.0 + m * 0.42);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.07, Math.PI * 1.93); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.07, Math.PI * 0.93); ctx.stroke();
    }
    ctx.restore();

    // event horizon
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    var bg = ctx.createRadialGradient(cx, cy, Rh * 0.65, cx, cy, Rh);
    bg.addColorStop(0, "#000000");
    bg.addColorStop(0.86, "#000000");
    bg.addColorStop(1, "rgba(14, 8, 4, 1)");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(cx, cy, Rh, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // photon ring + front disk arc
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(255, 170, 90, 0.42 * em);
    ctx.lineWidth = Math.max(3, U * 0.008);
    ctx.beginPath(); ctx.arc(cx, cy, Rh * 1.18, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = rgba(255, 246, 226, 0.92 * em);
    ctx.lineWidth = Math.max(1.4, U * 0.0022);
    ctx.beginPath(); ctx.arc(cx, cy, Rh * 1.12, 0, Math.PI * 2); ctx.stroke();

    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(1, 0.3);
    ctx.strokeStyle = rgba(255, 232, 196, 0.55 * em);
    ctx.lineWidth = Math.max(2, U * 0.0042);
    ctx.beginPath(); ctx.arc(0, 0, Rh * 1.55, 0.16, Math.PI - 0.16); ctx.stroke();
    ctx.strokeStyle = rgba(255, 150, 80, 0.25 * em);
    ctx.lineWidth = Math.max(5, U * 0.011);
    ctx.beginPath(); ctx.arc(0, 0, Rh * 1.8, 0.22, Math.PI - 0.22); ctx.stroke();
    ctx.restore();
  }

  // ---------- SCREEN SPACE EFFECTS ----------
  function drawScreenEffects() {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    var cx = W * 0.5, cy = H * 0.5;

    if (state.afterglow > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var r = U * (0.25 + 0.45 * (1 - state.afterglow));
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, rgba(255, 235, 210, 0.38 * state.afterglow));
      g.addColorStop(0.35, rgba(255, 170, 90, 0.16 * state.afterglow));
      g.addColorStop(1, rgba(255, 110, 50, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (state.flash > 0.005) {
      var f = Math.pow(state.flash, 1.6);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(1, f * 1.25);
      ctx.fillStyle = "#fff8ee";
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;

      var rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, U * (0.35 + 0.5 * (1 - f)));
      rg.addColorStop(0, rgba(255, 255, 250, 0.95 * f));
      rg.addColorStop(0.22, rgba(255, 224, 170, 0.55 * f));
      rg.addColorStop(0.55, rgba(255, 150, 70, 0.2 * f));
      rg.addColorStop(1, rgba(255, 100, 40, 0));
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

      var len = W * (0.3 + 0.7 * (1 - f));
      var hg = ctx.createLinearGradient(cx - len, cy, cx + len, cy);
      hg.addColorStop(0, "rgba(140,190,255,0)");
      hg.addColorStop(0.35, "rgba(200,225,255," + (0.35 * f) + ")");
      hg.addColorStop(0.5, "rgba(255,255,255," + (0.9 * f) + ")");
      hg.addColorStop(0.65, "rgba(200,225,255," + (0.35 * f) + ")");
      hg.addColorStop(1, "rgba(140,190,255,0)");
      ctx.fillStyle = hg;
      var hh = Math.max(2, U * 0.006 * (0.5 + f));
      ctx.fillRect(cx - len, cy - hh * 2, len * 2, hh * 4);
      ctx.fillRect(cx - len, cy - hh * 0.45, len * 2, hh * 0.9);

      var vlen = len * 0.75;
      var vg = ctx.createLinearGradient(cx, cy - vlen, cx, cy + vlen);
      vg.addColorStop(0, "rgba(190,220,255,0)");
      vg.addColorStop(0.5, "rgba(255,255,255," + (0.7 * f) + ")");
      vg.addColorStop(1, "rgba(190,220,255,0)");
      ctx.fillStyle = vg;
      var vw = Math.max(2, U * 0.0035 * (0.5 + f));
      ctx.fillRect(cx - vw / 2, cy - vlen, vw, vlen * 2);
      ctx.restore();
    }

    if (state.stage >= 3) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      var cg = ctx.createRadialGradient(cx, cy, U * 0.05, cx, cy, U * 0.9);
      cg.addColorStop(0, "rgba(255, 196, 130, 0.55)");
      cg.addColorStop(0.45, "rgba(168, 120, 255, 0.36)");
      cg.addColorStop(1, "rgba(40, 70, 160, 0.12)");
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "screen";
      var eg = ctx.createRadialGradient(cx, cy, U * 0.45, cx, cy, Math.max(W, H) * 0.78);
      eg.addColorStop(0, "rgba(0,0,0,0)");
      eg.addColorStop(1, "rgba(96, 140, 255, 0.14)");
      ctx.fillStyle = eg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    if (state.vignetteGrad) {
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = state.vignetteGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  // ---------- SIMULATION TIMING / INFO ----------
  function stageDuration(stage) {
    var m = getMass();
    var lifeFactor = clamp(m.life / 10, 0.5, 1.8);
    switch (stage) {
      case 0: return 6.0 * lifeFactor;
      case 1: return 6.0 * lifeFactor;
      case 2: return 2.3;
      case 3: return 4.8;
      case 4: return 8.0;
      case 5: return 99999;
      default: return 5;
    }
  }

  function simTimeMyr() {
    var m = getMass(), life = m.life;
    var d0 = stageDuration(0), d1 = stageDuration(1), d2 = stageDuration(2);
    if (state.stage === 0) return (clamp(state.phaseT / d0, 0, 1)) * life * 0.9;
    if (state.stage === 1) return life * 0.9 + (clamp(state.phaseT / d1, 0, 1)) * life * 0.09;
    if (state.stage === 2) return life * 0.99 + (clamp(state.phaseT / d2, 0, 1)) * life * 0.01;
    return life;
  }

  function formatSimTime() {
    var m = getMass();
    if (state.stage <= 2) return "t + " + simTimeMyr().toFixed(2) + " Myr";
    return "t + " + m.life.toFixed(1) + " Myr  (+" + state.sinceExplosion.toFixed(1) + " s)";
  }

  function currentTemp() {
    var m = getMass();
    if (state.stage === 0) return m.temp;
    if (state.stage === 1) {
      var p1 = clamp(state.phaseT / stageDuration(1), 0, 1);
      return Math.round(lerp(m.temp * 0.9, 3300, easeOutCubic(p1)));
    }
    if (state.stage === 2) {
      var p2 = clamp(state.phaseT / stageDuration(2), 0, 1);
      return Math.round(lerp(3300, 90000, easeInCubic(p2)));
    }
    if (state.stage === 3) return 1000000000;
    if (state.stage === 4) {
      var p4 = clamp(state.phaseT / stageDuration(4), 0, 1);
      return Math.round(lerp(260000, 9000, easeOutCubic(p4)));
    }
    if (state.stage === 5) {
      return m.remnantType === "ns" ? 1000000 : "n/a (no surface)";
    }
    return m.temp;
  }

  function currentRadius() {
    var m = getMass();
    if (state.stage === 0) return m.radius;
    if (state.stage === 1) {
      var p1 = clamp(state.phaseT / stageDuration(1), 0, 1);
      return Math.round(lerp(m.radius, m.radius * 62, easeOutCubic(p1))) + " R☉";
    }
    if (state.stage === 2) {
      var p2 = clamp(state.phaseT / stageDuration(2), 0, 1);
      if (p2 > 0.82) return "core collapsing (~10 km)";
      return Math.round(lerp(m.radius * 62, m.radius * 6, easeInCubic(p2))) + " R☉";
    }
    if (state.stage === 3) return "expanding ejecta";
    if (state.stage === 4) return "expanding remnant";
    if (state.stage === 5) return m.remnantType === "ns" ? "~10 km" : "~" + Math.round(state.mass * 3) + " km (horizon)";
    return m.radius;
  }

  function currentCoreTemp() {
    var m = getMass();
    if (state.stage === 0) return "~" + m.core.toFixed(1) + " × 10⁷ K";
    if (state.stage === 1) return "~" + (m.core * 2.4).toFixed(1) + " × 10⁸ K";
    if (state.stage === 2) {
      var p2 = clamp(state.phaseT / stageDuration(2), 0, 1);
      return "~" + (m.core * 20 * (1 + p2 * 5)).toFixed(0) + " × 10⁹ K";
    }
    if (state.stage === 3) return "~100 × 10⁹ K (peak)";
    if (state.stage === 4) return "cooling compact core";
    if (state.stage === 5) return m.remnantType === "ns" ? "~10⁶ K (surface)" : "n/a (black hole)";
    return "~" + m.core.toFixed(1) + " × 10⁷ K";
  }

  function overallProgress() {
    var weights = [18, 22, 10, 15, 20, 15];
    var done = 0;
    for (var i = 0; i < state.stage; i++) done += weights[i];
    if (state.stage === 5) return 100;
    var dur = stageDuration(state.stage);
    var frac = dur > 0 ? clamp(state.phaseT / dur, 0, 1) : 1;
    done += weights[state.stage] * frac;
    return clamp(Math.round(done), 0, 100);
  }

  function updateUI() {
    var m = getMass();
    var st = STAGES[state.stage];
    if (massVal) massVal.textContent = state.mass + " M☉";
    if (speedVal) speedVal.textContent = state.speed + "x";
    if (densityVal) densityVal.textContent = Math.round(state.density * 100) + "%";
    if (intensityVal) intensityVal.textContent = Math.round(state.intensity * 100) + "%";

    if (stageBadge) stageBadge.textContent = "Stage " + (state.stage + 1) + " of 6";
    if (stageTitle) stageTitle.textContent = st.name;
    if (stageDesc) {
      var desc = st.desc;
      if (state.stage === 5) {
        desc += m.remnantType === "ns"
          ? " This star's core became a neutron star: an incredibly dense stellar corpse about the size of a city."
          : " This star's core collapsed into a black hole: a region where gravity is so strong that not even light can escape.";
      }
      stageDesc.textContent = desc;
    }
    if (overlayStage) overlayStage.textContent = st.short;
    if (overlayTime) overlayTime.textContent = formatSimTime();

    var prog = overallProgress();
    if (progressFill) progressFill.style.width = prog + "%";
    if (progressLabel) progressLabel.textContent = "Progress: " + prog + "%";
    if (progressHint) progressHint.textContent = st.hint;

    if (statMass) statMass.textContent = state.mass + " M☉";
    if (statStage) statStage.textContent = st.short.charAt(0).toUpperCase() + st.short.slice(1);
    var temp = currentTemp();
    if (statTemp) statTemp.textContent = (typeof temp === "number") ? fmtNum(Math.round(temp)) + " K" : temp;
    var rad = currentRadius();
    if (statRadius) statRadius.textContent = (typeof rad === "number") ? fmtNum(rad) + " R☉" : rad;
    if (statCore) statCore.textContent = currentCoreTemp();
    if (statProgress) statProgress.textContent = prog + "%";
    if (statRemnant) statRemnant.textContent = m.remnant + (m.remnantType === "ns" ? " (≈1.4–2.2 M☉ core)" : " (core collapse)");

    if (startBtn) startBtn.textContent = state.running ? "Restart & Run" : "Start Simulation";
    if (pauseBtn) {
      pauseBtn.textContent = state.paused ? "Resume" : "Pause";
      pauseBtn.disabled = !state.running;
      pauseBtn.style.opacity = pauseBtn.disabled ? "0.55" : "1";
    }
    if (triggerBtn) {
      triggerBtn.disabled = state.stage >= 2;
      triggerBtn.style.opacity = triggerBtn.disabled ? "0.55" : "1";
    }
    if (soundBtn) {
      soundBtn.textContent = "Sound: " + (state.sound ? "ON" : "OFF");
      soundBtn.setAttribute("aria-pressed", state.sound ? "true" : "false");
    }

    if (hint) {
      if (state.running && state.paused) hint.textContent = "Simulation paused. Press Resume to continue.";
      else if (state.stage === 5) hint.textContent = "Simulation complete. Press Restart & Run or Reset to replay with the same or different settings.";
      else if (state.stage === 2) hint.textContent = "Core collapse in progress — the supernova shockwave is about to launch.";
      else if (state.stage === 1) hint.textContent = "The star has swollen into a red supergiant. Wait for collapse or press Trigger Supernova.";
      else if (state.stage === 3) hint.textContent = "Supernova! Adjust particle density or explosion intensity and replay to compare.";
      else if (state.stage === 4) hint.textContent = "The glowing supernova remnant is expanding into space.";
      else if (!state.running) hint.textContent = "Tip: Press Start Simulation, then watch the star evolve. Use Trigger Supernova to force the collapse at any time.";
      else hint.textContent = "Watch the evolution unfold. You can adjust speed, pause, or reset at any time.";
    }
  }

  // ---------- STAGE CONTROL ----------
  function setStage(n) {
    state.stage = n;
    state.phaseT = 0;
    if (n === 2) {
      state.neutrinoFired = false;
      state.neutrinoAcc = 0;
    }
    if (n >= 3) {
      state.winds = [];
      state.windAcc = 0;
    }
    if (n === 3) {
      state.sinceExplosion = 0;
      spawnExplosion();
      playBoom();
    } else if (n === 4) {
      spawnRemnantClouds();
    } else if (n === 5) {
      playChime();
    }
    updateUI();
  }

  function resetSim(keepSettings) {
    if (!keepSettings) {
      state.mass = 20; state.speed = 1; state.density = 0.7; state.intensity = 0.75;
      if (massSel) massSel.value = "20";
      if (speedSel) speedSel.value = "1";
      if (densityRange) densityRange.value = "70";
      if (intensityRange) intensityRange.value = "75";
    }
    state.stage = 0;
    state.phaseT = 0;
    state.running = false;
    state.paused = false;
    state.particles = [];
    state.streaks = [];
    state.debris = [];
    state.puffs = [];
    state.shockwaves = [];
    state.winds = [];
    state.neutrinos = [];
    state.embers = [];
    state.windAcc = 0;
    state.neutrinoAcc = 0;
    state.emberAcc = 0;
    state.neutrinoFired = false;
    state.lastStarR = 0;
    state.flash = 0;
    state.afterglow = 0;
    state.shake = 0;
    state.sinceExplosion = 0;
    state.smoothDt = 0;
    state.simAcc = 0;
    updateUI();
  }

  function startSim() {
    resetSim(true);
    state.running = true;
    state.paused = false;
    ensureAudio();
    updateUI();
  }

  function triggerSupernova() {
    if (state.stage >= 2) return;
    if (!state.running) {
      resetSim(true);
      state.running = true;
      state.paused = false;
    }
    ensureAudio();
    setStage(2);
    updateUI();
  }

  function togglePause() {
    if (!state.running) return;
    state.paused = !state.paused;
    updateUI();
  }

  // ---------- SOUND (WebAudio, generated on the fly) ----------
  var audioCtx = null;
  function ensureAudio() {
    if (!state.sound) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended" && audioCtx.resume) audioCtx.resume().catch(function () {});
      return audioCtx;
    } catch (e) { return null; }
  }

  function playBoom() {
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var dur = 2.0;
      var size = Math.floor(ac.sampleRate * dur);
      var buffer = ac.createBuffer(1, size, ac.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < size; i++) {
        var x = i / size;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - x, 2.1) * (0.65 + 0.35 * Math.sin(x * 38));
      }
      var src = ac.createBufferSource(); src.buffer = buffer;
      var filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900 + state.intensity * 500, ac.currentTime);
      filter.frequency.exponentialRampToValueAtTime(70, ac.currentTime + dur);
      var gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.55 * state.intensity, ac.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
      src.start();

      var osc = ac.createOscillator(); var g2 = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(86, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(24, ac.currentTime + 1.1);
      g2.gain.setValueAtTime(0.0001, ac.currentTime);
      g2.gain.exponentialRampToValueAtTime(0.45 * state.intensity, ac.currentTime + 0.04);
      g2.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.25);
      osc.connect(g2); g2.connect(ac.destination);
      osc.start(); osc.stop(ac.currentTime + 1.3);

      var crack = ac.createOscillator(); var g3 = ac.createGain();
      crack.type = "triangle";
      crack.frequency.setValueAtTime(1400, ac.currentTime);
      crack.frequency.exponentialRampToValueAtTime(180, ac.currentTime + 0.18);
      g3.gain.setValueAtTime(0.16 * state.intensity, ac.currentTime);
      g3.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.22);
      crack.connect(g3); g3.connect(ac.destination);
      crack.start(); crack.stop(ac.currentTime + 0.25);
    } catch (e) { /* audio is optional */ }
  }

  function playChime() {
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var notes = [523.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        (function (freq, idx) {
          var t0 = ac.currentTime + idx * 0.14;
          var osc = ac.createOscillator(); var g = ac.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
          osc.connect(g); g.connect(ac.destination);
          osc.start(t0); osc.stop(t0 + 1.2);
        })(notes[i], i);
      }
    } catch (e) { /* audio is optional */ }
  }

  // ---------- LABELS ----------
  function drawLabels(t) {
    var W = canvas.width, H = canvas.height;
    var m = getMass();
    var stage = state.stage;
    var txt;
    if (stage === 0) txt = "Main sequence  ·  hydrogen → helium fusion in the core";
    else if (stage === 1) txt = "Red supergiant  ·  core contracts, outer envelope expands";
    else if (stage === 2) txt = "Core collapse  ·  iron core gives way to gravity";
    else if (stage === 3) txt = "Supernova  ·  shockwave & stellar ejecta";
    else if (stage === 4) txt = "Supernova remnant  ·  expanding debris shell";
    else txt = (m.remnantType === "bh" ? "Black hole remnant  ·  accretion disk & jet" : "Neutron star remnant  ·  pulsar wind nebula");

    var alpha = 1 - 0.7 * clamp(state.flash, 0, 1);
    var fs = Math.max(10, Math.round(Math.min(W, H) * 0.021));
    var rightTxt = state.mass + " M☉  ·  " + state.speed + "x";
    var leftX = W * 0.028, rightX = W * 0.972;
    var avail = W * 0.944;
    var y = H - fs * 0.95;
    ctx.save();
    ctx.font = fs + "px 'Segoe UI', Arial, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(0,0,0,0.85)";
    ctx.shadowBlur = 8;
    var leftW = 0, rightW = 0;
    try { leftW = ctx.measureText(txt).width || 0; } catch (e) { leftW = 0; }
    if (leftW > avail) {
      fs = Math.max(8, Math.floor(fs * avail / leftW));
      ctx.font = fs + "px 'Segoe UI', Arial, sans-serif";
      y = H - fs * 0.95;
      try { leftW = ctx.measureText(txt).width || 0; } catch (e2) { leftW = 0; }
    }
    try { rightW = ctx.measureText(rightTxt).width || 0; } catch (e3) { rightW = 0; }
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(205,222,248," + (0.8 * alpha) + ")";
    ctx.fillText(txt, leftX, y);
    if (leftX + leftW + 14 + rightW <= rightX) {
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(160,185,235," + (0.65 * alpha) + ")";
      ctx.fillText(rightTxt, rightX, y);
    }
    ctx.restore();
  }

  // ---------- MAIN DRAW ----------
  function draw(t) {
    var W = canvas.width, H = canvas.height, U = Math.min(W, H);
    var cx = W * 0.5, cy = H * 0.5;
    state.cx = cx; state.cy = cy; state.U = U;

    drawBackground(t);
    drawMeteors();

    var m = getMass();
    var baseR = U * 0.115;
    var massFactor = 0.7 + (m.radius / 18) * 0.55;
    var giantR = baseR * massFactor * 2.05;
    var starR = baseR * massFactor;
    var stage = state.stage;
    var p = stage < 5 ? clamp(state.phaseT / stageDuration(stage), 0, 1) : 1;
    var isGiant = false;

    if (stage === 1) {
      var e1 = smoothstep(0, 1, p);
      starR = baseR * massFactor * lerp(0.95, 2.05, e1);
      isGiant = p > 0.12;
    } else if (stage === 2) {
      var coll = easeInCubic(clamp((p - 0.22) / 0.78, 0, 1));
      starR = lerp(giantR, baseR * massFactor * 0.16, coll);
      isGiant = p < 0.22;
    }

    // camera: slow drift, pull back for supergiant, push in for collapse, settle through blast
    var zoom = 1, shx = 0, shy = 0, rotShake = 0;
    if (stage === 0) {
      zoom = 1 + 0.008 * Math.sin(t * 0.0006);
    } else if (stage === 1) {
      zoom = lerp(1, 0.94, smoothstep(0, 1, p));
    } else if (stage === 2) {
      zoom = lerp(0.94, 1.18, easeInCubic(p));
    } else if (stage === 3) {
      zoom = lerp(1.14, 1, smoothstep(0, 0.8, p));
    } else if (stage === 4) {
      zoom = lerp(1.05, 1, smoothstep(0, 0.65, p)) + 0.006 * Math.sin(t * 0.0004);
    } else {
      zoom = 1 + 0.01 * Math.sin(t * 0.00035);
    }

    if (stage === 2 && !state.paused) {
      var rumble = easeInCubic(p) * 0.13;
      shx += (Math.random() - 0.5) * U * 0.018 * rumble;
      shy += (Math.random() - 0.5) * U * 0.018 * rumble;
    }
    if (state.shake > 0.002 && !state.paused) {
      var sh = state.shake;
      shx += (Math.random() - 0.5) * U * 0.034 * sh;
      shy += (Math.random() - 0.5) * U * 0.034 * sh;
      rotShake = (Math.random() - 0.5) * 0.014 * sh;
    }

    ctx.save();
    ctx.translate(cx + shx, cy + shy);
    ctx.rotate(rotShake);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);

    if (stage <= 2) {
      state.lastStarR = starR;
      if (!drawPhotoStar(cx, cy, starR, stage, p, t, isGiant)) {
        drawStar(cx, cy, starR, stage, p, t, isGiant);
      }
      if (stage === 1) drawWinds(t);
      if (stage === 2) {
        drawInfall(cx, cy, starR, p, t, makePalette(2, p));
        drawNeutrinos(t);
        var endGlow = smoothstep(0.8, 1, p);
        if (endGlow > 0.01) {
          var glowR = Math.max(starR * 6, U * 0.12);
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          var eg = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
          eg.addColorStop(0, rgba(255, 255, 255, 0.9 * endGlow));
          eg.addColorStop(0.35, rgba(190, 220, 255, 0.45 * endGlow));
          eg.addColorStop(1, rgba(120, 170, 255, 0));
          ctx.fillStyle = eg;
          ctx.beginPath(); ctx.arc(cx, cy, glowR, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
    } else {
      var remType = m.remnantType;
      var p5 = stage === 5 ? clamp(state.phaseT / 6, 0, 1) : 0;
      var photoNeb = !!(imgReady("snrViolet") || imgReady("snrCrab"));
      var photoBlast = !!(imgReady("snrViolet") || imgReady("fire"));

      if (stage === 3) {
        drawBlastRays(cx, cy, t, p);
        if (photoBlast) {
          drawPhotoExplosion(cx, cy, t, p);
          drawPhotoShock(cx, cy, t, p);
          drawDebris();
          drawStreaks();
          drawParticles(t);
        } else {
          drawPuffs(t);
          drawShockwaves(t, cx, cy);
          drawDebris();
          drawStreaks();
          drawParticles(t);
        }
        drawEmbers(t);

        var coreA = 1 - 0.9 * smoothstep(0, 0.85, p);
        var coreR = U * lerp(0.095, 0.028, smoothstep(0, 1, p));
        var cr = Math.max(coreR * 2.4, 1);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
        cg.addColorStop(0, rgba(255, 255, 255, 0.95 * coreA));
        cg.addColorStop(0.22, rgba(255, 240, 210, 0.72 * coreA));
        cg.addColorStop(0.5, rgba(255, 165, 95, 0.3 * coreA));
        cg.addColorStop(1, rgba(255, 120, 60, 0));
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        var em3 = smoothstep(0.5, 1, p);
        if (em3 > 0.01) {
          if (remType === "bh") drawBlackHole(cx, cy, t, em3);
          else drawNeutronStar(cx, cy, t, em3);
        }
      } else if (stage === 4) {
        if (photoNeb) {
          // Smooth handoff from explosion: keep blast glow fading out as remnant expands.
          var blastTail = 1 - smoothstep(0, 0.35, p);
          if (blastTail > 0.01) {
            ctx.save();
            ctx.globalAlpha = blastTail;
            drawPhotoExplosion(cx, cy, t, 1);
            ctx.restore();
            drawPhotoShock(cx, cy, t, p * 0.35); // lingering, fading shock
          }
          drawPhotoRemnant(cx, cy, t, p);
          drawDebris();
          drawStreaks();
          drawParticles(t);
        } else {
          drawRemnantNebula(cx, cy, t, p, false);
          drawPuffs(t);
          drawShockwaves(t, cx, cy);
          drawDebris();
          drawStreaks();
          drawParticles(t);
        }
        drawEmbers(t);
        // Keep remnant visible across the stage 3->4 transition (no pop/fade gap).
        var em4 = 1;
        if (remType === "bh") drawBlackHole(cx, cy, t, em4);
        else drawNeutronStar(cx, cy, t, em4);
      } else if (stage === 5) {
        if (photoNeb) drawPhotoFinalNebula(cx, cy, t, p5);
        else drawRemnantNebula(cx, cy, t, 1, true);
        drawEmbers(t);
        if (remType === "bh") {
          // Keep remnant continuity, then reveal the black hole clearly at the end.
          var bhCoreA = 0.18 + 0.82 * smoothstep(0.18, 0.72, p5);
          if (bhCoreA > 0.01) drawBlackHole(cx, cy, t, bhCoreA);
        } else {
          drawPulsarWind(cx, cy, t);
          drawNeutronStar(cx, cy, t, 1);
          drawPhotoPulsarStar(cx, cy, t, smoothstep(0, 0.35, p5));
        }
      }
    }

    ctx.restore();

    if (stage === 5 && m.remnantType === "bh") {
      var bhFade = smoothstep(0.58, 0.96, p5);
      if (bhFade > 0.004) drawBHScene(t, bhFade);
    }

    drawScreenEffects();
    drawLabels(t);
  }

  // ---------- FRAME LOOP ----------
  function step(ts) {
    if (state.dead) return;
    if (!state.lastTs) state.lastTs = ts;
    var rawDt = Math.min(0.05, Math.max(0, (ts - state.lastTs) / 1000));
    state.lastTs = ts;
    // Smooth frame delta to reduce visible stutter from timer jitter.
    state.smoothDt = state.smoothDt ? (state.smoothDt * 0.82 + rawDt * 0.18) : rawDt;
    var realDt = state.smoothDt;

    if (!state.paused) {
      state.animT = (state.animT || 0) + realDt * 1000;
      updateMeteors(realDt);
    }

    if (state.running && !state.paused) {
      // Fixed-step simulation for smoother, consistent motion.
      var frameSim = realDt * state.speed;
      state.simAcc = (state.simAcc || 0) + frameSim;
      var stepDt = 1 / 60;
      var maxSteps = 5;
      var steps = 0;
      while (state.simAcc >= stepDt && steps < maxSteps) {
        state.phaseT += stepDt;
        if (state.stage >= 3) state.sinceExplosion += stepDt;
        if (state.stage < 5) {
          var dur = stageDuration(state.stage);
          if (state.phaseT >= dur) {
            var over = state.phaseT - dur;
            setStage(state.stage + 1);
            state.phaseT = Math.min(over, stepDt);
          }
        }
        updateExplosion(stepDt);
        updateAmbient(stepDt);
        state.simAcc -= stepDt;
        steps++;
      }
      if (steps === maxSteps) state.simAcc = 0; // avoid spiral of death
    }

    if (ts - state.lastUI > 120) {
      state.lastUI = ts;
      updateUI();
    }

    draw(state.animT || 0);
    state.animId = window.requestAnimationFrame(step);
  }

  // ---------- RESIZE ----------
  function resizeCanvas() {
    var wrap = canvas.parentElement;
    var cssW = wrap && wrap.clientWidth ? wrap.clientWidth : 960;
    cssW = clamp(cssW, 280, 1600);
    var ratio = cssW < 640 ? 0.95 : 760 / 1200;
    var cssH = Math.round(cssW * ratio);
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    state.cx = canvas.width * 0.5;
    state.cy = canvas.height * 0.5;
    state.U = Math.min(canvas.width, canvas.height);
    buildGradients();
  }

  // ---------- EVENTS ----------
  function bind() {
    if (massSel) {
      massSel.addEventListener("change", function () {
        var next = parseInt(massSel.value, 10);
        state.mass = MASS_DATA[next] ? next : 20;
        var wasRunning = state.running;
        resetSim(true);
        if (wasRunning) {
          state.running = true;
          state.paused = false;
        }
        updateUI();
      });
    }
    if (speedSel) {
      speedSel.addEventListener("change", function () {
        var v = parseFloat(speedSel.value);
        state.speed = v > 0 ? v : 1;
        updateUI();
      });
    }
    if (densityRange) {
      densityRange.addEventListener("input", function () {
        state.density = clamp((parseInt(densityRange.value, 10) || 70) / 100, 0.1, 1);
        if (densityVal) densityVal.textContent = Math.round(state.density * 100) + "%";
      });
    }
    if (intensityRange) {
      intensityRange.addEventListener("input", function () {
        state.intensity = clamp((parseInt(intensityRange.value, 10) || 75) / 100, 0, 1);
        if (intensityVal) intensityVal.textContent = Math.round(state.intensity * 100) + "%";
      });
    }
    if (startBtn) startBtn.addEventListener("click", startSim);
    if (triggerBtn) triggerBtn.addEventListener("click", triggerSupernova);
    if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
    if (resetBtn) resetBtn.addEventListener("click", function () { resetSim(true); });
    if (soundBtn) {
      soundBtn.addEventListener("click", function () {
        state.sound = !state.sound;
        if (state.sound) ensureAudio();
        updateUI();
      });
    }

    document.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName : "";
      var formEl = tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA";
      if (e.code === "Space" || e.key === " ") {
        if (tag === "BUTTON" || formEl) return;
        e.preventDefault();
        if (!state.running || state.stage >= 5) startSim();
        else togglePause();
      } else if (!formEl && (e.key === "s" || e.key === "S")) {
        startSim();
      } else if (!formEl && (e.key === "r" || e.key === "R")) {
        resetSim(true);
      } else if (!formEl && (e.key === "p" || e.key === "P")) {
        togglePause();
      }
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 120);
    });
    window.addEventListener("orientationchange", function () {
      setTimeout(resizeCanvas, 220);
    });
  }

  // ---------- INIT ----------
  function init() {
    state.animT = 0;
    loadAssets();
    buildSprites();
    buildBackground();
    buildStarDetails();
    buildInfallSeeds();
    buildNebulaSeeds();
    resizeCanvas();
    bind();
    resetSim(true);
    state.lastTs = 0;
    state.animId = window.requestAnimationFrame(step);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
