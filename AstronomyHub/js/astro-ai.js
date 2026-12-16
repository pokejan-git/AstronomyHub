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

  function ensureKB() {
    if (getKB()) return Promise.resolve();
    if (window.__astroKBPromise) return window.__astroKBPromise;
    window.__astroKBPromise = loadScript(SITE_BASE + 'js/astro-ai-kb.js').catch(function () { return null; });
    return window.__astroKBPromise;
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

  function detectIntent(question) {
    var q = norm(question);
    var small = detectSmallTalk(q);
    if (small) return small;
    for (var i = 0; i < INTENTS.length; i++) {
      if (INTENTS[i].re.test(q)) return INTENTS[i].id;
    }
    return 'overview';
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

  function answerSize(entry) {
    var stat = findStat(entry, /diameter|radius|mass|size|height|length/i);
    if (entry.t === 'unit') return introLine(entry) + '\n\n' + statLines(entry, [/Value/], 2).join('\n');
    var lines = ['**' + entry.n + '**' + typeIntro(entry) + '.'];
    if (stat) lines.push('**' + stat.key + ':** ' + stat.value + '.');
    var facts = cleanFacts(entry, 2);
    if (facts.length) lines.push(facts.join(' '));
    if (lines.length === 1) return answerOverview(entry);
    return lines.join('\n\n');
  }

  function answerTemperature(entry) {
    var stat = findStat(entry, /temperature|temp/i);
    var facts = cleanFacts(entry, 1);
    return '**' + entry.n + '**' + (stat ? ' — **' + stat.key + ':** ' + stat.value + '.' : '') +
      (facts.length ? '\n\n' + facts[0] : '\n\n' + entry.s);
  }

  function answerAge(entry) {
    var stat = findStat(entry, /age/i);
    var fact = findFact(entry, /billion years|million years|age/i);
    return '**' + entry.n + '**' + (stat ? ' — **' + stat.key + ':** ' + stat.value + '.' : '') +
      (fact ? '\n\n' + fact : '\n\n' + entry.s);
  }

  function answerDiscovery(entry) {
    var stats = statLines(entry, [/discover/i], 3);
    var fact = findFact(entry, /discover|found in|identified/i);
    return '**' + entry.n + '**' + (stats.length ? '\n\n' + stats.join('\n') : '') +
      (fact ? '\n\n' + fact : '\n\nI don\'t have a specific discovery date in the built-in catalog for this object.');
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
    if (isCurrent) lines.push('*Built-in knowledge is updated to December 2026; for live mission news, enable on-device AI (it can consult Wikipedia), or connect an online provider.*');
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
    return 'I\'m **Astro**, the astronomy guide for AstronomyHub, and I need no API key. Instant mode answers from a curated space-science knowledge base and the site\'s catalogs, and checks Wikipedia live so every answer includes what the web says, with a source link. You can also enable **on-device AI**: a small language model runs inside your browser, reads every topic, mission and telescope page on the site, and reads Wikipedia articles before writing its answer. Either way, no AI cloud service is used.';
  }

  function capabilitiesAnswer() {
    return 'Ask me about almost anything in space:\n\n' +
      '• Planets, moons, dwarf planets, asteroids and comets\n' +
      '• Stars, black holes, neutron stars, pulsars and quasars\n' +
      '• Galaxies, nebulae, exoplanets and cosmology\n' +
      '• Space missions, telescopes and astronauts\n' +
      '• Constellations, observing tips and astrophotography\n' +
      '• Physics concepts such as relativity, dark matter and gravitational waves\n' +
      '• Live Wikipedia lookups for every question (instant mode shows a sourced summary; on-device AI reads the articles and writes the answer)\n\n' +
      'Try: "Tell me about Europa", "How far is TRAPPIST-1e?", "Did Artemis II fly?", or "What is a pulsar?"';
  }

  function tonightAnswer() {
    return 'I can\'t calculate a live sky chart from your location — I\'m an offline knowledge base, not a planetarium. For tonight, use a free app such as Stellarium, SkySafari or your local astronomy club\'s guide. Bright targets to look for when visible include the Moon, Venus, Jupiter and Saturn; under dark skies, the Milky Way, the Orion Nebula and the Andromeda Galaxy are rewarding.';
  }

  function outOfScopeAnswer() {
    return 'That\'s outside my orbit — I\'m built for astronomy and space science. Ask me about planets, stars, galaxies, missions, black holes, cosmology or how to observe the sky.';
  }

  function fallbackAnswer(question, matches) {
    var q = norm(question);
    var guesses = closestMatches(matches, 3);
    var astro = /\b(space|planet|moon|star|galaxy|nebula|comet|asteroid|black hole|universe|cosmos|cosmology|orbit|rocket|nasa|esa|astronomy|astronaut|telescope|mission|supernova|exoplanet|pulsar|quasar|dark matter|dark energy|gravity|relativity|mars|jupiter|saturn|venus|mercury|earth|sun)\b/i.test(q);
    if (!astro) return { answer: outOfScopeAnswer(), confidence: 0.2, suggestions: defaultSuggestions(), usedModel: 'builtin', intent: 'fallback', partial: true };
    var text = 'I don\'t have a detailed entry for that yet — my built-in knowledge covers the site\'s catalog plus a curated astronomy encyclopedia.';
    if (guesses.length) {
      text += ' Did you mean ' + guesses.map(function (name) { return '**' + name + '**'; }).join(' or ') + '?';
    }
    text += ' Try asking about a planet, star, mission, nebula or concept, or rephrase with a name.';
    return { answer: text, confidence: 0.3, suggestions: guesses.slice(0, 3).length ? guesses.slice(0, 3) : defaultSuggestions(), usedModel: 'builtin', intent: 'fallback', partial: true };
  }

  function defaultSuggestions() {
    return ['Tell me about Mars', 'What is a black hole?', 'How far is TRAPPIST-1e?', 'Did Artemis II fly?'];
  }

  // ---------------------------------------------------------------- answer pipeline
  var contextEntry = null;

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

  function buildResult(entry, intent, question, matches) {
    var answer;
    if (intent === 'distance') answer = answerDistance(entry);
    else if (intent === 'size') answer = answerSize(entry);
    else if (intent === 'temperature') answer = answerTemperature(entry);
    else if (intent === 'age') answer = answerAge(entry);
    else if (intent === 'discovery') answer = answerDiscovery(entry);
    else if (intent === 'habitability') answer = answerHabitability(entry);
    else if (intent === 'howManyMoons') answer = answerMoonCount(entry);
    else if (intent === 'observe') answer = answerObserve(entry);
    else if (intent === 'status') answer = answerStatus(entry, question);
    else if (intent === 'travel') answer = answerTravel(entry);
    else if (intent === 'compare') {
      var others = matches.filter(function (m) { return m.entry.n !== entry.n && m.score >= 180; });
      answer = others.length ? answerCompare([entry, others[0].entry]) : null;
      if (!answer) answer = answerOverview(entry);
    } else answer = answerOverview(entry);

    var links = [];
    var link = linkFor(entry);
    if (link) links.push(link);
    var related = (entry.r || []).filter(function (name) { return name && name !== entry.n; }).slice(0, 3);
    contextEntry = entry;
    return {
      answer: answer,
      links: links,
      suggestions: related,
      note: '',
      confidence: 0.9,
      usedModel: 'builtin',
      intent: intent,
      topic: entry.n,
      kind: entry.t,
      partial: /I don't have a specific/i.test(answer || '')
    };
  }

  function answer(question) {
    var text = String(question || '').trim();
    var qNorm = norm(text);
    var qTokens = tokens(text);
    var intent = detectIntent(text);

    if (!text) return Promise.resolve({ answer: 'Ask me anything about space.', confidence: 0, usedModel: 'builtin', skipWeb: true });
    if (intent === 'greeting' || intent === 'howAreYou' || intent === 'thanks' || intent === 'farewell' || intent === 'praise') {
      return Promise.resolve({ answer: smallTalkAnswer(intent, text), confidence: 1, suggestions: defaultSuggestions(), usedModel: 'builtin', skipWeb: true, intent: intent });
    }
    if (intent === 'identity') return Promise.resolve({ answer: identityAnswer(), confidence: 1, usedModel: 'builtin', skipWeb: true });
    if (intent === 'capabilities') return Promise.resolve({ answer: capabilitiesAnswer(), confidence: 1, suggestions: defaultSuggestions(), usedModel: 'builtin', skipWeb: true });
    if (intent === 'tonight') return Promise.resolve({ answer: tonightAnswer(), confidence: 0.7, usedModel: 'builtin', skipWeb: true });

    var conversion = tryUnitConversion(text);
    if (conversion) return Promise.resolve({ answer: conversion, confidence: 1, usedModel: 'builtin', skipWeb: true });

    if (intent === 'howManyPlanets') {
      return Promise.resolve({ answer: 'The Solar System has **eight planets**: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Pluto is a dwarf planet.', confidence: 1, links: [{ label: 'Open planets guide', href: SITE_BASE + 'pages/planets.html' }], usedModel: 'builtin', intent: 'howManyPlanets', skipWeb: true });
    }
    if (intent === 'howManyExoplanets') {
      return ensureKB().then(function () {
        return { answer: 'Astronomers have confirmed **more than 6,000 exoplanets**, and this site\'s catalog currently lists **6,476**. Most were found by the transit and radial-velocity methods. The count keeps rising.', confidence: 1, links: [{ label: 'Open exoplanet catalog', href: SITE_BASE + 'pages/exoplanets.html' }], usedModel: 'builtin', intent: 'howManyExoplanets', skipWeb: true };
      });
    }
    if (intent === 'howManyMoons' && !/\b(mercury|venus|earth|mars|jupiter|saturn|uranus|neptune|pluto)\b/i.test(qNorm)) {
      return Promise.resolve({ answer: answerHowManyMoons(text), confidence: 1, usedModel: 'builtin', intent: 'howManyMoons', skipWeb: true });
    }
    var listAnswer = answerList({ question: text });
    if (listAnswer && intent === 'list') {
      return Promise.resolve({ answer: listAnswer, confidence: 0.9, links: [{ label: 'Open the site guides', href: SITE_BASE + 'pages/solar-system.html' }], usedModel: 'builtin', intent: 'list', skipWeb: true });
    }

    return ensureKB().then(function () {
      return loadForQuestion(text, qTokens);
    }).then(function () {
      if (index) rebuildIndex();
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
          return fallbackAnswer(text, matches);
        }
        var topEntry = matches[0].entry;
        if (intent === 'compare') {
          var second = null;
          if (contextEntry && hasPronoun(text) && contextEntry.n !== topEntry.n) {
            second = { entry: contextEntry, score: 1 };
          }
          for (var i = 1; !second && i < matches.length; i++) {
            if (matches[i].score >= 180 && matches[i].entry.n !== topEntry.n) { second = matches[i]; break; }
          }
          if (!second && contextEntry && contextEntry.n !== topEntry.n) second = { entry: contextEntry, score: 1 };
          if (!second) return buildResult(topEntry, 'overview', text, matches);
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
        return buildResult(topEntry, intent, text, matches);
      }
    });
  }

  function reset() {
    contextEntry = null;
  }

  window.AstroAI = {
    answer: answer,
    reset: reset,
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
