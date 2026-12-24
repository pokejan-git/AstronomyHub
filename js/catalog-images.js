/* AstronomyHub catalogue imagery: shared slugs, NASA photo mapping and type fallbacks. */
(function () {
  "use strict";

  var NEBULA_PHOTO_SLUGS = [
    "ngc-1976", "ngc-2023", "ngc-6611", "ngc-3372", "ngc-1952", "ngc-6720",
    "ngc-7293", "barnard-33", "ngc-6523", "ngc-2070", "ngc-2237", "ngc-6334",
    "ngc-6960", "ngc-6853", "ngc-6302", "ngc-7000", "ngc-1499", "ngc-7635",
    "ngc-7023", "ic-1396", "ngc-281", "ic-405", "ngc-6514", "ngc-6618",
    "ngc-2024", "ngc-3132", "ngc-1909"
  ];

  var NEBULA_FALLBACKS = {
    "nebula-cluster": true,
    "nebula-dark": true,
    "nebula-emission": true,
    "nebula-hii": true,
    "nebula-planetary": true,
    "nebula-reflection": true,
    "nebula-snr": true,
    "nebula-other": true
  };

  var PLANET_STAR_PHOTOS = {
    "TRAPPIST-1": "trappist-1.jpg",
    "Proxima Cen": "proxima-cen.jpg",
    "Kepler-16": "kepler-16b.jpg",
    "Kepler-452": "kepler-452b.jpg",
    "Kepler-186": "kepler-186f.jpg",
    "55 Cnc": "55-cancri-e.jpg",
    "KELT-9": "kelt-9b.jpg",
    "Kepler-22": "kepler-22b.jpg",
    "TOI-700": "toi-700.jpg",
    "HD 189733": "hd-189733b.jpg",
    "WASP-76": "wasp-76b.jpg",
    "51 Peg": "51-peg-b.jpg",
    "K2-18": "k2-18b.jpg",
    "HD 209458": "hd-209458b.jpg",
    "LHS 1140": "lhs-1140b.jpg",
    "Kepler-10": "kepler-10b.jpg",
    "GJ 1214": "gj-1214b.jpg",
    "Kepler-62": "kepler-62e.jpg"
  };

  var PLANET_TYPE_LABELS = {
    "hot-jupiter": "Hot Jupiter",
    "gas-giant": "Gas giant",
    "neptune-like": "Neptune-like planet",
    "super-earth": "Super-Earth",
    "rocky": "Rocky planet",
    "ocean-world": "Possible ocean world",
    "lava-world": "Lava world",
    "unknown-size": "Unclassified planet"
  };

  function planetSlug(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function planetType(row) {
    var r = row.r;
    var t = row.t;
    var m = row.ma;
    if (t !== null && t !== undefined && t >= 1500 && (r === null || r === undefined || r < 2.5)) {
      return "lava-world";
    }
    if (r !== null && r !== undefined) {
      if (r >= 8) {
        return (t !== null && t !== undefined && t >= 1000) ? "hot-jupiter" : "gas-giant";
      }
      if (r >= 3.5) {
        return (t !== null && t !== undefined && t >= 1000) ? "hot-jupiter" : "neptune-like";
      }
      if (r >= 1.8) {
        return "super-earth";
      }
      if (r >= 0.9 && t !== null && t !== undefined && t >= 240 && t <= 330) {
        return "ocean-world";
      }
      return "rocky";
    }
    if (m !== null && m !== undefined) {
      if (m >= 100) { return "gas-giant"; }
      if (m >= 10) { return "neptune-like"; }
      if (m >= 2) { return "super-earth"; }
      return "rocky";
    }
    return "unknown-size";
  }

  function planetPhotoFile(row) {
    if (row && Object.prototype.hasOwnProperty.call(PLANET_STAR_PHOTOS, row.h)) {
      return PLANET_STAR_PHOTOS[row.h];
    }
    return planetType(row) + ".jpg";
  }

  function planetPhoto(row) {
    return "../images/catalog/exoplanets/" + planetPhotoFile(row);
  }

  function nebulaPhotoFile(row) {
    var slug = row && row.s;
    if (slug && NEBULA_PHOTO_SLUGS.indexOf(slug) !== -1) {
      return slug + ".jpg";
    }
    var fb = (row && row.fb) || "nebula-other";
    return (NEBULA_FALLBACKS[fb] ? fb : "nebula-other") + ".jpg";
  }

  function nebulaPhoto(row) {
    var file = nebulaPhotoFile(row);
    if (file.indexOf("nebula-") === 0) {
      return "../images/catalog/fallbacks/" + file;
    }
    return "../images/catalog/nebulae/" + file;
  }

  var NEBULA_CREDITS = {
    "ngc-1976.jpg": "NASA / JPL-Caltech / STScI (NASA Image and Video Library)",
    "ngc-6618.jpg": "NASA / JPL-Caltech / Univ. of Wisc. (NASA Image and Video Library)",
    "ngc-6611.jpg": "NASA / GSFC",
    "ngc-3372.jpg": "NASA / STScI (Webb)",
    "ngc-6720.jpg": "NASA / GSFC",
    "ngc-6523.jpg": "NASA / GSFC",
    "ngc-6960.jpg": "NASA / GSFC",
    "ngc-6302.jpg": "NASA / GSFC",
    "ngc-7635.jpg": "NASA / GSFC",
    "ngc-3132.jpg": "NASA / STScI",
    "nebula-emission.jpg": "NASA / GSFC",
    "nebula-planetary.jpg": "NASA / GSFC",
    "nebula-hii.jpg": "NASA / JPL · Hubble Heritage Team / STScI / AURA",
    "nebula-reflection.jpg": "NASA / JPL-Caltech / UCLA",
    "nebula-dark.jpg": "NASA / JPL-Caltech / UCLA",
    "nebula-snr.jpg": "NASA / ESA / JPL / Arizona State Univ.",
    "nebula-cluster.jpg": "NASA / JPL-Caltech / Cornell / Leiden Univ.",
    "nebula-other.jpg": "JPL / NASA / NOAO / ESA / Hubble Heritage Team (STScI/AURA)"
  };

  function planetPhotoCredit(row) {
    var file = row ? planetPhotoFile(row) : "";
    if (file === "gas-giant.jpg") return "NASA/JPL-Caltech/SwRI/MSSS · Kevin M. Gill (CC BY)";
    if (file === "proxima-cen.jpg") return "NASA / ESA / STScI / G. Bacon";
    if (file === "hd-189733b.jpg") return "NASA / ESA";
    return "NASA / JPL-Caltech";
  }

  function nebulaPhotoCredit(row) {
    return NEBULA_CREDITS[nebulaPhotoFile(row)] || "NASA / JPL";
  }

  window.planetSlug = planetSlug;
  window.planetType = planetType;
  window.planetTypeLabels = PLANET_TYPE_LABELS;
  window.planetPhotoFile = planetPhotoFile;
  window.planetPhoto = planetPhoto;
  window.planetPhotoCredit = planetPhotoCredit;
  window.nebulaPhotoFile = nebulaPhotoFile;
  window.nebulaPhoto = nebulaPhoto;
  window.nebulaPhotoCredit = nebulaPhotoCredit;
})();
