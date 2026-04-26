// background.js - The Persistent Soul of UMABONAKUDE
const APP_URL = "https://ais-dev-ahdi5e7l5d6auvgxa5vj4v-359897101305.europe-west2.run.app";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "umsizi-send",
    title: "Send to UMABONAKUDE reasoning",
    contexts: ["selection", "link"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "umsizi-send") {
    const text = info.selectionText || info.linkUrl;
    chrome.storage.local.set({ pendingCommand: `CONTEXTUAL FEED: ${text}` });
    console.log("Memory captured:", text);
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "START_TASK") {
    chrome.storage.local.set({ 
      activeTask: request.task, 
      isAgentRunning: true, 
      stepCount: 0 
    }, () => {
      runAgentLoop(sender.tab.id);
    });
    sendResponse({ status: "Agent engaged" });
  }
  return true;
});

// This trigger runs every time a page finishes loading
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    chrome.storage.local.get(['isAgentRunning'], (data) => {
      if (data.isAgentRunning) {
        console.log("⛬ Page refreshed! Resuming agent loop...");
        runAgentLoop(tabId);
      }
    });
  }
});

async function runAgentLoop(tabId) {
  const data = await chrome.storage.local.get(['activeTask', 'stepCount', 'isAgentRunning']);
  if (!data.isAgentRunning || data.stepCount > 15) {
     if (data.stepCount > 15) {
       chrome.storage.local.set({ isAgentRunning: false });
       console.log("⛬ Agent reached safety limit.");
     }
     return;
  }

  console.log(`⛬ Background Step ${data.stepCount} starting...`);

  try {
    // 1. SCAN & OBSERVE
    const scanResponse = await new Promise((resolve) => {
      chrome.tabs.sendMessage(tabId, { action: "OBSERVE" }, (res) => {
        if (chrome.runtime.lastError) resolve(null);
        else resolve(res);
      });
    });
    
    if (!scanResponse) {
       console.warn("⛬ Failed to scan page. Content script may not be loaded yet.");
       return;
    }

    let screenshot = null;
    try {
      screenshot = await chrome.tabs.captureVisibleTab(null, { format: 'jpeg', quality: 40 });
    } catch (e) {}

    const observation = {
      url: scanResponse.url,
      title: scanResponse.title,
      dom: scanResponse.dom,
      screenshot: screenshot
    };

    // 2. THINK (Talk to reasoning server)
    const res = await fetch(`${APP_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        prompt: data.stepCount === 0 ? data.activeTask : `CONTINUE_TASK: ${data.activeTask}`,
        browserContext: observation 
      })
    });
    const result = await res.json();
    
    console.log("⛬ AI Response:", result.response);

    // Update step count
    await chrome.storage.local.set({ stepCount: data.stepCount + 1 });

    // 3. ACT
    if (result.browserAction) {
      if (result.browserAction.action === "ANSWER") {
        await chrome.storage.local.set({ isAgentRunning: false });
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          func: (msg) => { alert("UMABONAKUDE FINISHED: " + msg); },
          args: [result.browserAction.value || result.response]
        });
      } else {
        const command = {
          action: result.browserAction.action,
          selector: result.browserAction.elementId || result.browserAction.selector,
          value: result.browserAction.value
        };

        const actionRes = await new Promise((resolve) => {
          chrome.tabs.sendMessage(tabId, { action: "EXECUTE_ACTION", command: command }, resolve);
        });
        
        console.log("⛬ Action Result:", actionRes);

        // Small delay if not finished
        setTimeout(() => runAgentLoop(tabId), 4000);
      }
    } else {
       // Answer only?
       await chrome.storage.local.set({ isAgentRunning: false });
       chrome.scripting.executeScript({
          target: { tabId: tabId },
          func: (msg) => { alert("UMABONAKUDE COMPLETE: " + msg); },
          args: [result.response]
       });
    }

  } catch (error) {
    console.error("⛬ Agent loop failure:", error);
    chrome.storage.local.set({ isAgentRunning: false });
  }
}
