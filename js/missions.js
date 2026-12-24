(function () {
  "use strict";

  function initMissionLibrary() {
    var grid = document.getElementById("mission-grid");
    if (!grid) { return; }

    var data = window.MISSION_LIBRARY_DATA;
    var labels = window.MISSION_CATEGORY_LABELS || {};
    var order = window.MISSION_CATEGORY_ORDER || [];
    if (!data || !data.length) {
      grid.textContent = "Mission data failed to load.";
      return;
    }

    var toolbar = document.getElementById("mission-filters");
    var sorted = data.slice().sort(function (a, b) {
      return (parseInt(a.year, 10) || 0) - (parseInt(b.year, 10) || 0);
    });

    var counts = {};
    sorted.forEach(function (mission) {
      counts[mission.category] = (counts[mission.category] || 0) + 1;
    });

    function categoryLabel(key) {
      return labels[key] || key;
    }

    function makeCard(mission) {
      var card = document.createElement("a");
      card.className = "mission-card";
      card.href = "missions/" + mission.slug + ".html";
      card.target = "_blank";
      card.rel = "noopener";
      card.setAttribute("aria-label", "Open the " + mission.name + " mission file in a new tab");

      var photo = document.createElement("img");
      photo.className = "mission-card-photo";
      photo.src = "../images/catalog/missions/" + mission.slug + ".jpg";
      photo.alt = "";
      photo.loading = "lazy";
      photo.decoding = "async";

      var top = document.createElement("span");
      top.className = "mission-card-top";
      var category = document.createElement("span");
      category.className = "mission-card-category mission-category-" + mission.category;
      category.textContent = categoryLabel(mission.category);
      var year = document.createElement("span");
      year.className = "mission-card-year";
      year.textContent = mission.year;
      top.appendChild(category);
      top.appendChild(year);

      var title = document.createElement("h3");
      title.textContent = mission.name;

      var summary = document.createElement("p");
      summary.textContent = mission.summary;

      var meta = document.createElement("span");
      meta.className = "mission-card-meta";
      meta.textContent = mission.agency + " · " + mission.destination;

      var link = document.createElement("span");
      link.className = "mission-card-link";
      link.textContent = "Open mission file ↗";

      var credit = document.createElement("span");
      credit.className = "mission-card-credit";
      credit.textContent = "Image: NASA";

      card.appendChild(photo);
      card.appendChild(credit);
      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(summary);
      card.appendChild(meta);
      card.appendChild(link);
      return card;
    }

    function render(category) {
      var fragment = document.createDocumentFragment();
      var shown = 0;
      sorted.forEach(function (mission) {
        if (category !== "all" && mission.category !== category) { return; }
        fragment.appendChild(makeCard(mission));
        shown += 1;
      });
      grid.innerHTML = "";
      grid.appendChild(fragment);
      grid.setAttribute("aria-label", shown + " mission files");
    }

    var allButton = document.createElement("button");
    allButton.type = "button";
    allButton.className = "mission-filter is-active";
    allButton.textContent = "All missions (" + sorted.length + ")";
    allButton.setAttribute("aria-pressed", "true");
    allButton.setAttribute("aria-controls", "mission-grid");
    allButton.addEventListener("click", function () {
      setActive(allButton);
      render("all");
    });
    toolbar.appendChild(allButton);

    function setActive(button) {
      var buttons = toolbar.querySelectorAll(".mission-filter");
      for (var i = 0; i < buttons.length; i += 1) {
        buttons[i].classList.remove("is-active");
        buttons[i].setAttribute("aria-pressed", "false");
      }
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
    }

    order.forEach(function (key) {
      if (!counts[key]) { return; }
      var button = document.createElement("button");
      button.type = "button";
      button.className = "mission-filter";
      button.textContent = categoryLabel(key) + " (" + counts[key] + ")";
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-controls", "mission-grid");
      button.addEventListener("click", function () {
        setActive(button);
        render(key);
      });
      toolbar.appendChild(button);
    });

    render("all");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMissionLibrary);
  } else {
    initMissionLibrary();
  }
})();
