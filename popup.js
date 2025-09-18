// Get all checkboxes
const checkboxes = document.querySelectorAll("input[type=checkbox]");

// Load saved settings and update UI
chrome.storage.sync.get("breakpoints", data => {
  const settings = data.breakpoints || {};
  checkboxes.forEach(box => {
    if (settings[box.dataset.id] !== undefined) {
      box.checked = settings[box.dataset.id];
    }
  });
});

// Listen for changes
checkboxes.forEach(cb => {
  cb.addEventListener("change", async () => {
    const settings = {};
    checkboxes.forEach(box => {
      settings[box.dataset.id] = box.checked;
    });

    // Save settings
    chrome.storage.sync.set({ breakpoints: settings });

    // Compute hidden list
    const hiddenList = Object.entries(settings)
      .filter(([_, checked]) => !checked)
      .map(([bp]) => bp);

    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    try {
      // Send message to content script
      await chrome.tabs.sendMessage(tab.id, {
        type: "UPDATE_BREAKPOINTS",
        hiddenList
      });
    } catch (e) {
      // If content.js is not injected yet, inject it
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });

      // Then send the message again
      chrome.tabs.sendMessage(tab.id, {
        type: "UPDATE_BREAKPOINTS",
        hiddenList
      });
    }
  });
});
