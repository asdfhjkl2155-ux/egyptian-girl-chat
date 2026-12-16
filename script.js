const chatEl = document.getElementById('chat');
const inputEl = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const chatListEl = document.getElementById('chatList');
const sidebar = document.getElementById('sidebar');

let chats = JSON.parse(localStorage.getItem('chats') || '[]');
let currentChatId = localStorage.getItem('currentChatId') || null;
let settings = JSON.parse(localStorage.getItem('settings') || '{}');
let selectedChar = settings.char || 'rooftop';
let isGenerating = false;

const characters = {
  rooftop: { name: "نور", avatar: "👩", system: "أنت نور، بنت مصرية على السطح. ردودك متوسطة إلى طويلة ووصفية." },
  neighbor: { name: "سارة", avatar: "🦕", system: "أنت سارة، الجارة. ردودك متوسطة إلى طويلة." },
  cleaner: { name: "ليلى", avatar: "🧹", system: "أنت ليلى، عاملة الفندق. ردودك متوسطة إلى طويلة." },
  bus: { name: "مروة", avatar: "🚌", system: "أنت مروة، البنت في الباص. ردودك متوسطة إلى طويلة." },
  maid: { name: "نور", avatar: "🧹", system: "أنت نور، الخدامة. ردودك متوسطة إلى طويلة ووصفية." },
  teacher: { name: "هدى", avatar: "📚", system: "أنت هدى، المدرسة. ردودك متوسطة إلى طويلة." },
  nurse: { name: "ياسمين", avatar: "🏥", system: "أنت ياسمين، الممرضة. ردودك متوسطة إلى طويلة." },
  custom: { name: "مخصصة", avatar: "✨", system: "" }
};

function saveAll() {
  localStorage.setItem('chats', JSON.stringify(chats));
  localStorage.setItem('currentChatId', currentChatId);
  localStorage.setItem('settings', JSON.stringify(settings));
}
function getCurrentChat() { return chats.find(c => c.id === currentChatId); }
function getChatById(id) { return chats.find(c => c.id === id); }

function renderChatList() {
  chatListEl.innerHTML = '';
  chats.forEach(chat => {
    const div = document.createElement('div');
    div.className = 'chat-item' + (chat.id === currentChatId ? ' active' : '');
    div.innerHTML = `<span>${chat.title || 'محادثة'}</span><span class="delete" onclick="deleteChat('${chat.id}', event)">×</span>`;
    div.onclick = () => switchChat(chat.id);
    chatListEl.appendChild(div);
  });
}

function openCharSelect() {
  const grid = document.getElementById('charGrid');
  grid.innerHTML = '';
  Object.keys(characters).forEach(key => {
    const c = characters[key];
    const card = document.createElement('div');
    card.className = 'char-card' + (key === selectedChar ? ' selected' : '');
    card.innerHTML = `<div class="avatar">${c.avatar}</div><div class="name">${c.name}</div>`;
    card.onclick = () => {
      selectedChar = key;
      document.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected'));
      card.classList.add('selected');
    };
    grid.appendChild(card);
  });
  document.getElementById('charSelectModal').classList.add('show');
}
function closeCharSelect() { document.getElementById('charSelectModal').classList.remove('show'); }

function startNewChat() {
  const id = Date.now().toString();
  const c = characters[selectedChar] || characters.rooftop;
  chats.unshift({ id, title: c.name, messages: [], char: selectedChar, customName: c.name });
  currentChatId = id;
  settings.char = selectedChar;
  saveAll();
  renderChatList();
  renderMessages();
  updateHeader();
  closeCharSelect();
}

function switchChat(id) {
  currentChatId = id;
  saveAll();
  renderChatList();
  renderMessages();
  updateHeader();
  if (window.innerWidth <= 768) sidebar.classList.remove('show');
}

function deleteChat(id, e) {
  e.stopPropagation();
  chats = chats.filter(c => c.id !== id);
  if (currentChatId === id) currentChatId = chats[0]?.id || null;
  saveAll();
  renderChatList();
  renderMessages();
}

function clearAllChats() {
  if (confirm('مسح كل المحادثات؟')) {
    chats = [];
    currentChatId = null;
    saveAll();
    openCharSelect();
  }
}

