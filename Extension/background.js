// Background worker for UMSIZI Extension
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "umsizi-send",
    title: "Send to UMSIZI Reasoning",
    contexts: ["selection", "link"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "umsizi-send") {
    const text = info.selectionText || info.linkUrl;
    // We store this in local storage so the popup can see it next time it opens
    chrome.storage.local.set({ pendingCommand: `CONTEXTUAL FEED: ${text}` });
    
    // Optional: Auto-trigger popups or notifications (limited in MV3)
    console.log("Memory captured:", text);
  }
});
