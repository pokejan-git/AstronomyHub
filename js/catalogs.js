/* AstronomyHub data explorers: planet, star and constellation catalogues. */
(function () {
  "use strict";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) { node.className = cls; }
    if (text !== undefined && text !== null) { node.textContent = String(text); }
    return node;
  }

  function objectCell(href, label, imageSrc, credit) {
    var a = document.createElement("a");
    a.className = "catalog-object-link";
    a.href = href;
    var img = document.createElement("img");
    img.className = "catalog-thumb";
    img.src = imageSrc;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    a.appendChild(img);
    var text = el("span", "catalog-object-text");
    text.appendChild(el("span", "catalog-object-name", label));
    if (credit) {
      text.appendChild(el("span", "catalog-object-credit", "Image: " + credit));
    }
    a.appendChild(text);
    return a;
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  var fmtCache = {};
  function fmt(value, digits) {
    if (value === null || value === undefined || (typeof value === "number" && !isFinite(value))) {
      return "—";
    }
    if (typeof value !== "number") { return String(value); }
    var d = digits || 0;
    if (!fmtCache[d]) {
      fmtCache[d] = new Intl.NumberFormat("en-US", {
        maximumFractionDigits: d,
        minimumFractionDigits: 0
      });
    }
    return fmtCache[d].format(value);
  }

  function fmtLum(value) {
    if (value === null || value === undefined) { return "—"; }
    if (value >= 100000) { return value.toExponential(1); }
    return fmt(value, 2);
  }

  function uniqSorted(values) {
    var seen = {};
    var out = [];
    for (var i = 0; i < values.length; i++) {
      var v = values[i];
      if (v === null || v === undefined || v === "") { continue; }
      if (!seen[v]) { seen[v] = true; out.push(v); }
    }
    out.sort(function (a, b) { return String(a).localeCompare(String(b)); });
    return out;
  }

  var GALAXY_FAMILY_LABELS = {
    elliptical: "Elliptical",
    lenticular: "Lenticular",
    spiral: "Spiral",
    dwarf: "Dwarf & diffuse",
    irregular: "Irregular",
    peculiar: "Peculiar & interacting",
    active: "Active nuclei",
    radio: "Radio & jets",
    starburst: "Starburst & infrared",
    highz: "High-redshift",
    environment: "Environment & evolution"
  };

  var GALAXY_FAMILY_ORDER = [
    "elliptical",
    "lenticular",
    "spiral",
    "dwarf",
    "irregular",
    "peculiar",
    "active",
    "radio",
    "starburst",
    "highz",
    "environment"
  ];

  function galaxyFamilyLabel(key) {
    return GALAXY_FAMILY_LABELS[key] || key;
  }

  var SATELLITE_TYPE_LABELS = {
    communications: "Communications",
    earth: "Earth observation",
    navigation: "Navigation",
    science: "Science",
    technology: "Technology",
    surveillance: "Surveillance",
    weather: "Meteorology",
    other: "Other"
  };

  var SATELLITE_TYPE_ORDER = [
    "communications",
    "earth",
    "navigation",
    "science",
    "technology",
    "surveillance",
    "weather",
    "other"
  ];

  var SATELLITE_ORBIT_LABELS = {
    LEO: "LEO",
    MEO: "MEO",
    GEO: "GEO",
    HEO: "Elliptical",
    Other: "Other"
  };

  var SATELLITE_ORBIT_ORDER = ["LEO", "MEO", "GEO", "HEO", "Other"];
  var SATELLITE_USER_ORDER = ["Commercial", "Government", "Military", "Civil", "Multi-use", "Unknown"];

  function satelliteTypeLabel(key) {
    return SATELLITE_TYPE_LABELS[key] || "Other";
  }

  function satelliteOrbitLabel(key) {
    return SATELLITE_ORBIT_LABELS[key] || "Other";
  }

  function satelliteDetails(row) {
    var type = satelliteTypeLabel(row.t).toLowerCase();
    var bits = [];
    bits.push((row.u && row.u !== "Unknown" ? row.u + " " : "") + type + " satellite");
    if (row.p && row.p.toLowerCase() !== type) { bits.push(row.p); }
    if (row.m) { bits.push(fmt(row.m, 1) + " kg"); }
    if (row.y) { bits.push("launched " + row.y + (row.v ? " on " + row.v : "")); }
    if (row.rt) { bits.push(row.rt); }
    if (row.i) { bits.push("catalog ID " + row.i); }
    return bits.join("; ") + ".";
  }

  function compareValues(a, b, dir) {
    var aNull = (a === null || a === undefined || a === "");
    var bNull = (b === null || b === undefined || b === "");
    if (aNull && bNull) { return 0; }
    if (aNull) { return 1; }
    if (bNull) { return -1; }
    if (typeof a === "number" && typeof b === "number") { return (a - b) * dir; }
    return String(a).localeCompare(String(b)) * dir;
  }

  function buildExplorer(container, config) {
    var data = config.data;
    if (!data || !data.length) {
      container.textContent = config.emptyText || "Catalogue data is unavailable.";
      return;
    }

    var pageSize = config.pageSize || 24;
    var state = {
      query: "",
      filters: {},
      sortKey: config.defaultSort.key,
      sortDir: config.defaultSort.dir || 1,
      page: 1,
      view: "cards"
    };

    container.classList.add("cat-shell");
    container.innerHTML = "";

    // Top row: live count badge + Cards/Table view switch
    var topRow = el("div", "cat-top");
    var count = el("span", "bh-count-badge", fmt(data.length) + " " + config.unit);
    count.setAttribute("aria-live", "polite");
    var topRight = el("div", "cat-top-right");
    var viewToggle = el("div", "cat-view-toggle");
    viewToggle.setAttribute("role", "group");
    viewToggle.setAttribute("aria-label", "Display layout");
    var btnCards = el("button", "cat-view-btn is-active", "Cards");
    btnCards.type = "button"; btnCards.setAttribute("aria-pressed", "true");
    var btnTable = el("button", "cat-view-btn", "Table");
    btnTable.type = "button"; btnTable.setAttribute("aria-pressed", "false");
    viewToggle.appendChild(btnCards);
    viewToggle.appendChild(btnTable);
    topRight.appendChild(viewToggle);
    topRow.appendChild(count);
    topRow.appendChild(topRight);

    // Search bar
    var inputId = container.id + "-search";
    var searchLabel = el("label", "sr-only", "Search " + config.unit);
    searchLabel.setAttribute("for", inputId);
    var input = el("input", "cat-search-bar");
    input.type = "search";
    input.id = inputId;
    input.placeholder = config.searchPlaceholder;
    input.autocomplete = "off";

    var filterConfigs = config.filters || [];
    var primaryFilter = filterConfigs.length ? filterConfigs[0] : null;
    var chipBar = null;
    var filterSelects = {};

    // Quick-filter chip pills mirroring primary filter (when compact enough <= 12 options)
    if (primaryFilter && primaryFilter.options.length <= 13) {
      chipBar = el("div", "bh-chips");
      chipBar.setAttribute("role", "group");
      chipBar.setAttribute("aria-label", primaryFilter.label);
      primaryFilter.options.forEach(function (opt) {
        var cnt = opt.value === "all" ? data.length : data.filter(function (r) { return primaryFilter.match(r, opt.value); }).length;
        var chip = el("button", "bh-chip" + (opt.value === "all" ? " is-active" : ""), opt.label.replace(/\s*\([^)]*\)\s*$/, "") + " (" + fmt(cnt) + ")");
        chip.type = "button";
        chip.setAttribute("data-val", opt.value);
        chip.setAttribute("aria-pressed", opt.value === "all" ? "true" : "false");
        chip.addEventListener("click", function () {
          state.filters[primaryFilter.id] = opt.value;
          state.page = 1;
          if (filterSelects[primaryFilter.id]) filterSelects[primaryFilter.id].value = opt.value;
          syncChips();
          render();
        });
        chipBar.appendChild(chip);
      });
    }

    function syncChips() {
      if (!chipBar || !primaryFilter) return;
      var cur = state.filters[primaryFilter.id] || "all";
      Array.prototype.forEach.call(chipBar.querySelectorAll(".bh-chip"), function (c) {
        var on = c.getAttribute("data-val") === cur;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    // Secondary filters + Sort controls row
    var ctrlRow = el("div", "cat-controls-row");
    filterConfigs.forEach(function (filter, idx) {
      if (chipBar && idx === 0) return;
      var wrap = el("label", "cat-select-wrap");
      wrap.appendChild(el("span", "", filter.label));
      var select = document.createElement("select");
      filter.options.forEach(function (opt) {
        var option = document.createElement("option");
        option.value = opt.value;
        option.textContent = opt.label;
        select.appendChild(option);
      });
      filterSelects[filter.id] = select;
      select.addEventListener("change", function () {
        state.filters[filter.id] = select.value;
        state.page = 1;
        render();
      });
      wrap.appendChild(select);
      ctrlRow.appendChild(wrap);
    });

    var sortWrap = el("label", "cat-select-wrap");
    sortWrap.appendChild(el("span", "", "Sort"));
    var sortSelect = document.createElement("select");
    config.columns.forEach(function (col) {
      if (col.noSort) return;
      var opt = document.createElement("option");
      opt.value = col.key;
      opt.textContent = col.label;
      if (col.key === state.sortKey) opt.selected = true;
      sortSelect.appendChild(opt);
    });
    sortSelect.addEventListener("change", function () {
      state.sortKey = sortSelect.value;
      state.page = 1;
      updateHeaders();
      render();
    });
    sortWrap.appendChild(sortSelect);
    ctrlRow.appendChild(sortWrap);

    var sortDirBtn = el("button", "cat-sort-dir", state.sortDir === 1 ? "\u2191 Asc" : "\u2193 Desc");
    sortDirBtn.type = "button";
    sortDirBtn.addEventListener("click", function () {
      state.sortDir = state.sortDir === 1 ? -1 : 1;
      sortDirBtn.textContent = state.sortDir === 1 ? "\u2191 Asc" : "\u2193 Desc";
      state.page = 1;
      updateHeaders();
      render();
    });
    ctrlRow.appendChild(sortDirBtn);

    // Cards grid container (default view!)
    var cardGrid = el("div", "cat-grid");
    cardGrid.setAttribute("aria-live", "polite");

    // Optional Table view container
    var tableWrap = el("div", "table-wrap catalog-table-wrap");
    tableWrap.hidden = true;
    var table = el("table", "catalog-table");
    table.appendChild(el("caption", "sr-only", config.caption || ""));
    var thead = el("thead");
    var headRow = el("tr");
    config.columns.forEach(function (col) {
      var th = el("th", col.align === "num" ? "num" : "");
      th.scope = "col";
      var btn = el("button", "catalog-sort", col.label);
      btn.type = "button";
      btn.addEventListener("click", function () {
        if (state.sortKey === col.key) state.sortDir = state.sortDir === 1 ? -1 : 1;
        else { state.sortKey = col.key; state.sortDir = col.defaultDir || 1; }
        sortSelect.value = state.sortKey;
        sortDirBtn.textContent = state.sortDir === 1 ? "\u2191 Asc" : "\u2193 Desc";
        state.page = 1;
        updateHeaders();
        render();
      });
      th.appendChild(btn);
      headRow.appendChild(th);
      col._th = th;
      col._btn = btn;
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = el("tbody");
    table.appendChild(tbody);
    tableWrap.appendChild(table);

    var empty = el("p", "catalog-empty", config.emptyText || "No matches. Try a broader search or clear the filters.");
    empty.hidden = true;

    // Matching Black Holes pagination style
    var pager = el("div", "bh-pager");
    var prev = el("button", "", "\u2190 Previous");
    prev.type = "button";
    var status = el("span", "", "");
    status.setAttribute("aria-live", "polite");
    var next = el("button", "", "Next \u2192");
    next.type = "button";
    prev.addEventListener("click", function () {
      if (state.page > 1) { state.page--; render(); container.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
    next.addEventListener("click", function () {
      if (state.page < lastPage()) { state.page++; render(); container.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
    pager.appendChild(prev);
    pager.appendChild(status);
    pager.appendChild(next);

    btnCards.addEventListener("click", function () {
      state.view = "cards";
      btnCards.classList.add("is-active"); btnCards.setAttribute("aria-pressed", "true");
      btnTable.classList.remove("is-active"); btnTable.setAttribute("aria-pressed", "false");
      cardGrid.hidden = false; tableWrap.hidden = true;
      render();
    });
    btnTable.addEventListener("click", function () {
      state.view = "table";
      btnTable.classList.add("is-active"); btnTable.setAttribute("aria-pressed", "true");
      btnCards.classList.remove("is-active"); btnCards.setAttribute("aria-pressed", "false");
      cardGrid.hidden = true; tableWrap.hidden = false;
      render();
    });

    container.appendChild(topRow);
    container.appendChild(searchLabel);
    container.appendChild(input);
    if (chipBar) container.appendChild(chipBar);
    container.appendChild(ctrlRow);
    container.appendChild(cardGrid);
    container.appendChild(tableWrap);
    container.appendChild(empty);
    container.appendChild(pager);

    input.addEventListener("input", debounce(function () {
      state.query = input.value.trim();
      state.page = 1;
      render();
    }, 150));

    function columnFor(key) {
      for (var i = 0; i < config.columns.length; i++) {
        if (config.columns[i].key === key) return config.columns[i];
      }
      return config.columns[0];
    }

    function updateHeaders() {
      config.columns.forEach(function (col) {
        if (state.sortKey === col.key) {
          col._th.setAttribute("aria-sort", state.sortDir === 1 ? "ascending" : "descending");
          col._btn.classList.add("is-sorted");
          col._btn.setAttribute("data-dir", state.sortDir === 1 ? "asc" : "desc");
        } else {
          col._th.removeAttribute("aria-sort");
          col._btn.classList.remove("is-sorted");
          col._btn.removeAttribute("data-dir");
        }
      });
    }

    function filteredRows() {
      var q = state.query.toLowerCase();
      var out = [];
      for (var i = 0; i < data.length; i++) {
        var row = data[i];
        var keep = true;
        for (var f = 0; f < filterConfigs.length; f++) {
          var fc = filterConfigs[f];
          var value = state.filters[fc.id];
          if (value && value !== "all" && !fc.match(row, value)) { keep = false; break; }
        }
        if (!keep) continue;
        if (q && config.search(row).toLowerCase().indexOf(q) === -1) continue;
        out.push(row);
      }
      return out;
    }

    function sortedRows(list) {
      var col = columnFor(state.sortKey);
      var getValue = col.sort || col.key;
      var dir = state.sortDir;
      return list.slice().sort(function (a, b) {
        var av = typeof getValue === "function" ? getValue(a) : a[getValue];
        var bv = typeof getValue === "function" ? getValue(b) : b[getValue];
        return compareValues(av, bv, dir);
      });
    }

    function lastPage() { return Math.max(1, Math.ceil((state.totalRows || 0) / pageSize)); }

    function colText(col, row) {
      if (col.format) return col.format(row[col.key], row);
      if (col.render) {
        var node = col.render(row);
        if (node && typeof node === "object" && node.nodeType) return node.textContent;
        return node;
      }
      return row[col.key];
    }

    function buildCard(row) {
      var spec = config.card ? config.card(row) : {};
      var badge = spec.badge || "";
      var badgeCls = "bh-cat-pill" + (spec.badgeClass ? " " + spec.badgeClass : "");
      var hasMedia = !!spec.img;
      var card = el("article", "cat-card" + (hasMedia ? " has-media" : ""));
      var body = hasMedia ? el("div", "cat-card-body") : card;

      if (hasMedia) {
        var media = el("div", "cat-card-media");
        var img = document.createElement("img");
        img.src = spec.img;
        img.alt = spec.title || "";
        img.loading = "lazy";
        img.decoding = "async";
        media.appendChild(img);
        if (badge) media.appendChild(el("span", badgeCls, badge));
        if (spec.credit) media.appendChild(el("span", "cat-card-credit", "Image: " + spec.credit));
        card.appendChild(media);
      } else if (badge) {
        var head = el("div", "cat-card-head");
        head.appendChild(el("span", badgeCls, badge));
        body.appendChild(head);
      }

      var h3 = el("h3", "cat-card-title");
      var titleText = spec.title || colText(config.columns[0], row) || "—";
      if (spec.href) {
        var a = el("a", "", titleText);
        a.href = spec.href;
        h3.appendChild(a);
      } else {
        h3.textContent = titleText;
      }
      body.appendChild(h3);

      if (spec.desc) body.appendChild(el("p", "cat-card-desc", spec.desc));

      var metaList = spec.meta || [];
      if (!spec.meta) {
        for (var ci = 1; ci < config.columns.length && metaList.length < 4; ci++) {
          var cdef = config.columns[ci];
          var val = colText(cdef, row);
          if (val !== null && val !== undefined && val !== "" && val !== "—") {
            metaList.push([cdef.label, String(val)]);
          }
        }
      }
      if (metaList.length) {
        var meta = el("div", "cat-card-meta");
        metaList.forEach(function (pair) {
          if (pair[1] === null || pair[1] === undefined || pair[1] === "" || pair[1] === "—") return;
          var item = el("div", "cat-meta-item");
          item.appendChild(el("span", "cat-meta-label", pair[0]));
          item.appendChild(el("span", "cat-meta-val", String(pair[1])));
          meta.appendChild(item);
        });
        if (meta.children.length) body.appendChild(meta);
      }

      if (spec.href) {
        var lk = el("a", "cat-card-link", (spec.linkLabel || "Open full file") + " \u2192");
        lk.href = spec.href;
        body.appendChild(lk);
      }

      if (hasMedia) card.appendChild(body);
      return card;
    }

    function render() {
      var rows = sortedRows(filteredRows());
      state.totalRows = rows.length;
      var pages = lastPage();
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * pageSize;
      var slice = rows.slice(start, start + pageSize);

      var unitLabel = rows.length === 1 ? (config.unitSingular || config.unit) : config.unit;
      count.textContent = fmt(rows.length) + " " + unitLabel;

      if (state.view === "cards") {
        cardGrid.innerHTML = "";
        var frag = document.createDocumentFragment();
        for (var i = 0; i < slice.length; i++) frag.appendChild(buildCard(slice[i]));
        cardGrid.appendChild(frag);
      } else {
        tbody.innerHTML = "";
        for (var r = 0; r < slice.length; r++) {
          var tr = el("tr");
          for (var c = 0; c < config.columns.length; c++) {
            var col = config.columns[c];
            var td = el("td", col.align === "num" ? "num" : "");
            var content = col.render ? col.render(slice[r]) : (col.format ? col.format(slice[r][col.key], slice[r]) : slice[r][col.key]);
            if (content && typeof content === "object" && content.nodeType) td.appendChild(content);
            else td.textContent = (content === null || content === undefined || content === "") ? "—" : String(content);
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        }
      }

      empty.hidden = rows.length > 0;
      if (rows.length === 0) status.textContent = "No matching entries";
      else if (pages > 1) status.textContent = "Page " + state.page + " of " + pages + " \u00B7 " + fmt(start + 1) + "\u2013" + fmt(Math.min(start + pageSize, rows.length)) + " of " + fmt(rows.length);
      else status.textContent = "Showing all " + fmt(rows.length) + " entries";

      prev.disabled = state.page <= 1 || rows.length === 0;
      next.disabled = state.page >= pages || rows.length === 0;
    }

    updateHeaders();
    render();
  }

  function initPlanets(container) {
    var data = window.PLANET_DATA;
    if (!data || !data.length) {
      container.textContent = "Planet data failed to load.";
      return;
    }
    var methods = uniqSorted(data.map(function (p) { return p.m; }));
    var methodOptions = [{ value: "all", label: "All methods" }];
    methods.forEach(function (m) { methodOptions.push({ value: m, label: m }); });

    buildExplorer(container, {
      data: data,
      unit: "planets",
      unitSingular: "planet",
      pageSize: 24,
      searchPlaceholder: "Search planet, host star or spectral type…",
      card: function (row) {
        return {
          title: row.n,
          badge: row.m || "Exoplanet",
          badgeClass: "cat-xray",
          img: window.planetPhoto ? window.planetPhoto(row) : "",
          credit: window.planetPhotoCredit ? window.planetPhotoCredit(row) : "NASA / JPL",
          href: window.planetSlug ? ("exoplanets/" + window.planetSlug(row.n) + ".html") : "",
          linkLabel: "Open exoplanet guide",
          desc: "Orbits host star " + (row.h || "—") + (row.y ? " · discovered in " + row.y : "") + (row.sp ? " (" + row.sp + ")" : "") + ".",
          meta: [
            ["Orbit", row.p != null ? fmt(row.p, 2) + " d" : "—"],
            ["Radius", row.r != null ? fmt(row.r, 2) + " R⊕" : "—"],
            ["Mass", row.ma != null ? fmt(row.ma, 2) + " M⊕" : "—"],
            ["Distance", row.d != null ? fmt(row.d, 1) + " ly" : "—"]
          ]
        };
      },
      search: function (row) {
        return [row.n, row.h, row.m, row.sp].join(" ");
      },
      filters: [{
        id: "method",
        label: "Discovery method",
        options: methodOptions,
        match: function (row, value) { return row.m === value; }
      }],
      defaultSort: { key: "y", dir: -1 },
      columns: [
        {
          key: "n", label: "Planet", sort: "n",
          render: function (row) {
            if (!window.planetSlug || !window.planetPhoto) { return row.n; }
            return objectCell("exoplanets/" + window.planetSlug(row.n) + ".html", row.n, window.planetPhoto(row), window.planetPhotoCredit ? window.planetPhotoCredit(row) : "NASA / JPL");
          }
        },
        { key: "h", label: "Host star", sort: "h" },
        {
          key: "m", label: "Method", sort: "m",
          render: function (row) { return el("span", "method-pill", row.m); }
        },
        { key: "y", label: "Year", sort: "y", align: "num", format: function (v) { return v === null || v === undefined ? "—" : String(v); } },
        { key: "p", label: "Orbit (days)", sort: "p", align: "num", format: function (v) { return fmt(v, 2); } },
        { key: "r", label: "Radius (R⊕)", sort: "r", align: "num", format: function (v) { return fmt(v, 2); } },
        { key: "ma", label: "Mass (M⊕)", sort: "ma", align: "num", format: function (v) { return fmt(v, 2); } },
        { key: "t", label: "Temp (K)", sort: "t", align: "num", format: function (v) { return fmt(v, 0); } },
        { key: "d", label: "Distance (ly)", sort: "d", align: "num", format: function (v) { return fmt(v, 1); } }
      ],
      caption: "Confirmed exoplanets from the NASA Exoplanet Archive",
      emptyText: "No planets match those filters."
    });
  }

  function initStars(container) {
    var data = window.STAR_DATA;
    if (!data || !data.length) {
      container.textContent = "Star data failed to load.";
      return;
    }
    var constellations = uniqSorted(data.map(function (s) { return s.c; }));
    var constellationOptions = [{ value: "all", label: "All constellations" }];
    constellations.forEach(function (c) { constellationOptions.push({ value: c, label: c }); });

    var spectralOptions = [
      { value: "all", label: "All spectral classes" },
      { value: "O", label: "O - hot blue" },
      { value: "B", label: "B - blue-white" },
      { value: "A", label: "A - white" },
      { value: "F", label: "F - yellow-white" },
      { value: "G", label: "G - yellow (Sun-like)" },
      { value: "K", label: "K - orange" },
      { value: "M", label: "M - red" },
      { value: "Other", label: "Other / unknown" }
    ];

    function spectralClass(row) {
      var s = row.s;
      if (!s) { return "Other"; }
      var c = s.charAt(0).toUpperCase();
      return "OBAFGKM".indexOf(c) >= 0 ? c : "Other";
    }

    buildExplorer(container, {
      data: data,
      unit: "stars",
      unitSingular: "star",
      pageSize: 24,
      searchPlaceholder: "Search star name, constellation or spectral type…",
      card: function (row) {
        return {
          title: row.n,
          badge: row.s ? ("Class " + row.s.charAt(0).toUpperCase()) : "Star",
          badgeClass: "cat-famous",
          desc: (row.c ? "Located in " + row.c : "Cataloged star") + (row.s ? " · spectral type " + row.s : "") + ".",
          meta: [
            ["Distance", row.d != null ? fmt(row.d, 1) + " ly" : "—"],
            ["App. mag", row.m != null ? fmt(row.m, 2) : "—"],
            ["Abs. mag", row.ab != null ? fmt(row.ab, 2) : "—"],
            ["Luminosity", row.l != null ? fmtLum(row.l) + " L☉" : "—"]
          ]
        };
      },
      search: function (row) {
        return [row.n, row.c, row.s].join(" ");
      },
      filters: [
        {
          id: "constellation",
          label: "Constellation",
          options: constellationOptions,
          match: function (row, value) { return row.c === value; }
        },
        {
          id: "spectral",
          label: "Spectral class",
          options: spectralOptions,
          match: function (row, value) { return spectralClass(row) === value; }
        }
      ],
      defaultSort: { key: "m", dir: 1 },
      columns: [
        { key: "n", label: "Star", sort: "n" },
        { key: "c", label: "Constellation", sort: "c" },
        { key: "d", label: "Distance (ly)", sort: "d", align: "num", format: function (v) { return fmt(v, 1); } },
        { key: "m", label: "App. mag", sort: "m", align: "num", format: function (v) { return fmt(v, 2); } },
        { key: "ab", label: "Abs. mag", sort: "ab", align: "num", format: function (v) { return fmt(v, 2); } },
        { key: "s", label: "Spectral type", sort: "s" },
        { key: "l", label: "Luminosity (L☉)", sort: "l", align: "num", format: function (v) { return fmtLum(v); } }
      ],
      caption: "Brightest and named stars from the HYG database",
      emptyText: "No stars match those filters."
    });
  }

  function initGalaxyTypes(container) {
    var data = window.GALAXY_TYPE_DATA;
    if (!data || !data.length) {
      container.textContent = "Galaxy type data failed to load.";
      return;
    }

    var counts = {};
    var known = {};
    data.forEach(function (row) {
      counts[row.f] = (counts[row.f] || 0) + 1;
      known[row.f] = true;
    });

    var familyKeys = GALAXY_FAMILY_ORDER.filter(function (key) { return known[key]; });
    var familyOptions = [{ value: "all", label: "All families" }];
    familyKeys.forEach(function (key) {
      familyOptions.push({
        value: key,
        label: galaxyFamilyLabel(key) + " (" + fmt(counts[key]) + ")"
      });
    });

    buildExplorer(container, {
      data: data,
      unit: "galaxy types",
      unitSingular: "galaxy type",
      pageSize: 24,
      searchPlaceholder: "Search a type, family or definition...",
      card: function (row) {
        return {
          title: row.n,
          badge: galaxyFamilyLabel(row.f),
          badgeClass: "cat-merger",
          desc: row.d,
          meta: []
        };
      },
      search: function (row) {
        return [row.n, galaxyFamilyLabel(row.f), row.d].join(" ");
      },
      filters: [{
        id: "family",
        label: "Family",
        options: familyOptions,
        match: function (row, value) { return row.f === value; }
      }],
      defaultSort: { key: "n", dir: 1 },
      columns: [
        { key: "n", label: "Galaxy type", sort: "n" },
        {
          key: "f", label: "Family",
          sort: function (row) { return galaxyFamilyLabel(row.f); },
          render: function (row) {
            return el("span", "galaxy-family-pill galaxy-family-" + row.f, galaxyFamilyLabel(row.f));
          }
        },
        {
          key: "d", label: "Definition",
          render: function (row) {
            return el("span", "galaxy-definition", row.d);
          }
        }
      ],
      caption: "Galaxy types and classifications",
      emptyText: "No galaxy types match those filters."
    });
  }

  function initSatelliteMissions(container) {
    var data = window.SATELLITE_MISSION_DATA;
    if (!data || !data.length) {
      container.textContent = "Satellite mission data failed to load.";
      return;
    }

    var typeCounts = {};
    var orbitCounts = {};
    var userCounts = {};
    data.forEach(function (row) {
      typeCounts[row.t] = (typeCounts[row.t] || 0) + 1;
      orbitCounts[row.r] = (orbitCounts[row.r] || 0) + 1;
      userCounts[row.u] = (userCounts[row.u] || 0) + 1;
    });

    var typeOptions = [{ value: "all", label: "All purposes" }];
    SATELLITE_TYPE_ORDER.forEach(function (key) {
      if (!typeCounts[key]) { return; }
      typeOptions.push({
        value: key,
        label: satelliteTypeLabel(key) + " (" + fmt(typeCounts[key]) + ")"
      });
    });

    var orbitOptions = [{ value: "all", label: "All orbits" }];
    SATELLITE_ORBIT_ORDER.forEach(function (key) {
      if (!orbitCounts[key]) { return; }
      orbitOptions.push({
        value: key,
        label: satelliteOrbitLabel(key) + " (" + fmt(orbitCounts[key]) + ")"
      });
    });

    var userOptions = [{ value: "all", label: "All users" }];
    SATELLITE_USER_ORDER.forEach(function (key) {
      if (!userCounts[key]) { return; }
      userOptions.push({
        value: key,
        label: key + " (" + fmt(userCounts[key]) + ")"
      });
    });

    buildExplorer(container, {
      data: data,
      unit: "satellite missions",
      unitSingular: "satellite mission",
      pageSize: 24,
      searchPlaceholder: "Search " + fmt(data.length) + " satellites, operators or countries…",
      card: function (row) {
        return {
          title: row.n,
          badge: satelliteTypeLabel(row.t),
          badgeClass: "cat-theory",
          desc: satelliteDetails(row),
          meta: [
            ["Operator", row.o || "—"],
            ["Country", row.c || "—"],
            ["Orbit", satelliteOrbitLabel(row.r) + (row.rt ? " · " + row.rt : "")],
            ["Launched", row.y ? String(row.y) : "—"]
          ]
        };
      },
      search: function (row) {
        return [row.n, row.o, row.c, row.u, satelliteTypeLabel(row.t), row.r, row.rt, row.p, row.v, row.i].join(" ");
      },
      filters: [
        {
          id: "type",
          label: "Purpose",
          options: typeOptions,
          match: function (row, value) { return row.t === value; }
        },
        {
          id: "orbit",
          label: "Orbit",
          options: orbitOptions,
          match: function (row, value) { return row.r === value; }
        },
        {
          id: "users",
          label: "Users",
          options: userOptions,
          match: function (row, value) { return row.u === value; }
        }
      ],
      defaultSort: { key: "y", dir: -1 },
      columns: [
        { key: "n", label: "Satellite / mission", sort: "n" },
        {
          key: "t", label: "Purpose",
          sort: function (row) { return satelliteTypeLabel(row.t); },
          render: function (row) {
            return el("span", "satellite-type-pill satellite-type-" + row.t, satelliteTypeLabel(row.t));
          }
        },
        {
          key: "o", label: "Operator / country", sort: "o",
          render: function (row) {
            var wrap = el("span", "satellite-operator");
            wrap.appendChild(el("span", "satellite-operator-name", row.o));
            wrap.appendChild(el("span", "satellite-country", row.c));
            return wrap;
          }
        },
        {
          key: "r", label: "Orbit",
          sort: function (row) { return SATELLITE_ORBIT_ORDER.indexOf(row.r); },
          render: function (row) {
            var wrap = el("span", "satellite-orbit");
            wrap.appendChild(el("span", "satellite-orbit-pill satellite-orbit-" + row.r.toLowerCase(), satelliteOrbitLabel(row.r)));
            if (row.rt) { wrap.appendChild(el("span", "satellite-orbit-type", row.rt)); }
            return wrap;
          }
        },
        {
          key: "y", label: "Launched", sort: "y", align: "num",
          format: function (v) { return v === null || v === undefined ? "—" : String(v); }
        },
        {
          key: "details", label: "Details",
          sort: function (row) { return satelliteDetails(row); },
          render: function (row) {
            return el("span", "satellite-details", satelliteDetails(row));
          }
        }
      ],
      caption: "Operational satellites from the UCS Satellite Database, 1 May 2023",
      emptyText: "No satellite missions match those filters."
    });
  }

  function initConstellations(container) {
    var data = window.CONSTELLATION_DATA;
    if (!data || !data.length) {
      container.textContent = "Constellation data failed to load.";
      return;
    }

    data = data.slice().sort(function (a, b) { return a.n.localeCompare(b.n); });

    container.innerHTML = "";

    var toolbar = el("div", "catalog-toolbar");

    var searchWrap = el("div", "catalog-search");
    var inputId = container.id + "-search";
    var searchLabel = el("label", "sr-only", "Search constellations");
    searchLabel.setAttribute("for", inputId);
    var input = el("input", "");
    input.type = "search";
    input.id = inputId;
    input.placeholder = "Search by name, star, object or story…";
    input.autocomplete = "off";
    searchWrap.appendChild(searchLabel);
    searchWrap.appendChild(input);
    toolbar.appendChild(searchWrap);

    var filterBar = el("div", "catalog-filters");

    var skyWrap = el("label", "catalog-filter");
    skyWrap.appendChild(el("span", "", "Sky"));
    var skySelect = document.createElement("select");
    [
      { value: "all", label: "Whole sky" },
      { value: "N", label: "Northern" },
      { value: "Eq", label: "Equatorial" },
      { value: "S", label: "Southern" }
    ].forEach(function (opt) {
      var o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.label;
      skySelect.appendChild(o);
    });
    skyWrap.appendChild(skySelect);
    filterBar.appendChild(skyWrap);

    var zodWrap = el("label", "catalog-filter");
    zodWrap.appendChild(el("span", "", "Zodiac"));
    var zodSelect = document.createElement("select");
    [
      { value: "all", label: "All constellations" },
      { value: "yes", label: "Zodiac only" },
      { value: "no", label: "Outside the zodiac" }
    ].forEach(function (opt) {
      var o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.label;
      zodSelect.appendChild(o);
    });
    zodWrap.appendChild(zodSelect);
    filterBar.appendChild(zodWrap);

    toolbar.appendChild(filterBar);

    var count = el("p", "catalog-count");
    count.setAttribute("aria-live", "polite");
    toolbar.appendChild(count);

    var grid = el("div", "constellation-grid");
    var empty = el("p", "catalog-empty", "No constellations match those filters.");
    empty.hidden = true;

    container.appendChild(toolbar);
    container.appendChild(grid);
    container.appendChild(empty);

    function metaRow(term, value) {
      var row = el("div");
      row.appendChild(el("dt", "", term));
      row.appendChild(el("dd", "", value));
      return row;
    }

    function openConstellationLightbox(c, src) {
      var lb = document.querySelector(".lightbox.const-lb");
      if (!lb) {
        lb = document.createElement("div");
        lb.className = "lightbox const-lb";
        lb.setAttribute("role", "dialog");
        lb.setAttribute("aria-modal", "true");
        lb.setAttribute("aria-label", "Constellation star chart viewer");
        lb.innerHTML =
          '<button type="button" class="lightbox-close" aria-label="Close chart viewer">&times;</button>' +
          '<div class="lightbox-inner">' +
            '<img class="lightbox-img" src="" alt="">' +
            '<div class="lightbox-meta">' +
              '<strong class="lightbox-title"></strong>' +
              '<span class="lightbox-credit"></span>' +
            '</div>' +
          '</div>';
        document.body.appendChild(lb);
        lb.addEventListener("click", function (e) {
          if (e.target === lb || e.target.classList.contains("lightbox-close")) {
            lb.classList.remove("open");
            document.body.style.overflow = "";
          }
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && lb.classList.contains("open")) {
            lb.classList.remove("open");
            document.body.style.overflow = "";
          }
        });
      }
      lb.querySelector(".lightbox-img").src = src;
      lb.querySelector(".lightbox-img").alt = c.n + " (" + c.a + ") star chart";
      lb.querySelector(".lightbox-title").textContent = c.n + " (" + c.a + ") — " + c.m;
      var skyLabel = c.h === "N" ? "Northern sky" : (c.h === "S" ? "Southern sky" : "Equatorial sky");
      lb.querySelector(".lightbox-credit").textContent = skyLabel + (c.z ? " · Zodiac" : "") + " · Brightest: " + c.b + " · Coordinates: d3-celestial (BSD 3-Clause)";
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function makeCard(c) {
      var card = el("article", "constellation-card");
      card.id = "const-" + c.a.toLowerCase();

      var chartSrc = "../images/constellations/" + c.a.toLowerCase() + ".svg";
      var media = document.createElement("button");
      media.type = "button";
      media.className = "constellation-chart-wrap";
      media.setAttribute("aria-label", "Inspect " + c.n + " star chart");
      var img = document.createElement("img");
      img.src = chartSrc;
      img.alt = c.n + " (" + c.a + ") astronomical star chart showing its stick figure, brightest stars, and official IAU boundary";
      img.width = 480;
      img.height = 320;
      img.loading = "lazy";
      img.decoding = "async";
      media.appendChild(img);
      media.appendChild(el("span", "constellation-zoom-hint", "Inspect chart ↗"));
      media.addEventListener("click", function () { openConstellationLightbox(c, chartSrc); });
      card.appendChild(media);

      var body = el("div", "constellation-card-body");

      var head = el("div", "constellation-card-head");
      var title = el("h3");
      title.appendChild(document.createTextNode(c.n + " "));
      var abbr = el("span", "constellation-abbr", c.a);
      title.appendChild(abbr);
      head.appendChild(title);
      if (c.z) { head.appendChild(el("span", "tag zodiac-tag", "Zodiac")); }
      body.appendChild(head);

      body.appendChild(el("p", "constellation-meaning", c.m));

      var meta = el("dl", "constellation-meta");
      var sky = c.h === "N" ? "Northern" : (c.h === "S" ? "Southern" : "Equatorial");
      meta.appendChild(metaRow("Sky", sky));
      meta.appendChild(metaRow("Brightest star", c.b));
      meta.appendChild(metaRow("Highlights", c.o));
      body.appendChild(meta);

      body.appendChild(el("p", "constellation-note", c.t));
      card.appendChild(body);
      return card;
    }

    function render() {
      var q = input.value.trim().toLowerCase();
      var sky = skySelect.value;
      var zod = zodSelect.value;
      var matches = data.filter(function (c) {
        if (sky !== "all" && c.h !== sky) { return false; }
        if (zod === "yes" && !c.z) { return false; }
        if (zod === "no" && c.z) { return false; }
        if (q) {
          var haystack = [c.n, c.a, c.m, c.b, c.o, c.t].join(" ").toLowerCase();
          if (haystack.indexOf(q) === -1) { return false; }
        }
        return true;
      });

      grid.innerHTML = "";
      var frag = document.createDocumentFragment();
      matches.forEach(function (c) { frag.appendChild(makeCard(c)); });
      grid.appendChild(frag);

      count.textContent = fmt(matches.length) + (matches.length === 1 ? " constellation" : " constellations");
      empty.hidden = matches.length > 0;
    }

    input.addEventListener("input", debounce(render, 140));
    skySelect.addEventListener("change", render);
    zodSelect.addEventListener("change", render);

    render();
  }

  function init() {
    var planetBox = document.getElementById("planet-catalog");
    if (planetBox) { initPlanets(planetBox); }
    var starBox = document.getElementById("star-catalog");
    if (starBox) { initStars(starBox); }
    var galaxyBox = document.getElementById("galaxy-catalog");
    if (galaxyBox) { initGalaxyTypes(galaxyBox); }
    var satelliteBox = document.getElementById("satellite-catalog");
    if (satelliteBox) { initSatelliteMissions(satelliteBox); }
    var constellationBox = document.getElementById("constellation-catalog");
    if (constellationBox) { initConstellations(constellationBox); }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
