// content.js - The Eyes AND Hands of UMABONAKUDE

// --- THE EYES (Scanning) ---
function scanPage() {
  const selectors = 'button, input, a, select, textarea, [role="button"], [role="link"]';
  const elements = document.querySelectorAll(selectors);
  let pageMap = [];

  elements.forEach((el, index) => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && window.getComputedStyle(el).visibility !== 'hidden') {
      const agentId = `uma-${index}`;
      el.setAttribute('data-uma-id', agentId); // Tagging the element

      pageMap.push({
        id: agentId,
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.placeholder || el.value || el.ariaLabel || "").substring(0, 50).trim(),
        type: el.type || "interactive"
      });
    }
  });
  return pageMap;
}

// --- THE HANDS (Executing) ---
async function executeAction(command) {
  console.log("⛬ UMABONAKUDE executing:", command);
  
  // Find the element the AI wants to interact with using our custom ID
  const element = document.querySelector(`[data-uma-id="${command.selector || command.elementId}"]`);

  if (!element && !["NAVIGATE", "ANSWER", "SCROLL", "navigate"].includes(command.action)) {
    return { status: "error", message: "Element not found: " + (command.selector || command.elementId) };
  }

  const action = command.action.toUpperCase();

  switch (action) {
    case "CLICK":
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.click();
      return { status: "success", detail: "Clicked " + (command.selector || command.elementId) };

    case "TYPE":
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus();
      element.value = command.value;
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      return { status: "success", detail: "Typed into " + (command.selector || command.elementId) };

    case "SCROLL":
      window.scrollBy(0, 500);
      return { status: "success", detail: "Scrolled down" };

    case "NAVIGATE":
      window.location.href = command.value;
      return { status: "success", detail: "Navigating to " + command.value };

    case "ANSWER":
      // Instead of alert, we let the popup handle the conversational reply
      return { status: "complete", detail: "Answer generated: " + command.value };

    default:
      return { status: "ignored", detail: "Unknown action: " + action };
  }
}

// --- THE NERVOUS SYSTEM (Listening) ---
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "SCAN_PAGE" || request.action === "OBSERVE") {
    sendResponse({ 
      success: true, 
      domMap: scanPage(),
      dom: scanPage(), // Compatibility with both naming conventions
      url: window.location.href,
      title: document.title
    });
  } 
  else if (request.action === "EXECUTE_ACTION" || request.action === "ACT") {
    const command = request.command || request.payload;
    executeAction(command).then(result => {
      sendResponse(result);
    });
    return true; 
  }
});
