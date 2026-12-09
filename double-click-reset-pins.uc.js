// ==UserScript==
// @name           Double-Click Reset Pinned Tabs
// @description    Reset regular pinned tabs to their pinned URL on double-click
// ==/UserScript==

(function () {
  function init() {
    const tabContainer = document.getElementById("tabbrowser-tabs");
    if (!tabContainer) return;

    tabContainer.addEventListener("dblclick", (event) => {
      // Only respond to left-button double-clicks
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

      // Trigger Zen's native pinned tab reset
      if (window.gZenPinnedTabManager?.resetPinnedTab) {
        window.gZenPinnedTabManager.resetPinnedTab(tab);
      } else {
        // Fallback to the native command/context menu action if method name differs
        const cmd =
          document.getElementById("cmd_zenResetPinnedTab") ||
          document.getElementById("context_zenResetPinnedTab");
        if (cmd) {
          window.TabContextMenu.contextTab = tab;
          cmd.doCommand();
        }
      }
    });
  }

  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener("load", init, { once: true });
  }
})();
