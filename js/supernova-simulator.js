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
    {
      name: "Main Sequence Star", short: "Main sequence",
      hint: "Stable hydrogen fusion in the core",
      desc: "A massive star spends most of its life fusing hydrogen into helium in its core. Outward fusion pressure balances gravity, keeping the star stable."
    },
    {
      name: "Red Supergiant", short: "Red supergiant",
      hint: "Core contracts while outer layers swell and cool",
      desc: "Hydrogen runs low in the core. The core contracts and heats up while the outer envelope balloons outward into a huge supergiant (or unstable hypergiant at very high mass)."
    },
    {
      name: "Core Collapse", short: "Core collapse",
      hint: "Iron core collapses in a fraction of a second",
      desc: "Fusion builds an iron core that yields no energy. Gravity overwhelms the star, crushing the layered onion shells inward in milliseconds."
    },
    {
      name: "Supernova Explosion", short: "Supernova explosion",
      hint: "Shockwave blasts the outer star into space",
      desc: "Rebound (or collapsar accretion jets at 25+ M\u2609) unleashes a catastrophic explosion that can briefly outshine an entire galaxy."
    },
    {
      name: "Supernova Remnant", short: "Expanding remnant",
      hint: "Shock-heated plasma expands across space",
      desc: "Expanding debris sweeps up interstellar gas, forging and scattering heavy elements like oxygen, silicon, and iron to seed future worlds."
    },
    {
      name: "Final Remnant", short: "Final remnant",
      hint: "The compact core remains",
      desc: "After the blast clears, the fate of the core depends on mass: a spinning neutron star (pulsar) for 8\u201320 M\u2609, or a black hole for 25\u201340 M\u2609."
    }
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
    sinceExplosion: 0,
    flash: 0, shake: 0,
    animT: 0, lastTs: 0, smoothDt: 0, lastUI: 0, animId: 0,
    W: 0, H: 0, cx: 0, cy: 0, U: 0, dpr: 1,
    sparks: [], streaks: [], rings: [], infall: [], twinkles: [], jets: [],
    bgCanvas: null, vigCanvas: null,
    audioCtx: null
  };

  function getMass() { return MASS_DATA[state.mass] || MASS_DATA[20]; }
  function isBH() { return getMass().remnantType === "bh"; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function easeOut(t) { t = clamp(t, 0, 1); var u = 1 - t; return 1 - u * u * u; }
  function easeIn(t) { t = clamp(t, 0, 1); return t * t * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  // ---------- OPTIONAL NASA PHOTO ASSETS (single draw per layer, fast!) ----------
  var ASSET_BASE = "../images/supernova/";
  var IMG = {
    bg:        { file: "bg-space.webp" },
    starBlue:  { file: "star-blue.webp" },
    starRed:   { file: "star-red.webp" },
    fire:      { file: "fireball.webp" },
    snrCrab:   { file: "snr-crab.webp" },
    snrViolet: { file: "snr-violet.webp" },
    bhScene:   { file: "bh-scene.webp" }
  };

  function loadAssets() {
    if (typeof Image !== "function") return;
    for (var key in IMG) {
      if (!Object.prototype.hasOwnProperty.call(IMG, key)) continue;
      (function (k) {
        var im = new Image();
        IMG[k].img = im;
        IMG[k].ready = false;
        im.onload = function () {
          IMG[k].ready = (im.naturalWidth > 0);
          if (k === "bg" && IMG[k].ready) buildBgCache();
        };
        im.onerror = function () { IMG[k].ready = false; };
        im.src = ASSET_BASE + IMG[k].file;
      })(key);
    }
  }
  function imgOf(key) {
    var s = IMG[key];
    return (s && s.ready && s.img && s.img.naturalWidth > 0) ? s.img : null;
  }

  // ---------- PRE-BAKED SPRITES (zero per-frame gradient allocations!) ----------
  var sprites = {};

  function makeCanvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  }

  function bakeGlow(rgb, size, innerA) {
    var c = makeCanvas(size, size), g = c.getContext("2d"), half = size * 0.5;
    var gr = g.createRadialGradient(half, half, 0, half, half, half);
    var pre = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",";
    gr.addColorStop(0, "rgba(255,255,255," + (innerA != null ? innerA : 0.95) + ")");
    gr.addColorStop(0.22, pre + "0.75)");
    gr.addColorStop(0.55, pre + "0.22)");
    gr.addColorStop(1, pre + "0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function bakeShockSprite(violetMode) {
    var size = 256, c = makeCanvas(size, size), g = c.getContext("2d"), half = size * 0.5;
    var gr = g.createRadialGradient(half, half, half * 0.64, half, half, half);
    gr.addColorStop(0, "rgba(0,0,0,0)");
    if (violetMode) {
      gr.addColorStop(0.32, "rgba(255,150,95,0.16)");
      gr.addColorStop(0.58, "rgba(185,115,255,0.48)");
      gr.addColorStop(0.76, "rgba(120,210,255,0.52)");
      gr.addColorStop(0.88, "rgba(255,248,240,0.45)");
      gr.addColorStop(1, "rgba(110,165,255,0)");
    } else {
      gr.addColorStop(0.34, "rgba(255,140,65,0.22)");
      gr.addColorStop(0.60, "rgba(255,205,130,0.42)");
      gr.addColorStop(0.78, "rgba(125,200,255,0.44)");
      gr.addColorStop(0.90, "rgba(255,245,230,0.36)");
      gr.addColorStop(1, "rgba(100,170,255,0)");
    }
    g.fillStyle = gr;
    g.beginPath(); g.arc(half, half, half, 0, Math.PI * 2); g.fill();
    return c;
  }

  function bakeFlareSprite() {
    var w = 512, h = 64, c = makeCanvas(w, h), g = c.getContext("2d");
    var lg = g.createLinearGradient(0, 0, w, 0);
    lg.addColorStop(0, "rgba(110,190,255,0)");
    lg.addColorStop(0.3, "rgba(130,210,255,0.28)");
    lg.addColorStop(0.5, "rgba(255,252,244,0.92)");
    lg.addColorStop(0.7, "rgba(130,210,255,0.28)");
    lg.addColorStop(1, "rgba(110,190,255,0)");
    g.fillStyle = lg;
    g.beginPath(); g.ellipse(w * 0.5, h * 0.5, w * 0.5, h * 0.36, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath(); g.ellipse(w * 0.5, h * 0.5, w * 0.28, h * 0.08, 0, 0, Math.PI * 2); g.fill();
    return c;
  }

  function bakeAccretionDisk() {
    var size = 288, c = makeCanvas(size, size), g = c.getContext("2d"), half = size * 0.5;
    // Layered Doppler-beamed relativistic rings (approaching left side blue-white, receding right crimson-amber)
    var base = g.createRadialGradient(half, half, half * 0.21, half, half, half * 0.98);
    base.addColorStop(0, "rgba(0,0,0,0)");
    base.addColorStop(0.12, "rgba(255,248,232,0.95)");
    base.addColorStop(0.28, "rgba(255,200,122,0.85)");
    base.addColorStop(0.54, "rgba(240,115,48,0.52)");
    base.addColorStop(0.80, "rgba(145,45,25,0.18)");
    base.addColorStop(1, "rgba(60,15,10,0)");
    g.fillStyle = base;
    g.beginPath(); g.arc(half, half, half * 0.98, 0, Math.PI * 2); g.fill();

    // Fine glowing orbital plasma tracks
    for (var i = 0; i < 16; i++) {
      var r = half * (0.28 + i * 0.042);
      g.strokeStyle = i < 5 ? "rgba(255,244,218,0.34)" : "rgba(255,165,92,0.2)";
      g.lineWidth = 1.6 + (i % 3) * 0.8;
      g.beginPath();
      var start = i * 1.1;
      g.arc(half, half, r, start, start + 1.4 + (i % 4) * 0.55);
      g.stroke();
    }

    // Relativistic Doppler beaming tint overlay
    g.globalCompositeOperation = "source-atop";
    var dop = g.createLinearGradient(0, 0, size, 0);
    dop.addColorStop(0, "rgba(190,228,255,0.48)");
    dop.addColorStop(0.42, "rgba(255,220,165,0.1)");
    dop.addColorStop(1, "rgba(140,25,10,0.46)");
    g.fillStyle = dop;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function bakeNebulaRing() {
    // SN 1987A-style circumstellar beaded equatorial dust ring
    var w = 320, h = 128, c = makeCanvas(w, h), g = c.getContext("2d");
    g.save();
    g.translate(w * 0.5, h * 0.5);
    g.scale(1, 0.34);
    g.strokeStyle = "rgba(255,195,130,0.28)";
    g.lineWidth = 12;
    g.beginPath(); g.arc(0, 0, 128, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,235,205,0.42)";
    g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 128, 0, Math.PI * 2); g.stroke();
    for (var i = 0; i < 20; i++) {
      var a = (i / 20) * Math.PI * 2;
      var kx = Math.cos(a) * 128, ky = Math.sin(a) * 128;
      var kr = 9 + (i % 3) * 4;
      var kg = g.createRadialGradient(kx, ky, 0, kx, ky, kr);
      kg.addColorStop(0, "rgba(255,244,210,0.78)");
      kg.addColorStop(1, "rgba(255,175,90,0)");
      g.fillStyle = kg;
      g.beginPath(); g.arc(kx, ky, kr, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    return c;
  }

  function bakeBeamSprite(violetMode) {
    var w = 512, h = 128, c = makeCanvas(w, h), g = c.getContext("2d");
    var halfH = h * 0.5;
    var lg = g.createLinearGradient(0, 0, w, 0);
    if (violetMode) {
      lg.addColorStop(0, "rgba(255,250,255,0.88)");
      lg.addColorStop(0.18, "rgba(175,220,255,0.52)");
      lg.addColorStop(0.55, "rgba(145,120,255,0.2)");
      lg.addColorStop(1, "rgba(120,90,255,0)");
    } else {
      lg.addColorStop(0, "rgba(255,255,255,0.92)");
      lg.addColorStop(0.2, "rgba(165,232,255,0.56)");
      lg.addColorStop(0.58, "rgba(95,180,255,0.18)");
      lg.addColorStop(1, "rgba(80,150,255,0)");
    }
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(0, halfH - 5);
    g.lineTo(w, halfH - 54);
    g.lineTo(w, halfH + 54);
    g.lineTo(0, halfH + 5);
    g.closePath();
    g.fill();
    // Soft vertical feather mask so cone edges glow smoothly instead of sharp polygon sides
    g.globalCompositeOperation = "destination-in";
    var vg = g.createLinearGradient(0, 0, 0, h);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(0.28, "rgba(0,0,0,0.9)");
    vg.addColorStop(0.5, "rgba(0,0,0,1)");
    vg.addColorStop(0.72, "rgba(0,0,0,0.9)");
    vg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    return c;
  }

  function bakeOrbBokeh(rgb) {
    return bakeGlow(rgb, 96, 0.22);
  }

  function buildSprites() {
    sprites.white  = bakeGlow([255, 255, 255], 64, 1);
    sprites.blue   = bakeGlow([115, 195, 255], 64, 0.95);
    sprites.cyan   = bakeGlow([125, 232, 255], 64, 0.95);
    sprites.warm   = bakeGlow([255, 222, 168], 64, 0.95);
    sprites.gold   = bakeGlow([255, 200, 95], 64, 0.95);
    sprites.orange = bakeGlow([255, 132, 58], 64, 0.95);
    sprites.red    = bakeGlow([255, 82, 55], 64, 0.95);
    sprites.violet = bakeGlow([185, 120, 255], 64, 0.95);

    sprites.haloBlue = bakeGlow([105, 180, 255], 192, 0.52);
    sprites.haloRed  = bakeGlow([255, 108, 48], 192, 0.55);
    sprites.haloWarm = bakeGlow([255, 210, 145], 192, 0.65);
    sprites.haloViol = bakeGlow([170, 115, 255], 192, 0.52);
    sprites.shockNS  = bakeShockSprite(false);
    sprites.shockBH  = bakeShockSprite(true);
    sprites.flare    = bakeFlareSprite();
    sprites.beamNS   = bakeBeamSprite(false);
    sprites.beamBH   = bakeBeamSprite(true);
    sprites.disk     = bakeAccretionDisk();
    sprites.dustRing = bakeNebulaRing();
    sprites.bokehCyan = bakeOrbBokeh([120, 205, 255]);
    sprites.bokehGold = bakeOrbBokeh([255, 188, 115]);
  }

  function buildBgCache() {
    var W = state.W, H = state.H;
    if (!W || !H) return;
    var bg = makeCanvas(W, H), g = bg.getContext("2d");
    var base = g.createRadialGradient(W * 0.5, H * 0.48, W * 0.04, W * 0.5, H * 0.5, W * 0.78);
    base.addColorStop(0, "#101a34");
    base.addColorStop(0.5, "#060b18");
    base.addColorStop(1, "#020309");
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);

    var photo = imgOf("bg");
    if (photo) {
      g.save();
      g.globalAlpha = 0.72;
      var sc = Math.max(W / photo.naturalWidth, H / photo.naturalHeight);
      var dw = photo.naturalWidth * sc, dh = photo.naturalHeight * sc;
      g.drawImage(photo, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
      g.restore();
    }

    // Soft Milky Way wash + 220 static baked stars
    var tints = ["#ffffff", "#d5e8ff", "#ffdcb5", "#a8d2ff", "#e8d5ff"];
    for (var i = 0; i < 240; i++) {
      var sx = Math.random() * W, sy = Math.random() * H;
      var sr = Math.pow(Math.random(), 2.6) * 1.8 + 0.35;
      g.globalAlpha = 0.25 + Math.random() * 0.65;
      g.fillStyle = tints[i % tints.length];
      g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    state.bgCanvas = bg;

    // Vignette cached once per resize
    var vig = makeCanvas(W, H), vg = vig.getContext("2d");
    var vgr = vg.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.32, W * 0.5, H * 0.5, Math.max(W, H) * 0.76);
    vgr.addColorStop(0, "rgba(0,0,0,0)");
    vgr.addColorStop(0.7, "rgba(0,0,0,0.22)");
    vgr.addColorStop(1, "rgba(0,0,0,0.68)");
    vg.fillStyle = vgr;
    vg.fillRect(0, 0, W, H);
    state.vigCanvas = vig;
  }

  function buildTwinkles() {
    state.twinkles = [];
    var keys = ["white", "blue", "warm", "cyan"];
    for (var i = 0; i < 38; i++) {
      state.twinkles.push({
        x: Math.random(), y: Math.random(),
        s: rand(4, 11), sp: rand(1.1, 3.0), ph: rand(0, 6.28),
        key: keys[i % keys.length]
      });
    }
    state.infall = [];
    for (var j = 0; j < 44; j++) {
      state.infall.push({
        ang: rand(0, Math.PI * 2),
        off: rand(0, 1),
        spd: rand(0.65, 1.35),
        len: rand(0.08, 0.22)
      });
    }
  }

  // ---------- PARTICLE SPAWNING (lean counts -> locked 60fps!) ----------
  function spawnExplosion() {
    var U = state.U, cx = state.cx, cy = state.cy;
    var dens = state.density, inten = state.intensity;
    var bh = isBH();

    state.sparks = [];
    state.streaks = [];
    state.rings = [];
    state.jets = [];
    state.flash = 0.85 + 0.3 * inten;
    state.shake = (bh ? 1.15 : 0.9) * (0.65 + 0.45 * inten);

    var nSparks = Math.round(52 + 68 * dens);
    var keys = bh ? ["white", "violet", "cyan", "blue", "gold"] : ["white", "gold", "orange", "red", "cyan"];
    for (var i = 0; i < nSparks; i++) {
      var ang = rand(0, Math.PI * 2);
      var sp = U * rand(0.14, 0.66) * (0.65 + 0.5 * inten) * (bh ? 1.14 : 1);
      var life = rand(1.8, 4.6);
      state.sparks.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        r: U * rand(0.008, 0.022) * (0.8 + 0.4 * inten),
        drag: rand(0.55, 1.25),
        life: life, maxLife: life,
        key: keys[i % keys.length]
      });
    }

    var nStreaks = Math.round(18 + 26 * dens);
    for (var s = 0; s < nStreaks; s++) {
      var sa = rand(0, Math.PI * 2);
      var ssp = U * rand(0.32, 0.82) * (0.7 + 0.45 * inten) * (bh ? 1.18 : 1);
      var slife = rand(0.9, 2.2);
      state.streaks.push({
        x: cx, y: cy,
        vx: Math.cos(sa) * ssp, vy: Math.sin(sa) * ssp,
        w: Math.max(1.1, U * rand(0.0022, 0.0046)),
        life: slife, maxLife: slife,
        color: bh ? (s % 2 ? "rgba(180,220,255," : "rgba(215,165,255,") : (s % 2 ? "rgba(255,220,160," : "rgba(255,145,85,")
      });
    }

    // Dual expanding shockwave rings
    state.rings.push({ r: U * 0.05, spd: U * 0.46 * (0.8 + 0.35 * inten), alpha: 0.95, drag: 0.52, bh: bh });
    state.rings.push({ r: U * 0.02, spd: U * 0.28 * (0.8 + 0.3 * inten), alpha: 0.65, drag: 0.42, bh: bh });

    // Relativistic jet knots for Black Hole collapsar path
    if (bh) {
      for (var j = 0; j < 26; j++) {
        state.jets.push({
          dir: j % 2 ? 1 : -1,
          dist: rand(0.0, 0.15),
          spd: rand(0.45, 1.05),
          spread: rand(-0.022, 0.022),
          s: rand(0.015, 0.042),
          ph: rand(0, 1)
        });
      }
    }
  }

  function updateParticles(dt) {
    var i;
    for (i = state.sparks.length - 1; i >= 0; i--) {
      var p = state.sparks[i];
      p.life -= dt;
      if (p.life <= 0) { state.sparks.splice(i, 1); continue; }
      var f = Math.exp(-p.drag * dt);
      p.vx *= f; p.vy *= f;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (i = state.streaks.length - 1; i >= 0; i--) {
      var s = state.streaks[i];
      s.life -= dt;
      if (s.life <= 0) { state.streaks.splice(i, 1); continue; }
      var fs = Math.exp(-0.9 * dt);
      s.vx *= fs; s.vy *= fs;
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    for (i = state.rings.length - 1; i >= 0; i--) {
      var r = state.rings[i];
      r.r += r.spd * dt;
      r.spd *= Math.exp(-r.drag * dt);
      r.alpha *= Math.exp(-0.55 * dt);
      if (r.alpha < 0.02) state.rings.splice(i, 1);
    }
    state.flash = Math.max(0, state.flash - dt * 2.1);
    state.shake = Math.max(0, state.shake - dt * 1.9);
  }

  // ---------- RENDER HELPERS (zero gradients created inside draw!) ----------
  function drawStarBody(cx, cy, R, stage, p, t) {
    var bh = isBH();
    var pulse = 1 + 0.015 * Math.sin(t * 0.0024);
    var rp = R * pulse;
    var blueIm = imgOf("starBlue");
    var redIm = imgOf("starRed");

    ctx.globalCompositeOperation = "lighter";
    var halo = stage === 0 ? sprites.haloBlue : (stage === 1 ? (p < 0.45 ? sprites.haloBlue : sprites.haloRed) : (bh ? sprites.haloViol : sprites.haloWarm));
    var hs = rp * (stage === 1 ? 4.4 : 4.0);
    ctx.globalAlpha = stage === 0 ? (bh ? 0.62 : 0.48) : 0.56;
    ctx.drawImage(halo, cx - hs * 0.5, cy - hs * 0.5, hs, hs);

    // SDO photo disc (rotated slowly) — 1 draw per layer, super fast!
    var size = rp / 0.41;
    var rot = t * 0.000028;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    if (stage === 0) {
      if (blueIm) { ctx.globalAlpha = 1; ctx.drawImage(blueIm, -size * 0.5, -size * 0.5, size, size); }
    } else if (stage === 1) {
      var mix = smoothstep(0.05, 0.58, p);
      if (blueIm && mix < 0.99) { ctx.globalAlpha = 1 - mix; ctx.drawImage(blueIm, -size * 0.5, -size * 0.5, size, size); }
      if (redIm && mix > 0.01)  { ctx.globalAlpha = mix;     ctx.drawImage(redIm,  -size * 0.5, -size * 0.5, size, size); }
    } else {
      var hot = smoothstep(0.2, 0.9, p);
      if (redIm && hot < 0.99)  { ctx.globalAlpha = 1 - hot; ctx.drawImage(redIm,  -size * 0.5, -size * 0.5, size, size); }
      if (blueIm && hot > 0.01) { ctx.globalAlpha = hot;     ctx.drawImage(blueIm, -size * 0.5, -size * 0.5, size, size); }
    }
    ctx.restore();

    // Lightweight prominence arcs on limb (Stages 0–1)
    if (stage <= 1) {
      var count = stage === 1 ? 6 : 4;
      ctx.strokeStyle = stage === 0 ? "rgba(135,212,255,0.34)" : "rgba(255,148,80,0.36)";
      ctx.lineWidth = Math.max(1.4, R * 0.04);
      ctx.beginPath();
      for (var i = 0; i < count; i++) {
        var la = i * (Math.PI * 2 / count) + t * 0.00014;
        var span = 0.25 + 0.08 * Math.sin(t * 0.001 + i * 2.1);
        var hgt = R * (0.18 + 0.08 * Math.sin(t * 0.0016 + i));
        var x0 = cx + Math.cos(la - span) * R * 0.94, y0 = cy + Math.sin(la - span) * R * 0.94;
        var x1 = cx + Math.cos(la + span) * R * 0.94, y1 = cy + Math.sin(la + span) * R * 0.94;
        var cpX = cx + Math.cos(la) * (R + hgt), cpY = cy + Math.sin(la) * (R + hgt);
        ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cpX, cpY, x1, y1);
      }
      ctx.stroke();
    }

    // Core-collapse onion-shell fusion layers (Stage 2)
    if (stage === 2) {
      var shells = [0.88, 0.68, 0.48, 0.30, 0.16];
      var cols = bh
        ? ["rgba(120,185,255,", "rgba(175,140,255,", "rgba(235,205,255,", "rgba(255,145,100,", "rgba(255,255,255,"]
        : ["rgba(120,190,255,", "rgba(165,230,255,", "rgba(255,215,120,", "rgba(255,130,65,", "rgba(255,245,230,"];
      var env = smoothstep(0.04, 0.22, p) * (1 - smoothstep(0.86, 1, p));
      ctx.lineWidth = Math.max(1.2, state.U * 0.003);
      for (var si = 0; si < shells.length; si++) {
        var sr = R * shells[si] * (1 - 0.1 * Math.sin(t * 0.01 + si));
        ctx.strokeStyle = cols[si] + ((0.32 + si * 0.07) * env).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(cx, cy, sr, 0, Math.PI * 2); ctx.stroke();
      }
      // Inward collapse streaks
      ctx.strokeStyle = bh ? "rgba(195,160,255,0.45)" : "rgba(255,220,160,0.42)";
      ctx.lineWidth = Math.max(1, state.U * 0.0022);
      ctx.beginPath();
      for (var inf = 0; inf < state.infall.length; inf++) {
        var sd = state.infall[inf];
        var f = 1 - ((t * 0.00085 * sd.spd + sd.off) % 1);
        var rOuter = R * (1.2 + f * 2.2);
        var rInner = Math.max(R * 0.12, rOuter - state.U * sd.len);
        var ca = Math.cos(sd.ang), sa = Math.sin(sd.ang);
        ctx.moveTo(cx + ca * rOuter, cy + sa * rOuter);
        ctx.lineTo(cx + ca * rInner, cy + sa * rInner);
      }
      ctx.stroke();

      // BH dark core pinprick right before collapse rebound
      if (bh && p > 0.68) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = smoothstep(0.68, 0.96, p);
        ctx.fillStyle = "#000000";
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(4, R * 0.35), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function drawExplosionAndRemnant(cx, cy, t, stage, p) {
    var U = state.U, bh = isBH();
    var fireIm = imgOf("fire");
    var nebIm = bh ? (imgOf("snrViolet") || imgOf("snrCrab")) : (imgOf("snrCrab") || imgOf("snrViolet"));

    ctx.globalCompositeOperation = "lighter";

    // Stage 3 fireball blast
    if (stage === 3 && fireIm) {
      var fa = smoothstep(0, 0.06, p) * (1 - smoothstep(0.42, 0.95, p));
      if (fa > 0.01) {
        var fs = U * lerp(0.44, 1.18, easeOut(p));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(p * 0.32 + t * 0.00003);
        ctx.globalAlpha = fa * 0.92;
        ctx.drawImage(fireIm, -fs * 0.5, -fs * 0.5, fs, fs);
        ctx.restore();
      }
    }

    // Expanding nebula remnant (single lightweight draw — zero double-pass stalls!)
    if (nebIm) {
      var na = stage === 3 ? smoothstep(0.22, 0.95, p) * 0.62 : (stage === 4 ? lerp(0.62, 0.78, p) : (bh ? 0.42 : 0.72));
      var ns = stage === 3 ? U * lerp(0.32, 0.96, easeOut(p)) : (stage === 4 ? U * lerp(0.96, 1.28, easeOut(p)) : U * 1.32);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.000032);
      ctx.globalAlpha = na;
      ctx.drawImage(nebIm, -ns * 0.5, -ns * 0.5, ns, ns);
      ctx.restore();
    }

    // Expanding shockwave sprites (ZERO 112-vertex sin() loops!)
    for (var ri = 0; ri < state.rings.length; ri++) {
      var rg = state.rings[ri];
      var rs = rg.r * 2;
      ctx.globalAlpha = clamp(rg.alpha, 0, 1);
      ctx.drawImage(rg.bh ? sprites.shockBH : sprites.shockNS, cx - rs * 0.5, cy - rs * 0.5, rs, rs);
    }

    // SN 1987A-style circumstellar equatorial dust ring
    if (stage === 3 || (stage === 4 && p < (bh ? 0.42 : 0.6))) {
      var fadeEnd = bh ? 0.42 : 0.6;
      var rEnv = stage === 3 ? smoothstep(0.08, 0.25, p) * 0.85 : (1 - smoothstep(0, fadeEnd, p)) * 0.78;
      var drW = U * (stage === 3 ? lerp(0.55, 0.92, easeOut(p)) : lerp(0.92, 1.08, p));
      var drH = drW * 0.4;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.26);
      ctx.globalAlpha = rEnv;
      ctx.drawImage(sprites.dustRing, -drW * 0.5, -drH * 0.5, drW, drH);
      ctx.restore();
    }

    // Early Collapsar GRB bipolar jets punching right out of the Stage 4 hypernova!
    if (bh && stage === 3 && p > 0.14) {
      var je = smoothstep(0.14, 0.42, p) * (1 - smoothstep(0.85, 1, p));
      var jL = U * lerp(0.28, 0.66, easeOut(p));
      var jH = U * 0.18;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18 + Math.PI * 0.5);
      ctx.globalAlpha = je * 0.78;
      ctx.drawImage(sprites.beamBH, 0, -jH * 0.5, jL, jH);
      ctx.rotate(Math.PI);
      ctx.drawImage(sprites.beamBH, 0, -jH * 0.5, jL, jH);
      ctx.restore();
    }

    // Fast velocity streaks
    ctx.lineCap = "round";
    for (var si = 0; si < state.streaks.length; si++) {
      var st = state.streaks[si];
      var sa = clamp(st.life / st.maxLife, 0, 1);
      ctx.strokeStyle = st.color + (sa * 0.82).toFixed(2) + ")";
      ctx.lineWidth = st.w;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 0.055, st.y - st.vy * 0.055);
      ctx.stroke();
    }

    // Glowing ejecta sparks (cached 64x64 sprites!)
    for (var pi = 0; pi < state.sparks.length; pi++) {
      var sp = state.sparks[pi];
      var pa = clamp(sp.life / sp.maxLife, 0, 1);
      var spr = sprites[sp.key] || sprites.white;
      var sz = sp.r * (1.2 + (1 - pa) * 0.8);
      ctx.globalAlpha = pa * 0.9;
      ctx.drawImage(spr, sp.x - sz, sp.y - sz, sz * 2, sz * 2);
    }

    // Compact Remnant emergence
    var em = stage === 3 ? smoothstep(0.45, 1, p) : 1;
    if (em > 0.01) {
      if (bh) drawBlackHole(cx, cy, t, em);
      else drawNeutronStar(cx, cy, t, em);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function drawNeutronStar(cx, cy, t, em) {
    var U = state.U;
    var beamAng = t * 0.0012;
    var L = U * 0.56;

    // Rotating twin feathered cyan lighthouse beams (pre-baked beam sprite!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(beamAng);
    var bH = U * 0.16;
    ctx.globalAlpha = em * 0.92;
    ctx.drawImage(sprites.beamNS, 0, -bH * 0.5, L, bH);
    ctx.save();
    ctx.rotate(Math.PI);
    ctx.drawImage(sprites.beamNS, 0, -bH * 0.5, L, bH);
    ctx.restore();
    ctx.globalAlpha = em * 0.62;
    ctx.drawImage(sprites.flare, -L * 0.78, -U * 0.036, L * 1.56, U * 0.072);

    // Sweeping dipole magnetic field loops
    ctx.strokeStyle = "rgba(130,210,255," + (0.48 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(1.2, U * 0.0022);
    ctx.beginPath();
    ctx.ellipse(U * 0.042, 0, U * 0.042, U * 0.024, 0, 0, Math.PI * 2);
    ctx.ellipse(-U * 0.042, 0, U * 0.042, U * 0.024, 0, 0, Math.PI * 2);
    ctx.ellipse(U * 0.072, 0, U * 0.072, U * 0.044, 0, 0, Math.PI * 2);
    ctx.ellipse(-U * 0.072, 0, U * 0.072, U * 0.044, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Expanding pulsar wind pulse rings
    ctx.strokeStyle = "rgba(150,220,255," + (0.26 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(1.2, U * 0.0022);
    for (var i = 0; i < 3; i++) {
      var ph = ((t * 0.00035 + i / 3) % 1);
      ctx.globalAlpha = (1 - ph) * em;
      ctx.beginPath(); ctx.arc(cx, cy, U * (0.02 + ph * 0.16), 0, Math.PI * 2); ctx.stroke();
    }

    // Blazing star core
    var gs = U * 0.16 * (0.94 + 0.06 * Math.sin(t * 0.008));
    ctx.globalAlpha = em;
    ctx.drawImage(sprites.haloBlue, cx - gs * 0.5, cy - gs * 0.5, gs, gs);
    var cs = U * 0.044;
    ctx.drawImage(sprites.white, cx - cs * 0.5, cy - cs * 0.5, cs, cs);
  }

  function drawBlackHole(cx, cy, t, em) {
    var U = state.U;
    var Rh = U * 0.056 * (0.65 + 0.35 * em);
    var Rd = U * 0.27;
    var tilt = -0.18;

    // Relativistic bipolar gamma-ray jets (feathered pre-baked beam cones!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt + Math.PI * 0.5);
    var jLen = U * (0.42 + 0.14 * em);
    var jH = Rh * 2.1;
    ctx.globalAlpha = em * 0.76;
    ctx.drawImage(sprites.beamBH, Rh * 0.65, -jH * 0.5, jLen, jH);
    ctx.save();
    ctx.rotate(Math.PI);
    ctx.drawImage(sprites.beamBH, Rh * 0.65, -jH * 0.5, jLen, jH);
    ctx.restore();
    for (var ji = 0; ji < state.jets.length; ji++) {
      var jk = state.jets[ji];
      var pf = (t * 0.00045 * jk.spd + jk.ph) % 1;
      var jx = jk.dir * (Rh * 1.1 + pf * jLen * 0.9);
      var jy = jk.spread * U * (1 + pf * 1.4);
      var js = U * jk.s * (0.6 + pf * 0.9);
      ctx.globalAlpha = Math.sin(pf * Math.PI) * em * 0.55;
      ctx.drawImage(sprites.cyan, jx - js, jy - js, js * 2, js * 2);
    }
    ctx.restore();

    // Soft outer gravitational lensing warmth
    var hs = U * 0.48;
    ctx.globalAlpha = em * 0.38;
    ctx.drawImage(sprites.haloWarm, cx - hs * 0.5, cy - hs * 0.5, hs, hs);

    // Pre-baked Doppler-beamed accretion disk (back half + swirling rotation!)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(1, 0.3);
    ctx.save();
    ctx.rotate(t * 0.00042);
    ctx.globalAlpha = em * 0.92;
    ctx.drawImage(sprites.disk, -Rd, -Rd, Rd * 2, Rd * 2);
    ctx.restore();
    ctx.restore();

    // Upper & lower lensed back-of-disk arcs (Gargantua-style!)
    ctx.strokeStyle = "rgba(255,218,162," + (0.62 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(2.2, U * 0.0065);
    ctx.beginPath(); ctx.ellipse(cx, cy, Rh * 1.42, Rh * 2.15, tilt, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = "rgba(255,165,98," + (0.34 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(1.5, U * 0.004);
    ctx.beginPath(); ctx.ellipse(cx, cy, Rh * 1.62, Rh * 2.48, tilt, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();

    // Pure black Event Horizon shadow
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000000";
    ctx.beginPath(); ctx.arc(cx, cy, Rh, 0, Math.PI * 2); ctx.fill();

    // Crisp glowing photon ring
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(255,244,218," + (0.9 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(1.5, U * 0.003);
    ctx.beginPath(); ctx.arc(cx, cy, Rh * 1.08, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,165,88," + (0.4 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(3, U * 0.009);
    ctx.beginPath(); ctx.arc(cx, cy, Rh * 1.15, 0, Math.PI * 2); ctx.stroke();

    // Soft multi-layered front ribbon of accretion disk crossing the black hole shadow!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(1, 0.3);
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,142,58," + (0.28 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(8, U * 0.056);
    ctx.beginPath(); ctx.arc(0, 0, Rh * 1.88, 0.14, Math.PI - 0.14); ctx.stroke();
    ctx.strokeStyle = "rgba(255,205,132," + (0.5 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(4, U * 0.026);
    ctx.beginPath(); ctx.arc(0, 0, Rh * 1.72, 0.12, Math.PI - 0.12); ctx.stroke();
    ctx.strokeStyle = "rgba(255,244,218," + (0.76 * em).toFixed(2) + ")";
    ctx.lineWidth = Math.max(2, U * 0.01);
    ctx.beginPath(); ctx.arc(0, 0, Rh * 1.6, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.restore();
  }

  function draw(t) {
    var W = state.W, H = state.H, U = state.U;
    var cx = state.cx, cy = state.cy;

    // 1 single drawImage for entire background + 240 stars!
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    if (state.bgCanvas) ctx.drawImage(state.bgCanvas, 0, 0);
    else { ctx.fillStyle = "#040712"; ctx.fillRect(0, 0, W, H); }

    // Twinkling foreground stars (cached sprites)
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < state.twinkles.length; i++) {
      var tw = state.twinkles[i];
      var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.001 * tw.sp + tw.ph));
      ctx.globalAlpha = a;
      var spr = sprites[tw.key];
      var s = tw.s * state.dpr;
      ctx.drawImage(spr, tw.x * W - s * 0.5, tw.y * H - s * 0.5, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    var m = getMass();
    var stage = state.stage;
    var p = stage < 5 ? clamp(state.phaseT / stageDuration(stage), 0, 1) : 1;
    var baseR = U * 0.115 * (0.76 + (m.radius / 18) * 0.48);
    var starR = baseR;
    if (stage === 1) starR = baseR * lerp(1.0, 2.05, smoothstep(0, 1, p));
    else if (stage === 2) starR = lerp(baseR * 2.05, baseR * 0.18, easeIn(clamp((p - 0.16) / 0.84, 0, 1)));

    // Screen shake during collapse/blast
    var shx = 0, shy = 0;
    if (!state.paused && (state.shake > 0.01 || stage === 2)) {
      var amp = state.shake > 0.01 ? state.shake * U * 0.022 : easeIn(p) * U * 0.008;
      shx = (Math.random() - 0.5) * amp;
      shy = (Math.random() - 0.5) * amp;
    }

    ctx.save();
    ctx.translate(shx, shy);
    if (stage <= 2) drawStarBody(cx, cy, starR, stage, p, t);
    else drawExplosionAndRemnant(cx, cy, t, stage, p);
    ctx.restore();

    // Subtle controlled peak flash using pre-baked sprites (zero whiteout lag!)
    if (state.flash > 0.01) {
      var f = Math.pow(state.flash, 1.4);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(0.42, f * 0.42);
      ctx.fillStyle = isBH() ? "#eadcff" : "#ffe8cc";
      ctx.fillRect(0, 0, W, H);
      var fs = U * (0.55 + (1 - f) * 0.45);
      ctx.globalAlpha = Math.min(0.95, f);
      ctx.drawImage(isBH() ? sprites.haloViol : sprites.haloWarm, cx - fs, cy - fs, fs * 2, fs * 2);
      var fw = W * (0.55 + (1 - f) * 0.35);
      ctx.drawImage(sprites.flare, cx - fw * 0.5, cy - U * 0.045, fw, U * 0.09);
      ctx.globalAlpha = f * 0.7;
      ctx.drawImage(sprites.bokehCyan, cx - W * 0.22 - U * 0.06, cy + H * 0.1 - U * 0.06, U * 0.12, U * 0.12);
      ctx.drawImage(sprites.bokehGold, cx + W * 0.26 - U * 0.05, cy - H * 0.11 - U * 0.05, U * 0.1, U * 0.1);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    // Cached vignette
    if (state.vigCanvas) ctx.drawImage(state.vigCanvas, 0, 0);

    // Clean corner telemetry HUD (clearly showing which mass path is active!)
    ctx.font = "600 " + Math.round(11 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(185,212,250,0.72)";
    ctx.textAlign = "left";
    var pathLabel = isBH() ? "Black Hole Path (Collapsar)" : "Neutron Star Path (Type II)";
    ctx.fillText(STAGES[stage].short + "  \u2022  " + pathLabel, 14 * state.dpr, H - 12 * state.dpr);
    ctx.textAlign = "right";
    ctx.fillText(state.mass + " M\u2609  \u2022  " + state.speed + "x", W - 14 * state.dpr, H - 12 * state.dpr);
  }

  // ---------- TIMING & UI ----------
  function stageDuration(stage) {
    var lifeFactor = clamp(getMass().life / 10, 0.5, 1.8);
    switch (stage) {
      case 0: return 5.5 * lifeFactor;
      case 1: return 6.0 * Math.sqrt(lifeFactor);
      case 2: return 2.4;
      case 3: return 4.2;
      case 4: return 6.0;
      default: return 5.0;
    }
  }

  function simTimeMyr() {
    var m = getMass(), life = m.life;
    if (state.stage === 0) return clamp(state.phaseT / stageDuration(0), 0, 1) * life * 0.9;
    if (state.stage === 1) return life * 0.9 + clamp(state.phaseT / stageDuration(1), 0, 1) * life * 0.09;
    if (state.stage === 2) return life * 0.99 + clamp(state.phaseT / stageDuration(2), 0, 1) * life * 0.01;
    return life;
  }

  function overallProgress() {
    var w = [18, 22, 10, 15, 20, 15], done = 0;
    for (var i = 0; i < state.stage; i++) done += w[i];
    if (state.stage === 5) return 100;
    done += w[state.stage] * clamp(state.phaseT / stageDuration(state.stage), 0, 1);
    return clamp(Math.round(done), 0, 100);
  }

  function currentTemp() {
    var m = getMass();
    if (state.stage === 0) return m.temp;
    if (state.stage === 1) return Math.round(lerp(m.temp * 0.9, 3300, easeOut(state.phaseT / stageDuration(1))));
    if (state.stage === 2) return Math.round(lerp(3300, 90000, easeIn(state.phaseT / stageDuration(2))));
    if (state.stage === 3) return isBH() ? 2000000000 : 1000000000;
    if (state.stage === 4) return Math.round(lerp(260000, 9000, easeOut(state.phaseT / stageDuration(4))));
    return m.remnantType === "ns" ? 1000000 : "n/a (event horizon)";
  }

  function currentRadius() {
    var m = getMass();
    if (state.stage === 0) return m.radius;
    if (state.stage === 1) return Math.round(lerp(m.radius, m.radius * 62, easeOut(state.phaseT / stageDuration(1)))) + " R\u2609";
    if (state.stage === 2) {
      var p2 = clamp(state.phaseT / stageDuration(2), 0, 1);
      return p2 > 0.8 ? (isBH() ? "collapsing to singularity" : "core collapsing (~10 km)") : Math.round(lerp(m.radius * 62, m.radius * 6, easeIn(p2))) + " R\u2609";
    }
    if (state.stage <= 4) return "expanding ejecta";
    return m.remnantType === "ns" ? "~10 km" : "~" + Math.round(state.mass * 3) + " km (horizon)";
  }

  function currentCoreTemp() {
    var m = getMass();
    if (state.stage === 0) return "~" + m.core.toFixed(1) + " \u00D7 10\u2077 K";
    if (state.stage === 1) return "~" + (m.core * 2.4).toFixed(1) + " \u00D7 10\u2078 K";
    if (state.stage === 2) return "~" + (m.core * 20 * (1 + clamp(state.phaseT / stageDuration(2), 0, 1) * 5)).toFixed(0) + " \u00D7 10\u2079 K";
    if (state.stage === 3) return isBH() ? "~200 \u00D7 10\u2079 K (collapsar)" : "~100 \u00D7 10\u2079 K (peak)";
    if (state.stage === 4) return "cooling compact core";
    return m.remnantType === "ns" ? "~10\u2076 K (surface)" : "n/a (black hole)";
  }

  function updateUI() {
    var m = getMass(), st = STAGES[state.stage], prog = overallProgress();
    if (massVal) massVal.textContent = state.mass + " M\u2609";
    if (speedVal) speedVal.textContent = state.speed + "x";
    if (densityVal) densityVal.textContent = Math.round(state.density * 100) + "%";
    if (intensityVal) intensityVal.textContent = Math.round(state.intensity * 100) + "%";

    if (stageBadge) stageBadge.textContent = "Stage " + (state.stage + 1) + " of 6";
    if (stageTitle) stageTitle.textContent = state.stage === 5 ? (isBH() ? "Final Remnant: Black Hole" : "Final Remnant: Neutron Star") : st.name;
    if (stageDesc) {
      stageDesc.textContent = st.desc + (state.stage === 5
        ? (isBH()
          ? " At " + state.mass + " M\u2609, gravity overcame neutron pressure and formed a black hole with relativistic polar jets and a glowing accretion disk."
          : " At " + state.mass + " M\u2609, the core halted at a spinning neutron star (pulsar) sweeping twin radiation beams across the expanding nebula.")
        : "");
    }
    if (overlayStage) overlayStage.textContent = st.short;
    if (overlayTime) overlayTime.textContent = state.stage <= 2 ? "t + " + simTimeMyr().toFixed(2) + " Myr" : "t + " + m.life.toFixed(1) + " Myr (+" + state.sinceExplosion.toFixed(1) + " s)";
    if (progressFill) progressFill.style.width = prog + "%";
    if (progressLabel) progressLabel.textContent = "Progress: " + prog + "%";
    if (progressHint) progressHint.textContent = st.hint;

    if (statMass) statMass.textContent = state.mass + " M\u2609";
    if (statStage) statStage.textContent = st.short;
    var temp = currentTemp();
    if (statTemp) statTemp.textContent = typeof temp === "number" ? fmtNum(Math.round(temp)) + " K" : temp;
    var rad = currentRadius();
    if (statRadius) statRadius.textContent = typeof rad === "number" ? fmtNum(rad) + " R\u2609" : rad;
    if (statCore) statCore.textContent = currentCoreTemp();
    if (statProgress) statProgress.textContent = prog + "%";
    if (statRemnant) statRemnant.textContent = m.remnant + (isBH() ? " (25+ M\u2609 collapsar)" : " (\u22481.4\u20132.2 M\u2609 core)");

    if (startBtn) startBtn.textContent = state.running ? "Restart & Run" : "Start Simulation";
    if (pauseBtn) { pauseBtn.textContent = state.paused ? "Resume" : "Pause"; pauseBtn.disabled = !state.running; pauseBtn.style.opacity = pauseBtn.disabled ? "0.55" : "1"; }
    if (triggerBtn) { triggerBtn.disabled = state.stage >= 2; triggerBtn.style.opacity = triggerBtn.disabled ? "0.55" : "1"; }
    if (soundBtn) { soundBtn.textContent = "Sound: " + (state.sound ? "ON" : "OFF"); soundBtn.setAttribute("aria-pressed", state.sound ? "true" : "false"); }

    if (hint) {
      if (state.running && state.paused) hint.textContent = "Simulation paused. Press Resume to continue.";
      else if (state.stage === 5) hint.textContent = "Complete! Try switching Star mass between 8\u201320 M\u2609 (Neutron star) and 25\u201340 M\u2609 (Black hole).";
      else if (state.stage === 2) hint.textContent = isBH() ? "Massive iron core collapsing past neutron degeneracy toward a black hole..." : "Iron core collapsing toward a neutron star bounce...";
      else if (state.stage >= 3) hint.textContent = isBH() ? "Hypernova / collapsar blast with bipolar gamma-ray jets!" : "Core-collapse supernova expanding into a Crab-like nebula!";
      else hint.textContent = "Tip: Select 8\u201320 M\u2609 for a Neutron Star or 25\u201340 M\u2609 for a Black Hole, then click Trigger Supernova.";
    }
  }

  // ---------- SOUND ----------
  function ensureAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!state.audioCtx) state.audioCtx = new AC();
    if (state.audioCtx.state === "suspended") state.audioCtx.resume().catch(function () {});
    return state.audioCtx;
  }
  function playBoom() {
    if (!state.sound) return;
    var ac = ensureAudio(); if (!ac) return;
    try {
      var now = ac.currentTime;
      var osc = ac.createOscillator(), og = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(isBH() ? 95 : 120, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 1.4);
      og.gain.setValueAtTime(0.001, now);
      og.gain.linearRampToValueAtTime(0.28 * (0.6 + 0.4 * state.intensity), now + 0.04);
      og.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      osc.connect(og); og.connect(ac.destination);
      osc.start(now); osc.stop(now + 1.85);
    } catch (e) {}
  }
  function playChime() {
    if (!state.sound) return;
    var ac = ensureAudio(); if (!ac) return;
    try {
      var now = ac.currentTime, notes = isBH() ? [196, 233.1, 293.7] : [329.6, 392, 523.3];
      for (var i = 0; i < notes.length; i++) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = notes[i];
        g.gain.setValueAtTime(0.0001, now + i * 0.12);
        g.gain.linearRampToValueAtTime(0.055, now + i * 0.12 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.5);
        o.connect(g); g.connect(ac.destination);
        o.start(now + i * 0.12); o.stop(now + i * 0.12 + 1.6);
      }
    } catch (e) {}
  }

  // ---------- CONTROLS ----------
  function setStage(n) {
    state.stage = n;
    state.phaseT = 0;
    if (n === 3) { state.sinceExplosion = 0; spawnExplosion(); playBoom(); }
    else if (n === 5) playChime();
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
    state.stage = 0; state.phaseT = 0; state.running = false; state.paused = false;
    state.sinceExplosion = 0; state.flash = 0; state.shake = 0;
    state.sparks = []; state.streaks = []; state.rings = []; state.jets = [];
    updateUI();
  }
  function startSim() {
    resetSim(true);
    state.running = true; state.paused = false;
    if (state.sound) ensureAudio();
    updateUI();
  }
  function triggerSupernova() {
    if (state.stage >= 2) return;
    state.running = true; state.paused = false;
    if (state.sound) ensureAudio();
    setStage(2);
  }
  function togglePause() {
    if (!state.running) return;
    state.paused = !state.paused;
    updateUI();
  }

  // ---------- LOOP ----------
  function step(ts) {
    if (!state.lastTs) state.lastTs = ts;
    var rawDt = Math.min(0.05, Math.max(0, (ts - state.lastTs) / 1000));
    state.lastTs = ts;
    state.smoothDt = state.smoothDt ? (state.smoothDt * 0.8 + rawDt * 0.2) : rawDt;
    var dt = state.smoothDt;

    if (!state.paused) state.animT += dt * 1000;

    if (state.running && !state.paused) {
      var simDt = dt * state.speed;
      state.phaseT += simDt;
      if (state.stage >= 3) state.sinceExplosion += simDt;
      if (state.stage < 5 && state.phaseT >= stageDuration(state.stage)) {
        setStage(state.stage + 1);
      }
      if (state.stage >= 3) updateParticles(simDt);
    }

    draw(state.animT);

    if (ts - state.lastUI > 120) {
      state.lastUI = ts;
      updateUI();
    }
    state.animId = window.requestAnimationFrame(step);
  }

  function resizeCanvas() {
    var wrap = canvas.parentElement;
    var cssW = clamp(wrap && wrap.clientWidth ? wrap.clientWidth : 960, 280, 1280);
    var ratio = cssW < 640 ? 0.88 : 760 / 1200;
    var cssH = Math.round(cssW * ratio);
    // Smart DPR cap keeps integrated GPUs silky smooth at 60 FPS!
    var lowMem = (navigator.deviceMemory && navigator.deviceMemory <= 4);
    var dpr = Math.min(window.devicePixelRatio || 1, lowMem ? 1.0 : 1.25);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    state.W = canvas.width; state.H = canvas.height;
    state.cx = state.W * 0.5; state.cy = state.H * 0.5;
    state.U = Math.min(state.W, state.H);
    state.dpr = dpr;
    buildBgCache();
  }

  function bind() {
    if (massSel) massSel.addEventListener("change", function () {
      var next = parseInt(massSel.value, 10);
      state.mass = MASS_DATA[next] ? next : 20;
      var wasRunning = state.running;
      resetSim(true);
      if (wasRunning) { state.running = true; state.paused = false; }
      updateUI();
    });
    if (speedSel) speedSel.addEventListener("change", function () { state.speed = parseFloat(speedSel.value) || 1; updateUI(); });
    if (densityRange) densityRange.addEventListener("input", function () { state.density = clamp((parseInt(densityRange.value, 10) || 70) / 100, 0.2, 1); if (densityVal) densityVal.textContent = Math.round(state.density * 100) + "%"; });
    if (intensityRange) intensityRange.addEventListener("input", function () { state.intensity = clamp((parseInt(intensityRange.value, 10) || 75) / 100, 0.3, 1); if (intensityVal) intensityVal.textContent = Math.round(state.intensity * 100) + "%"; });
    if (startBtn) startBtn.addEventListener("click", startSim);
    if (triggerBtn) triggerBtn.addEventListener("click", triggerSupernova);
    if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
    if (resetBtn) resetBtn.addEventListener("click", function () { resetSim(true); });
    if (soundBtn) soundBtn.addEventListener("click", function () { state.sound = !state.sound; if (state.sound) ensureAudio(); updateUI(); });

    document.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName : "";
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.code === "Space" || e.key === " ") {
        if (tag === "BUTTON") return;
        e.preventDefault();
        if (!state.running || state.stage >= 5) startSim(); else togglePause();
      } else if (e.key === "s" || e.key === "S") startSim();
      else if (e.key === "r" || e.key === "R") resetSim(true);
      else if (e.key === "p" || e.key === "P") togglePause();
    });

    var rt = null;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resizeCanvas, 120); });
    document.addEventListener("visibilitychange", function () { state.lastTs = 0; });
  }

  function init() {
    loadAssets();
    buildSprites();
    buildTwinkles();
    resizeCanvas();
    bind();
    resetSim(true);
    state.animId = window.requestAnimationFrame(step);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
