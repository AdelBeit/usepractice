(function () {
  var script = document.currentScript;
  if (!script || !script.src) return;
  var connection = navigator.connection;
  if (connection && (connection.saveData || connection.effectiveType === "slow-2g" || connection.effectiveType === "2g")) return;

  function embed() {
    var frame = document.createElement("iframe");
    frame.src = new URL("/warmup", script.src).href;
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden;";
    document.body.appendChild(frame);
  }

  function whenIdle() {
    if ("requestIdleCallback" in window) requestIdleCallback(embed, { timeout: 4000 });
    else setTimeout(embed, 1500);
  }

  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle);
})();
