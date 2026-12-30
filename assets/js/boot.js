/* Runs before first paint: flags JS support and restores the visitor's
   language + motion preference early so nothing flashes or jumps. */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var lang = window.localStorage.getItem("tsf-dxb-lang");
    if (lang === "ar") {
      root.lang = "ar";
      root.dir = "rtl";
    }
    var motion = window.localStorage.getItem("tsf-dxb-motion-paused");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (motion === "1" || (motion === null && reduce)) {
      root.classList.add("motion-paused");
    }
  } catch (err) {
    /* Storage can be unavailable in private modes — the site still works. */
  }
})();
