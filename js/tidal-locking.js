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
      planet: {
        name: "Earth", radiusKm: 6371, tex: "earth",
        atmColor: [110, 185, 255], atmGlow: "rgba(95,180,255,0.42)",
        haloInner: "rgba(105,190,255,0.34)", haloOuter: "rgba(40,100,220,0)",
        specStrength: 0.58, hasClouds: true, hasNightLights: true, ring: false,
        bulgeColor: [105, 200, 255]
      },
      moon: {
        name: "Moon", radiusKm: 1737.4, tex: "moon",
        atmColor: null, earthshine: [95, 130, 190],
        bulgeColor: [255, 175, 115]
      },
      distanceKm: 384400,
      orbPeriod: 27.321661,
      rotPeriod: 27.321661,
      locked: true,
      mutual: false,
      baryRatio: 0.012,
      descLocked: "The Moon's rotation period equals its orbital period (about 27.3 days). Because it turns once for every orbit, the same hemisphere always faces Earth. The red marker stays pointed toward Earth.",
      nearNote: "Faces Earth all the time when locked. Rich in dark basaltic maria such as Mare Imbrium and Mare Tranquillitatis.",
      farNote: "Faces away from Earth. Heavily cratered bright highlands with very few dark maria — still bathed in sunlight every lunar day."
    },
    "pluto-charon": {
      name: "Pluto & Charon",
      planet: {
        name: "Pluto", radiusKm: 1188.3, tex: "pluto",
        atmColor: [165, 205, 240], atmGlow: "rgba(165,205,245,0.22)",
        haloInner: "rgba(165,205,245,0.18)", haloOuter: "rgba(70,110,170,0)",
        specStrength: 0.08, hasClouds: false, hasNightLights: false, ring: false,
        bulgeColor: [235, 195, 155]
      },
      moon: {
        name: "Charon", radiusKm: 606, tex: "charon",
        atmColor: null, earthshine: [120, 110, 120],
        bulgeColor: [215, 175, 155]
      },
      distanceKm: 19591,
      orbPeriod: 6.38723,
      rotPeriod: 6.38723,
      locked: true,
      mutual: true,
      baryRatio: 0.145,
      descLocked: "Pluto and Charon are mutually tidally locked. Each takes 6.39 days to rotate and 6.39 days to orbit their shared barycenter in space outside Pluto, keeping the same faces permanently turned toward each other.",
      nearNote: "Faces Pluto all the time. In this mutual lock, Pluto's bright heart hangs motionless in Charon's sky.",
      farNote: "Faces away from Pluto. Like Earth's Moon, it receives sunlight during its 6.4-day cycle."
    },
    "jupiter-europa": {
      name: "Jupiter & Europa",
      planet: {
        name: "Jupiter", radiusKm: 69911, tex: "jupiter",
        atmColor: [255, 215, 165], atmGlow: "rgba(255,210,155,0.3)",
        haloInner: "rgba(255,205,145,0.26)", haloOuter: "rgba(160,100,60,0)",
        specStrength: 0.06, hasClouds: false, hasNightLights: false, ring: true,
        bulgeColor: [255, 200, 130]
      },
      moon: {
        name: "Europa", radiusKm: 1560.8, tex: "europa",
        atmColor: [185, 225, 255], earthshine: [155, 130, 100],
        bulgeColor: [155, 220, 255]
      },
      distanceKm: 670900,
      orbPeriod: 3.551181,
      rotPeriod: 3.551181,
      locked: true,
      mutual: false,
      baryRatio: 0.0,
      descLocked: "Europa is tidally locked to Jupiter. It rotates once every 3.55 days — the exact length of its orbit — while massive tidal flexing keeps a global saltwater ocean warm beneath its cracked icy shell.",
      nearNote: "Faces Jupiter all the time when locked. Giant banded Jupiter looms ~24× wider than our Moon appears from Earth.",
      farNote: "Faces away from Jupiter. Crisscrossed by reddish-brown tectonic ridges called lineae over bright water ice."
    }
  };

  // --- STATE ---
  var state = {
    systemKey: "earth-moon",
    rotPeriod: 27.321661,
    orbPeriod: 27.321661,
    orbitAngle: -Math.PI / 2,
    spinAngle: Math.PI / 2,
    planetSpin: 0,
    cloudSpin: 0,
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
    smoothDt: 0,
    acc: 0,
    stars: [],
    meteors: [],
    trail: [],
    dpr: 1,
    W: 0, H: 0,
    sideDirty: true,
    lastSideKey: ""
  };

  var BASE_DAYS_PER_SEC = 4.0;
  var SUN_DIR = norm3(-0.78, -0.24, 0.57); // Consistent light direction (upper-left-front)

  function norm3(x, y, z) {
    var l = Math.sqrt(x * x + y * y + z * z) || 1;
    return [x / l, y / l, z / l];
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function fmt(n, d) { return Number(n).toFixed(d == null ? 2 : d); }
  function fmtKm(km) { return Math.round(km).toLocaleString("en-US") + " km"; }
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

  // --- OPTIONAL BACKGROUND PHOTO ---
  var bgPhoto = null;
  var bgPhotoReady = false;
  (function loadBg() {
    if (typeof Image !== "function") return;
    var im = new Image();
    im.onload = function () { bgPhotoReady = (im.naturalWidth > 0); };
    im.onerror = function () { bgPhotoReady = false; };
    im.src = "../images/supernova/bg-space.webp";
    bgPhoto = im;
  })();

  // --- SEEDED 3D SEAMLESS NOISE (zero seams, zero polar pinch!) ---
  function hash3(ix, iy, iz) {
    var h = ix * 374761393 + iy * 668265263 + iz * 2147483647;
    h = (h ^ (h >> 13)) * 1274126177;
    h = h ^ (h >> 16);
    return (h >>> 0) / 4294967296;
  }
  function vnoise3(x, y, z) {
    var ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    var fx = x - ix, fy = y - iy, fz = z - iz;
    var ux = fx * fx * (3 - 2 * fx);
    var uy = fy * fy * (3 - 2 * fy);
    var uz = fz * fz * (3 - 2 * fz);
    var c000 = hash3(ix, iy, iz), c100 = hash3(ix + 1, iy, iz);
    var c010 = hash3(ix, iy + 1, iz), c110 = hash3(ix + 1, iy + 1, iz);
    var c001 = hash3(ix, iy, iz + 1), c101 = hash3(ix + 1, iy, iz + 1);
    var c011 = hash3(ix, iy + 1, iz + 1), c111 = hash3(ix + 1, iy + 1, iz + 1);
    var x00 = c000 + (c100 - c000) * ux;
    var x10 = c010 + (c110 - c010) * ux;
    var x01 = c001 + (c101 - c001) * ux;
    var x11 = c011 + (c111 - c011) * ux;
    var y0 = x00 + (x10 - x00) * uy;
    var y1 = x01 + (x11 - x01) * uy;
    return y0 + (y1 - y0) * uz;
  }
  function fbm3(x, y, z, octaves) {
    var v = 0, a = 0.5, f = 1, norm = 0;
    for (var i = 0; i < octaves; i++) {
      v += vnoise3(x * f, y * f, z * f) * a;
      norm += a;
      f *= 2.04;
      a *= 0.5;
    }
    return v / norm;
  }
  function rngMake(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // --- TEXTURE BANK (equirectangular RGB / alpha maps, baked lazily once) ---
  var TEX_W = 288, TEX_H = 144;
  var texBank = {};

  function getTexture(name) {
    if (texBank[name]) return texBank[name];
    var data = bakeTexture(name);
    texBank[name] = data;
    return data;
  }

  function unitFromUV(u, v) {
    var lon = (u - 0.5) * Math.PI * 2; // u=0.5 -> lon=0 (+z, near side center)
    var lat = (0.5 - v) * Math.PI;     // v=0 -> +PI/2 (north pole)
    var cl = Math.cos(lat);
    return [Math.sin(lon) * cl, Math.sin(lat), Math.cos(lon) * cl, lon, lat];
  }

  function bakeTexture(name) {
    var len = TEX_W * TEX_H;
    var rArr = new Uint8Array(len);
    var gArr = new Uint8Array(len);
    var bArr = new Uint8Array(len);
    var aux = new Uint8Array(len); // Earth: specular(ocean)/lights, Moon: height, Clouds: alpha

    var idx = 0, x, y, u, v, vec, nx, ny, nz, lon, lat;

    // Pre-generate crater & feature lists deterministically for rocky bodies
    var craters = [];
    if (name === "moon" || name === "charon") {
      var rnd = rngMake(name === "moon" ? 19690720 : 20150714);
      var count = name === "moon" ? 155 : 95;
      for (var ci = 0; ci < count; ci++) {
        // Moon far side (|lon| > PI/2) gets heavier cratering
        var clon = (rnd() - 0.5) * Math.PI * 2;
        if (name === "moon" && ci > 45 && Math.abs(clon) < 1.15 && rnd() < 0.55) {
          clon = clon < 0 ? clon - Math.PI : clon + Math.PI;
          clon = normalizeAngle(clon);
        }
        var clat = Math.asin(rnd() * 1.88 - 0.94);
        var cl2 = Math.cos(clat);
        craters.push({
          x: Math.sin(clon) * cl2,
          y: Math.sin(clat),
          z: Math.cos(clon) * cl2,
          rad: 0.045 + Math.pow(rnd(), 2.8) * 0.24,
          depth: 0.45 + rnd() * 0.55,
          rays: (name === "moon" && ci < 4) ? (0.45 + rnd() * 0.4) : 0
        });
      }
      if (name === "moon") {
        // Iconic Tycho (southern near side) & Copernicus rays
        craters.push({ x: -0.11, y: -0.68, z: 0.72, rad: 0.085, depth: 1.0, rays: 0.95 });
        craters.push({ x: -0.34, y: 0.17, z: 0.92, rad: 0.075, depth: 0.95, rays: 0.75 });
      }
    }

    var maria = [
      // Realistic near-side lunar maria (centered near lon=0 -> +z)
      { lon: -0.58, lat: 0.30, rx: 0.62, ry: 0.46, dark: 0.90 }, // Oceanus Procellarum
      { lon: -0.26, lat: 0.52, rx: 0.36, ry: 0.29, dark: 0.95 }, // Mare Imbrium
      { lon:  0.29, lat: 0.46, rx: 0.26, ry: 0.24, dark: 0.90 }, // Mare Serenitatis
      { lon:  0.52, lat: 0.15, rx: 0.30, ry: 0.22, dark: 0.88 }, // Mare Tranquillitatis
      { lon:  0.86, lat: 0.28, rx: 0.18, ry: 0.16, dark: 0.92 }, // Mare Crisium
      { lon: -0.22, lat: -0.35, rx: 0.30, ry: 0.24, dark: 0.84 }, // Mare Nubium
      { lon: -0.62, lat: -0.40, rx: 0.24, ry: 0.19, dark: 0.78 }, // Mare Humorum
      { lon:  0.72, lat: -0.12, rx: 0.22, ry: 0.18, dark: 0.80 }, // Mare Fecunditatis
      // Tiny far-side maria
      { lon:  2.58, lat: 0.48, rx: 0.16, ry: 0.14, dark: 0.72 }, // Mare Moscoviense
      { lon: -2.28, lat: -0.18, rx: 0.26, ry: 0.24, dark: 0.38 } // South Pole-Aitken basin tint
    ];

    var lineae = [];
    if (name === "europa") {
      var er = rngMake(16100108);
      for (var li = 0; li < 28; li++) {
        var axis = norm3(er() - 0.5, er() - 0.5, er() - 0.5);
        lineae.push({ ax: axis[0], ay: axis[1], az: axis[2], w: 0.008 + er() * 0.017, s: 0.35 + er() * 0.65, ph: er() * 6.28 });
      }
    }

    for (y = 0; y < TEX_H; y++) {
      v = (y + 0.5) / TEX_H;
      for (x = 0; x < TEX_W; x++) {
        u = (x + 0.5) / TEX_W;
        vec = unitFromUV(u, v);
        nx = vec[0]; ny = vec[1]; nz = vec[2]; lon = vec[3]; lat = vec[4];
        var rr = 0, gg = 0, bb = 0, aa = 0;

        if (name === "earth") {
          var n1 = fbm3(nx * 2.1 + 3.1, ny * 2.1 - 1.4, nz * 2.1 + 0.7, 5);
          var n2 = fbm3(nx * 4.8 - 2.2, ny * 4.8 + 1.1, nz * 4.8 - 0.4, 3);
          var h = n1 * 0.8 + n2 * 0.2 + Math.sin(lat * 2.2) * 0.04;
          var absLat = Math.abs(ny);
          var ice = smoothstep(0.76, 0.90, absLat + (n2 - 0.5) * 0.16);
          var seaLevel = 0.505;
          if (ice > 0.6) {
            rr = lerp(195, 240, ice); gg = lerp(212, 246, ice); bb = lerp(228, 252, ice);
            aa = 25;
          } else if (h < seaLevel) {
            var depth = clamp((seaLevel - h) / 0.28, 0, 1);
            var shelf = smoothstep(0.0, 0.18, 1 - depth);
            rr = lerp(8, 24, shelf);
            gg = lerp(34, 112, shelf);
            bb = lerp(88, 172, shelf);
            aa = 240; // shiny ocean specular!
          } else {
            var elev = clamp((h - seaLevel) / 0.28, 0, 1);
            var moisture = fbm3(nx * 2.6 + 8.3, ny * 2.6 - 5.1, nz * 2.6 + 2.2, 3);
            var arid = smoothstep(0.18, 0.55, absLat) * (1 - smoothstep(0.55, 0.74, absLat)) * smoothstep(0.40, 0.65, 1 - moisture);
            // green forest -> desert tan -> rocky alpine -> snow peaks
            rr = lerp(42, 186, arid);
            gg = lerp(108, 160, arid);
            bb = lerp(48, 102, arid);
            var mtn = smoothstep(0.48, 0.85, elev);
            rr = lerp(rr, 132, mtn); gg = lerp(gg, 122, mtn); bb = lerp(bb, 112, mtn);
            var snow = smoothstep(0.76, 0.94, elev);
            rr = lerp(rr, 232, snow); gg = lerp(gg, 238, snow); bb = lerp(bb, 244, snow);
            // Coastal / low-mid-lat city lights mask stored in lower nibble (encoded: <128 = land light strength)
            var coast = 1 - smoothstep(0.0, 0.10, elev);
            var cityNoise = fbm3(nx * 14.0, ny * 14.0, nz * 14.0, 2);
            var pop = coast * (1 - ice) * (1 - smoothstep(0.66, 0.80, absLat)) * smoothstep(0.54, 0.82, cityNoise);
            aa = Math.round(pop * 120);
          }
          if (ice > 0.05 && ice <= 0.6) {
            var tIce = ice / 0.6;
            rr = lerp(rr, 236, tIce); gg = lerp(gg, 243, tIce); bb = lerp(bb, 250, tIce);
          }
        } else if (name === "clouds") {
          var swirl = fbm3(nx * 1.9 + 5.2, ny * 2.5, nz * 1.9 - 3.4, 3);
          var c = fbm3(nx * 3.1 + swirl * 1.4, ny * 4.2 + swirl * 0.6, nz * 3.1 - swirl * 1.2, 4);
          var alpha = smoothstep(0.49, 0.78, c);
          rr = 242; gg = 246; bb = 255;
          aa = Math.round(alpha * 215);
        } else if (name === "moon") {
          var base = fbm3(nx * 3.8 + 1.2, ny * 3.8 - 2.3, nz * 3.8 + 4.1, 4);
          var fine = fbm3(nx * 11.5, ny * 11.5, nz * 11.5, 3);
          var lum = 152 + (base - 0.5) * 56 + (fine - 0.5) * 28;
          var height = base * 0.65 + fine * 0.35;
          var mMask = 0;
          for (var mi = 0; mi < maria.length; mi++) {
            var mr = maria[mi];
            var dl = normalizeAngle(lon - mr.lon);
            var da = lat - mr.lat;
            var dist = Math.sqrt((dl / mr.rx) * (dl / mr.rx) + (da / mr.ry) * (da / mr.ry));
            var warp = (base - 0.5) * 0.42;
            var mk = 1 - smoothstep(0.55, 1.08, dist + warp);
            mMask = Math.max(mMask, mk * mr.dark);
          }
          lum = lerp(lum, 66 + (fine - 0.5) * 18, mMask);
          height -= mMask * 0.28;
          var rayBoost = 0;
          for (var k = 0; k < craters.length; k++) {
            var cr = craters[k];
            var dot = nx * cr.x + ny * cr.y + nz * cr.z;
            var ang = Math.acos(clamp(dot, -1, 1));
            if (ang < cr.rad * 1.45) {
              var q = ang / cr.rad;
              if (q < 1.0) {
                var bowl = -(1 - q * q) * 0.36 * cr.depth;
                height += bowl;
                lum -= (1 - q * q) * 22 * cr.depth;
              } else {
                var rim = Math.exp(-Math.pow((q - 1.05) / 0.21, 2)) * 0.16 * cr.depth;
                height += rim;
                lum += rim * 76;
              }
            }
            if (cr.rays > 0 && ang > cr.rad && ang < cr.rad * 5.2) {
              var rq = (ang - cr.rad) / (cr.rad * 4.2);
              var sp = Math.abs(Math.sin(Math.atan2(ny - cr.y, nx - cr.x) * 7.0 + fine * 3.0));
              rayBoost += (1 - rq) * (1 - rq) * Math.pow(sp, 4) * cr.rays * 42;
            }
          }
          lum = clamp(lum + rayBoost, 34, 240);
          rr = lum * 0.99; gg = lum * 0.99; bb = lum * 1.03;
          aa = Math.round(clamp(height * 180, 0, 255));
        } else if (name === "charon") {
          var cb = fbm3(nx * 4.2 - 3.1, ny * 4.2 + 2.1, nz * 4.2, 4);
          var cf = fbm3(nx * 10.5, ny * 10.5, nz * 10.5, 3);
          var clum = 148 + (cb - 0.5) * 48 + (cf - 0.5) * 24;
          var ch = cb * 0.7 + cf * 0.3;
          // Equatorial Serenity Chasma fracture
          var canyon = Math.exp(-Math.pow((ny - Math.sin(lon * 2.0) * 0.08) / 0.032, 2));
          ch -= canyon * 0.35; clum -= canyon * 48;
          for (var ck = 0; ck < craters.length; ck++) {
            var ccr = craters[ck];
            var cd = Math.acos(clamp(nx * ccr.x + ny * ccr.y + nz * ccr.z, -1, 1));
            if (cd < ccr.rad * 1.35) {
              var cq = cd / ccr.rad;
              if (cq < 1) { ch -= (1 - cq * cq) * 0.28 * ccr.depth; clum -= (1 - cq * cq) * 18; }
              else { var crim = Math.exp(-Math.pow((cq - 1.04) / 0.16, 2)); ch += crim * 0.16; clum += crim * 26; }
            }
          }
          clum = clamp(clum, 40, 225);
          // Mordor Macula reddish north polar cap
          var cap = smoothstep(0.56, 0.86, ny + (cb - 0.5) * 0.24);
          rr = lerp(clum * 0.96, 118, cap);
          gg = lerp(clum * 0.97, 74, cap);
          bb = lerp(clum * 1.02, 58, cap);
          aa = Math.round(clamp(ch * 180, 0, 255));
        } else if (name === "jupiter") {
          var turb = fbm3(nx * 5.0 + 1.1, ny * 11.0, nz * 5.0 - 0.7, 4);
          var latW = ny + (turb - 0.5) * 0.085 + Math.sin(lon * 3 + turb * 4) * 0.015;
          var band1 = Math.sin(latW * 26.0);
          var band2 = Math.cos(latW * 13.0 + 0.8);
          var t = clamp(0.5 + 0.34 * band1 + 0.22 * band2 + (turb - 0.5) * 0.22, 0, 1);
          // Cream zone -> ochre belt -> rust-brown belt
          rr = lerp(142, 240, t);
          gg = lerp(92, 224, t);
          bb = lerp(64, 194, t);
          // Dark equatorial belts
          var belt = Math.exp(-Math.pow((Math.abs(latW) - 0.24) / 0.075, 2));
          rr = lerp(rr, 148, belt * 0.55); gg = lerp(gg, 86, belt * 0.55); bb = lerp(bb, 56, belt * 0.55);
          // Polar dusk darkening
          var pole = smoothstep(0.62, 0.96, Math.abs(ny));
          rr = lerp(rr, 112, pole * 0.65); gg = lerp(gg, 102, pole * 0.65); bb = lerp(bb, 98, pole * 0.65);
          // Great Red Spot at south latitude -0.34, front side lon 0.35
          var gdL = normalizeAngle(lon - 0.35) / 0.31;
          var gdA = (lat + 0.34) / 0.145;
          var grd = gdL * gdL + gdA * gdA;
          if (grd < 1.35) {
            var gm = 1 - smoothstep(0.45, 1.25, grd);
            var swirlG = Math.sin(Math.sqrt(grd) * 10 - Math.atan2(gdA, gdL)) * 0.5 + 0.5;
            rr = lerp(rr, lerp(186, 224, swirlG), gm * 0.92);
            gg = lerp(gg, lerp(76, 118, swirlG), gm * 0.92);
            bb = lerp(bb, lerp(52, 74, swirlG), gm * 0.92);
          }
          aa = 15;
        } else if (name === "europa") {
          var eb = fbm3(nx * 3.5 + 2.4, ny * 3.5 - 1.2, nz * 3.5, 4);
          var ef = fbm3(nx * 9.0, ny * 9.0, nz * 9.0, 3);
          rr = lerp(196, 238, eb);
          gg = lerp(192, 232, eb);
          bb = lerp(188, 226, eb);
          // Subtle blue-white icy frost + chaos terrain patches
          var chaos = smoothstep(0.56, 0.78, fbm3(nx * 4.5 - 4, ny * 4.5, nz * 4.5 + 2, 3));
          rr = lerp(rr, 178, chaos * 0.6); gg = lerp(gg, 134, chaos * 0.6); bb = lerp(bb, 108, chaos * 0.6);
          var lin = 0;
          for (var li2 = 0; li2 < lineae.length; li2++) {
            var ln = lineae[li2];
            var dp = Math.abs(nx * ln.ax + ny * ln.ay + nz * ln.az + (ef - 0.5) * 0.032);
            if (dp < ln.w) {
              var ls = 1 - dp / ln.w;
              lin = Math.max(lin, ls * ls * ln.s);
            }
          }
          rr = lerp(rr, 146, lin * 0.85);
          gg = lerp(gg, 92, lin * 0.85);
          bb = lerp(bb, 68, lin * 0.85);
          aa = 60;
        } else if (name === "pluto") {
          var pb = fbm3(nx * 2.8 - 1.5, ny * 2.8 + 0.8, nz * 2.8, 4);
          var pf = fbm3(nx * 8.2, ny * 8.2, nz * 8.2, 3);
          // Warm ochre highlands -> dark reddish-brown Cthulhu tholins
          var tholin = smoothstep(0.32, 0.72, pb + (ny < 0.15 ? 0.12 : -0.08));
          rr = lerp(224, 128, tholin);
          gg = lerp(192, 82, tholin);
          bb = lerp(156, 62, tholin);
          // Bright iconic Tombaugh Regio heart on the near side (lon ≈ 0)
          var hl1 = (normalizeAngle(lon + 0.12)) / 0.36;
          var ha1 = (lat - 0.04) / 0.34;
          var hl2 = (normalizeAngle(lon - 0.22)) / 0.30;
          var ha2 = (lat - 0.06) / 0.32;
          var heart = Math.max(
            1 - smoothstep(0.42, 1.02, hl1 * hl1 + ha1 * ha1 + (pf - 0.5) * 0.25),
            1 - smoothstep(0.42, 1.02, hl2 * hl2 + ha2 * ha2 + (pf - 0.5) * 0.25)
          );
          var botH = 1 - smoothstep(0.28, 0.85, Math.pow((normalizeAngle(lon - 0.03)) / 0.24, 2) + Math.pow((lat + 0.22) / 0.22, 2));
          var hMask = clamp(Math.max(heart, botH * 0.92), 0, 1);
          rr = lerp(rr, 244, hMask * 0.94);
          gg = lerp(gg, 232, hMask * 0.94);
          bb = lerp(bb, 212, hMask * 0.94);
          aa = 18;
        }

        rArr[idx] = clamp(Math.round(rr), 0, 255);
        gArr[idx] = clamp(Math.round(gg), 0, 255);
        bArr[idx] = clamp(Math.round(bb), 0, 255);
        aux[idx] = clamp(Math.round(aa), 0, 255);
        idx++;
      }
    }
    return { w: TEX_W, h: TEX_H, r: rArr, g: gArr, b: bArr, aux: aux };
  }

  // --- FAST REAL-TIME 3D SPHERE RENDERER ---
  var spherePool = {};
  function getSphereBuf(slot, radius) {
    var r = Math.max(14, Math.min(130, Math.round(radius)));
    var size = r * 2;
    var entry = spherePool[slot];
    if (entry && entry.r === r) return entry;
    var off = document.createElement("canvas");
    off.width = size; off.height = size;
    var octx = off.getContext("2d");
    var img = octx.createImageData(size, size);
    var u32 = new Uint32Array(img.data.buffer);
    // Precompute sphere pixel normals & coverage mask (zero sqrt per pixel per frame!)
    var nLen = 0;
    var xs = [], ys = [], nxs = [], nys = [], nzs = [], alphas = [];
    for (var py = 0; py < size; py++) {
      var dy = (py + 0.5 - r) / r;
      for (var px = 0; px < size; px++) {
        var dx = (px + 0.5 - r) / r;
        var d2 = dx * dx + dy * dy;
        if (d2 <= 1.03) {
          var dist = Math.sqrt(d2);
          var aa = dist <= 0.985 ? 255 : Math.round(clamp((1.015 - dist) / 0.03, 0, 1) * 255);
          if (aa > 0) {
            var nd = d2 >= 1 ? 0 : Math.sqrt(1 - d2);
            xs.push(py * size + px);
            nxs.push(dx);
            nys.push(-dy); // +y is north up
            nzs.push(nd);
            alphas.push(aa);
            nLen++;
          }
        }
      }
    }
    entry = {
      r: r, size: size, canvas: off, ctx: octx, img: img, u32: u32,
      count: nLen,
      pix: new Int32Array(xs),
      nx: new Float32Array(nxs),
      ny: new Float32Array(nys),
      nz: new Float32Array(nzs),
      aa: new Uint8Array(alphas)
    };
    spherePool[slot] = entry;
    return entry;
  }

  function drawSphere3D(targetCtx, cx, cy, drawR, texName, opts, slot) {
    var tex = getTexture(texName);
    var clouds = opts.cloudsTex ? getTexture(opts.cloudsTex) : null;
    var buf = getSphereBuf(slot, Math.min(drawR, 128));
    var tw = tex.w, th = tex.h;
    var tr = tex.r, tg = tex.g, tb = tex.b, ta = tex.aux;
    var yaw = opts.yaw || 0;
    var cloudYaw = opts.cloudYaw || 0;
    var sinY = Math.sin(yaw), cosY = Math.cos(yaw);
    var sinC = Math.sin(cloudYaw), cosC = Math.cos(cloudYaw);
    var tilt = opts.tilt || 0;
    var sinT = Math.sin(tilt), cosT = Math.cos(tilt);
    var ldir = opts.lightDir || SUN_DIR;
    var lx = ldir[0], ly = -ldir[1], lz = ldir[2]; // flip y because +ny is up
    var ambient = opts.ambient != null ? opts.ambient : 0.09;
    var atm = opts.atmColor;
    var eshine = opts.earthshine;
    var specStr = opts.specStrength || 0;
    var eclipse = opts.eclipse || 0;
    var nightLights = !!opts.hasNightLights;
    var u32 = buf.u32;
    var cnt = buf.count;
    var inv2Pi = 0.5 / Math.PI;
    var invPi = 1 / Math.PI;
    var markerLon = opts.markerLon;
    var showFarMark = opts.showFarMark;

    // Blinn-Phong half-vector toward camera (0,0,1)
    var hx = lx, hy = ly, hz = lz + 1;
    var hl = Math.sqrt(hx * hx + hy * hy + hz * hz) || 1;
    hx /= hl; hy /= hl; hz /= hl;

    for (var i = 0; i < cnt; i++) {
      var sx = buf.nx[i], sy = buf.ny[i], sz = buf.nz[i];

      // Tilt around X axis slightly for realistic 3D axial obliquity
      var ty = sy * cosT - sz * sinT;
      var tz = sy * sinT + sz * cosT;

      // Rotate around Y axis by yaw
      var rx = sx * cosY + tz * sinY;
      var rz = -sx * sinY + tz * cosY;

      var lon = Math.atan2(rx, rz); // [-PI, PI]
      var lat = Math.asin(clamp(ty, -1, 1));
      var u = (lon * inv2Pi + 0.5);
      var v = (0.5 - lat * invPi);
      var tx = ((u * tw) | 0) % tw; if (tx < 0) tx += tw;
      var tyy = clamp((v * th) | 0, 0, th - 1);
      var tidx = tyy * tw + tx;

      var cr = tr[tidx], cg = tg[tidx], cb = tb[tidx], ca = ta[tidx];

      // Marker painted right onto the 3D rotating surface (no flat pasted stickers!)
      if (markerLon != null) {
        var md = Math.abs(normalizeAngle(lon - markerLon));
        var dlat = Math.abs(lat);
        var mDist = Math.sqrt(md * md + dlat * dlat);
        if (mDist < 0.145) {
          if (mDist < 0.085) { cr = 255; cg = 78; cb = 78; }
          else { cr = 255; cg = 216; cb = 216; }
        } else if (showFarMark) {
          var fd = Math.abs(normalizeAngle(lon - (markerLon + Math.PI)));
          var fDist = Math.sqrt(fd * fd + dlat * dlat);
          if (fDist < 0.105) { cr = 110; cg = 220; cb = 255; }
        }
      }

      // Lambertian diffuse + soft terminator
      var ndl = sx * lx + sy * ly + sz * lz;
      var lit = smoothstep(-0.14, 0.18, ndl);
      var diff = ambient + Math.max(0, ndl) * 0.96 * (1 - eclipse * 0.78);
      if (eclipse > 0.01) {
        // Subtle copper-red umbral eclipse tint
        cr = cr * (1 - eclipse * 0.3) + 190 * eclipse * 0.3;
        cg = cg * (1 - eclipse * 0.55);
        cb = cb * (1 - eclipse * 0.65);
      }

      var rOut = cr * diff;
      var gOut = cg * diff;
      var bOut = cb * diff;

      // Subtle Earthshine fill on dark side of Moon
      if (eshine && ndl < 0.25) {
        var ef = (1 - lit) * 0.16;
        rOut += eshine[0] * ef;
        gOut += eshine[1] * ef;
        bOut += eshine[2] * ef;
      }

      // Earth clouds (drifting slightly faster than ground!)
      if (clouds) {
        var cxR = sx * cosC + tz * sinC;
        var czR = -sx * sinC + tz * cosC;
        var cu = (Math.atan2(cxR, czR) * inv2Pi + 0.5);
        var ctxX = ((cu * clouds.w) | 0) % clouds.w; if (ctxX < 0) ctxX += clouds.w;
        var cidx = tyy * clouds.w + ctxX;
        var cAlpha = clouds.aux[cidx] / 255;
        if (cAlpha > 0.04) {
          var cShade = ambient + Math.max(0, ndl) * 1.05;
          rOut = rOut * (1 - cAlpha) + 245 * cShade * cAlpha;
          gOut = gOut * (1 - cAlpha) + 248 * cShade * cAlpha;
          bOut = bOut * (1 - cAlpha) + 255 * cShade * cAlpha;
        }
      }

      // Ocean specular glint on Earth
      if (specStr > 0 && ca > 180 && ndl > 0.02) {
        var ndh = Math.max(0, sx * hx + sy * hy + sz * hz);
        var spec = Math.pow(ndh, 22) * specStr * lit;
        rOut += 220 * spec;
        gOut += 238 * spec;
        bOut += 255 * spec;
      }

      // Night-side city lights on Earth
      if (nightLights && ca > 10 && ca <= 125 && ndl < 0.06) {
        var nf = smoothstep(0.06, -0.22, ndl) * (ca / 120);
        rOut += 255 * nf * 0.95;
        gOut += 196 * nf * 0.85;
        bOut += 108 * nf * 0.55;
      }

      // Rayleigh Fresnel atmosphere scattering on sunlit limb
      if (atm) {
        var fres = Math.pow(1 - clamp(sz, 0, 1), 3.1);
        var atmLit = 0.25 + 0.75 * smoothstep(-0.35, 0.45, ndl);
        var af = fres * atmLit * 0.82;
        rOut += atm[0] * af;
        gOut += atm[1] * af;
        bOut += atm[2] * af;
      }

      var ri = rOut > 255 ? 255 : (rOut < 0 ? 0 : rOut | 0);
      var gi = gOut > 255 ? 255 : (gOut < 0 ? 0 : gOut | 0);
      var bi = bOut > 255 ? 255 : (bOut < 0 ? 0 : bOut | 0);
      // Little-endian ABGR packed uint32
      u32[buf.pix[i]] = (buf.aa[i] << 24) | (bi << 16) | (gi << 8) | ri;
    }

    buf.ctx.putImageData(buf.img, 0, 0);
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = "high";
    targetCtx.drawImage(buf.canvas, cx - drawR, cy - drawR, drawR * 2, drawR * 2);
    targetCtx.restore();
  }

  // --- STARFIELD & SHOOTING STARS ---
  function buildStars() {
    state.stars = [];
    var tints = ["#ffffff", "#d8e9ff", "#b8d6ff", "#ffe9c8", "#ffd7a8", "#e8ddff"];
    for (var i = 0; i < 290; i++) {
      state.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.pow(Math.random(), 2.2) * 1.9 + 0.35,
        a: Math.random() * 0.65 + 0.22,
        tw: Math.random() * 1.8 + 0.45,
        ph: Math.random() * Math.PI * 2,
        color: tints[i % tints.length],
        spike: i < 14
      });
    }
    state.meteors = [];
  }

  function resize() {
    var wrap = canvas.parentElement;
    var cssW = wrap && wrap.clientWidth ? wrap.clientWidth : 960;
    cssW = clamp(cssW, 280, 1600);
    var ratio = cssW < 640 ? 0.95 : 760 / 1200;
    var cssH = Math.round(cssW * ratio);
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    state.dpr = dpr;
    state.W = canvas.width;
    state.H = canvas.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
  }

  // --- MODES & CONTROLS ---
  function setMode(mode) {
    state.mode = mode;
    var s = currentSystem();
    if (mode === "locked") {
      state.rotPeriod = s.orbPeriod;
      state.orbPeriod = s.orbPeriod;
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
    state.orbitAngle = -Math.PI * 0.42;
    state.spinAngle = state.orbitAngle + Math.PI;
    state.simDays = 0;
    state.trail = [];
    state.sideDirty = true;
    state.lockProgress = s.locked ? 1 : 0;
    var maxP = Math.max(20, Math.ceil(s.orbPeriod * 3));
    var minP = Math.max(0.5, s.orbPeriod * 0.2);
    if (rotRange) { rotRange.min = String(minP.toFixed(2)); rotRange.max = String(maxP.toFixed(2)); rotRange.step = s.orbPeriod < 2 ? "0.01" : "0.1"; }
    if (orbRange) { orbRange.min = String(minP.toFixed(2)); orbRange.max = String(maxP.toFixed(2)); orbRange.step = s.orbPeriod < 2 ? "0.01" : "0.1"; }
    if (!keepMode) state.mode = "locked";
    if (state.mode === "locked") {
      state.rotPeriod = s.orbPeriod;
      state.orbPeriod = s.orbPeriod;
      state.spinAngle = state.orbitAngle + Math.PI;
      state.lockProgress = 1;
    } else if (state.mode === "faster") {
      state.orbPeriod = s.orbPeriod;
      state.rotPeriod = s.orbPeriod * 0.55;
    } else if (state.mode === "slower") {
      state.orbPeriod = s.orbPeriod;
      state.rotPeriod = s.orbPeriod * 1.7;
    } else {
      state.rotPeriod = s.rotPeriod;
      state.orbPeriod = s.orbPeriod;
    }
    syncControls();
    updateUI();
  }

  // --- PHYSICS ---
  function getOrbitOmega() { return (Math.PI * 2) / Math.max(0.1, state.orbPeriod); }
  function getRotOmega() { return (Math.PI * 2) / Math.max(0.1, state.rotPeriod); }
  function isLocked() {
    var rel = Math.abs(state.rotPeriod - state.orbPeriod) / Math.max(0.01, state.orbPeriod);
    return rel < 0.025;
  }
  function lockStatus() {
    var ratio = state.rotPeriod / state.orbPeriod;
    if (isLocked()) return "Locked (synchronous)";
    if (ratio < 1) return "Not locked (rotating faster than orbit)";
    return "Not locked (rotating slower than orbit)";
  }
  function faceStatus() {
    if (isLocked()) return "Same hemisphere (near side)";
    var ratio = state.rotPeriod / state.orbPeriod;
    return ratio < 1 ? "Rotating faster — all sides turn to planet" : "Rotating slower — sides drift past planet";
  }
  function currentModeFromPeriods() {
    if (isLocked()) return "locked";
    return state.rotPeriod < state.orbPeriod ? "faster" : "slower";
  }
  function updateLockProgress() {
    var ratio = state.rotPeriod / state.orbPeriod;
    var diff = Math.abs(Math.log(Math.max(0.01, ratio)));
    state.lockProgress = clamp(1 - diff / 0.85, 0, 1);
  }
  function snapToLock() {
    state.rotPeriod = state.orbPeriod;
    state.mode = "locked";
    state.spinAngle = state.orbitAngle + Math.PI;
    state.lockProgress = 1;
    syncControls();
    updateUI();
  }

  function stepSim(dt) {
    var dDays = dt * BASE_DAYS_PER_SEC * state.animSpeed * state.orbitSpeed;
    state.simDays += dDays;

    if (state.autoLock && !isLocked()) {
      var k = 0.25 * dt * state.animSpeed;
      state.rotPeriod = lerp(state.rotPeriod, state.orbPeriod, clamp(k, 0, 1));
      if (Math.abs(state.rotPeriod - state.orbPeriod) / state.orbPeriod < 0.012) {
        state.rotPeriod = state.orbPeriod;
        state.mode = "locked";
        state.spinAngle = state.orbitAngle + Math.PI;
      } else {
        state.mode = currentModeFromPeriods();
      }
      if (rotRange) rotRange.value = String(clamp(state.rotPeriod, parseFloat(rotRange.min), parseFloat(rotRange.max)));
    }

    state.orbitAngle += getOrbitOmega() * dDays;
    state.spinAngle += getRotOmega() * dDays;
    state.planetSpin += dt * (state.systemKey === "pluto-charon" ? getOrbitOmega() * dDays / Math.max(dt, 0.001) : 0.28 * state.animSpeed);
    if (state.systemKey === "pluto-charon") {
      // Pluto mutually locked to Charon!
      state.planetSpin = state.orbitAngle;
    }
    state.cloudSpin += dt * 0.42 * state.animSpeed;

    // Record smooth orbital trail
    state.trail.push(state.orbitAngle);
    if (state.trail.length > 72) state.trail.shift();

    // Occasional faint meteor in deep sky
    if (state.meteors.length < 1 && Math.random() < dt * 0.14) {
      state.meteors.push({
        x: Math.random() * 0.8 + 0.1,
        y: Math.random() * 0.35 + 0.05,
        vx: (Math.random() * 0.28 + 0.18) * (Math.random() < 0.5 ? 1 : -1),
        vy: Math.random() * 0.14 + 0.08,
        life: 0, maxLife: 0.75 + Math.random() * 0.45
      });
    }
    for (var mi = state.meteors.length - 1; mi >= 0; mi--) {
      var mt = state.meteors[mi];
      mt.life += dt;
      mt.x += mt.vx * dt;
      mt.y += mt.vy * dt;
      if (mt.life >= mt.maxLife) state.meteors.splice(mi, 1);
    }

    updateLockProgress();
  }

  // --- DRAW HELPERS ---
  function drawBackground(c, w, h, time) {
    var g = c.createRadialGradient(w * 0.32, h * 0.32, w * 0.04, w * 0.5, h * 0.5, w * 0.85);
    g.addColorStop(0, "#101b36");
    g.addColorStop(0.42, "#070c1c");
    g.addColorStop(0.78, "#03050d");
    g.addColorStop(1, "#010205");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);

    if (bgPhotoReady && bgPhoto) {
      c.save();
      c.globalAlpha = 0.28;
      var sc = Math.max(w / bgPhoto.naturalWidth, h / bgPhoto.naturalHeight) * 1.06;
      var dw = bgPhoto.naturalWidth * sc, dh = bgPhoto.naturalHeight * sc;
      var dx = (w - dw) * 0.5 + Math.sin(time * 0.000018) * w * 0.01;
      var dy = (h - dh) * 0.5 + Math.cos(time * 0.000015) * h * 0.008;
      c.drawImage(bgPhoto, dx, dy, dw, dh);
      c.restore();
    }

    // Subtle Milky Way dust wash
    c.save();
    c.translate(w * 0.5, h * 0.5);
    c.rotate(-0.42);
    c.globalCompositeOperation = "screen";
    var mw = c.createLinearGradient(0, -h * 0.24, 0, h * 0.24);
    mw.addColorStop(0, "rgba(0,0,0,0)");
    mw.addColorStop(0.4, "rgba(90,120,210,0.06)");
    mw.addColorStop(0.5, "rgba(155,140,255,0.085)");
    mw.addColorStop(0.6, "rgba(75,165,245,0.05)");
    mw.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = mw;
    c.fillRect(-w, -h * 0.24, w * 2, h * 0.48);
    c.restore();

    // Distant solar glow on upper-left to telegraph light direction clearly
    c.save();
    c.globalCompositeOperation = "screen";
    var sunG = c.createRadialGradient(w * 0.04, h * 0.14, 0, w * 0.04, h * 0.14, Math.max(w, h) * 0.48);
    sunG.addColorStop(0, "rgba(255,235,190,0.18)");
    sunG.addColorStop(0.28, "rgba(255,190,115,0.065)");
    sunG.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = sunG;
    c.fillRect(0, 0, w, h);
    c.restore();

    // Twinkling multi-colored stars
    c.save();
    for (var i = 0; i < state.stars.length; i++) {
      var s = state.stars[i];
      var tw = 0.65 + 0.35 * Math.sin(time * 0.001 * s.tw + s.ph);
      var sx = s.x * w, sy = s.y * h;
      var sr = s.r * (state.dpr * 0.8);
      c.globalAlpha = s.a * tw;
      c.fillStyle = s.color;
      c.beginPath();
      c.arc(sx, sy, sr, 0, Math.PI * 2);
      c.fill();
      if (s.spike && tw > 0.72) {
        c.globalAlpha = s.a * tw * 0.38;
        c.strokeStyle = s.color;
        c.lineWidth = Math.max(0.7, state.dpr * 0.55);
        var sl = sr * 5.2;
        c.beginPath();
        c.moveTo(sx - sl, sy); c.lineTo(sx + sl, sy);
        c.moveTo(sx, sy - sl); c.lineTo(sx, sy + sl);
        c.stroke();
      }
    }
    // Shooting stars
    for (var mi = 0; mi < state.meteors.length; mi++) {
      var mt = state.meteors[mi];
      var f = mt.life / mt.maxLife;
      var ma = Math.sin(f * Math.PI) * 0.75;
      var mx = mt.x * w, my = mt.y * h;
      var tx = mx - mt.vx * w * 0.075, ty = my - mt.vy * h * 0.075;
      var mg = c.createLinearGradient(mx, my, tx, ty);
      mg.addColorStop(0, "rgba(255,255,255," + ma + ")");
      mg.addColorStop(1, "rgba(130,195,255,0)");
      c.globalAlpha = 1;
      c.strokeStyle = mg;
      c.lineWidth = Math.max(1.2, 1.5 * state.dpr);
      c.lineCap = "round";
      c.beginPath(); c.moveTo(mx, my); c.lineTo(tx, ty); c.stroke();
    }
    c.restore();

    // Soft vignette
    var v = c.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.52)");
    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
  }

  function drawPlanetShadowCone(c, px, py, r, w, h) {
    // Shadow cast AWAY from upper-left Sun direction
    var shAng = Math.atan2(-SUN_DIR[1], -SUN_DIR[0]);
    var len = Math.max(w, h) * 0.65;
    c.save();
    c.translate(px, py);
    c.rotate(shAng);
    var sg = c.createLinearGradient(0, 0, len, 0);
    sg.addColorStop(0, "rgba(2,4,12,0.56)");
    sg.addColorStop(0.45, "rgba(2,4,12,0.28)");
    sg.addColorStop(1, "rgba(2,4,12,0)");
    c.fillStyle = sg;
    c.beginPath();
    c.moveTo(0, -r * 0.96);
    c.lineTo(len, -r * 1.48);
    c.lineTo(len, r * 1.48);
    c.lineTo(0, r * 0.96);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawOrbitTrailAndPath(c, cx, cy, R) {
    // Faint orbital ring
    c.save();
    c.strokeStyle = "rgba(130,175,240,0.18)";
    c.lineWidth = Math.max(1, state.dpr * 1.1);
    c.setLineDash([5 * state.dpr, 9 * state.dpr]);
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);

    // Smooth fading velocity ribbon behind moon
    var tr = state.trail;
    if (tr.length > 2) {
      c.lineCap = "round";
      for (var i = 1; i < tr.length; i++) {
        var frac = i / tr.length;
        c.strokeStyle = "rgba(110,205,255," + (frac * frac * 0.42).toFixed(3) + ")";
        c.lineWidth = Math.max(1, (0.8 + frac * 2.8) * state.dpr);
        c.beginPath();
        c.arc(cx, cy, R, tr[i - 1], tr[i], false);
        c.stroke();
      }
    }

    // Orbit direction chevron
    var a1 = -0.35;
    var ax = cx + Math.cos(a1) * R, ay = cy + Math.sin(a1) * R;
    var tang = a1 + Math.PI / 2;
    c.fillStyle = "rgba(135,210,255,0.58)";
    c.beginPath();
    c.moveTo(ax + Math.cos(tang) * 7 * state.dpr, ay + Math.sin(tang) * 7 * state.dpr);
    c.lineTo(ax + Math.cos(tang + 2.4) * 5.5 * state.dpr, ay + Math.sin(tang + 2.4) * 5.5 * state.dpr);
    c.lineTo(ax + Math.cos(tang - 2.4) * 5.5 * state.dpr, ay + Math.sin(tang - 2.4) * 5.5 * state.dpr);
    c.closePath(); c.fill();
    c.restore();
  }

  function drawTidalBulgeEnvelope(c, cx, cy, r, angleToPartner, rgb, strength, lagRad) {
    c.save();
    c.translate(cx, cy);
    c.rotate(angleToPartner + (lagRad || 0));
    var rx = r * (1.13 + 0.08 * strength);
    var ry = r * (0.94 - 0.025 * strength);
    var colStr = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",";

    var gr = c.createRadialGradient(0, 0, r * 0.72, 0, 0, rx * 1.18);
    gr.addColorStop(0, colStr + "0)");
    gr.addColorStop(0.65, colStr + (0.28 * strength).toFixed(3) + ")");
    gr.addColorStop(1, colStr + "0)");
    c.fillStyle = gr;
    c.beginPath(); c.ellipse(0, 0, rx * 1.16, ry * 1.1, 0, 0, Math.PI * 2); c.fill();

    // Crisp translucent tidal shell rim
    c.strokeStyle = colStr + (0.42 * strength).toFixed(3) + ")";
    c.lineWidth = Math.max(1.1, state.dpr * 1.35);
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.stroke();

    // Subtle bulge axis tick marks on near/far tidal crests
    c.strokeStyle = colStr + "0.28)";
    c.setLineDash([3 * state.dpr, 5 * state.dpr]);
    c.beginPath(); c.moveTo(-rx * 1.18, 0); c.lineTo(rx * 1.18, 0); c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  function drawGravityField(c, x1, y1, x2, y2, time) {
    var dx = x2 - x1, dy = y2 - y1;
    var ang = Math.atan2(dy, dx);
    var dist = Math.sqrt(dx * dx + dy * dy);
    c.save();

    // Subtle curved tidal force arcs above & below axis
    c.strokeStyle = "rgba(255,212,135,0.14)";
    c.lineWidth = Math.max(0.8, state.dpr * 0.9);
    var nx = -Math.sin(ang), ny = Math.cos(ang);
    for (var side = -1; side <= 1; side += 2) {
      var mx = (x1 + x2) * 0.5 + nx * side * dist * 0.14;
      var my = (y1 + y2) * 0.5 + ny * side * dist * 0.14;
      c.beginPath();
      c.moveTo(x1, y1);
      c.quadraticCurveTo(mx, my, x2, y2);
      c.stroke();
    }

    // Center dotted gravity axis
    var lg = c.createLinearGradient(x1, y1, x2, y2);
    lg.addColorStop(0, "rgba(255,215,130,0.45)");
    lg.addColorStop(0.5, "rgba(255,220,150,0.22)");
    lg.addColorStop(1, "rgba(255,175,115,0.45)");
    c.strokeStyle = lg;
    c.lineWidth = Math.max(1, state.dpr * 1.1);
    c.setLineDash([4 * state.dpr, 7 * state.dpr]);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash([]);

    // Animated inward tidal pull pulses traveling along the gravity axis
    for (var k = 0; k < 2; k++) {
      var phase = ((time * 0.00055 + k * 0.5) % 1);
      var f1 = 0.25 + phase * 0.22;
      var f2 = 0.75 - phase * 0.22;
      var pa = Math.sin(phase * Math.PI) * 0.65;
      c.fillStyle = "rgba(255,226,165," + pa.toFixed(3) + ")";
      drawMiniArrow(c, lerp(x1, x2, f1), lerp(y1, y2, f1), ang, 6.2 * state.dpr);
      drawMiniArrow(c, lerp(x1, x2, f2), lerp(y1, y2, f2), ang + Math.PI, 6.2 * state.dpr);
    }

    c.restore();
  }

  function drawMiniArrow(c, x, y, ang, size) {
    c.beginPath();
    c.moveTo(x + Math.cos(ang) * size, y + Math.sin(ang) * size);
    c.lineTo(x - Math.cos(ang - 0.55) * size * 0.9, y - Math.sin(ang - 0.55) * size * 0.9);
    c.lineTo(x - Math.cos(ang + 0.55) * size * 0.9, y - Math.sin(ang + 0.55) * size * 0.9);
    c.closePath();
    c.fill();
  }

  function drawJupiterRing(c, cx, cy, r, frontHalf) {
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.22);
    c.scale(1, 0.24);
    var start = frontHalf ? 0 : Math.PI;
    var end = frontHalf ? Math.PI : Math.PI * 2;
    c.strokeStyle = "rgba(235,208,170,0.16)";
    c.lineWidth = r * 0.22;
    c.beginPath(); c.arc(0, 0, r * 1.48, start, end); c.stroke();
    c.strokeStyle = "rgba(255,235,205,0.22)";
    c.lineWidth = Math.max(1, r * 0.03);
    c.beginPath(); c.arc(0, 0, r * 1.42, start, end); c.stroke();
    c.restore();
  }

  function drawLibrationIndicator(c, cx, cy, r, orbitAngle, spinAngle) {
    var facingPlanet = orbitAngle + Math.PI;
    var delta = normalizeAngle(spinAngle - facingPlanet);
    var arcR = r * 1.56;
    c.save();
    c.strokeStyle = "rgba(120,224,255,0.72)";
    c.lineWidth = Math.max(1.4, 1.5 * state.dpr);
    c.beginPath();
    c.arc(cx, cy, arcR, facingPlanet, facingPlanet + delta, delta < 0);
    c.stroke();

    var deg = delta * 180 / Math.PI;
    var labelX = cx + arcR + 10 * state.dpr;
    var labelY = cy - arcR * 0.28;
    var txt = "libration " + (deg >= 0 ? "+" : "") + deg.toFixed(1) + "\u00B0";
    c.font = "600 " + Math.round(10.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "left"; c.textBaseline = "middle";
    c.fillStyle = "rgba(4,9,22,0.7)";
    var tw = c.measureText(txt).width;
    roundRect(c, labelX - 5 * state.dpr, labelY - 9 * state.dpr, tw + 10 * state.dpr, 18 * state.dpr, 6 * state.dpr);
    c.fill();
    c.fillStyle = "rgba(165,230,255,0.95)";
    c.fillText(txt, labelX, labelY);
    c.restore();
  }

  function drawNearSidePointer(c, cx, cy, r, spinAngle) {
    // Sleek glowing red pointer protruding from the near-side meridian
    var px = cx + Math.cos(spinAngle) * r;
    var py = cy + Math.sin(spinAngle) * r;
    var ex = cx + Math.cos(spinAngle) * (r * 1.46);
    var ey = cy + Math.sin(spinAngle) * (r * 1.46);
    c.save();
    c.strokeStyle = "rgba(255,105,105,0.95)";
    c.lineWidth = Math.max(1.8, r * 0.085);
    c.lineCap = "round";
    c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey); c.stroke();
    c.fillStyle = "#ff7676";
    drawMiniArrow(c, ex, ey, spinAngle, Math.max(5.5, r * 0.26));
    c.fillStyle = "#ffdcdc";
    c.beginPath(); c.arc(px, py, Math.max(2.2, r * 0.11), 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawBodyLabel(c, text, x, y, sub) {
    c.save();
    c.font = "600 " + Math.round(12.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = "center"; c.textBaseline = "top";
    c.shadowColor = "rgba(0,0,0,0.85)";
    c.shadowBlur = 8 * state.dpr;
    c.fillStyle = "rgba(235,244,255,0.95)";
    c.fillText(text, x, y);
    if (sub) {
      c.font = Math.round(10 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
      c.fillStyle = "rgba(170,200,240,0.72)";
      c.fillText(sub, x, y + 15 * state.dpr);
    }
    c.restore();
  }

  // --- MAIN RENDER ---
  function render(time) {
    var w = state.W, h = state.H;
    var c = ctx;
    c.clearRect(0, 0, w, h);

    var sys = currentSystem();
    if (state.view === "earth") {
      drawEarthView(c, w, h, sys, time);
      return;
    }

    drawBackground(c, w, h, time);

    var U = Math.min(w, h);
    var bcx = w * 0.5;
    var bcy = h * 0.50;

    var planetR = U * (sys === SYSTEMS["jupiter-europa"] ? 0.125 : (sys === SYSTEMS["pluto-charon"] ? 0.088 : 0.105));
    var moonR = U * (sys === SYSTEMS["jupiter-europa"] ? 0.042 : (sys === SYSTEMS["pluto-charon"] ? 0.056 : 0.046));
    var orbitSpan = U * (sys === SYSTEMS["jupiter-europa"] ? 0.345 : (sys === SYSTEMS["pluto-charon"] ? 0.29 : 0.325));
    var baryOff = orbitSpan * (sys.baryRatio || 0);
    var planetOrbitR = baryOff;
    var moonOrbitR = orbitSpan - baryOff;

    var orbitAngle = state.orbitAngle;
    var px = bcx - Math.cos(orbitAngle) * planetOrbitR;
    var py = bcy - Math.sin(orbitAngle) * planetOrbitR;
    var mx = bcx + Math.cos(orbitAngle) * moonOrbitR;
    var my = bcy + Math.sin(orbitAngle) * moonOrbitR;

    var librationOffset = 0;
    if (state.showLibration && isLocked()) {
      librationOffset = Math.sin(orbitAngle) * (6.2 * Math.PI / 180);
    }
    var drawSpin = state.spinAngle + librationOffset;

    // Pluto–Charon inner barycenter wobble ring
    if (sys.mutual && planetOrbitR > 4) {
      c.save();
      c.strokeStyle = "rgba(235,195,155,0.25)";
      c.lineWidth = Math.max(1, state.dpr);
      c.setLineDash([3 * state.dpr, 5 * state.dpr]);
      c.beginPath(); c.arc(bcx, bcy, planetOrbitR, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      c.restore();
    }

    drawOrbitTrailAndPath(c, bcx, bcy, moonOrbitR);

    // Real eclipse shadow cone behind planet
    drawPlanetShadowCone(c, px, py, planetR, w, h);

    // Compute whether moon enters planet shadow umbra!
    var shVecX = -SUN_DIR[0], shVecY = -SUN_DIR[1];
    var shLen = Math.hypot(shVecX, shVecY) || 1;
    shVecX /= shLen; shVecY /= shLen;
    var relX = mx - px, relY = my - py;
    var along = relX * shVecX + relY * shVecY;
    var perp = Math.abs(relX * (-shVecY) + relY * shVecX);
    var eclipseAmt = 0;
    if (along > planetR * 0.4) {
      eclipseAmt = 1 - smoothstep(planetR * 0.65, planetR * 1.25, perp);
    }

    // Gravity curves & animated force chevrons
    drawGravityField(c, px, py, mx, my, time);

    // Tidal bulges — lag visibly ahead when spinning faster than orbit!
    var anglePlanetToMoon = Math.atan2(my - py, mx - px);
    var angleMoonToPlanet = anglePlanetToMoon + Math.PI;
    var moonBulgeLag = isLocked() ? 0 : clamp((state.orbPeriod / state.rotPeriod - 1) * 0.28, -0.34, 0.34);
    drawTidalBulgeEnvelope(c, px, py, planetR, anglePlanetToMoon, sys.planet.bulgeColor, 0.9, 0.08);
    drawTidalBulgeEnvelope(c, mx, my, moonR, angleMoonToPlanet, sys.moon.bulgeColor, 0.85, moonBulgeLag);

    // Planet outer atmospheric halo
    c.save();
    c.globalCompositeOperation = "screen";
    var ph = c.createRadialGradient(px, py, planetR * 0.72, px, py, planetR * 1.9);
    ph.addColorStop(0, sys.planet.haloInner);
    ph.addColorStop(0.5, sys.planet.atmGlow.replace(/[\d.]+\)$/, "0.14)"));
    ph.addColorStop(1, sys.planet.haloOuter);
    c.fillStyle = ph;
    c.beginPath(); c.arc(px, py, planetR * 1.9, 0, Math.PI * 2); c.fill();
    c.restore();

    if (sys.planet.ring) drawJupiterRing(c, px, py, planetR, false);

    // 3D rotating textured planet sphere!
    drawSphere3D(c, px, py, planetR, sys.planet.tex, {
      yaw: state.planetSpin,
      cloudYaw: state.cloudSpin,
      cloudsTex: sys.planet.hasClouds ? "clouds" : null,
      tilt: sys === SYSTEMS["earth-moon"] ? 0.22 : (sys === SYSTEMS["pluto-charon"] ? 0.14 : 0.05),
      specStrength: sys.planet.specStrength,
      atmColor: sys.planet.atmColor,
      hasNightLights: sys.planet.hasNightLights,
      ambient: 0.08
    }, "planet");

    if (sys.planet.ring) drawJupiterRing(c, px, py, planetR, true);

    // Pluto–Charon shared barycenter crosshair
    if (sys.mutual) {
      c.save();
      c.strokeStyle = "rgba(255,220,140,0.75)";
      c.lineWidth = Math.max(1, state.dpr);
      var br = 7 * state.dpr;
      c.beginPath();
      c.moveTo(bcx - br, bcy); c.lineTo(bcx + br, bcy);
      c.moveTo(bcx, bcy - br); c.lineTo(bcx, bcy + br);
      c.stroke();
      c.fillStyle = "#ffe09a";
      c.beginPath(); c.arc(bcx, bcy, 2.2 * state.dpr, 0, Math.PI * 2); c.fill();
      c.font = Math.round(9.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
      c.fillStyle = "rgba(255,225,165,0.8)";
      c.textAlign = "center";
      c.fillText("barycenter", bcx, bcy + 14 * state.dpr);
      c.restore();
    }

    drawBodyLabel(c, sys.planet.name, px, py + planetR + 12 * state.dpr);

    // Moon outer glow
    c.save();
    c.globalCompositeOperation = "screen";
    var mg = c.createRadialGradient(mx, my, moonR * 0.65, mx, my, moonR * 1.9);
    mg.addColorStop(0, "rgba(210,228,255,0.18)");
    mg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = mg;
    c.beginPath(); c.arc(mx, my, moonR * 1.9, 0, Math.PI * 2); c.fill();
    c.restore();

    // Note: in our 3D sphere, marker sits at lon = 0 (+z toward viewer) OR let's map marker to equatorial pointer!
    // Using yaw = -(drawSpin) aligns the textured crater/maria hemisphere cleanly to spinAngle!
    drawSphere3D(c, mx, my, moonR, sys.moon.tex, {
      yaw: -drawSpin,
      tilt: 0.08,
      atmColor: sys.moon.atmColor,
      earthshine: sys.moon.earthshine,
      eclipse: eclipseAmt,
      ambient: 0.11
    }, "moon");

    drawNearSidePointer(c, mx, my, moonR, drawSpin);

    // Far side blue tick opposite marker
    var fx = mx + Math.cos(drawSpin + Math.PI) * moonR;
    var fy = my + Math.sin(drawSpin + Math.PI) * moonR;
    c.save();
    c.strokeStyle = "#7ce0ff";
    c.lineWidth = Math.max(1.8, moonR * 0.08);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(fx, fy);
    c.lineTo(mx + Math.cos(drawSpin + Math.PI) * (moonR * 1.24), my + Math.sin(drawSpin + Math.PI) * (moonR * 1.24));
    c.stroke();
    c.restore();

    drawBodyLabel(c, sys.moon.name, mx, my + moonR + 11 * state.dpr, eclipseAmt > 0.35 ? "in shadow" : "");

    if (state.showLibration) {
      drawLibrationIndicator(c, mx, my, moonR, orbitAngle, drawSpin);
    }

    // Status pill bottom center
    c.save();
    var locked = isLocked();
    var labelTxt = locked ? ("Same hemisphere faces " + sys.planet.name) : "Different hemispheres rotate into view";
    c.font = "600 " + Math.round(11.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    var bw = c.measureText(labelTxt).width + 32 * state.dpr;
    var bh = 28 * state.dpr;
    var bx = w * 0.5 - bw / 2, by = h - bh - 16 * state.dpr;
    c.fillStyle = locked ? "rgba(38,165,120,0.16)" : "rgba(255,155,85,0.15)";
    c.strokeStyle = locked ? "rgba(105,245,180,0.55)" : "rgba(255,190,120,0.52)";
    c.lineWidth = Math.max(1, state.dpr);
    roundRect(c, bx, by, bw, bh, 14 * state.dpr);
    c.fill(); c.stroke();
    c.fillStyle = locked ? "rgba(180,255,220,0.96)" : "rgba(255,225,185,0.96)";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(labelTxt, w * 0.5, by + bh / 2);

    // Bottom-left caption (no longer collides with top-left HTML overlay pill!)
    c.font = Math.round(10.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.fillStyle = "rgba(165,192,235,0.6)";
    c.textAlign = "left"; c.textBaseline = "bottom";
    c.fillText("Space view \u2022 Sun light from upper-left \u2022 not to scale", 16 * state.dpr, h - 16 * state.dpr);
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

  // --- CINEMATIC PLANET SURFACE VIEW ---
  function drawEarthView(c, w, h, sys, time) {
    var U = Math.min(w, h);
    var groundY = h * 0.76;
    var isJupiter = sys === SYSTEMS["jupiter-europa"];
    var isPluto = sys === SYSTEMS["pluto-charon"];

    // Rich atmospheric twilight sky gradient tailored per world
    var sky = c.createLinearGradient(0, 0, 0, groundY + 12 * state.dpr);
    if (isJupiter) {
      sky.addColorStop(0, "#0b0710");
      sky.addColorStop(0.55, "#231420");
      sky.addColorStop(0.86, "#583024");
      sky.addColorStop(1, "#a4643c");
    } else if (isPluto) {
      sky.addColorStop(0, "#02040a");
      sky.addColorStop(0.65, "#081224");
      sky.addColorStop(0.92, "#193052");
      sky.addColorStop(1, "#3b6594");
    } else {
      sky.addColorStop(0, "#030713");
      sky.addColorStop(0.52, "#07142e");
      sky.addColorStop(0.86, "#142f59");
      sky.addColorStop(1, "#2f649e");
    }
    c.fillStyle = sky;
    c.fillRect(0, 0, w, groundY + 12 * state.dpr);

    // Stars in sky
    c.save();
    for (var i = 0; i < state.stars.length; i++) {
      var s = state.stars[i];
      var yy = s.y * (groundY * 0.94);
      var fadeH = 1 - smoothstep(groundY * 0.65, groundY * 0.94, yy);
      if (fadeH <= 0.02) continue;
      var tw = 0.65 + 0.35 * Math.sin(time * 0.001 * s.tw + s.ph);
      c.globalAlpha = s.a * tw * fadeH;
      c.fillStyle = s.color;
      c.beginPath(); c.arc(s.x * w, yy, s.r * state.dpr * 0.78, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // Subtle aurora ribbons for Earth view
    if (!isJupiter && !isPluto) {
      c.save();
      c.globalCompositeOperation = "screen";
      for (var au = 0; au < 2; au++) {
        var ayBase = groundY * (0.48 + au * 0.1);
        var gradA = c.createLinearGradient(0, ayBase - 60 * state.dpr, 0, ayBase + 30 * state.dpr);
        gradA.addColorStop(0, "rgba(70,245,190,0)");
        gradA.addColorStop(0.55, au === 0 ? "rgba(60,235,175,0.11)" : "rgba(130,110,255,0.08)");
        gradA.addColorStop(1, "rgba(60,235,175,0)");
        c.fillStyle = gradA;
        c.beginPath();
        c.moveTo(0, groundY);
        for (var ax = 0; ax <= w; ax += w / 28) {
          var wave = Math.sin(ax * 0.0045 + time * 0.00042 + au * 2.1) * 24 * state.dpr;
          c.lineTo(ax, ayBase + wave);
        }
        c.lineTo(w, groundY);
        c.closePath();
        c.fill();
      }
      c.restore();
    }

    // Distant gossamer ring slash on Jupiter view
    if (isJupiter) {
      c.save();
      c.strokeStyle = "rgba(245,215,175,0.16)";
      c.lineWidth = 18 * state.dpr;
      c.beginPath();
      c.moveTo(-w * 0.1, groundY * 0.55);
      c.quadraticCurveTo(w * 0.5, -h * 0.04, w * 1.1, groundY * 0.48);
      c.stroke();
      c.restore();
    }

    // 3D rotating Moon/Charon/Europa high in the sky with live phase!
    var moonR = U * 0.215;
    var mx = w * 0.56;
    var my = h * 0.39;
    var facingOffset = normalizeAngle(state.spinAngle - (state.orbitAngle + Math.PI));
    if (state.showLibration && isLocked()) {
      facingOffset += Math.sin(state.orbitAngle) * (6.2 * Math.PI / 180);
    }

    // Soft sky halo behind moon
    c.save();
    c.globalCompositeOperation = "screen";
    var mHalo = c.createRadialGradient(mx, my, moonR * 0.55, mx, my, moonR * 2.2);
    mHalo.addColorStop(0, "rgba(185,215,255,0.28)");
    mHalo.addColorStop(0.5, "rgba(115,165,245,0.08)");
    mHalo.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = mHalo;
    c.beginPath(); c.arc(mx, my, moonR * 2.2, 0, Math.PI * 2); c.fill();
    c.restore();

    // Realistic sunlit phase rotating with orbit angle!
    var sunAngle = state.orbitAngle - Math.PI * 0.22;
    var skyLightDir = norm3(Math.cos(sunAngle) * 0.78, -0.22, 0.58);

    drawSphere3D(c, mx, my, moonR, sys.moon.tex, {
      yaw: -facingOffset,
      tilt: 0.05,
      lightDir: skyLightDir,
      ambient: 0.09,
      earthshine: sys.moon.earthshine,
      atmColor: sys.moon.atmColor,
      markerLon: 0,
      showFarMark: true
    }, "skyMoon");

    // Subtle telescopic reticle showing exact libration center
    c.save();
    c.strokeStyle = "rgba(165,220,255,0.22)";
    c.lineWidth = Math.max(1, state.dpr);
    c.setLineDash([4 * state.dpr, 8 * state.dpr]);
    c.beginPath(); c.arc(mx, my, moonR * 1.12, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    // Center tick crosshairs
    c.strokeStyle = "rgba(255,140,140,0.42)";
    c.beginPath();
    c.moveTo(mx - 10 * state.dpr, my); c.lineTo(mx + 10 * state.dpr, my);
    c.moveTo(mx, my - 10 * state.dpr); c.lineTo(mx, my + 10 * state.dpr);
    c.stroke();
    c.restore();

    // Foreground horizon landscape (layered mountains / ice peaks / gas cloud decks)
    if (isJupiter) {
      for (var jl = 0; jl < 3; jl++) {
        var gy = groundY - (2 - jl) * 14 * state.dpr;
        c.fillStyle = jl === 0 ? "rgba(110,58,38,0.65)" : (jl === 1 ? "rgba(148,88,52,0.82)" : "#4c2618");
        c.beginPath();
        c.moveTo(0, h);
        for (var jx = 0; jx <= w; jx += w / 40) {
          var jw = Math.sin(jx * 0.008 + time * 0.00022 * (jl + 1) + jl) * 10 * state.dpr;
          c.lineTo(jx, gy + jw);
        }
        c.lineTo(w, h);
        c.closePath();
        c.fill();
      }
    } else {
      // Far atmospheric ridge
      drawMountainLayer(c, w, h, groundY - 20 * state.dpr, 38 * state.dpr, isPluto ? "#182c4a" : "#11223d", 2.1, 1.3);
      // Mid ridge
      drawMountainLayer(c, w, h, groundY + 6 * state.dpr, 46 * state.dpr, isPluto ? "#0f1c31" : "#0b162a", 3.4, 2.7);
      // Foreground dark ridge + tiny glowing observatory dome on left!
      drawMountainLayer(c, w, h, groundY + 26 * state.dpr, 26 * state.dpr, "#050912", 1.7, 4.1);
      var ox = w * 0.21, oy = groundY + 14 * state.dpr, or = 17 * state.dpr;
      c.save();
      c.fillStyle = "#080f1e";
      c.strokeStyle = "rgba(150,195,255,0.45)";
      c.lineWidth = Math.max(1, state.dpr);
      c.fillRect(ox - or * 1.1, oy, or * 2.2, or * 1.3);
      c.beginPath(); c.arc(ox, oy, or, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      // Tiny lit window
      c.fillStyle = "rgba(255,215,130,0.85)";
      c.fillRect(ox - or * 0.2, oy + or * 0.35, or * 0.4, or * 0.45);
      c.font = "600 " + Math.round(10.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
      c.fillStyle = "rgba(210,230,255,0.85)";
      c.textAlign = "center";
      c.fillText("Observer on " + sys.planet.name, ox, oy + or * 2.15);
      c.restore();
    }

    // Moon title + live lock readout
    c.save();
    c.textAlign = "center"; c.textBaseline = "top";
    c.shadowColor = "rgba(0,0,0,0.85)"; c.shadowBlur = 8 * state.dpr;
    c.font = "600 " + Math.round(14.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.fillStyle = "rgba(235,244,255,0.96)";
    c.fillText(sys.moon.name + " as seen from " + sys.planet.name, mx, my + moonR + 16 * state.dpr);
    c.font = Math.round(12 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.fillStyle = isLocked() ? "rgba(145,255,205,0.95)" : "rgba(255,210,145,0.95)";
    var msg = isLocked()
      ? "Red near-side marker stays locked toward you (subtle libration wobble)."
      : "Marker drifts across the globe — different hemispheres rotate into view.";
    c.fillText(msg, mx, my + moonR + 38 * state.dpr);
    c.shadowBlur = 0;

    // Bottom-left caption (never overlaps top-left HTML pill!)
    c.font = Math.round(10.5 * state.dpr) + "px 'Segoe UI', Arial, sans-serif";
    c.fillStyle = "rgba(180,210,250,0.65)";
    c.textAlign = "left"; c.textBaseline = "bottom";
    c.fillText("Surface view \u2022 looking up from " + sys.planet.name + " \u2022 live phase & libration", 16 * state.dpr, h - 14 * state.dpr);
    c.restore();
  }

  function drawMountainLayer(c, w, h, baseY, amp, color, freq, seed) {
    c.save();
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, h);
    for (var x = 0; x <= w + 2; x += w / 48) {
      var t = x / w;
      var peak = Math.sin(t * Math.PI * freq + seed) * 0.55
        + Math.sin(t * Math.PI * freq * 2.3 + seed * 1.9) * 0.3
        + Math.sin(t * Math.PI * freq * 4.7 + seed * 0.7) * 0.15;
      c.lineTo(x, baseY - Math.abs(peak) * amp);
    }
    c.lineTo(w, h);
    c.closePath();
    c.fill();
    c.restore();
  }

  // --- 3D MINI SIDE VIEWS ---
  function drawSideView(c2d, showNear) {
    if (!c2d) return;
    var w = c2d.canvas.width, h = c2d.canvas.height;
    c2d.clearRect(0, 0, w, h);
    var g = c2d.createRadialGradient(w * 0.45, h * 0.42, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
    g.addColorStop(0, "#152242"); g.addColorStop(1, "#050912");
    c2d.fillStyle = g; c2d.fillRect(0, 0, w, h);

    // Subtle stars
    var rnd = rngMake(showNear ? 101 : 202);
    for (var i = 0; i < 48; i++) {
      c2d.fillStyle = "rgba(215,232,255," + (0.25 + rnd() * 0.55).toFixed(2) + ")";
      c2d.beginPath();
      c2d.arc(rnd() * w, rnd() * h, 0.7 + rnd() * 1.1, 0, Math.PI * 2);
      c2d.fill();
    }

    var sys = currentSystem();
    var r = w * 0.34;
    var cx = w * 0.5, cy = h * 0.54;

    // Halo
    c2d.save();
    c2d.globalCompositeOperation = "screen";
    var hg = c2d.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.45);
    hg.addColorStop(0, "rgba(180,210,255,0.22)");
    hg.addColorStop(1, "rgba(0,0,0,0)");
    c2d.fillStyle = hg;
    c2d.beginPath(); c2d.arc(cx, cy, r * 1.45, 0, Math.PI * 2); c2d.fill();
    c2d.restore();

    drawSphere3D(c2d, cx, cy, r, sys.moon.tex, {
      yaw: showNear ? 0 : Math.PI,
      tilt: 0.06,
      lightDir: norm3(showNear ? -0.42 : 0.42, -0.22, 0.88),
      ambient: 0.16,
      earthshine: sys.moon.earthshine,
      atmColor: sys.moon.atmColor,
      markerLon: 0,
      showFarMark: true
    }, showNear ? "miniNear" : "miniFar");

    c2d.save();
    c2d.fillStyle = showNear ? "rgba(255,165,165,0.96)" : "rgba(135,222,255,0.96)";
    c2d.font = "700 13px 'Segoe UI', Arial, sans-serif";
    c2d.textAlign = "center"; c2d.textBaseline = "top";
    c2d.fillText(showNear ? "NEAR SIDE (marker)" : "FAR SIDE", cx, 11);
    c2d.restore();
  }

  // --- UI ---
  function updateUI() {
    var sys = currentSystem();
    var locked = isLocked();
    var mode = currentModeFromPeriods();

    if (rotVal) rotVal.textContent = fmtDays(state.rotPeriod);
    if (orbVal) orbVal.textContent = fmtDays(state.orbPeriod);
    if (orbSpeedVal) orbSpeedVal.textContent = fmt(state.orbitSpeed, 1) + "x";
    if (animSpeedVal) animSpeedVal.textContent = fmt(state.animSpeed, 2).replace(/\.00$/, ".0") + "x";

    if (modeBadge) {
      modeBadge.textContent = locked ? "Tidally locked" : (mode === "faster" ? "Faster rotation" : "Slower rotation");
      modeBadge.classList.toggle("is-unlocked", !locked);
    }
    if (systemTitle) systemTitle.textContent = sys.name;
    if (overlayStatus) overlayStatus.textContent = locked ? "Synchronous rotation" : "Non-synchronous";
    if (overlayTime) overlayTime.textContent = "Orbit " + fmt(state.simDays / state.orbPeriod, 2) + " | Day " + fmt(state.simDays, 1);

    if (stageDesc) {
      if (locked) stageDesc.textContent = sys.descLocked;
      else if (mode === "faster") stageDesc.textContent = sys.moon.name + " rotates faster than it orbits, so it turns extra times each orbit. From " + sys.planet.name + ", you would see the red near-side marker drift across the face and reveal the far side.";
      else stageDesc.textContent = sys.moon.name + " rotates slower than it orbits, so its spin lags behind its orbital motion. Different sides gradually face " + sys.planet.name + " over each orbit.";
    }

    if (hintEl) {
      if (state.autoLock && !locked) hintEl.textContent = "Automatic tidal locking is ON: watch the rotation period gradually synchronize with the orbital period.";
      else if (locked) hintEl.textContent = "Tip: Try \"Faster rotation\" or \"Slower rotation\", or drag a slider to see what breaks tidal locking.";
      else hintEl.textContent = "Tip: Turn on \"Automatic tidal locking\" to watch tidal torque bring the moon back into lock, or press \"Lock Now\".";
    }

    if (statSystem) statSystem.textContent = sys.name;
    if (statRot) statRot.textContent = fmtDays(state.rotPeriod);
    if (statOrb) statOrb.textContent = fmtDays(state.orbPeriod);
    if (statRotSpeed) statRotSpeed.textContent = fmt(degPerDay(state.rotPeriod), 2) + " \u00B0/day";
    if (statOrbSpeed) statOrbSpeed.textContent = fmt(degPerDay(state.orbPeriod), 2) + " \u00B0/day";
    if (statDist) statDist.textContent = fmtKm(sys.distanceKm);
    if (statLock) statLock.textContent = lockStatus();
    if (statFace) statFace.textContent = faceStatus();

    var pct = Math.round(state.lockProgress * 100);
    if (lockProgressFill) lockProgressFill.style.width = pct + "%";
    if (lockProgressVal) lockProgressVal.textContent = pct + "%";
    if (timelineNote) {
      if (locked) timelineNote.textContent = "Synchronous state reached: rotation and orbit are matched.";
      else if (state.autoLock) timelineNote.textContent = "Tidal torque is gradually nudging the rotation period toward the orbital period...";
      else timelineNote.textContent = "Not synchronized yet. Enable automatic tidal locking or match the periods to reach 100%.";
    }

    if (nearText) nearText.textContent = sys.nearNote;
    if (farText) farText.textContent = sys.farNote;

    // Only re-render 3D comparison globes when the selected system changes!
    if (state.sideDirty || state.lastSideKey !== state.systemKey) {
      state.sideDirty = false;
      state.lastSideKey = state.systemKey;
      drawSideView(nearCtx, true);
      drawSideView(farCtx, false);
    }
  }

  // --- LOOP ---
  function frame(ts) {
    if (!state.lastTs) state.lastTs = ts;
    var rawDt = Math.min(0.05, Math.max(0, (ts - state.lastTs) / 1000));
    state.lastTs = ts;
    state.smoothDt = state.smoothDt ? (state.smoothDt * 0.85 + rawDt * 0.15) : rawDt;
    var dt = state.smoothDt;

    if (!state.paused) {
      state.acc += dt;
      var step = 1 / 120;
      var steps = 0;
      while (state.acc >= step && steps < 8) {
        stepSim(step);
        state.acc -= step;
        steps++;
      }
      if (steps === 0) {
        stepSim(state.acc);
        state.acc = 0;
      } else if (steps === 8) {
        state.acc = 0;
      }
    }

    render(ts);

    if (!state._lastUI || ts - state._lastUI > 120) {
      state._lastUI = ts;
      updateUI();
    }

    requestAnimationFrame(frame);
  }

  // --- EVENTS ---
  function bind() {
    if (systemSel) systemSel.addEventListener("change", function () { applySystem(systemSel.value, false); });
    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () { setMode(btn.getAttribute("data-mode")); });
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
        if (state.mode === "locked") state.rotPeriod = state.orbPeriod;
        state.mode = currentModeFromPeriods();
        updateUI();
      });
    }
    if (orbSpeedRange) orbSpeedRange.addEventListener("input", function () { state.orbitSpeed = clamp(parseFloat(orbSpeedRange.value) || 1, 0.2, 3); updateUI(); });
    if (animSpeedSel) animSpeedSel.addEventListener("change", function () { state.animSpeed = clamp(parseFloat(animSpeedSel.value) || 1, 0.1, 10); updateUI(); });
    if (autoLockChk) autoLockChk.addEventListener("change", function () { state.autoLock = !!autoLockChk.checked; updateUI(); });
    if (librationChk) librationChk.addEventListener("change", function () { state.showLibration = !!librationChk.checked; updateUI(); });
    if (pauseBtn) pauseBtn.addEventListener("click", function () { state.paused = !state.paused; syncControls(); updateUI(); });
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.autoLock = false; state.orbitSpeed = 1; state.animSpeed = 1; state.paused = false; state.showLibration = true; state.view = "space";
        if (animSpeedSel) animSpeedSel.value = "1";
        if (orbSpeedRange) orbSpeedRange.value = "1";
        applySystem(state.systemKey, false);
        state.spinAngle = state.orbitAngle + Math.PI;
        syncControls(); updateUI();
      });
    }
    if (lockNowBtn) lockNowBtn.addEventListener("click", function () { snapToLock(); });
    if (viewSpaceBtn) viewSpaceBtn.addEventListener("click", function () { state.view = "space"; syncControls(); updateUI(); });
    if (viewEarthBtn) viewEarthBtn.addEventListener("click", function () { state.view = "earth"; syncControls(); updateUI(); });

    window.addEventListener("resize", function () {
      clearTimeout(state._resizeTimer);
      state._resizeTimer = setTimeout(function () { resize(); }, 100);
    });
    document.addEventListener("visibilitychange", function () { state.lastTs = 0; });
  }

  function init() {
    buildStars();
    resize();
    applySystem("earth-moon", false);
    state.spinAngle = state.orbitAngle + Math.PI;
    bind();
    syncControls();
    updateUI();
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
