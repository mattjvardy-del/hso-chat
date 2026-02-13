const messagesEl = document.getElementById('messages');
const form = document.getElementById('chat-form');
const input = document.getElementById('prompt');
const debugEl = document.getElementById('debug');
const API_URL = 'http://localhost:8787/api/chat';

let chatHistory = [
  { role: 'system', content: 'You are a helpful assistant for HSO.' }
];

function addMsg(role, content) {
  const div = document.createElement('div');
  div.className = `msg ${role === 'user' ? 'user' : 'bot'}`;
  div.textContent = content;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setDebug(value) {
  if (!debugEl) return;
  debugEl.textContent = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  addMsg('user', text);
  input.value = '';
  chatHistory.push({ role: 'user', content: text });

  const requestBody = {
    model: 'gpt-oss:20b',
    messages: chatHistory,
    stream: false
  };

  setDebug({
    step: 'sending_request',
    url: API_URL,
    requestBody
  });

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    const raw = await res.text();
    let data = null;

    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      data = null;
    }

    setDebug({
      step: 'received_response',
      status: res.status,
      ok: res.ok,
      response: data ?? raw
    });

    if (!res.ok) {
      const details = data?.details || data?.error || raw || 'Request failed';
      throw new Error(`HTTP ${res.status}: ${details}`);
    }

    const reply = data?.message?.content || data?.reply || raw || '(no reply)';
    addMsg('assistant', reply);
    chatHistory.push({ role: 'assistant', content: reply });
  } catch (err) {
    addMsg('assistant', `Error talking to the local LLM: ${err?.message || 'unknown error'}`);
    setDebug({
      step: 'request_failed',
      error: err?.message ?? String(err)
    });
    console.error(err);
  }
});