(function () {
  "use strict";

  var CONSTELLATION_NAMES = {
    And: "Andromeda", Ant: "Antlia", Aps: "Apus", Aqr: "Aquarius", Aql: "Aquila", Ara: "Ara",
    Ari: "Aries", Aur: "Auriga", Boo: "Boötes", Cae: "Caelum", Cam: "Camelopardalis", Cnc: "Cancer",
    CVn: "Canes Venatici", CMa: "Canis Major", CMi: "Canis Minor", Cap: "Capricornus", Car: "Carina",
    Cas: "Cassiopeia", Cen: "Centaurus", Cep: "Cepheus", Cet: "Cetus", Cha: "Chamaeleon",
    Cir: "Circinus", Col: "Columba", Com: "Coma Berenices", CrA: "Corona Australis",
    CrB: "Corona Borealis", Crv: "Corvus", Crt: "Crater", Cru: "Crux", Cyg: "Cygnus", Del: "Delphinus",
    Dor: "Dorado", Dra: "Draco", Equ: "Equuleus", Eri: "Eridanus", For: "Fornax", Gem: "Gemini",
    Gru: "Grus", Her: "Hercules", Hor: "Horologium", Hya: "Hydra", Hyi: "Hydrus", Ind: "Indus",
    Lac: "Lacerta", Leo: "Leo", LMi: "Leo Minor", Lep: "Lepus", Lib: "Libra", Lup: "Lupus",
    Lyn: "Lynx", Lyr: "Lyra", Men: "Mensa", Mic: "Microscopium", Mon: "Monoceros", Mus: "Musca",
    Nor: "Norma", Oct: "Octans", Oph: "Ophiuchus", Ori: "Orion", Pav: "Pavo", Peg: "Pegasus",
    Per: "Perseus", Phe: "Phoenix", Pic: "Pictor", Psc: "Pisces", PsA: "Piscis Austrinus",
    Pup: "Puppis", Pyx: "Pyxis", Ret: "Reticulum", Sge: "Sagitta", Sgr: "Sagittarius",
    Sco: "Scorpius", Scl: "Sculptor", Sct: "Scutum", Ser: "Serpens", Sex: "Sextans", Tau: "Taurus",
    Tel: "Telescopium", Tri: "Triangulum", TrA: "Triangulum Australe", Tuc: "Tucana",
    UMa: "Ursa Major", UMi: "Ursa Minor", Vel: "Vela", Vir: "Virgo", Vol: "Volans", Vul: "Vulpecula",
    Se1: "Serpens Caput", Se2: "Serpens Cauda"
  };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) { node.className = cls; }
    if (text !== undefined && text !== null) { node.textContent = String(text); }
    return node;
  }

  function link(href, label) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    return a;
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
      var context = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(context, args); }, wait);
    };
  }

  function fmt(value, digits) {
    if (value === null || value === undefined || (typeof value === "number" && !isFinite(value))) {
      return "—";
    }
    if (typeof value !== "number") { return String(value); }
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: digits || 0,
      minimumFractionDigits: 0
    }).format(value);
  }

  function fmtSci(value, digits) {
    if (value === null || value === undefined || !isFinite(value) || value === 0) { return "—"; }
    return value.toExponential(digits || 2);
  }

  function fmtAge(value) {
    if (value === null || value === undefined || !isFinite(value)) { return "—"; }
    if (value >= 1e9) { return fmt(value / 1e9, 2) + " Gyr"; }
    if (value >= 1e6) { return fmt(value / 1e6, 2) + " Myr"; }
    if (value >= 1e3) { return fmt(value / 1e3, 2) + " kyr"; }
    return fmt(value, 0) + " yr";
  }

  function fmtSize(row) {
    if (!row.size) { return "—"; }
    if (row.size2 && row.size2 !== row.size) { return fmt(row.size, 2) + "′ × " + fmt(row.size2, 2) + "′"; }
    return fmt(row.size, 2) + "′";
  }

  function fmtDistanceKly(kpc) {
    return kpc ? fmt(kpc * 3.26156, 2) + " kly" : "—";
  }

  function constellation(abbr) {
    return CONSTELLATION_NAMES[abbr] || abbr || "—";
  }

  function pulsarTags(row) {
    var labels = [];
    var tags = row.tags || [];
    if (tags.indexOf("millisecond") !== -1) { labels.push("Millisecond"); }
    if (tags.indexOf("binary") !== -1) { labels.push("Binary"); }
    if (tags.indexOf("magnetar") !== -1) { labels.push("Magnetar"); }
    if (tags.indexOf("high-energy") !== -1) { labels.push("High-energy"); }
    if (tags.indexOf("normal") !== -1) { labels.push("Normal"); }
    return labels.length ? labels.join(", ") : "Pulsar";
  }

  function telescopeGroup(row) {
    var text = ((row.section || "") + " " + (row.type || "")).toLowerCase();
    if (/gravitational/.test(text)) { return "Gravitational wave"; }
    if (/gamma/.test(text)) { return "Gamma ray"; }
    if (/x-ray/.test(text)) { return "X-ray"; }
    if (/ultraviolet|\buv\b/.test(text)) { return "Ultraviolet"; }
    if (/infrared|submillimetre|submillimeter|millimeter|microwave|terahertz/.test(text)) { return "Infrared & radio"; }
    if (/radio/.test(text)) { return "Radio"; }
    if (/visible|optical/.test(text)) { return "Visible"; }
    return "Other";
  }

  function uniqSorted(values) {
    var seen = {};
    var out = [];
    values.forEach(function (value) {
      if (value === null || value === undefined || value === "") { return; }
      if (!seen[value]) { seen[value] = true; out.push(value); }
    });
    out.sort(function (a, b) { return String(a).localeCompare(String(b)); });
    return out;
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
    var data = config.data || [];
    if (!data.length) {
      container.textContent = "Catalogue data is unavailable.";
      return;
    }

    var pageSize = config.pageSize || 24;
    var state = {
      query: "",
      filters: {},
      sortKey: config.defaultSort.key,
      sortDir: config.defaultSort.dir || 1,
      page: 1,
      total: 0,
      view: "cards"
    };

    container.classList.add("cat-shell");
    container.innerHTML = "";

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

    if (primaryFilter && primaryFilter.options.length <= 13) {
      chipBar = el("div", "bh-chips");
      chipBar.setAttribute("role", "group");
      chipBar.setAttribute("aria-label", primaryFilter.label);
      primaryFilter.options.forEach(function (opt) {
        var cnt = opt.value === "all" ? data.length : data.filter(function (r) { return primaryFilter.match(r, opt.value); }).length;
        var chip = el("button", "bh-chip" + (opt.value === "all" ? " is-active" : ""), opt.label + " (" + fmt(cnt) + ")");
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

    var ctrlRow = el("div", "cat-controls-row");
    filterConfigs.forEach(function (filter, idx) {
      if (chipBar && idx === 0) return;
      var wrap = el("label", "cat-select-wrap");
      wrap.appendChild(el("span", "", filter.label));
      var select = document.createElement("select");
      filter.options.forEach(function (option) {
        var node = document.createElement("option");
        node.value = option.value;
        node.textContent = option.label;
        select.appendChild(node);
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
    config.columns.forEach(function (column) {
      var opt = document.createElement("option");
      opt.value = column.key;
      opt.textContent = column.label;
      if (column.key === state.sortKey) opt.selected = true;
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

    var cardGrid = el("div", "cat-grid");
    cardGrid.setAttribute("aria-live", "polite");

    var tableWrap = el("div", "table-wrap catalog-table-wrap");
    tableWrap.hidden = true;
    var table = el("table", "catalog-table");
    table.appendChild(el("caption", "sr-only", config.caption));
    var thead = el("thead");
    var headRow = el("tr");
    config.columns.forEach(function (column) {
      var th = el("th", column.align === "num" ? "num" : "");
      th.scope = "col";
      var button = el("button", "catalog-sort", column.label);
      button.type = "button";
      button.addEventListener("click", function () {
        if (state.sortKey === column.key) state.sortDir = state.sortDir === 1 ? -1 : 1;
        else { state.sortKey = column.key; state.sortDir = column.defaultDir || 1; }
        sortSelect.value = state.sortKey;
        sortDirBtn.textContent = state.sortDir === 1 ? "\u2191 Asc" : "\u2193 Desc";
        state.page = 1;
        updateHeaders();
        render();
      });
      th.appendChild(button);
      headRow.appendChild(th);
      column._th = th;
      column._button = button;
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    var tbody = el("tbody");
    table.appendChild(tbody);
    tableWrap.appendChild(table);

    var empty = el("p", "catalog-empty", "No matches. Try a broader search or clear the filters.");
    empty.hidden = true;

    var pager = el("div", "bh-pager");
    var prev = el("button", "", "\u2190 Previous");
    prev.type = "button";
    var status = el("span", "", "");
    status.setAttribute("aria-live", "polite");
    var next = el("button", "", "Next \u2192");
    next.type = "button";
    prev.addEventListener("click", function () {
      if (state.page > 1) { state.page -= 1; render(); container.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
    next.addEventListener("click", function () {
      if (state.page < lastPage()) { state.page += 1; render(); container.scrollIntoView({ behavior: "smooth", block: "start" }); }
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
      state.query = input.value.trim().toLowerCase();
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
      config.columns.forEach(function (column) {
        if (state.sortKey === column.key) {
          column._th.setAttribute("aria-sort", state.sortDir === 1 ? "ascending" : "descending");
          column._button.classList.add("is-sorted");
          column._button.setAttribute("data-dir", state.sortDir === 1 ? "asc" : "desc");
        } else {
          column._th.removeAttribute("aria-sort");
          column._button.classList.remove("is-sorted");
          column._button.removeAttribute("data-dir");
        }
      });
    }

    function filteredRows() {
      var query = state.query;
      return data.filter(function (row) {
        for (var i = 0; i < filterConfigs.length; i++) {
          var filter = filterConfigs[i];
          var value = state.filters[filter.id];
          if (value && value !== "all" && !filter.match(row, value)) return false;
        }
        if (query && config.search(row).toLowerCase().indexOf(query) === -1) return false;
        return true;
      });
    }

    function sortedRows(list) {
      var column = columnFor(state.sortKey);
      var getter = column.sort || column.key;
      return list.slice().sort(function (a, b) {
        var av = typeof getter === "function" ? getter(a) : a[getter];
        var bv = typeof getter === "function" ? getter(b) : b[getter];
        return compareValues(av, bv, state.sortDir);
      });
    }

    function lastPage() { return Math.max(1, Math.ceil(state.total / pageSize)); }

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
      var titleText = spec.title || row.n || "—";
      if (spec.href) {
        var a = el("a", "", titleText);
        a.href = spec.href;
        h3.appendChild(a);
      } else h3.textContent = titleText;
      body.appendChild(h3);

      if (spec.desc) body.appendChild(el("p", "cat-card-desc", spec.desc));

      var metaList = spec.meta || [];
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
      state.total = rows.length;
      var pages = lastPage();
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * pageSize;
      var slice = rows.slice(start, start + pageSize);
      var unit = rows.length === 1 ? (config.unitSingular || config.unit) : config.unit;
      count.textContent = fmt(rows.length) + " " + unit;

      if (state.view === "cards") {
        cardGrid.innerHTML = "";
        var frag = document.createDocumentFragment();
        slice.forEach(function (row) { frag.appendChild(buildCard(row)); });
        cardGrid.appendChild(frag);
      } else {
        tbody.innerHTML = "";
        slice.forEach(function (row) {
          var tr = el("tr");
          config.columns.forEach(function (column) {
            var td = el("td", column.align === "num" ? "num" : "");
            var content = column.render ? column.render(row) : row[column.key];
            if (content && typeof content === "object" && content.nodeType) td.appendChild(content);
            else td.textContent = (content === null || content === undefined || content === "") ? "—" : String(content);
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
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

  function initNebulae() {
    var box = document.getElementById("nebula-catalog");
    var data = window.NEBULA_DATA;
    if (!box || !data) { return; }
    var types = uniqSorted(data.map(function (row) { return row.tl; }));
    var sources = uniqSorted(data.map(function (row) { return row.src; }));
    buildExplorer(box, {
      data: data,
      unit: "nebulae",
      unitSingular: "nebula",
      pageSize: 24,
      caption: "Catalogue of nebulae",
      card: function (row) {
        return {
          title: row.n,
          badge: row.tl || "Nebula",
          badgeClass: "cat-quasar",
          img: window.nebulaPhoto ? window.nebulaPhoto(row) : "",
          credit: window.nebulaPhotoCredit ? window.nebulaPhotoCredit(row) : "NASA / JPL",
          href: "nebulae/" + row.s + ".html",
          linkLabel: "Open nebula guide",
          desc: (row.c ? "In " + constellation(row.c) : "Deep-sky nebula") + (row.src ? " · " + row.src + " catalogue" : "") + ".",
          meta: [
            ["Size", fmtSize(row)],
            ["Magnitude", fmt(row.mag, 2)],
            ["RA", row.ras || "—"],
            ["Dec", row.decs || "—"]
          ]
        };
      },
      searchPlaceholder: "Search by name, type, constellation or catalogue ID…",
      defaultSort: { key: "n", dir: 1 },
      search: function (row) { return [row.n, row.tl, row.c, row.cn, (row.ids || []).join(" "), row.src].join(" "); },
      filters: [
        { id: "type", label: "Type", options: [{ value: "all", label: "All types" }].concat(types.map(function (value) { return { value: value, label: value }; })), match: function (row, value) { return row.tl === value; } },
        { id: "source", label: "Catalogue", options: [{ value: "all", label: "All catalogues" }].concat(sources.map(function (value) { return { value: value, label: value }; })), match: function (row, value) { return row.src === value; } }
      ],
      columns: [
        { key: "n", label: "Nebula", render: function (row) { if (!window.nebulaPhoto) { return link("nebulae/" + row.s + ".html", row.n); } return objectCell("nebulae/" + row.s + ".html", row.n, window.nebulaPhoto(row), window.nebulaPhotoCredit ? window.nebulaPhotoCredit(row) : "NASA / JPL"); } },
        { key: "tl", label: "Type" },
        { key: "c", label: "Constellation", render: function (row) { return constellation(row.c); } },
        { key: "size", label: "Size", align: "num", sort: "size", render: function (row) { return fmtSize(row); } },
        { key: "mag", label: "Magnitude", align: "num", render: function (row) { return fmt(row.mag, 2); } },
        { key: "ras", label: "Right ascension" },
        { key: "decs", label: "Declination" }
      ]
    });
  }

  function initPulsars() {
    var box = document.getElementById("pulsar-catalog");
    var data = window.PULSAR_DATA;
    if (!box || !data) { return; }
    buildExplorer(box, {
      data: data,
      unit: "pulsars",
      unitSingular: "pulsar",
      pageSize: 24,
      caption: "Catalogue of pulsars",
      card: function (row) {
        return {
          title: row.n,
          badge: pulsarTags(row).split(", ")[0],
          badgeClass: "cat-xray",
          href: "pulsars/" + row.s + ".html",
          linkLabel: "Open pulsar file",
          desc: pulsarTags(row) + " neutron star" + (row.assoc ? " · associated with " + row.assoc : "") + (row.survey ? " (" + row.survey + ")" : "") + ".",
          meta: [
            ["Period", row.p != null ? fmt(row.p, 3) + " ms" : "—"],
            ["Distance", fmtDistanceKly(row.dist)],
            ["Age", fmtAge(row.age)],
            ["DM", row.dm != null ? fmt(row.dm, 2) + " pc cm⁻³" : "—"]
          ]
        };
      },
      searchPlaceholder: "Search by name, class, survey or association…",
      defaultSort: { key: "n", dir: 1 },
      search: function (row) { return [row.n, pulsarTags(row), row.type, row.binary, row.survey, row.assoc].join(" "); },
      filters: [
        {
          id: "class",
          label: "Class",
          options: [
            { value: "all", label: "All classes" },
            { value: "millisecond", label: "Millisecond" },
            { value: "binary", label: "Binary" },
            { value: "magnetar", label: "Magnetar" },
            { value: "high-energy", label: "High-energy" },
            { value: "normal", label: "Normal" }
          ],
          match: function (row, value) { return (row.tags || []).indexOf(value) !== -1; }
        }
      ],
      columns: [
        { key: "n", label: "Pulsar", render: function (row) { return link("pulsars/" + row.s + ".html", row.n); } },
        { key: "tags", label: "Class", render: function (row) { return pulsarTags(row); } },
        { key: "p", label: "Period", align: "num", render: function (row) { return fmt(row.p, 5) + " ms"; } },
        { key: "dist", label: "Distance", align: "num", render: function (row) { return fmtDistanceKly(row.dist); } },
        { key: "age", label: "Characteristic age", align: "num", render: function (row) { return fmtAge(row.age); } },
        { key: "dm", label: "Dispersion measure", align: "num", render: function (row) { return fmt(row.dm, 3) + " pc cm⁻³"; } },
        { key: "ras", label: "Right ascension" },
        { key: "decs", label: "Declination" }
      ]
    });
  }

  function initQuasars() {
    var box = document.getElementById("quasar-catalog");
    var data = window.QUASAR_DATA;
    if (!box || !data) { return; }
    var subs = uniqSorted(data.map(function (row) { return row.sub; }));
    buildExplorer(box, {
      data: data,
      unit: "quasars",
      unitSingular: "quasar",
      pageSize: 24,
      caption: "Catalogue of quasars",
      card: function (row) {
        return {
          title: row.n,
          badge: row.sub || "Quasar",
          badgeClass: "cat-quasar",
          href: "quasars/" + row.s + ".html",
          linkLabel: "Open quasar file",
          desc: "Active supermassive black hole from SDSS DR18" + (row.year ? " (" + row.year + ")" : "") + ".",
          meta: [
            ["Redshift z", row.z != null ? fmt(row.z, 4) : "—"],
            ["Lookback", row.lb != null ? fmt(row.lb, 2) + " Gyr" : "—"],
            ["Distance", row.com != null ? fmt(row.com, 2) + " Gly" : "—"],
            ["Magnitude", row.mag != null ? fmt(row.mag, 2) : "—"]
          ]
        };
      },
      searchPlaceholder: "Search by designation, subclass or SDSS plate…",
      defaultSort: { key: "n", dir: 1 },
      search: function (row) { return [row.n, row.sub, row.subRaw, (row.ids || []).join(" ")].join(" "); },
      filters: [
        {
          id: "redshift",
          label: "Redshift",
          options: [
            { value: "all", label: "All redshifts" },
            { value: "low", label: "z < 1" },
            { value: "mid", label: "1 ≤ z < 2" },
            { value: "high", label: "2 ≤ z < 4" },
            { value: "veryhigh", label: "z ≥ 4" }
          ],
          match: function (row, value) {
            if (value === "low") { return row.z < 1; }
            if (value === "mid") { return row.z >= 1 && row.z < 2; }
            if (value === "high") { return row.z >= 2 && row.z < 4; }
            if (value === "veryhigh") { return row.z >= 4; }
            return true;
          }
        },
        { id: "subclass", label: "Subclass", options: [{ value: "all", label: "All subclasses" }].concat(subs.map(function (value) { return { value: value, label: value }; })), match: function (row, value) { return row.sub === value; } }
      ],
      columns: [
        { key: "n", label: "Quasar", render: function (row) { return link("quasars/" + row.s + ".html", row.n); } },
        { key: "z", label: "Redshift", align: "num", render: function (row) { return fmt(row.z, 5); } },
        { key: "lb", label: "Lookback time", align: "num", render: function (row) { return fmt(row.lb, 2) + " Gyr"; } },
        { key: "com", label: "Comoving distance", align: "num", render: function (row) { return fmt(row.com, 2) + " Gly"; } },
        { key: "mag", label: "Apparent magnitude", align: "num", render: function (row) { return fmt(row.mag, 2); } },
        { key: "sub", label: "Subclass" },
        { key: "ras", label: "Right ascension" },
        { key: "decs", label: "Declination" }
      ]
    });
  }

  function initTelescopes() {
    var box = document.getElementById("telescope-catalog");
    var data = window.TELESCOPE_DATA;
    if (!box || !data) { return; }
    var statuses = uniqSorted(data.map(function (row) { return row.status; }));
    var groups = uniqSorted(data.map(function (row) { return telescopeGroup(row); }));
    buildExplorer(box, {
      data: data,
      unit: "space telescopes",
      unitSingular: "space telescope",
      pageSize: 24,
      caption: "Catalogue of space telescopes",
      card: function (row) {
        return {
          title: row.n,
          badge: telescopeGroup(row),
          badgeClass: "cat-famous",
          href: "telescopes/" + row.s + ".html",
          linkLabel: "Open observatory file",
          desc: (row.agency ? row.agency + " · " : "") + (row.status || "Space observatory") + (row.location ? " · " + row.location : "") + ".",
          meta: [
            ["Agency", row.agency || "—"],
            ["Status", row.status || "—"],
            ["Launch", row.launch || "—"],
            ["Ended", row.end || "Active / —"]
          ]
        };
      },
      searchPlaceholder: "Search by name, agency, wavelength, status or orbit…",
      defaultSort: { key: "n", dir: 1 },
      search: function (row) { return [row.n, row.agency, row.type, row.section, row.location, row.status, telescopeGroup(row)].join(" "); },
      filters: [
        { id: "status", label: "Status", options: [{ value: "all", label: "All statuses" }].concat(statuses.map(function (value) { return { value: value, label: value }; })), match: function (row, value) { return row.status === value; } },
        { id: "group", label: "Wavelength", options: [{ value: "all", label: "All wavelengths" }].concat(groups.map(function (value) { return { value: value, label: value }; })), match: function (row, value) { return telescopeGroup(row) === value; } }
      ],
      columns: [
        { key: "n", label: "Telescope", render: function (row) { return link("telescopes/" + row.s + ".html", row.n); } },
        { key: "agency", label: "Agency" },
        { key: "group", label: "Wavelength", render: function (row) { return telescopeGroup(row); } },
        { key: "status", label: "Status" },
        { key: "year", label: "Launch", align: "num", render: function (row) { return row.launch || "—"; } },
        { key: "end", label: "Ended", render: function (row) { return row.end || "—"; } }
      ]
    });
  }

  function init() {
    initNebulae();
    initPulsars();
    initQuasars();
    initTelescopes();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
