// ==UserScript==
// @name           Double-Click Reset Pinned Tabs
// @description    Reset regular pinned tabs to their pinned URL on double-click
// ==/UserScript==

(function () {
  const STATE_KEY = "__zenDoubleClickResetPins";

  // Clean up any previous instance if Sine reloads the script
  if (window[STATE_KEY]?.destroy) {
    window[STATE_KEY].destroy();
  }

  const controller = new AbortController();
  const { signal } = controller;

  function onDblClick(event) {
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
  }

  function destroy() {
    controller.abort();
    delete window[STATE_KEY];
  }

  function init() {
    window.addEventListener("dblclick", onDblClick, {
      capture: true,
      signal,
    });

    // Hook into Sine's live-unload signal and window teardown
    window.addEventListener(
      "sine:unload",
      (e) => {
        if (!e?.detail?.id || e.detail.id === "double-click-reset-pins") {
          destroy();
        }
      },
      { signal }
    );
    window.addEventListener("unload", destroy, { once: true, signal });
  }

  window[STATE_KEY] = { destroy };

  if (document.readyState === "complete") {
    init();
  } else {
    window.addEventListener("load", init, { once: true, signal });
  }
})();
