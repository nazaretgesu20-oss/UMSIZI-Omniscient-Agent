// popup.js - The Unified Controller (UI + Autonomy Trigger)
const APP_URL = "https://ais-dev-ahdi5e7l5d6auvgxa5vj4v-359897101305.europe-west2.run.app"; 

const chatArea = document.getElementById('chat-area');
const input = document.getElementById('prompt-input');
const sendBtn = document.getElementById('send-btn');
const ghostBtn = document.getElementById('ghost-btn');
const syncBtn = document.getElementById('sync-btn');
const memoryDisplay = document.getElementById('memory-display');
const progressBar = document.getElementById('thinking-bar');

async function appendMsg(role, text) {
  const div = document.createElement('div');
  div.className = role === 'ai' ? 'msg msg-ai font-mono' : `msg msg-${role}`;
  div.textContent = text;
  chatArea.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
}

async function fetchStatus() {
  try {
    const res = await fetch(`${APP_URL}/api/status`);
    const data = await res.json();
    memoryDisplay.innerHTML = `<span class="memory-label">UMABONAKUDE CORE</span> ${data.core || 'State active.'}`;
  } catch (e) {
    memoryDisplay.innerHTML = `<span class="memory-label">OFFLINE</span> Bridge disconnected.`;
  }
}

// 1. Unified Launch System
sendBtn.onclick = async () => {
  const userPrompt = input.value;
  if (!userPrompt.trim()) return;

  input.value = '';
  appendMsg('user', userPrompt);
  appendMsg('system', "Engaging Background Agent...");

  // Send task to the background script for persistent loop
  chrome.runtime.sendMessage({ type: "START_TASK", task: userPrompt }, (response) => {
    appendMsg('ai', `⛬ ${response?.status || "Agent initialization failed."}`);
  });
};

ghostBtn.onclick = async () => {
  appendMsg('system', "Scan triggered. Checking visibility...");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.tabs.sendMessage(tab.id, { action: "OBSERVE" }, (response) => {
    if (response?.success) {
      appendMsg('ai', `Observed ${response.dom?.length} interactive elements on "${response.title}".`);
    } else {
      appendMsg('ai', "Visibility failed. Content script may be inactive.");
    }
  });
};

syncBtn.onclick = () => {
    fetchStatus();
    // Also clear agent state if user wants a hard reset
    chrome.storage.local.set({ isAgentRunning: false }, () => {
        appendMsg('system', "Agent state cleared (Forced Reset).");
    });
};

input.onkeydown = (e) => { 
  if (e.key === 'Enter' && !e.shiftKey) { 
    e.preventDefault(); 
    sendBtn.click(); 
  } 
};

// Initial sync
fetchStatus();
