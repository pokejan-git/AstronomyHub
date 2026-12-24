/* Offline regression tests for the AstronomyHub AI stack.
   Run with: node tools/test-ai.mjs

   Loads the browser scripts in Node VM sandboxes so nothing touches the
   network or the DOM. Covers:
   - js/astro-ai.js + js/astro-ai-explanations.js (instant/KB engine)
   - js/astro-llm.js (question analysis, search query building, title gate,
     aspect passages, prompts, verification messages, instant-merge policy)
   - static contract checks on js/main.js (chat prompt + reset epoch) */

import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsFile = (name) => path.join(ROOT, 'js', name);
const read = (name) => fs.readFileSync(jsFile(name), 'utf8');

let passed = 0;
const failures = [];

function check(name, condition, detail) {
  if (condition) {
    passed++;
    return;
  }
  failures.push(name + (detail ? ' — ' + detail : ''));
  console.log('  FAIL  ' + name + (detail ? ' — ' + detail : ''));
}

function section(title) {
  console.log('\n# ' + title);
}

/* ------------------------------------------------------------------ engine */

function loadEngine() {
  const ctx = {
    console,
    setTimeout,
    clearTimeout,
    Promise,
    document: {
      currentScript: null,
      getElementsByTagName: () => [],
      createElement: () => ({ style: {}, setAttribute() {} }),
      head: {
        appendChild: (el) => {
          setTimeout(() => {
            try {
              const rel = String(el.src).replace(/^.*?(js\/)/, '$1');
              const file = path.join(ROOT, rel);
              if (!file.endsWith('astro-ai-kb.js')) {
                vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
              }
              if (el.onload) el.onload();
            } catch (error) {
              if (el.onerror) el.onerror(error);
            }
          }, 0);
        }
      }
    }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('astro-ai-kb.js'), ctx, { filename: 'astro-ai-kb.js' });
  vm.runInContext(read('astro-ai.js'), ctx, { filename: 'astro-ai.js' });
  return ctx;
}

async function answer(ctx, question) {
  return ctx.AstroAI.answer(question);
}

const REQUIRED = [
  {
    q: 'Why do black holes bend light?',
    intents: ['why'],
    re: /bend light because|curves? spacetime/i
  },
  {
    q: "How are Saturn's rings formed?",
    intents: ['how'],
    re: /rings.*(?:remains|shredded|icy|Roche|formed)|Roche limit/i
  },
  {
    q: 'What happens if the Sun suddenly disappears?',
    intents: ['whatIf'],
    re: /8 minutes/i
  },
  {
    q: 'Why is Venus hotter than Mercury?',
    intents: ['why'],
    re: /greenhouse/i
  },
  {
    q: 'How do scientists discover exoplanets?',
    intents: ['how'],
    re: /transit|radial[- ]velocity|microlensing/i
  },
  {
    q: 'Can a neutron star become a black hole?',
    intents: ['possibility'],
    re: /^Yes\b/i
  },
  {
    q: 'Why does the Moon have phases?',
    intents: ['why'],
    re: /sunlit|lit half|changing angle|orbits Earth/i
  },
  {
    q: 'What would happen if Earth stopped rotating?',
    intents: ['whatIf'],
    re: /1,?670 km\/h|keep moving east|momentum/i
  },
  {
    q: 'What is the difference between a galaxy and a nebula?',
    intents: ['compare'],
    re: /galaxy is.*nebula is|nebula is.*galaxy is/is
  },
  {
    q: 'How do gravitational waves travel?',
    intents: ['how'],
    re: /speed of light|ripples in spacetime/i
  },
  {
    q: 'Explain dark matter in simple language.',
    intents: ['explain'],
    re: /cannot see|can't see|invisible|gravity pulls/i
  },
  {
    q: 'Does time really slow down near a black hole?',
    intents: ['possibility', 'yesno'],
    re: /^Yes\b/i
  }
];

const EXTRAS = [
  { q: 'Why do stars twinkle?', intents: ['why'], re: /atmospher|turbulence|refract/i },
  { q: 'How are black holes formed?', intents: ['how'], re: /collapse|core|star/i },
  { q: 'What if Earth had two moons?', intents: ['whatIf'], re: /tide|moon/i },
  { q: 'Compare Jupiter and Saturn.', intents: ['compare'], re: /Jupiter[\s\S]*Saturn[\s\S]*Jupiter|Saturn[\s\S]*Jupiter/i },
  { q: 'Why is space dark?', intents: ['why'], re: /expanding|redshift|Olbers|age of the universe|light has not/i },
  { q: "How does Saturn's ring system work?", intents: ['how'], re: /Roche|ice|orbit/i },
  { q: 'Why does the Moon always show the same side to Earth?', intents: ['why'], re: /tidally locked|tidal/i },
  { q: 'Is Pluto a planet?', intents: ['yesno'], re: /dwarf planet/i },
  { q: 'Why is the sky blue?', intents: ['why'], re: /Rayleigh|scatter/i },
  { q: 'What causes tides?', intents: ['why'], re: /Moon|gravity/i },
  { q: 'Why do we have seasons?', intents: ['why'], re: /tilt|axis/i },
  { q: 'What is a pulsar?', intents: ['definition'], re: /neutron star/i }
];

const CURATED_TEXT = /^Curated explanation/;

