// ==UserScript==
// @name           Double-Click Reset Pinned Tabs
// @description    Reset regular pinned tabs to their pinned URL on double-click
// ==/UserScript==

(function () {
  function init() {
    window.addEventListener(
      "dblclick",
      (event) => {
        if (event.button !== 0) return;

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
      },
      true
    );
  }

  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener("load", init, { once: true });
  }
})();