async function renderMessages() {
  chatEl.innerHTML = '';
  const chat = getCurrentChat();
  if (!chat) return;
  for (let i = 0; i < chat.messages.length; i++) {
    await addMessage(chat.messages[i].content, chat.messages[i].role, false, i);
  }
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function addMessage(text, role, save = true, index = -1, targetChatId = null) {
  const chatId = targetChatId || currentChatId;
  const isCurrent = chatId === currentChatId;
  if (isCurrent) {
    const div = document.createElement('div');
    div.className = `message ${role}`;
    div.innerHTML = `<div class="msg-content">${text.replace(/\n/g, '<br>')}</div><div class="time">${new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</div>`;
    chatEl.appendChild(div);
    chatEl.scrollTop = chatEl.scrollHeight;
  }
  if (save) {
    const chat = getChatById(chatId);
    if (chat) {
      chat.messages.push({ role, content: text });
      if (chat.messages.length === 1) chat.title = chat.customName || text.slice(0, 30);
      saveAll();
      renderChatList();
    }
  }
}

function updateHeader() {
  const chat = getCurrentChat();
  const c = characters[chat?.char] || characters.rooftop;
  document.getElementById('charName').textContent = chat?.customName || c.name;
  document.getElementById('avatar').textContent = c.avatar;
}

function buildSystemPrompt(chatId) {
  const chat = getChatById(chatId) || getCurrentChat();
  const c = characters[chat?.char] || characters.rooftop;
  const heat = settings.heat || 80;
  let heatText = heat >= 85 ? "نفذي الطلبات الصريحة مباشرة وبالتفصيل." : "ردي بشكل طبيعي ومثير.";
  return (c.system || "أنت بنت مصرية.") + "\n" + heatText + "\nاكتبي حوار مفصل ووصف أطول للمشهد.";
}

async function generateReply() {
  if (isGenerating) return;
  const chat = getCurrentChat();
  if (!chat) return;
  const apiKey = settings.apiKey;
  const proxyUrl = settings.proxyUrl;
  if (!apiKey || !proxyUrl) {
    addMessage('حط مفتاح API والرابط في الإعدادات.', 'bot');
    return;
  }
  const thisChatId = currentChatId;
  isGenerating = true;
  sendBtn.disabled = true;
  const loading = document.createElement('div');
  loading.className = 'message bot';
  loading.innerHTML = '<div style="opacity:0.7">بتكتب...</div>';
  if (currentChatId === thisChatId) chatEl.appendChild(loading);
  try {
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        model: settings.model || 'grok-4',
        messages: [{ role: 'system', content: buildSystemPrompt(thisChatId) }, ...chat.messages.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }))],
        temperature: settings.temperature || 0.9
      })
    });
    const data = await res.json();
    if (loading.parentNode) loading.remove();
    if (data.choices && data.choices[0]) {
      addMessage(data.choices[0].message.content.trim(), 'bot', true, -1, thisChatId);
    } else {
      addMessage('خطأ: ' + (data.error?.message || ''), 'bot', true, -1, thisChatId);
    }
  } catch (e) {
    if (loading.parentNode) loading.remove();
    addMessage('خطأ: ' + e.message, 'bot', true, -1, thisChatId);
  } finally {
    isGenerating = false;
    sendBtn.disabled = false;
  }
}

function openSettings() {
  document.getElementById('apiKey').value = settings.apiKey || '';
  document.getElementById('proxyUrl').value = settings.proxyUrl || 'https://api.x.ai/v1/chat/completions';
  document.getElementById('modelSelect').value = settings.model || 'grok-4';
  document.getElementById('heatSlider').value = settings.heat || 80;
  document.getElementById('heatValue').textContent = (settings.heat || 80) + '%';
  document.getElementById('customName').value = getCurrentChat()?.customName || '';
  document.getElementById('settingsModal').classList.add('show');
}
function closeSettings() { document.getElementById('settingsModal').classList.remove('show'); }
function saveSettings() {
  settings.apiKey = document.getElementById('apiKey').value.trim();
  settings.proxyUrl = document.getElementById('proxyUrl').value.trim();
  settings.model = document.getElementById('modelSelect').value;
  settings.heat = parseInt(document.getElementById('heatSlider').value) || 80;
  const chat = getCurrentChat();
  if (chat) {
    const n = document.getElementById('customName').value.trim();
    if (n) { chat.customName = n; chat.title = n; }
  }
  saveAll();
  updateHeader();
  renderChatList();
  closeSettings();
}
function toggleSidebar() { sidebar.classList.toggle('show'); }
function regenerateLast() { generateReply(); }
function exportChat() {}
function exportJSON() {}
function printChat() { window.print(); }
function fillCharSpecs() {}
function toggleCustomPrompt() {}

sendBtn.onclick = () => {
  if (isGenerating) return;
  const text = inputEl.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  inputEl.value = '';
  generateReply();
};
inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendBtn.click(); }
});

document.getElementById('heatSlider').oninput = function() {
  document.getElementById('heatValue').textContent = this.value + '%';
};

renderChatList();
if (currentChatId) {
  renderMessages();
  updateHeader();
} else {
  openCharSelect();
}
