// UMSIZI Invisible Hand
console.log("⛬ UMSIZI Content Layer Active.");

// Listen for messages from popup/background for page manipulation
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "EXTRACT_FIELDS") {
    const inputs = Array.from(document.querySelectorAll('input, select, textarea')).map(i => ({
      id: i.id,
      name: i.name,
      type: i.type,
      placeholder: i.placeholder
    }));
    sendResponse({ success: true, fields: inputs });
  }
});
