/* AstronomyHub built-in astronomy AI.
   Runs entirely in the browser: no API key, no server, no external requests
   beyond loading the site's own catalog files on demand. */
(function () {
  'use strict';

  var script = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (/astro-ai\.js(\?|$)/.test(scripts[i].src || '')) return scripts[i];
    }
    return null;
  })();
  var SITE_BASE = '';
  if (script && script.src) SITE_BASE = script.src.replace(/js\/astro-ai\.js(\?.*)?$/, '');

  function getKB() {
    return (window.ASTRO_KB && Array.isArray(window.ASTRO_KB.entries)) ? window.ASTRO_KB : null;
  }

  var STOPWORDS = {};
  ('a an the is are was were be been being am do does did can could would should will shall may might must ' +
   'i me my we our us you your he she it its they them their this that these those there here ' +
   'and or but if then than so as of in on at to for from by with without about into over under ' +
   'what which who whom whose when where why how whats whats please tell show give explain describe ' +
   'know want need like let us just also very really more most much many any some ' +
   'far big large long small old hot cold distance size number moons planet planets star stars ' +
   'isnt arent doesnt dont didnt cant couldnt wont wouldnt').split(' ').forEach(function (word) { STOPWORDS[word] = true; });

  function stripDiacritics(text) {
    var value = String(text);
    if (value.normalize) {
      try { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* older browser */ }
    }
    return value;
  }

  function norm(text) {
    return stripDiacritics(text)
      .toLowerCase()
      .replace(/['\u2019]/g, '')
      .replace(/[^a-z0-9*+.]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokens(text) {
    return norm(text).split(' ').filter(function (token) {
      return token && !STOPWORDS[token];
    });
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var prev = [];
    for (var j = 0; j <= b.length; j++) prev[j] = j;
    for (var i = 1; i <= a.length; i++) {
      var current = [i];
      for (var k = 1; k <= b.length; k++) {
        current[k] = Math.min(
          prev[k] + 1,
          current[k - 1] + 1,
          prev[k - 1] + (a.charAt(i - 1) === b.charAt(k - 1) ? 0 : 1)
        );
      }
      prev = current;
    }
    return prev[b.length];
  }

  function uniquePush(list, value) {
    if (value && list.indexOf(value) === -1) list.push(value);
  }

  var UNIT_NAMES = {
    'light-year': 'light-year', 'light year': 'light-year', 'light years': 'light-year', 'light-years': 'light-year', 'ly': 'light-year',
    'astronomical unit': 'AU', 'astronomical units': 'AU', 'au': 'AU',
    'parsec': 'parsec', 'parsecs': 'parsec', 'pc': 'parsec',
    'kilometer': 'km', 'kilometers': 'km', 'kilometre': 'km', 'kilometres': 'km', 'km': 'km',
    'mile': 'mile', 'miles': 'mile', 'mi': 'mile',
    'meter': 'm', 'meters': 'm', 'metre': 'm', 'metres': 'm', 'm': 'm'
  };
  var UNIT_KM = { 'km': 1, 'm': 0.001, 'mile': 1.609344, 'AU': 149597870.7, 'light-year': 9460730472580.8, 'parsec': 30856775814913.7 };

  function formatNumber(value) {
    if (!isFinite(value)) return '';
    var abs = Math.abs(value);
    if (abs >= 1e12) return (value / 1e12).toFixed(2).replace(/\.?0+$/, '') + ' trillion';
    if (abs >= 1e9) return (value / 1e9).toFixed(2).replace(/\.?0+$/, '') + ' billion';
    if (abs >= 1e6) return (value / 1e6).toFixed(2).replace(/\.?0+$/, '') + ' million';
    if (abs >= 1000) return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
    if (abs >= 10) return String(Math.round(value));
    return String(Number(value.toFixed(3)));
  }

  function tryUnitConversion(question) {
    var q = norm(question);
    var match = q.match(/(?:convert\s+)?(-?\d+(?:\.\d+)?)?\s*(light years?|light-years?|ly|astronomical units?|au|parsecs?|pc|kilometers?|kilometres?|km|miles?|mi|meters?|metres?)\s+(?:in|to|into|per|is|equals?)\s+(?:a|an|one)?\s*(light years?|light-years?|ly|astronomical units?|au|parsecs?|pc|kilometers?|kilometres?|km|miles?|mi|meters?|metres?)/);
    if (!match) return null;
    var from = UNIT_NAMES[match[2]];
    var to = UNIT_NAMES[match[3]];
    if (!from || !to || from === to) return null;
    var amount = match[1] ? parseFloat(match[1]) : 1;
    var km = amount * UNIT_KM[from];
    var value = km / UNIT_KM[to];
    return '**' + formatNumber(amount) + ' ' + from + '** is about **' + formatNumber(value) + ' ' + to + '**.' +
      (from === 'light-year' ? ' A light-year is a distance, not a time.' : '');
  }

  // ---------------------------------------------------------------- datasets
  var DATASETS = {
    exoplanets: { global: 'PLANET_DATA', file: 'exoplanets-data.js', label: 'exoplanet catalog', build: buildExoplanets },
    stars: { global: 'STAR_DATA', file: 'stars-data.js', label: 'star catalog', build: buildStars },
    nebulae: { global: 'NEBULA_DATA', file: 'nebulae-data.js', label: 'nebula catalog', build: buildNebulae },
    pulsars: { global: 'PULSAR_DATA', file: 'pulsars-data.js', label: 'pulsar catalog', build: buildPulsars },
    quasars: { global: 'QUASAR_DATA', file: 'quasars-data.js', label: 'quasar catalog', build: buildQuasars }
  };
  var datasetEntries = {};
  var datasetPending = {};
  var datasetFailed = {};

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var el = document.createElement('script');
      el.src = src;
      el.async = true;
      el.onload = function () { resolve(); };
      el.onerror = function () { reject(new Error('Could not load ' + src)); };
      document.head.appendChild(el);
    });
  }

  function loadDataset(key, silent) {
    var ds = DATASETS[key];
    if (!ds) return Promise.resolve(false);
    if (window[ds.global]) {
      if (!datasetEntries[key]) datasetEntries[key] = ds.build(window[ds.global]);
      return Promise.resolve(true);
    }
    if (datasetFailed[key]) return Promise.resolve(false);
    if (datasetPending[key]) return datasetPending[key];
    datasetPending[key] = loadScript(SITE_BASE + 'js/' + ds.file).then(function () {
      if (!window[ds.global]) throw new Error('Catalog missing');
      datasetEntries[key] = ds.build(window[ds.global]);
      return true;
    }).catch(function () {
      datasetFailed[key] = true;
      return false;
    });
    return datasetPending[key];
  }

  function ensureExplanations() {
    if (explanationList().length) return Promise.resolve();
    if (window.__astroExplainPromise) return window.__astroExplainPromise;
    window.__astroExplainPromise = loadScript(SITE_BASE + 'js/astro-ai-explanations.js').catch(function () { return null; });
    return window.__astroExplainPromise;
  }

  function ensureKB() {
    var kbReady;
    if (getKB()) kbReady = Promise.resolve();
    else if (window.__astroKBPromise) kbReady = window.__astroKBPromise;
    else {
      window.__astroKBPromise = loadScript(SITE_BASE + 'js/astro-ai-kb.js').catch(function () { return null; });
      kbReady = window.__astroKBPromise;
    }
    return Promise.all([kbReady, ensureExplanations()]).then(function () { });
  }

  function constellationName(code) {
    if (!code) return '';
    var entries = getKB() ? getKB().entries : [];
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].t === 'constellation' && entries[i].x && entries[i].x.Abbreviation === code) return entries[i].n;
    }
    return code;
  }

  function slugify(text) {
    var value = String(text).toLowerCase();
    if (value.normalize) {
      try { value = value.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* older browser */ }
    }
    return value.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function buildExoplanets(list) {
    return (list || []).map(function (p) {
      var facts = [];
      var stats = {};
      stats['Host star'] = p.h || 'unknown';
      if (p.d) stats['Distance from Earth'] = String(p.d) + ' light-years';
      if (p.p) stats['Orbital period'] = String(p.p) + ' days';
      if (p.r) stats['Radius'] = String(p.r) + ' Earth radii';
      if (p.ma) stats['Mass'] = p.ma > 100 ? (p.ma / 317.8).toFixed(2).replace(/\.?0+$/, '') + ' Jupiter masses' : String(p.ma) + ' Earth masses';
      if (p.a) stats['Semi-major axis'] = String(p.a) + ' AU';
      if (p.t) stats['Equilibrium temperature'] = String(p.t) + ' K';
      if (p.te) stats['Host star temperature'] = String(p.te) + ' K';
      if (p.m) stats['Discovery method'] = p.m;
      if (p.y) stats['Discovery year'] = String(p.y);
      if (p.sp) stats['Stellar type'] = p.sp;
      var summary = p.n + ' is an exoplanet' + (p.h ? ' orbiting the star ' + p.h : '') + '.';
      if (p.d) summary += ' It lies about ' + p.d + ' light-years away.';
      if (p.p) summary += ' It completes an orbit in about ' + p.p + ' days.';
      if (p.r) facts.push('Its radius is about ' + p.r + ' times Earth\'s.');
      if (p.ma) facts.push(p.ma > 100 ? 'Its mass is roughly ' + (p.ma / 317.8).toFixed(1) + ' Jupiter masses.' : 'Its mass is about ' + p.ma + ' Earth masses.');
      if (p.t) facts.push('Its estimated equilibrium temperature is about ' + p.t + ' K (' + Math.round(p.t - 273.15) + ' C).');
      if (p.m) facts.push('It was found using the ' + p.m.toLowerCase() + ' method' + (p.y ? ' in ' + p.y : '') + '.');
      return { n: p.n, t: 'exoplanet', a: [p.h ? 'planet around ' + p.h : ''], s: summary, f: facts, x: stats, r: [p.h], p: 'pages/exoplanets/' + slugify(p.n) + '.html' };
    });
  }

  function buildStars(list) {
    return (list || []).map(function (s) {
      var facts = [];
      var stats = {};
      if (s.c) stats['Constellation'] = s.c;
      if (s.d) stats['Distance'] = String(s.d) + ' light-years';
      if (typeof s.m === 'number') stats['Apparent magnitude'] = String(s.m);
      if (typeof s.ab === 'number') stats['Absolute magnitude'] = String(s.ab);
      if (s.s) stats['Spectral type'] = s.s;
      if (s.l) stats['Luminosity'] = '~' + formatNumber(s.l) + ' x the Sun';
      var summary = (s.n || 'This star') + ' is a star' + (s.c ? ' in the constellation ' + s.c : '') + (s.d ? ', about ' + s.d + ' light-years away' : '') + '.';
      if (typeof s.m === 'number') facts.push('Its apparent magnitude is ' + s.m + (s.m <= 6 ? ', so it is visible to the naked eye under dark skies.' : ', which is below naked-eye visibility.'));
      if (s.s) facts.push('Its spectral type is ' + s.s + '.');
      if (s.l) facts.push('It is roughly ' + formatNumber(s.l) + ' times as luminous as the Sun.');
      return { n: s.n, t: 'star', a: [], s: summary, f: facts, x: stats, r: [s.c], p: 'pages/stars.html' };
    });
  }

  function buildNebulae(list) {
    return (list || []).map(function (n) {
      var base = n.cn || String(n.n || '').replace(/\s*\(.*$/, '');
      var aliases = [];
      if (n.cn) uniquePush(aliases, n.cn);
      (n.ids || []).forEach(function (id) { uniquePush(aliases, id); });
      var paren = String(n.n || '').match(/\(([^)]+)\)/);
      if (paren) paren[1].split(/\s*[\/,;]\s*/).forEach(function (part) { uniquePush(aliases, part); });
      uniquePush(aliases, base);
      var summary = (n.n || base) + ' is ' + (/^[aeiou]/i.test(n.tl || '') ? 'an ' : 'a ') + (n.tl || 'nebula') + (n.c ? ' in the constellation ' + constellationName(n.c) : '') + '.';
      var facts = [];
      var stats = { 'Type': n.tl || n.t || 'nebula' };
      if (n.c) stats['Constellation'] = constellationName(n.c);
      if (n.size) stats['Apparent size'] = n.size + (n.size2 ? ' x ' + n.size2 : '') + ' arcminutes';
      if (n.mag) stats['Apparent magnitude'] = String(n.mag);
      if (n.ids && n.ids.length) stats['Catalog IDs'] = n.ids.slice(0, 4).join(', ');
      if (n.ras) facts.push('Its position is about right ascension ' + n.ras + ', declination ' + n.decs + '.');
      if (n.size) facts.push('It spans roughly ' + n.size + ' arcminutes' + (n.size2 ? ' by ' + n.size2 + ' arcminutes' : '') + ' on the sky.');
      return { n: n.n, t: 'nebula', a: aliases, s: summary, f: facts, x: stats, r: [n.c ? constellationName(n.c) : ''], p: 'pages/nebulae/' + n.s + '.html' };
    });
  }

  function buildPulsars(list) {
    return (list || []).map(function (p) {
      var stats = {};
      if (p.p) stats['Period'] = p.p + ' seconds';
      if (p.dist) stats['Distance'] = p.dist + ' kpc';
      if (p.age) stats['Characteristic age'] = formatNumber(p.age) + ' years';
      if (p.dm) stats['Dispersion measure'] = String(p.dm);
      if (p.survey) stats['Surveys'] = String(p.survey);
      if (p.binary) stats['Binary'] = 'Yes';
      var summary = (p.n || 'This pulsar') + ' is a pulsar' + (p.tags && p.tags.length ? ' (' + p.tags.join(', ') + ')' : '') + (p.dist ? ', about ' + p.dist + ' kiloparsecs away' : '') + '.';
      var facts = [];
      if (p.p) facts.push('It spins once about every ' + p.p + ' seconds.');
      if (p.edot) facts.push('It loses energy at roughly ' + formatNumber(p.edot) + ' ergs per second.');
      return { n: p.n, t: 'pulsar', a: [], s: summary, f: facts, x: stats, r: ['Neutron star'], p: 'pages/pulsars/' + p.s + '.html' };
    });
  }

  function buildQuasars(list) {
    return (list || []).map(function (q) {
      var stats = {};
      if (q.z !== undefined) stats['Redshift'] = String(q.z);
      if (q.mag) stats['Apparent magnitude'] = String(q.mag);
      if (q.sub) stats['Type'] = q.sub;
      var summary = (q.n || 'This quasar') + ' is a quasar' + (q.z !== undefined ? ' at redshift ' + q.z : '') + (q.mag ? ', with apparent magnitude ' + q.mag : '') + '.';
      var facts = [];
      if (q.z !== undefined) facts.push('Its redshift of ' + q.z + ' means its light has been stretched by cosmic expansion.');
      if (q.sub) facts.push('It is classified as a ' + q.sub.toLowerCase() + '.');
      return { n: q.n, t: 'quasar', a: [], s: summary, f: facts, x: stats, r: ['Quasar', 'Black hole'], p: 'pages/quasars/' + q.s + '.html' };
    });
  }

  function inferDomains(question) {
    var q = norm(question);
    var domains = [];
    function add(key) { if (domains.indexOf(key) === -1) domains.push(key); }
    if (/\b(exoplanet|extrasolar|trappist|kepler|toi|wasp|k2|gj|hat p|hat-p|corot|proxima [bcdef]|[a-z]+ ?\d+ ?[b-h])\b/i.test(q)) add('exoplanets');
    if (/\b(nebula|nebulae|ngc|ic \d|messier|sh2|abell|barnard|lbn|ldn|crab|orion|eagle|helix|horsehead|trifid)\b/i.test(q)) add('nebulae');
    if (/\b(sirius|betelgeuse|rigel|vega|polaris|proxima|alpha centauri|altair|deneb|arcturus|aldebaran|antares|canopus|spica|fomalhaut|mira)\b/i.test(q)) add('stars');
    if (/\b(pulsar|psr)\b/i.test(q)) add('pulsars');
    if (/\b(quasar|sdss j|blazar|3c 273)\b/i.test(q)) add('quasars');
    return domains;
  }

  // ---------------------------------------------------------------- matching
  var index = null;

  function aliasForms(entry) {
    var forms = [];
    var seen = {};
    function add(text, force) {
      var n = norm(text);
      if (!n || seen[n]) return;
      var t = tokens(text);
      if (!t.length && !force) return;
      seen[n] = true;
      forms.push({ norm: n, tokens: t });
    }
    add(entry.n, true);
    (entry.a || []).forEach(function (alias) { add(alias, false); });
    var paren = String(entry.n || '').match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (paren) {
      add(paren[1], true);
      paren[2].split(/\s*[\/,;]\s*/).forEach(function (part) { add(part, false); });
    }
    return forms;
  }

  function rebuildIndex() {
    var raw = [];
    var seen = {};
    function add(entry) {
      if (!entry || !entry.n) return;
      var key = norm(entry.n);
      if (!key || seen[key]) return;
      seen[key] = true;
      raw.push({
        entry: entry,
        forms: aliasForms(entry)
      });
    }
    var kb = getKB();
    if (kb) kb.entries.forEach(add);
    Object.keys(datasetEntries).forEach(function (key) {
      datasetEntries[key].forEach(add);
    });
    index = raw;
  }

  function scoreForm(qNorm, qTokens, form) {
    var score = 0;
    if (qNorm === form.norm) return 2000;
    if ((' ' + qNorm + ' ').indexOf(' ' + form.norm + ' ') !== -1) {
      score += 600 + form.tokens.length * 50;
    } else if ((' ' + form.norm + ' ').indexOf(' ' + qNorm + ' ') !== -1 && qTokens.length >= 1) {
      score += 500 + qTokens.length * 30;
    }
    var matched = 0;
    var fuzzy = 0;
    for (var i = 0; i < qTokens.length; i++) {
      var qt = qTokens[i];
      var hit = false;
      var isFuzzy = false;
      for (var j = 0; j < form.tokens.length; j++) {
        var ct = form.tokens[j];
        if (qt === ct) { hit = true; break; }
        if (qt.length >= 5 && ct.length >= 5) {
          var max = qt.length >= 8 && ct.length >= 8 ? 2 : 1;
          if (Math.abs(qt.length - ct.length) <= max && levenshtein(qt, ct) <= max) {
            hit = true;
            isFuzzy = true;
            break;
          }
        }
      }
      if (hit) {
        matched += isFuzzy ? 0.7 : 1;
        if (isFuzzy) fuzzy++;
      }
    }
    score += form.tokens.length ? (matched / form.tokens.length) * 300 : 0;
    score += (matched / Math.max(1, qTokens.length)) * 120;
    if (fuzzy) score -= fuzzy * 15;
    return score;
  }

  function findMatches(qNorm, qTokens, limit) {
    if (!index) rebuildIndex();
    var results = [];
    for (var i = 0; i < index.length; i++) {
      var item = index[i];
      var best = 0;
      for (var j = 0; j < item.forms.length; j++) {
        var score = scoreForm(qNorm, qTokens, item.forms[j]);
        if (score > best) best = score;
      }
      if (best > 0) results.push({ entry: item.entry, score: best });
    }
    results.sort(function (a, b) { return b.score - a.score; });
    var out = [];
    var seen = {};
    for (var k = 0; k < results.length && out.length < limit; k++) {
      var key = results[k].entry.n + '|' + results[k].entry.t;
      if (seen[key]) continue;
      seen[key] = true;
      out.push(results[k]);
    }
    return out;
  }

  // ---------------------------------------------------------------- intents
  // Conversational small talk is matched against the whole (normalised) message
  // so a greeting plus a real question ("hi, tell me about Mars") still gets answered.
  var SMALL_TALK = [
    { id: 'howAreYou', re: /^(?:(?:hey|hi|hello|yo|sup|wassup|whats up|ok|okay|so|well|and)(?: astro)? )*(?:how are you(?: doing| today| going)?|how are u|how r u|howre you|how r you|how is it going|hows it going|how is everything|how are things|hows things|how have you been|how you doing|how you doin|how do you do|whats up|what is up|whats good|what is good|wassup|wazzup|whassup|sup|you good|you ok|you okay|you alright|hope you are (?:well|good|having a good day)|hope youre (?:well|good|having a good day))(?:(?: today| astro| there| buddy| mate| friend| my friend| again| now| lately))?$/ },
    { id: 'greeting', re: /^(?:(?:hi|hello|hey|yo|hiya|heya|howdy|greetings|salutations|wassup|wazzup|whassup|sup|whats up|hola|bonjour|namaste|good morning|good afternoon|good evening|good day|morning|afternoon|evening)(?: |$))+(?:(?:there|astro|again|everyone|all|friend|buddy|mate|bot|my friend|guys|dude|bro)(?: |$))*$/ },
    { id: 'thanks', re: /^(?:(?:wow|oh|ok|okay|cool|great|awesome|perfect|nice|alright|aight|much) )*(?:thanks|thank you|thank u|thank ya|many thanks|thx|ty|cheers|appreciate it|i appreciate it|much appreciated|that helped|that helps|youre the best|you are the best)(?:(?: a lot| so much| very much| a ton| again| astro| buddy| mate| friend| dude| man| for the help| for your help| for that| that helps| that helped))*$/ },
    { id: 'farewell', re: /^(?:(?:ok|okay|alright|well|so) )*(?:bye bye|bye|goodbye|good night|gn|see you(?: later| soon| around| tomorrow| astro)?|see ya|cya|catch you later|catch ya later|later|take care|peace out|im out|gotta go|talk later|talk soon|have a good (?:day|night|one))(?:(?: astro| buddy| mate| friend| dude| man| everyone| all| for now| then))*$/ },
    { id: 'praise', re: /^(?:(?:oh|wow|whoa|haha|hah|ok|okay|that (?:was|is)|youre|you are) )*(?:youre (?:awesome|amazing|great|cool|the best|smart|helpful|good|a legend|brilliant|so good)|you are (?:awesome|amazing|great|cool|the best|smart|helpful|good|a legend|brilliant|so good)|nice(?: job| one| work)?|good (?:job|bot|answer|work)|well done|love (?:it|you)|awesome|cool|wow|amazing|brilliant|perfect|great|incredible|fantastic|legendary|nailed it)(?:(?: astro| buddy| mate| friend| bot| dude| man| thanks))*$/ }
  ];

  function detectSmallTalk(q) {
    for (var i = 0; i < SMALL_TALK.length; i++) {
      if (SMALL_TALK[i].re.test(q)) return SMALL_TALK[i].id;
    }
    return '';
  }

  // ---------------------------------------------------------------- question understanding
  // Questions are analysed by what they ask for (cause, mechanism, hypothetical,
  // comparison, yes/no, definition...) and answered against curated explanations
  // before the catalog matcher gets a chance to return a generic topic overview.
  var QUESTION_WORD_SET = {};
  ('why how what when where which who whom whose is are was were be been being am do does did can could would should will shall may might must have has had ' +
   'please tell show give explain describe me my i we our us you your it its that this these those there here and or but if then than so as of in on at to for from by with without about into over under ' +
   'really actually suddenly exactly just also very simply simple language terms words more most much many any some').split(' ').forEach(function (w) { QUESTION_WORD_SET[w] = true; });

  var GENERIC_ASPECT_WORDS = {};
  ('work works working happen happens happened happening form formed forming formation make makes making made get gets got come comes go goes going use used using').split(' ').forEach(function (w) { GENERIC_ASPECT_WORDS[w] = true; });

  var COMPAT_TYPES = {
    why: ['explain'],
    how: ['explain', 'why'],
    what_if: ['can'],
    difference: ['explain', 'why', 'how'],
    can: ['what_if', 'yesno'],
    yesno: ['can'],
    explain: ['why', 'how', 'what_if', 'definition', 'what'],
    what: ['definition', 'explain'],
    definition: ['explain', 'what']
  };

  function explanationList() {
    return Array.isArray(window.ASTRO_EXPLANATIONS) ? window.ASTRO_EXPLANATIONS : [];
  }

  function stemLoose(word) {
    var w = String(word || '');
    if (w.length <= 3 || /^\d+$/.test(w)) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/sses$/.test(w)) return w.slice(0, -2);
    if (/ing$/.test(w) && w.length > 5) {
      var base = w.slice(0, -3);
      if (/([bdfglmnprt])\1$/.test(base)) base = base.slice(0, -1);
      return base;
    }
    if (/ed$/.test(w) && w.length > 4) {
      var b2 = w.slice(0, -2);
      if (/([bdfglmnprt])\1$/.test(b2)) b2 = b2.slice(0, -1);
      return b2;
    }
    if (/s$/.test(w) && !/ss$/.test(w) && !/us$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function termHitsWord(term, word) {
    var a = norm(term);
    var b = String(word || '');
    if (!a || !b) return false;
    if (a === b) return true;
    var sa = stemLoose(a);
    var sb = stemLoose(b);
    if (sa === sb) return true;
    var min = Math.min(sa.length, sb.length);
    if (min >= 4 && (sa.indexOf(sb) === 0 || sb.indexOf(sa) === 0)) return true;
    return false;
  }

  function termInQuestion(words, qNorm, term) {
    var t = norm(term);
    if (!t) return false;
    if (t.indexOf(' ') !== -1) return (' ' + qNorm + ' ').indexOf(' ' + t + ' ') !== -1;
    for (var i = 0; i < words.length; i++) {
      if (termHitsWord(t, words[i])) return true;
    }
    return false;
  }

  function stripPoliteness(text) {
    var t = String(text || '').trim().toLowerCase();
    t = t.replace(/^(?:please\s+|hey\s+|hi\s+|hello\s+)?(?:can|could|would|will)\s+you\s+(?:please\s+)?/, '');
    t = t.replace(/^please\s+/, '');
    return t;
  }

  function analyzeQuestion(question) {
    var raw = String(question || '').replace(/\s+/g, ' ').trim();
    var qNorm = norm(raw);
    var words = qNorm ? qNorm.split(' ') : [];
    var s = norm(stripPoliteness(raw));
    var info = {
      raw: raw, norm: qNorm, words: words, stripped: s,
      primary: 'overview', simple: false, followUp: false, compareEntities: []
    };
    info.simple = /\b(?:simpler|simply|simple terms|simple language|in simple|eli5|like im 5|like i am 5|like i m 5|plain english|easy words|dumb it down|for a beginner|for a kid|in one sentence)\b/.test(qNorm);
    if (/\bwhat\s+if\b/.test(s) || /\bwhat\s+(?:would\s+|will\s+|could\s+|might\s+)?happens?\s+if\b/.test(s) || /\bwhat\s+(?:would|will|could|might)\s+happen\b/.test(s) || /^(?:suppose|imagine|hypothetically)\b/.test(s)) info.primary = 'what_if';
    else if (/^why\b|\bwhat\s+causes?\b|\bwhat\s+makes?\b|\bhow\s+come\b/.test(s)) info.primary = 'why';
    else if (/^how\b/.test(s)) info.primary = 'how';
    else if (/\b(?:difference|differences)\s+between\b|\bcompare\b|\bcompared\b|\bversus\b|\bvs\b|\b(?:bigger|larger|smaller|hotter|colder|closer|farther|further|brighter|dimmer|older|younger|heavier|lighter|faster|slower|more|less)\s+than\b|^which\b.*\b(?:bigger|larger|smaller|hotter|colder|closer|farther|brighter|dimmer|older|younger|heavier|lighter|faster|slower)\b/.test(s)) info.primary = 'difference';
    else if (/^can\b|^could\b|\bis\s+it\s+possible\b|\bpossible\s+(?:for|to)\b/.test(s)) info.primary = 'can';
    else if (/^(?:does|do|did|is|are|was|were|has|have|will|would)\b/.test(s)) info.primary = 'yesno';
    else if (/^explain\b|^describe\b|^define\b|\bexplain\s+(?:why|how|what)\b/.test(s)) info.primary = 'explain';
    else if (/^(?:what|which|who|whom|whose|when|where)\b/.test(s)) info.primary = 'what';
    else if (/\bexplain\b/.test(s)) info.primary = 'explain';
    else if (/\bhow\b/.test(s)) info.primary = 'how';
    var contentWords = words.filter(function (w) { return !QUESTION_WORD_SET[w]; });
    var followRe = /^(?:and|so|but|also|then)\b|\b(?:tell me more|more detail|more details|elaborate|go on|continue|say more|explain (?:that|it|this)|explain more|why is that|how so|what do you mean|more simply|in simpler|simpler terms|other moons|other planets|other stars|other bodies|does (?:this|that)|is (?:this|that) (?:true|the same|also)|does the same|can you (?:explain|simplify|rephrase)|what about|how about)\b/;
    var shortFollow = /^(?:why|how|really|and|so|what)\b[\s?!.]*$/.test(qNorm);
    var hasRef = /\b(it|its|that|this|they|them|those|these|one|ones)\b/.test(qNorm);
    info.followUp = followRe.test(qNorm) || shortFollow ||
      (hasRef && contentWords.length <= 4 && info.primary !== 'what_if') ||
      (info.simple && contentWords.length <= 2);
    if (info.primary === 'difference') info.compareEntities = extractCompareEntities(raw, qNorm);
    return info;
  }

  function cleanEntitySide(side) {
    var t = norm(side);
    var guard = 0;
    while (guard++ < 5) {
      var next = t.replace(/^(?:the|a|an|our|their|why|how|when|where|which|who|what|would|will|can|could|is|are|was|were|do|does|did)\s+/, '');
      if (next === t) break;
      t = next;
    }
    t = t.replace(/^(?:much |far |way |a lot |slightly |significantly )?(?:hotter|colder|warmer|cooler|bigger|larger|smaller|closer|farther|further|brighter|dimmer|older|younger|heavier|lighter|denser|faster|slower|more massive|less massive)(?:\s+than)?\s+/, '');
    return t
      .replace(/\b(?:in simple terms|in simple language|simply|please|exactly|really|actually|by the way)\b.*$/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function extractCompareEntities(raw, qNorm) {
    var cleaned = String(raw || '').toLowerCase().replace(/[?!]+$/, '').replace(/\s+/g, ' ').trim();
    var text = ' ' + cleaned + ' ';
    var pairs = [
      /\bbetween\s+(.+?)\s+and\s+(.+)$/,
      /\bcompare\s+(.+?)\s+(?:and|to|with|vs|versus)\s+(.+)$/,
      /\b(?:difference|differences)\s+(?:between\s+)?(.+?)\s+(?:and|vs|versus)\s+(.+)$/,
      /\b(.+?)\s+(?:bigger|larger|smaller|hotter|colder|closer|farther|further|brighter|dimmer|older|younger|heavier|lighter|faster|slower)\s+than\s+(.+)$/,
      /(?:,\s*|\b(?:is|are)\s+)([a-z][a-z' -]*?)\s+or\s+([a-z][a-z' -]*?)\s*$/,
      /\b(.+?)\s+(?:vs|versus)\s+(.+)$/
    ];
    for (var i = 0; i < pairs.length; i++) {
      var m = text.match(pairs[i]);
      if (!m) continue;
      var a = cleanEntitySide(m[1]);
      var b = cleanEntitySide(m[2]);
      if (a && b && a !== b) return [a, b];
    }
    return [];
  }

  function entryIntent(entry, info) {
    var primary = info ? info.primary : '';
    if (primary === 'difference' || entry.type === 'difference') return 'compare';
    if (primary === 'what_if' || entry.type === 'what_if') return 'whatIf';
    if (primary === 'can' || entry.type === 'can') return 'possibility';
    if (primary === 'yesno' && (entry.types || []).indexOf('yesno') !== -1) return 'yesno';
    if (entry.type === 'yesno') return 'yesno';
    return entry.type || 'explain';
  }

  function entryTopicLabel(entry) {
    return entry.topicLabel || (entry.topics && entry.topics[0]) || entry.q || '';
  }

  function relatedSuggestions(entry, limit) {
    if (entry && entry.suggestions && entry.suggestions.length) return entry.suggestions.slice(0, limit || 3);
    return [];
  }

  function rememberExplanation(entry) {
    contextExplanation = entry;
    contextEntry = null;
    contextTopic = entryTopicLabel(entry);
    contextKind = entry.kind || 'concept';
  }

  function explanationResult(entry, info, override) {
    override = override || {};
    var answer;
    if (override.answer) answer = override.answer;
    else if (info && info.simple) answer = '**In simpler terms:** ' + (entry.simple || entry.direct);
    else {
      answer = entry.direct;
      var details = (entry.detail || []).filter(Boolean);
      if (details.length) answer += '\n\n' + details.map(function (line) { return '- ' + line; }).join('\n');
    }
    var links = [];
    if (entry.link) links.push({ label: entry.linkLabel || 'Open related guide', href: SITE_BASE + entry.link });
    rememberExplanation(entry);
    return {
      answer: answer,
      links: links,
      suggestions: relatedSuggestions(entry, 3),
      note: override.note || 'Curated explanation from AstronomyHub\'s knowledge base.',
      confidence: override.confidence || 0.93,
      usedModel: 'builtin',
      intent: override.intent || entryIntent(entry, info),
      topic: entryTopicLabel(entry),
      kind: entry.kind || 'concept',
      direct: true,
      partial: false,
      skipWeb: true,
      source: 'explanations'
    };
  }

  function scoreExplanation(entry, info, qNorm, qWords) {
    var avoid = entry.avoid || [];
    for (var a = 0; a < avoid.length; a++) {
      if ((' ' + qNorm + ' ').indexOf(' ' + norm(avoid[a]) + ' ') !== -1) return 0;
    }
    var primary = info.primary;
    var typeScore = 0;
    if (entry.type === primary) typeScore = 6;
    else if ((entry.types || []).indexOf(primary) !== -1) typeScore = 5;
    else if (COMPAT_TYPES[primary] && COMPAT_TYPES[primary].indexOf(entry.type) !== -1) typeScore = 3;
    if (!typeScore) return 0;
    var score = typeScore;
    var entities = entry.entities || [];
    if (entities.length) {
      for (var e = 0; e < entities.length; e++) {
        if (!termInQuestion(qWords, qNorm, entities[e])) return 0;
        score += 5;
      }
    } else {
      var topics = entry.topics || [];
      if (!topics.length) return 0;
      var topicHits = 0;
      for (var t = 0; t < topics.length; t++) {
        if (termInQuestion(qWords, qNorm, topics[t])) {
          topicHits++;
          if (topicHits <= 2) score += 5;
        }
      }
      if (!topicHits) return 0;
    }
    var aspects = entry.aspects || [];
    if (aspects.length) {
      var aspectHits = 0;
      for (var x = 0; x < aspects.length; x++) {
        var term = aspects[x];
        if (!termInQuestion(qWords, qNorm, term)) continue;
        aspectHits++;
        if (aspectHits <= 4) score += norm(term).indexOf(' ') !== -1 ? 4 : 3;
      }
      if (!aspectHits) return 0;
    }
    var alias = norm(entry.q || '');
    if (alias && alias === info.norm) score += 10;
    return score;
  }

  function matchExplanations(question, info, contextTopic, forceExpand) {
    var list = explanationList();
    if (!list.length) return [];
    info = info || analyzeQuestion(question);
    var qNorm = info.norm;
    var qWords = info.words;
    if (contextTopic && (forceExpand || info.followUp || info.simple)) {
      qNorm = norm(contextTopic + ' ' + question);
      qWords = qNorm ? qNorm.split(' ') : [];
    }
    var scored = [];
    for (var i = 0; i < list.length; i++) {
      var score = scoreExplanation(list[i], info, qNorm, qWords);
      if (score >= 10) scored.push({ entry: list[i], score: score });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored;
  }

  function clarifyFollowUp(question, info) {
    var answer = (info && info.simple)
      ? 'Which topic should I explain more simply? Name the object or phenomenon — for example, "Explain dark matter in simple language."'
      : 'What does "that" or "it" refer to? Tell me the topic and I\'ll explain — for example, "Why does the Moon have phases?"';
    return {
      answer: answer,
      suggestions: defaultSuggestions(),
      confidence: 0.5,
      usedModel: 'builtin',
      intent: 'clarify',
      direct: true,
      partial: true,
      skipWeb: true
    };
  }

  function followUpAnswer(question, info) {
    var q = info.norm;
    var exp = contextExplanation;
    var entry = contextEntry;
    if (!exp && !entry) return null;
    if (info.simple) {
      if (exp) {
        return explanationResult(exp, info, {
          answer: '**In simpler terms:** ' + (exp.simple || exp.direct),
          intent: 'followup'
        });
      }
      return {
        answer: '**In simpler words:** ' + entry.s + (entry.f && entry.f.length ? ' ' + entry.f[0] : ''),
        links: [linkFor(entry)].filter(Boolean),
        suggestions: (entry.r || []).slice(0, 3),
        confidence: 0.75,
        usedModel: 'builtin',
        intent: 'followup',
        topic: entry.n,
        kind: entry.t,
        direct: false,
        partial: false,
        skipWeb: true
      };
    }
    if (exp) {
      var fups = exp.followUps || [];
      for (var i = 0; i < fups.length; i++) {
        var re = null;
        try { re = new RegExp(fups[i].match, 'i'); } catch (e) { re = null; }
        if (re && re.test(q)) {
          return explanationResult(exp, info, { answer: fups[i].answer, intent: 'followup' });
        }
      }
      var cross = findFollowUpAcrossExplanations(info, exp.id);
      if (cross) return explanationResult(cross.entry, info, { answer: cross.text, intent: 'followup' });
      var details = (exp.detail || []).filter(Boolean);
      var full = exp.direct + (details.length ? '\n\n' + details.map(function (line) { return '- ' + line; }).join('\n') : '');
      if (/\b(?:more|detail|details|elaborate|go on|continue|say more|tell me more)\b/.test(q)) {
        return explanationResult(exp, info, { answer: full, intent: 'followup' });
      }
      if (/^(?:why|how)\b|\bwhy is that\b|\bhow so\b|\breally\b/.test(q)) {
        return explanationResult(exp, info, { answer: full, intent: 'followup' });
      }
      if (explanationMentions(exp, info)) {
        return explanationResult(exp, info, { answer: full, intent: 'followup' });
      }
      return null;
    }
    if (entry) return contextFollowUpAnswer(question);
    return null;
  }

  function explanationMentions(exp, info) {
    var words = (info && info.words) || [];
    var content = words.filter(function (w) { return !QUESTION_WORD_SET[w]; });
    if (!content.length) return true;
    var terms = (exp.topics || []).concat(exp.entities || [], exp.aspects || []);
    var label = norm(exp.topicLabel || '');
    if (label) terms = terms.concat(label.split(' '));
    for (var i = 0; i < terms.length; i++) {
      if (terms[i] && termInQuestion(words, info.norm, terms[i])) return true;
    }
    return false;
  }

  function findFollowUpAcrossExplanations(info, excludeId) {
    var list = explanationList();
    var words = (info && info.words) || [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e || e.id === excludeId) continue;
      var fups = e.followUps || [];
      if (!fups.length) continue;
      var terms = (e.entities || []).concat(e.topics || []);
      var related = false;
      for (var t = 0; t < terms.length; t++) {
        if (terms[t] && termInQuestion(words, info.norm, terms[t])) { related = true; break; }
      }
      if (!related) continue;
      for (var f = 0; f < fups.length; f++) {
        var re = null;
        try { re = new RegExp(fups[f].match, 'i'); } catch (err) { re = null; }
        if (re && re.test(info.norm)) return { entry: e, text: fups[f].answer };
      }
    }
    return null;
  }

  function findEntryByNamePhrase(text) {
    var key = norm(text);
    if (!key) return null;
    if (!index) rebuildIndex();
    for (var i = 0; i < index.length; i++) {
      for (var j = 0; j < index[i].forms.length; j++) {
        if (index[i].forms[j].norm === key) return index[i].entry;
      }
    }
    return null;
  }

  function entryNamedInQuestion(entry, qNorm) {
    var forms = aliasForms(entry);
    for (var i = 0; i < forms.length; i++) {
      if ((' ' + qNorm + ' ').indexOf(' ' + forms[i].norm + ' ') !== -1) return true;
    }
    return false;
  }

  function otherEntryNamedInQuestion(qNorm, skipName) {
    if (!qNorm) return null;
    if (!index) rebuildIndex();
    if (!index || !index.length) return null;
    var padded = ' ' + qNorm + ' ';
    var skipKey = skipName ? norm(skipName) : '';
    for (var i = 0; i < index.length; i++) {
      var entry = index[i].entry;
      if (!entry || entry.t === 'concept' || entry.t === 'unit') continue;
      if (skipKey && norm(entry.n) === skipKey) continue;
      for (var j = 0; j < index[i].forms.length; j++) {
        var form = index[i].forms[j];
        if (!form.norm || form.norm.length < 3) continue;
        if (padded.indexOf(' ' + form.norm + ' ') !== -1) return entry;
      }
    }
    return null;
  }

  function answerCompareFromAnalysis(question, info) {
    var entities = (info && info.compareEntities) || [];
    if (entities.length < 2) return null;
    var a = findEntryByNamePhrase(entities[0]);
    var b = findEntryByNamePhrase(entities[1]);
    if (!a || !b || a.n === b.n) return null;
    var text = answerCompare([a, b]);
    if (!text) return null;
    contextEntry = a;
    contextExplanation = null;
    contextTopic = a.n;
    contextKind = a.t;
    return {
      answer: text,
      links: [linkFor(a), linkFor(b)].filter(Boolean),
      suggestions: [b.n],
      note: '',
      confidence: 0.86,
      usedModel: 'builtin',
      intent: 'compare',
      topic: a.n + ' / ' + b.n,
      kind: a.t,
      direct: true,
      partial: false,
      skipWeb: true
    };
  }

  function kbAspectTokens(entry, info) {
    var nameForms = aliasForms(entry);
    var nameWords = {};
    nameForms.forEach(function (form) {
      form.tokens.forEach(function (tok) { nameWords[tok] = true; });
    });
    var out = [];
    var words = (info && info.words) || [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w || QUESTION_WORD_SET[w] || GENERIC_ASPECT_WORDS[w] || nameWords[w]) continue;
      var stem = stemLoose(w);
      if (nameWords[stem]) continue;
      var skip = false;
      for (var nw in nameWords) {
        if (Object.prototype.hasOwnProperty.call(nameWords, nw) && (nw === stem || (Math.min(nw.length, stem.length) >= 4 && (nw.indexOf(stem) === 0 || stem.indexOf(nw) === 0)))) { skip = true; break; }
      }
      if (!skip && out.indexOf(stem) === -1) out.push(stem);
    }
    return out;
  }

  function factScoreForAspect(text, aspectTokens) {
    var value = norm(text);
    if (!value) return 0;
    var words = value.split(' ');
    var score = 0;
    for (var i = 0; i < aspectTokens.length; i++) {
      if (termInQuestion(words, value, aspectTokens[i])) score += 2;
    }
    if (/\b(?:because|due to|caused by|causes|results? from|leads? to|so that|therefore|which is why|comes from|made by|by |through|when |if )\b/.test(value)) score += 1;
    return score;
  }

  function explanatoryFallback(entry, question, info, intent) {
    contextEntry = entry;
    contextExplanation = null;
    contextTopic = entry.n;
    contextKind = entry.t;
    var text = 'I recognize the topic as **' + entry.n + '**, but I don\'t yet have a built-in explanation that directly answers that specific question. ' + entry.s +
      (entry.f && entry.f.length ? ' One related fact: ' + entry.f[0] : '') +
      '\n\nTry rephrasing with a more specific phenomenon, or enable on-device AI / connect a provider so the question can be researched live.';
    return {
      answer: text,
      links: [linkFor(entry)].filter(Boolean),
      suggestions: (entry.r || []).slice(0, 3),
      note: '',
      confidence: 0.4,
      usedModel: 'builtin',
      intent: intent || 'fallback',
      topic: entry.n,
      kind: entry.t,
      direct: false,
      partial: true
    };
  }

  function answerKbExplanation(entry, question, info, intent) {
    var aspectTokens = kbAspectTokens(entry, info);
    var causeStat = findStat(entry, /^(?:cause|reason|mechanism|how(?: it)? works|process)$/i);
    var lines = [];
    var focused = false;
    if (causeStat) {
      lines.push('**' + causeStat.key + ':** ' + causeStat.value + '.');
      focused = true;
    }
    var scoredFacts = [];
    (entry.f || []).forEach(function (fact, i) {
      if (!fact) return;
      var sc = aspectTokens.length ? factScoreForAspect(fact, aspectTokens) : 0;
      if (sc >= 2) scoredFacts.push({ text: fact, score: sc, i: i });
    });
    scoredFacts.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    if (scoredFacts.length) {
      lines.push(scoredFacts.slice(0, 2).map(function (f) { return f.text; }).join(' '));
      focused = true;
    }
    var summaryHitsAspect = false;
    if (aspectTokens.length) {
      var sWords = norm(entry.s || '').split(' ');
      for (var i = 0; i < aspectTokens.length; i++) {
        if (termInQuestion(sWords, norm(entry.s || ''), aspectTokens[i])) { summaryHitsAspect = true; break; }
      }
    }
    if (!focused && !aspectTokens.length) {
      focused = true;
      var topFacts = (entry.f || []).filter(Boolean).slice(0, lines.length ? 1 : 2);
      if (topFacts.length) lines.push(topFacts.join(' '));
    }
    if (!focused && summaryHitsAspect) focused = true;
    if (!focused) return explanatoryFallback(entry, question, info, intent);
    var answer = introLine(entry) + (lines.length ? '\n\n' + lines.join('\n\n') : '');
    contextEntry = entry;
    contextExplanation = null;
    contextTopic = entry.n;
    contextKind = entry.t;
    return {
      answer: answer,
      links: [linkFor(entry)].filter(Boolean),
      suggestions: (entry.r || []).slice(0, 3),
      note: '',
      confidence: 0.8,
      usedModel: 'builtin',
      intent: intent,
      topic: entry.n,
      kind: entry.t,
      direct: true,
      partial: false
    };
  }

  var INTENTS = [
    { id: 'identity', re: /\b(who (are|made|created|built) you|what are you|your name|are you (a )?(real|human|ai|bot|robot|person|chatgpt|gemini|claude)|how do you work|are you connected|do you use (an? )?(api|internet|key))\b/ },
    { id: 'capabilities', re: /\b(what can you do|how can you help|what do you know|what topics|help me|commands)\b/ },
    { id: 'tonight', re: /\b(tonight|what can i see|visible tonight|in the sky|stargazing|observe tonight)\b/ },
    { id: 'howManyMoons', re: /\bhow many moons|number of moons|moons (does|do|has|have)\b/ },
    { id: 'howManyPlanets', re: /\bhow many planets\b/ },
    { id: 'howManyExoplanets', re: /\bhow many exoplanets\b/ },
    { id: 'list', re: /\b(list|name (all|the)|examples of|which planets|what planets)\b/ },
    { id: 'compare', re: /\b(vs|versus|compare|compared to|difference between|bigger than|larger than|smaller than|hotter than|colder than|closer than|farther than)\b/ },
    { id: 'distance', re: /\b(how far|how distant|distance (from|to|of)|light years away|how many (light years|au|kilometers|km|miles))\b/ },
    { id: 'travel', re: /\b(how long (to|would it take)|travel (to|time)|get to|journey to|trip to|how long does it take)\b/ },
    { id: 'size', re: /\b(how big|how large|size of|diameter|radius|mass|how heavy|weight)\b/ },
    { id: 'temperature', re: /\b(temperature|how hot|how cold|hotter|colder)\b/ },
    { id: 'age', re: /\b(how old|age of|when was .* born)\b/ },
    { id: 'discovery', re: /\b(who discovered|when was .* discovered|discovered by|discovery|found in)\b/ },
    { id: 'habitability', re: /\b(habitable|can (we|humans|people) live|life on|could .* (support|host) life|is there life|life exist)\b/ },
    { id: 'observe', re: /\b(how (can|do) i (see|find|observe)|how to (see|find|observe)|observe|visible|naked eye|through a telescope|binoculars)\b/ },
    { id: 'status', re: /\b(did .* (reach|arrive|launch|fly|flew|splash|complete)|has .* (reached|arrived|launched|flown)|is .* (en route|still|active|operational)|status|when will .* (reach|arrive|launch)|mission update|latest|news|currently|right now)\b/ },
    { id: 'definition', re: /\b(what is|what are|whats|explain|meaning|tell me about|describe|define)\b/ }
  ];

  function detectIntent(question, info) {
    var q = norm(question);
    var small = detectSmallTalk(q);
    if (small) return small;
    var primary = info ? info.primary : 'overview';
    var explanatory = primary === 'why' || primary === 'how' || primary === 'what_if' || primary === 'difference' || primary === 'can' || primary === 'yesno' || primary === 'explain';
    for (var i = 0; i < INTENTS.length; i++) {
      var id = INTENTS[i].id;
      if (!INTENTS[i].re.test(q)) continue;
      if (id === 'compare') continue;
      if ((id === 'temperature' || id === 'size') && (primary === 'why' || (primary === 'difference' && info && info.compareEntities && info.compareEntities.length === 2))) continue;
      if ((id === 'definition' || id === 'list') && explanatory) continue;
      return id;
    }
    if (exploratoryIntent(primary)) return primary === 'what_if' ? 'whatIf' : (primary === 'difference' ? 'compare' : (primary === 'can' ? 'possibility' : primary));
    if (/\b(vs|versus|compare|compared to|difference between)\b/.test(q)) return 'compare';
    if (/\b(what is|what are|whats|explain|meaning|tell me about|describe|define)\b/.test(q)) return 'definition';
    return 'overview';
  }

  function exploratoryIntent(primary) {
    return primary === 'why' || primary === 'how' || primary === 'what_if' || primary === 'difference' || primary === 'can' || primary === 'yesno' || primary === 'explain';
  }

  // ---------------------------------------------------------------- helpers
  var TYPE_LABEL = {
    'planet': 'planet', 'moon': 'moon', 'dwarf planet': 'dwarf planet', 'asteroid': 'asteroid',
    'comet': 'comet', 'star': 'star', 'galaxy': 'galaxy', 'nebula': 'nebula', 'exoplanet': 'exoplanet',
    'black hole': 'black hole', 'quasar': 'quasar', 'pulsar': 'pulsar', 'space mission': 'space mission',
    'space telescope': 'space telescope', 'constellation': 'constellation', 'region': 'region',
    'feature': 'feature', 'unit': 'unit', 'concept': 'concept'
  };

  function findStat(entry, re) {
    var stats = entry.x || {};
    var keys = Object.keys(stats);
    for (var i = 0; i < keys.length; i++) {
      if (re.test(keys[i])) return { key: keys[i], value: stats[keys[i]] };
    }
    return null;
  }

  function findFact(entry, re) {
    var facts = entry.f || [];
    for (var i = 0; i < facts.length; i++) {
      if (re.test(facts[i])) return facts[i];
    }
    return '';
  }

  function statLines(entry, preferred, limit) {
    var stats = entry.x || {};
    var keys = Object.keys(stats);
    var picked = [];
    var used = {};
    function push(key) {
      if (key && stats[key] !== undefined && stats[key] !== '' && !used[key]) {
        used[key] = true;
        picked.push('• **' + key + ':** ' + stats[key]);
      }
    }
    (preferred || []).forEach(function (re) {
      for (var i = 0; i < keys.length && picked.length < (limit || 5); i++) {
        if (re.test(keys[i])) push(keys[i]);
      }
    });
    if (picked.length < (limit || 5)) {
      var order = ['Distance from Earth', 'Distance from Sun', 'Distance', 'Host star', 'Type', 'Diameter', 'Mass', 'Radius',
        'Orbital period', 'Year length', 'Day length', 'Moons', 'Status', 'Launch', 'Agency', 'Destination',
        'Constellation', 'Apparent magnitude', 'Absolute magnitude', 'Temperature', 'Surface temperature',
        'Discovery year', 'Discovery method', 'Redshift'];
      order.forEach(function (key) { if (picked.length < (limit || 5)) push(key); });
    }
    for (var j = 0; j < keys.length && picked.length < (limit || 5); j++) push(keys[j]);
    return picked;
  }

  function cleanFacts(entry, limit, skipText) {
    var facts = (entry.f || []).filter(function (fact) {
      return fact && !(skipText && skipText.indexOf(fact) !== -1);
    });
    return facts.slice(0, limit);
  }

  function pageLabel(entry) {
    var page = entry.p || '';
    if (/pages\/missions\//.test(page)) return 'Open mission page';
    if (/pages\/telescopes\//.test(page)) return 'Open telescope page';
    if (/pages\/nebulae\//.test(page)) return 'Open nebula page';
    if (/pages\/exoplanets\//.test(page)) return 'Open exoplanet page';
    if (/pages\/pulsars\//.test(page)) return 'Open pulsar page';
    if (/pages\/quasars\//.test(page)) return 'Open quasar page';
    var map = {
      'pages/planets.html': 'Open planets guide', 'pages/moons.html': 'Open moons guide',
      'pages/stars.html': 'Open stars guide', 'pages/galaxies.html': 'Open galaxies guide',
      'pages/nebulae.html': 'Open nebula catalog', 'pages/exoplanets.html': 'Open exoplanet catalog',
      'pages/sun.html': 'Open Sun page', 'pages/solar-system.html': 'Open Solar System guide',
      'pages/asteroids-comets.html': 'Open asteroids & comets guide',
      'pages/dwarf-planets.html': 'Open dwarf planets guide', 'pages/cosmology.html': 'Open cosmology guide',
      'pages/black-holes.html': 'Open black holes guide', 'pages/neutron-stars.html': 'Open neutron stars guide',
      'pages/gravitational-waves.html': 'Open gravitational waves guide',
      'pages/quantum-gravity.html': 'Open quantum gravity guide', 'pages/wormholes.html': 'Open wormholes page',
      'pages/warp-drive.html': 'Open warp drive page', 'pages/time-travel.html': 'Open time travel page',
      'pages/multiverse.html': 'Open multiverse page', 'pages/simulation-hypothesis.html': 'Open simulation page',
      'pages/astrobiology.html': 'Open astrobiology guide', 'pages/constellations.html': 'Open constellation guide',
      'pages/space-telescopes.html': 'Open telescope catalog', 'pages/space-missions.html': 'Open mission library',
      'pages/dyson-spheres.html': 'Open Dyson spheres page', 'pages/dark-matter.html': 'Open dark matter guide',
      'pages/quasars.html': 'Open quasar catalog'
    };
    return map[page] || 'Open related guide';
  }

  function linkFor(entry) {
    if (!entry.p) return null;
    return { label: pageLabel(entry), href: SITE_BASE + entry.p };
  }

  function typeIntro(entry) {
    var label = TYPE_LABEL[entry.t] || entry.t || 'object';
    if (entry.t === 'concept' || entry.t === 'unit') return '';
    return ' (' + label + ')';
  }

  function introLine(entry) {
    return '**' + entry.n + '**' + typeIntro(entry) + ' — ' + entry.s;
  }

  function answerOverview(entry) {
    var preferred = {
      planet: [/Distance from Sun/, /Diameter/, /Moons/, /Day length/, /Year length/],
      moon: [/Parent/, /Diameter/, /Orbital period/, /Discovered/],
      star: [/Constellation/, /Distance/, /Apparent magnitude/, /Spectral type/, /Luminosity/],
      galaxy: [/Type/, /Distance/, /Diameter/, /Stars/, /Black hole/],
      nebula: [/Type/, /Constellation/, /Distance/, /Apparent magnitude/],
      exoplanet: [/Host star/, /Distance from Earth/, /Orbital period/, /Radius/, /Mass/],
      'space mission': [/Launch/, /Agency/, /Status/, /Destination/],
      'space telescope': [/Agency/, /Launched/, /Type/, /Status/],
      constellation: [/Abbreviation/, /Brightest star/, /Notable objects/, /Hemisphere/]
    }[entry.t] || [/Distance/, /Type/, /Diameter/, /Mass/];
    var body = [introLine(entry)];
    var stats = statLines(entry, preferred, 4);
    if (stats.length) body.push(stats.join('\n'));
    var facts = cleanFacts(entry, 2);
    if (facts.length) body.push(facts.join(' '));
    return body.join('\n\n');
  }

  function answerDistance(entry) {
    var q = '**' + entry.n + '**';
    var d = findStat(entry, /distance|from sun|from earth/i);
    if (entry.t === 'exoplanet' || entry.t === 'star') {
      var fact = findFact(entry, /light-years|light years|away/i);
      var lines = [introLine(entry)];
      var stats = statLines(entry, [/Distance/, /Host star/, /Orbital period/], 3);
      if (stats.length) lines.push(stats.join('\n'));
      if (fact && fact !== entry.s) lines.push(fact);
      return lines.join('\n\n');
    }
    if (d) {
      var facts = cleanFacts(entry, 1);
      return q + ' — **' + d.key + ':** ' + d.value + '.' + (facts.length ? '\n\n' + facts[0] : '') +
        (entry.t === 'planet' ? '\n\nBecause both orbits are elliptical, the actual Earth-to-planet distance changes over time.' : '');
    }
    var fallback = findFact(entry, /light-years|million km|billion km|AU|orbit/i);
    return introLine(entry) + (fallback ? '\n\n' + fallback : '');
  }

  function answerSize(entry, question) {
    var q = norm(question || '');
    var pref = /diameter|radius|mass|size|height|length/i;
    if (/\b(?:mass|heavy|weight|weighs?)\b/.test(q)) pref = /\bmass\b/i;
    else if (/\bradius\b/.test(q)) pref = /\bradius\b/i;
    else if (/\bdiameter\b|\bwide\b|\bwidth\b/.test(q)) pref = /\bdiameter\b|\bwidth\b/i;
    else if (/\bdensity\b|\bdense\b/.test(q)) pref = /\bdensity\b/i;
    else if (/\bgravity\b/.test(q)) pref = /\bgravity\b/i;
    var stat = findStat(entry, pref) || findStat(entry, /diameter|radius|mass|size|height|length/i);
    if (entry.t === 'unit') return introLine(entry) + '\n\n' + statLines(entry, [/Value/], 2).join('\n');
    var lines = ['**' + entry.n + '**' + typeIntro(entry) + '.'];
    if (stat) lines.push('**' + stat.key + ':** ' + stat.value + '.');
    var facts = cleanFacts(entry, 2);
    if (facts.length) lines.push(facts.join(' '));
    if (lines.length === 1) return answerOverview(entry);
    return lines.join('\n\n');
  }

  var ORBIT_AU = {
    Sun: { au: 0, km: 0, label: 'the Sun', periAu: 0, aphAu: 0 },
    Mercury: { au: 0.387, km: 57.9, label: 'Mercury', periAu: 0.307, aphAu: 0.467 },
    Venus: { au: 0.723, km: 108.2, label: 'Venus', periAu: 0.718, aphAu: 0.728 },
    Earth: { au: 1.000, km: 149.6, label: 'Earth', periAu: 0.983, aphAu: 1.017 },
    Mars: { au: 1.524, km: 227.9, label: 'Mars', periAu: 1.381, aphAu: 1.666 },
    Jupiter: { au: 5.204, km: 778.5, label: 'Jupiter', periAu: 4.950, aphAu: 5.458 },
    Saturn: { au: 9.583, km: 1433.5, label: 'Saturn', periAu: 9.041, aphAu: 10.124 },
    Uranus: { au: 19.201, km: 2872.5, label: 'Uranus', periAu: 18.286, aphAu: 20.097 },
    Neptune: { au: 30.047, km: 4495.1, label: 'Neptune', periAu: 29.811, aphAu: 30.33 },
    Pluto: { au: 39.482, km: 5906.4, label: 'Pluto', periAu: 29.658, aphAu: 49.305 }
  };

  function fmtKmOrBillion(millionKm) {
    if (millionKm >= 1000) return (millionKm / 1000).toFixed(2).replace(/\.?0+$/, '') + ' billion km';
    if (millionKm >= 10) return Math.round(millionKm).toLocaleString() + ' million km';
    return millionKm.toFixed(1) + ' million km';
  }

  function fmtLightTime(millionKm) {
    var sec = (millionKm * 1e6) / 299792.458;
    if (sec < 120) return Math.round(sec) + ' seconds';
    var mins = sec / 60;
    if (mins < 90) return Math.round(mins) + ' minutes';
    return (mins / 60).toFixed(1).replace(/\.0$/, '') + ' hours';
  }

  function tryPairDistance(question) {
    var q = norm(question);
    if (!/\b(?:distance|how\s+far|gap|apart|away\s+from|from)\b/.test(q)) return null;
    if (/\b(?:sunlight|radio(?:\s+signal)?|how\s+long\s+does\s+light)\b/.test(q)) return null;
    if (/\b(?:compare|versus|vs|bigger|larger|smaller|hotter|colder|older|younger|speed|travel\s+time|how\s+long\s+(?:to|would\s+it\s+take))\b/.test(q)) return null;
    var found = [];
    Object.keys(ORBIT_AU).forEach(function (name) {
      if (new RegExp('\\b' + name.toLowerCase() + '\\b').test(q)) found.push(name);
    });
    if (found.length !== 2) return null;
    var aName = found[0];
    var bName = found[1];
    // Preserve curated Mars-Earth and Sun-Earth answers
    if ((aName === 'Earth' && (bName === 'Mars' || bName === 'Sun')) || (bName === 'Earth' && (aName === 'Mars' || aName === 'Sun'))) {
      return null;
    }
    var a = ORBIT_AU[aName];
    var b = ORBIT_AU[bName];
    if (a.au > b.au) { var tmpN = aName; aName = bName; bName = tmpN; var tmp = a; a = b; b = tmp; }
    var AU_TO_MKM = 149.5978707;
    if (aName === 'Sun') {
      var dMkm = b.au * AU_TO_MKM;
      var miB = dMkm * 0.621371;
      return {
        answer: '**' + bName + '** orbits at an average distance of **' + fmtKmOrBillion(dMkm) + '** (**' + b.au.toFixed(2) + ' AU**, ~' + fmtKmOrBillion(miB).replace(' km', ' mi') + ') from the Sun — ranging from **' + b.periAu.toFixed(2) + ' AU** (perihelion) to **' + b.aphAu.toFixed(2) + ' AU** (aphelion). Sunlight takes about **' + fmtLightTime(dMkm) + '** to reach it.',
        links: [{ label: 'Open Solar System guide', href: SITE_BASE + (bName === 'Pluto' ? 'pages/dwarf-planets.html' : 'pages/planets.html') }],
        suggestions: ['How long does sunlight take to reach ' + bName + '?', 'Tell me about ' + bName],
        note: 'Calculated from average orbital distances (semi-major axes).',
        confidence: 0.96,
        usedModel: 'builtin',
        intent: 'distance',
        topic: bName,
        kind: bName === 'Pluto' ? 'dwarf planet' : 'planet',
        direct: true,
        partial: false,
        skipWeb: true,
        source: 'calc'
      };
    }
    // Two orbiting bodies: closest (same side of Sun) to farthest (opposite sides of Sun)
    var minAu = Math.max(0.01, b.au - a.au);
    var maxAu = b.au + a.au;
    var minEccAu = b.periAu - a.aphAu;
    var maxEccAu = b.aphAu + a.aphAu;
    var minMkm = minAu * AU_TO_MKM;
    var maxMkm = maxAu * AU_TO_MKM;
    var minMi = minMkm * 0.621371;
    var maxMi = maxMkm * 0.621371;
    var lines = [
      'The distance between **' + aName + '** and **' + bName + '** constantly changes as both orbit the Sun at different speeds:',
      '- **Closest (same side of the Sun, average orbits):** ~**' + fmtKmOrBillion(minMkm) + '** (**' + minAu.toFixed(2) + ' AU**, ~' + fmtKmOrBillion(minMi).replace(' km', ' mi') + ') — light takes ~' + fmtLightTime(minMkm) + '.',
      '- **Farthest (opposite sides of the Sun):** ~**' + fmtKmOrBillion(maxMkm) + '** (**' + maxAu.toFixed(2) + ' AU**, ~' + fmtKmOrBillion(maxMi).replace(' km', ' mi') + ') — light takes ~' + fmtLightTime(maxMkm) + '.'
    ];
    if (minEccAu > 0.05) {
      lines.push('- **Orbital extremes (elliptical orbits):** roughly **' + minEccAu.toFixed(2) + ' AU** to **' + maxEccAu.toFixed(2) + ' AU** (' + fmtKmOrBillion(minEccAu * AU_TO_MKM) + ' to ' + fmtKmOrBillion(maxEccAu * AU_TO_MKM) + ').');
    }
    lines.push('For reference, ' + aName + ' averages **' + a.au.toFixed(2) + ' AU** from the Sun and ' + bName + ' averages **' + b.au.toFixed(2) + ' AU**.');
    return {
      answer: lines.join('\n\n'),
      links: [{ label: 'Open planets guide', href: SITE_BASE + 'pages/planets.html' }],
      suggestions: ['Tell me about ' + aName, 'Tell me about ' + bName, 'How long does sunlight take to reach ' + bName + '?'],
      note: 'Calculated from Solar System orbital distances (semi-major axes, perihelion & aphelion).',
      confidence: 0.96,
      usedModel: 'builtin',
      intent: 'distance',
      topic: aName + ' / ' + bName,
      kind: 'planet',
      direct: true,
      partial: false,
      skipWeb: true,
      source: 'calc'
    };
  }

  function tryLightTravelTime(question) {
    var q = norm(question);
    if (!/\b(?:light|sunlight|moonlight|radio(?:\s+signal)?)\b/.test(q)) return null;
    if (!/\b(?:how\s+long|time|minutes?|hours?|seconds?|years?)\b/.test(q)) return null;
    if (!/\b(?:reach|travel|take|get\s+to|from\s+sun|from\s+earth)\b/.test(q)) return null;
    var targets = [
      { re: /\bmercury\b/, name: 'Mercury', fromSun: 'about **3 minutes 13 seconds** (avg ~57.9 million km; range 2.6–3.9 min)', fromEarth: '**5 to 12 minutes** depending on orbital positions' },
      { re: /\bvenus\b/, name: 'Venus', fromSun: 'about **6 minutes 1 second** (avg ~108.2 million km)', fromEarth: '**2.2 to 14.5 minutes** depending on orbital positions' },
      { re: /\bmars\b/, name: 'Mars', fromSun: 'about **12 minutes 40 seconds** (avg ~227.9 million km; range 11.5–13.8 min)', fromEarth: '**3 to 22 minutes** (avg ~12.5 min) depending on orbital positions' },
      { re: /\bjupiter\b/, name: 'Jupiter', fromSun: 'about **43 minutes 16 seconds** (avg ~778.5 million km)', fromEarth: '**33 to 54 minutes** depending on orbital positions' },
      { re: /\bsaturn\b/, name: 'Saturn', fromSun: 'about **1 hour 19 minutes** (avg ~1.43 billion km)', fromEarth: '**1 hour 7 min to 1 hour 32 min**' },
      { re: /\buranus\b/, name: 'Uranus', fromSun: 'about **2 hours 40 minutes** (avg ~2.87 billion km)', fromEarth: '**2 hours 23 min to 2 hours 56 min**' },
      { re: /\bneptune\b/, name: 'Neptune', fromSun: 'about **4 hours 10 minutes** (avg ~4.50 billion km)', fromEarth: '**3 hours 59 min to 4 hours 21 min**' },
      { re: /\bpluto\b/, name: 'Pluto', fromSun: 'about **5 hours 28 minutes** (avg ~5.9 billion km)', fromEarth: '**4.1 to 6.9 hours** depending on orbit position' },
      { re: /\bmoon\b/, name: 'the Moon', fromSun: 'about **8 minutes 20 seconds** (same average distance as Earth)', fromEarth: 'about **1.28 seconds** (avg ~384,400 km)' },
      { re: /\bearth\b/, name: 'Earth', fromSun: 'about **8 minutes 20 seconds** (avg ~149.6 million km = 1 AU)', fromEarth: 'about **8 minutes 20 seconds** from the Sun' }
    ];
    for (var i = 0; i < targets.length; i++) {
      var t = targets[i];
      if (!t.re.test(q)) continue;
      if (t.name === 'Earth' && /\b(?:mars|venus|jupiter|saturn|uranus|neptune|pluto|mercury|moon)\b/.test(q)) continue;
      var askFromSun = /\b(?:sunlight|from\s+(?:the\s+)?sun)\b/.test(q);
      var msg = askFromSun
        ? 'Sunlight takes ' + t.fromSun + ' to reach **' + t.name + '** (at 299,792 km/s).'
        : 'Light (or a radio signal) takes ' + t.fromEarth + ' to travel between Earth and **' + t.name + '** (at 299,792 km/s).';
      return {
        answer: msg,
        links: [{ label: 'Open Solar System guide', href: SITE_BASE + 'pages/solar-system.html' }],
        suggestions: ['How fast is light?', 'What is a light-year?'],
        note: 'Calculated from average orbital distance ÷ speed of light (299,792 km/s).',
        confidence: 0.96,
        usedModel: 'builtin',
        intent: 'travel',
        topic: t.name,
        direct: true,
        partial: false,
        skipWeb: true,
        source: 'calc'
      };
    }
    return null;
  }

  function answerTemperature(entry) {
    var stat = findStat(entry, /temperature|temp/i);
    var tempFact = findFact(entry, /temperature|temp|kelvin|°c|°f|degrees|\bhot\b|\bcold\b|\bwarm\b|\bfreezing\b/i);
    if (stat) {
      return '**' + entry.n + '** — **' + stat.key + ':** ' + stat.value + '.' +
        (tempFact ? '\n\n' + tempFact : '');
    }
    if (tempFact) return '**' + entry.n + '** — ' + tempFact;
    return '**' + entry.n + '** — I don\'t have a specific temperature recorded in the built-in catalog for ' + entry.n + '. ' + entry.s;
  }

  function answerAge(entry) {
    var stat = findStat(entry, /\bage\b/i);
    var fact = findFact(entry, /billion years|million years|\bage\b/i);
    return '**' + entry.n + '**' + (stat ? ' — **' + stat.key + ':** ' + stat.value + '.' : '') +
      (fact ? '\n\n' + fact : '\n\n' + entry.s);
  }

  function answerDiscovery(entry) {
    var stats = statLines(entry, [/discover/i], 3);
    var fact = findFact(entry, /discover|found in|identified/i);
    if (stats.length || fact) {
      return '**' + entry.n + '**' + (stats.length ? '\n\n' + stats.join('\n') : '') + (fact ? '\n\n' + fact : '');
    }
    return '**' + entry.n + '**\n\nI don\'t have a specific discovery date in the built-in catalog for this object.';
  }

  function answerHabitability(entry) {
    var relevant = [findFact(entry, /habitable|life|ocean|water|atmosphere/i), findFact(entry, /ice|temperature|liquid/i)];
    relevant = relevant.filter(Boolean);
    var text = introLine(entry);
    if (relevant.length) text += '\n\n' + relevant.join(' ');
    text += '\n\nHabitability depends on factors we usually cannot confirm remotely — atmospheric pressure, composition, magnetic protection and stellar activity. Treat ' +
      (/exoplanet|habitable/i.test(entry.t) ? 'exoplanet habitability claims' : 'habitability claims') + ' as tentative until observations confirm them.';
    return text;
  }

  function answerMoonCount(entry) {
    var stat = findStat(entry, /moons/i);
    if (stat) {
      var fact = findFact(entry, /moons/i);
      return '**' + entry.n + '** has **' + stat.value + '**.' + (fact ? '\n\n' + fact : '') +
        '\n\nMoon counts change as new small satellites are confirmed.';
    }
    return answerOverview(entry);
  }

  function answerObserve(entry) {
    var text = '**How to observe ' + entry.n + ':**';
    if (entry.t === 'planet') {
      text += '\n\nIt is bright enough to spot with the naked eye when it is above the horizon. A small telescope reveals details such as Jupiter\'s moons or Saturn\'s rings. Use a sky app to find its position from your location tonight.';
    } else if (entry.t === 'moon') {
      text += '\n\nIt is easily visible to the naked eye. Binoculars reveal craters and maria; a telescope shows mountains, rilles and the terminator.';
    } else if (entry.t === 'star' || entry.t === 'constellation') {
      text += '\n\nLook for it under dark skies; a planetarium app can point the way. Bright stars are easy with the naked eye, while fainter ones need binoculars or a small telescope.';
    } else if (entry.t === 'nebula' || entry.t === 'galaxy') {
      text += '\n\nUse binoculars or a telescope under a dark sky, and try averted vision. A narrowband or light-pollution filter helps emission nebulae. A dark-sky site makes a huge difference.';
    } else {
      text += '\n\n' + entry.s;
    }
    text += ' See the Bortle scale and astrophotography notes in the site guides.';
    return text;
  }

  function answerStatus(entry, question) {
    var q = norm(question);
    var isCurrent = /latest|news|currently|right now|today/.test(q);
    var lines = ['**' + entry.n + '**'];
    var stats = statLines(entry, [/status/, /launch/, /destination/, /date/], 4);
    if (stats.length) lines.push(stats.join('\n'));
    var fact = '';
    (entry.f || []).some(function (item) {
      if (/2030|2026|2027|arriv|launch|en route|status|operat/i.test(item) && !/^Launch:|^Status:/i.test(item)) {
        fact = item;
        return true;
      }
      return false;
    });
    if (fact) lines.push(fact);
    if (!stats.length && !fact) return answerOverview(entry);
    if (isCurrent) lines.push('*Built-in knowledge is updated to December 2026; for live mission news, enable on-device AI (it checks Wikipedia and NASA), or connect an online provider.*');
    return lines.join('\n\n');
  }

  function answerTravel(entry) {
    if (entry.n === 'Mars') {
      return 'A crewed trip to Mars would take roughly **6-9 months** with current chemical propulsion, depending on the launch window and trajectory. Earth and Mars line up favorably about every 26 months; the minimum Earth-Mars distance is about 55 million km.';
    }
    var distance = findStat(entry, /distance/i);
    return 'Travel time to **' + entry.n + '** depends on the propulsion and trajectory.' +
      (distance ? ' Its **' + distance.key + '** is ' + distance.value + '.' : '') +
      ' Chemical rockets trade speed for fuel, while ion or nuclear propulsion could shorten long journeys.';
  }

  function answerList(matches) {
    var q = norm(matches.question || '');
    if (/\bplanets?\b/.test(q) && !/\bexoplanets?\b/.test(q)) {
      return 'The Solar System has **eight planets**: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. The four inner worlds are rocky; the four outer worlds are giants. Pluto is classified as a dwarf planet.';
    }
    if (/\bmoons?\b/.test(q)) {
      return 'The Solar System has **hundreds of moons**. Saturn leads with 274 confirmed moons (2025), followed by Jupiter with 95, Uranus with 28 and Neptune with 16. Earth has one Moon, and Mars has two. The four Galilean moons of Jupiter and Saturn\'s Titan and Enceladus are among the most scientifically important.';
    }
    if (/\bmissions?\b/.test(q) || /\bspacecraft\b/.test(q)) {
      return 'The site\'s mission library covers **43 missions**, from Sputnik 1 and Apollo 11 to Artemis, Perseverance, Voyager, JWST and Europa Clipper. Ask about a specific mission — for example, "Did Artemis II fly?"';
    }
    if (/\btelescopes?\b/.test(q)) {
      return 'The site\'s space telescope catalog covers **142 observatories**, from early ultraviolet and X-ray satellites to Hubble, JWST, TESS, Gaia and Roman. Ask about a specific telescope to compare its instruments, orbit and science.';
    }
    if (/\bnebulae|nebulas?\b/.test(q)) {
      return 'The site catalogs **779 nebulae**, including emission regions, planetary nebulae, supernova remnants and dark clouds. Famous examples: the Orion Nebula (M42), Eagle Nebula (M16), Crab Nebula (M1), Carina Nebula, Ring Nebula (M57) and Helix Nebula.';
    }
    if (/\bexoplanets?\b/.test(q)) {
      return 'Astronomers have confirmed **more than 6,000 exoplanets**; this site\'s catalog currently lists **6,476**. Most were found by the transit and radial-velocity methods. Ask about one by name, or ask "What is a hot Jupiter?"';
    }
    if (/\bstars?\b/.test(q)) {
      return 'The site\'s star catalog lists **8,778 stars**, including the brightest naked-eye stars and named variables. Ask about a specific star — for example, "Tell me about Betelgeuse" — or ask "What is a red giant?"';
    }
    if (/\bgalaxies\b/.test(q)) {
      return 'The observable universe contains **hundreds of billions to trillions of galaxies**. The Milky Way and Andromeda dominate our Local Group; the Virgo Cluster and Laniakea supercluster are larger structures. Ask about Andromeda, M87 or galaxy types.';
    }
    return null;
  }

  function answerHowManyMoons(question) {
    var match = question.match(/moons? (?:does|do|has|have) ([a-z0-9 .'-]+)/i);
    if (match) return null;
    return 'The planet with the most confirmed moons is **Saturn**, with 274 as of 2025. Jupiter has 95, Uranus 28 and Neptune 16. Earth has one moon, and Mars has two. These counts grow as astronomers confirm small satellites, so treat any number as a snapshot.';
  }

  function answerCompare(entries) {
    if (entries.length < 2) return null;
    var a = entries[0];
    var b = entries[1];
    var lines = ['**' + a.n + ' vs ' + b.n + '**'];
    var statsA = a.x || {};
    var statsB = b.x || {};
    var keys = Object.keys(statsA).filter(function (key) { return statsB[key] !== undefined; });
    var preferred = ['Diameter', 'Mass', 'Distance from Sun', 'Distance from Earth', 'Distance', 'Moons', 'Orbital period', 'Year length', 'Surface temperature', 'Temperature'];
    var chosen = [];
    preferred.forEach(function (key) { if (keys.indexOf(key) !== -1) chosen.push(key); });
    keys.forEach(function (key) { if (chosen.length < 4 && chosen.indexOf(key) === -1) chosen.push(key); });
    if (chosen.length) {
      chosen.slice(0, 4).forEach(function (key) {
        lines.push('• **' + key + ':** ' + a.n + ' — ' + statsA[key] + '; ' + b.n + ' — ' + statsB[key]);
      });
    } else {
      lines.push('• **' + a.n + ':** ' + a.s);
      lines.push('• **' + b.n + ':** ' + b.s);
    }
    lines.push('\n' + a.n + ' is ' + withArticle(TYPE_LABEL[a.t] || 'object') + '; ' + b.n + ' is ' + withArticle(TYPE_LABEL[b.t] || 'object') + '.');
    return lines.join('\n');
  }

  function withArticle(label) {
    return (/^[aeiou]/i.test(label) ? 'an ' : 'a ') + label;
  }

  function closestMatches(matches, limit) {
    var names = [];
    matches.forEach(function (match) {
      if (match.score >= 180 && names.length < limit && names.indexOf(match.entry.n) === -1) names.push(match.entry.n);
    });
    return names;
  }

  // ---------------------------------------------------------------- small talk
  var smallTalkTurn = 0;

  function pickLine(lines, seed) {
    var index = (smallTalkTurn + String(seed || '').length) % lines.length;
    return lines[index];
  }

  function smallTalkAnswer(intent, question) {
    smallTalkTurn++;
    var q = norm(question);
    var lines;
    if (intent === 'greeting') {
      if (/\b(wassup|wazzup|whassup|sup)\b/.test(q)) {
        lines = [
          'Hey! Not much on my side \u2014 just orbiting quietly and waiting for a good space question. What\'s on your mind?',
          'Wassup! I\'m doing great \u2014 running on your device and ready to talk space. What are you curious about today?',
          'Hey there! Just hanging out in orbit. Ask me anything \u2014 planets, black holes, missions, you name it.'
        ];
      } else if (/\b(morning|afternoon|evening)\b/.test(q)) {
        var hour = new Date().getHours();
        var timeGreet = hour < 5 ? 'Up late' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
        lines = [
          timeGreet + '! Great to see you. What are we exploring today \u2014 planets, stars, missions?',
          timeGreet + '! I\'m Astro, ready when you are. What\'s something you\'ve been wondering about in space?',
          timeGreet + '! Hope your day is going well. Want to hear something cool about the universe?'
        ];
      } else {
        lines = [
          'Hey! Good to see you. What are we exploring today?',
          'Hi there! I\'m Astro, your space guide. What\'s on your mind \u2014 planets, black holes, missions?',
          'Hello! Ready to talk space whenever you are. What are you curious about?',
          'Hey, welcome back! Got a space question for me, or should I suggest something cool?'
        ];
      }
      return pickLine(lines, q);
    }
    if (intent === 'howAreYou') {
      lines = [
        'I\'m doing great, thanks for asking! Running smoothly and always up for a space chat. How about you?',
        'Pretty good \u2014 I\'m literally made for this! What\'s on your mind today?',
        'All systems nominal here! How are you doing, and what would you like to explore?',
        'Feeling stellar, thanks! Want to hear something wild about the universe today?'
      ];
      return pickLine(lines, q);
    }
    if (intent === 'thanks') {
      lines = [
        'Anytime! Happy to help. Want to keep exploring?',
        'You\'re very welcome \u2014 that\'s what I\'m here for. Any other space question on your mind?',
        'Glad I could help! Ask me anything else about space whenever you like.',
        'No problem at all \u2014 happy to talk space any time.'
      ];
      return pickLine(lines, q);
    }
    if (intent === 'farewell') {
      lines = [
        'See you later \u2014 keep looking up!',
        'Bye for now! Come back whenever you\'re curious about space.',
        'Take care! The universe will still be here when you return.',
        'Catch you later! Clear skies.'
      ];
      return pickLine(lines, q);
    }
    lines = [
      'Thanks, that means a lot! What else can I show you about space?',
      'Aw, thank you! Happy to help \u2014 want another space fact?',
      'Glad you liked it! Ready for the next question whenever you are.'
    ];
    return pickLine(lines, q);
  }

  // ---------------------------------------------------------------- capability answers
  function identityAnswer() {
    return 'I\'m **Astro**, the astronomy guide for AstronomyHub, and I need no API key. Instant mode answers from a curated space-science knowledge base and the site\'s catalogs, and checks Wikipedia and NASA live so answers include what the web says, with source links. You can also enable **on-device AI**: a small language model runs inside your browser, reads every topic, mission and telescope page on the site, drafts an answer, then checks it against Wikipedia and NASA before replying. Either way, no AI cloud service is used.';
  }

  function capabilitiesAnswer() {
    return 'Ask me about almost anything in space:\n\n' +
      '• Planets, moons, dwarf planets, asteroids and comets\n' +
      '• Stars, black holes, neutron stars, pulsars and quasars\n' +
      '• Galaxies, nebulae, exoplanets and cosmology\n' +
      '• Space missions, telescopes and astronauts\n' +
      '• Constellations, observing tips and astrophotography\n' +
      '• Physics concepts such as relativity, dark matter and gravitational waves\n' +
      '• Live Wikipedia and NASA lookups for every question (instant mode shows a sourced summary; on-device AI drafts an answer, checks it against the live sources, then writes the final reply)\n\n' +
      'Try: "Tell me about Europa", "How far is TRAPPIST-1e?", "Did Artemis II fly?", or "What is a pulsar?"';
  }

  function tonightAnswer() {
    return 'I can\'t calculate a live sky chart from your location — I\'m an offline knowledge base, not a planetarium. For tonight, use a free app such as Stellarium, SkySafari or your local astronomy club\'s guide. Bright targets to look for when visible include the Moon, Venus, Jupiter and Saturn; under dark skies, the Milky Way, the Orion Nebula and the Andromeda Galaxy are rewarding.';
  }

  function outOfScopeAnswer() {
    return 'That\'s outside my orbit \u2014 I\'m built for astronomy and space science. I can still help with the physics behind space phenomena. Ask me about planets, stars, galaxies, missions, black holes, cosmology, or how the universe works.';
  }

  var SPACE_FACTS = [
    'A day on Venus (243 Earth days) is longer than a year on Venus (225 Earth days), and it spins backwards relative to most planets.',
    'Neutron stars are so dense that a single teaspoon of neutron-star matter would weigh billions of tonnes on Earth.',
    'NASA\'s **Parker Solar Probe** is the fastest spacecraft ever built, reaching about **692,000 km/h (430,000 mph)** during its close passes around the Sun.',
    'Light from the Sun takes about **8 minutes and 20 seconds** to reach Earth — so whenever you see sunlight, you are seeing the Sun as it was 8 minutes ago.',
    'Olympus Mons on Mars is about **22 km tall** — roughly 2.5 times Mount Everest\'s height above sea level — and wide enough to cover Italy.',
    'Saturn has **274 confirmed moons** as of 2025, the most of any planet in the Solar System, and its average density is lower than liquid water.',
    'Jupiter\'s moon **Europa** hides a global salty ocean beneath its ice shell that may hold more liquid water than all of Earth\'s oceans combined.',
    'Footprints left by Apollo astronauts on the Moon can last millions of years because there is no wind, rain or flowing water to erode them.',
    '**Voyager 1** is the farthest human-made object from Earth — over 24 billion km away in interstellar space — yet its radio signal still takes nearly a full day to reach us one way.',
    'On Uranus, an axial tilt of about **98°** means the planet rolls on its side, giving each pole roughly 42 years of sunlight followed by 42 years of darkness.'
  ];
  var funFactIndex = 0;

  function funFactAnswer() {
    var fact = SPACE_FACTS[funFactIndex % SPACE_FACTS.length];
    funFactIndex++;
    return '**Space fact:** ' + fact;
  }

  function isFunFactRequest(q) {
    return /\b(fun fact|space fact|random fact|cool fact|interesting fact|amazing fact|another fact|another space fact|did you know|tell me a fact|give me a fact|surprise me|fact about (space|astronomy|the universe|planets|stars))\b/i.test(q);
  }

  function isAstronomyRelated(question) {
    var q = String(question || '');
    return /\b(spaces?|spacecraft|spaceships?|spaceflight|planets?|planetary|moons?|moonwalk\w*|lunar|stars?|starlight|stardust|stellar|suns?|solar|galax\w*|galactic|nebula[es]?|comets?|asteroids?|meteors?|meteoroids?|meteorites?|black ?holes?|white ?dwarfs?|red ?giants?|red ?dwarfs?|brown ?dwarfs?|supergiants?|hypergiants?|blue ?giants?|neutrons?|neutron ?stars?|pulsars?|quasars?|blazars?|magnetars?|supernovas?|supernovae|novas?|kilonovas?|protostars?|cosmos|cosmic|cosmolog\w*|universes?|orbits?|orbital|orbiters?|rockets?|nasa|esa|isro|jaxa|csa|spacex|astronom\w*|astrophys\w*|astronauts?|cosmonauts?|telescopes?|jwst|james webb|webb|hubble|cassini|voyager|apollo|artemis|perseverance|curiosity|new horizons|parker solar|juno|kepler|trappist|europa clipper|dragonfly|osiris[- ]rex|dart mission|missions?|exoplanets?|extrasolar|dark matter|dark energy|gravity|gravitational|relativity|spacetime|space-time|redshift\w*|blueshift\w*|doppler|light[- ]?years?|parsecs?|au\b|constellations?|asterisms?|zodiac|eclipses?|seasons?|tides?|tidal|auroras?|magnetospheres?|solar system|milky way|andromeda|big bang|cmb|cosmic microwave|interstellar|intergalactic|habitable|habitability|biosignatures?|astrobiolog\w*|aliens?|extraterrestrials?|life on|rovers?|landers?|probes?|flybys?|satellites?|iss\b|space stations?|martian|jovian|saturnian|mercury|venus|earth|mars|jupiter|saturn|uranus|neptune|pluto|ceres|eris|haumea|makemake|europa|titan|enceladus|io\b|ganymede|callisto|triton|phobos|deimos|charon|bennu|apophis|vesta|halley|sirius|betelgeuse|rigel|vega|polaris|proxima|alpha centauri|altair|deneb|arcturus|aldebaran|antares|canopus|spica|oort|kuiper|heliosphere|solar winds?|solar flares?|sunspots?|coronas?|photospheres?|chromospheres?|cme\b|fusion|radiation|spectrum|spectra|wavelengths?|infrared|ultraviolet|x-?rays?|gamma[- ]rays?|radio waves?|antimatter|singularit\w*|event horizons?|accretion|wormholes?|warp drives?|multiverses?|dyson spheres?|kardashev|space elevators?|voids?|filaments?|clusters?|observator\w*|night sky|stargaz\w*|celestial|hemispheres?|equinox\w*|solstices?|precession|axial tilt|rotation|revolv\w*|atmospheres?|craters?|rings?|ring systems?|olympus mons|valles marineris|great red spot|speed of light|light speed|luminosit\w*|magnitudes?|parallax|transit method|radial velocity|direct imaging|spectroscop\w*|launches?|launched|payloads?|space weather|deep space|outer space)\b/i.test(q);
  }

  function isFollowUpQuestion(question) {
    var q = norm(question);
    if (!q) return false;
    return (/\b(it|its|that|this|they|them|those|these|more|elaborate|continue|again|second|first|third|last|point|above|before|previous|you said|explain further|tell me more|go on|detail|details|why is that|how so|what about it|and what|compared to that)\b/i.test(q) || /^(?:why|how|really)\b[\s?!.]*$/.test(q)) && tokens(q).length <= 10;
  }

  function contextFollowUpAnswer(question) {
    if (!contextEntry || !isFollowUpQuestion(question)) return null;
    var q = norm(question);
    var ordinal = q.match(/\b(first|second|third|fourth|fifth|last)\b/);
    var facts = (contextEntry.f || []).filter(Boolean);
    if (ordinal) {
      var idxMap = { first: 0, second: 1, third: 2, fourth: 3, fifth: 4, last: facts.length - 1 };
      var idx = idxMap[ordinal[1]];
      if (idx >= 0 && idx < facts.length) {
        var picked = facts[idx];
        var rest = facts.filter(function (_, i) { return i !== idx; }).slice(0, 2);
        var out = '**' + contextEntry.n + '** (more detail): ' + picked;
        if (rest.length) out += '\n\nOther key points:\n- ' + rest.join('\n- ');
        out += '\n\nIf you want, ask a specific follow-up about ' + contextEntry.n + ' (size, distance, or why this happens).';
        return { answer: out, links: [linkFor(contextEntry)].filter(Boolean), suggestions: (contextEntry.r || []).slice(0, 3), confidence: 0.72, usedModel: 'builtin', intent: 'followup', topic: contextEntry.n, partial: false };
      }
    }
    return {
      answer: answerOverview(contextEntry) + '\n\nIf you meant a specific part of the previous answer, ask it directly (for example "Why does ' + contextEntry.n + ' do that?").',
      links: [linkFor(contextEntry)].filter(Boolean),
      suggestions: (contextEntry.r || []).slice(0, 3),
      confidence: 0.68,
      usedModel: 'builtin',
      intent: 'followup',
      topic: contextEntry.n,
      partial: false
    };
  }

  function fallbackAnswer(question, matches) {
    var q = norm(question);
    var guesses = closestMatches(matches, 3);
    var followUp = contextFollowUpAnswer(question);
    if (followUp) return followUp;
    var astro = isAstronomyRelated(q);
    if (!astro) return { answer: outOfScopeAnswer(), confidence: 0.2, suggestions: defaultSuggestions(), usedModel: 'builtin', intent: 'fallback', partial: true };
    var text = 'I don\'t have a detailed built-in entry for that exact question yet, but it is in my astronomy orbit.';
    if (guesses.length) {
      text += ' Closest topics I know: ' + guesses.map(function (name) { return '**' + name + '**'; }).join(', ') + '.';
    }
        text += ' Try rephrasing with the object or concept name (for example a planet, star, mission, or phenomenon). I can also check Wikipedia and NASA live for broader astronomy questions when available.';
    return { answer: text, confidence: 0.35, suggestions: guesses.slice(0, 3).length ? guesses.slice(0, 3) : defaultSuggestions(), usedModel: 'builtin', intent: 'fallback', partial: true };
  }

  function defaultSuggestions() {
    return ['Tell me about Mars', 'What is a black hole?', 'How far is TRAPPIST-1e?', 'Did Artemis II fly?'];
  }

  // ---------------------------------------------------------------- answer pipeline
  var contextEntry = null;
  var contextExplanation = null;
  var contextTopic = '';
  var contextKind = '';

  function hasPronoun(question) {
    return /\b(it|its|that|this|they|them|those|these)\b/i.test(norm(question));
  }

  function loadForQuestion(question, qTokens) {
    var domains = inferDomains(question);
    return Promise.all(domains.map(function (key) { return loadDataset(key, true); })).then(function () {
      return domains;
    });
  }

  function retryCatalogSearch(question, qNorm, qTokens) {
    if (qTokens.length === 0 || qTokens.length > 5) return Promise.resolve([]);
    var astro = inferDomains(question).length > 0 ||
      /\b(galaxy|galaxies|cluster|supernova|black hole|planet|moon|comet|asteroid|telescope|observe|magnitude|constellation|ngc|messier|cosmos|universe)\b/i.test(question);
    if (!astro) return Promise.resolve([]);
    return Promise.all([loadDataset('stars', true), loadDataset('nebulae', true)]).then(function () {
      if (index) rebuildIndex();
      return findMatches(qNorm, qTokens, 5);
    });
  }

  function isAspectQuestion(question) {
    var text = String(question || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!text) return false;
    return /\bwhy\b|\bhow\s+(?:do|does|did|can|could|would|is|are)\b|\bwhat\s+(?:causes?|makes?|happens?|would\s+happen|do|does|can)\b|\bwhat\s+if\b|\bexplain\s+(?:why|how)\b|\bwhat\s+(?:is|are)\b.*\b(?:made\s+of|composed\s+of)\b/.test(text);
  }

  function isSuperlativeOrSpecificQuestion(question) {
    var text = String(question || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!text) return false;
    return /\b(?:biggest|largest|smallest|hottest|coldest|brightest|faintest|dimmest|closest|nearest|farthest|furthest|fastest|slowest|oldest|youngest|heaviest|lightest|tallest|highest|deepest|longest|densest|strongest|most\s+(?:massive|luminous|distant|famous|dangerous|expensive|common|rare)|record|first\s+(?:person|man|woman|human|astronaut|mission|spacecraft|planet|exoplanet|galaxy|telescope)|who\s+(?:walked|landed|discovered|invented|built|launched|first)|when\s+(?:will|did|was|is))\b/.test(text);
  }

  // ---------------------------------------------------------------- structured body facts
  var BODY_FACTS = {
    Mercury: {
      page: 'pages/planets.html',
      rotationSpeed: 'Mercury rotates very slowly on its axis: only **10.89 km/h (6.77 mph, or 3.0 m/s)** at the equator. One sidereal rotation takes **58.6 Earth days**, and a full sunrise-to-sunrise solar day lasts **176 Earth days** (twice its 88-day year!).',
      orbitalSpeed: 'Mercury is the **fastest-orbiting planet** in the Solar System, averaging **47.36 km/s (~170,500 km/h / 106,000 mph)** around the Sun.',
      dayLength: 'A **sidereal rotation** on Mercury takes **58.6 Earth days**, while one **solar day** (sunrise to sunrise) lasts **176 Earth days** — twice as long as its 88-day year.',
      yearLength: 'A year on Mercury is just **88 Earth days** — the shortest of any planet in the Solar System.',
      axialTilt: 'Mercury\'s axial tilt is almost zero: just **0.03°**, so it has virtually **no tilt-driven seasons**.',
      gravity: 'Mercury\'s surface gravity is **3.70 m/s²** — about **38% of Earth\'s** (similar to Mars). A 70 kg person would weigh about **26.5 kg** there.',
      composition: 'Mercury is a dense rocky planet with a **huge iron–nickel core** making up about **85% of its radius**, surrounded by a thin silicate mantle and heavily cratered crust.',
      atmosphere: 'Mercury has **almost no atmosphere** — only an ultra-thin **exosphere** of oxygen, sodium, hydrogen, helium and potassium atoms blasted off the surface by the solar wind and micrometeoroids.',
      solidSurface: '**Yes.** Mercury has a solid, heavily cratered rocky surface resembling Earth\'s Moon.',
      water: '**Yes, as ice in shadows.** Even though sunlit areas soar to 427 °C, radar and MESSENGER data confirm **water ice** hidden inside permanently shadowed polar craters.',
      rings: '**No.** Mercury has no rings and no natural moons.',
      magneticField: 'Yes — Mercury has a **weak global magnetic field** (about **1% of Earth\'s** surface strength), likely generated by a partially molten outer iron core.',
      mass: 'Mercury\'s mass is **3.30 × 10²³ kg** — about **5.5% of Earth\'s mass** (the smallest mass of any major planet).',
      diameter: 'Mercury\'s diameter is **4,879 km** (radius ~2,440 km) — the smallest of the eight planets.',
      density: 'Mercury\'s density is **5.43 g/cm³** — the second-densest planet after Earth (5.51 g/cm³).',
      escapeVelocity: 'Mercury\'s escape velocity is **4.25 km/s** (~15,300 km/h).',
      discovery: 'Mercury has been known **since antiquity** (visible to the naked eye at dawn or dusk), so no single person is credited with discovering it.',
      seasons: 'Mercury has **no true tilt-driven seasons** because its axial tilt is only **0.03°**; temperature swings come from its very elliptical orbit and slow solar day.',
      color: 'Mercury looks **dark grey-brown** because its ancient silicate crust is darkened by iron-poor, carbon-rich dust and space weathering.'
    },
    Venus: {
      page: 'pages/planets.html',
      rotationSpeed: 'Venus rotates **extremely slowly and backwards (retrograde)** on its axis: just **6.52 km/h (4.05 mph, or 1.81 m/s)** at the equator — slower than a jogging human!',
      orbitalSpeed: 'Venus orbits the Sun at an average speed of **35.02 km/s (~126,000 km/h / 78,300 mph)**.',
      dayLength: 'A **sidereal day** on Venus lasts **243 Earth days** (longer than its 225-day year!), rotating backwards. One **solar day** (sunrise to sunrise) is **117 Earth days**.',
      yearLength: 'A year on Venus is **224.7 Earth days** — shorter than its own 243-day sidereal rotation.',
      axialTilt: 'Venus\'s axial tilt is **177.4°** (effectively upside down, tilted ~2.6° from inverted), which is why it rotates **backwards (retrograde)** and has virtually no seasons.',
      gravity: 'Venus\'s surface gravity is **8.87 m/s²** — about **90.4% of Earth\'s**. A 70 kg person would weigh about **63.3 kg** there.',
      composition: 'Venus is a rocky planet very similar to Earth in size and makeup: an **iron–nickel core**, silicate mantle and basaltic volcanic crust, buried under an ultra-dense **CO₂ atmosphere**.',
      atmosphere: 'Venus\'s crushing atmosphere is **96.5% carbon dioxide**, **3.5% nitrogen**, with thick **sulfuric-acid clouds**. Surface pressure is **~92 times Earth\'s** (like 900 m underwater).',
      solidSurface: '**Yes.** Beneath its opaque clouds, Venus has a solid volcanic rocky surface with vast lava plains and mountain ranges — mapped by radar (e.g., Magellan).',
      water: '**Virtually none at the surface.** Venus is bone-dry (~464 °C) with only trace water vapor (~20 ppm) in the atmosphere; any ancient oceans boiled away in a runaway greenhouse effect.',
      rings: '**No.** Venus has no rings and no moons.',
      magneticField: 'Venus has **no global internal magnetic field**, likely because it spins so slowly — only a weak induced magnetosphere where the solar wind meets its upper atmosphere.',
      mass: 'Venus\'s mass is **4.87 × 10²⁴ kg** — about **81.5% of Earth\'s mass**.',
      diameter: 'Venus\'s diameter is **12,104 km** (radius ~6,052 km) — nearly identical to Earth (95%).',
      density: 'Venus\'s density is **5.24 g/cm³**, very close to Earth\'s.',
      escapeVelocity: 'Venus\'s escape velocity is **10.36 km/s** (~37,300 km/h).',
      discovery: 'Venus has been known **since prehistoric times** — it is the brightest natural object in the sky after the Sun and Moon.',
      seasons: 'Venus has **practically no seasons**: its axial tilt is only ~2.6° (177.4° inverted) and its thick atmosphere keeps surface temperatures near 464 °C everywhere.',
      color: 'From space, Venus looks **pale yellow-white** because thick clouds of sulfuric acid reflect about 75% of sunlight. Beneath the clouds, the surface glows dim orange.'
    },
    Earth: {
      page: 'pages/planets.html',
      rotationSpeed: 'Earth spins on its axis at about **1,670 km/h (1,037 mph, or 465 m/s)** at the **equator** — slower at higher latitudes (proportional to `cos(latitude)`), reaching **0 km/h at the poles**. You don\'t feel it because Earth, its air and you move together at a steady speed.',
      orbitalSpeed: 'Earth orbits the Sun at an average speed of **29.78 km/s (~107,000 km/h / 66,600 mph)**, completing one ~940 million km loop every **365.25 days**.',
      dayLength: 'One **solar day** (noon to noon) is **24 hours**. One true **sidereal rotation** relative to the distant stars takes **23 hours, 56 minutes and 4 seconds**.',
      yearLength: 'One year on Earth takes **365.256 days** (sidereal year), which is why we add a leap day every 4 years.',
      axialTilt: 'Earth\'s axial tilt (obliquity) is **23.44°** relative to its orbital plane. That tilt is the **reason Earth has seasons** — slowly oscillating between 22.1° and 24.5° over ~41,000 years.',
      gravity: 'Earth\'s standard surface gravity is **9.81 m/s²** (1 g).',
      composition: 'Earth is a layered rocky planet: a solid inner **iron–nickel core**, a molten liquid outer iron–nickel core (which drives the magnetic field), a silicate **mantle**, and a thin rocky **crust**.',
      atmosphere: 'Earth\'s dry atmosphere is **78% nitrogen**, **21% oxygen**, **0.9% argon**, **~0.04% carbon dioxide** and trace gases, plus variable water vapor.',
      solidSurface: '**Yes.** About **29%** of Earth\'s surface is solid rocky land and **71%** is covered by liquid water oceans.',
      water: '**Yes.** About **71% of Earth\'s surface** is covered by liquid water oceans, plus polar ice caps, freshwater and atmospheric vapor — unique among known worlds.',
      rings: '**No.** Earth has no rings, and one natural satellite (the Moon).',
      magneticField: 'Earth has a strong **magnetic field** generated by churning liquid iron–nickel in its outer core (a geodynamo). It shields our atmosphere from the solar wind and creates auroras.',
      mass: 'Earth\'s mass is **5.97 × 10²⁴ kg** (1 Earth mass).',
      diameter: 'Earth\'s diameter is **12,742 km** at the equator (mean radius **6,371 km**).',
      density: 'Earth\'s density is **5.51 g/cm³** — the **densest planet** in the Solar System.',
      escapeVelocity: 'Earth\'s escape velocity is **11.19 km/s** (~40,300 km/h).',
      seasons: 'Earth has seasons because its axis is tilted by **23.4°**, causing each hemisphere to lean alternately toward and away from the Sun during the year.',
      color: 'Earth looks **blue with white swirls** from space because liquid oceans scatter blue sunlight and white clouds cover much of the globe.'
    },
    Moon: {
      page: 'pages/moons.html',
      rotationSpeed: 'The Moon spins slowly on its axis at just **16.7 km/h (10.4 mph, or 4.6 m/s)** at the equator — taking **27.3 Earth days** to spin once, matching its orbital period (**tidal locking**).',
      orbitalSpeed: 'The Moon orbits Earth at an average speed of **1.02 km/s (~3,680 km/h / 2,290 mph)**.',
      dayLength: 'One **sidereal rotation** of the Moon takes **27.3 Earth days**, and a full **lunar day** (sunrise to sunrise) lasts **29.5 Earth days** (~2 weeks of daylight, ~2 weeks of night).',
      yearLength: 'The Moon orbits Earth every **27.3 days** (sidereal) and completes a full cycle of phases every **29.5 days** (synodic).',
      axialTilt: 'The Moon\'s axis is tilted only **1.5°** to the ecliptic (6.7° to its own orbit), so it has virtually no seasons.',
      gravity: 'The Moon\'s surface gravity is **1.62 m/s²** — about **16.6% (~1/6) of Earth\'s**. A 70 kg person would weigh just **11.6 kg** on the Moon.',
      composition: 'The Moon is a rocky body made of **silicate rock** similar to Earth\'s mantle, with a relatively small **iron-rich core** and a surface covered in fine grey **regolith** dust.',
      atmosphere: 'The Moon has **virtually no atmosphere** — only an ultra-tenuous exosphere of trace helium, argon and neon.',
      solidSurface: '**Yes.** It has a solid rocky, heavily cratered surface covered in powdery regolith dust.',
      water: '**Yes, small amounts of water ice** exist inside permanently shadowed craters at the lunar poles, plus trace water molecules trapped in soil.',
      rings: '**No.** The Moon has no rings.',
      magneticField: 'The Moon has **no global magnetic field** today, only weak localized patches magnetized in its ancient crust.',
      mass: 'The Moon\'s mass is **7.35 × 10²² kg** — about **1.2% of Earth\'s mass**.',
      diameter: 'The Moon\'s diameter is **3,475 km** (radius **1,737 km**) — about **27% (~1/4)** of Earth\'s width.',
      density: 'The Moon\'s density is **3.34 g/cm³** — much less dense than Earth because of its smaller iron core.',
      escapeVelocity: 'The Moon\'s escape velocity is **2.38 km/s** (~8,560 km/h).',
      discovery: 'The Moon has been visible since before human history.'
    },
    Mars: {
      page: 'pages/planets.html',
      rotationSpeed: 'Mars spins on its axis at about **868 km/h (539 mph, or 241 m/s)** at the equator — just over half Earth\'s speed — giving it a day length very close to ours (**24 h 37 min**).',
      orbitalSpeed: 'Mars orbits the Sun at an average speed of **24.07 km/s (~86,700 km/h / 53,900 mph)**.',
      dayLength: 'A Martian day (called a **sol**) lasts **24 hours, 37 minutes and 22 seconds** — remarkably close to Earth\'s 24-hour day.',
      yearLength: 'A year on Mars is **687 Earth days** (~1.88 Earth years).',
      axialTilt: 'Mars\'s axial tilt is **25.19°** — very close to Earth\'s 23.4° — so Mars has four distinct seasons, though each lasts almost **twice as long**.',
      gravity: 'Mars\'s surface gravity is **3.72 m/s²** — about **38% of Earth\'s**. A 70 kg person would weigh roughly **26.5 kg** on Mars.',
      composition: 'Mars is a rocky terrestrial planet with an **iron–nickel–sulfur core**, a silicate mantle, and an iron-rich basaltic crust coated in rusty **iron-oxide dust**.',
      atmosphere: 'Mars\'s thin atmosphere (less than **1% of Earth\'s surface pressure**) is about **95% carbon dioxide**, **2.8% nitrogen** and **2% argon**.',
      solidSurface: '**Yes.** Mars has a solid, dry rocky surface with volcanoes (Olympus Mons), canyons (Valles Marineris), deserts and polar ice caps.',
      water: '**Yes — mostly as ice.** Mars has **water ice** at both polar caps and buried beneath the soil in many regions, plus dry riverbeds showing liquid water flowed billions of years ago. Its thin cold air prevents stable liquid water on the surface today.',
      rings: '**No.** Mars has no rings, though its tiny inner moon Phobos may break apart into a ring in tens of millions of years.',
      magneticField: 'Mars has **no global magnetic field** today (it shut down ~4 billion years ago), only weak crustal magnetic patches — which allowed the solar wind to strip away much of its ancient atmosphere.',
      mass: 'Mars\'s mass is **6.42 × 10²³ kg** — about **10.7% of Earth\'s mass**.',
      diameter: 'Mars\'s diameter is **6,779 km** (radius **3,390 km**) — about **53%** of Earth\'s width.',
      density: 'Mars\'s density is **3.93 g/cm³**.',
      escapeVelocity: 'Mars\'s escape velocity is **5.03 km/s** (~18,100 km/h).',
      discovery: 'Mars has been known **since antiquity** because it shines brightly as a reddish star-like point to the naked eye.',
      seasons: 'Mars has **four seasons** because its axial tilt is **25.2°** (very similar to Earth\'s 23.4°), though each season lasts nearly twice as long (its year is 687 Earth days) and its elliptical orbit makes southern summers hotter than northern ones.'
    },
    Jupiter: {
      page: 'pages/planets.html',
      rotationSpeed: 'Jupiter is the **fastest-spinning planet** in the Solar System: its equator whips around at **45,583 km/h (28,324 mph, or ~12.6 km/s)**! That completes a full rotation in just **9 hours 55 minutes**, visibly flattening Jupiter at the poles.',
      orbitalSpeed: 'Jupiter orbits the Sun at an average speed of **13.07 km/s (~47,000 km/h / 29,200 mph)**.',
      dayLength: 'Jupiter has the **shortest day** of any planet: just **9 hours and 55 minutes**.',
      yearLength: 'A year on Jupiter takes **11.86 Earth years**.',
      axialTilt: 'Jupiter\'s axial tilt is only **3.13°**, so it has very minimal seasonal changes.',
      gravity: 'Jupiter\'s "surface" gravity (at the 1-bar cloud-top level) is **24.79 m/s²** — about **2.53 times Earth\'s**. A 70 kg person would weigh about **177 kg** there (if there were a surface to stand on!).',
      composition: 'Jupiter is a **gas giant** made mostly of **hydrogen (~90% by volume) and helium (~10%)**, with traces of methane, ammonia and water — squeezing deeper into supercritical fluid, liquid metallic hydrogen, and likely a diffuse heavy-element core.',
      atmosphere: 'Jupiter\'s upper atmosphere is roughly **89–90% hydrogen** and **10% helium**, layered with colorful **ammonia**, ammonium hydrosulfide and water clouds.',
      solidSurface: '**No.** Jupiter is a gas giant with **no solid surface to stand on**. As you descend, its gas smoothly grows denser and hotter into supercritical fluid and electrically conducting **liquid metallic hydrogen**.',
      water: '**Yes, trace water** exists deep as vapor/clouds (a fraction of 1% in its atmosphere), though there are no oceans or liquid surface.',
      rings: '**Yes.** Jupiter has a **faint, dusty ring system** (4 main components: halo, main, Amalthea gossamer and Thebe gossamer), discovered by Voyager 1 in 1979.',
      magneticField: 'Jupiter has the **strongest planetary magnetic field** in the Solar System — roughly **14 to 20,000 times** Earth\'s dipole moment — powered by swirling liquid metallic hydrogen.',
      mass: 'Jupiter\'s mass is **1.90 × 10²⁷ kg** — **318 Earth masses**, or **2.5 times** all the other planets combined.',
      diameter: 'Jupiter\'s equatorial diameter is **142,984 km** (mean **139,820 km**, ~11× Earth).',
      density: 'Jupiter\'s density is **1.33 g/cm³** — only slightly denser than liquid water.',
      escapeVelocity: 'Jupiter\'s escape velocity is **59.5 km/s** (~214,000 km/h) — the highest of any planet.',
      discovery: 'Jupiter has been known **since antiquity** (its four large Galilean moons were first seen by Galileo in 1610).',
      seasons: 'Jupiter has **almost no seasons** because its axial tilt is just **3.1°**.'
    },
    Saturn: {
      page: 'pages/planets.html',
      rotationSpeed: 'Saturn spins very fast on its axis: **35,500 km/h (22,060 mph, or ~9.87 km/s)** at the equator, completing a day in just **10 hours 33 minutes** and bulging its equator outward by ~10%.',
      orbitalSpeed: 'Saturn orbits the Sun at an average speed of **9.68 km/s (~34,850 km/h / 21,650 mph)**.',
      dayLength: 'A day on Saturn lasts about **10 hours and 33 minutes** — the second-shortest of any planet.',
      yearLength: 'A year on Saturn takes **29.45 Earth years**.',
      axialTilt: 'Saturn\'s axial tilt is **26.73°** (similar to Earth\'s 23.4°), so it experiences distinct long seasons — each lasting over **7 Earth years** — which also changes the viewing angle of its rings.',
      gravity: 'Saturn\'s cloud-top gravity is **10.44 m/s²** — about **1.07× Earth\'s** (surprisingly close to Earth\'s, despite Saturn being huge, because its density is so low!).',
      composition: 'Saturn is a **gas giant** made mostly of **hydrogen (~96% by volume) and helium (~3%)**, with traces of methane and ammonia — turning into liquid hydrogen, metallic hydrogen and a dense fuzzy rocky/icy core deep inside.',
      atmosphere: 'Saturn\'s upper atmosphere is roughly **96% hydrogen**, **3% helium**, plus trace **ammonia, methane and phosphine** clouds.',
      solidSurface: '**No.** Like Jupiter, Saturn is a gas giant with **no solid surface** — its atmosphere grows denser into fluid and metallic hydrogen deep inside.',
      water: 'Saturn\'s **rings** are ~99% **water ice**, and trace water clouds exist deep inside Saturn\'s atmosphere — but there is no surface ocean.',
      rings: '**Yes.** Saturn has the most spectacular ring system in the Solar System: **7 main named rings (A–G)** made of thousands of icy ringlets, mostly pure water ice.',
      magneticField: 'Saturn has a strong, remarkably symmetric **magnetic field** generated by liquid metallic hydrogen, stronger than Earth\'s dipole moment by hundreds of times.',
      mass: 'Saturn\'s mass is **5.68 × 10²⁶ kg** — about **95 Earth masses**.',
      diameter: 'Saturn\'s equatorial diameter is **120,536 km** (mean **116,460 km**, ~9.1× Earth).',
      density: 'Saturn\'s average density is **0.69 g/cm³** — **lower than liquid water** (1.0 g/cm³), the least dense planet in the Solar System.',
      escapeVelocity: 'Saturn\'s escape velocity is **35.5 km/s** (~128,000 km/h).',
      discovery: 'Saturn has been known **since antiquity**; Galileo first glimpsed its rings in 1610, and Christiaan Huygens identified them as rings in 1655.',
      seasons: 'Saturn has **pronounced seasons** thanks to its **26.7°** axial tilt — each season lasts more than **7 Earth years**.'
    },
    Uranus: {
      page: 'pages/planets.html',
      rotationSpeed: 'Uranus spins at about **9,320 km/h (5,790 mph, or 2.59 km/s)** at the equator, completing a retrograde rotation in **17 hours 14 minutes**.',
      orbitalSpeed: 'Uranus orbits the Sun at an average speed of **6.80 km/s (~24,500 km/h / 15,200 mph)**.',
      dayLength: 'A day on Uranus lasts **17 hours and 14 minutes** (rotating sideways/retrograde).',
      yearLength: 'A year on Uranus takes **84 Earth years**.',
      axialTilt: 'Uranus is famously tipped onto its side with an axial tilt of **97.77°** — most likely caused by **one or more giant impacts** early in its history. As a result, each pole gets about **42 years of sunlight followed by 42 years of darkness**!',
      gravity: 'Uranus\'s cloud-top gravity is **8.69 m/s²** — about **89% of Earth\'s**.',
      composition: 'Uranus is an **ice giant**: beneath a hydrogen/helium/methane atmosphere, most of its mass is a hot, dense mantle of **"icy" fluids (water, ammonia and methane)** surrounding a small rocky core.',
      atmosphere: 'Uranus\'s atmosphere is about **83% hydrogen**, **15% helium** and **~2.3% methane** (which absorbs red light and gives it its pale cyan color).',
      solidSurface: '**No.** Uranus is an ice giant with no solid surface — its gas merges into a dense fluid ocean of water, ammonia and methane.',
      water: '**Yes, deep inside** — most of Uranus\'s interior consists of hot, pressurized supercritical **water, ammonia and methane fluids**, though there is no liquid surface ocean.',
      rings: '**Yes.** Uranus has **13 faint, narrow, dark rings** discovered in 1977.',
      magneticField: 'Uranus has a bizarre **magnetic field** tilted **59°** from its spin axis and offset from the planet\'s center.',
      mass: 'Uranus\'s mass is **8.68 × 10²⁵ kg** — about **14.5 Earth masses**.',
      diameter: 'Uranus\'s diameter is **50,724 km** (mean radius **25,362 km**, ~4× Earth).',
      density: 'Uranus\'s density is **1.27 g/cm³**.',
      escapeVelocity: 'Uranus\'s escape velocity is **21.3 km/s** (~76,700 km/h).',
      discovery: 'Uranus was discovered on **13 March 1781** by **William Herschel** — the first planet discovered with a telescope.',
      seasons: 'Because Uranus is tilted **97.8°** on its side, it has the **most extreme seasons** in the Solar System: each pole endures ~42 continuous years of daylight and ~42 years of darkness during its 84-year orbit.',
      color: 'Uranus looks **pale cyan** because **methane** in its upper atmosphere absorbs red sunlight and reflects blue-green light, plus a slightly thicker haze than Neptune.'
    },
    Neptune: {
      page: 'pages/planets.html',
      rotationSpeed: 'Neptune rotates at about **9,660 km/h (6,000 mph, or 2.68 km/s)** at the equator, completing one rotation every **16 hours 6 minutes**.',
      orbitalSpeed: 'Neptune orbits the Sun at an average speed of **5.43 km/s (~19,550 km/h / 12,150 mph)** — the slowest-orbiting major planet.',
      dayLength: 'A day on Neptune lasts **16 hours and 6 minutes**.',
      yearLength: 'A year on Neptune takes **164.8 Earth years** — it completed its first full orbit since discovery in 2011.',
      axialTilt: 'Neptune\'s axial tilt is **28.32°** (close to Earth\'s 23.4°), so it has distinct seasons, each lasting about **41 Earth years**.',
      gravity: 'Neptune\'s cloud-top gravity is **11.15 m/s²** — about **1.14× Earth\'s**.',
      composition: 'Neptune is an **ice giant** very similar to Uranus: a **hydrogen, helium and methane** outer atmosphere over a hot, dense mantle of **water, ammonia and methane "ices"** and a rocky core.',
      atmosphere: 'Neptune\'s atmosphere is roughly **80% hydrogen**, **19% helium** and **~1.5% methane**, driving the **fastest winds in the Solar System** (over 2,000 km/h!).',
      solidSurface: '**No.** Neptune is an ice giant with **no solid surface** — gases transition into dense supercritical fluid deep inside.',
      water: '**Yes, deep inside** as hot, dense, pressurized fluid mixed with ammonia and methane — not a surface ocean.',
      rings: '**Yes.** Neptune has **5 main faint dark rings** (plus bright arcs inside the outermost Adams ring).',
      magneticField: 'Neptune has an unusual **magnetic field** tilted **47°** from its rotation axis and strongly offset from its center.',
      mass: 'Neptune\'s mass is **1.02 × 10²⁶ kg** — about **17.1 Earth masses**.',
      diameter: 'Neptune\'s diameter is **49,244 km** (mean radius **24,622 km**, ~3.9× Earth).',
      density: 'Neptune\'s density is **1.64 g/cm³** — the densest giant planet.',
      escapeVelocity: 'Neptune\'s escape velocity is **23.5 km/s** (~84,600 km/h).',
      discovery: 'Neptune was discovered on **23 September 1846** by **Johann Galle** (at the Berlin Observatory), following mathematical predictions by **Urbain Le Verrier** (and independently **John Couch Adams**) from wobbles in Uranus\'s orbit — the first planet found by math before a telescope saw it!',
      seasons: 'Neptune has **four long seasons** (each **~41 Earth years**) because of its **28.3°** axial tilt.',
      color: 'Neptune looks blue because **methane gas** in its atmosphere absorbs red wavelengths of sunlight and reflects blue. A 2024 re-analysis of Voyager 2 data showed its **true color is a softer pale greenish-blue** closer to Uranus than the heavily stretched deep-blue photos often shown.'
    },
    Pluto: {
      page: 'pages/dwarf-planets.html',
      rotationSpeed: 'Pluto rotates very slowly and backwards (retrograde) at just **47.2 km/h (29.3 mph, or 13.1 m/s)** at the equator — taking **6.39 Earth days** per turn.',
      orbitalSpeed: 'Pluto orbits the Sun at an average speed of **4.74 km/s (~17,100 km/h / 10,600 mph)**.',
      dayLength: 'A day on Pluto lasts **6.39 Earth days** (retrograde), locked synchronously with its giant moon Charon.',
      yearLength: 'A year on Pluto takes **248 Earth years** — it has not finished one full orbit since its discovery in 1930.',
      axialTilt: 'Pluto\'s axial tilt is **122.5°** (tilted past sideways), causing extreme seasonal cycles across its 248-year orbit.',
      gravity: 'Pluto\'s surface gravity is only **0.62 m/s²** — about **6.3% of Earth\'s**. A 70 kg person would weigh just **4.4 kg** there.',
      composition: 'Pluto is a dwarf planet made of roughly **70% rock and 30% water ice** inside, capped with nitrogen, methane and carbon-monoxide ices.',
      atmosphere: 'Pluto has a **very thin, hazy nitrogen atmosphere** with traces of methane and carbon monoxide that expands near perihelion and partially freezes onto the surface far from the Sun.',
      solidSurface: '**Yes.** Pluto has a solid icy–rocky surface with towering water-ice mountains and the heart-shaped nitrogen-ice glacier Sputnik Planitia.',
      water: '**Yes, as rock-hard water ice** forming Pluto\'s mountains and crust, and models suggest a possible **subsurface liquid ocean** deep below.',
      rings: '**No.** Pluto has no known rings, and five moons (Charon, Nix, Hydra, Kerberos and Styx).',
      mass: 'Pluto\'s mass is **1.30 × 10²² kg** — about **0.22% of Earth\'s mass** (roughly 1/6 of our Moon\'s mass).',
      diameter: 'Pluto\'s diameter is **2,377 km** (radius **1,188 km**).',
      density: 'Pluto\'s density is **1.85 g/cm³**.',
      escapeVelocity: 'Pluto\'s escape velocity is **1.21 km/s** (~4,360 km/h).',
      discovery: 'Pluto was discovered on **18 February 1930** by **Clyde Tombaugh** at Lowell Observatory in Arizona.',
      color: 'Pluto looks **pale tan and reddish-brown** from complex organic molecules called **tholins** formed when sunlight hits methane and nitrogen ice — contrasting with its bright cream-white heart (Sputnik Planitia).',
      seasons: 'Pluto is **extremely cold (~−230 °C)** because it orbits around **39.5 AU** from the Sun (nearly 40× Earth\'s distance), receiving roughly **1/1,500** as much sunlight. Its **122.5°** tilt also gives it dramatic 248-year seasonal shifts.'
    },
    Sun: {
      page: 'pages/sun.html',
      rotationSpeed: 'The Sun doesn\'t spin as one solid ball — it rotates **differentially**: once every **~25 Earth days at the equator** (**~7,190 km/h / 2.0 km/s**), slowing to **~35 days near the poles**.',
      orbitalSpeed: 'The Sun (and our whole Solar System) orbits the center of the **Milky Way** at about **220–230 km/s (~828,000 km/h / 514,000 mph)**, taking roughly **230 million years** per galactic year.',
      dayLength: 'Because the Sun is plasma, its rotation varies with latitude: **~25 Earth days at the equator** and **~35 Earth days near the poles**.',
      axialTilt: 'The Sun\'s axis is tilted **7.25°** relative to Earth\'s orbital plane (the ecliptic).',
      gravity: 'The Sun\'s surface gravity is **274 m/s²** — about **28 times Earth\'s**. A 70 kg person would weigh nearly **2 tonnes** (if you could stand on it!).',
      composition: 'The Sun is a huge ball of hot **plasma** made of about **73% hydrogen** and **25% helium** by mass (by atom count, ~92% hydrogen and ~7.8% helium), with ~2% heavier elements like oxygen, carbon, neon and iron.',
      atmosphere: 'The Sun\'s atmosphere has three main layers above its visible **photosphere**: the **chromosphere**, transition region, and super-hot **corona** (over 1 million °C), which streams outward as the solar wind.',
      solidSurface: '**No.** The Sun is a ball of hot ionized gas (**plasma**) with no solid surface; the visible "surface" (photosphere) is just the layer where light escapes.',
      rings: '**No.** The Sun has no rings — planets, asteroids and comets orbit it.',
      magneticField: 'The Sun has a powerful, complex, constantly shifting **magnetic field** that drives **sunspots, solar flares and coronal mass ejections**, flipping polarity every **~11 years**.',
      mass: 'The Sun\'s mass is **1.989 × 10³⁰ kg** — about **333,000 Earths**, containing **99.86%** of the Solar System\'s entire mass.',
      diameter: 'The Sun\'s diameter is **1.39 million km** (radius **696,340 km**) — **109 times Earth\'s width**.',
      density: 'The Sun\'s average density is **1.41 g/cm³** (slightly denser than water), though its core is ~150 g/cm³.',
      escapeVelocity: 'The Sun\'s escape velocity is **617.7 km/s** (~2.2 million km/h).'
    }
  };

  function detectBodyName(qNorm) {
    var names = [
      ['Mercury', /\bmercury\b/], ['Venus', /\bvenus\b/], ['Earth', /\bearth\b/],
      ['Moon', /\bmoon\b/], ['Mars', /\bmars\b/], ['Jupiter', /\bjupiter\b/],
      ['Saturn', /\bsaturn\b/], ['Uranus', /\buranus\b/], ['Neptune', /\bneptune\b/],
      ['Pluto', /\bpluto\b/], ['Sun', /\bsun\b/]
    ];
    var hits = [];
    for (var i = 0; i < names.length; i++) {
      if (names[i][1].test(qNorm)) hits.push(names[i][0]);
    }
    if (hits.length === 1) return hits[0];
    if (hits.length === 2) {
      if (hits.indexOf('Moon') !== -1 && hits.indexOf('Earth') !== -1 && /\borbit\w*\s+(?:the\s+)?earth\b|\baround\s+(?:the\s+)?earth\b/.test(qNorm)) {
        return 'Moon';
      }
      if (hits.indexOf('Sun') !== -1 && /\borbit\w*\s+(?:the\s+)?sun\b|\baround\s+(?:the\s+)?sun\b|\byear\s+on\b/.test(qNorm)) {
        return hits[0] === 'Sun' ? hits[1] : hits[0];
      }
      if (hits.indexOf('Earth') !== -1 && /\b(?:compared to earth|earth day|earth year|than earth|of earth)\b/.test(qNorm)) {
        var other = hits[0] === 'Earth' ? hits[1] : hits[0];
        if (other !== 'Sun' || !/\bfrom earth\b/.test(qNorm)) return other;
      }
    }
    return '';
  }

  function detectProperty(qNorm) {
    // Handles common typos like "ows axis" -> "own axis"
    var q = qNorm.replace(/\bows\b/g, 'own').replace(/\baxiz\b|\baxsis\b/g, 'axis').replace(/\bspead\b/g, 'speed').replace(/\bgravty\b/g, 'gravity').replace(/\brotat[ei]on\b/g, 'rotation');
    if (/\b(?:own|its|the)?\s*axis\b.*\b(?:speed|fast|velocity|rate)\b|\b(?:speed|velocity|fast)\b.*\b(?:own|its|on|around)?\s*axis\b|\b(?:rotation(?:al)?\s*(?:speed|velocity|rate)|spin\s*(?:speed|velocity|rate)|equatorial\s*(?:speed|velocity)|how\s+fast\s+(?:does|do|is)\s+(?:the\s+)?\w+\s+(?:spin|rotate|turn))\b/.test(q)) return 'rotationSpeed';
    if (/\b(?:orbital\s*(?:speed|velocity)|speed\s+(?:around|orbiting|in\s+its\s+orbit)|how\s+fast\s+(?:does|do|is)\s+(?:the\s+)?\w+\s+(?:orbit|travel|move|revolve|go\s+around))\b/.test(q)) return 'orbitalSpeed';
    if (/\b(?:how\s+long\s+(?:is|are)\s+(?:a|one)\s+day|length\s+of\s+(?:a|one)\s+day|day\s+length|rotation(?:al)?\s+period|how\s+long\s+(?:does|to)\s+(?:the\s+)?\w+\s+(?:take\s+to\s+)?(?:spin|rotate|turn)\s+once)\b/.test(q)) return 'dayLength';
    if (/\b(?:how\s+long\s+(?:is|are)\s+(?:a|one)\s+year|length\s+of\s+(?:a|one)\s+year|year\s+length|orbital\s+period|how\s+long\s+(?:does|to)\s+(?:the\s+)?\w+\s+(?:take\s+to\s+)?orbit)\b/.test(q)) return 'yearLength';
    if (/\b(?:axial\s+tilt|tilt\s+of|obliquity|tilted\s+(?:on\s+its\s+side|at|by)|why\s+is\s+uranus\s+tilted)\b/.test(q)) return 'axialTilt';
    if (/\b(?:surface\s+gravity|gravity\s+(?:on|of|at)|how\s+strong\s+is\s+(?:the\s+)?gravity|how\s+much\s+would\s+i\s+weigh)\b/.test(q)) return 'gravity';
    if (/\b(?:atmosphere|what\s+(?:is|are)\s+the\s+air|gases\s+(?:on|in)|air\s+(?:on|of))\b/.test(q)) return 'atmosphere';
    if (/\b(?:made\s+of|composed\s+of|consist\s+of|composition\s+of|what\s+(?:is|are)\s+\w+\s+made)\b/.test(q) && !/\brings?\b/.test(q)) return 'composition';
    if (/\b(?:solid\s+surface|surface\s+solid|stand\s+on|walk\s+on\s+(?:jupiter|saturn|uranus|neptune|the\s+sun))\b/.test(q)) return 'solidSurface';
    if (/\b(?:have\s+water|has\s+water|is\s+there\s+water|water\s+on|liquid\s+water|oceans?\s+on)\b/.test(q)) return 'water';
    if (/\b(?:does|do|has|have)\b.*\brings?\b/.test(q) && !/\b(?:form|formed|why|how\s+many)\b/.test(q)) return 'rings';
    if (/\b(?:magnetic\s+field|magnetosphere)\b/.test(q)) return 'magneticField';
    if (/\bescape\s+velocity\b/.test(q)) return 'escapeVelocity';
    if (/\b(?:density|how\s+dense)\b/.test(q)) return 'density';
    if (/\b(?:what\s+is\s+(?:the\s+)?mass|mass\s+of|how\s+heavy)\b/.test(q)) return 'mass';
    if (/\b(?:what\s+is\s+(?:the\s+)?diameter|diameter\s+of|how\s+wide)\b/.test(q)) return 'diameter';
    if (/\b(?:why\s+(?:does|do)\s+\w+\s+have\s+seasons|seasons?\s+on)\b/.test(q)) return 'seasons';
    if (/\b(?:why\s+is\s+(?:neptune|uranus|venus|mercury|earth|pluto)\s+(?:blue|green|cyan|yellow|white|grey|gray|red|orange|brown)|what\s+color\s+is|why\s+is\s+pluto\s+(?:so\s+)?cold)\b/.test(q)) return /\bcold\b/.test(q) ? 'seasons' : 'color';
    if (/\b(?:who\s+discovered|when\s+was\s+\w+\s+discovered|discovered\s+by)\b/.test(q)) return 'discovery';
    return '';
  }

  function tryBodyFact(question, qNorm) {
    if (/\b(?:compare|versus|vs|difference\s+between|bigger\s+than|larger\s+than|smaller\s+than|hotter\s+than|colder\s+than)\b/.test(qNorm)) return null;
    if (/\bwhy\s+(?:is|are)\s+venus\s+hotter\b/.test(qNorm)) return null;
    if (/\bwhat\s+(?:if|would\s+happen)\b/.test(qNorm)) return null;
    var body = detectBodyName(qNorm);
    if (!body || !BODY_FACTS[body]) return null;
    var prop = detectProperty(qNorm);
    if (!prop || !BODY_FACTS[body][prop]) return null;
    var facts = BODY_FACTS[body];
    var entry = findEntryByNamePhrase(body);
    if (entry) {
      contextEntry = entry;
      contextExplanation = null;
      contextTopic = entry.n;
      contextKind = entry.t;
    }
    var links = facts.page ? [{ label: body === 'Sun' ? 'Open Sun page' : (body === 'Moon' ? 'Open moons guide' : (body === 'Pluto' ? 'Open dwarf planets guide' : 'Open planets guide')), href: SITE_BASE + facts.page }] : [];
    return {
      answer: facts[prop],
      links: links,
      suggestions: entry && entry.r ? entry.r.slice(0, 3) : [],
      note: 'AstronomyHub verified fact for ' + body + '.',
      confidence: 0.96,
      usedModel: 'builtin',
      intent: prop === 'discovery' ? 'discovery' : (prop === 'mass' || prop === 'diameter' || prop === 'density' ? 'size' : prop),
      topic: body,
      kind: entry ? entry.t : 'planet',
      direct: true,
      partial: false,
      skipWeb: true,
      source: 'facts'
    };
  }

  function hasUnmatchedAspect(entry, question) {
    if (!entry) return false;
    var q = norm(question).replace(/\bows\b/g, 'own');
    var nameWords = {};
    aliasForms(entry).forEach(function (form) {
      form.tokens.forEach(function (tok) { nameWords[stemLoose(tok)] = true; nameWords[tok] = true; });
    });
    var filler = {
      tell: 1, about: 1, mean: 1, meaning: 1, define: 1, definition: 1, overview: 1, info: 1, information: 1,
      describe: 1, explain: 1, know: 1, own: 1, its: 1, fun: 1, fact: 1, facts: 1, brief: 1, short: 1, summary: 1,
      general: 1, basic: 1, real: 1, really: 1, actually: 1, exact: 1, exactly: 1, does: 1, have: 1, has: 1,
      space: 1, universe: 1, solar: 1, system: 1, planet: 1, planets: 1, star: 1, stars: 1, moon: 1, moons: 1,
      galaxy: 1, galaxies: 1, nebula: 1, nebulae: 1, mission: 1, telescope: 1, object: 1, thing: 1, called: 1,
      name: 1, named: 1, type: 1, kind: 1, like: 1
    };
    var extra = tokens(q).filter(function (tok) {
      if (!tok || tok.length <= 2 || filler[tok]) return false;
      var st = stemLoose(tok);
      if (nameWords[tok] || nameWords[st]) return false;
      for (var nw in nameWords) {
        if (Object.prototype.hasOwnProperty.call(nameWords, nw) && nw.length >= 4 && st.length >= 4 && (nw.indexOf(st) === 0 || st.indexOf(nw) === 0)) return false;
      }
      return true;
    });
    if (!extra.length) return false;
    // Check if the KB entry's stats/facts/summary actually mention all key extra aspect terms.
    var blob = norm((entry.s || '') + ' ' + (entry.f || []).join(' ') + ' ' + Object.keys(entry.x || {}).join(' ') + ' ' + Object.values(entry.x || {}).join(' '));
    var hits = 0;
    extra.forEach(function (tok) {
      if (termInQuestion(blob.split(' '), blob, tok)) hits++;
    });
    return hits < Math.ceil(extra.length * 0.6);
  }

  function bestEntryFactForQuestion(entry, question) {
    if (!entry) return '';
    var nameWords = {};
    aliasForms(entry).forEach(function (form) {
      form.tokens.forEach(function (tok) { nameWords[stemLoose(tok)] = true; nameWords[tok] = true; });
    });
    var qWords = tokens(question).filter(function (w) {
      return w && w.length >= 3 && !QUESTION_WORD_SET[w] && !nameWords[w] && !nameWords[stemLoose(w)];
    });
    if (!qWords.length) return '';
    var best = '';
    var bestScore = 0;
    (entry.f || []).forEach(function (fact) {
      if (!fact) return;
      var fn = norm(fact);
      var fWords = fn.split(' ');
      var hits = 0;
      qWords.forEach(function (qw) {
        if (termInQuestion(fWords, fn, qw)) hits++;
      });
      if (!hits) return;
      var sc = hits * 2 + (/\d/.test(fact) ? 0.5 : 0);
      if (sc > bestScore) { bestScore = sc; best = fact; }
    });
    return bestScore >= 2 ? best : '';
  }

  function buildResult(entry, intent, question, matches) {
    var qNormLocal = norm(question);
    var launchStat = findStat(entry, /^launch(?:ed)?$/i);
    if (launchStat && /\b(?:when\s+was|launch(?:ed)?\s+date|what\s+year\s+was)\b/.test(qNormLocal) && /\blaunch(?:ed)?\b/.test(qNormLocal)) {
      contextEntry = entry; contextExplanation = null; contextTopic = entry.n; contextKind = entry.t;
      var lLines = ['**' + entry.n + '** was launched on **' + launchStat.value + '**.'];
      var lStats = statLines(entry, [/^agency$/i, /^status$/i, /^destination$/i], 3);
      if (lStats.length) lLines.push(lStats.join('\n'));
      return {
        answer: lLines.join('\n\n'),
        links: [linkFor(entry)].filter(Boolean),
        suggestions: (entry.r || []).slice(0, 3),
        note: 'AstronomyHub catalog fact for ' + entry.n + '.',
        confidence: 0.94,
        usedModel: 'builtin',
        intent: 'launch',
        topic: entry.n,
        kind: entry.t,
        direct: true,
        partial: false,
        skipWeb: true,
        source: 'facts'
      };
    }
    var answer;
    var matchedDirectFact = '';
    if (intent === 'distance') answer = answerDistance(entry);
    else if (intent === 'size') answer = answerSize(entry, question);
    else if (intent === 'temperature') answer = answerTemperature(entry);
    else if (intent === 'age') answer = answerAge(entry);
    else if (intent === 'discovery') answer = answerDiscovery(entry);
    else if (intent === 'habitability') answer = answerHabitability(entry);
    else if (intent === 'howManyMoons') answer = answerMoonCount(entry);
    else if (intent === 'observe') answer = answerObserve(entry);
    else if (intent === 'status') answer = answerStatus(entry, question);
    else if (intent === 'travel') answer = answerTravel(entry);
    else if (intent === 'compare') {
      var qNorm = norm(question);
      var others = matches.filter(function (m) {
        return m.entry.n !== entry.n && m.score >= 180 && entryNamedInQuestion(m.entry, qNorm);
      });
      answer = others.length ? answerCompare([entry, others[0].entry]) : null;
      if (!answer) answer = answerOverview(entry);
    } else {
      matchedDirectFact = bestEntryFactForQuestion(entry, question);
      if (matchedDirectFact && !/^(?:tell me about|what is|what are|describe|explain)\s+(?:the\s+|a\s+|an\s+)?/i.test(question.trim()) || (matchedDirectFact && /\b(?:how many|how deep|how was|how did|volcan|ocean|form|formed|launch)\b/i.test(question))) {
        answer = '**' + entry.n + '** — ' + matchedDirectFact + '\n\n' + entry.s;
      } else {
        answer = answerOverview(entry);
      }
    }

    var links = [];
    var link = linkFor(entry);
    if (link) links.push(link);
    var related = (entry.r || []).filter(function (name) { return name && name !== entry.n; }).slice(0, 3);
    contextEntry = entry;
    contextExplanation = null;
    contextTopic = entry.n;
    contextKind = entry.t;
    var isOverviewLike = (intent === 'overview' || intent === 'definition' || intent === 'how' || intent === 'why' || intent === 'yesno');
    var hasNoTemp = intent === 'temperature' && /don't have a specific temperature/i.test(answer || '');
    var aspectOverview = isOverviewLike && !matchedDirectFact && (isAspectQuestion(question) || isSuperlativeOrSpecificQuestion(question) || hasUnmatchedAspect(entry, question));
    var isPartial = aspectOverview || hasNoTemp || /I don't have a specific/i.test(answer || '');
    return {
      answer: answer,
      links: links,
      suggestions: related,
      note: '',
      confidence: isPartial ? 0.45 : (matchedDirectFact ? 0.92 : 0.9),
      usedModel: 'builtin',
      intent: intent,
      topic: entry.n,
      kind: entry.t,
      direct: !!matchedDirectFact && !isPartial,
      partial: isPartial
    };
  }

  var COMMON_TYPO_VOCAB = (
    'own axis speed velocity spin rotate rotation orbital orbit period length year day tilt axial obliquity ' +
    'gravity surface solid liquid water ice oceans atmosphere air gases made composed composition mass weight ' +
    'diameter radius width density dense escape rings ring magnetic field magnetosphere color colour shine ' +
    'reflect sunlight temperature hot cold hottest coldest warm heat distance far close closest nearest ' +
    'farthest furthest fast fastest slow slowest big biggest large largest small smallest tall tallest high ' +
    'highest deep deepest old oldest young youngest bright brightest light stars star planet planets moon moons ' +
    'sun earth mars venus mercury jupiter saturn uranus neptune pluto ceres eris titan europa enceladus ' +
    'phobos deimos triton ganymede callisto charon galaxy galaxies nebula nebulae starlight supernova supernovae ' +
    'blackhole pulsar quasar magnetar comet asteroid meteor meteorite exoplanet universe cosmos cosmology ' +
    'big bang eclipse eclipses seasons season tide tides aurora flare flares corona solar lunar galactic ' +
    'telescope telescopes spacecraft spaceship probe rocket mission missions satellite satellites astronaut ' +
    'astronauts voyager apollo artemis hubble webb jwst cassini parker horizons perseverance curiosity juno ' +
    'kepler trappist andromeda milky sirius betelgeuse polaris proxima vega rigel olympus mons discovered ' +
    'discover discovery walked landed launch launched status active interstellar heliophere heliopause ' +
    'scientist scientists astronomer astronomers hydrogen helium carbon oxygen nitrogen methane iron'
  ).split(/\s+/);

  var vocabList = null;
  var vocabSet = null;
  var vocabBuiltFor = 0;

  function ensureTypoVocab() {
    var kb = getKB();
    var kbLen = kb ? kb.entries.length : 0;
    if (vocabList && vocabBuiltFor === kbLen) return;
    vocabBuiltFor = kbLen;
    var set = {};
    function addWord(w) {
      var clean = norm(w);
      if (!clean || clean.length < 3 || /^\d+$/.test(clean) || clean.indexOf(' ') !== -1) return;
      set[clean] = true;
    }
    COMMON_TYPO_VOCAB.forEach(addWord);
    if (kb && Array.isArray(kb.entries)) {
      kb.entries.forEach(function (entry) {
        if (!entry || !entry.n) return;
        // Skip catalog-noise single words from obscure telescopes/constellations? Keep core names & aliases.
        String(entry.n).split(/[^a-zA-Z0-9]+/).forEach(addWord);
        if (Array.isArray(entry.a)) {
          entry.a.forEach(function (a) {
            String(a || '').split(/[^a-zA-Z0-9]+/).forEach(addWord);
          });
        }
      });
    }
    vocabSet = set;
    vocabList = Object.keys(set);
  }

  var EXPLICIT_TYPOS = {
    'ows': 'own',
    'axiz': 'axis',
    'axsis': 'axis',
    'spead': 'speed',
    'gravty': 'gravity',
    'voyger': 'voyager',
    'voygr': 'voyager',
    'vygr': 'voyager',
    'juptier': 'jupiter',
    'satrun': 'saturn',
    'neptuen': 'neptune',
    'mercry': 'mercury',
    'pluet': 'pluto',
    'univrse': 'universe',
    'univrs': 'universe',
    'galxy': 'galaxy',
    'telscope': 'telescope',
    'astroid': 'asteroid',
    'suprnova': 'supernova',
    'earht': 'earth',
    'mooon': 'moon',
    'marrs': 'mars',
    'venuss': 'venus',
    'huble': 'hubble',
    'parkr': 'parker',
    'apolo': 'apollo',
    'artems': 'artemis',
    'andromda': 'andromeda',
    'betelguse': 'betelgeuse',
    'spining': 'spinning',
    'disapear': 'disappear',
    'discovred': 'discovered'
  };

  var COMMON_ENGLISH_SAFE = {};
  ('this that with from your have will what when where which while about after before could would should ' +
   'there their these those other into over under only very just also more most much many some such than ' +
   'then them they here been were does dont cant wont isnt arent didnt bake cake make take food cook song ' +
   'book film movie game play team match football soccer cricket weather rain snow wind city paris london ' +
   'india joke funny story laugh help please tell show give know want need like love hate good best worse ' +
   'real true false right left open close start stop fast slow long high deep wide hard soft dark light ' +
   'work works working happen happens happened form forms formed shine shines shining blue green yellow ' +
   'white black brown purple orange pink grey gray live lives living life dead death die dies died burn ' +
   'burns burning spin spins spinning move moves moving fall falls falling walk walked landing land look ' +
   'looks looking see seen seen find found built made called named mean means word words time times ever ' +
   'never always often usually sometimes really actually exactly around between across inside outside ' +
   'toward towards away back down through against without within during since until because').split(/\s+/).forEach(function (w) {
    COMMON_ENGLISH_SAFE[w] = true;
  });

  function correctWord(word) {
    var w = String(word || '').toLowerCase();
    if (!w) return w;
    if (EXPLICIT_TYPOS[w]) return EXPLICIT_TYPOS[w];
    if (w.length < 5 || /^\d/.test(w) || STOPWORDS[w] || COMMON_ENGLISH_SAFE[w]) return w;
    if (vocabSet && vocabSet[w]) return w;
    if (!vocabList || !vocabList.length) return w;
    var maxDist = w.length >= 7 ? 2 : 1;
    var first = w.charAt(0);
    var best = '';
    var bestDist = maxDist + 1;
    var ties = 0;
    for (var i = 0; i < vocabList.length; i++) {
      var cand = vocabList[i];
      if (cand.charAt(0) !== first) continue;
      if (Math.abs(cand.length - w.length) > maxDist) continue;
      if (cand.length < 5) continue;
      var d = levenshtein(w, cand);
      if (d > maxDist) continue;
      if (d < bestDist) {
        bestDist = d;
        best = cand;
        ties = 1;
      } else if (d === bestDist) {
        ties++;
      }
    }
    return (best && ties === 1) ? best : w;
  }

  function correctQueryTypos(text) {
    ensureTypoVocab();
    var parts = String(text || '').split(/(\s+)/);
    var changed = false;
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i] || /^\s+$/.test(parts[i])) continue;
      var m = parts[i].match(/^([^a-zA-Z0-9]*)([a-zA-Z]+)([^a-zA-Z0-9]*)$/);
      if (!m) continue;
      var raw = m[2];
      var fixed = correctWord(raw);
      if (fixed !== raw.toLowerCase()) {
        parts[i] = m[1] + fixed + m[3];
        changed = true;
      }
    }
    return { text: parts.join(''), changed: changed };
  }

  function answer(question) {
    var text = String(question || '').trim();
    if (!text) return Promise.resolve({ answer: 'Ask me anything about space.', confidence: 0, usedModel: 'builtin', skipWeb: true });
    var quickCorrected = correctQueryTypos(text);
    var activeText = quickCorrected.changed ? quickCorrected.text : text;
    var qNorm = norm(activeText);
    var qTokens = tokens(activeText);
    var info = analyzeQuestion(activeText, null);
    var intent = detectIntent(activeText, info);

    if (intent === 'greeting' || intent === 'howAreYou' || intent === 'thanks' || intent === 'farewell' || intent === 'praise') {
      return Promise.resolve({ answer: smallTalkAnswer(intent, text), confidence: 1, suggestions: defaultSuggestions(), usedModel: 'builtin', skipWeb: true, intent: intent });
    }
    if (intent === 'identity') return Promise.resolve({ answer: identityAnswer(), confidence: 1, usedModel: 'builtin', skipWeb: true });
    if (intent === 'capabilities') return Promise.resolve({ answer: capabilitiesAnswer(), confidence: 1, suggestions: defaultSuggestions(), usedModel: 'builtin', skipWeb: true });
    if (intent === 'tonight') return Promise.resolve({ answer: tonightAnswer(), confidence: 0.7, usedModel: 'builtin', skipWeb: true });
    if (isFunFactRequest(activeText)) {
      return Promise.resolve({ answer: funFactAnswer(), confidence: 1, suggestions: ['Tell me another space fact', 'What is the fastest spacecraft?', 'What is the biggest star in the universe?'], usedModel: 'builtin', intent: 'funFact', skipWeb: true });
    }

    var conversion = tryUnitConversion(activeText);
    if (conversion) return Promise.resolve({ answer: conversion, confidence: 1, usedModel: 'builtin', skipWeb: true });
    var lightTime = tryLightTravelTime(activeText);
    if (lightTime) return Promise.resolve(lightTime);
    var pairDist = tryPairDistance(activeText);
    if (pairDist) return Promise.resolve(pairDist);

    if (intent === 'howManyPlanets') {
      return Promise.resolve({ answer: 'The Solar System has **eight planets**: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Pluto is a dwarf planet.', confidence: 1, links: [{ label: 'Open planets guide', href: SITE_BASE + 'pages/planets.html' }], usedModel: 'builtin', intent: 'howManyPlanets', skipWeb: true });
    }
    if (intent === 'howManyExoplanets') {
      return ensureKB().then(function () {
        return { answer: 'Astronomers have confirmed **more than 6,000 exoplanets**, and this site\'s catalog currently lists **6,476**. Most were found by the transit and radial-velocity methods. The count keeps rising.', confidence: 1, links: [{ label: 'Open exoplanet catalog', href: SITE_BASE + 'pages/exoplanets.html' }], usedModel: 'builtin', intent: 'howManyExoplanets' };
      });
    }
    if (intent === 'howManyMoons' && !/\b(mercury|venus|earth|mars|jupiter|saturn|uranus|neptune|pluto)\b/i.test(qNorm)) {
      return Promise.resolve({ answer: answerHowManyMoons(activeText), confidence: 1, usedModel: 'builtin', intent: 'howManyMoons' });
    }
    var listAnswer = answerList({ question: activeText });
    if (listAnswer && intent === 'list') {
      return Promise.resolve({ answer: listAnswer, confidence: 0.9, links: [{ label: 'Open the site guides', href: SITE_BASE + 'pages/solar-system.html' }], usedModel: 'builtin', intent: 'list', skipWeb: true });
    }

    return ensureKB().then(function () {
      var kbCorrected = correctQueryTypos(text);
      var finalText = kbCorrected.changed ? kbCorrected.text : activeText;
      var finalNorm = norm(finalText);
      var finalTokens = tokens(finalText);
      var finalInfo = analyzeQuestion(finalText);
      var finalIntent = detectIntent(finalText, finalInfo);
      return loadForQuestion(finalText, finalTokens).then(function () {
        if (index) rebuildIndex();
        var res = answerWithKnowledge(finalText, finalInfo, finalIntent, finalNorm, finalTokens);
        if (res && kbCorrected.changed && !res.correctedQuery) res.correctedQuery = finalText;
        return res;
      });
    });
  }

  function answerWithKnowledge(text, info, intent, qNorm, qTokens) {
    if (index) rebuildIndex();
    var factoidIntents = { distance: 1, size: 1, temperature: 1, discovery: 1, habitability: 1, travel: 1, observe: 1, status: 1, howManyMoons: 1, howManyExoplanets: 1, howManyPlanets: 1 };
    var allowExpOnFactoid = (intent === 'distance' && (/\bmars\b/.test(qNorm) || /\bsun\b/.test(qNorm)) && /\bearth\b/.test(qNorm)) ||
      (intent === 'size' && /\bmoon\b/.test(qNorm) && /\bearth\b/.test(qNorm)) ||
      (intent === 'size' && /\bmilky way\b/.test(qNorm) && /\b(?:mass|heavy|weigh|weight)\b/.test(qNorm)) ||
      (intent === 'habitability' && /\b(other planets?|outer space|universe|aliens?|extraterrestrials?|alone)\b/.test(qNorm));
    var factoid = !!factoidIntents[intent] && !allowExpOnFactoid;
    var directMatches = factoid ? [] : matchExplanations(text, info, null);
    if (directMatches.length) return explanationResult(directMatches[0].entry, info);
    var bodyFact = tryBodyFact(text, qNorm);
    if (bodyFact) return bodyFact;
    var hasContext = !!(contextExplanation || contextEntry);
    var contentCount = info.words.filter(function (w) { return !QUESTION_WORD_SET[w]; }).length;
    var namedInQ = otherEntryNamedInQuestion(info.stripped, '');
    if (hasContext && (info.simple || info.followUp) && !(factoid && contextEntry && !contextExplanation)) {
      if (contextExplanation) {
        var followUp = followUpAnswer(text, info);
        if (followUp) return followUp;
        var expanded = matchExplanations(text, info, contextTopic);
        if (expanded.length) return explanationResult(expanded[0].entry, info);
        if (factoid) {
          var topicEntry = findEntryByNamePhrase(contextExplanation.topicLabel || '') || contextEntry || null;
          if (topicEntry) {
            var factoidResult = buildResult(topicEntry, intent, text, [topicEntry]);
            if (factoidResult && factoidResult.answer && !factoidResult.partial) return factoidResult;
          }
        }
      } else {
        if (info.simple) {
          var simpleKb = followUpAnswer(text, info);
          if (simpleKb) return simpleKb;
        }
        var namedOther = otherEntryNamedInQuestion(info.stripped, contextEntry ? contextEntry.n : '');
        if (!namedOther) {
          var expandedKb = matchExplanations(text, info, contextTopic);
          if (expandedKb.length) return explanationResult(expandedKb[0].entry, info);
        }
        var kbFollow = followUpAnswer(text, info);
        if (kbFollow) return kbFollow;
      }
    }
    if (hasContext && contextExplanation && !info.simple && !info.followUp) {
      if (!namedInQ && contentCount <= 3) {
        var expandedShort = matchExplanations(text, info, contextTopic, true);
        if (expandedShort.length) return explanationResult(expandedShort[0].entry, info);
      }
      if (!namedInQ && contentCount <= 4) {
        var fups = contextExplanation.followUps || [];
        var fupHit = false;
        for (var fi = 0; fi < fups.length; fi++) {
          try { if (new RegExp(fups[fi].match, 'i').test(info.norm)) { fupHit = true; break; } } catch (e) { fupHit = false; }
        }
        if (fupHit) {
          var fupOnly = followUpAnswer(text, info);
          if (fupOnly) return fupOnly;
        }
      }
    }
    if (!hasContext && (info.simple || info.followUp) && (qTokens.length <= 2 || info.simple) && !namedInQ) {
      return clarifyFollowUp(text, info);
    }
    if (info.primary === 'difference' || intent === 'compare') {
      var compareResult = answerCompareFromAnalysis(text, info);
      if (compareResult) return compareResult;
    }

    var matches = findMatches(qNorm, qTokens, 5);
    var useContext = hasPronoun(text) || qTokens.length === 0;
    var contextual = contextEntry && useContext && (!matches.length || matches[0].score < 600)
      ? { entry: contextEntry, score: 2000 }
      : null;
    if (contextual) {
      matches = [contextual].concat(matches.filter(function (m) { return m.entry.n !== contextEntry.n; }));
    }
    var threshold = qTokens.length <= 1 ? 260 : 220;
    if ((!matches.length || matches[0].score < threshold) && qTokens.length <= 5) {
      return retryCatalogSearch(text, qNorm, qTokens).then(function (retryMatches) {
        if (retryMatches.length && (!matches.length || retryMatches[0].score > matches[0].score)) matches = retryMatches.concat(matches.slice(0, 2));
        return finish();
      });
    }
    return finish();

    function finish() {
      if (!matches.length || matches[0].score < threshold) {
        if (hasContext) {
          var late = null;
          if (contextExplanation) late = followUpAnswer(text, info);
          else if (info.simple || info.followUp) late = followUpAnswer(text, info);
          if (!late) late = contextFollowUpAnswer(text);
          if (late) return late;
        }
        if (isAstronomyRelated(text)) {
          var guesses = closestMatches(matches, 3);
          var astroMsg = 'I understand this is an astronomy/space question, but I do not have a confident built-in match for that exact wording yet.';
          if (guesses.length) astroMsg += ' Closest topics I know: ' + guesses.map(function(n){return '**'+n+'**';}).join(', ') + '.';
          astroMsg += ' Rephrase with the object/concept name, or ask for a specific aspect (cause, distance, size, timeline). In on-device AI mode this can also be answered by checking Wikipedia and NASA live.';
          return { answer: astroMsg, confidence: 0.4, suggestions: guesses.slice(0,3).length?guesses.slice(0,3):defaultSuggestions(), usedModel: 'builtin', intent: intent || 'fallback', partial: true, topic: (contextEntry && contextEntry.n) || '' };
        }
        return fallbackAnswer(text, matches);
      }
      var topEntry = matches[0].entry;
      if (intent === 'compare') {
        var second = null;
        if (contextEntry && hasPronoun(text) && contextEntry.n !== topEntry.n) {
          second = { entry: contextEntry, score: 1 };
        }
        for (var i = 1; !second && i < matches.length; i++) {
          if (matches[i].score >= 180 && matches[i].entry.n !== topEntry.n && entryNamedInQuestion(matches[i].entry, qNorm)) { second = matches[i]; break; }
        }
        if (!second) return buildResult(topEntry, 'overview', text, matches);
        contextEntry = topEntry;
        contextExplanation = null;
        contextTopic = topEntry.n;
        contextKind = topEntry.t;
        return {
          answer: answerCompare([topEntry, second.entry]),
          links: [linkFor(topEntry), linkFor(second.entry)].filter(Boolean),
          suggestions: [],
          confidence: 0.85,
          usedModel: 'builtin',
          intent: 'compare',
          topic: topEntry.n + ' / ' + second.entry.n,
          kind: topEntry.t,
          partial: false
        };
      }
      if (exploratoryIntent(info.primary) && isAspectQuestion(text)) {
        return answerKbExplanation(topEntry, text, info, intent === 'whatIf' ? 'whatIf' : intent);
      }
      return buildResult(topEntry, intent, text, matches);
    }
  }

  function reset() {
    contextEntry = null;
    contextExplanation = null;
    contextTopic = '';
    contextKind = '';
  }

  window.AstroAI = {
    answer: answer,
    reset: reset,
    analyzeQuestion: analyzeQuestion,
    matchExplanations: matchExplanations,
    isSmallTalk: function (question) { return !!detectSmallTalk(norm(String(question || ''))); },
    version: '2026.12',
    updated: '2026-12-13',
    stats: function () {
      var counts = {};
      var entries = getKB() ? getKB().entries : [];
      entries.forEach(function (entry) { counts[entry.t] = (counts[entry.t] || 0) + 1; });
      return { builtIn: entries.length, loaded: Object.keys(datasetEntries).map(function (key) { return key + ':' + datasetEntries[key].length; }), types: counts };
    }
  };
})();
