"use strict";
(function () {
  var root = document.getElementById("bh-catalog-root");
  if (!root) return;

  var curated = Array.isArray(window.BLACK_HOLE_CURATED) ? window.BLACK_HOLE_CURATED : [];
  var rawQuasars = Array.isArray(window.QUASAR_DATA) ? window.QUASAR_DATA : [];

  // Pull the first 400 verified SDSS DR18 supermassive black holes (quasars) to reach 500+ real entries.
  var quasarEntries = rawQuasars.slice(0, 400).map(function (q) {
    return {
      n: q.n,
      cat: "quasar",
      mass: "SMBH (active)",
      dist: (q.lb != null ? q.lb + " Gyr lookback" : (q.z != null ? "z = " + q.z : "")),
      extra: "z = " + (q.z != null ? Number(q.z).toFixed(3) : "—") + (q.mag != null ? " • mag " + Number(q.mag).toFixed(1) : ""),
      desc: (q.sub || "Quasar") + " cataloged in SDSS DR18" + (q.year ? " (" + q.year + ")" : "") +
            (q.com != null ? ", comoving distance ~" + q.com + " Gly" : "") + ". Powered by an actively feeding supermassive black hole.",
      href: q.s ? ("quasars/" + q.s + ".html") : null
    };
  });

  var ALL = curated.concat(quasarEntries);
  var PAGE_SIZE = 24;

  var CATS = [
    { key: "all", label: "All" },
    { key: "type", label: "Types & Metrics" },
    { key: "famous", label: "Famous & Named" },
    { key: "merger", label: "GW Mergers" },
    { key: "xray", label: "X-Ray & Dormant" },
    { key: "quasar", label: "SDSS Quasars (SMBHs)" },
    { key: "theory", label: "Theoretical & Exotic" }
  ];

  var CAT_LABEL = {
    type: "Type / Metric",
    famous: "Famous Real",
    merger: "GW Merger",
    xray: "X-Ray / Dormant",
    quasar: "SDSS Quasar",
    theory: "Theoretical"
  };

  var counts = { all: ALL.length };
  ALL.forEach(function (e) { counts[e.cat] = (counts[e.cat] || 0) + 1; });

  var state = { cat: "all", query: "", page: 1 };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  root.innerHTML =
    '<div class="bh-catalog-head">' +
      '<div><h2>Black Hole Encyclopedia &amp; Catalog</h2><p style="margin:6px 0 0;color:#9eb0d8;font-size:.9rem">Every major class, famous real discovery, LIGO/Virgo merger, X-ray binary, theoretical variant, and 400 verified SDSS DR18 active supermassive black holes.</p></div>' +
      '<span class="bh-count-badge" id="bh-total-badge">' + ALL.length + ' entries</span>' +
    '</div>' +
    '<div class="bh-toolbar">' +
      '<div class="bh-search-row">' +
        '<input type="search" class="bh-search" id="bh-search" placeholder="Search black holes — e.g. Kerr, M87*, Gaia, GW190521, fuzzball, SDSS..." aria-label="Search black hole catalog">' +
      '</div>' +
      '<div class="bh-chips" id="bh-chips" role="group" aria-label="Filter black hole category"></div>' +
    '</div>' +
    '<div class="bh-grid" id="bh-grid" aria-live="polite"></div>' +
    '<div class="bh-pager" id="bh-pager"></div>';

  var chipsEl = document.getElementById("bh-chips");
  var gridEl = document.getElementById("bh-grid");
  var pagerEl = document.getElementById("bh-pager");
  var searchEl = document.getElementById("bh-search");
  var badgeEl = document.getElementById("bh-total-badge");

  function renderChips() {
    chipsEl.innerHTML = CATS.map(function (c) {
      var active = state.cat === c.key ? " is-active" : "";
      return '<button type="button" class="bh-chip' + active + '" data-cat="' + c.key + '" aria-pressed="' + (state.cat === c.key) + '">' +
        esc(c.label) + ' (' + (counts[c.key] || 0) + ')</button>';
    }).join("");
    Array.prototype.forEach.call(chipsEl.querySelectorAll(".bh-chip"), function (btn) {
      btn.addEventListener("click", function () {
        state.cat = btn.getAttribute("data-cat");
        state.page = 1;
        renderChips();
        renderList();
      });
    });
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    return ALL.filter(function (item) {
      if (state.cat !== "all" && item.cat !== state.cat) return false;
      if (!q) return true;
      var hay = (item.n + " " + (item.desc || "") + " " + (item.mass || "") + " " + (item.dist || "") + " " + (CAT_LABEL[item.cat] || "")).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderList() {
    var list = filtered();
    var totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    var start = (state.page - 1) * PAGE_SIZE;
    var slice = list.slice(start, start + PAGE_SIZE);

    if (badgeEl) badgeEl.textContent = list.length + (list.length === 1 ? " entry" : " entries");

    if (!slice.length) {
      gridEl.innerHTML = '<p style="grid-column:1/-1;color:#9eb0d8;text-align:center;padding:24px 0">No matching black holes found. Try another keyword like <em>Kerr</em>, <em>Gaia</em>, <em>GW150914</em>, or <em>SDSS</em>.</p>';
      pagerEl.innerHTML = "";
      return;
    }

    gridEl.innerHTML = slice.map(function (it) {
      var cls = "bh-cat-pill cat-" + esc(it.cat);
      var metaParts = [];
      if (it.mass) metaParts.push('<span><strong>Mass:</strong> ' + esc(it.mass) + '</span>');
      if (it.spin) metaParts.push('<span><strong>Spin:</strong> ' + esc(it.spin) + '</span>');
      if (it.dist) metaParts.push('<span><strong>Distance:</strong> ' + esc(it.dist) + '</span>');
      if (it.extra) metaParts.push('<span>' + esc(it.extra) + '</span>');
      var link = it.href ? '<a class="bh-link" href="' + esc(it.href) + '">Open full quasar page &rarr;</a>' : '';
      return '<article class="bh-entry">' +
        '<div class="bh-entry-top"><span class="' + cls + '">' + esc(CAT_LABEL[it.cat] || it.cat) + '</span></div>' +
        '<h3>' + esc(it.n) + '</h3>' +
        '<p>' + esc(it.desc) + '</p>' +
        (metaParts.length ? '<div class="bh-meta">' + metaParts.join("") + '</div>' : '') +
        link +
      '</article>';
    }).join("");

    if (totalPages <= 1) {
      pagerEl.innerHTML = '<span>Showing all ' + list.length + ' matching entries</span>';
      return;
    }

    pagerEl.innerHTML =
      '<button type="button" id="bh-prev"' + (state.page <= 1 ? ' disabled' : '') + '>&larr; Previous</button>' +
      '<span>Page ' + state.page + ' of ' + totalPages + ' &middot; ' + (start + 1) + '&ndash;' + Math.min(start + PAGE_SIZE, list.length) + ' of ' + list.length + '</span>' +
      '<button type="button" id="bh-next"' + (state.page >= totalPages ? ' disabled' : '') + '>Next &rarr;</button>';

    var prevBtn = document.getElementById("bh-prev");
    var nextBtn = document.getElementById("bh-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { if (state.page > 1) { state.page--; renderList(); root.scrollIntoView({ behavior: "smooth", block: "start" }); } });
    if (nextBtn) nextBtn.addEventListener("click", function () { if (state.page < totalPages) { state.page++; renderList(); root.scrollIntoView({ behavior: "smooth", block: "start" }); } });
  }

  var tmr = null;
  searchEl.addEventListener("input", function () {
    clearTimeout(tmr);
    tmr = setTimeout(function () {
      state.query = searchEl.value || "";
      state.page = 1;
      renderList();
    }, 100);
  });

  renderChips();
  renderList();
})();
