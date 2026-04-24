// Change this to your deployed App URL
const APP_URL = "https://ais-dev-a6cl6ydsknul4xsbl33zlj-359897101305.europe-west2.run.app"; 

const chatArea = document.getElementById('chat-area');
const input = document.getElementById('prompt-input');
const sendBtn = document.getElementById('send-btn');
const ghostBtn = document.getElementById('ghost-btn');
const syncBtn = document.getElementById('sync-btn');
const memoryDisplay = document.getElementById('memory-display');
const progressBar = document.getElementById('thinking-bar');

async function appendMsg(role, text) {
  const div = document.createElement('div');
  div.className = `msg msg-${role}`;
  div.textContent = text;
  chatArea.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
}

async function fetchStatus() {
  try {
    const res = await fetch(`${APP_URL}/api/status`);
    const data = await res.json();
    memoryDisplay.innerHTML = `<span class="memory-label">SYSTEM CORE</span> ${data.core || 'State isolated.'}`;
  } catch (e) {
    memoryDisplay.innerHTML = `<span class="memory-label">OFFLINE</span> Connection disrupted. Check App URL.`;
  }
}

async function handleChat(prompt) {
  if (!prompt.trim()) return;
  
  appendMsg('user', prompt);
  input.value = '';
  progressBar.style.width = '40%';
  
  try {
    const res = await fetch(`${APP_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await res.json();
    appendMsg('ai', data.response);
    fetchStatus();
  } catch (e) {
    appendMsg('ai', "⛬ Error bridge fail. Check your main app deployment.");
  } finally {
    progressBar.style.width = '0';
  }
}

ghostBtn.onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  progressBar.style.width = '100%';
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      // Brutal DOM extraction logic
      const bodyText = document.body.innerText.substring(0, 3000);
      const title = document.title;
      const url = window.location.href;
      return { title, url, content: bodyText };
    }
  }, (results) => {
    progressBar.style.width = '0';
    if (results && results[0]) {
      const { title, url, content } = results[0].result;
      const prompt = `GHOST EXTRACTION: Target "${title}" at ${url}. Context: ${content}. What should we do with this?`;
      handleChat(prompt);
    }
  });
};

syncBtn.onclick = fetchStatus;

sendBtn.onclick = () => handleChat(input.value);
input.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChat(input.value); } };

// Initial sync
fetchStatus();
