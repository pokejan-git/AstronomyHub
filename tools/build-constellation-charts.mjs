/* Generates 88 original AstronomyHub obsidian-palette SVG star charts in images/constellations/.
 * Underlying coordinate data (star positions/magnitudes/B-V, IAU 1928 boundaries, figure lines):
 *   d3-celestial by Olaf Frohn — BSD 3-Clause License (copyright notice in pages/copyright.html).
 * Usage: node tools/build-constellation-charts.mjs <path-to-celestial-data-dir>
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const dataDir = process.argv[2];
if (!dataDir) {
  console.error('Usage: node tools/build-constellation-charts.mjs <celestial-data-dir>');
  process.exit(1);
}

const root = process.cwd();
const outDir = path.join(root, 'images', 'constellations');
fs.mkdirSync(outDir, { recursive: true });

const linesGeo = JSON.parse(fs.readFileSync(path.join(dataDir, 'constellations.lines.json'), 'utf8'));
const boundsGeo = JSON.parse(fs.readFileSync(path.join(dataDir, 'constellations.bounds.json'), 'utf8'));
const starsGeo = JSON.parse(fs.readFileSync(path.join(dataDir, 'stars.6.json'), 'utf8'));

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js', 'constellations-data.js'), 'utf8'), ctx);
const constellations = ctx.window.CONSTELLATION_DATA;

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function toVec(lonDeg, latDeg) {
  const ra = lonDeg * DEG;
  const dec = latDeg * DEG;
  const cd = Math.cos(dec);
  return [cd * Math.cos(ra), cd * Math.sin(ra), Math.sin(dec)];
}

function norm(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function vecToRaDec(v) {
  const nv = norm(v);
  let ra = Math.atan2(nv[1], nv[0]) * RAD;
  if (ra < 0) ra += 360;
  const dec = Math.asin(Math.max(-1, Math.min(1, nv[2]))) * RAD;
  return { ra, dec };
}

function bvToColor(bvRaw) {
  const bv = Number.parseFloat(bvRaw);
  if (!Number.isFinite(bv)) return '#f4f4ff';
  if (bv < -0.1) return '#c9dcff';   // O/B blue-white
  if (bv < 0.25) return '#eef2ff';   // A pearl white
  if (bv < 0.55) return '#ffffff';   // F crisp white
  if (bv < 0.90) return '#fff0cc';   // G warm cream
  if (bv < 1.35) return '#ffd49c';   // K pale amber
  return '#ffb87c';                  // M soft orange-amber
}

function fmtRa(raDeg) {
  const hTotal = (((raDeg % 360) + 360) % 360) / 15;
  const h = Math.floor(hTotal);
  const m = Math.round((hTotal - h) * 60) % 60;
  const hh = m === 0 && hTotal - h > 0.9 ? (h + 1) % 24 : h;
  return `${String(hh).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

function fmtDec(decDeg) {
  const s = decDeg >= 0 ? '+' : '−';
  const d = Math.round(Math.abs(decDeg));
  return `${s}${String(d).padStart(2, '0')}°`;
}

// Precompute 3D unit vectors for all catalog stars
const stars = starsGeo.features.map(f => {
  const [lon, lat] = f.geometry.coordinates;
  const v = toVec(lon, lat);
  return {
    v,
    lon,
    lat,
    mag: Number(f.properties.mag ?? 6),
    color: bvToColor(f.properties.bv)
  };
});

function nearestStar(v) {
  let best = null;
  let bestDot = Math.cos(0.45 * DEG); // within ~0.45°
  for (let i = 0; i < stars.length; i++) {
    const d = dot(v, stars[i].v);
    if (d > bestDot) {
      bestDot = d;
      best = stars[i];
    }
  }
  return best;
}

function makeBasis(centerVec) {
  const c = norm(centerVec);
  const decAbs = Math.abs(Math.asin(Math.max(-1, Math.min(1, c[2]))) * RAD);
  let north;
  if (decAbs > 84) {
    // Stable tangent basis right at celestial poles
    north = norm(cross(c, [1, 0, 0]));
  } else {
    const pole = [0, 0, 1];
    const pDotC = dot(pole, c);
    north = norm([pole[0] - pDotC * c[0], pole[1] - pDotC * c[1], pole[2] - pDotC * c[2]]);
  }
  // Looking up from Earth with North UP (-Y): East is LEFT (-X), so right = WEST = cross(center, north)
  const right = norm(cross(c, north));
  return { c, north, right };
}

function project(v, basis) {
  const d = dot(v, basis.c);
  if (d <= 0.08) return null; // behind hemisphere horizon
  // Stereographic projection: preserves angles & constellation shapes accurately across poles
  const k = 2 / (1 + d);
  return { x: k * dot(v, basis.right), y: -k * dot(v, basis.north), d };
}

function subdivideRing(ring, maxStepDeg = 3) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const va = toVec(a[0], a[1]);
    const vb = toVec(b[0], b[1]);
    const ang = Math.acos(Math.max(-1, Math.min(1, dot(va, vb)))) * RAD;
    const steps = Math.max(1, Math.min(24, Math.ceil(ang / maxStepDeg)));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push(norm([
        va[0] * (1 - t) + vb[0] * t,
        va[1] * (1 - t) + vb[1] * t,
        va[2] * (1 - t) + vb[2] * t
      ]));
    }
  }
  return out;
}

function paletteFor(c) {
  if (c.z) {
    return {
      bgCore: '#18130a',
      bgMid: '#090806',
      bgEdge: '#020203',
      nebulaA: 'rgba(255,214,138,0.12)',
      nebulaB: 'rgba(186,168,255,0.06)',
      lineCore: '#ffe099',
      lineGlow: '#f5b951',
      boundStroke: 'rgba(255,217,138,0.17)',
      badgeColor: '#ffe099',
      badgeText: 'ZODIAC',
      dotTint: '#ffd98a'
    };
  }
  if (c.h === 'N') {
    return {
      bgCore: '#100e1c',
      bgMid: '#07070c',
      bgEdge: '#020204',
      nebulaA: 'rgba(186,168,255,0.13)',
      nebulaB: 'rgba(255,220,168,0.045)',
      lineCore: '#e8e3ff',
      lineGlow: '#a78bfa',
      boundStroke: 'rgba(210,198,255,0.16)',
      badgeColor: '#d8ccff',
      badgeText: 'NORTHERN',
      dotTint: '#cbbcff'
    };
  }
  if (c.h === 'S') {
    return {
      bgCore: '#150e1c',
      bgMid: '#08060c',
      bgEdge: '#020204',
      nebulaA: 'rgba(196,170,255,0.12)',
      nebulaB: 'rgba(255,214,158,0.05)',
      lineCore: '#e2d8ff',
      lineGlow: '#b79eff',
      boundStroke: 'rgba(198,180,255,0.15)',
      badgeColor: '#d6c6ff',
      badgeText: 'SOUTHERN',
      dotTint: '#c4b5fd'
    };
  }
  return {
    bgCore: '#0e0f17',
    bgMid: '#06070a',
    bgEdge: '#020203',
    nebulaA: 'rgba(232,230,255,0.10)',
    nebulaB: 'rgba(255,217,138,0.05)',
    lineCore: '#f2f2fa',
    lineGlow: '#c9c5e8',
    boundStroke: 'rgba(230,230,245,0.15)',
    badgeColor: '#e4e4f0',
    badgeText: 'EQUATORIAL',
    dotTint: '#e6e4f4'
  };
}

function r(n) { return n.toFixed(1); }

function renderPanel({ lineStrings, boundRings, clipId, vx, vy, vw, vh, pal, subLabel }) {
  // Compute centroid from figure stars (fallback to boundary vertices if empty)
  const sampleVecs = [];
  const uniqueVertexKeys = new Set();
  const vertexVecs = [];

  for (const ls of lineStrings) {
    for (const pt of ls) {
      const v = toVec(pt[0], pt[1]);
      sampleVecs.push(v);
      const key = `${pt[0].toFixed(2)},${pt[1].toFixed(2)}`;
      if (!uniqueVertexKeys.has(key)) {
        uniqueVertexKeys.add(key);
        vertexVecs.push({ v, star: nearestStar(v) });
      }
    }
  }
  if (!sampleVecs.length) {
    for (const ring of boundRings) {
      for (const pt of ring) sampleVecs.push(toVec(pt[0], pt[1]));
    }
  }

  let sx = 0, sy = 0, sz = 0;
  for (const v of sampleVecs) { sx += v[0]; sy += v[1]; sz += v[2]; }
  const rawCenter = (Math.hypot(sx, sy, sz) > 1e-4) ? norm([sx, sy, sz]) : [1, 0, 0];
  let basis = makeBasis(rawCenter);

  // Project figure points to find tight bounding box, then re-center cleanly!
  function boundsOf(b) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const v of sampleVecs) {
      const p = project(v, b);
      if (!p) continue;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    return { minX, maxX, minY, maxY };
  }

  let bb = boundsOf(basis);
  // Subtle re-center in tangent plane to keep visual composition balanced
  if (Number.isFinite(bb.minX)) {
    const cx = (bb.minX + bb.maxX) / 2;
    const cy = (bb.minY + bb.maxY) / 2;
    const adj = norm([
      basis.c[0] + basis.right[0] * (cx * 0.5) - basis.north[0] * (cy * 0.5),
      basis.c[1] + basis.right[1] * (cx * 0.5) - basis.north[1] * (cy * 0.5),
      basis.c[2] + basis.right[2] * (cx * 0.5) - basis.north[2] * (cy * 0.5)
    ]);
    basis = makeBasis(adj);
    bb = boundsOf(basis);
  }

  const spanX = Math.max(0.16, bb.maxX - bb.minX);
  const spanY = Math.max(0.14, bb.maxY - bb.minY);
  const padFrac = 1.48; // airy observatory framing around the stick figure
  const scale = Math.min((vw * 0.78) / (spanX * padFrac), (vh * 0.72) / (spanY * padFrac));
  const midX = (bb.minX + bb.maxX) / 2;
  const midY = (bb.minY + bb.maxY) / 2;

  // Keep slightly shifted up/down inside panel for ultra-clean corner labels
  const offX = vx + vw / 2;
  const offY = vy + vh / 2 + 2;

  function toPx(v) {
    const p = project(v, basis);
    if (!p) return null;
    return { x: offX + (p.x - midX) * scale, y: offY + (p.y - midY) * scale };
  }

  const centerCoord = vecToRaDec(basis.c);
  const angularHalfDeg = Math.hypot(vw / 2, vh / 2) / scale * RAD * 1.15;
  const minDot = Math.cos(Math.min(110, angularHalfDeg + 8) * DEG);

  // Graticule step adapts to field of view
  const fovDeg = (vw / scale) * RAD;
  const decStep = fovDeg > 48 ? 20 : (fovDeg > 24 ? 10 : 5);
  const raStep = fovDeg > 60 ? 30 : (fovDeg > 28 ? 15 : 7.5);
  const graticulePaths = [];
  const decCenter = centerCoord.dec;

  // Graticule builder checking jump distance
  const gratClean = [];
  function traceCurve(pts) {
    let seg = '';
    let prev = null;
    for (const v of pts) {
      if (dot(v, basis.c) < minDot) { prev = null; continue; }
      const p = toPx(v);
      if (!p || p.x < vx - 50 || p.x > vx + vw + 50 || p.y < vy - 50 || p.y > vy + vh + 50) { prev = null; continue; }
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 48) seg += `M${r(p.x)} ${r(p.y)}`;
      else seg += `L${r(p.x)} ${r(p.y)}`;
      prev = p;
    }
    if (seg) gratClean.push(seg);
  }

  for (let d = -80; d <= 80; d += decStep) {
    if (Math.abs(d - decCenter) > fovDeg + 15) continue;
    const pts = [];
    for (let lon = 0; lon <= 360; lon += 3) pts.push(toVec(lon, d));
    traceCurve(pts);
  }
  for (let lon = 0; lon < 360; lon += raStep) {
    const pts = [];
    for (let d = -85; d <= 85; d += 3) pts.push(toVec(lon, d));
    traceCurve(pts);
  }

  // Official IAU 1928 constellation boundary dashed polygon(s)
  const boundPaths = [];
  for (const ring of boundRings) {
    const sub = subdivideRing(ring, 2.5);
    let seg = '';
    let prev = null;
    for (let i = 0; i <= sub.length; i++) {
      const v = sub[i % sub.length];
      const p = toPx(v);
      if (!p || Math.hypot(p.x - offX, p.y - offY) > Math.max(vw, vh) * 1.45) { prev = null; continue; }
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 120) seg += `M${r(p.x)} ${r(p.y)}`;
      else seg += `L${r(p.x)} ${r(p.y)}`;
      prev = p;
    }
    if (seg) boundPaths.push(seg);
  }

  // Constellation stick figure segments
  const figPaths = [];
  for (const ls of lineStrings) {
    let seg = '';
    let started = false;
    for (const pt of ls) {
      const p = toPx(toVec(pt[0], pt[1]));
      if (!p) { started = false; continue; }
      seg += (started ? 'L' : 'M') + `${r(p.x)} ${r(p.y)}`;
      started = true;
    }
    if (seg) figPaths.push(seg);
  }

  // Real background starfield (brightest 160 inside field for crisp, fast-loading atlas plates)
  const fieldStars = [];
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    if (dot(s.v, basis.c) < minDot) continue;
    const p = toPx(s.v);
    if (!p || p.x < vx + 2 || p.x > vx + vw - 2 || p.y < vy + 2 || p.y > vy + vh - 2) continue;
    fieldStars.push({ s, p });
  }
  fieldStars.sort((a, b) => a.s.mag - b.s.mag);
  const bgStars = fieldStars.slice(0, 160).map(({ s, p }) => {
    const rad = Math.max(0.45, Math.min(2.1, 1.95 - (s.mag - 0.5) * 0.27));
    const op = Math.max(0.18, Math.min(0.88, 0.92 - (s.mag + 0.5) * 0.11));
    return `<circle cx="${r(p.x)}" cy="${r(p.y)}" r="${rad.toFixed(2)}" fill="${s.color}" opacity="${op.toFixed(2)}"/>`;
  });

  // Primary constellation star nodes + radial halos + diffraction cross spikes on brightest
  const nodeEls = [];
  for (const item of vertexVecs) {
    const p = toPx(item.v);
    if (!p) continue;
    const mag = item.star ? item.star.mag : 3.8;
    const col = item.star ? item.star.color : '#f4f4ff';
    const core = Math.max(1.5, Math.min(4.0, 3.6 - mag * 0.38));
    const halo = core * 3.1;
    nodeEls.push(`<circle cx="${r(p.x)}" cy="${r(p.y)}" r="${halo.toFixed(1)}" fill="${col}" opacity="0.16"/>`);
    if (mag < 2.35) {
      const sp = core * 3.7;
      nodeEls.push(
        `<path d="M${r(p.x - sp)} ${r(p.y)}H${r(p.x + sp)}M${r(p.x)} ${r(p.y - sp)}V${r(p.y + sp)}" ` +
        `stroke="${col}" stroke-width="0.7" stroke-opacity="0.58" stroke-linecap="round"/>`
      );
    }
    nodeEls.push(`<circle cx="${r(p.x)}" cy="${r(p.y)}" r="${core.toFixed(2)}" fill="${col}"/>`);
  }

  // Gentle nebula backdrop ellipse behind figure
  const nebX = offX;
  const nebY = offY;
  const nebRx = Math.max(60, Math.min(vw * 0.44, (spanX * scale) * 0.62));
  const nebRy = Math.max(46, Math.min(vh * 0.42, (spanY * scale) * 0.62));

  const subTag = subLabel
    ? `<text x="${r(vx + 12)}" y="${r(vy + vh - 11)}" fill="rgba(255,255,255,0.44)" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="8.5" font-weight="600" letter-spacing="1.2">${subLabel}</text>`
    : '';

  const coordText = `RA ${fmtRa(centerCoord.ra)} · ${fmtDec(centerCoord.dec)}`;

  return `
  <g clip-path="url(#${clipId})">
    <ellipse cx="${r(nebX)}" cy="${r(nebY)}" rx="${r(nebRx)}" ry="${r(nebRy)}" fill="url(#${clipId}-neb)"/>
    <g fill="none" stroke="rgba(255,255,255,0.048)" stroke-width="0.65">${gratClean.map(d => `<path d="${d}"/>`).join('')}</g>
    <g fill="none" stroke="${pal.boundStroke}" stroke-width="0.9" stroke-dasharray="3.5 3.5">${boundPaths.map(d => `<path d="${d}"/>`).join('')}</g>
    <g>${bgStars.join('')}</g>
    <g fill="none" stroke="${pal.lineGlow}" stroke-width="3.6" stroke-opacity="0.22" stroke-linecap="round" stroke-linejoin="round">${figPaths.map(d => `<path d="${d}"/>`).join('')}</g>
    <g fill="none" stroke="${pal.lineCore}" stroke-width="1.35" stroke-opacity="0.92" stroke-linecap="round" stroke-linejoin="round">${figPaths.map(d => `<path d="${d}"/>`).join('')}</g>
    <g>${nodeEls.join('')}</g>
    ${subTag}
    <text x="${r(vx + vw - 12)}" y="${r(vy + vh - 11)}" text-anchor="end" fill="rgba(255,255,255,0.34)" font-family="Consolas,ui-monospace,monospace" font-size="8" letter-spacing="0.4">${coordText}</text>
  </g>`;
}

function buildSvg(c) {
  const W = 480, H = 320;
  const pal = paletteFor(c);
  const allLines = linesGeo.features.filter(f => f.id === c.a);
  const allBounds = boundsGeo.features.filter(f => f.id === c.a);
  const idBase = c.a.toLowerCase();

  let defsExtra = '';
  let content = '';

  if (c.a === 'Ser' && allLines.length >= 2) {
    // Dual observatory plate for Serpens Caput (head) & Serpens Cauda (tail)
    defsExtra =
      `<clipPath id="cl-${idBase}-a"><rect x="0" y="0" width="239" height="${H}"/></clipPath>` +
      `<clipPath id="cl-${idBase}-b"><rect x="241" y="0" width="239" height="${H}"/></clipPath>` +
      `<radialGradient id="cl-${idBase}-a-neb" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${pal.nebulaA}"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></radialGradient>` +
      `<radialGradient id="cl-${idBase}-b-neb" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${pal.nebulaB}"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></radialGradient>`;

    // Determine which half is Caput (RA ~15.7h -> lon ~ -124°) vs Cauda (RA ~18h -> lon ~ -90°)
    const withLon = allLines.map((f, idx) => {
      const firstPt = f.geometry.coordinates[0][0];
      return { f, b: allBounds[idx] || allBounds[0], lon: firstPt[0] };
    }).sort((a, b) => a.lon - b.lon);

    content =
      renderPanel({
        lineStrings: withLon[0].f.geometry.coordinates,
        boundRings: withLon[0].b ? withLon[0].b.geometry.coordinates : [],
        clipId: `cl-${idBase}-a`,
        vx: 0, vy: 0, vw: 239, vh: H, pal,
        subLabel: 'CAPUT (HEAD)'
      }) +
      `<line x1="240" y1="36" x2="240" y2="${H - 28}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>` +
      renderPanel({
        lineStrings: withLon[1].f.geometry.coordinates,
        boundRings: withLon[1].b ? withLon[1].b.geometry.coordinates : [],
        clipId: `cl-${idBase}-b`,
        vx: 241, vy: 0, vw: 239, vh: H, pal,
        subLabel: 'CAUDA (TAIL)'
      });
  } else {
    const lineStrings = allLines.flatMap(f => f.geometry.coordinates);
    const boundRings = allBounds.flatMap(f => f.geometry.coordinates);
    defsExtra =
      `<clipPath id="cl-${idBase}"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>` +
      `<radialGradient id="cl-${idBase}-neb" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${pal.nebulaA}"/><stop offset="55%" stop-color="${pal.nebulaB}"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/></radialGradient>`;

    content = renderPanel({
      lineStrings, boundRings,
      clipId: `cl-${idBase}`,
      vx: 0, vy: 0, vw: W, vh: H, pal,
      subLabel: ''
    });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${c.n} (${c.a}) star chart">
  <defs>
    <radialGradient id="bg-${idBase}" cx="50%" cy="48%" r="68%">
      <stop offset="0%" stop-color="${pal.bgCore}"/>
      <stop offset="58%" stop-color="${pal.bgMid}"/>
      <stop offset="100%" stop-color="${pal.bgEdge}"/>
    </radialGradient>
    ${defsExtra}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg-${idBase})"/>
  ${content}
  <g transform="translate(13,13)">
    <circle cx="4.5" cy="6.5" r="2.2" fill="${pal.dotTint}"/>
    <text x="11" y="9.5" font-family="system-ui,-apple-system,Segoe UI,sans-serif" letter-spacing="1.2"><tspan fill="rgba(255,255,255,0.88)" font-size="9.5" font-weight="700">${c.a.toUpperCase()}</tspan><tspan fill="${pal.badgeColor}" fill-opacity="0.78" font-size="8" font-weight="600">  ·  ${pal.badgeText}</tspan></text>
  </g>
  <g transform="translate(${W - 22},18)" opacity="0.46">
    <path d="M0 9V0M-3 3.2 0 0l3 3.2" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="0" y="-4" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="6.5" font-weight="700">N</text>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="rgba(255,255,255,0.06)"/>
</svg>\n`;
}

let totalBytes = 0;
for (const c of constellations) {
  const svg = buildSvg(c);
  const outPath = path.join(outDir, `${c.a.toLowerCase()}.svg`);
  fs.writeFileSync(outPath, svg, 'utf8');
  totalBytes += Buffer.byteLength(svg, 'utf8');
}

console.log(`Generated ${constellations.length} SVG constellation charts (${(totalBytes / 1024).toFixed(1)} KB total) in ${outDir}`);