async function testEngine() {
  section('Instant engine — required questions');
  for (const item of REQUIRED) {
    const ctx = loadEngine();
    const r = await answer(ctx, item.q);
    check(item.q + ' → curated', r.source === 'explanations', 'source=' + r.source);
    check(item.q + ' → direct', r.direct === true && r.partial === false, 'direct=' + r.direct + ' partial=' + r.partial);
    check(item.q + ' → skipWeb', r.skipWeb === true, 'skipWeb=' + r.skipWeb);
    check(item.q + ' → intent', item.intents.includes(r.intent), 'intent=' + r.intent);
    check(item.q + ' → answers the question', item.re.test(r.answer), 'answer=' + String(r.answer).slice(0, 120));
  }

  section('Instant engine — extra curated questions');
  for (const item of EXTRAS) {
    const ctx = loadEngine();
    const r = await answer(ctx, item.q);
    check(item.q + ' → curated', r.source === 'explanations', 'source=' + r.source);
    check(item.q + ' → direct', r.direct === true && r.partial === false, 'direct=' + r.direct + ' partial=' + r.partial);
    check(item.q + ' → intent', item.intents.includes(r.intent), 'intent=' + r.intent);
    check(item.q + ' → answers the question', item.re.test(r.answer), 'answer=' + String(r.answer).slice(0, 120));
  }

  section('Instant engine — why/how classifier & comparison');
  {
    const ctx = loadEngine();
    const hotter = await answer(ctx, 'Which is hotter, Venus or Mercury?');
    check('Which is hotter → answers Venus hotter', /Venus is hotter than Mercury/i.test(hotter.answer), String(hotter.answer).slice(0, 120));
    check('Which is hotter → curated', hotter.source === 'explanations', 'source=' + hotter.source);

    const big = await answer(ctx, 'Is Jupiter bigger than Saturn?');
    check('Is Jupiter bigger than Saturn → curated compare', big.source === 'explanations' && big.intent === 'compare', big.intent + '/' + big.source);
  }

  section('Instant engine — factoid catalog answers still work');
  {
    const qs = [
      { q: 'How hot is the Sun?', intent: 'temperature' },
      { q: 'How far away is the Moon?', intent: 'distance' },
      { q: 'How big is Jupiter?', intent: 'size' },
      { q: 'How many moons does Saturn have?', intent: 'howManyMoons' },
      { q: 'How far is TRAPPIST-1e?', intent: 'distance' }
    ];
    for (const item of qs) {
      const ctx = loadEngine();
      const r = await answer(ctx, item.q);
      check(item.q + ' → ' + item.intent, r.intent === item.intent, 'intent=' + r.intent);
      check(item.q + ' → has content', typeof r.answer === 'string' && /\d/.test(r.answer), String(r.answer).slice(0, 100));
    }
  }

  section('Instant engine — knowledge-base explanatory answers');
  {
    const ctx = loadEngine();
    const r = await answer(ctx, 'Why does Jupiter have a Great Red Spot?');
    check('Great Red Spot → direct', r.direct === true && r.partial === false, 'direct=' + r.direct + ' partial=' + r.partial);
    check('Great Red Spot → answers', /Great Red Spot/i.test(r.answer));

    const ctx2 = loadEngine();
    const miss = await answer(ctx2, 'Why do galaxies rotate?');
    check('Unknown aspect → honest partial', miss.partial === true && miss.direct === false, 'partial=' + miss.partial + ' direct=' + miss.direct);
    check('Unknown aspect → says so plainly', /don't yet have a built-in explanation/i.test(miss.answer), String(miss.answer).slice(0, 120));
  }

  section('Instant engine — follow-up chains');
  {
    const chains = [
      {
        name: 'Moon chain',
        steps: [
          ['Why does the Moon always show the same side to Earth?', (r) => r.source === 'explanations'],
          ['Can you explain that more simply?', (r) => /In simpler terms/i.test(r.answer)],
          ['Does this happen with other moons?', (r) => r.partial === false && /moon/i.test(r.answer)],
          ['Why?', (r) => r.partial === false && r.answer.length > 40]
        ]
      },
      {
        name: 'Sun chain',
        steps: [
          ['What happens if the Sun suddenly disappears?', (r) => /8 minutes/i.test(r.answer)],
          ['What about the Moon?', (r) => /Moon would stay with Earth|bound to Earth/i.test(r.answer)],
          ['How long until we notice?', (r) => /8 minutes/i.test(r.answer)]
        ]
      },
      {
        name: 'Black hole chain',
        steps: [
          ['Why do black holes bend light?', (r) => r.source === 'explanations'],
          ['What if I fall in?', (r) => /spaghettif|event horizon|tidal/i.test(r.answer) && r.partial === false]
        ]
      },
      {
        name: 'Compare chain',
        steps: [
          ['Compare Jupiter and Saturn.', (r) => r.source === 'explanations' && r.intent === 'compare'],
          ['Which has more moons?', (r) => r.intent === 'compare' && /moon/i.test(r.answer) && r.partial === false]
        ]
      },
      {
        name: 'Twinkle chain',
        steps: [
          ['Why do stars twinkle?', (r) => r.source === 'explanations'],
          ["Why don't planets twinkle?", (r) => /point sources|small disks/i.test(r.answer) && r.partial === false]
        ]
      },
      {
        name: 'Gravity wave chain',
        steps: [
          ['How do gravitational waves travel?', (r) => r.source === 'explanations'],
          ['How fast are they?', (r) => /speed of light/i.test(r.answer) && r.partial === false]
        ]
      }
    ];
    for (const chain of chains) {
      const ctx = loadEngine();
      for (const [q, ok] of chain.steps) {
        const r = await answer(ctx, q);
        check(chain.name + ': ' + q, ok(r), 'intent=' + r.intent + ' topic=' + r.topic + ' partial=' + r.partial + ' answer=' + String(r.answer).slice(0, 100));
      }
    }
  }

  section('Instant engine — topic switch, clarify, reset, out of scope');
  {
    const ctx = loadEngine();
    const s = await answer(ctx, 'Tell me about Saturn');
    check('Tell me about Saturn → overview', /Saturn/.test(s.answer));
    const j = await answer(ctx, 'What about Jupiter?');
    check('What about Jupiter? → Jupiter overview', j.topic === 'Jupiter' && /Jupiter/.test(j.answer), 'topic=' + j.topic);
    const ctx2 = loadEngine();
    const moon = await answer(ctx2, 'And the Moon?');
    check('And the Moon? (no context) → Moon overview', moon.topic === 'Moon' && /Moon/.test(moon.answer), 'topic=' + moon.topic);

    const ctx3 = loadEngine();
    await answer(ctx3, 'Why does the Moon have phases?');
    ctx3.AstroAI.reset();
    const why = await answer(ctx3, 'Why?');
    check('Reset clears follow-up context', why.intent === 'clarify', 'intent=' + why.intent);

    const ctx4 = loadEngine();
    const clarify = await answer(ctx4, 'Can you explain that more simply?');
    check('Vague follow-up with no context → clarify', clarify.intent === 'clarify', 'intent=' + clarify.intent);

    const oos = [
      'How do I bake a cake?',
      'Who won the football match yesterday?',
      'What is the weather in Paris?',
      'Tell me a joke.'
    ];
    for (const q of oos) {
      const c = loadEngine();
      const r = await answer(c, q);
      check('Out of scope: ' + q, r.intent === 'fallback', 'intent=' + r.intent);
    }

    const ctx5 = loadEngine();
    const mem = await answer(ctx5, 'Why does the Moon have phases?');
    const more = await answer(ctx5, 'Tell me more');
    check('Tell me more → followup, not overview', more.intent === 'followup' && more.source === 'explanations', 'intent=' + more.intent);
    check('Tell me more → keeps explanation context', mem.topic === more.topic, mem.topic + ' vs ' + more.topic);
  }

  section('Instant engine — exports');
  {
    const ctx = loadEngine();
    const api = ctx.AstroAI;
    check('AstroAI exports analyzeQuestion', typeof api.analyzeQuestion === 'function');
    check('AstroAI exports matchExplanations', typeof api.matchExplanations === 'function');
    check('AstroAI exports reset', typeof api.reset === 'function');
  }
}

/* --------------------------------------------------------------------- LLM */

function loadLlm() {
  const store = {};
  const ctx = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Promise,
    Math,
    Date,
    JSON,
    RegExp,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Error,
    TypeError,
    Symbol,
    Map,
    Set,
    WeakMap,
    Uint8Array,
    TextEncoder,
    TextDecoder,
    URL,
    URLSearchParams,
    AbortController,
    performance: { now: () => Date.now() },
    atob: (value) => Buffer.from(String(value), 'base64').toString('binary'),
    btoa: (value) => Buffer.from(String(value), 'binary').toString('base64'),
    navigator: { userAgent: 'node-test', hardwareConcurrency: 4, gpu: undefined },
    location: { href: 'https://astronomyhub.test/', origin: 'https://astronomyhub.test', hostname: 'astronomyhub.test', protocol: 'https:' },
    document: {
      currentScript: null,
      readyState: 'complete',
      getElementsByTagName: () => [],
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, getContext: () => null }),
      head: { appendChild() {} },
      addEventListener() {}
    },
    fetch: () => Promise.reject(new Error('offline test: network disabled')),
    localStorage: {
      getItem: (key) => (key in store ? store[key] : null),
      setItem: (key, value) => { store[key] = String(value); },
      removeItem: (key) => { delete store[key]; }
    },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {}
  };
  ctx.window = ctx;
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('astro-llm.js'), ctx, { filename: 'astro-llm.js' });
  return ctx.AstroLLM;
}

