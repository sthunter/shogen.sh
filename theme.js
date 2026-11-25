// Optional accent override: add ?accent=periwinkle to the URL.
// Progressive enhancement only. The page works without this script.
(function () {
  var accents = ["periwinkle"];
  var value = new URLSearchParams(location.search).get("accent");
  if (accents.indexOf(value) !== -1) {
    document.documentElement.dataset.accent = value;
  }
})();
