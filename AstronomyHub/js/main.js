(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SITE_BASE = "";
  (function () {
    var el = document.currentScript;
    if (!el) {
      var scripts = document.getElementsByTagName("script");
      for (var i = scripts.length - 1; i >= 0; i--) {
        if (/js\/main\.js(\?|$)/.test(scripts[i].src || "")) {
          el = scripts[i];
          break;
        }
      }
    }
    if (el && el.src) SITE_BASE = el.src.replace(/js\/main\.js(\?.*)?$/, "");
  })();

  function initStarfield() {
    var canvas = document.getElementById("starfield");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0;
    var height = 0;
    var stars = [];
    var shooters = [];
    var nextShooter = 4000 + Math.random() * 6000;
    var running = true;
    var lastTime = 0;

    function buildStars() {
      var count = Math.min(260, Math.round((width * height) / 9000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.3 + 0.3,
          base: Math.random() * 0.55 + 0.15,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.2,
          drift: (Math.random() - 0.5) * 3
        });
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      draw(0);
    }

    function spawnShooter() {
      var startX = Math.random() * width * 0.7 + width * 0.2;
      var startY = Math.random() * height * 0.35;
      var angle = Math.PI * (0.72 + Math.random() * 0.1);
      var speed = 520 + Math.random() * 260;
      shooters.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * -1,
        life: 1
      });
    }

    function draw(time) {
      if (!running) return;
      var dt = lastTime ? Math.min(time - lastTime, 50) : 16;
      lastTime = time;
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < stars.length; i++) {
        var star = stars[i];
        var alpha = star.base;
        if (!reducedMotion) {
          alpha = star.base + Math.sin(time * 0.001 * star.speed + star.phase) * 0.22;
          star.y += star.drift * dt * 0.004;
          if (star.y > height + 2) star.y = -2;
          if (star.y < -2) star.y = height + 2;
        }
        if (alpha < 0.05) alpha = 0.05;
        if (alpha > 0.9) alpha = 0.9;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(214,228,255," + alpha.toFixed(3) + ")";
        ctx.fill();
      }

      if (!reducedMotion) {
        nextShooter -= dt;
        if (nextShooter <= 0) {
          spawnShooter();
          nextShooter = 6000 + Math.random() * 9000;
        }
        for (var j = shooters.length - 1; j >= 0; j--) {
          var s = shooters[j];
          s.x += s.vx * dt * 0.001;
          s.y += s.vy * dt * 0.001;
          s.life -= dt * 0.0012;
          if (s.life <= 0) {
            shooters.splice(j, 1);
            continue;
          }
          var grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.06, s.y - s.vy * 0.06);
          grad.addColorStop(0, "rgba(180,220,255," + (s.life * 0.9).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(180,220,255,0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 0.06, s.y - s.vy * 0.06);
          ctx.stroke();
        }
      }

      requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) {
        lastTime = 0;
        requestAnimationFrame(draw);
      }
    });

    resize();
    requestAnimationFrame(draw);
  }

  function initNav() {
    var current = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    var links = document.querySelectorAll(".site-nav a");
    for (var i = 0; i < links.length; i++) {
      var href = (links[i].getAttribute("href") || "").split("/").pop().toLowerCase();
      if (href === current) links[i].classList.add("active");
    }

    var header = document.querySelector(".site-header");
    var nav = header && header.querySelector(".site-nav");
    var inner = header && header.querySelector(".header-inner");
    if (!header || !nav || !inner || header.querySelector(".nav-toggle")) return;

    header.classList.add("nav-enhanced");
    if (!nav.id) nav.id = "site-nav";

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "nav-toggle";
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", nav.id);
    toggle.innerHTML = '<span class="nav-toggle-box" aria-hidden="true"><span></span><span></span><span></span></span>';
    inner.appendChild(toggle);

    function menuOpen() {
      return header.classList.contains("nav-open");
    }

    function setMenu(open) {
      if (open) header.classList.add("nav-open");
      else header.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    }

    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setMenu(!menuOpen());
    });

    document.addEventListener("click", function (event) {
      if (!menuOpen()) return;
      if (header.contains(event.target)) return;
      setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 720 && menuOpen()) setMenu(false);
    });
  }

  function initTableFit() {
    var wraps = document.querySelectorAll(".table-wrap");
    for (var i = 0; i < wraps.length; i++) {
      var table = wraps[i].querySelector("table");
      if (!table) continue;
      var firstRow = table.querySelector("tr");
      if (!firstRow) continue;
      var cols = firstRow.querySelectorAll("th, td").length;
      if (cols > 0 && cols <= 2) table.classList.add("table-fit");
    }
  }

  function initTopicFilter() {
    var grid = document.getElementById("topic-grid");
    if (!grid) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll(".topic-card"));
    var input = document.getElementById("topic-search");
    var emptyState = document.getElementById("no-results");
    var resultCount = document.getElementById("result-count");
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
    var activeCategory = "all";
    var total = cards.length;

    function normalize(text) {
      return (text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    }

    var entries = cards.map(function (card, order) {
      var titleEl = card.querySelector("h3");
      var title = normalize(titleEl ? titleEl.textContent : "");
      var keywords = normalize(card.getAttribute("data-keywords") || "");
      var bodyClone = card.cloneNode(true);
      var strip = bodyClone.querySelectorAll("h3, .tag, .card-link");
      for (var i = 0; i < strip.length; i++) {
        if (strip[i].parentNode) strip[i].parentNode.removeChild(strip[i]);
      }
      var body = normalize(bodyClone.textContent || "");
      return {
        el: card,
        html: card.innerHTML,
        order: order,
        title: title,
        titleCompact: title.replace(/ /g, ""),
        keywords: keywords,
        keywordsCompact: keywords.replace(/ /g, ""),
        body: body,
        bodyCompact: body.replace(/ /g, "")
      };
    });

    function parseQuery(query) {
      var normalized = normalize(query);
      if (!normalized) return [];
      var seen = {};
      return normalized.split(" ").filter(function (term) {
        if (!term || seen[term]) return false;
        seen[term] = true;
        return true;
      });
    }

    function fieldHit(field, fieldCompact, term) {
      return field.indexOf(term) !== -1 || fieldCompact.indexOf(term) !== -1;
    }

    function scoreEntry(entry, terms) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var term = terms[i];
        var hit = 0;
        if (fieldHit(entry.title, entry.titleCompact, term)) hit += 5;
        if (fieldHit(entry.keywords, entry.keywordsCompact, term)) hit += 3;
        if (fieldHit(entry.body, entry.bodyCompact, term)) hit += 1;
        if (hit === 0) return -1;
        score += hit;
      }
      return score;
    }

    function escapeRegExp(text) {
      return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function highlightMatches(cardEl, terms) {
      if (!terms.length) return;
      var pattern = new RegExp("(" + terms.map(escapeRegExp).join("|") + ")", "gi");
      var walker = document.createTreeWalker(cardEl, NodeFilter.SHOW_TEXT, null, false);
      var textNodes = [];
      var node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.trim()) textNodes.push(node);
      }

      textNodes.forEach(function (textNode) {
        var value = textNode.nodeValue;
        pattern.lastIndex = 0;
        if (!pattern.test(value)) return;
        pattern.lastIndex = 0;
        var frag = document.createDocumentFragment();
        var lastIndex = 0;
        var match;
        while ((match = pattern.exec(value)) !== null) {
          if (match.index > lastIndex) {
            frag.appendChild(document.createTextNode(value.slice(lastIndex, match.index)));
          }
          var mark = document.createElement("mark");
          mark.textContent = match[0];
          frag.appendChild(mark);
          lastIndex = match.index + match[0].length;
          if (match[0].length === 0) pattern.lastIndex++;
        }
        if (lastIndex < value.length) {
          frag.appendChild(document.createTextNode(value.slice(lastIndex)));
        }
        textNode.parentNode.replaceChild(frag, textNode);
      });
    }

    function applyFilters() {
      var query = input ? input.value.trim() : "";
      var terms = parseQuery(query);
      var visible = [];

      entries.forEach(function (entry) {
        entry.el.innerHTML = entry.html;
        var category = entry.el.getAttribute("data-category") || "";
        var matchesCategory = activeCategory === "all" || category === activeCategory;
        var score = matchesCategory ? (terms.length ? scoreEntry(entry, terms) : 0) : -1;
        var show = score >= 0;

        entry.el.style.display = show ? "" : "none";
        if (show) {
          visible.push({ entry: entry, score: score });
          if (terms.length) highlightMatches(entry.el, terms);
        }
      });

      visible.sort(function (a, b) {
        return b.score - a.score || a.entry.order - b.entry.order;
      });

      visible.forEach(function (result) {
        grid.appendChild(result.entry.el);
      });

      if (emptyState) {
        var isEmpty = visible.length === 0 && (terms.length > 0 || activeCategory !== "all");
        if (isEmpty) {
          emptyState.textContent = terms.length
            ? "No topics match \u201c" + query + "\u201d. Try a different word \u2014 like \u201cgalaxy\u201d, \u201cMars\u201d or \u201ctelescope\u201d."
            : "No topics in this category.";
        }
        emptyState.classList.toggle("show", isEmpty);
      }

      if (resultCount) {
        if (terms.length && visible.length > 0) {
          resultCount.textContent = visible.length + " of " + total + " topics match \u201c" + query + "\u201d";
        } else if (!terms.length && activeCategory !== "all") {
          resultCount.textContent = "Showing " + visible.length + " of " + total + " topics";
        } else {
          resultCount.textContent = "";
        }
      }
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        activeCategory = button.getAttribute("data-filter") || "all";
        buttons.forEach(function (other) {
          var isActive = other === button;
          other.classList.toggle("is-active", isActive);
          other.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
        applyFilters();
      });
    });

    if (input) input.addEventListener("input", applyFilters);

    document.addEventListener("keydown", function (event) {
      var target = event.target;
      var tag = target && target.tagName ? target.tagName.toLowerCase() : "";
      var typing = tag === "input" || tag === "textarea" || tag === "select" || (target && target.isContentEditable);
      var isSlash = event.key === "/" && !typing;
      var isShortcut = (event.ctrlKey || event.metaKey) && !event.altKey && (event.key === "k" || event.key === "K");

      if (input && (isSlash || isShortcut)) {
        event.preventDefault();
        input.focus();
        input.select();
      } else if (input && event.key === "Escape" && target === input) {
        input.value = "";
        applyFilters();
        input.blur();
      }
    });
  }

  function initFactRotator() {
    var factText = document.getElementById("fact-text");
    if (!factText) return;

    var facts = [
      "The Sun contains 99.86% of all the mass in the Solar System. Everything else â€” planets, moons, asteroids and comets â€” makes up just 0.14%.",
      "A day on Venus lasts about 243 Earth days, which is longer than a year on Venus (about 225 Earth days). Venus also spins backwards.",
      "There are more stars in the observable universe than grains of sand on every beach on Earth â€” an estimated 10Â²Â² to 10Â²â´ stars.",
      "Neutron stars are so dense that a single teaspoon of their material would weigh billions of tonnes on Earth.",
      "Light from the Sun takes about 8 minutes and 20 seconds to reach Earth, so you always see the Sun as it was 8 minutes ago.",
      "Saturn's average density is lower than water's. Given a bathtub large enough, the planet would float.",
      "The observable universe is about 93 billion light-years across, even though it is only 13.8 billion years old.",
      "Olympus Mons on Mars is the tallest volcano in the Solar System â€” roughly 22 km high, about two and a half times the height of Mount Everest.",
      "Footprints left by Apollo astronauts on the Moon could survive for millions of years, because there is no wind or rain to erase them.",
      "Jupiter is more massive than all the other planets in the Solar System combined â€” by about two and a half times.",
      "The Boomerang Nebula, at roughly one degree above absolute zero, is the coldest known natural place in the universe â€” colder than empty space itself.",
      "A year on Neptune lasts about 165 Earth years. It has completed just one orbit of the Sun since its discovery in 1846.",
      "The Andromeda Galaxy is approaching the Milky Way at about 110 km per second and will merge with it in roughly 4 to 5 billion years.",
      "Sound cannot travel through space because there is no medium for it to travel through â€” space is a near-perfect vacuum.",
      "Every second, the Sun converts about 600 million tonnes of hydrogen into helium, turning roughly 4 million tonnes of matter into pure energy.",
      "Some exoplanets may have clouds of vaporised rock, and one â€” WASP-76b â€” is thought to rain molten iron on its night side.",
      "Our Solar System orbits the centre of the Milky Way once every 225 to 250 million years â€” one 'galactic year'.",
      "The first confirmed exoplanets were discovered in 1992 orbiting a pulsar, a spinning neutron star â€” the leftover core of a dead star."
    ];

    var factButton = document.getElementById("fact-btn");
    var lastIndex = -1;

    function showNextFact() {
      var index = Math.floor(Math.random() * facts.length);
      if (facts.length > 1) {
        while (index === lastIndex) index = Math.floor(Math.random() * facts.length);
      }
      lastIndex = index;
      factText.textContent = facts[index];
    }

    showNextFact();
    if (factButton) factButton.addEventListener("click", showNextFact);
  }

  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || reducedMotion) {
      items.forEach(function (item) {
        item.classList.add("visible");
      });
      return;
    }

    items.forEach(function (item) {
      item.classList.add("pre-reveal");
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          entry.target.classList.remove("pre-reveal");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  function initAstroChat() {
    if (document.querySelector(".chat-fab")) return;

    var MAX_HISTORY = 16;

    var PROVIDERS = {
      builtin: {
        label: "Astro",
        company: "AstronomyHub",
        status: "Astro \u00b7 built-in \u00b7 no key",
        busyStatus: "Astro is thinking on your device\u2026",
        noKey: true,
        keyLabel: "",
        placeholder: "",
        keyPrefixes: [],
        keyPrefixHint: "",
        keyUrl: "",
        keyLink: "",
        defaultModel: "astro-ai-2026.12",
        models: [],
        supportsSearch: true,
        blurb: "Runs entirely in your browser: no API key, no AI cloud service. The on-device model reads this whole site and checks Wikipedia before answering."
      },
      gemini: {
        label: "Gemini",
        company: "Google",
        status: "Gemini \u00b7 live web search",
        busyStatus: "Gemini is thinking\u2026",
        keyLabel: "Gemini API key",
        placeholder: "Paste the key from AI Studio",
        keyPrefixes: [],
        keyPrefixHint: "",
        keyUrl: "https://aistudio.google.com/apikey",
        keyLink: "Get an API key from Google AI Studio",
        defaultModel: "gemini-4-hydrogen",
        models: [
          { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen (recommended)" },
          { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (fastest, cheapest)" },
          { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (workhorse)" },
          { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash" },
          { id: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash-Lite" },
          { id: "gemini-4-neon", label: "Gemini 4 Neon (verified accounts)" },
          { id: "gemini-4-carbon", label: "Gemini 4 Carbon (verified accounts)" },
          { id: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro (preview)" },
          { id: "gemini-3-flash-preview", label: "Gemini 3 Flash (preview)" }
        ],
        supportsSearch: true,
        supportsModelList: true,
        blurb: "Google's model lineup changes often and newer keys may not include older models. Click \u201cLoad models from Google\u201d to list exactly what your key supports."
      },
      openai: {
        label: "ChatGPT",
        company: "OpenAI",
        status: "ChatGPT \u00b7 OpenAI API",
        busyStatus: "ChatGPT is thinking\u2026",
        keyLabel: "OpenAI API key",
        placeholder: "sk-\u2026",
        keyPrefixes: ["sk-"],
        keyPrefixHint: "sk-",
        keyUrl: "https://platform.openai.com/api-keys",
        keyLink: "Create a key on the OpenAI platform",
        defaultModel: "gpt-6.2-sol",
        models: [
          { id: "gpt-6.2-sol", label: "GPT-6.2 Sol (balanced, recommended)" },
          { id: "gpt-6.3-astra", label: "GPT-6.3 Astra (flagship)" },
          { id: "gpt-6.1-terra", label: "GPT-6.1 Terra (fast)" },
          { id: "gpt-6-luna", label: "GPT-6 Luna (cheapest)" }
        ],
        supportsSearch: false,
        blurb: "ChatGPT answers from model knowledge; OpenAI API usage may require billing or credits, and live web search is available with Gemini."
      },
      anthropic: {
        label: "Claude",
        company: "Anthropic",
        status: "Claude \u00b7 Anthropic API",
        busyStatus: "Claude is thinking\u2026",
        keyLabel: "Anthropic API key",
        placeholder: "sk-ant-\u2026",
        keyPrefixes: ["sk-ant-"],
        keyPrefixHint: "sk-ant-",
        keyUrl: "https://console.anthropic.com/settings/keys",
        keyLink: "Create a key in the Anthropic Console",
        defaultModel: "claude-sonnet-5-5",
        models: [
          { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (recommended)" },
          { id: "claude-opus-5-5", label: "Claude Opus 5.5 (highest quality)" },
          { id: "claude-fable-5-2", label: "Claude Fable 5.2 (deep reasoning)" },
          { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (fastest, cheapest)" }
        ],
        supportsSearch: false,
        blurb: "Claude answers from model knowledge; Anthropic API usage may require billing or credits, and live web search is available with Gemini."
      }
    };

    var MODEL_MIGRATIONS = {
      gemini: {
        "gemini-2.5-pro": "gemini-3.8-flash",
        "gemini-2.5-flash": "gemini-3.5-flash-lite",
        "gemini-2.5-flash-lite": "gemini-3.5-flash-lite",
        "gemini-2.5-pro-preview-03-25": "gemini-3.8-flash",
        "gemini-2.5-pro-preview-06-05": "gemini-3.8-flash",
        "gemini-2.5-flash-preview-04-17": "gemini-3.5-flash-lite",
        "gemini-2.5-flash-preview-05-20": "gemini-3.5-flash-lite",
        "gemini-2.5-flash-lite-preview-06-17": "gemini-3.5-flash-lite",
        "gemini-2.0-flash": "gemini-3.5-flash-lite",
        "gemini-2.0-flash-lite": "gemini-3.5-flash-lite",
        "gemini-2.0-flash-exp": "gemini-3.5-flash-lite",
        "gemini-1.5-flash": "gemini-3.5-flash-lite",
        "gemini-1.5-flash-8b": "gemini-3.5-flash-lite",
        "gemini-1.5-pro": "gemini-3.8-flash",
        "gemini-1.0-pro": "gemini-3.5-flash-lite",
        "gemini-3.7-flash": "gemini-3.8-flash",
        "gemini-3.5-flash": "gemini-3.6-flash",
        "gemini-3-pro-preview": "gemini-3.1-pro-preview",
        "gemini-3.1-flash-lite-preview": "gemini-3.1-flash-lite",
        "gemini-4-argon": "gemini-4-carbon"
      },
      openai: {
        "gpt-4.1": "gpt-6.2-sol",
        "gpt-4.1-mini": "gpt-6-luna",
        "gpt-4.1-nano": "gpt-6-luna",
        "gpt-4o": "gpt-6.2-sol",
        "gpt-4o-mini": "gpt-6-luna",
        "gpt-5.2": "gpt-6.2-sol",
        "gpt-5.4-mini": "gpt-6.1-terra"
      },
      anthropic: {
        "claude-3-5-haiku-20241022": "claude-haiku-5-5",
        "claude-3-5-haiku-latest": "claude-haiku-5-5",
        "claude-3-5-sonnet-20241022": "claude-sonnet-5-5",
        "claude-3-5-sonnet-latest": "claude-sonnet-5-5",
        "claude-3-7-sonnet-20250219": "claude-sonnet-5-5",
        "claude-3-7-sonnet-latest": "claude-sonnet-5-5",
        "claude-sonnet-4-20250514": "claude-sonnet-5-5",
        "claude-sonnet-4-5": "claude-sonnet-5-5",
        "claude-sonnet-4-5-20250929": "claude-sonnet-5-5",
        "claude-opus-4-1": "claude-opus-5-5",
        "claude-opus-4-1-20250805": "claude-opus-5-5"
      }
    };

    var PROVIDER_ORDER = ["builtin", "gemini", "openai", "anthropic"];
    var providerId = readProviderId();
    var provider = PROVIDERS[providerId];

    var SUGGESTIONS = [
      "Tell me about Europa",
      "How far is TRAPPIST-1e?",
      "Did Artemis II fly?",
      "What is a black hole?"
    ];

    var BUILTIN_GREETING = "Hey! I'm Astro, your space guide. Ask me anything about the cosmos \u2014 planets, black holes, missions, whatever you're curious about \u2014 and I'll look it up on Wikipedia as I answer.";

    var history = [];
    var inFlight = false;
    var els = {};

    function storageGet(name) {
      try {
        return window.localStorage.getItem(name) || "";
      } catch (e) {
        return "";
      }
    }

    function storageSet(name, value) {
      try {
        if (value) window.localStorage.setItem(name, value);
        else window.localStorage.removeItem(name);
      } catch (e) { /* storage unavailable */ }
    }

    var ONDEVICE_FLAG = "astrohub.ai-ondevice";
    var ONDEVICE_MODEL = "astrohub.ai-ondevice-model";
    var astroLLMScriptPromise = null;
    var onDeviceSupport = null;
    var pendingTyping = null;

    function ensureAstroLLM() {
      if (window.AstroLLM) return Promise.resolve(window.AstroLLM);
      if (astroLLMScriptPromise) return astroLLMScriptPromise;
      astroLLMScriptPromise = new Promise(function (resolve, reject) {
        var el = document.createElement("script");
        el.src = SITE_BASE + "js/astro-llm.js";
        el.async = true;
        el.onload = function () {
          if (window.AstroLLM) resolve(window.AstroLLM);
          else reject(new Error("The on-device AI script did not initialise."));
        };
        el.onerror = function () {
          reject(new Error("Could not load the on-device AI script."));
        };
        document.head.appendChild(el);
      });
      astroLLMScriptPromise.catch(function () {
        astroLLMScriptPromise = null;
      });
      return astroLLMScriptPromise;
    }

    function readOnDeviceFlag() {
      return storageGet(ONDEVICE_FLAG) === "1";
    }

    function writeOnDeviceFlag(enabled) {
      storageSet(ONDEVICE_FLAG, enabled ? "1" : "");
    }

    function readOnDeviceModel() {
      var saved = storageGet(ONDEVICE_MODEL);
      if (saved) return saved;
      if (!window.AstroLLM) return "";
      if (typeof window.AstroLLM.recommendModel === "function") return window.AstroLLM.recommendModel();
      return window.AstroLLM.defaultModel;
    }

    function storeOnDeviceModel(modelId) {
      if (modelId) storageSet(ONDEVICE_MODEL, modelId);
    }

    function onDeviceReady() {
      return !!(window.AstroLLM && window.AstroLLM.isReady());
    }

    function onDeviceStatusText() {
      if (!readOnDeviceFlag()) return "Astro \u00b7 built-in \u00b7 no key";
      if (!window.AstroLLM) return "Astro \u00b7 on-device AI";
      var status = window.AstroLLM.status();
      if (status.status === "loading") {
        return "Astro \u00b7 preparing model " + Math.round((status.progress || 0) * 100) + "%";
      }
      if (status.status === "ready") {
        var model = null;
        var models = window.AstroLLM.models || [];
        for (var i = 0; i < models.length; i++) {
          if (models[i].id === status.modelId) model = models[i];
        }
        return "Astro \u00b7 on-device AI" + (model ? " \u00b7 " + model.label : "");
      }
      if (status.status === "error") return "Astro \u00b7 on-device AI unavailable";
      return "Astro \u00b7 on-device AI \u00b7 idle";
    }

    function readProviderId() {
      var saved = storageGet("astrohub.ai-provider");
      if (saved && PROVIDERS[saved] && (PROVIDERS[saved].noKey || readKey(saved))) return saved;
      return "builtin";
    }

    function readKey(id) {
      var value = storageGet("astrohub.ai-key-" + id);
      if (!value && id === "gemini") value = storageGet("astrohub.gemini-key");
      return value;
    }

    function providerReady(id) {
      return !!(PROVIDERS[id] && (PROVIDERS[id].noKey || readKey(id)));
    }

    function matchesKeyPrefix(id, value) {
      var prefixes = PROVIDERS[id].keyPrefixes || [];
      if (!prefixes.length) return true;
      for (var i = 0; i < prefixes.length; i++) {
        if (String(value).indexOf(prefixes[i]) === 0) return true;
      }
      return false;
    }

    function storeKey(id, value) {
      storageSet("astrohub.ai-key-" + id, value);
      if (id === "gemini" && !value) storageSet("astrohub.gemini-key", "");
    }

    function readModel(id) {
      var saved = storageGet("astrohub.ai-model-" + id);
      var migrations = MODEL_MIGRATIONS[id] || {};
      if (saved && migrations[saved]) {
        saved = migrations[saved];
        storageSet("astrohub.ai-model-" + id, saved);
      }
      return saved || PROVIDERS[id].defaultModel;
    }

    function storeModel(id, value) {
      storageSet("astrohub.ai-model-" + id, value);
    }

    function modelLabel(id, modelId) {
      var models = PROVIDERS[id].models || [];
      for (var i = 0; i < models.length; i++) {
        if (models[i].id === modelId) return models[i].label.replace(/\s*\(.*\)$/, "");
      }
      if (id === "gemini") {
        var cached = readCachedModels();
        for (var j = 0; j < cached.length; j++) {
          if (cached[j].id === modelId) return String(cached[j].label || modelId).replace(/\s*\(.*\)$/, "");
        }
      }
      return modelId;
    }

    var GEMINI_MODELS_CACHE = "astrohub.ai-models-gemini";

    function readCachedModels() {
      try {
        var raw = storageGet(GEMINI_MODELS_CACHE);
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.models)) return [];
        return parsed.models.filter(function (model) {
          return model && typeof model.id === "string" && model.id;
        }).map(function (model) {
          return { id: model.id, label: model.label || model.id };
        });
      } catch (e) {
        return [];
      }
    }

    function storeCachedModels(models) {
      try {
        window.localStorage.setItem(GEMINI_MODELS_CACHE, JSON.stringify({ fetchedAt: Date.now(), models: models }));
      } catch (e) { /* storage unavailable */ }
    }

    function mergeModels(base, extra, savedModel) {
      var list = [];
      var seen = {};
      function add(model) {
        if (!model || !model.id || seen[model.id]) return;
        seen[model.id] = true;
        list.push({ id: model.id, label: model.label || model.id });
      }
      (base || []).forEach(add);
      (extra || []).forEach(add);
      if (savedModel && !seen[savedModel]) list.unshift({ id: savedModel, label: savedModel + " (current)" });
      return list;
    }

    function fetchGeminiModels(key) {
      var url = "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000&key=" + encodeURIComponent(key);
      return requestJson(url, { method: "GET" }, 30000).then(function (data) {
        var models = (data && Array.isArray(data.models) ? data.models : []).filter(function (model) {
          var methods = model && model.supportedGenerationMethods;
          var name = String(model && model.name || "");
          if (!Array.isArray(methods) || methods.indexOf("generateContent") === -1) return false;
          var shortName = name.replace(/^models\//, "");
          if (!/^gemini-(\d+(\.\d+)?-|flash|pro)/i.test(shortName)) return false;
          return !/image|tts|audio|live|omni|transcrib|nano-banana|embedding|robotics|computer-use|decision|deep-research|antigravity|genie|veo|imagen/i.test(shortName);
        }).map(function (model) {
          var id = String(model.name || "").replace(/^models\//, "");
          var display = model.displayName || id;
          return { id: id, label: display === id ? id : display + " (" + id + ")" };
        });
        models.sort(function (a, b) { return a.id.localeCompare(b.id); });
        return models;
      });
    }

    function systemPrompt(withSearch) {
      var date = new Date().toISOString().slice(0, 10);
      var searchEnabled = withSearch !== false && provider.supportsSearch;
      var search = searchEnabled
        ? " Always use the Google Search tool to ground answers in current, factual information \u2014 especially for missions, discoveries, records, dates and anything recent."
        : " There is no live web search in this session: rely on established knowledge, say when recent facts may have changed, and never invent citations.";
      return "You are Astro, the astronomy guide built into AstronomyHub. Answer questions about astronomy, space science, spaceflight and closely related physics. If a question is not about space, briefly say that's outside your orbit and invite an astronomy question." + search + " Be accurate, concise and friendly: aim for under 180 words unless the user asks for more detail. Use short paragraphs or bullet points. Clearly flag uncertainty and speculative topics (warp drives, the multiverse and similar are not confirmed). Never invent missions, dates, numbers or citations. Today's date is " + date + ".";
    }

    function escapeHtml(text) {
      return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function renderInline(text) {
      var codes = [];
      var links = [];
      var html = escapeHtml(text);
      html = html.replace(/`([^`\n]+)`/g, function (match, code) {
        codes.push(code);
        return "\u0000C" + (codes.length - 1) + "\u0000";
      });
      html = html.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, function (match, label, url) {
        links.push('<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + "</a>");
        return "\u0000L" + (links.length - 1) + "\u0000";
      });
      html = html.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
      html = html.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
      html = html.replace(/(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g, "$1<em>$2</em>");
      html = html.replace(/(https?:\/\/[^\s<]+)/g, function (url) {
        var trailing = "";
        var clean = url.replace(/[),.;:!?]+$/, function (match) {
          trailing = match;
          return "";
        });
        return '<a href="' + clean + '" target="_blank" rel="noopener noreferrer">' + clean + "</a>" + trailing;
      });
      html = html.replace(/\u0000C(\d+)\u0000/g, function (match, index) {
        return "<code>" + codes[+index] + "</code>";
      });
      html = html.replace(/\u0000L(\d+)\u0000/g, function (match, index) {
        return links[+index];
      });
      return html;
    }

    function renderRich(text) {
      var source = String(text == null ? "" : text).replace(/\r\n?/g, "\n");
      if (!source.trim()) return "";
      var lines = source.split("\n");
      var out = [];
      var para = [];
      var list = null;
      var quote = [];
      var code = null;

      function flushPara() {
        if (!para.length) return;
        out.push("<p>" + para.map(renderInline).join("<br>") + "</p>");
        para = [];
      }
      function flushList() {
        if (!list) return;
        out.push("<" + list.tag + ">" + list.items.map(function (item) {
          return "<li>" + renderInline(item) + "</li>";
        }).join("") + "</" + list.tag + ">");
        list = null;
      }
      function flushQuote() {
        if (!quote.length) return;
        out.push("<blockquote>" + quote.map(renderInline).join("<br>") + "</blockquote>");
        quote = [];
      }
      function flushAll() {
        flushPara();
        flushList();
        flushQuote();
      }

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (code) {
          if (/^\s*```/.test(line)) {
            out.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>");
            code = null;
          } else {
            code.push(line);
          }
          continue;
        }
        if (/^\s*```/.test(line)) {
          flushAll();
          code = [];
          continue;
        }
        if (!line.trim()) {
          flushAll();
          continue;
        }
        var heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
        if (heading) {
          flushAll();
          var tag = heading[1].length <= 2 ? "h4" : "h5";
          out.push("<" + tag + ">" + renderInline(heading[2]) + "</" + tag + ">");
          continue;
        }
        if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
          flushAll();
          out.push("<hr>");
          continue;
        }
        var q = line.match(/^\s{0,3}>\s?(.*)$/);
        if (q) {
          flushPara();
          flushList();
          quote.push(q[1]);
          continue;
        }
        var ul = line.match(/^\s{0,3}[-*\u2022+]\s+(.*)$/);
        var ol = line.match(/^\s{0,3}(\d{1,3})[.)]\s+(.*)$/);
        if (ul || ol) {
          flushPara();
          flushQuote();
          var listTag = ul ? "ul" : "ol";
          if (!list || list.tag !== listTag) {
            flushList();
            list = { tag: listTag, items: [] };
          }
          list.items.push(ul ? ul[1] : ol[2]);
          continue;
        }
        if (list && /^\s{2,}\S/.test(line)) {
          list.items[list.items.length - 1] += " " + line.trim();
          continue;
        }
        if (list) flushList();
        if (quote.length) flushQuote();
        para.push(line);
      }
      if (code) out.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>");
      flushAll();
      return out.join("");
    }

    function scrollLog() {
      if (!els.log) return;
      els.log.scrollTop = els.log.scrollHeight;
    }

    function domainOf(uri) {
      try {
        return new URL(uri).hostname.replace(/^www\./, "");
      } catch (e) {
        return uri;
      }
    }

    function buildSources(chunks) {
      var seen = {};
      var list = [];
      for (var i = 0; i < chunks.length && list.length < 5; i++) {
        var web = chunks[i] && chunks[i].web;
        if (!web || !web.uri || seen[web.uri]) continue;
        seen[web.uri] = true;
        list.push({ uri: web.uri, title: web.title || domainOf(web.uri) });
      }
      if (!list.length) return null;

      var wrap = document.createElement("div");
      wrap.className = "chat-sources";
      list.forEach(function (source) {
        var link = document.createElement("a");
        link.className = "chat-source";
        link.href = source.uri;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        var label = document.createElement("span");
        label.textContent = source.title;
        link.appendChild(label);
        wrap.appendChild(link);
      });
      return wrap;
    }

    function buildSuggestions(list) {
      var questions = Array.isArray(list) && list.length ? list : SUGGESTIONS;
      var wrap = document.createElement("div");
      wrap.className = "chat-suggest";
      questions.forEach(function (question) {
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = question;
        button.addEventListener("click", function () {
          sendQuestion(question);
        });
        wrap.appendChild(button);
      });
      return wrap;
    }

    function buildActions(actions) {
      var wrap = document.createElement("div");
      wrap.className = "chat-suggest";
      actions.forEach(function (action) {
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = action.label;
        button.addEventListener("click", function () {
          if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
          action.onClick();
        });
        wrap.appendChild(button);
      });
      return wrap;
    }

    function decorateRow(row, opts) {
      opts = opts || {};
      if (opts.note) {
        var note = document.createElement("div");
        note.className = "chat-note";
        note.textContent = opts.note;
        row.appendChild(note);
      }

      if (opts.sources && opts.sources.length) {
        var sources = buildSources(opts.sources);
        if (sources) row.appendChild(sources);
      }

      if (opts.actions && opts.actions.length) row.appendChild(buildActions(opts.actions));
      if (opts.suggestions) row.appendChild(buildSuggestions(opts.suggestions === true ? null : opts.suggestions));
      scrollLog();
      return row;
    }

    function addMessage(role, text, opts) {
      opts = opts || {};
      var row = document.createElement("div");
      row.className = "chat-msg " + role;

      var bubble = document.createElement("div");
      bubble.className = "bubble" + (opts.error ? " chat-error" : "") + (opts.streaming ? " streaming" : "");
      if (role === "bot") {
        bubble.innerHTML = renderRich(text);
      } else {
        bubble.textContent = text;
      }
      row.appendChild(bubble);

      decorateRow(row, opts);
      els.log.appendChild(row);
      scrollLog();
      return row;
    }

    function stripUnclosedMarkers(text) {
      var out = String(text || "");
      ["**", "__", "`"].forEach(function (marker) {
        var parts = out.split(marker);
        if (parts.length % 2 === 0) {
          out = parts.slice(0, -1).join(marker) + parts[parts.length - 1];
        }
      });
      return out;
    }

    function paintStreaming(bubble, text, streaming) {
      bubble.innerHTML = renderRich(streaming ? stripUnclosedMarkers(text) : text);
      if (!streaming) {
        bubble.classList.remove("streaming");
        return;
      }
      bubble.classList.add("streaming");
      var blocks = bubble.querySelectorAll("p, li, h4, h5, blockquote, pre");
      var host = blocks.length ? blocks[blocks.length - 1] : bubble;
      if (host.tagName === "PRE") host = host.querySelector("code") || host;
      var caret = document.createElement("span");
      caret.className = "chat-caret";
      caret.setAttribute("aria-hidden", "true");
      host.appendChild(caret);
    }

    function splitRevealAtoms(text) {
      var atoms = [];
      var re = /\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/\S+|\s+|[^\s]+/g;
      var match;
      while ((match = re.exec(text))) atoms.push(match[0]);
      return atoms;
    }

    function animateAnswer(bubble, text, onDone) {
      var full = String(text || "");
      var reduce = false;
      try {
        reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      } catch (e) {
        reduce = false;
      }
      var atoms = splitRevealAtoms(full);
      var weights = [];
      var total = 0;
      for (var i = 0; i < atoms.length; i++) {
        total += atoms[i].length;
        weights.push(total);
      }
      var duration = Math.max(900, Math.min(6000, 500 + total * 3.6));
      var startTime = 0;
      var shown = -1;
      var rafId = 0;
      var timerId = 0;
      var finished = false;

      function now() {
        return (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
      }
      function clearTimers() {
        if (rafId && typeof window.cancelAnimationFrame === "function") window.cancelAnimationFrame(rafId);
        if (timerId) clearTimeout(timerId);
        rafId = 0;
        timerId = 0;
      }
      function schedule() {
        if (typeof window.requestAnimationFrame === "function") rafId = window.requestAnimationFrame(step);
        timerId = setTimeout(step, 90);
      }
      function finish() {
        if (finished) return;
        finished = true;
        clearTimers();
        paintStreaming(bubble, full, false);
        scrollLog();
        if (typeof onDone === "function") onDone();
      }
      function step() {
        if (finished) return;
        clearTimers();
        var ratio = Math.min(1, (now() - startTime) / duration);
        if (ratio >= 1) {
          finish();
          return;
        }
        var target = ratio * total;
        var index = 0;
        while (index < atoms.length - 1 && weights[index] <= target) index++;
        if (index > shown) {
          shown = index;
          paintStreaming(bubble, atoms.slice(0, index + 1).join(""), true);
          scrollLog();
        }
        schedule();
      }

      bubble.classList.add("streaming");
      if (reduce || !atoms.length) {
        finish();
        return;
      }
      startTime = now();
      paintStreaming(bubble, "", true);
      schedule();
    }

    function addStreamingMessage(text) {
      var row = document.createElement("div");
      row.className = "chat-msg bot";
      var bubble = document.createElement("div");
      bubble.className = "bubble streaming";
      row.appendChild(bubble);
      els.log.appendChild(row);
      paintStreaming(bubble, text || "", true);
      scrollLog();
      return {
        row: row,
        bubble: bubble,
        update: function (value) {
          paintStreaming(bubble, value || "", true);
          scrollLog();
        },
        finish: function (value) {
          paintStreaming(bubble, value || "", false);
          scrollLog();
        }
      };
    }

    function removePendingTyping() {
      if (pendingTyping) {
        removeTyping(pendingTyping);
        pendingTyping = null;
      }
    }

    function linkActions(links) {
      var actions = [];
      var seen = {};
      (links || []).forEach(function (link) {
        if (!link || !link.href || seen[link.href]) return;
        seen[link.href] = true;
        actions.push({
          label: link.label || "Open related guide",
          onClick: function () { window.location.href = link.href; }
        });
      });
      return actions;
    }

    function addTyping() {
      var row = document.createElement("div");
      row.className = "chat-msg bot chat-typing";
      row.innerHTML = '<div class="bubble"><span></span><span></span><span></span></div>';
      els.log.appendChild(row);
      scrollLog();
      return row;
    }

    function removeTyping(row) {
      if (row && row.parentNode) row.parentNode.removeChild(row);
    }

    function setStatus(text) {
      if (els.status) els.status.textContent = text;
    }

    function setBusy(busy) {
      if (els.input) els.input.disabled = busy;
      if (els.send) els.send.disabled = busy;
      if (els.providerButtons) {
        els.providerButtons.forEach(function (button) { button.disabled = busy; });
      }
      if (els.keyBtn) els.keyBtn.disabled = busy;
      if (els.newBtn) els.newBtn.disabled = busy;
      setStatus(busy ? provider.busyStatus : (provider.noKey ? onDeviceStatusText() : provider.status));
    }

    function greetingText() {
      if (provider.noKey) return BUILTIN_GREETING;
      return "Hi! I'm Astro, your astronomy guide. You're using " + provider.label + ". Ask me anything about space \u2014 planets, black holes, missions, cosmology." +
        (provider.supportsSearch ? " Live web search is available with Gemini." : "");
    }

    function showGreeting() {
      var opts = { suggestions: true };
      if (provider.noKey && !onDeviceReady()) {
        opts.actions = [{
          label: readOnDeviceFlag() ? "On-device AI settings" : "Enable on-device AI",
          onClick: function () { showSetup(); }
        }];
      }
      addMessage("bot", greetingText(), opts);
    }

    function onDeviceProgress(status) {
      paintOnDeviceProgress(status);
      if (status.status === "loading") {
        setStatus("Astro \u00b7 preparing model " + Math.round((status.progress || 0) * 100) + "%");
      } else if (status.status === "ready") {
        setStatus(onDeviceStatusText());
        if (els.providerButtons) {
          els.providerButtons.forEach(function (button) {
            if (button.getAttribute("data-provider") === "builtin") {
              button.title = onDeviceStatusText();
            }
          });
        }
      } else if (status.status === "error") {
        setStatus("Astro \u00b7 built-in \u00b7 no key");
      }
    }

    function paintOnDeviceProgress(status) {
      var card = els.log ? els.log.querySelector(".chat-setup") : null;
      if (!card) return;
      var bar = card.querySelector(".chat-progress");
      var fill = card.querySelector(".chat-progress-fill");
      var label = card.querySelector(".chat-progress-label");
      if (!bar || !fill || !label) return;
      var loading = !!status && status.status === "loading";
      bar.hidden = !loading;
      label.hidden = !loading;
      if (loading) {
        fill.style.width = Math.round((status.progress || 0) * 100) + "%";
        label.textContent = status.message || "Loading the on-device model\u2026";
      }
    }

    function startOnDevice(modelId, card) {
      ensureAstroLLM().then(function (llm) {
        return llm.detect().then(function (support) {
          if (!support.supported) {
            var warning = card.querySelector(".chat-key-warning");
            if (warning) warning.textContent = support.reason;
            writeOnDeviceFlag(false);
            return;
          }
          storeOnDeviceModel(modelId);
          writeOnDeviceFlag(true);
          var saveButton = card.querySelector(".chat-key-save");
          if (saveButton) {
            saveButton.disabled = true;
            saveButton.textContent = "Preparing\u2026";
          }
          var removeButton = card.querySelector(".chat-key-refresh");
          if (removeButton) removeButton.disabled = true;
          setStatus("Astro \u00b7 preparing model 0%");
          return llm.load(modelId, { onProgress: onDeviceProgress }).then(function () {
            setStatus(onDeviceStatusText());
            updateProviderUI();
            if (card.parentNode) card.parentNode.removeChild(card);
            function modelLabelFor(id) {
              var found = "";
              (llm.models || []).forEach(function (model) {
                if (model.id === id) found = model.label;
              });
              return found;
            }
            var label = modelLabelFor(modelId) || modelLabelFor(llm.status().resolvedModelId) || "the on-device model";
            addMessage("bot", "On-device AI is ready with **" + label + "**. Answers now run locally in your browser, and Wikipedia is checked for every question before the model replies.", { suggestions: true });
            if (els.input) els.input.focus();
          });
        });
      }).catch(function (error) {
        writeOnDeviceFlag(false);
        setStatus(onDeviceStatusText());
        var warning = card.querySelector(".chat-key-warning");
        if (warning) {
          warning.hidden = false;
          warning.textContent = "The on-device model could not start: " +
            ((error && error.message) || "unknown error") + " You can keep using instant mode.";
        }
        var saveButton = card.querySelector(".chat-key-save");
        if (saveButton) {
          saveButton.disabled = false;
          saveButton.textContent = "Try again";
        }
        var removeButton = card.querySelector(".chat-key-refresh");
        if (removeButton) removeButton.disabled = false;
        paintOnDeviceProgress({ status: "idle" });
      });
    }

    function showSetup() {
      var existing = els.log.querySelector(".chat-setup");
      if (existing) existing.parentNode.removeChild(existing);

      if (provider.noKey) {
        if (els.compose) els.compose.style.display = "";
        var info = document.createElement("div");
        info.className = "chat-setup";
        info.innerHTML =
          "<p><strong>Astro \u2014 astronomy AI with no API key</strong></p>" +
          "<p><strong>Instant mode</strong> answers from this site's knowledge base and full catalogs, and checks Wikipedia live so every answer is sourced. " +
          "<strong>On-device AI</strong> adds a small language model that runs inside your browser, reads every topic, mission and telescope page on AstronomyHub, and reads Wikipedia before writing its answer.</p>" +
          "<label for=\"chat-llm-model\">On-device model</label>" +
          "<select id=\"chat-llm-model\" class=\"chat-model-input\"></select>" +
          "<p class=\"chat-setup-note chat-llm-hint\"></p>" +
          "<button type=\"button\" class=\"chat-key-save\">Enable on-device AI</button>" +
          "<button type=\"button\" class=\"chat-key-refresh\">Keep instant mode</button>" +
          "<div class=\"chat-progress\" hidden><div class=\"chat-progress-fill\"></div></div>" +
          "<p class=\"chat-progress-label\" hidden></p>" +
          "<p class=\"chat-key-warning\" style=\"display:none\"></p>" +
          "<p class=\"chat-setup-note\">On-device AI needs Chrome or Edge with WebGPU. The model downloads once (about 0.4\u20132 GB depending on the choice) and is cached by your browser. The model runs locally; questions are looked up on Wikipedia before Astro answers. Instant mode works everywhere with no download.</p>";
        els.log.appendChild(info);
        scrollLog();

        var modelSelect = info.querySelector("#chat-llm-model");
        var hint = info.querySelector(".chat-llm-hint");
        var warning = info.querySelector(".chat-key-warning");
        var saveButton = info.querySelector(".chat-key-save");
        var instantButton = info.querySelector(".chat-key-refresh");
        if (readOnDeviceFlag()) instantButton.textContent = "Turn off on-device AI";

        function fillModels() {
          var llm = window.AstroLLM;
          var models = llm && llm.models ? llm.models : [{ id: "Llama-3.2-1B-Instruct-q4f16_1-MLC", label: "Llama 3.2 1B", tier: "Fast", download: "~0.8 GB", vram: "~1.1 GB", blurb: "" }];
          var saved = storageGet(ONDEVICE_MODEL);
          var recommended = llm && typeof llm.recommendModel === "function" ? llm.recommendModel() : "";
          var selectedId = saved || recommended;
          modelSelect.innerHTML = "";
          models.forEach(function (model) {
            var option = document.createElement("option");
            option.value = model.id;
            option.textContent = model.label + " \u2014 " + model.tier + " (" + model.download + " download)" +
              (model.id === recommended && !saved ? " \u00b7 recommended" : "");
            if (model.id === selectedId) option.selected = true;
            modelSelect.appendChild(option);
          });
          updateHint();
        }

        function selectedModel() {
          var models = (window.AstroLLM && window.AstroLLM.models) || [];
          for (var i = 0; i < models.length; i++) {
            if (models[i].id === modelSelect.value) return models[i];
          }
          return null;
        }

        function updateHint() {
          var model = selectedModel();
          hint.textContent = model
            ? model.blurb + " Needs " + model.vram + " of graphics memory."
            : "";
          var status = window.AstroLLM ? window.AstroLLM.status() : null;
          var support = status && status.support;
          if (model && support && (support.lowMemory || support.legacyIntel) && window.AstroLLM.liteModel && model.id !== window.AstroLLM.liteModel) {
            hint.textContent += " This device looks memory-limited or uses older Intel graphics \u2014 the Lite model is the safer choice.";
          }
        }

        modelSelect.addEventListener("change", updateHint);
        fillModels();

        var status = window.AstroLLM ? window.AstroLLM.status() : null;
        if (readOnDeviceFlag() && status && status.status === "loading") {
          saveButton.disabled = true;
          saveButton.textContent = "Preparing\u2026";
          instantButton.disabled = true;
          paintOnDeviceProgress(status);
        }

        saveButton.addEventListener("click", function () {
          startOnDevice(modelSelect.value, info);
        });

        instantButton.addEventListener("click", function () {
          writeOnDeviceFlag(false);
          if (window.AstroLLM && typeof window.AstroLLM.unload === "function") window.AstroLLM.unload();
          setStatus("Astro \u00b7 built-in \u00b7 no key");
          updateProviderUI();
          if (info.parentNode) info.parentNode.removeChild(info);
          addMessage("bot", "Instant mode is on: answers come from the site knowledge base and catalogs, with no model download. Press the sparkle button any time to enable the on-device AI again.", { suggestions: true });
          if (els.input) els.input.focus();
        });

        ensureAstroLLM().then(function (llm) {
          fillModels();
          return llm.detect();
        }).then(function (support) {
          if (!support.supported) {
            warning.style.display = "";
            warning.className = "chat-key-warning";
            warning.textContent = support.reason + " You can still use instant mode, or try Gemini above.";
            saveButton.disabled = true;
            saveButton.textContent = "On-device AI unavailable";
            if (readOnDeviceFlag()) writeOnDeviceFlag(false);
            return;
          }
          fillModels();
          if (onDeviceReady()) {
            status = window.AstroLLM.status();
            saveButton.textContent = "Save model choice";
          }
          if (readOnDeviceFlag() && window.AstroLLM.status().status === "error") {
            warning.style.display = "";
            warning.textContent = "Last attempt failed: " + window.AstroLLM.status().error;
          } else if (support.lowMemory || support.legacyIntel) {
            warning.style.display = "";
            warning.textContent = "This device has limited memory or older Intel graphics. The Lite model is selected for reliability; if the graphics device resets, Astro falls back to instant mode automatically.";
          }
        }).catch(function () { /* settings still usable for instant mode */ });

        scrollLog();
        return;
      }

      if (els.compose) els.compose.style.display = "none";
      var savedKey = readKey(providerId);
      var savedModel = readModel(providerId);
      var savedKeyLooksValid = !savedKey || matchesKeyPrefix(providerId, savedKey);
      var cachedModels = providerId === "gemini" ? readCachedModels() : [];
      var models = mergeModels(provider.models || [], cachedModels, savedModel);
      function modelOptionsHtml(list, selected) {
        return list.map(function (model) {
          return '<option value="' + escapeHtml(model.id) + '"' + (model.id === selected ? " selected" : "") + ">" + escapeHtml(model.label) + "</option>";
        }).join("");
      }
      var modelOptions = modelOptionsHtml(models, savedModel);
      var wrap = document.createElement("div");
      wrap.className = "chat-setup";
      wrap.innerHTML =
        "<p><strong>" + provider.label + " setup</strong></p>" +
        "<p>Choose Gemini, ChatGPT or Claude above. Paste a " + provider.label + " API key below \u2014 it is saved only in this browser and sent directly to " + provider.company + ". " + provider.blurb + "</p>" +
        (savedKey && savedKeyLooksValid ? '<p class="chat-setup-note">A key is already saved for ' + provider.label + ". Paste a new one to replace it.</p>" : "") +
        (savedKey && !savedKeyLooksValid ? '<p class="chat-key-warning">The saved key doesn\'t look like a ' + provider.label + " key. Paste a new one starting with " + provider.keyPrefixHint + ".</p>" : "") +
        '<label for="chat-key-input">' + provider.keyLabel + "</label>" +
        '<input id="chat-key-input" type="password" placeholder="' + provider.placeholder + '" autocomplete="off" spellcheck="false">' +
        '<label for="chat-model-input">Model</label>' +
        '<select id="chat-model-input" class="chat-model-input">' + modelOptions + "</select>" +
        (providerId === "gemini" ? '<button type="button" class="chat-key-refresh">Load models from Google</button>' : "") +
        '<button type="button" class="chat-key-save">Save settings</button>' +
        (savedKey ? '<button type="button" class="chat-key-remove">Remove saved key</button>' : "") +
        '<p class="chat-setup-note"><a href="' + provider.keyUrl + '" target="_blank" rel="noopener noreferrer">' + provider.keyLink + "</a>" + (provider.keyPrefixHint ? " Key format: " + provider.keyPrefixHint + "." : "") + "</p>" +
        (providerId === "gemini" ? '<p class="chat-setup-note">Copy the full key from AI Studio\'s key details, not the shortened display. Google AI Pro and Ultra include monthly Gemini API credits: open <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer">AI Studio</a>, click \u201cClaim monthly credits\u201d, and link a paid key for higher API limits.</p>' : "") +
        (providerId === "gemini" ? '<p class="chat-setup-note chat-model-status">Newer keys may only allow certain models. Use \u201cLoad models from Google\u201d to list exactly what this key can use. Paid or verified models such as Gemini 4 Carbon and Neon need account access. <a href="https://ai.google.dev/gemini-api/docs/rate-limits" target="_blank" rel="noopener noreferrer">Rate-limit docs</a></p>' : "") +
        '<p class="chat-setup-note">Gemini offers a free API tier. ChatGPT and Claude API keys may require billing or credits.</p>' +
        '<p class="chat-setup-note">Each provider keeps its own key and model. Pick a model from the list; availability depends on your provider account.</p>';

      els.log.appendChild(wrap);
      scrollLog();

      var keyInput = wrap.querySelector("#chat-key-input");
      var modelInput = wrap.querySelector("#chat-model-input");
      var saveButton = wrap.querySelector(".chat-key-save");
      var removeButton = wrap.querySelector(".chat-key-remove");
      var refreshButton = wrap.querySelector(".chat-key-refresh");
      var modelStatus = wrap.querySelector(".chat-model-status");
      modelInput.value = savedModel;

      function setModelStatus(message, isError) {
        if (!modelStatus) return;
        modelStatus.textContent = message;
        modelStatus.classList.toggle("chat-model-error", !!isError);
      }

      function loadModels(silent) {
        if (providerId !== "gemini") return;
        var key = (keyInput.value || "").trim() || readKey(providerId);
        if (!key) {
          if (!silent) setModelStatus("Paste a Gemini API key first, then load the model list.", true);
          return;
        }
        if (!matchesKeyPrefix(providerId, key) || key.length < 20) {
          if (!silent) setModelStatus("That key doesn't look complete. Paste the full key from AI Studio.", true);
          return;
        }
        if (refreshButton) refreshButton.disabled = true;
        if (!silent) setModelStatus("Asking Google which models this key can use\u2026", false);
        fetchGeminiModels(key).then(function (list) {
          if (!list.length) throw new Error("Google returned no usable models for this key.");
          storeCachedModels(list);
          var selected = modelInput.value || savedModel;
          var available = list.map(function (model) { return model.id; });
          var choice = available.indexOf(selected) !== -1 ? selected : null;
          if (!choice) {
            var preferred = (provider.models || []).map(function (model) { return model.id; });
            for (var i = 0; i < preferred.length && !choice; i++) {
              if (available.indexOf(preferred[i]) !== -1) choice = preferred[i];
            }
            if (!choice) choice = list[0].id;
          }
          var merged = mergeModels([], list, selected);
          modelInput.innerHTML = modelOptionsHtml(merged, choice);
          modelInput.value = choice;
          if (choice !== selected) {
            setModelStatus("This key does not offer \u201c" + modelLabel(providerId, selected) + "\u201d. Selected \u201c" + modelLabel(providerId, choice) + "\u201d from the models this key can use. Save settings to keep it.", false);
          } else {
            setModelStatus("Loaded " + list.length + " models available to this key. Pick one above.", false);
          }
        }).catch(function (error) {
          if (silent) return;
          var reason = error && error.message ? String(error.message).replace(/[.\s]+$/, "") : "request failed";
          setModelStatus("Could not load the model list: " + reason + ". You can still choose a model from the list above.", true);
        }).then(function () {
          if (refreshButton) refreshButton.disabled = false;
        });
      }

      if (refreshButton) {
        refreshButton.addEventListener("click", function () { loadModels(false); });
      }
      if (providerId === "gemini" && savedKey) {
        loadModels(true);
      }

      function showError(message) {
        var error = wrap.querySelector(".chat-key-error");
        keyInput.style.borderColor = "#ff9b9b";
        if (!error) {
          error = document.createElement("p");
          error.className = "chat-key-error";
          wrap.appendChild(error);
        }
        error.textContent = message;
        keyInput.focus();
      }

      function saveSettings() {
        var value = (keyInput.value || "").trim();
        var model = (modelInput.value || "").trim() || provider.defaultModel;
        if (value && !matchesKeyPrefix(providerId, value)) {
          var prefixError = "That doesn't look like a " + provider.label + " API key \u2014 it should start with " + provider.keyPrefixHint + ".";
          if (providerId === "gemini") prefixError += " A project or client ID is not an API key.";
          prefixError += " Paste the complete key from " + provider.company + ".";
          showError(prefixError);
          return;
        }
        if (value && value.length < 20) {
          showError("That doesn't look like an API key \u2014 paste the complete key from " + provider.company + ".");
          return;
        }
        if (!value && (!savedKey || !savedKeyLooksValid)) {
          showError("Paste your " + provider.keyLabel + " to connect " + provider.label + ".");
          return;
        }
        if (value) storeKey(providerId, value);
        storeModel(providerId, model);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        updateProviderUI();
        if (els.compose) els.compose.style.display = "";
        if (!history.length && !els.log.querySelector(".chat-msg")) showGreeting();
        if (els.input) els.input.focus();
        scrollLog();
      }

      saveButton.addEventListener("click", saveSettings);
      keyInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          saveSettings();
        }
      });
      if (removeButton) {
        removeButton.addEventListener("click", function () {
          storeKey(providerId, "");
          showSetup();
        });
      }
      keyInput.focus();
    }

    function updateProviderUI() {
      if (els.status) els.status.textContent = provider.noKey ? onDeviceStatusText() : provider.status;
      if (els.providerButtons) {
        els.providerButtons.forEach(function (button) {
          var active = button.getAttribute("data-provider") === providerId;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-pressed", active ? "true" : "false");
          var id = button.getAttribute("data-provider");
          if (id === "builtin") button.title = onDeviceStatusText();
        });
      }
      if (els.keyBtn) {
        els.keyBtn.title = provider.noKey ? "Astro settings \u2014 on-device AI and models" : "API key & model settings (" + provider.label + ")";
        els.keyBtn.setAttribute("aria-label", provider.noKey ? "Astro on-device AI settings" : "API key and model settings for " + provider.label);
      }
      if (els.footnote) {
        els.footnote.textContent = provider.noKey
          ? "Astro checks Wikipedia live for every answer and runs on your device \u2014 verify important details."
          : "AI can make mistakes \u2014 verify important facts.";
      }
    }

    function setProvider(id) {
      if (inFlight || !PROVIDERS[id] || id === providerId) return;
      providerId = id;
      provider = PROVIDERS[id];
      storageSet("astrohub.ai-provider", id);
      updateProviderUI();

      var existingSetup = els.log.querySelector(".chat-setup");
      if (existingSetup) existingSetup.parentNode.removeChild(existingSetup);

      if (!providerReady(id)) {
        showSetup();
        return;
      }

      if (els.compose) els.compose.style.display = "";
      if (!els.log.querySelector(".chat-msg")) {
        els.log.innerHTML = "";
        showGreeting();
      }
      if (els.input) els.input.focus();
      scrollLog();
    }

    function trimHistory() {
      while (history.length > MAX_HISTORY || (history.length && history[0].role !== "user")) {
        history.shift();
      }
    }

    function requestJson(url, options, timeoutMs) {
      options = options || {};
      var requestOptions = {};
      var name;
      for (name in options) {
        if (Object.prototype.hasOwnProperty.call(options, name)) requestOptions[name] = options[name];
      }
      var timer = null;
      var controller = null;
      if (typeof AbortController !== "undefined") {
        controller = new AbortController();
        requestOptions.signal = controller.signal;
        timer = setTimeout(function () { controller.abort(); }, timeoutMs || 90000);
      }
      function clearTimer() {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      }
      return fetch(url, requestOptions).then(function (response) {
        return response.text().catch(function () { return ""; }).then(function (raw) {
          var data = {};
          if (raw) {
            try {
              data = JSON.parse(raw);
            } catch (e) {
              data = {};
            }
          }
          if (!response.ok) {
            var detail = data && data.error && data.error.message;
            var error = new Error(detail || ("Request failed (" + response.status + ")"));
            error.status = response.status;
            try {
              var retryAfter = response.headers.get("retry-after");
              if (retryAfter) error.retryAfter = retryAfter;
            } catch (e) { /* headers unavailable */ }
            if (data && data.error) {
              error.code = data.error.code || data.error.type || data.error.status || "";
              error.type = data.error.type || "";
              error.providerStatus = data.error.status || "";
              var verifyMatch = String(detail || "").match(/https:\/\/aistudio\.google\.com\/verify[^\s,]+/);
              if (verifyMatch) error.verificationUrl = verifyMatch[0];
              var details = Array.isArray(data.error.details) ? data.error.details : [];
              for (var i = 0; i < details.length; i++) {
                var item = details[i] || {};
                if (item.retryDelay) error.retryDelay = item.retryDelay;
                if (String(item["@type"] || "").indexOf("QuotaFailure") !== -1) {
                  var violation = item.violations && item.violations[0];
                  if (violation) {
                    error.quotaId = violation.quotaId || "";
                    error.quotaMetric = violation.quotaMetric || "";
                    error.quotaDimensions = violation.quotaDimensions || null;
                  }
                }
              }
            }
            throw error;
          }
          return data;
        });
      }, function (error) {
        if (error && error.name === "AbortError") {
          var timeoutError = new Error("The request timed out after " + Math.round((timeoutMs || 90000) / 1000) + " seconds. Check your connection and try again.");
          timeoutError.timeout = true;
          throw timeoutError;
        }
        throw error;
      }).then(function (result) {
        clearTimer();
        return result;
      }, function (error) {
        clearTimer();
        throw error;
      });
    }

    function isSearchToolError(error) {
      if (!error) return false;
      if (error.status !== 400 && error.status !== 404) return false;
      return /google.?search|search.*(tool|grounding)|tool.*(not supported|unsupported)|unknown name/i.test(String(error.message || ""));
    }

    function shouldRetryWithoutSearch(error) {
      if (!error) return false;
      if (error.status !== 400 && error.status !== 404 && error.status !== 429) return false;
      var text = providerErrorText(error) + " " + String(error.quotaMetric || "");
      return /google.?search|grounding/i.test(text);
    }

    function askGemini(key, model, search) {
      var useSearch = search !== false && provider.supportsSearch;
      var contents = history.map(function (message) {
        return {
          role: message.role === "assistant" ? "model" : "user",
          parts: [{ text: message.text }]
        };
      });
      var payload = {
        systemInstruction: { parts: [{ text: systemPrompt(useSearch) }] },
        contents: contents,
        generationConfig: {
          maxOutputTokens: 8192
        }
      };
      if (/^gemini-[34]/i.test(model)) {
        payload.generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
      }
      if (useSearch) payload.tools = [{ google_search: {} }];
      var url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key);
      return requestJson(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (data) {
        var candidate = data.candidates && data.candidates[0];
        var answer = "";
        if (candidate && candidate.content && candidate.content.parts) {
          answer = candidate.content.parts
            .filter(function (part) {
              return part && typeof part.text === "string" && !part.thought;
            })
            .map(function (part) { return part.text; })
            .join("")
            .trim();
        }
        if (!answer && candidate && candidate.finishReason === "SAFETY") {
          answer = "I can't answer that one \u2014 let's keep it to astronomy and space science.";
        }
        var chunks = candidate && candidate.groundingMetadata && candidate.groundingMetadata.groundingChunks;
        return { answer: answer, sources: chunks || [] };
      }).catch(function (error) {
        error.attemptedModel = model;
        if (useSearch && (isSearchToolError(error) || shouldRetryWithoutSearch(error))) {
          return askGemini(key, model, false);
        }
        throw error;
      });
    }

    function askOpenAI(key, model) {
      var messages = [{ role: "system", content: systemPrompt() }];
      history.forEach(function (message) {
        messages.push({ role: message.role, content: message.text });
      });
      return requestJson("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + key
        },
        body: JSON.stringify({ model: model, messages: messages })
      }).then(function (data) {
        var choice = data.choices && data.choices[0];
        var message = choice && choice.message;
        var answer = "";
        if (message) {
          if (typeof message.content === "string") {
            answer = message.content;
          } else if (Array.isArray(message.content)) {
            answer = message.content.map(function (part) {
              return part && typeof part.text === "string" ? part.text : "";
            }).join("");
          }
          if (!answer && typeof message.refusal === "string") answer = message.refusal;
        }
        return { answer: answer.trim(), sources: [] };
      });
    }

    function askAnthropic(key, model) {
      var messages = history.map(function (message) {
        return { role: message.role === "assistant" ? "assistant" : "user", content: message.text };
      });
      return requestJson("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2026-10-21",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: model,
          max_tokens: 8192,
          system: systemPrompt(),
          messages: messages
        })
      }).then(function (data) {
        var answer = (data.content || [])
          .filter(function (block) {
            return block && block.type === "text" && typeof block.text === "string";
          })
          .map(function (block) { return block.text; })
          .join("")
          .trim();
        return { answer: answer, sources: [] };
      });
    }

    function isModelUnavailableError(error) {
      return !!error && (
        error.status === 404 ||
        isModelNotFoundError(error) ||
        (error.status === 400 && /model|unsupported|not supported/i.test(String(error.message || "")))
      );
    }

    function askGeminiWithFallback() {
      var key = readKey("gemini");
      var model = readModel("gemini");
      var alternatives = ["gemini-4-hydrogen", "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.6-flash"].filter(function (id) {
        return id !== model;
      });
      function tryAlternative(index, previousError) {
        if (index >= alternatives.length) throw previousError;
        var next = alternatives[index];
        return askGemini(key, next).then(function (result) {
          result.fallbackModel = model;
          result.usedModel = next;
          return result;
        }, function (error) {
          if (isModelUnavailableError(error)) {
            error.attemptedModel = next;
            return tryAlternative(index + 1, error);
          }
          error.attemptedModel = next;
          throw error;
        });
      }
      return askGemini(key, model).catch(function (error) {
        if (!isModelUnavailableError(error)) throw error;
        error.attemptedModel = model;
        return tryAlternative(0, error);
      });
    }

    var INSTANT_SPECIFIC_INTENTS = /^(distance|size|temperature|age|habitability|howManyMoons|observe|status|travel|compare)$/;

    function normalizeForMatch(text) {
      return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    }

    function kbOnTopic(kb, question) {
      if (!kb || !kb.topic) return false;
      var topic = normalizeForMatch(kb.topic);
      var q = normalizeForMatch(question);
      if (!topic || !q) return false;
      var words = topic.split(" ").filter(function (word) { return word.length > 1; });
      if (!words.length) return false;
      var hits = 0;
      words.forEach(function (word) { if (q.indexOf(word) !== -1) hits++; });
      return hits / words.length >= 0.6;
    }

    function instantAnswerFromKb(kb, note) {
      kb = kb || {};
      return {
        answer: kb.answer ? String(kb.answer) : "I couldn't put an answer together just now \u2014 please try again.",
        sources: [],
        links: kb.links || [],
        suggestions: kb.suggestions || [],
        note: note || kb.note || "",
        usedModel: "builtin",
        intent: kb.intent || "",
        webUsed: false
      };
    }

    function mergeInstantResult(question, kb, web, triedWeb) {
      kb = kb || {};
      var kbAnswer = kb.answer ? String(kb.answer) : "";
      var kbConfidence = typeof kb.confidence === "number" ? kb.confidence : 0;
      var kbPartial = !!kb.partial || !kbAnswer || kbConfidence < 0.85;
      var onTopic = kbOnTopic(kb, question);
      if (!web || !web.answer) {
        var fallbackNote = "";
        if (triedWeb && kbAnswer) fallbackNote = "Wikipedia had no clear answer just now \u2014 answered from the site knowledge base instead.";
        return instantAnswerFromKb(kb, fallbackNote);
      }
      var answer;
      if (onTopic && !kbPartial && INSTANT_SPECIFIC_INTENTS.test(kb.intent || "")) {
        answer = kbAnswer;
        if (web.summary) answer += "\n\n**Live from Wikipedia (" + web.title + "):** " + web.summary;
      } else {
        answer = web.answer;
        if (onTopic && !kbPartial) {
          var firstPara = kbAnswer.split(/\n\s*\n/)[0].trim();
          if (firstPara && kbAnswer.length > firstPara.length) answer += "\n\n**From AstronomyHub:** " + firstPara;
        }
      }
      return {
        answer: answer,
        sources: web.sources || [],
        links: kb.links || [],
        suggestions: kb.suggestions || [],
        note: web.note || "Searched Wikipedia live.",
        usedModel: "builtin",
        intent: kb.intent || "",
        webUsed: true
      };
    }

    function askBuiltinInstant(question) {
      if (!window.AstroAI || typeof window.AstroAI.answer !== "function") {
        return Promise.reject(new Error("The built-in knowledge base is not loaded. Reload the page and try again."));
      }
      var kbPromise = window.AstroAI.answer(question).catch(function () { return null; });
      var llmPromise = ensureAstroLLM().catch(function () { return null; });
      return Promise.all([kbPromise, llmPromise]).then(function (values) {
        var kb = values[0] || {};
        var llm = values[1];
        if (kb.skipWeb || !llm || typeof llm.webAnswer !== "function") {
          return instantAnswerFromKb(kb, "");
        }
        return llm.webAnswer(question, kb.kind).then(function (web) {
          return mergeInstantResult(question, kb, web || null, true);
        }, function () {
          return mergeInstantResult(question, kb, null, true);
        });
      });
    }

    function runOnDevice(question) {
      var stream = null;
      var queued = "";
      var frame = 0;

      function paint() {
        frame = 0;
        if (!stream) stream = addStreamingMessage(queued);
        else stream.update(queued);
      }

      function onToken(text) {
        queued = text;
        if (!frame) {
          if (typeof window.requestAnimationFrame === "function") {
            frame = window.requestAnimationFrame(paint);
          } else {
            paint();
          }
        }
      }

      removePendingTyping();
      stream = addStreamingMessage("");

      return window.AstroLLM.ask(question, {
        history: history.slice(0, -1),
        onToken: onToken,
        onStatus: function (message) {
          setStatus("Astro \u00b7 " + String(message || "").replace(/\u2026$/, ""));
        },
        allowWeb: true
      }).then(function (result) {
        if (frame && typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        if (!stream) stream = addStreamingMessage("");
        stream.finish(result && result.answer ? result.answer : "");
        var actions = linkActions(result && result.links);
        decorateRow(stream.row, {
          sources: result && result.sources,
          note: result && result.note,
          actions: actions,
          suggestions: result && result.suggestions && result.suggestions.length ? result.suggestions : (actions.length ? null : true)
        });
        result.rendered = true;
        return result;
      }, function (error) {
        if (frame && typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        if (stream && stream.row.parentNode) stream.row.parentNode.removeChild(stream.row);
        throw error;
      });
    }

    var SMALL_TALK_INTENTS = /^(greeting|howAreYou|thanks|farewell|praise)$/;

    function askBuiltin(question) {
      function instantWithNote() {
        return askBuiltinInstant(question).then(function (result) {
          if (result.webUsed) {
            result.note = "Instant mode \u00b7 " + (result.note || "searched Wikipedia live");
          } else if (SMALL_TALK_INTENTS.test(result.intent || "")) {
            result.note = "Instant mode";
          } else if (!result.note) {
            result.note = "Instant mode \u00b7 enable the on-device AI in Astro settings (key button above) for written answers; live Wikipedia lookups are already on.";
          } else {
            result.note = "Instant mode \u00b7 " + result.note;
          }
          return result;
        });
      }

      function runModel() {
        return ensureAstroLLM().then(function (llm) {
          return llm.detect().then(function (support) {
            if (!support.supported) {
              return askBuiltinInstant(question).then(function (result) {
                result.note = "On-device AI is unavailable: " + support.reason + " Answered in instant mode instead, with a live Wikipedia lookup.";
                return result;
              });
            }
            return llm.load(readOnDeviceModel(), { onProgress: onDeviceProgress }).then(function () {
              setStatus(provider.busyStatus);
              return runOnDevice(question);
            });
          });
        }).catch(function (error) {
          var reason = (error && error.message) ? String(error.message) : "unknown error";
          if (/device was lost|already been disposed|out of memory|graphics device/i.test(reason)) {
            reason = "the graphics device was reset";
          }
          return askBuiltinInstant(question).then(function (result) {
            result.note = "On-device AI stopped (" + reason + "). Answered in instant mode instead, with a live Wikipedia lookup \u2014 you can retry, or choose a smaller model in Astro settings.";
            return result;
          });
        });
      }

      if (!readOnDeviceFlag()) return instantWithNote();
      if (window.AstroAI && typeof window.AstroAI.answer === "function") {
        return window.AstroAI.answer(question).then(function (kb) {
          if (kb && kb.skipWeb && SMALL_TALK_INTENTS.test(kb.intent || "")) {
            var quick = instantAnswerFromKb(kb, "");
            quick.note = "Instant mode";
            return quick;
          }
          return runModel();
        }, function () { return runModel(); });
      }
      return runModel();
    }

    function askProviderFor(id, question) {
      if (id === "builtin") return askBuiltin(question);
      var key = readKey(id);
      var model = readModel(id);
      if (id === "openai") return askOpenAI(key, model);
      if (id === "anthropic") return askAnthropic(key, model);
      return askGeminiWithFallback();
    }

    function providerErrorText(error) {
      if (!error) return "";
      return [
        error.code, error.type, error.providerStatus, error.quotaId, error.quotaMetric, error.message
      ].join(" ");
    }

    function isQuotaError(error) {
      return /insufficient_quota|exceeded your current quota|billing|credit balance|purchase credits/i.test(providerErrorText(error));
    }

    function isInvalidKeyError(error) {
      return /api key not valid|api_key_invalid|invalid api key|incorrect api key|invalid x-api-key|authentication_error|invalid authentication/i.test(providerErrorText(error));
    }

    function isModelNotFoundError(error) {
      return /model[_ ]not[_ ]found|model.*not found|not found.*model|models\/.*is not found|does not exist|unsupported model|invalid model/i.test(providerErrorText(error));
    }

    function isFreeTierVerificationError(error) {
      return /FREE_TIER_VERIFICATION_REQUIRED|must be verified before it can use the Gemini API Free tier|free tier.*verif|verification.*free tier|account must be verified|account verification required|verify your account/i.test(providerErrorText(error));
    }

    function isFreeTierUnavailableError(error) {
      return /free tier.*(unavailable|not available|not eligible|ineligible)|not eligible.*free tier|project has been denied access|project restricted/i.test(providerErrorText(error));
    }

    function isDailyQuotaError(error) {
      var text = String(error && error.quotaId || "") + " " + String(error && error.quotaMetric || "") + " " + String(error && error.message || "");
      return /per_?day|per day|daily/i.test(text);
    }

    function retryDelayText(error) {
      var value = error && (error.retryDelay || error.retryAfter);
      if (!value) return "";
      var text = String(value).trim();
      if (/^\d+(\.\d+)?$/.test(text)) text += "s";
      return text;
    }

    function quotaMetricText(error) {
      if (!error || !error.quotaMetric) return "";
      return String(error.quotaMetric)
        .replace(/^generativelanguage\.googleapis\.com\//, "")
        .replace(/-FreeTier$/, "");
    }

    function isServiceDisabledError(error) {
      return /service_disabled|has not been used in project|generative language api.*(disabled|not enabled)|enable it by visiting/i.test(providerErrorText(error));
    }

    function canFallback(error) {
      var status = error && error.status;
      return status === 429 || status === 402 || status === 503;
    }

    function useProviderForFallback(id) {
      providerId = id;
      provider = PROVIDERS[id];
      storageSet("astrohub.ai-provider", id);
      updateProviderUI();
    }

    function askProvider(question) {
      var primaryId = providerId;
      var primaryLabel = provider.label;
      var ids = [primaryId];
      PROVIDER_ORDER.forEach(function (id) {
        if (id !== primaryId && (PROVIDERS[id].noKey || readKey(id))) ids.push(id);
      });

      function attempt(index) {
        var id = ids[index];
        if (index > 0) {
          useProviderForFallback(id);
          setStatus("Trying " + provider.label + "\u2026");
        }
        return Promise.resolve().then(function () {
          return askProviderFor(id, question);
        }).catch(function (error) {
          if (index + 1 < ids.length && canFallback(error)) return attempt(index + 1);
          throw error;
        });
      }

      return attempt(0).then(function (result) {
        if (result && providerId !== primaryId) result.fallbackFrom = primaryLabel;
        return result;
      }, function (error) {
        if (error && providerId !== primaryId) error.fallbackFrom = primaryLabel;
        throw error;
      });
    }

    function reportError(error, question) {
      var status = error && error.status;
      var actions = [];
      var fallbackNote = error && error.fallbackFrom ? error.fallbackFrom + " was unavailable. " : "";
      var dailyQuota = isDailyQuotaError(error);
      var canRetry = !!(question && !dailyQuota && (status === 429 || status === 503 || error instanceof TypeError || !status));

      if (providerId === "builtin") {
        if (canRetry) {
          actions.push({
            label: "Try again",
            onClick: function () { sendQuestion(question, { retry: true }); }
          });
        }
        actions.push({ label: "Astro settings", onClick: showSetup });
        addMessage("bot", "Astro hit a problem" + (error && error.message ? ": " + error.message : ".") +
          " You can retry, keep using instant mode in Astro settings, or connect Gemini above for an online answer.", { error: true, actions: actions });
        return;
      }

      if (canRetry) {
        actions.push({
          label: "Try again",
          onClick: function () { sendQuestion(question, { retry: true }); }
        });
      }

      if (isInvalidKeyError(error)) {
        actions.push({
          label: providerId === "gemini" ? "Get Gemini key" : "Open " + provider.label + " keys",
          onClick: function () { window.open(provider.keyUrl, "_blank", "noopener,noreferrer"); }
        });
        actions.push({ label: "API settings", onClick: showSetup });
        var keyMessage = fallbackNote + "That API key was rejected by " + provider.label + ". Paste the full key from " + provider.company + ".";
        if (provider.keyPrefixHint) keyMessage += " " + provider.label + " keys start with " + provider.keyPrefixHint + ".";
        if (providerId === "gemini") keyMessage += " A project or client ID is not an API key.";
        addMessage("bot", keyMessage, { error: true, actions: actions });
      } else if (isFreeTierVerificationError(error)) {
        var accountVerification = /account must be verified|account verification required|verify your account/i.test(providerErrorText(error));
        var verifyUrl = error.verificationUrl || (accountVerification ? "https://aistudio.google.com/verify-account" : "https://aistudio.google.com/projects");
        actions.push({
          label: accountVerification ? "Verify account" : "Verify project",
          onClick: function () { window.open(verifyUrl, "_blank", "noopener,noreferrer"); }
        });
        actions.push({ label: "API settings", onClick: showSetup });
        addMessage("bot", fallbackNote + (accountVerification
          ? "Google requires verification of this Google Account before it can use the free tier. Open the verification link and scan the QR code with a phone; a new key will not fix it."
          : "Google requires free-tier verification for this Google Cloud project, not the API key. Open the verification link and scan the QR code with a phone; a new key in the same project will not fix it."), { error: true, actions: actions });
      } else if (isFreeTierUnavailableError(error)) {
        actions.push({
          label: "Open AI Studio",
          onClick: function () { window.open("https://aistudio.google.com/projects", "_blank", "noopener,noreferrer"); }
        });
        actions.push({ label: "API settings", onClick: showSetup });
        addMessage("bot", fallbackNote + "This Google Cloud project is not eligible for the Gemini free tier. Eligibility is per project, so a new key in the same project will not help. Create or select another AI Studio project and complete verification if asked.", { error: true, actions: actions });
      } else if (isServiceDisabledError(error)) {
        actions.push({
          label: "Enable Gemini API",
          onClick: function () { window.open("https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com", "_blank", "noopener,noreferrer"); }
        });
        actions.push({ label: "API settings", onClick: showSetup });
        addMessage("bot", fallbackNote + "The Generative Language API is not enabled for this Google Cloud project. Enable it, then try again. A new API key will not fix this.", { error: true, actions: actions });
      } else if (status === 401 || status === 403) {
        actions.push({ label: "API settings", onClick: showSetup });
        if (providerId === "gemini" && /billing|permission|not authorized|access denied|denied access|free tier/i.test(providerErrorText(error))) {
          actions.push({
            label: "Open AI Studio",
            onClick: function () { window.open("https://aistudio.google.com/projects", "_blank", "noopener,noreferrer"); }
          });
          addMessage("bot", fallbackNote + "Google denied this request for the key's project: " + (error.message || "permission denied") + ". Make sure the Generative Language API is enabled and billing is active if you are using a paid model, or choose another model in settings.", { error: true, actions: actions });
        } else {
          addMessage("bot", fallbackNote + "That API key was rejected by " + provider.label + ". Open the settings (key icon above), check the key and try again.", { error: true, actions: actions });
        }
      } else if (status === 404 || isModelNotFoundError(error)) {
        actions.push({ label: "Choose model", onClick: showSetup });
        addMessage("bot", fallbackNote + "The model \u201c" + (error.attemptedModel || readModel(providerId)) + "\u201d isn't available for this " + provider.label + " key. Open settings and choose a current model from the dropdown.", { error: true, actions: actions });
      } else if (status === 429 || status === 402 || isQuotaError(error)) {
        if (providerId === "gemini") {
          var attemptedModel = (error && error.attemptedModel) || readModel("gemini");
          var delay = retryDelayText(error);
          var metric = quotaMetricText(error);
          if (status === 402) {
            actions.push({ label: "Choose model", onClick: showSetup });
            addMessage("bot", fallbackNote + "Google needs paid billing enabled on this project before it can use \u201c" + attemptedModel + "\u201d. Enable billing in AI Studio, or pick a free-tier model in settings.", { error: true, actions: actions });
          } else {
            actions.push({ label: "Choose another model", onClick: showSetup });
            actions.push({
              label: "Open AI Studio",
              onClick: function () { window.open("https://aistudio.google.com/projects", "_blank", "noopener,noreferrer"); }
            });
            actions.push({
              label: "Claim plan credits",
              onClick: function () { window.open("https://aistudio.google.com/docs/google-ai-plans", "_blank", "noopener,noreferrer"); }
            });
            actions.push({
              label: "Rate limits",
              onClick: function () { window.open("https://ai.google.dev/gemini-api/docs/rate-limits", "_blank", "noopener,noreferrer"); }
            });
            var retryHint = delay ? " Google suggests retrying in " + delay + "." : "";
            var quotaHint = metric ? " (" + metric + ")" : "";
            var quotaMessage;
            if (dailyQuota) {
              quotaMessage = fallbackNote + "The daily free-tier quota for \u201c" + attemptedModel + "\u201d is used up on this API project" + quotaHint + "." + retryHint + " Daily limits reset at midnight Pacific time. Quotas are counted per Google Cloud project, so another key from the same project will not help. Google AI Pro and Ultra include monthly API credits you can claim in AI Studio and apply to a paid key.";
            } else {
              quotaMessage = fallbackNote + "Google rate-limited \u201c" + attemptedModel + "\u201d for this API project" + quotaHint + "." + retryHint + " Free-tier limits are counted per project, not per key, so a second key from the same project shares the same quota. Google AI Pro and Ultra include monthly API credits you can claim in AI Studio and apply to a paid key to raise these limits" + (/flash-lite/i.test(attemptedModel) ? "." : "; otherwise switch to a lighter model such as Gemini 3.5 Flash-Lite in settings.");
            }
            addMessage("bot", quotaMessage, { error: true, actions: actions });
          }
        } else {
          actions.push({
            label: "Use Gemini",
            onClick: function () { setProvider("gemini"); }
          });
          actions.push({ label: "API settings", onClick: showSetup });
          if (status === 402 || isQuotaError(error)) {
            addMessage("bot", fallbackNote + "The " + provider.label + " API key has no remaining quota, so " + provider.label + " can't answer. Add billing or credits to " + provider.company + ", or switch to Gemini and connect a Google AI Studio key.", { error: true, actions: actions });
          } else {
            addMessage("bot", fallbackNote + provider.label + " is rate-limiting this key right now. Wait a minute and try again, or switch to another provider.", { error: true, actions: actions });
          }
        }
      } else if (status === 503) {
        actions.push({ label: "API settings", onClick: showSetup });
        addMessage("bot", fallbackNote + provider.label + " is temporarily overloaded or under maintenance. Wait a few seconds and try again.", { error: true, actions: actions });
      } else if (status === 400) {
        actions.push({ label: "API settings", onClick: showSetup });
        addMessage("bot", fallbackNote + "The request was rejected: " + (error.message || "unknown error") + ". Check the key and model name in settings.", { error: true, actions: actions });
      } else if (error && error.timeout) {
        addMessage("bot", fallbackNote + error.message, { error: true });
      } else if (error instanceof TypeError) {
        addMessage("bot", fallbackNote + "I couldn't reach " + provider.label + ". Check your connection \u2014 or, if this page is opened from a local file, some providers may block direct browser requests (CORS).", { error: true, actions: actions });
      } else {
        addMessage("bot", fallbackNote + "Something went wrong while asking " + provider.label + (error && error.message ? ": " + error.message : "."), { error: true, actions: actions });
      }
    }

    function sendQuestion(question, opts) {
      opts = opts || {};
      if (inFlight) return;
      var text = (question || "").trim();
      if (!text) return;
      if (!providerReady(providerId)) {
        showSetup();
        return;
      }

      if (!opts.retry) addMessage("user", text);
      history.push({ role: "user", text: text });
      trimHistory();

      if (els.input) {
        els.input.value = "";
        els.input.style.height = "auto";
      }

      inFlight = true;
      setBusy(true);
      var typing = addTyping();
      pendingTyping = typing;

      askProvider(text)
        .then(function (result) {
          removeTyping(typing);
          if (pendingTyping === typing) pendingTyping = null;
          var answer = (result && result.answer ? result.answer : "").trim();
          if (!answer) answer = "I couldn't get an answer back. Please try again.";
          history.push({ role: "assistant", text: answer });
          trimHistory();
          if (result && result.rendered) return;
          var answerNote = "";
          if (result && result.fallbackFrom) {
            answerNote = result.fallbackFrom + " was unavailable, so " + provider.label + " answered instead.";
          } else if (result && result.fallbackModel) {
            answerNote = modelLabel("gemini", result.fallbackModel) + " was unavailable, so " + modelLabel("gemini", result.usedModel) + " answered instead.";
          } else if (result && result.note) {
            answerNote = result.note;
          }
          var answerActions = [];
          if (result && result.fallbackModel && result.usedModel) {
            var usedFallbackModel = result.usedModel;
            answerActions.push({
              label: "Keep " + modelLabel("gemini", usedFallbackModel),
              onClick: function () {
                storeModel("gemini", usedFallbackModel);
                addMessage("bot", "Saved \u201c" + modelLabel("gemini", usedFallbackModel) + "\u201d as your Gemini model.");
              }
            });
          }
          linkActions(result && result.links).forEach(function (action) {
            answerActions.push(action);
          });
          var answerRow = document.createElement("div");
          answerRow.className = "chat-msg bot";
          var answerBubble = document.createElement("div");
          answerBubble.className = "bubble";
          answerRow.appendChild(answerBubble);
          els.log.appendChild(answerRow);
          scrollLog();
          animateAnswer(answerBubble, answer, function () {
            decorateRow(answerRow, {
              sources: result && result.sources ? result.sources : [],
              note: answerNote,
              actions: answerActions,
              suggestions: result && result.suggestions && result.suggestions.length ? result.suggestions : null
            });
          });
        })
        .catch(function (error) {
          removeTyping(typing);
          if (pendingTyping === typing) pendingTyping = null;
          if (history.length && history[history.length - 1].role === "user") {
            history.pop();
          }
          reportError(error, text);
        })
        .then(function () {
          pendingTyping = null;
          inFlight = false;
          setBusy(false);
          if (els.input) els.input.focus();
        });
    }

    function resetChat() {
      history = [];
      if (window.AstroAI && typeof window.AstroAI.reset === "function") window.AstroAI.reset();
      els.log.innerHTML = "";
      if (!providerReady(providerId)) {
        showSetup();
      } else {
        showGreeting();
        if (els.compose) els.compose.style.display = "";
      }
      if (els.input) els.input.focus();
      scrollLog();
    }

    function syncChatViewport() {
      var panel = els.panel;
      if (!panel || !window.visualViewport) return;
      var mobile = window.matchMedia && window.matchMedia("(max-width:520px)").matches;
      if (!mobile || !panel.classList.contains("open")) {
        panel.style.top = "";
        panel.style.height = "";
        panel.style.bottom = "";
        return;
      }
      var vv = window.visualViewport;
      panel.style.top = vv.offsetTop + "px";
      panel.style.height = vv.height + "px";
      panel.style.bottom = "auto";
    }

    function openChat() {
      els.panel.classList.add("open");
      els.panel.removeAttribute("hidden");
      document.body.classList.add("chat-open");
      els.fab.setAttribute("aria-expanded", "true");
      var hasSetup = !!els.log.querySelector(".chat-setup");
      var hasMessages = !!els.log.querySelector(".chat-msg");
      if (!providerReady(providerId) && !hasSetup) {
        showSetup();
      } else if (providerReady(providerId) && !hasMessages && !hasSetup) {
        showGreeting();
      }
      syncChatViewport();
      var smallScreen = window.matchMedia && window.matchMedia("(max-width:520px)").matches;
      if (!smallScreen && providerReady(providerId) && els.input && !hasSetup) els.input.focus();
      scrollLog();
    }

    function closeChat() {
      els.panel.classList.remove("open");
      els.panel.setAttribute("hidden", "");
      document.body.classList.remove("chat-open");
      syncChatViewport();
      els.fab.setAttribute("aria-expanded", "false");
      els.fab.focus();
    }

    function buildWidget() {
      var fab = document.createElement("button");
      fab.type = "button";
      fab.className = "chat-fab";
      fab.setAttribute("aria-label", "Ask the cosmos \u2014 open AI chat");
      fab.setAttribute("aria-expanded", "false");
      fab.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.8-.3-4-1L3 21l2-5.5a8.5 8.5 0 1 1 16-4z"></path>' +
        '<path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"></path></svg>';

      var providerButtonsHtml = "";
      PROVIDER_ORDER.forEach(function (id) {
        var p = PROVIDERS[id];
        providerButtonsHtml += '<button type="button" class="chat-provider' + (id === providerId ? " is-active" : "") + '" data-provider="' + id + '" title="' + p.status + '" aria-pressed="' + (id === providerId ? "true" : "false") + '">' + p.label + "</button>";
      });

      var panel = document.createElement("div");
      panel.className = "chat-panel";
      panel.id = "astro-chat-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "Ask the Cosmos AI chat");
      panel.setAttribute("hidden", "");
      panel.innerHTML =
        '<div class="chat-header">' +
          '<div class="chat-title">' +
            '<span class="chat-avatar" aria-hidden="true"></span>' +
            '<div><strong>Ask the Cosmos</strong><small id="chat-status">AI guide</small></div>' +
          '</div>' +
          '<div class="chat-header-actions">' +
            '<button type="button" class="chat-icon-btn" data-chat="new" title="New chat" aria-label="Start a new chat">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"></path><path d="M21 3v6h-6"></path></svg>' +
            '</button>' +
            '<button type="button" class="chat-icon-btn" data-chat="key" title="API key settings" aria-label="API key settings">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"></circle><path d="m10.7 12.3 9.8-9.8M17 6l3 3M13.5 9.5 16 12"></path></svg>' +
            '</button>' +
            '<button type="button" class="chat-icon-btn" data-chat="close" title="Close chat" aria-label="Close chat">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="chat-model-bar" role="group" aria-label="Choose AI provider">' +
          '<span class="chat-model-label">AI</span>' +
          providerButtonsHtml +
        '</div>' +
        '<div class="chat-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
        '<div class="chat-compose">' +
          '<div class="chat-compose-row">' +
            '<textarea rows="1" placeholder="Ask about planets, black holes, missions\u2026" aria-label="Ask an astronomy question"></textarea>' +
            '<button type="button" class="chat-send" aria-label="Send question">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"></path><path d="M22 2 15 22l-4-9-9-4z"></path></svg>' +
            '</button>' +
          '</div>' +
          '<p class="chat-footnote">AI can make mistakes \u2014 verify important facts.</p>' +
        '</div>';

      document.body.appendChild(fab);
      document.body.appendChild(panel);

      els.fab = fab;
      els.panel = panel;
      els.log = panel.querySelector(".chat-log");
      els.compose = panel.querySelector(".chat-compose");
      els.input = panel.querySelector("textarea");
      els.send = panel.querySelector(".chat-send");
      els.status = panel.querySelector("#chat-status");
      els.footnote = panel.querySelector(".chat-footnote");
      els.keyBtn = panel.querySelector('[data-chat="key"]');
      els.newBtn = panel.querySelector('[data-chat="new"]');
      els.providerButtons = Array.prototype.slice.call(panel.querySelectorAll(".chat-provider"));

      var compactQuery = window.matchMedia ? window.matchMedia("(max-width:900px)") : null;
      function syncInputPlaceholder() {
        if (!els.input) return;
        els.input.setAttribute("placeholder", compactQuery && compactQuery.matches ? "Ask an astronomy question\u2026" : "Ask about planets, black holes, missions\u2026");
      }
      syncInputPlaceholder();
      if (compactQuery) {
        if (compactQuery.addEventListener) compactQuery.addEventListener("change", syncInputPlaceholder);
        else if (compactQuery.addListener) compactQuery.addListener(syncInputPlaceholder);
      }

      fab.addEventListener("click", function () {
        if (panel.classList.contains("open")) closeChat();
        else openChat();
      });

      panel.querySelector('[data-chat="close"]').addEventListener("click", closeChat);
      panel.querySelector('[data-chat="new"]').addEventListener("click", resetChat);
      panel.querySelector('[data-chat="key"]').addEventListener("click", showSetup);

      els.providerButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          setProvider(button.getAttribute("data-provider"));
        });
      });

      els.send.addEventListener("click", function () {
        sendQuestion(els.input.value);
      });

      els.input.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          sendQuestion(els.input.value);
        }
      });

      els.input.addEventListener("input", function () {
        els.input.style.height = "auto";
        els.input.style.height = Math.min(els.input.scrollHeight, 96) + "px";
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && panel.classList.contains("open")) closeChat();
      });

      document.addEventListener("click", function (event) {
        var node = event.target;
        while (node && node !== document) {
          if (node.hasAttribute && node.hasAttribute("data-chat-open")) {
            event.preventDefault();
            openChat();
            return;
          }
          node = node.parentNode;
        }
      });

      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", syncChatViewport);
        window.visualViewport.addEventListener("scroll", syncChatViewport);
      }
      window.addEventListener("resize", syncChatViewport);
      window.addEventListener("orientationchange", syncChatViewport);
    }

    buildWidget();
    updateProviderUI();
    if (providerReady(providerId)) {
      showGreeting();
    } else {
      showSetup();
      els.compose.style.display = "none";
    }

    ensureAstroLLM().then(function (llm) {
      updateProviderUI();
      if (!readOnDeviceFlag() || providerId !== "builtin") return null;
      return llm.detect().then(function (support) {
        if (!support.supported) return null;
        return llm.load(readOnDeviceModel(), { onProgress: onDeviceProgress });
      }).then(function () {
        updateProviderUI();
      });
    }).catch(function () { /* instant mode keeps working */ });
  }

  initStarfield();
  initNav();
  initTableFit();
  initTopicFilter();
  initFactRotator();
  initReveal();
  initAstroChat();
})();