function testLlm() {
  const llm = loadLlm();
  check('astro-llm loads offline', !!(llm && typeof llm.analyzeQuestion === 'function'));

  section('astro-llm — analyzeQuestion primary type');
  {
    const cases = [
      ['Why do black holes bend light?', 'why'],
      ["How are Saturn's rings formed?", 'how'],
      ['What happens if the Sun suddenly disappears?', 'what_if'],
      ['What is the difference between a galaxy and a nebula?', 'difference'],
      ['Can a neutron star become a black hole?', 'can'],
      ['Explain dark matter in simple language.', 'explain'],
      ['Does time really slow down near a black hole?', 'yesno'],
      ['What is a galaxy?', 'what'],
      ['How far is TRAPPIST-1e?', 'what'],
      ['Compare Jupiter and Saturn.', 'difference']
    ];
    for (const [q, primary] of cases) {
      const a = llm.analyzeQuestion(q);
      check('primary(' + q + ') === ' + primary, a.primary === primary, 'got ' + a.primary + ' types=' + a.types.join(','));
    }
    const simple = llm.analyzeQuestion('Explain dark matter in simple language.');
    check('simpleRequest detected', simple.simple === true && simple.types.indexOf('simple') !== -1);
    check('simple primaryHint leads hints', /plain language|simple explanation/i.test(simple.hint));
    const why = llm.analyzeQuestion('Why do black holes bend light?');
    check('why primaryHint leads hints', /asks WHY/i.test(why.hint));
    const whatIf = llm.analyzeQuestion('What if Earth had two moons?');
    check('what_if adds hypothetical hint', whatIf.types.indexOf('hypothetical') !== -1 && /hypothetical/i.test(whatIf.hint));
  }

  section('astro-llm — buildSearchQueries');
  {
    const variants = llm.buildSearchQueries('Why do black holes bend light?', null, 'Black hole');
    check('why → 2+ query variants', variants.length >= 2, 'count=' + variants.length);
    const raw = variants.find((v) => /^why do black holes bend light/i.test(v.query));
    check('why → raw question kept but low weight', !!raw && raw.weight <= 0.5 && raw.primary === false, raw ? 'weight=' + raw.weight + ' primary=' + raw.primary : 'missing');
    const anchored = variants.find((v) => v.weight >= 1.35 && /black hole/i.test(v.query) && /bend|light/i.test(v.query));
    check('why + topic hint → topic+aspect query', !!anchored && anchored.primary === true, anchored ? anchored.query + ' @' + anchored.weight : JSON.stringify(variants.map((v) => v.query + '@' + v.weight)));
    const base = variants.find((v) => v.query === 'black holes bend light');
    check('why → cleaned core query exists', !!base && base.weight >= 1.15, base ? base.query + ' @' + base.weight : JSON.stringify(variants.map((v) => v.query + '@' + v.weight)));

    const saturn = llm.buildSearchQueries("How are Saturn's rings formed?", null, 'Saturn');
    const saturnQuery = saturn.find((v) => v.weight >= 1.35 && /saturn/i.test(v.query) && /ring/i.test(v.query));
    check('how + Saturn hint → Saturn rings query', !!saturnQuery && saturnQuery.primary === true, JSON.stringify(saturn.map((v) => v.query + '@' + v.weight)));

    const fact = llm.buildSearchQueries('How far is TRAPPIST-1e?', 'exoplanet', 'TRAPPIST-1e');
    check('factoid question does not down-weight raw', fact.some((v) => /how far is trappist-1e/i.test(v.query) && v.weight >= 0.7) || fact.every((v) => !/^how far/i.test(v.query)), JSON.stringify(fact.map((v) => v.query + '@' + v.weight)));

    const numeric = llm.buildSearchQueries('What is the temperature on Venus?', null, 'Venus');
    check('numeric question keeps a usable query', numeric.length > 0 && numeric.some((v) => v.weight >= 1.0), JSON.stringify(numeric.map((v) => v.query + '@' + v.weight)));
  }

  section('astro-llm — titleMatchesQuestion relevance gate');
  {
    const qLight = 'Why do black holes bend light?';
    check('rejects junk "Mörk Borg"', llm.titleMatchesQuestion(qLight, 'Mörk Borg', 'Black hole') === false);
    check('rejects junk "Destruction of the Moon"', llm.titleMatchesQuestion(qLight, 'Destruction of the Moon', 'Black hole') === false);
    check('rejects junk "Black Death" (weak modifier only)', llm.titleMatchesQuestion(qLight, 'Black Death', 'Black hole') === false);
    check('accepts "Black hole"', llm.titleMatchesQuestion(qLight, 'Black hole', 'Black hole') === true);
    check('accepts "Light bending" via stem', llm.titleMatchesQuestion('Why does light bend near a black hole?', 'Light bending', '') === true);
    check('accepts "Gravitational wave"', llm.titleMatchesQuestion('How do gravitational waves travel?', 'Gravitational wave', '') === true);
    check('accepts "Rings of Saturn"', llm.titleMatchesQuestion("How are Saturn's rings formed?", 'Rings of Saturn', 'Saturn') === true);
    check('accepts "Moons of Saturn" via hint topic', llm.titleMatchesQuestion("How are Saturn's rings formed?", 'Moons of Saturn', 'Saturn') === true);
    check('rejects "Moons of Neptune" without match', llm.titleMatchesQuestion("How are Saturn's rings formed?", 'Moons of Neptune', 'Saturn') === false);
    check('rejects empty title', llm.titleMatchesQuestion(qLight, '', '') === false);
  }

  section('astro-llm — aspectPassages causal filtering');
  {
    const q = 'Why is Venus hotter than Mercury?';
    const analysis = llm.analyzeQuestion(q);
    const passage = 'Venus is hot. Venus is hotter than Mercury because its thick atmosphere traps heat. Venus has a hot surface temperature of about 464 degrees.';
    const result = llm.aspectPassages(passage, analysis, 'Venus');
    check('causal passage keeps the because-sentence', result.text.length > 0 && /because/.test(result.text) === true, 'text=' + result.text);
    check('causal filtering drops non-causal sentences when causal exist', result.sentences.length === 1 || result.sentences.every((s) => /because/i.test(s)), JSON.stringify(result.sentences));
    const numeric = llm.analyzeQuestion('What is the temperature on Venus?');
    const pass2 = llm.aspectPassages('Venus is a planet. Its surface temperature is 464 degrees Celsius. It is hot.', numeric, 'Venus');
    check('numeric passage returns content', pass2.text.length > 0, 'text=' + pass2.text);
  }

  section('astro-llm — system prompts and messages');
  {
    const sys = llm.systemPrompt();
    check('systemPrompt demands the exact question', /ANSWER THE EXACT QUESTION/i.test(sys));
    check('systemPrompt explains WHY rule', /WHY:.*cause/i.test(sys));
    check('systemPrompt explains HOW rule', /HOW:.*(?:mechanism|step)/i.test(sys));
    check('systemPrompt explains WHAT IF rule', /WHAT IF.*hypothetical/i.test(sys));
    check('systemPrompt explains DIFFERENCE rule', /DIFFERENCE.*COMPARE/i.test(sys));
    check('systemPrompt explains yes/no rule', /CAN.*YES-NO/i.test(sys));
    check('systemPrompt explains simple-language rule', /EXPLAIN.*SIMPLE LANGUAGE/i.test(sys));
    check('systemPrompt forbids topic-only answers', /Never replace the user's question/i.test(sys));
    check('systemPrompt keeps scope guard', /clearly unrelated/i.test(sys));
    check('systemPrompt keeps speculative warning', /warp drives/i.test(sys));
    check('systemPrompt dated', /Today is \d{4}-\d{2}-\d{2}/.test(sys));

    const verify = llm.verificationSystemPrompt();
    check('verification prompt checks exact question', /answers the exact question/i.test(verify) && /rewrite the opening/i.test(verify));
    check('verification prompt keeps audit-only output rule', /Output ONLY the final answer/i.test(verify));

    const q = 'Why is Venus hotter than Mercury?';
    const msgs = llm.buildMessages(q, { analysis: llm.analyzeQuestion(q) }, { system: sys, mode: 'draft' });
    const systemMsg = msgs.find((m) => m.role === 'system');
    const userMsg = msgs.filter((m) => m.role === 'user').pop();
    check('buildMessages includes system prompt', !!systemMsg && /ANSWER THE EXACT QUESTION/i.test(systemMsg.content));
    check('buildMessages includes the user question', !!userMsg && /Why is Venus hotter than Mercury\?/i.test(userMsg.content));
    check('buildMessages includes question analysis hint', !!userMsg && /QUESTION ANALYSIS/i.test(userMsg.content));
    check('buildMessages draft instruction demands exact answer', /Answer the exact USER QUESTION/.test(userMsg.content));

    const verifyMsgs = llm.buildMessages(q, {
      analysis: llm.analyzeQuestion(q),
      draft: 'Venus is the second planet from the Sun and has a thick atmosphere.'
    }, { system: verify, mode: 'verify' });
    const verifyUser = verifyMsgs.find((m) => /Instructions for this verification pass/i.test(m.content));
    check('verify messages add exact-question checklist', !!verifyUser && /answers the exact question that was asked/i.test(verifyUser.content) && /rewrite the opening/i.test(verifyUser.content));
    check('verify messages include draft', verifyMsgs.some((m) => /DRAFT ANSWER TO CHECK AND REVISE/i.test(m.content)));
  }

  section('astro-llm — instant merge policy');
  {
    const kbCurated = {
      answer: 'Black holes bend light because mass curves spacetime.',
      topic: 'Black hole',
      kind: 'concept',
      intent: 'why',
      direct: true,
      partial: false,
      confidence: 0.93,
      skipWeb: true,
      links: [{ label: 'Black holes', href: '/pages/' }],
      suggestions: ['Dark matter']
    };
    const web = { answer: 'A generic web snippet about black holes.', sources: [{ title: 'Wikipedia', url: 'https://example.test' }], note: 'web', focused: false };
    const kept = llm.mergeInstantResult('Why do black holes bend light?', kbCurated, web, true);
    check('curated direct answer wins over web', kept.answer === kbCurated.answer && kept.usedModel === 'builtin', kept.answer);
    check('curated direct answer keeps links', Array.isArray(kept.links) && kept.links.length === 1);
    check('curated direct answer has no webUsed flag', kept.webUsed === false);

    const kbOverview = {
      answer: 'Saturn is the sixth planet from the Sun and is famous for its rings.\n\nIt is a gas giant with dozens of moons.',
      topic: 'Saturn',
      kind: 'planet',
      intent: 'overview',
      direct: false,
      partial: false,
      confidence: 0.9
    };
    const merged = llm.mergeInstantResult('What is special about Saturn?', kbOverview, web, true);
    check('non-curated question uses web answer', /^A generic web snippet/.test(merged.answer), merged.answer);
    check('non-curated overview appends KB first paragraph as extra', /\*\*AstronomyHub extra:\*\* Saturn is the sixth planet/.test(merged.answer), merged.answer);
    const focusedWeb = Object.assign({}, web, { focused: true, summary: 'A focused summary.' });
    const focused = llm.mergeInstantResult('What is special about Saturn?', kbOverview, focusedWeb, true);
    check('focused web answer is not padded with KB text', !/AstronomyHub extra/.test(focused.answer), focused.answer);
    const summaryWeb = Object.assign({}, web, { focused: false, summary: 'Summary line.' });
    const specificKb = {
      answer: 'Distance from Sun: 9.58 AU (1.43 billion km).\n\nSaturn orbits the Sun once every 29.4 years.',
      topic: 'Saturn',
      intent: 'distance',
      direct: false,
      partial: false,
      confidence: 0.9
    };
    const specific = llm.mergeInstantResult('How far is Saturn?', specificKb, summaryWeb, true);
    check('numeric web answer with summary appends KB extra', /\*\*AstronomyHub extra:\*\* Distance from Sun/.test(specific.answer), specific.answer);
    const specificPlain = llm.mergeInstantResult('How far is Saturn?', specificKb, web, true);
    check('numeric web answer without summary does not repeat KB', !/AstronomyHub extra/.test(specificPlain.answer), specificPlain.answer);

    const offTopic = llm.mergeInstantResult('Why is Mars red?', kbOverview, summaryWeb, true);
    check('off-topic KB text is not appended', !/AstronomyHub extra/.test(offTopic.answer), offTopic.answer);

    const noWeb = llm.mergeInstantResult('How far is Saturn?', specificKb, null, true);
    check('no web → KB answer with fallback note', noWeb.answer === specificKb.answer && /Internet lookup had no clear answer/.test(noWeb.note), noWeb.note);

    const noWebCurated = llm.mergeInstantResult('Why do black holes bend light?', kbCurated, null, true);
    check('no web + curated → clean KB answer, no fallback note', noWebCurated.answer === kbCurated.answer && !/Internet lookup/.test(noWebCurated.note), noWebCurated.note);

    const partialKb = { answer: 'Partial.', topic: 'Saturn', intent: 'why', direct: false, partial: true, confidence: 0.4 };
    const partial = llm.mergeInstantResult('Why is Saturn hot?', partialKb, summaryWeb, true);
    check('partial KB is replaced by web answer', /A generic web snippet/.test(partial.answer) && !/Partial\.\s*$/.test(partial.answer), partial.answer);
    check('kbOnTopic true for named topic', llm.kbOnTopic(kbOverview, 'What is special about Saturn?') === true);
    check('kbOnTopic false for other topic', llm.kbOnTopic(kbOverview, 'Why is Mars red?') === false);
  }
}

/* -------------------------------------------------------------- static main */

function testMainStatic() {
  section('main.js — chat prompt & reset guard (static checks)');
  const src = read('main.js');
  check('systemPrompt answers exact question', /Answer the exact question the user asked/.test(src));
  check('systemPrompt has question-type rules', /why \\u2192 give the cause/.test(src) && /how \\u2192 explain the process/.test(src) && /what if \\u2192 trace/.test(src));
  check('systemPrompt mentions history follow-ups', /follow-ups/.test(src) && /conversation history/.test(src));
  check('chatEpoch guard present', /var chatEpoch = 0;/.test(src) && /if \(epoch !== chatEpoch\) return;/.test(src) && /chatEpoch\+\+;/.test(src));
  check('askBuiltinInstant uses llm.mergeInstantResult', /llm\.mergeInstantResult\(question, kb, web \|\| null, true\)/.test(src));
  check('local duplicate merge removed', !/function kbOnTopic\(/.test(src) && !/var INSTANT_SPECIFIC_INTENTS/.test(src));
  check('low-memory or older Intel devices answer in instant mode', /function deviceTooSlowForOnDevice\(support\) \{\s*return !!\(support && \(support\.lowMemory \|\| support\.legacyIntel\)\);/.test(src) && /if \(deviceTooSlowForOnDevice\(support\)\) \{\s*return askBuiltinInstant\(question\)\.then/.test(src));
  check('slow-device fallback explains itself and offers turn-off action', /On-device AI is too slow on this device/.test(src) && /label: "Turn off on-device AI"/.test(src) && /function turnOffOnDevice\(\)/.test(src));
  check('slow devices are not offered the on-device download', /saveButton\.textContent = "On-device AI too slow here"/.test(src));
  check('startup does not auto-load the model on slow devices', /if \(deviceTooSlowForOnDevice\(support\)\) \{\s*updateProviderUI\(\);\s*return null;\s*\}\s*return llm\.load\(readOnDeviceModel\(\)/.test(src));
  check('status bar shows instant mode on slow devices', /instant mode \\u00b7 on-device AI too slow here/.test(src));
  check('sendQuestion renders result.actions', /Array\.isArray\(result\.actions\)/.test(src));
  const llmSrc = read('astro-llm.js');
  check('draft generation streams throttled progress status', /generate\(messages, \{ maxTokens: draftMax, onToken: draftProgress \}\)/.test(llmSrc) && /Drafting the answer on your device/.test(llmSrc));
}

async function testRegressions() {
  section('Regressions — common questions, plurals, pop-culture guard, fun facts');
  const common = [
    { q: 'How do stars die?', re: /supernova|white dwarf|red giant/i },
    { q: 'What is the biggest star in the universe?', re: /Stephenson 2-18|UY Scuti/i },
    { q: 'What is the brightest star in the night sky?', re: /Sirius/i },
    { q: 'What is the closest star to Earth?', re: /Proxima Centauri/i },
    { q: 'What is the fastest spacecraft?', re: /Parker Solar Probe/i },
    { q: 'Who walked on the Moon?', re: /Neil Armstrong/i },
    { q: 'What is James Webb Space Telescope?', re: /infrared space observatory/i },
    { q: 'What is the hottest planet?', re: /Venus/i },
    { q: 'What is the coldest planet?', re: /Uranus/i },
    { q: 'What is the largest planet?', re: /Jupiter/i },
    { q: 'What is the smallest planet?', re: /Mercury/i },
    { q: 'Why do eclipses happen?', re: /line up|shadow/i },
    { q: 'How does a telescope work?', re: /collecting.*light|mirror|lens/i },
    { q: 'What is the Big Bang?', re: /13\.8 billion/i },
    { q: 'How old is the universe?', re: /13\.8 billion/i },
    { q: 'What is the closest galaxy to the Milky Way?', re: /Andromeda/i },
    { q: 'How fast is light?', re: /299,?792/i },
    { q: 'Is there life on other planets?', re: /Not yet confirmed|no.*proof/i },
    { q: 'Why do comets have tails?', re: /away from the Sun/i },
    { q: 'What is a solar flare?', re: /magnetic|radiation/i },
    { q: 'What is the tallest volcano in the Solar System?', re: /Olympus Mons/i },
    { q: 'How old is Earth?', re: /4\.54 billion/i },
    { q: 'How old is the Sun?', re: /4\.6 billion/i },
    { q: 'How far is Mars from Earth?', re: /54\.6 million|225 million|401 million/i },
    { q: 'When will the Sun die?', re: /red giant|white dwarf|5 billion/i }
  ];
  for (const item of common) {
    const ctx = loadEngine();
    const r = await answer(ctx, item.q);
    check(item.q + ' → curated', r.source === 'explanations' && r.skipWeb === true, 'source=' + r.source + ' intent=' + r.intent + ' answer=' + String(r.answer).slice(0, 80));
    check(item.q + ' → answers', item.re.test(r.answer), String(r.answer).slice(0, 120));
  }

  const ctxFact = loadEngine();
  const f1 = await answer(ctxFact, 'Tell me a fun fact about space');
  const f2 = await answer(ctxFact, 'Tell me another space fact');
  check('fun fact → intent funFact & skipWeb', f1.intent === 'funFact' && f1.skipWeb === true, f1.intent);
  check('fun fact rotates', f1.answer !== f2.answer, 'same fact returned');

  const ctxOos = loadEngine();
  const oos = await answer(ctxOos, 'How do I bake a cake?');
  check('out-of-scope uses em dash, not ?', /outside my orbit \u2014/.test(oos.answer), oos.answer);

  const llm = loadLlm();
  check('rejects South Park episode for biggest star', llm.titleMatchesQuestion('What is the biggest star in the universe?', 'The Biggest Douche in the Universe', 'Star', 'is the fifteenth episode of the sixth season of the American animated series South Park') === false);
  check('rejects film for how do stars die', llm.titleMatchesQuestion('How do stars die?', "Film Stars Don't Die in Liverpool", '', 'is a 2017 biographical romantic drama film directed by Paul McGuigan') === false);
  check('rejects Mars PA town title', llm.isPopCultureOrOffTopic('Mars, Pennsylvania', 'Mars is a borough in Butler County, Pennsylvania') === true);
  check('rejects Harvest Moon song', llm.isPopCultureOrOffTopic('Shine On, Harvest Moon', '"Shine On, Harvest Moon" is a popular early-1900s song credited to the married vaudeville team Nora Bayes and Jack Norworth.') === true);
  check('rejects book/novel titled Moon', llm.verifyArticleIsAstronomy('Till the Moon Shines', 'Till the Moon Shines is a 2020 novel written by Jane Doe and first published in 2020 by Acme Press.') === false);
  check('accepts genuine astronomy extract', llm.verifyArticleIsAstronomy('Moon', 'The Moon is the only natural satellite of Earth and orbits our planet.') === true);
  check('accepts real astronomy article', llm.titleMatchesQuestion('Tell me about Voyager 1', 'Voyager 1', 'Voyager 1', 'Voyager 1 is a space probe launched by NASA') === true);
  check('accepts Stephenson 2-18 for biggest star', llm.titleMatchesQuestion('What is the biggest star in the universe?', 'Stephenson 2-18', 'Star', 'Stephenson 2-18 is a red supergiant star in the constellation Scutum') === true);
  check('webResearch uses adaptive single-query search (avoids 429 burst)', /function runSearch\(idx\)/.test(read('astro-llm.js')));
  check('siteIndexAnswer exported', typeof llm.siteIndexAnswer === 'function');

  section('Regressions — property engine, typos, and specific questions');
  const props = [
    { q: 'what is the speed of earth on its ows axis', re: /1,?670 km\/h/i },
    { q: 'what is the speed of earth on its own axis', re: /1,?670 km\/h/i },
    { q: 'why does the moon shine', re: /reflects sunlight/i },
    { q: 'how fast does earth spin', re: /1,?670 km\/h/i },
    { q: 'how fast does earth orbit the sun', re: /29\.78 km\/s|107,?000 km\/h/i },
    { q: 'how long is a day on mars', re: /24 hours, 37 minutes/i },
    { q: 'how long is a year on jupiter', re: /11\.86 Earth years/i },
    { q: 'what is the sun made of', re: /73% hydrogen|hydrogen/i },
    { q: 'what is saturn made of', re: /gas giant.*hydrogen|hydrogen.*helium/i },
    { q: 'what is the gravity on mars', re: /3\.72 m\/s/i },
    { q: 'what is the atmosphere of venus made of', re: /96\.5% carbon dioxide/i },
    { q: 'how many rings does saturn have', re: /7 main named rings/i },
    { q: 'does mars have water', re: /water ice/i },
    { q: 'does jupiter have a solid surface', re: /^\*\*No\.\*\*/i },
    { q: 'why does mars have seasons', re: /25\.2°/i },
    { q: 'why does jupiter have a great red spot', re: /anticyclonic storm/i },
    { q: 'how big is the moon compared to earth', re: /27%|one-quarter/i },
    { q: 'what is the tilt of earth axis', re: /23\.44°/i },
    { q: 'how far is the sun from earth', re: /149\.6 million km/i },
    { q: 'when was pluto discovered', re: /1930.*Clyde Tombaugh/i },
    { q: 'who discovered neptune', re: /1846.*Johann Galle/i },
    { q: 'what is the orbital speed of mars', re: /24\.07 km\/s/i },
    { q: 'why is neptune blue', re: /methane/i },
    { q: 'why is uranus tilted on its side', re: /97\.77°|97\.8°/i },
    { q: 'why is pluto so cold', re: /39\.5 AU/i },
    { q: 'how does earth magnetic field work', re: /geodynamo|liquid iron/i },
    { q: 'what is the core of the sun', re: /15 million °C/i },
    { q: 'how many stars are in the milky way', re: /100 billion to 400 billion/i },
    { q: 'what is the mass of the sun', re: /1\.989.*10³⁰|333,?000 Earths/i },
    { q: 'how fast does the moon orbit earth', re: /1\.02 km\/s|3,?680 km\/h/i },
    { q: 'how fast does the earth spin', re: /1,?670 km\/h/i }
  ];
  for (const item of props) {
    const ctx = loadEngine();
    const r = await answer(ctx, item.q);
    check(item.q + ' → direct & skipWeb', r.direct === true && r.partial === false && r.skipWeb === true, 'src=' + r.source + ' intent=' + r.intent + ' direct=' + r.direct + ' partial=' + r.partial + ' A=' + String(r.answer).slice(0, 90));
    check(item.q + ' → answers accurately', item.re.test(r.answer), String(r.answer).slice(0, 120));
  }

  // Ensure cleanQuestion never slices "does" into "es"
  {
    const variants = llm.buildSearchQueries('how fast does the moon orbit earth', 'moon', 'Moon');
    check('buildSearchQueries does not slice "does" into "es"', !variants.some((v) => /\bes\b/i.test(v.query)), JSON.stringify(variants));
  }

  section('Regressions — fuzzy typo correction & no what-if hijack');
  {
    const typoCases = [
      { q: 'what is the mass of juptier', re: /318 Earth masses|1\.90/i },
      { q: 'what is the gravty on neptuen', re: /11\.15 m\/s/i },
      { q: 'does mercry have water', re: /water ice/i },
      { q: 'who discovred uranuss', re: /1781.*William Herschel/i },
      { q: 'how old is the univrse', re: /13\.8 billion/i },
      { q: 'what is the speed of satrun on its ows axis', re: /35,?500 km\/h/i },
      { q: 'how fast is parkr solar probe', re: /Parker Solar Probe/i },
      { q: 'what is sun usually made of', re: /73% hydrogen/i }
    ];
    for (const item of typoCases) {
      const ctx = loadEngine();
      const r = await answer(ctx, item.q);
      check(item.q + ' → corrected & answered', item.re.test(r.answer), 'topic=' + r.topic + ' corrected=' + r.correctedQuery + ' A=' + String(r.answer).slice(0, 120));
    }

    const ctxV = loadEngine();
    const rv = await answer(ctxV, 'what is the speed of voyger 1');
    check('voyger 1 typo corrected to voyager 1', /voyager/i.test(rv.correctedQuery || '') && /Voyager/i.test(rv.topic || ''), 'topic=' + rv.topic + ' corrected=' + rv.correctedQuery);

    const ctxS = loadEngine();
    const llmWithIdx = loadLlm();
    // Attach site index directly for offline test
    const idxScript = {
      currentScript: null, readyState: 'complete',
      getElementsByTagName: () => [], getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
      createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, getContext: () => null }),
      head: {
        appendChild: (el) => {
          setTimeout(() => {
            try {
              const rel = String(el.src).replace(/^.*?(js\/)/, '$1');
              vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctxIdx);
              if (el.onload) el.onload();
            } catch (e) { if (el.onerror) el.onerror(e); }
          }, 0);
        }
      },
      addEventListener() {}
    };
    const ctxIdx = {
      console, setTimeout, clearTimeout, Promise, Math, Date, JSON, RegExp, Object, Array, String, Number, Boolean, Error, TypeError, Symbol, Map, Set, WeakMap, Uint8Array, TextEncoder, TextDecoder, URL, URLSearchParams, AbortController,
      performance: { now: () => Date.now() },
      navigator: { userAgent: 'node-test', hardwareConcurrency: 4, gpu: undefined },
      location: { href: 'http://127.0.0.1:8765/', origin: 'http://127.0.0.1:8765', hostname: '127.0.0.1', protocol: 'http:' },
      document: idxScript,
      fetch: () => Promise.reject(new Error('offline')),
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      addEventListener() {}, removeEventListener() {}, dispatchEvent() {}
    };
    ctxIdx.window = ctxIdx; ctxIdx.self = ctxIdx;
    vm.createContext(ctxIdx);
    vm.runInContext(read('astro-llm.js'), ctxIdx, { filename: 'astro-llm.js' });
    const siteWhatIf = await ctxIdx.AstroLLM.siteIndexAnswer('what is the speed of voyager 1', 'Voyager 1 & 2');
    check('siteIndexAnswer never returns what-if page for non-what-if question', !siteWhatIf || !/^what\s+if\b/i.test(siteWhatIf.topic || ''), JSON.stringify(siteWhatIf && siteWhatIf.topic));
    const siteIce = await ctxIdx.AstroLLM.siteIndexAnswer('What if all the ice on Earth melted?', '');
    check('siteIndexAnswer still returns what-if page for actual what-if question', !!(siteIce && /^What if all Earth's ice melted\?/.test(siteIce.topic || '')), JSON.stringify(siteIce && siteIce.topic));
    void ctxS; void llmWithIdx;
  }

  section('Regressions — broad unseen questions, light-travel calc, launch dates, section-aware extraction');
  {
    const cases = [
      { q: 'when did voyager 1 enter interstellar space', re: /25 August 2012/i },
      { q: 'what is titan atmosphere made of', re: /94.?95% nitrogen|nitrogen/i },
      { q: 'how deep is europa ocean', re: /60 to 150 km/i },
      { q: 'how many volcanoes does io have', re: /400 active volcanoes/i },
      { q: 'what is the mass of the milky way', re: /1 to 1\.5 trillion solar masses/i },
      { q: 'how was the moon formed', re: /Theia|Mars-sized/i },
      { q: 'what is the tallest cliff in the solar system', re: /Verona Rupes|Miranda/i },
      { q: 'what is the brightest planet in the night sky', re: /Venus/i },
      { q: 'when was hubble launched', re: /24 April 1990/i },
      { q: 'what is the closest exoplanet to earth', re: /Proxima Centauri b/i },
      { q: 'how long does sunlight take to reach mars', re: /12 minutes 40 seconds/i },
      { q: 'what is a brown dwarf', re: /failed star|13 to 80 Jupiter masses/i },
      { q: 'who discovered ceres', re: /1801.*Giuseppe Piazzi/i }
    ];
    for (const item of cases) {
      const ctx = loadEngine();
      const r = await answer(ctx, item.q);
      check(item.q + ' → accurate answer', item.re.test(r.answer), 'intent=' + r.intent + ' topic=' + r.topic + ' A=' + String(r.answer).slice(0, 120));
    }
    const ctxC = loadEngine();
    const ceres = await answer(ctxC, 'who discovered ceres');
    check('ceres discovery does not append "don\'t have a specific discovery date"', !/don't have a specific discovery date/i.test(ceres.answer), ceres.answer);
    const ctxE = loadEngine();
    const europaT = await answer(ctxE, 'what is the temperature of europa');
    check('europa missing temperature never returns ice shell thickness as temperature', !/ice shell is probably/i.test(europaT.answer) && europaT.partial === true, europaT.answer);
    const ctxM = loadEngine();
    const mag = await answer(ctxM, 'what is a magnetar');
    check('magnetar KB definition beats lone NASA image caption', !/Artist's Concept/.test(llm.mergeInstantResult('what is a magnetar', mag, { answer: 'NASA Artist concept', hasWikiPage: false, sources: [{ web: { uri: 'https://images.nasa.gov/x', title: 'NASA' } }] }, true).answer));

    // Verify section-aware + subject-aware Wikipedia extraction picks New Horizons' own speed sentence, not Parker Solar Probe
    const sampleExtract = [
      'New Horizons',
      'New Horizons is an interplanetary space probe launched as a part of NASA\'s New Frontiers program.',
      '',
      'Speed',
      'The Parker Solar Probe can also be measured as the fastest object, because of its orbital speed relative to the Sun at perihelion: 191 km/s.',
      'New Horizons left Earth at a record launch speed of 16.26 km/s (58,536 km/h; 36,373 mph) and currently cruises outward at about 13.7 km/s.'
    ].join('\n');
    const nhPass = llm.aspectPassages(sampleExtract, llm.analyzeQuestion('what is the speed of new horizons'), 'New Horizons', { maxChars: 560 });
    check('subject-aware aspectPassages picks New Horizons speed, not Parker Solar Probe', /16\.26 km\/s|58,?536 km\/h/.test(nhPass.text) && !/^The Parker Solar Probe/.test(nhPass.text), nhPass.text);

    // Pairwise orbital distance calculator + disambiguation page guard
    const pairCases = [
      { q: 'what is the distance between mercury and jupiter', re: /4\.82 AU.*5\.59 AU/s },
      { q: 'distance between earth and saturn', re: /8\.58 AU.*10\.58 AU/s },
      { q: 'how far is venus from neptune', re: /29\.32 AU.*30\.77 AU/s },
      { q: 'how far is pluto from the sun', re: /39\.48 AU/i }
    ];
    for (const item of pairCases) {
      const ctxP = loadEngine();
      const rp = await answer(ctxP, item.q);
      check(item.q + ' → calc direct & skipWeb', rp.source === 'calc' && rp.skipWeb === true, 'src=' + rp.source);
      check(item.q + ' → exact orbital range', item.re.test(rp.answer), rp.answer);
    }
    check('rejects Wikipedia disambiguation page without (disambiguation) suffix', llm.verifyArticleIsAstronomy('Mercury', 'Mercury most commonly refers to:\nMercury (planet), the first planet from the Sun\nMercury (element), a chemical element') === false);
  }

  // Ensure unmatched aspect on a KB body never pretends to be a confident overview
  {
    const ctx = loadEngine();
    const r = await answer(ctx, 'Why does Europa have chaos terrain?');
    check('unmatched aspect on KB entry is NOT conf=0.9/direct=true', r.partial === true || (r.direct === true && /chaos terrain/i.test(r.answer)), 'conf=' + r.confidence + ' direct=' + r.direct + ' partial=' + r.partial + ' A=' + String(r.answer).slice(0, 90));
  }
}

/* --------------------------------------------------------------------- run */

try {
  const before = failures.length;
  await testEngine();
  testLlm();
  testMainStatic();
  await testRegressions();
  void before;
} catch (error) {
  console.error('\nTest harness crashed:', error && error.stack ? error.stack : error);
  failures.push('harness crash: ' + (error && error.message ? error.message : String(error)));
}

console.log('\n============================================');
console.log('Checks passed: ' + passed);
console.log('Checks failed: ' + failures.length);
if (failures.length) {
  for (const failure of failures) console.log(' - ' + failure);
  process.exitCode = 1;
} else {
  console.log('All AI regression checks passed.');
}
