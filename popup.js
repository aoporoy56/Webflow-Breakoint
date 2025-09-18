document.querySelectorAll("input[type=checkbox]").forEach(cb => {
    cb.addEventListener("change", async () => {
      const settings = {};
      document.querySelectorAll("input[type=checkbox]").forEach(box => {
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
        // Try sending message
        await chrome.tabs.sendMessage(tab.id, {
          type: "UPDATE_BREAKPOINTS",
          hiddenList
        });
      } catch (e) {
        // If sending fails, inject content.js first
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
  