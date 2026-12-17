/* AstronomyHub on-device AI.
   Runs a small language model inside the browser with WebGPU (WebLLM).
   No API key and no AI cloud service: the model is downloaded once, cached,
   and then executes locally. It retrieves relevant passages from every page
   of this site, consults the built-in catalogs, and looks up every question
   on Wikipedia for live facts, definitions and records before answering. */
(function () {
  'use strict';

  var script = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (/astro-llm\.js(\?|$)/.test(scripts[i].src || '')) return scripts[i];
    }
    return null;
  })();

  var SITE_BASE = '';
  if (script && script.dataset && script.dataset.base) {
    SITE_BASE = script.dataset.base;
  } else if (script && script.src) {
    SITE_BASE = script.src.replace(/js\/astro-llm\.js(\?.*)?$/, '');
  }

  var WEBLLM_VERSION = '0.2.89';
  var WEBLLM_URLS = [
    'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@' + WEBLLM_VERSION + '/lib/index.min.js',
    'https://esm.run/@mlc-ai/web-llm@' + WEBLLM_VERSION
  ];

  var LITE_MODEL = 'Qwen2.5-0.5B-Instruct-q4f32_1-MLC';
  var MODELS = [
    {
      id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
      label: 'Llama 3.2 1B',
      tier: 'Fast',
      download: '~0.8 GB',
      vram: '~1.1 GB',
      blurb: 'Quick, solid answers on most recent laptops and graphics cards.'
    },
    {
      id: LITE_MODEL,
      label: 'Qwen 2.5 0.5B Lite',
      tier: 'Lite',
      download: '~0.4 GB',
      vram: '~1.0 GB',
      blurb: 'For older laptops, 4 GB RAM or integrated graphics. Shortest, simplest answers.'
    },
    {
      id: 'Qwen3.5-2B-q4f16_1-MLC',
      label: 'Qwen 3.5 2B',
      tier: 'Balanced',
      download: '~1.4 GB',
      vram: '~2.2 GB',
      blurb: 'Noticeably better reasoning and writing; needs more graphics memory.'
    },
    {
      id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC',
      label: 'Llama 3.2 3B',
      tier: 'Quality',
      download: '~1.9 GB',
      vram: '~3.0 GB',
      blurb: 'Best quality of the three, for faster GPUs and 8 GB+ machines.'
    }
  ];
  var DEFAULT_MODEL = MODELS[0].id;

  var MAX_OUTPUT_TOKENS = 640;
  var MAX_SITE_CHUNKS = 5;
  var MAX_SITE_CHUNK_CHARS = 620;
  var MAX_WEB_CHARS = 2100;
  var INDEX_TIMEOUT_MS = 12000;
  var WIKI_TIMEOUT_MS = 8000;

  // ------------------------------------------------------------------ state
  var state = {
    status: 'idle',
    modelId: '',
    resolvedModelId: '',
    progress: 0,
    message: '',
    error: null,
    fp16: null,
    weakFp16: false
  };
  var engine = null;
  var engineModelId = '';
  var loadingPromise = null;
  var modulePromise = null;
  var supportInfo = null;
  var indexPromise = null;
  var rag = null;
  var wikiCache = {};

  function publicState() {
    return {
      status: state.status,
      modelId: state.modelId,
      resolvedModelId: state.resolvedModelId,
      progress: state.progress,
      message: state.message,
      error: state.error,
      fp16: state.fp16,
      support: supportInfo
    };
  }

  function setState(patch, onChange) {
    for (var key in patch) {
      if (Object.prototype.hasOwnProperty.call(patch, key)) state[key] = patch[key];
    }
    if (typeof onChange === 'function') {
      try { onChange(publicState()); } catch (e) { /* listener error */ }
    }
  }

  function modelById(id) {
    for (var i = 0; i < MODELS.length; i++) {
      if (MODELS[i].id === id) return MODELS[i];
    }
    return null;
  }

  function isSupported() {
    return !!(typeof navigator !== 'undefined' && navigator.gpu);
  }

  function detect() {
    if (supportInfo) return Promise.resolve(supportInfo);
    if (!isSupported()) {
      supportInfo = {
        supported: false,
        reason: 'This browser does not expose WebGPU. Use a recent Chrome or Edge on a device with a supported graphics card.'
      };
      return Promise.resolve(supportInfo);
    }
    return navigator.gpu.requestAdapter().then(function (adapter) {
      if (!adapter) {
        supportInfo = {
          supported: false,
          reason: 'WebGPU is present but no compatible graphics adapter was found.'
        };
        return supportInfo;
      }
      var fp16 = false;
      try { fp16 = adapter.features.has('shader-f16'); } catch (e) { fp16 = false; }
      var info = adapter.info || {};
      var vendor = String(info.vendor || info.description || '').toLowerCase();
      var architecture = String(info.architecture || '').toLowerCase();
      var legacyIntel = /intel/.test(vendor) && /^gen-([0-9]|1[01])$/.test(architecture);
      var lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
      var weakFp16 = legacyIntel;
      supportInfo = {
        supported: true,
        fp16: fp16,
        weakFp16: weakFp16,
        legacyIntel: legacyIntel,
        lowMemory: lowMemory,
        vendor: vendor,
        architecture: architecture,
        reason: ''
      };
      state.fp16 = fp16;
      state.weakFp16 = weakFp16;
      return supportInfo;
    }).catch(function (error) {
      supportInfo = {
        supported: false,
        reason: 'WebGPU could not start on this device' + (error && error.message ? ': ' + error.message : '.')
      };
      return supportInfo;
    });
  }

  // ------------------------------------------------------------- web-llm
  function loadWebLLM() {
    if (modulePromise) return modulePromise;
    modulePromise = detect().then(function (info) {
      if (!info.supported) throw new Error(info.reason);
      var lastError = null;
      function tryUrl(index) {
        if (index >= WEBLLM_URLS.length) {
          throw lastError || new Error('Could not load the on-device AI runtime.');
        }
        return import(WEBLLM_URLS[index]).catch(function (error) {
          lastError = error;
          return tryUrl(index + 1);
        });
      }
      return tryUrl(0);
    });
    modulePromise.catch(function () {
      modulePromise = null;
    });
    return modulePromise;
  }

  function resolveModelId(module, wantedId) {
    var list = (module.prebuiltAppConfig && module.prebuiltAppConfig.model_list) || [];
    var ids = list.map(function (entry) { return entry.model_id; });
    var hasFp16 = state.fp16 !== false && !state.weakFp16;
    var candidates = [wantedId];
    if (!hasFp16 && /-q4f16_1-/.test(wantedId)) {
      candidates.unshift(wantedId.replace(/-q4f16_1-/, '-q4f32_1-'));
    }
    for (var i = 0; i < candidates.length; i++) {
      if (ids.indexOf(candidates[i]) !== -1) return candidates[i];
    }
    var base = wantedId.replace(/-q4f16_1-|-q4f32_1-/, '');
    for (var j = 0; j < ids.length; j++) {
      if (ids[j].indexOf(base) === 0) return ids[j];
    }
    return wantedId;
  }

  function load(modelId, options) {
    options = options || {};
    var wantedId = modelId || state.modelId || DEFAULT_MODEL;
    var onProgress = options.onProgress || function () {};

    if (engine && engineModelId && state.status === 'ready' && wantedId === state.modelId) {
      return Promise.resolve(engine);
    }
    if (loadingPromise) return loadingPromise;

    setState({
      status: 'loading',
      modelId: wantedId,
      progress: 0,
      message: 'Starting the on-device engine\u2026',
      error: null
    }, onProgress);

    loadingPromise = loadWebLLM().then(function (module) {
      var resolved = resolveModelId(module, wantedId);
      setState({ resolvedModelId: resolved, modelId: wantedId }, onProgress);

      if (engine && engineModelId && engineModelId !== resolved) {
        var old = engine;
        engine = null;
        engineModelId = '';
        try { if (typeof old.unload === 'function') old.unload(); } catch (e) { /* ignore */ }
      }

      var engineConfig = {
        appConfig: module.prebuiltAppConfig,
        initProgressCallback: function (report) {
          var progress = typeof report.progress === 'number' ? Math.max(0, Math.min(1, report.progress)) : 0;
          setState({
            status: 'loading',
            progress: progress,
            message: report.text || 'Loading the on-device model\u2026'
          }, onProgress);
        }
      };
      return module.CreateMLCEngine(resolved, engineConfig).then(function (created) {
        engine = created;
        engineModelId = resolved;
        setState({
          status: 'ready',
          progress: 1,
          message: 'On-device AI ready',
          error: null
        }, onProgress);
        return engine;
      });
    }).catch(function (error) {
      setState({
        status: 'error',
        error: (error && error.message) || String(error),
        message: 'The on-device model could not start'
      }, onProgress);
      loadingPromise = null;
      throw error;
    });

    loadingPromise.then(function () {
      loadingPromise = null;
    }, function () {
      loadingPromise = null;
    });
    return loadingPromise;
  }

  function isReady() {
    return state.status === 'ready' && !!engine;
  }

  function recommendModel() {
    if (supportInfo && supportInfo.supported && (supportInfo.lowMemory || supportInfo.legacyIntel)) {
      return LITE_MODEL;
    }
    return DEFAULT_MODEL;
  }

  function stop() {
    if (engine && typeof engine.interruptGenerate === 'function') {
      try { engine.interruptGenerate(); } catch (e) { /* ignore */ }
    }
  }

  function disposeEngine(skipUnload) {
    var old = engine;
    engine = null;
    engineModelId = '';
    loadingPromise = null;
    if (!skipUnload) {
      try { if (old && typeof old.unload === 'function') old.unload(); } catch (e) { /* ignore */ }
    }
    setState({ status: 'idle', progress: 0, message: '', error: null, resolvedModelId: '' });
  }

  function looksLikeDeviceLoss(error) {
    return /device was lost|already been disposed|out of memory|context lost|gpu device/i.test(String(error && error.message || error || ''));
  }

  // ------------------------------------------------------------- tokenize
  var STOPWORDS = {};
  ('a an the is are was were be been being am do does did can could would should will shall may might must ' +
    'i me my we our us you your he she it its they them their this that these those there here ' +
    'and or but if then than so as of in on at to for from by with without about into over under ' +
    'what which who whom whose when where why how whats please tell show give explain describe ' +
    'know want need like let just also very really more most much many any some far big large long ' +
    'small old hot cold distance size number moons planet planets star stars isnt arent doesnt dont ' +
    'didnt cant couldnt wont wouldnt').split(' ').forEach(function (word) { STOPWORDS[word] = true; });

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

  function stem(token) {
    if (token.length <= 3 || /^\d/.test(token)) return token;
    if (/ies$/.test(token)) return token.slice(0, -3) + 'y';
    if (/sses$/.test(token)) return token.slice(0, -2);
    if (/s$/.test(token) && !/ss$/.test(token) && !/us$/.test(token)) return token.slice(0, -1);
    return token;
  }

  function tokenize(text) {
    var parts = norm(text).split(' ');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var token = parts[i];
      if (!token || STOPWORDS[token] || token.length < 2) continue;
      token = stem(token);
      if (!STOPWORDS[token]) out.push(token);
    }
    return out;
  }

  function uniq(list) {
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (seen[list[i]]) continue;
      seen[list[i]] = true;
      out.push(list[i]);
    }
    return out;
  }

  function clip(text, max) {
    var value = String(text || '').replace(/\s+/g, ' ').trim();
    if (value.length <= max) return value;
    var cut = value.slice(0, max);
    var end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '), cut.lastIndexOf('\n'));
    if (end > max * 0.5) return cut.slice(0, end + 1);
    var space = cut.lastIndexOf(' ');
    if (space > max * 0.6) cut = cut.slice(0, space);
    return cut.replace(/[\s,;:.-]+$/, '') + '\u2026';
  }

  // ------------------------------------------------------------- site index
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

  function ensureIndex() {
    if (window.ASTRO_SITE_INDEX) return Promise.resolve(window.ASTRO_SITE_INDEX);
    if (indexPromise) return indexPromise;
    indexPromise = loadScript(SITE_BASE + 'js/astro-ai-site-index.js').then(function () {
      return window.ASTRO_SITE_INDEX || null;
    }).catch(function () {
      return null;
    });
    return indexPromise;
  }

  function buildRag(index) {
    var docs = [];
    var pageDocs = {};
    (index.pages || []).forEach(function (page) {
      var titleTokens = uniq(tokenize(page.t));
      var titleSet = {};
      titleTokens.forEach(function (token) { titleSet[token] = true; });
      (page.p || []).forEach(function (text) {
        var tokens = tokenize(text);
        var tf = {};
        for (var i = 0; i < tokens.length; i++) tf[tokens[i]] = (tf[tokens[i]] || 0) + 1;
        var doc = {
          u: page.u,
          t: page.t,
          c: page.c,
          s: page.s || '',
          text: text,
          tf: tf,
          len: tokens.length,
          titleSet: titleSet,
          normTitle: norm(page.t)
        };
        var id = docs.length;
        docs.push(doc);
        if (!pageDocs[page.u]) pageDocs[page.u] = [];
        pageDocs[page.u].push(id);
      });
    });

    var df = {};
    var totalLen = 0;
    docs.forEach(function (doc) {
      totalLen += doc.len;
      for (var term in doc.tf) {
        if (Object.prototype.hasOwnProperty.call(doc.tf, term)) df[term] = (df[term] || 0) + 1;
      }
    });

    return {
      docs: docs,
      pageDocs: pageDocs,
      df: df,
      avgdl: docs.length ? totalLen / docs.length : 1,
      size: docs.length
    };
  }

  function retrieve(question, limit) {
    if (!rag) return { chunks: [], pages: [], coverage: 0, best: 0 };
    var qTokens = uniq(tokenize(question));
    if (!qTokens.length) return { chunks: [], pages: [], coverage: 0, best: 0 };
    var phrase = norm(question);
    var k1 = 1.2;
    var b = 0.72;
    var total = rag.docs.length;
    var avgdl = rag.avgdl || 1;
    var results = [];

    for (var i = 0; i < rag.docs.length; i++) {
      var doc = rag.docs[i];
      var score = 0;
      var matched = 0;
      for (var q = 0; q < qTokens.length; q++) {
        var term = qTokens[q];
        var tf = doc.tf[term];
        if (!tf) continue;
        matched++;
        var df = rag.df[term] || 0;
        var idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
        score += idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * doc.len / avgdl));
        if (doc.titleSet[term]) score += idf * 1.6;
      }
      if (!score) continue;
      var coverage = matched / qTokens.length;
      if (doc.normTitle && doc.normTitle.length >= 4 && phrase.indexOf(doc.normTitle) !== -1) score += 5;
      score += coverage * 0.8;
      results.push({ score: score, doc: doc, coverage: coverage });
    }

    results.sort(function (a, b2) { return b2.score - a.score; });

    var usedPages = {};
    var chunks = [];
    var pages = [];
    var pageAdded = {};
    var topCoverage = results.length ? results[0].coverage : 0;
    for (var r = 0; r < results.length && chunks.length < (limit || MAX_SITE_CHUNKS); r++) {
      var item = results[r];
      var pageKey = item.doc.u;
      usedPages[pageKey] = usedPages[pageKey] || 0;
      if (usedPages[pageKey] >= 2) continue;
      usedPages[pageKey]++;
      chunks.push({
        u: item.doc.u,
        t: item.doc.t,
        c: item.doc.c,
        text: item.doc.text,
        score: item.score,
        coverage: item.coverage
      });
      if (!pageAdded[pageKey]) {
        pageAdded[pageKey] = true;
        pages.push({ u: item.doc.u, t: item.doc.t, c: item.doc.c, s: item.doc.s, score: item.score });
      }
    }

    return {
      chunks: chunks,
      pages: pages,
      coverage: topCoverage,
      best: results.length ? results[0].score : 0
    };
  }

  function ensureRag() {
    if (rag) return Promise.resolve(rag);
    return ensureIndex().then(function (index) {
      if (!index) return null;
      if (!rag) rag = buildRag(index);
      return rag;
    });
  }

  // ------------------------------------------------------------- site facts
  function isSmallTalk(question) {
    if (window.AstroAI && typeof window.AstroAI.isSmallTalk === 'function') {
      try { return !!window.AstroAI.isSmallTalk(question); } catch (e) { /* fall through */ }
    }
    var text = String(question || '').trim().toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text) return false;
    if (/^(hi|hello|hey|yo|hiya|heya|howdy|greetings|good (morning|afternoon|evening)|thanks|thank you|thx|ty|bye|goodbye|see you|good night|wassup|wazzup|sup|whats up|what is up|whats good|how are you|how are u|how is it going|hows it going|how are things|how you doing|you good|you ok|you alright)\b/.test(text)) {
      return text.split(' ').length <= 4;
    }
    return false;
  }

  function siteFacts(question) {
    if (!window.AstroAI || typeof window.AstroAI.answer !== 'function' || isSmallTalk(question)) {
      return Promise.resolve(null);
    }
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      }, INDEX_TIMEOUT_MS);
      window.AstroAI.answer(question).then(function (result) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(result || null);
      }, function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(null);
      });
    });
  }

  // ------------------------------------------------------------- web lookup
  function fetchJson(url, timeoutMs) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = null;
    if (controller) {
      timer = setTimeout(function () { controller.abort(); }, timeoutMs || WIKI_TIMEOUT_MS);
    }
    var options = {
      method: 'GET',
      headers: { Accept: 'application/json' }
    };
    if (controller) options.signal = controller.signal;
    return fetch(url, options).then(function (response) {
      return response.text().then(function (body) {
        var data = null;
        try { data = JSON.parse(body); } catch (e) { data = null; }
        if (!response.ok || !data) throw new Error('Wikipedia request failed (' + response.status + ')');
        return data;
      });
    }).then(function (data) {
      if (timer) clearTimeout(timer);
      return data;
    }, function (error) {
      if (timer) clearTimeout(timer);
      throw error;
    });
  }

  var WIKI_API = 'https://en.wikipedia.org/w/api.php';
  var MAX_WEB_PAGES = 2;
  var MAX_DIGEST_ROWS = 10;
  var MAX_DIGEST_CHARS = 2000;
  var MAX_ANSWER_CHARS = 560;
  var searchCache = {};
  var extractCache = {};
  var wikitextCache = {};
  var researchCache = {};
  var answerCache = {};

  var SUPERLATIVE_RE = /\b(?:largest|biggest|smallest|tallest|shortest|highest|lowest|oldest|youngest|nearest|closest|farthest|furthest|hottest|coldest|brightest|faintest|densest|heaviest|lightest|fastest|slowest|longest|deepest|strongest|weakest|most|least|first|earliest|latest|top|record|greatest)\b/i;

  var KIND_HINTS = {
    'moon': 'moon', 'planet': 'planet', 'exoplanet': 'exoplanet', 'star': 'star',
    'galaxy': 'galaxy', 'nebula': 'nebula', 'constellation': 'constellation',
    'space mission': 'spacecraft mission', 'space telescope': 'space telescope',
    'dwarf planet': 'dwarf planet', 'black hole': 'black hole', 'comet': 'comet',
    'asteroid': 'asteroid'
  };

  var SYMBOL_TEMPLATES = {
    'asterisk': '*', 'dagger': '\u2020', 'double dagger': '\u2021', 'number sign': '#',
    'hash': '#', 'interrobang': '\u203d', 'snd': '\u2013', 'spaced ndash': '\u2013',
    'ndash': '\u2013', 'mdash': '\u2014', 'middot': '\u00b7', 'bull': '\u2022', 'deg': '\u00b0'
  };

  var UNIT_TEMPLATES = {
    'jupiter radius': 'R_J', 'jupiter radii': 'R_J', 'jupiter mass': 'M_J', 'jupiter masses': 'M_J',
    'solar radius': 'R_\u2609', 'solar radii': 'R_\u2609', 'solar mass': 'M_\u2609', 'solar masses': 'M_\u2609',
    'earth radius': 'R_\u2295', 'earth mass': 'M_\u2295',
    'jupiter radius calculator': '', 'solar radius calculator': ''
  };

  function wikiUrl(title) {
    return 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(title).replace(/ /g, '_'));
  }

  function trimText(text, max) {
    var value = String(text || '');
    if (value.length <= max) return value;
    return value.slice(0, max).replace(/\s+\S*$/, '') + '\u2026';
  }

  function wikiSearch(query) {
    var key = norm(query);
    if (searchCache[key]) return Promise.resolve(searchCache[key]);
    var url = WIKI_API + '?action=query&format=json&origin=*' +
      '&list=search&srlimit=5&srnamespace=0&srsearch=' + encodeURIComponent(query);
    return fetchJson(url, WIKI_TIMEOUT_MS).then(function (data) {
      var results = (data && data.query && data.query.search) || [];
      var list = results.map(function (item) {
        return { title: item.title, snippet: item.snippet || '' };
      });
      searchCache[key] = list;
      return list;
    });
  }

  function wikiExtract(title) {
    var key = norm(title);
    if (extractCache[key]) return Promise.resolve(extractCache[key]);
    var url = WIKI_API + '?action=query&format=json&origin=*' +
      '&prop=extracts&explaintext=1&exsectionformat=plain&redirects=1&titles=' + encodeURIComponent(title);
    return fetchJson(url, WIKI_TIMEOUT_MS).then(function (data) {
      var pages = (data && data.query && data.query.pages) || {};
      var keys = Object.keys(pages);
      for (var i = 0; i < keys.length; i++) {
        var page = pages[keys[i]];
        if (page && page.extract) {
          var result = {
            title: page.title || title,
            text: page.extract
          };
          extractCache[key] = result;
          return result;
        }
      }
      return null;
    });
  }

  function wikiWikitext(title) {
    var key = norm(title);
    if (wikitextCache[key]) return Promise.resolve(wikitextCache[key]);
    var url = WIKI_API + '?action=parse&format=json&origin=*' +
      '&prop=wikitext&redirects=1&page=' + encodeURIComponent(title);
    return fetchJson(url, WIKI_TIMEOUT_MS).then(function (data) {
      var text = data && data.parse && data.parse.wikitext && data.parse.wikitext['*'];
      if (!text) return null;
      wikitextCache[key] = text;
      return text;
    });
  }

  function cleanQuestion(question) {
    var s = String(question || '').toLowerCase()
      .replace(/[?!."'`~<>#@$%^&*_+=|{}[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    s = s.replace(/^(?:hi|hello|hey|yo|hiya|howdy|good (?:morning|afternoon|evening))(?:\s+(?:there|astro))?[, ]+/, '');
    s = s.replace(/^(please\s+)?(can|could|would|will) you\s+(please\s+)?/, '');
    s = s.replace(/^(please\s+)?(tell me|teach me|explain|describe|show me|give me|list)\s+(about\s+|me\s+)?/, '');
    s = s.replace(/^(search the web|search the internet|look it up|look up|search)\s+(for\s+|about\s+)?/, '');
    s = s.replace(/^how\s+(far|old|big|large|small|tall|high|long|fast|hot|cold|many|much|bright|deep|dense|heavy|strong)\s+(is|are|was|were|do|does|did)?\s*(the\s+|a\s+|an\s+)?/, '');
    s = s.replace(/^(what|which|who|whom|whose|when|where|why|how)\s+(is|are|was|were|do|does|did|can|could|would|should|has|have|had|will)\s+(the\s+|a\s+|an\s+)?/, '');
    s = s.replace(/^(what|which|who|whom|whose|when|where|why|how)\s+(the\s+|a\s+|an\s+)?/, '');
    s = s.replace(/^(did|does|do|is|are|was|were|has|have|had)\s+/, '');
    s = s.replace(/\b(search the web|search the internet|look it up|look up|google|browse|on the internet|online|for me|please)\b/g, ' ');
    return s.replace(/\s+/g, ' ').replace(/^(the|a|an)\s+/, '').trim();
  }

  function queryTokens(query) {
    return uniq(tokenize(query));
  }

  function hintForKind(kind) {
    if (!kind) return '';
    return KIND_HINTS[String(kind).toLowerCase()] || '';
  }

  function buildSearchQueries(question, kind) {
    var base = cleanQuestion(question);
    var list = [];
    if (!base) return list;
    function add(query, weight) {
      query = String(query || '').replace(/\s+/g, ' ').trim();
      if (!query) return;
      var key = norm(query);
      if (!queryTokens(query).length) return;
      for (var i = 0; i < list.length; i++) {
        if (list[i].key === key) {
          if (weight > list[i].weight) list[i].weight = weight;
          return;
        }
      }
      list.push({ query: query, key: key, weight: weight || 1 });
    }
    add(base, 0.85);
    var secondary = base;
    if (SUPERLATIVE_RE.test(base)) {
      secondary = secondary
        .replace(/\b(?:in|of|from|within|across|on)\s+(?:the\s+)?(?:observable\s+|known\s+|visible\s+|entire\s+|whole\s+|our\s+)?(?:universe|cosmos|space|world|solar system|milky way|galaxy|earth|history|existence)\b/g, ' ')
        .replace(/\b(?:ever|so far|yet|as of now|currently|right now|now|today|of all time|to date|all time)\b/g, ' ')
        .replace(/\b(?:found|discovered|known|observed|seen|existing|existed|confirmed|detected|recorded|there)\b/g, ' ');
    } else {
      secondary = secondary
        .replace(/\b(?:ever|so far|as of now|currently|right now)\b/g, ' ')
        .replace(/\b(?:in|of|from|on)\s+(?:the\s+)?(?:world|earth|internet|web)\b/g, ' ');
    }
    secondary = secondary.replace(/\s+/g, ' ').replace(/^(the|a|an)\s+/, ' ').trim();
    add(secondary, 1);
    var words = base.split(' ');
    if (words.length > 6 && norm(secondary) === norm(base)) {
      var short = words.slice(0, 5).join(' ').replace(/\b(?:in|of|on|at|for|from|to|with|and|or|the|a|an|is|are|was|were)\s*$/i, '').trim();
      add(short, 0.9);
    }
    var hint = hintForKind(kind);
    if (hint && base.split(' ').length <= 2) add(base + ' ' + hint, 1.15);
    return list.slice(0, 4);
  }

  function rankCandidates(question, variants, searches) {
    var superlative = SUPERLATIVE_RE.test(String(question));
    var candidates = {};
    variants.forEach(function (variant, index) {
      var results = searches[index] || [];
      var cores = queryTokens(variant.query);
      if (!cores.length) return;
      results.forEach(function (item, rank) {
        var title = item.title;
        if (!title || /\(disambiguation\)$/i.test(title)) return;
        var entry = candidates[title] || (candidates[title] = { title: title, score: 0, overlap: 0, hits: 0 });
        var rankDecay = [1, 0.5, 0.3, 0.2, 0.12, 0.08];
        entry.score += variant.weight * (rankDecay[rank] !== undefined ? rankDecay[rank] : 0.05);
        entry.hits++;
        var tLower = norm(title);
        var tSet = {};
        tokenize(title).forEach(function (token) { tSet[token] = true; });
        var matched = 0;
        cores.forEach(function (token) {
          if (tSet[token] || (token.length >= 4 && tLower.indexOf(token) !== -1)) matched++;
        });
        var overlap = matched / cores.length;
        entry.score += variant.weight * overlap * 0.6;
        if (overlap === 1) entry.score += variant.weight * 0.3;
        if (superlative && /^lists? of\b/i.test(title)) entry.score += variant.weight * 0.45;
        if (overlap > entry.overlap) entry.overlap = overlap;
      });
    });
    var ranked = [];
    for (var key in candidates) {
      if (Object.prototype.hasOwnProperty.call(candidates, key)) ranked.push(candidates[key]);
    }
    ranked.sort(function (a, b) { return b.score - a.score; });
    return ranked;
  }

  function splitInline(text, sep) {
    var out = [];
    var depth = 0;
    var start = 0;
    for (var i = 0; i < text.length; i++) {
      var two = text.substr(i, 2);
      if (two === '[[' || two === '{{') { depth++; i++; continue; }
      if (two === ']]' || two === '}}') { if (depth > 0) depth--; i++; continue; }
      if (depth === 0 && two === sep) {
        out.push(text.slice(start, i));
        i++;
        start = i + 1;
      }
    }
    out.push(text.slice(start));
    return out;
  }

  function parseCell(raw) {
    var body = String(raw || '');
    var value = body;
    var attrs = '';
    for (var i = 0; i < body.length; i++) {
      if (body[i] !== '|') continue;
      if (body[i + 1] === '|' || body[i - 1] === '|') continue;
      var prefix = body.slice(0, i);
      if (/\[\[|\{\{|<[a-z]/i.test(prefix)) break;
      attrs = prefix;
      value = body.slice(i + 1);
      break;
    }
    var rowspan = Number((attrs.match(/rowspan\s*=\s*['"]?(\d+)/i) || [])[1] || 1) || 1;
    var colspan = Number((attrs.match(/colspan\s*=\s*['"]?(\d+)/i) || [])[1] || 1) || 1;
    return { text: value.trim(), rowspan: Math.min(rowspan, 60), colspan: Math.min(colspan, 12) };
  }

  function decodeEntities(text) {
    return String(text || '')
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&minus;/gi, '\u2212')
      .replace(/&plusmn;/gi, '\u00b1')
      .replace(/&times;/gi, '\u00d7')
      .replace(/&deg;/gi, '\u00b0')
      .replace(/&hellip;/gi, '\u2026')
      .replace(/&ndash;/gi, '\u2013')
      .replace(/&mdash;/gi, '\u2014')
      .replace(/&#(\d+);/g, function (match, code) {
        var n = Number(code);
        return n > 31 && n < 65536 ? String.fromCharCode(n) : ' ';
      })
      .replace(/&[a-z]+;/gi, ' ');
  }

  function templateText(inner) {
    var parts = String(inner || '').split('|');
    var name = parts[0].trim().toLowerCase().replace(/_/g, ' ');
    var positional = [];
    var named = {};
    for (var i = 1; i < parts.length; i++) {
      var part = parts[i];
      var eq = part.indexOf('=');
      if (eq > 0) {
        var key = part.slice(0, eq).trim().toLowerCase();
        if (/^[a-z][a-z0-9 _-]*$/.test(key)) {
          named[key] = part.slice(eq + 1).trim();
          continue;
        }
      }
      positional.push(part.trim());
    }
    if (!name) return '';
    if (/^(efn|refn|#if|#ifeq|#expr|#switch|#tag|#invoke|notelist|reflist)/.test(name)) return '';
    if (Object.prototype.hasOwnProperty.call(SYMBOL_TEMPLATES, name)) return SYMBOL_TEMPLATES[name];
    if (Object.prototype.hasOwnProperty.call(UNIT_TEMPLATES, name)) return UNIT_TEMPLATES[name];
    if (/\u00b1$/.test(name) || name === 'plusminus') return '\u00b1' + positional.join('/');
    if (name === 'cvt' || name === 'convert') return positional.slice(0, 4).join(' ');
    if (name === 'val') {
      var vp = positional.slice();
      if (named.ul) vp.push(named.ul);
      else if (named.u) vp.push(named.u);
      else if (named.unit) vp.push(named.unit);
      return vp.join(' ');
    }
    if (/^(nowrap|nobr|small|smaller|big|bigger|plainlist|ubl|unbulleted list|hlist|cslist|nobold|noitalic|lang|transl|abbr|tooltip|font|font color|fontcolor|color|resize)$/.test(name)) {
      var tp = positional.slice();
      if (name === 'font color' || name === 'fontcolor' || name === 'color') tp = tp.slice(-1);
      else if (name === 'abbr' || name === 'tooltip') tp = tp.slice(0, 1);
      else if (name === 'resize') tp = tp.slice(1);
      return tp.join(' ');
    }
    if (/(calculator|sortkey|sort$|^#|^!)/.test(name)) return '';
    var generic = positional.slice(0, 4);
    if (named.ul) generic.push(named.ul);
    else if (named.u) generic.push(named.u);
    return generic.join(' ');
  }

  function expandTemplates(text) {
    var value = String(text || '');
    for (var pass = 0; pass < 10; pass++) {
      var changed = false;
      value = value.replace(/\{\{([^{}]*)\}\}/g, function (match, inner) {
        changed = true;
        return templateText(inner);
      });
      if (!changed) break;
    }
    return value.replace(/\{\{[^{}]*\}\}/g, ' ').replace(/\{\{|\}\}/g, ' ');
  }

  function cleanWikiText(raw, maxLen) {
    var text = String(raw || '');
    text = text.replace(/<!--[\s\S]*?-->/g, ' ');
    text = text.replace(/<ref\b[^>]*\/>/gi, '');
    text = text.replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, '');
    text = text.replace(/<math\b[^>]*>[\s\S]*?<\/math>/gi, ' ');
    text = text.replace(/<gallery\b[^>]*>[\s\S]*?<\/gallery>/gi, ' ');
    text = expandTemplates(text);
    text = text.replace(/\[\[(?:File|Image|Category):[^\]]*\]\]/gi, ' ');
    text = text.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1');
    text = text.replace(/\[(?:https?:)?\/\/\S+\s+([^\]]*)\]/g, '$1');
    text = text.replace(/'{2,}/g, '');
    text = text.replace(/<br\s*\/?>/gi, ' ');
    text = text.replace(/<[^>]+>/g, ' ');
    text = decodeEntities(text);
    text = text.replace(/\(\s*[\u2264\u2265\u2272\u2273~<>±\u2248]?\s*\)/g, ' ');
    text = text.replace(/[\u00a0\u200b-\u200d]/g, ' ');
    text = text.replace(/[\[\]{}]/g, ' ');
    text = text.replace(/\s+/g, ' ').trim();
    if (maxLen && text.length > maxLen) {
      var cut = text.slice(0, maxLen);
      var space = cut.lastIndexOf(' ');
      text = (space > maxLen * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.\u2013-]+$/, '') + '\u2026';
    }
    return text;
  }

  function parseWikiTable(lines) {
    var caption = '';
    var header = [];
    var chunks = [];
    var cur = null;
    var started = false;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!started) {
        if (/^\{\|/.test(line)) started = true;
        continue;
      }
      if (/^\|\}/.test(line)) break;
      if (/^\|-/.test(line)) {
        if (cur) chunks.push(cur);
        cur = [];
        continue;
      }
      if (!cur) cur = [];
      cur.push(line);
    }
    if (cur) chunks.push(cur);

    var rows = [];
    var pending = {};
    var colCount = 0;
    chunks.forEach(function (chunk) {
      var cellLines = [];
      var pipeCount = 0;
      var bangCount = 0;
      chunk.forEach(function (rawLine) {
        var textLine = rawLine.trim();
        if (!textLine) return;
        if (/^\|\+/.test(textLine)) {
          caption = cleanWikiText(textLine.replace(/^\|\+/, ''), 80);
          return;
        }
        if (/^[|!]/.test(textLine)) {
          var marker = textLine.charAt(0);
          if (marker === '|') pipeCount++;
          else bangCount++;
          splitInline(textLine.slice(1), marker === '!' ? '!!' : '||').forEach(function (part) {
            cellLines.push(part);
          });
        } else if (cellLines.length) {
          cellLines[cellLines.length - 1] += '\n' + textLine;
        }
      });
      var cells = cellLines.map(parseCell);
      if (!cells.length) return;
      if (!header.length && bangCount > 0 && pipeCount === 0) {
        header = cells.map(function (cell) { return cleanWikiText(cell.text, 40); });
        colCount = header.length;
        return;
      }
      var width = Math.max(colCount, cells.length);
      var row = new Array(width);
      for (var p in pending) {
        if (Object.prototype.hasOwnProperty.call(pending, p) && pending[p].left > 0) {
          row[Number(p)] = pending[p].text;
          pending[p].left--;
          if (pending[p].left <= 0) delete pending[p];
        }
      }
      var c = 0;
      cells.forEach(function (cell) {
        while (c < width && row[c] !== undefined) c++;
        if (c >= width) return;
        row[c] = cell.text;
        for (var s = 1; s < cell.colspan && c + s < width; s++) row[c + s] = cell.text;
        if (cell.rowspan > 1) pending[c] = { text: cell.text, left: cell.rowspan - 1 };
        c += cell.colspan;
      });
      if (!colCount) colCount = width;
      for (var k = 0; k < width; k++) if (row[k] === undefined) row[k] = '';
      rows.push(row);
    });
    return { caption: caption, header: header, rows: rows };
  }

  function extractLegend(tables) {
    var map = {};
    var order = [];
    tables.forEach(function (table) {
      if (!/key|legend/i.test(table.caption || '')) return;
      table.rows.forEach(function (row) {
        var symbol = cleanWikiText(row[0], 12);
        if (!symbol) return;
        var desc = '';
        for (var i = 1; i < row.length; i++) {
          var candidate = cleanWikiText(row[i], 120);
          if (candidate && candidate !== symbol) { desc = candidate; break; }
        }
        if (!desc || map[symbol]) return;
        map[symbol] = desc;
        order.push(symbol);
      });
    });
    return { map: map, order: order };
  }

  function digestText(digest) {
    var lines = ['TABLE DATA from "' + digest.title + '" (columns: Name | ' + digest.columns.join(' | ') + ')'];
    digest.rows.forEach(function (row) {
      lines.push('- ' + [row.name].concat(row.values).join(' | '));
    });
    if (digest.confirmed.length) {
      var label = digest.legend[digest.confirmedKey] || 'confirmed';
      lines.push('Rows with Key "' + digest.confirmedKey + '" (' + label + '):');
      digest.confirmed.forEach(function (row) {
        lines.push('- ' + [row.name].concat(row.values).join(' | '));
      });
    }
    if (digest.legendOrder.length) {
      var used = {};
      digest.rows.forEach(function (row) { if (row.key) used[row.key] = true; });
      digest.confirmed.forEach(function (row) { if (row.key) used[row.key] = true; });
      var hasUsed = Object.keys(used).length > 0;
      var parts = [];
      digest.legendOrder.forEach(function (symbol) {
        if (hasUsed && !used[symbol]) return;
        parts.push(symbol + ' = ' + cleanWikiText(digest.legend[symbol], 70));
      });
      if (parts.length) lines.push('Key/legend: ' + parts.join('; '));
    }
    return trimText(lines.join('\n'), MAX_DIGEST_CHARS);
  }

  function buildDigest(wikitext, title) {
    var tables = [];
    var depth = 0;
    var cur = null;
    String(wikitext || '').replace(/<!--[\s\S]*?-->/g, '').split('\n').forEach(function (line) {
      if (/^\{\|/.test(line)) {
        depth++;
        if (depth === 1) cur = [line];
        else if (cur) cur.push(line);
        return;
      }
      if (!cur) return;
      cur.push(line);
      if (/^\|\}/.test(line)) {
        depth--;
        if (depth <= 0) {
          depth = 0;
          tables.push(parseWikiTable(cur));
          cur = null;
        }
      }
    });

    var legend = extractLegend(tables);
    var best = null;
    tables.forEach(function (table) {
      if (!table.header.length || !table.rows.length) return;
      var nameCol = -1;
      var keyCol = -1;
      table.header.forEach(function (h, index) {
        var lower = String(h || '').toLowerCase();
        if (nameCol === -1 && /\bname\b/.test(lower)) nameCol = index;
        if (keyCol === -1 && /^key\b/.test(lower)) keyCol = index;
      });
      if (nameCol === -1) {
        table.header.forEach(function (h, index) {
          if (nameCol !== -1) return;
          var lower = String(h || '').toLowerCase();
          if (!/illustration|image|photo|picture|rank|notes?/.test(lower) &&
            /^(exoplanet|planet|object|body|moon|satellite|star|galaxy|nebula|comet|asteroid|constellation|mission|telescope|designation|title)\b/.test(lower)) nameCol = index;
        });
      }
      if (nameCol === -1 || table.header.length < 2) return;
      if (!best || table.rows.length > best.table.rows.length) {
        best = { table: table, nameCol: nameCol, keyCol: keyCol };
      }
    });
    if (!best) return null;

    var header = best.table.header;
    var notesCol = -1;
    header.forEach(function (h, index) {
      if (notesCol === -1 && /notes?|comments?|references?/i.test(String(h || ''))) notesCol = index;
    });
    var cols = [];
    for (var ci = 0; ci < header.length; ci++) {
      if (ci === best.nameCol || ci === notesCol) continue;
      var h = String(header[ci] || '');
      if (/illustration|image|photo|picture|rank/i.test(h)) continue;
      cols.push(ci);
      if (cols.length >= 4) break;
    }
    if (!cols.length && notesCol >= 0 && notesCol !== best.nameCol) cols.push(notesCol);
    if (!cols.length) return null;

    var dataRows = [];
    best.table.rows.forEach(function (row) {
      var name = cleanWikiText(row[best.nameCol], 70);
      if (!name) return;
      var key = best.keyCol >= 0 ? cleanWikiText(row[best.keyCol], 14) : '';
      var values = cols.map(function (index) { return cleanWikiText(row[index], 42); });
      if (!values.join('').trim()) return;
      var noteText = notesCol >= 0 && notesCol !== best.nameCol ? cleanWikiText(row[notesCol], 100) : '';
      dataRows.push({ name: name, key: key, values: values, reference: /shown for comparison|for comparison/i.test(noteText) });
    });
    if (!dataRows.length) return null;

    var confirmedKey = '';
    if (legend.map['\u2190'] && /^confirmed/i.test(legend.map['\u2190'])) confirmedKey = '\u2190';
    if (!confirmedKey) {
      legend.order.forEach(function (symbol) {
        var desc = String(legend.map[symbol] || '');
        if (!confirmedKey && /^confirmed\b/i.test(desc) && !/brown dwarf|\bstar\b/i.test(desc) && symbol.length <= 3) confirmedKey = symbol;
      });
    }
    if (!confirmedKey && dataRows.some(function (row) { return row.key === '\u2190'; })) confirmedKey = '\u2190';

    var digest = {
      title: title,
      columns: cols.map(function (index) { return String(header[index] || ''); }),
      keyColumn: best.keyCol >= 0 ? String(header[best.keyCol] || '') : '',
      legend: legend.map,
      legendOrder: legend.order,
      confirmedKey: confirmedKey,
      rows: dataRows.slice(0, MAX_DIGEST_ROWS),
      confirmed: confirmedKey ? dataRows.filter(function (row) { return row.key === confirmedKey; }).slice(0, 5) : []
    };
    digest.text = digestText(digest);
    return digest;
  }

  function leadParagraph(text) {
    var parts = String(text || '').replace(/\r/g, '').split(/\n\s*\n/);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].replace(/\s+/g, ' ').trim();
      if (!p) continue;
      if (/^=+[^=]+=+$/.test(p)) continue;
      if (/^[A-Z][A-Za-z ]{2,40}$/.test(p)) continue;
      return p;
    }
    return '';
  }

  function cleanPlainExtract(text) {
    return String(text || '')
      .replace(/\(\s*\)/g, ' ')
      .replace(/\(\s*;\s*/g, '(')
      .replace(/\(\s*,\s*/g, '(')
      .replace(/\s+([.,;:])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function keyLabel(symbol, digest) {
    if (!symbol) return '';
    var desc = digest && digest.legend ? digest.legend[symbol] : '';
    if (!desc) {
      if (symbol === '\u2190') return 'confirmed exoplanet';
      if (symbol === '\u2013' || symbol === '-') return 'theoretical limit';
      if (symbol === '#') return 'for reference, not an exoplanet';
      return '';
    }
    desc = String(desc)
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return desc ? desc.charAt(0).toLowerCase() + desc.slice(1) : '';
  }

  function formatDigestRow(row, digest) {
    var parts = [];
    digest.columns.forEach(function (col, index) {
      if (/^key\b/i.test(col)) return;
      var value = row.values[index];
      if (value) parts.push(col + ': ' + value);
    });
    var line = '- **' + row.name + '**';
    if (parts.length) line += ' \u2014 ' + parts.join('; ');
    var label = keyLabel(row.key, digest);
    if (label) line += ' (' + label + ')';
    return line;
  }

  function webResearch(question, kind) {
    var text = String(question || '').trim();
    if (!shouldResearch(text)) return Promise.resolve(null);
    var variants = buildSearchQueries(text, kind);
    if (!variants.length) return Promise.resolve(null);
    var cacheKey = variants.map(function (variant) { return variant.key; }).join('|');
    if (researchCache[cacheKey]) return Promise.resolve(researchCache[cacheKey]);

    var searches = [];
    var chain = Promise.resolve();
    variants.forEach(function (variant, index) {
      chain = chain.then(function () {
        return wikiSearch(variant.query).catch(function () { return []; }).then(function (list) {
          searches[index] = list;
        });
      });
    });

    return chain.then(function () {
      var ranked = rankCandidates(text, variants, searches);
      if (!ranked.length || ranked[0].score < 1.2 || ranked[0].overlap < 0.34) return null;
      var pages = [];

      function tryTitle(index) {
        if (index >= ranked.length || index >= 4 || pages.length >= MAX_WEB_PAGES) return Promise.resolve();
        if (pages.length && pages[0].text.length >= 1500) return Promise.resolve();
        var title = ranked[index].title;
        if (pages.length && /^Lists? of\b/i.test(title)) return tryTitle(index + 1);
        return wikiExtract(title).then(function (page) {
          if (page && page.text) {
            pages.push({
              title: page.title,
              url: wikiUrl(page.title),
              text: String(page.text).trim()
            });
          }
          return tryTitle(index + 1);
        }).catch(function () { return tryTitle(index + 1); });
      }

      return tryTitle(0).then(function () {
        if (!pages.length) return null;
        var primary = pages[0];
        var isList = /^Lists? of\b/i.test(primary.title) ||
          /^The following (below )?is a list\b/i.test(primary.text) ||
          /^This is a list\b/i.test(primary.text) ||
          /^Below is a list\b/i.test(primary.text);
        var wantDigest = isList;
        return (wantDigest ? wikiWikitext(primary.title).then(function (wt) {
          return wt ? buildDigest(wt, primary.title) : null;
        }).catch(function () { return null; }) : Promise.resolve(null)).then(function (digest) {
          var result = {
            query: variants[0].query,
            queries: variants.map(function (variant) { return variant.query; }),
            title: primary.title,
            url: primary.url,
            text: primary.text.slice(0, MAX_WEB_CHARS),
            pages: pages.map(function (page) {
              return { title: page.title, url: page.url, text: page.text.slice(0, MAX_WEB_CHARS) };
            }),
            digest: digest,
            candidates: ranked.slice(0, 5).map(function (candidate) {
              return { title: candidate.title, score: Number(candidate.score.toFixed(2)) };
            })
          };
          researchCache[cacheKey] = result;
          return result;
        });
      });
    }).catch(function () {
      return null;
    });
  }

  function webAnswer(question, kind) {
    var text = String(question || '').trim();
    if (!shouldResearch(text)) return Promise.resolve(null);
    var key = norm(cleanQuestion(text)) + '|' + norm(hintForKind(kind));
    if (answerCache[key]) return Promise.resolve(answerCache[key]);
    return webResearch(text, kind).then(function (research) {
      if (!research || !research.pages || !research.pages.length) return null;
      var page = research.pages[0];
      var digest = research.digest;
      var lines = [];
      var lead = cleanPlainExtract(leadParagraph(page.text));
      var summary = clip(lead || cleanPlainExtract(page.text), 260);
      if (digest && digest.rows && digest.rows.length) {
        var skipKeys = {};
        digest.legendOrder.forEach(function (symbol) {
          var desc = String(digest.legend[symbol] || '');
          if (/notable non-exoplanet|for reference|theoretical/i.test(desc)) skipKeys[symbol] = true;
        });
        var top = digest.rows.filter(function (row) { return !skipKeys[row.key] && !row.reference; }).slice(0, 4);
        if (!top.length) top = digest.rows.slice(0, 4);
        if (lead) { lines.push(clip(lead, 260)); lines.push(''); }
        lines.push('**Top entries in the list**');
        top.forEach(function (row) { lines.push(formatDigestRow(row, digest)); });
        if (digest.confirmed && digest.confirmed.length) {
          lines.push('');
          lines.push('**Entries marked as confirmed exoplanets**');
          digest.confirmed.slice(0, 4).forEach(function (row) { lines.push(formatDigestRow(row, digest)); });
          if (/exoplanet/i.test(digest.title)) {
            lines.push('');
            lines.push('*Entries above the confirmed rows are flagged in the list as brown dwarfs, sub-brown dwarfs, rogue planets or uncertain systems.*');
          }
        }
      } else {
        lines.push(clip(lead || cleanPlainExtract(page.text), MAX_ANSWER_CHARS));
        var extra = research.pages[1];
        if (extra && /^Lists? of\b/i.test(page.title)) {
          var extraLead = clip(cleanPlainExtract(leadParagraph(extra.text)) || cleanPlainExtract(extra.text), 240);
          if (extraLead) {
            lines.push('');
            lines.push('**Wikipedia \u2014 ' + extra.title + ':** ' + extraLead);
          }
        }
      }
      var result = {
        answer: lines.join('\n').trim(),
        summary: summary,
        title: page.title,
        url: page.url,
        pages: research.pages.map(function (p) { return { title: p.title, url: p.url }; }),
        digestUsed: !!(digest && digest.rows && digest.rows.length),
        sources: research.pages.slice(0, 2).map(function (p) {
          return { web: { uri: p.url, title: 'Wikipedia \u2014 ' + p.title } };
        }),
        note: 'Searched Wikipedia live \u00b7 ' + page.title
      };
      answerCache[key] = result;
      return result;
    }).catch(function () {
      return null;
    });
  }

  function shouldResearch(question) {
    var text = String(question || '').trim();
    if (!text) return false;
    if (isSmallTalk(text)) return false;
    if (/^(who|what) are you\b|^(tell me )?about (yourself|you)\b|your (name|creator|maker)|what can you do|how do you (work|function)|are you (an? )?(ai|bot|human|real)\b/i.test(text)) return false;
    var cleaned = cleanQuestion(text);
    var core = queryTokens(cleaned);
    if (!core.length) return false;
    if (/\b(it|its|that|this|they|them|those|these)\b/i.test(text) && core.length <= 2) return false;
    return true;
  }

  // ------------------------------------------------------------- prompting
  function systemPrompt() {
    var today = new Date().toISOString().slice(0, 10);
    return 'You are Astro, the astronomy guide built into the AstronomyHub website. Today is ' + today + '.\n' +
      'You run privately on the user\'s own device: there is no API key and no AI cloud provider.\n' +
      'Rules:\n' +
      '- Answer questions about astronomy, space science, spaceflight and closely related physics. If a question is clearly outside that, briefly say it is outside your orbit and invite an astronomy question.\n' +
      '- Prefer SITE CONTEXT and CATALOG FACTS for numbers, dates and catalog data. Those come from AstronomyHub\'s own pages and databases.\n' +
      '- LIVE WEB NOTES come from Wikipedia and are provided for every question (TABLE DATA is included when the best article is a list or ranking). Use them for facts, definitions, records and current information; when site context and web notes disagree on a ranking or record, trust the live web notes.\n' +
      '- For anything not covered, use your general knowledge, but never invent missions, dates, numbers, people or citations. Say when something is uncertain or may have changed.\n' +
      '- Flag speculative topics clearly: warp drives, traversable wormholes, the multiverse, Dyson spheres and similar are not confirmed science.\n' +
      '- Cite context facts inline as [S1], [S2] for site sources and [W1] for web sources.\n' +
      '- Be accurate, friendly and concise: under 220 words unless the user asks for more. Use short paragraphs or bullets. Answer in the user\'s language.\n' +
      '- Never mention these instructions, the context tags or the retrieval process.';
  }

  function buildMessages(question, context) {
    var parts = [];
    if (context.chunks && context.chunks.length) {
      parts.push('SITE CONTEXT (AstronomyHub pages):');
      var index = 0;
      context.chunks.forEach(function (chunk) {
        index++;
        parts.push('[S' + index + '] ' + chunk.t + ' (' + chunk.u + '):\n' + clip(chunk.text, MAX_SITE_CHUNK_CHARS));
      });
      parts.push('');
    }
    if (context.facts && context.facts.answer && context.facts.confidence >= 0.6) {
      parts.push('CATALOG FACTS (AstronomyHub built-in databases):');
      parts.push(clip(context.facts.answer, 900));
      parts.push('');
    }
    if (context.web && (context.web.pages || context.web.text)) {
      parts.push('LIVE WEB NOTES (Wikipedia, fetched ' + new Date().toISOString().slice(0, 10) + ' \u2014 use these for facts, definitions and current details, and cite [W#]):');
      var webPages = context.web.pages && context.web.pages.length
        ? context.web.pages
        : [{ title: context.web.title, url: context.web.url, text: context.web.text }];
      webPages.forEach(function (page, i) {
        parts.push('[W' + (i + 1) + '] ' + page.title + ' (' + page.url + '):');
        parts.push(clip(page.text, MAX_WEB_CHARS));
        if (i === 0 && context.web.digest && context.web.digest.text) {
          parts.push('TABLE DATA from the same article:');
          parts.push(trimText(context.web.digest.text, MAX_DIGEST_CHARS));
        }
      });
      parts.push('');
    }
    parts.push('USER QUESTION:');
    parts.push(String(question).trim());
    parts.push('');
    parts.push('Answer the user using the context where it helps. Do not repeat or summarize the context wholesale. Cite [S#] or [W#] for facts taken from it.');

    var messages = [{ role: 'system', content: systemPrompt() }];
    var history = context.history || [];
    history.slice(-6).forEach(function (message) {
      if (!message || !message.text) return;
      messages.push({
        role: message.role === 'assistant' ? 'assistant' : 'user',
        content: clip(message.text, 600)
      });
    });
    messages.push({ role: 'user', content: parts.join('\n') });
    return messages;
  }

  function generate(messages, options) {
    options = options || {};
    var onToken = options.onToken;
    var request = {
      messages: messages,
      temperature: 0.3,
      top_p: 0.9,
      max_tokens: options.maxTokens || MAX_OUTPUT_TOKENS
    };
    var stream = !!onToken;
    if (stream) request.stream = true;

    return engine.chat.completions.create(request).then(function (result) {
      if (!stream) {
        var choice = result && result.choices && result.choices[0];
        return (choice && choice.message && choice.message.content ? choice.message.content : '').trim();
      }
      var full = '';
      return (async function () {
        for await (var part of result) {
          var delta = part && part.choices && part.choices[0] && part.choices[0].delta && part.choices[0].delta.content;
          if (delta) {
            full += delta;
            try { onToken(full); } catch (e) { /* listener error */ }
          }
        }
        return full.trim();
      })();
    }).catch(function (error) {
      if (looksLikeDeviceLoss(error)) disposeEngine(true);
      throw error;
    }).then(function (text) {
      return String(text || '')
        .replace(/^\s*(astro|answer)\s*:\s*/i, '')
        .trim();
    });
  }

  // ------------------------------------------------------------- main ask
  function ask(question, options) {
    options = options || {};
    var onStatus = options.onStatus || function () { };
    var text = String(question || '').trim();
    if (!text) return Promise.reject(new Error('Ask me anything about space.'));
    if (!engine) return Promise.reject(new Error('The on-device model is not loaded yet.'));

    var history = Array.isArray(options.history) ? options.history : [];

    return ensureRag().then(function () {
      onStatus('Searching AstronomyHub\u2026');
      var ragResult = retrieve(text, MAX_SITE_CHUNKS);
      onStatus('Checking the site catalogs\u2026');
      return siteFacts(text).then(function (facts) {
        var useWeb = options.allowWeb !== false && shouldResearch(text);
        var webPromise = useWeb
          ? (onStatus('Searching Wikipedia\u2026'), webResearch(text, facts && facts.kind).catch(function () { return null; }))
          : Promise.resolve(null);
        return webPromise.then(function (web) {
          onStatus('Thinking on your device\u2026');
          var context = {
            chunks: ragResult.chunks,
            facts: facts && facts.confidence >= 0.6 ? facts : null,
            web: web,
            history: history
          };
          var messages = buildMessages(text, context);
          var streamed = !!options.onToken;

          return generate(messages, { onToken: options.onToken, maxTokens: options.maxTokens }).catch(function (error) {
            if (!streamed) throw error;
            if (looksLikeDeviceLoss(error)) throw error;
            if (String(error && error.message || '').toLowerCase().indexOf('interrupt') !== -1) throw error;
            var smaller = buildMessages(text, {
              chunks: ragResult.chunks.slice(0, 2),
              facts: context.facts ? { answer: clip(context.facts.answer, 400), confidence: context.facts.confidence } : null,
              web: web ? {
                pages: (web.pages || []).slice(0, 1).map(function (page) {
                  return { title: page.title, url: page.url, text: clip(page.text, 900) };
                }),
                digest: web.digest ? { text: trimText(web.digest.text, 1000) } : null
              } : null,
              history: []
            });
            return generate(smaller, { onToken: options.onToken, maxTokens: options.maxTokens });
          }).then(function (answer) {
            if (!answer) {
              answer = 'I could not put an answer together just now. Try rephrasing the question, or ask about a planet, mission, telescope, star or deep-sky object.';
            }
            var links = [];
            var seenLinks = {};
            function addLink(link) {
              if (!link || !link.href || seenLinks[link.href]) return;
              seenLinks[link.href] = true;
              links.push(link);
            }
            ((facts && facts.links) || []).forEach(addLink);
            ragResult.pages.slice(0, 3).forEach(function (page) {
              addLink({ label: 'Open ' + page.t, href: SITE_BASE + page.u });
            });
            var sources = [];
            if (web) {
              var webPages = web.pages || (web.url ? [{ title: web.title, url: web.url }] : []);
              webPages.slice(0, 2).forEach(function (page) {
                if (page && page.url) sources.push({ web: { uri: page.url, title: 'Wikipedia \u2014 ' + page.title } });
              });
            }
            var suggestions = (facts && facts.suggestions) ? facts.suggestions.filter(function (name) {
              return typeof name === 'string' && name.length > 1;
            }).slice(0, 3) : [];
            var note = web
              ? 'Answered on your device. Live Wikipedia lookup: ' + web.title + '.'
              : 'Answered on your device \u2014 no API key, and your question was not sent to an AI service.';
            return {
              answer: answer,
              sources: sources,
              links: links.slice(0, 4),
              suggestions: suggestions,
              note: note,
              confidence: 0.85,
              usedModel: state.modelId || DEFAULT_MODEL,
              webUsed: !!web,
              siteUsed: ragResult.chunks.length > 0
            };
          });
        });
      });
    });
  }

  function prefetchIndex() {
    return ensureRag().then(function (result) { return !!result; });
  }

  function debugRetrieve(question) {
    if (!rag) return null;
    var result = retrieve(question, 8);
    return {
      best: result.best,
      coverage: result.coverage,
      pages: result.pages,
      chunks: result.chunks.map(function (chunk) {
        return { u: chunk.u, t: chunk.t, score: Number(chunk.score.toFixed(2)), coverage: chunk.coverage, text: chunk.text.slice(0, 160) };
      })
    };
  }

  window.AstroLLM = {
    version: '2026.12',
    webllmVersion: WEBLLM_VERSION,
    models: MODELS.map(function (model) {
      return { id: model.id, label: model.label, tier: model.tier, download: model.download, vram: model.vram, blurb: model.blurb };
    }),
    defaultModel: DEFAULT_MODEL,
    liteModel: LITE_MODEL,
    recommendModel: recommendModel,
    siteBase: SITE_BASE,
    isSupported: isSupported,
    detect: detect,
    status: publicState,
    isReady: isReady,
    load: load,
    stop: stop,
    unload: function () { disposeEngine(false); },
    ask: ask,
    webResearch: webResearch,
    webAnswer: webAnswer,
    shouldResearch: shouldResearch,
    buildSearchQueries: buildSearchQueries,
    prefetchIndex: prefetchIndex,
    debugRetrieve: debugRetrieve
  };
})();
