(() => {
    if (window.wfBreakpointsInjected) return;
    window.wfBreakpointsInjected = true;
  
    const breakpointSelectors = {
      xxl: `[data-automation-id="breakpoint-button-shortcut-xxl"]`,
      xl: `[data-automation-id="breakpoint-button-shortcut-xl"]`,
      large: `[data-automation-id="breakpoint-button-shortcut-large"]`,
      main: `[data-automation-id="breakpoint-button-shortcut-main"]`,
      medium: `[data-automation-id="breakpoint-button-shortcut-medium"]`,
      small: `[data-automation-id="breakpoint-button-shortcut-small"]`,
      tiny: `[data-automation-id="breakpoint-button-shortcut-tiny"]`
    };
  
    function updateHiddenBreakpoints(hiddenList) {
      let oldStyle = document.getElementById("wf-hide-breakpoints");
      if (oldStyle) oldStyle.remove();
  
      const style = document.createElement("style");
      style.id = "wf-hide-breakpoints";
      style.textContent = hiddenList
        .map(bp => `${breakpointSelectors[bp]} { display: none !important; }`)
        .join("\n");
  
      document.head.appendChild(style);
    }
  
    // Apply saved settings on load
    chrome.storage.sync.get("breakpoints", data => {
      const hiddenList = Object.entries(data.breakpoints || {})
        .filter(([_, checked]) => !checked)
        .map(([bp]) => bp);
      updateHiddenBreakpoints(hiddenList);
    });
  
    // Listen for updates from popup
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.type === "UPDATE_BREAKPOINTS") {
        updateHiddenBreakpoints(msg.hiddenList);
      }
    });
  })();
  