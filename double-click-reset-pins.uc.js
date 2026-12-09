// ==UserScript==
// @name           Double-Click Reset Pinned Tabs
// @description    Reset regular pinned tabs to their pinned URL on double-click
// ==/UserScript==

(() => {
  const STATE_KEY = "__zenDoubleClickResetPins";

  // Clean up any existing instance before attaching
  if (window[STATE_KEY]?.destroy) {
    window[STATE_KEY].destroy();
  }

  let active = true;

  function onDblClick(event) {
    if (!active || event.button !== 0) return;

    // Ignore clicks on tab action buttons (close, mute, reset icon, etc.)
    if (
      event.target.closest(
        ".tab-close-button, .tab-icon-overlay, .tab-reset-button"
      )
    ) {
      return;
    }

    const tab = event.target.closest("tab.tabbrowser-tab");
    if (!tab) return;

    // Target regular pinned tabs only (skip Essentials, which already handle this)
    if (!tab.pinned || tab.hasAttribute("zen-essential")) return;

    // Prevent Zen's default double-click inline tab rename
    event.preventDefault();
    event.stopPropagation();

    if (window.gZenPinnedTabManager?.resetPinnedTab) {
      window.gZenPinnedTabManager.resetPinnedTab(tab);
    }
  }

  function destroy() {
    active = false;
    window.removeEventListener("dblclick", onDblClick, true);
    window.removeEventListener("load", init);
    if (window[STATE_KEY]?.destroy === destroy) {
      delete window[STATE_KEY];
    }
  }

  function init() {
    if (!active) return;
    window.addEventListener("dblclick", onDblClick, true);
  }

  window[STATE_KEY] = { destroy };

  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener("load", init, { once: true });
  }

  if (typeof window.addUnloadListener === "function") {
    window.addUnloadListener(destroy);
  } else {
    window.addEventListener("unload", destroy, { once: true });
  }
})();
