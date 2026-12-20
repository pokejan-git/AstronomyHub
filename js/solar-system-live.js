(function () {
  'use strict';
  // Approximate heliocentric positions using simplified Keplerian elements (J2000).
  // Source basis: JPL/NASA approximate planetary orbital elements (valid for ~1800-2050).
  var planets = [
    { name: 'Mercury', color: '#b7b7b7', r: 6,   a:0.38709927, ar:0.00000037, e:0.20563593, er:0.00001906, I:7.00497902, Ir:-0.00594749, L:252.25032350, Lr:149472.67411175, lp:77.45779628, lpr:0.16047689, ln:48.33076593, lnr:-0.12534081 },
    { name: 'Venus',   color: '#e6c37a', r: 7,   a:0.72333566, ar:0.00000390, e:0.00677672, er:-0.00004107, I:3.39467605, Ir:-0.00078890, L:181.97909950, Lr:58517.81538729, lp:131.60246718, lpr:0.00268329, ln:76.67984255, lnr:-0.27769418 },
    { name: 'Earth',   color: '#6fb7ff', r: 7.5, a:1.00000261, ar:0.00000562, e:0.01671123, er:-0.00004392, I:-0.00001531, Ir:-0.01294668, L:100.46457166, Lr:35999.37244981, lp:102.93768193, lpr:0.32327364, ln:0.0, lnr:0.0 },
    { name: 'Mars',    color: '#ff7a5a', r: 6.5, a:1.52371034, ar:0.00001847, e:0.09339410, er:0.00007882, I:1.84969142, Ir:-0.00813131, L:-4.55343205, Lr:19140.30268499, lp:-23.94362959, lpr:0.44441088, ln:49.55953891, lnr:-0.29257343 },
    { name: 'Jupiter', color: '#f2c38a', r: 11,  a:5.20288700, ar:-0.00011607, e:0.04838624, er:-0.00013253, I:1.30439695, Ir:-0.00183714, L:34.39644051, Lr:3034.74612775, lp:14.72847983, lpr:0.21252668, ln:100.47390909, lnr:0.20469106 },
    { name: 'Saturn',  color: '#ead18a', r: 10,  a:9.53667594, ar:-0.00125060, e:0.05386179, er:-0.00050991, I:2.48599187, Ir:0.00193609, L:49.95424423, Lr:1222.49362201, lp:92.59887831, lpr:-0.41897216, ln:113.66242448, lnr:-0.28867794 },
    { name: 'Uranus',  color: '#9fe3ef', r: 9,   a:19.18916464,ar:-0.00196176, e:0.04725744, er:-0.00004397, I:0.77263783, Ir:-0.00242939, L:313.23810451, Lr:428.48202785, lp:170.95427630, lpr:0.40805281, ln:74.01692503, lnr:0.04240589 },
    { name: 'Neptune', color: '#6f93ff', r: 9,   a:30.06992276,ar:0.00026291, e:0.00859048, er:0.00005105, I:1.77004347, Ir:0.00035372, L:-55.12002969, Lr:218.45945325, lp:44.96476227, lpr:-0.32241464, ln:131.78422574, lnr:-0.00508664 }
  ];

  function rad(d){ return d * Math.PI / 180; }
  function normDeg(d){ d = d % 360; return d < 0 ? d + 360 : d; }

  function elementsAt(p, T){
    return {
      a: p.a + p.ar*T,
      e: p.e + p.er*T,
      I: p.I + p.Ir*T,
      L: normDeg(p.L + p.Lr*T),
      lp: normDeg(p.lp + p.lpr*T),
      ln: normDeg(p.ln + p.lnr*T)
    };
  }

  function position(p, date){
    var jd = (date.getTime() / 86400000) + 2440587.5;
    var T = (jd - 2451545.0) / 36525.0;
    var el = elementsAt(p, T);
    var M = normDeg(el.L - el.lp);
    var w = normDeg(el.lp - el.ln);
    var eStar = 180/Math.PI * el.e;
    var E = M + eStar * Math.sin(rad(M));
    for (var i=0;i<8;i++){
      var dM = M - (E - eStar * Math.sin(rad(E)));
      var dE = dM / (1 - el.e * Math.cos(rad(E)));
      E = E + dE;
      if (Math.abs(dE) < 1e-6) break;
    }
    var xP = el.a * (Math.cos(rad(E)) - el.e);
    var yP = el.a * Math.sqrt(1 - el.e*el.e) * Math.sin(rad(E));
    var cosw=Math.cos(rad(w)), sinw=Math.sin(rad(w));
    var cosO=Math.cos(rad(el.ln)), sinO=Math.sin(rad(el.ln));
    var cosI=Math.cos(rad(el.I)), sinI=Math.sin(rad(el.I));
    var xEcl = (cosw*cosO - sinw*sinO*cosI) * xP + (-sinw*cosO - cosw*sinO*cosI) * yP;
    var yEcl = (cosw*sinO + sinw*cosO*cosI) * xP + (-sinw*sinO + cosw*cosO*cosI) * yP;
    var lon = normDeg(Math.atan2(yEcl, xEcl) * 180/Math.PI);
    var dist = Math.sqrt(xP*xP + yP*yP);
    return { name:p.name, color:p.color, r:p.r, a:el.a, lon:lon, dist:dist, x:xEcl, y:yEcl };
  }

  function fmtDate(d){
    return d.toUTCString().replace('GMT','UTC');
  }

  var simMs = Date.now();
  var speed = 86400; // default: 1 day per second so motion is visible
  var running = true;
  var lastTs = 0;
  var lastTableUpdate = 0;

  function render(ts){
    var canvas = document.getElementById('orrery-canvas');
    var tableBody = document.getElementById('orrery-table-body');
    var stamp = document.getElementById('orrery-time');
    if (!canvas || !tableBody) return;
    sizeCanvas();
    if (!lastTs) lastTs = ts;
    var dt = ts - lastTs;
    lastTs = ts;
    if (running) {
      if (speed === 1) simMs = Date.now();
      else simMs += dt * speed;
    }
    var now = new Date(simMs);
    var view = window._orreryView || 'all';
    var scaleMode = window._orreryScale || 'balanced';

    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    var cx = w/2, cy = h/2;
    var pos = planets.map(function(p){ return position(p, now); });
    var posShown = (view === 'inner') ? pos.filter(function(p){ return p.a < 2; }) : pos;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = '#070d1a'; ctx.fillRect(0,0,w,h);

    // subtle stars
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (var i=0;i<120;i++){
      // deterministic-ish scatter based on i
      var sx = ((i * 97) % w);
      var sy = ((i * 53) % h);
      ctx.fillRect(sx, sy, (i%3===0?2:1), (i%3===0?2:1));
    }
    var shown = (view === 'inner') ? planets.filter(function(p){ return p.a < 2; }) : planets;
    var maxAU = (view === 'inner') ? 1.7 : 32;
    function scale(au){
      var frac;
      if (view === 'inner') { frac = au / maxAU; }
      else if (scaleMode === 'true') { frac = au / maxAU; }
      else { frac = Math.pow(au / maxAU, 0.42); } // balanced spacing so inner planets are visible
      return frac * (Math.min(w,h)*0.475);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 1;
    shown.forEach(function(p){
      var r = scale(p.a);
      ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
    });

    // sun glow
    var g = ctx.createRadialGradient(cx,cy,1,cx,cy,26);
    g.addColorStop(0,'#fff6c9'); g.addColorStop(0.4,'#ffcc66'); g.addColorStop(1,'rgba(255,160,60,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,26,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx,cy,9,0,Math.PI*2); ctx.fillStyle='#ffdd88'; ctx.fill();

    // planets
    if (ts - lastTableUpdate > 250) {
      tableBody.innerHTML = '';
    }
    posShown.forEach(function(p){
      var R = scale(p.a);
      var ang = rad(p.lon) * -1;
      var x = cx + Math.cos(ang) * R;
      var y = cy + Math.sin(ang) * R;
      ctx.strokeStyle='rgba(255,255,255,0.06)';
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(x,y); ctx.stroke();
      // planet glow
      ctx.beginPath(); ctx.arc(x,y,p.r+4,0,Math.PI*2); ctx.fillStyle = p.color; ctx.globalAlpha=0.18; ctx.fill(); ctx.globalAlpha=1;
      ctx.beginPath(); ctx.arc(x,y,p.r,0,Math.PI*2); ctx.fillStyle=p.color; ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.92)'; ctx.font='14px sans-serif';
      ctx.fillText(p.name, x + p.r + 6, y - p.r - 4);

      if (ts - lastTableUpdate > 250) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + p.name + '</td><td>' + p.lon.toFixed(2) + '&deg;</td><td>' + p.dist.toFixed(3) + ' AU</td>';
        tableBody.appendChild(tr);
      }
    });
    if (ts - lastTableUpdate > 250) lastTableUpdate = ts;
    if (stamp) stamp.textContent = 'Simulated time: ' + fmtDate(now) + ' | Speed: ' + speedLabel() + (running ? '' : ' (paused)') + ' | View: ' + (view==='inner'?'Inner planets':'All planets') + ' | Scale: ' + (scaleMode==='true'?'True distance':'Balanced');
    requestAnimationFrame(render);
  }

  function speedLabel(){
    if (speed === 1) return 'Real time';
    if (speed === 3600) return '1 hour/sec';
    if (speed === 86400) return '1 day/sec';
    if (speed === 604800) return '1 week/sec';
    if (speed === 2592000) return '30 days/sec';
    if (speed === 31536000) return '1 year/sec';
    return speed + 'x';
  }

  function sizeCanvas(){
    var canvas = document.getElementById('orrery-canvas');
    if (!canvas) return null;
    var wrap = canvas.parentElement;
    var cssW = Math.floor((wrap && wrap.clientWidth) ? wrap.clientWidth : 800);
    cssW = Math.max(280, Math.min(cssW, 1100));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = Math.round(cssW * dpr);
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssW + 'px';
    }
    return canvas;
  }

  function init(){
    if (!document.getElementById('orrery-canvas')) return;
    var speedSel = document.getElementById('orrery-speed');
    var playBtn = document.getElementById('orrery-play');
    var nowBtn = document.getElementById('orrery-now');
    var viewSel = document.getElementById('orrery-view');
    var scaleSel = document.getElementById('orrery-scale');
    window._orreryView = (viewSel && viewSel.value) || 'all';
    window._orreryScale = (scaleSel && scaleSel.value) || 'balanced';
    if (speedSel) speedSel.addEventListener('change', function(){
      var next = Number(speedSel.value) || 1;
      if (next === 1) simMs = Date.now();
      speed = next;
    });
    if (viewSel) viewSel.addEventListener('change', function(){ window._orreryView = viewSel.value; });
    if (scaleSel) scaleSel.addEventListener('change', function(){ window._orreryScale = scaleSel.value; });
    if (playBtn) playBtn.addEventListener('click', function(){ running = !running; playBtn.textContent = running ? 'Pause' : 'Play'; });
    if (nowBtn) nowBtn.addEventListener('click', function(){ simMs = Date.now(); running = true; if (playBtn) playBtn.textContent='Pause'; if (speedSel) { speedSel.value='86400'; speed=86400; } });
    sizeCanvas();
    var resizeTimer = null;
    window.addEventListener('resize', function(){
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(sizeCanvas, 120);
    });
    requestAnimationFrame(render);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
