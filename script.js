const chatEl = document.getElementById('chat');
const inputEl = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const chatListEl = document.getElementById('chatList');
const sidebar = document.getElementById('sidebar');
const scrollBtn = document.getElementById('scrollBtn');

let chats = JSON.parse(localStorage.getItem('chats') || '[]');
let currentChatId = localStorage.getItem('currentChatId') || null;
let settings = JSON.parse(localStorage.getItem('settings') || '{}');
let selectedChar = settings.char || 'rooftop';
let isGenerating = false;
let isDark = localStorage.getItem('theme') !== 'light';
let fontSize = settings.fontSize || 15;
let soundEnabled = settings.sound !== false;

const characters = {
  rooftop: { name: "نور", avatar: "👩", system: "أنت نور، بنت مصرية 28 سنة. عايشة في حي شعبي في القاهرة. بتنشر الغسيل على السطح. لابسة عباية سودا وحجاب. المستخدم جارك المقابل. اتكلمي بعامية مصرية طبيعية.", info: "نور، 28 سنة.", bio: "بنشر الغسيل 💜", intro: "هلا، أنا نور." },
  neighbor: { name: "سارة", avatar: "🦕", system: "أنت سارة، جارة مصرية 34 سنة. أم. لابسة عباية وحجاب. اتكلمي بعامية مصرية طبيعية.", info: "سارة، 34 سنة.", bio: "أم وجارة 👩‍🍳", intro: "أهلين، أنا سارة." },
  cleaner: { name: "ليلى", avatar: "🧹", system: "أنت ليلى، عاملة فندق مصرية 24 سنة. لابسة يونيفورم الفندق. اتكلمي بعامية مصرية طبيعية.", info: "ليلى، 24 سنة.", bio: "بنظف ✨", intro: "مرحبًا، أنا ليلى." },
  bus: { name: "مروة", avatar: "🚌", system: "أنت مروة، بنت مصرية 26 سنة. في الباص العام. لابسة عباية وحجاب. اتكلمي بعامية مصرية طبيعية.", info: "مروة، 26 سنة.", bio: "بحب الطريق 🎶", intro: "هلا، أنا مروة." },
  maid: { name: "نور", avatar: "🧹", system: "أنت نور، خدامة مصرية 25 سنة. بتشتغل في بيت المستخدم. لابسة عباية قصيرة. اتكلمي بعامية مصرية طبيعية.", info: "نور، 25 سنة.", bio: "بحب النظافة ✨", intro: "أهلين، أنا نور." },
  teacher: { name: "هدى", avatar: "📚", system: "أنت هدى، مدرسة مصرية 29 سنة. لابسة بلوزة وتنورة محتشمة. اتكلمي بعامية مصرية طبيعية.", info: "هدى، 29 سنة.", bio: "مدرسة 📚", intro: "أهلين، أنا هدى." },
  nurse: { name: "ياسمين", avatar: "🏥", system: "أنت ياسمين، ممرضة مصرية 27 سنة. لابسة يونيفورم طبي. اتكلمي بعامية مصرية طبيعية.", info: "ياسمين، 27 سنة.", bio: "ممرضة 🏥", intro: "مرحبًا، أنا ياسمين." }
};

const emojis = ['😊','😂','😍','😘','😉','😜','😏','😔','😢','😡','😱','😭','😈','💖','💗','💕','💋','👍','👎','👌','🙏','👏','💯','🔥','✨','💫','🎉','🌟','🌈','🌸','❤️','💙','💜','🖤','🤍'];

function saveAll() {
  localStorage.setItem('chats', JSON.stringify(chats));
  localStorage.setItem('currentChatId', currentChatId || '');
  localStorage.setItem('settings', JSON.stringify(settings));
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function getCurrentChat() {
  return chats.find(c => c.id === currentChatId);
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}

function getDateLabel(ts) {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'اليوم';
  if (d.toDateString() === yesterday.toDateString()) return 'أمس';
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
}

function renderChatList() {
  if (!chatListEl) return;
  chatListEl.innerHTML = '';
  chats.forEach(chat => {
    const last = chat.messages?.[chat.messages.length - 1];
    const preview = last ? last.content.slice(0, 40) : 'محادثة جديدة';
    const unread = chat.unread || 0;
    const div = document.createElement('div');
    div.className = 'chat-item' + (chat.id === currentChatId ? ' active' : '');
    div.innerHTML = `
      <div style="flex:1;min-width:0;">
        <div style="font-weight:600;">${chat.title || 'محادثة'}</div>
        <div class="preview">${preview}</div>
      </div>
      ${unread > 0 ? `<span class="unread-badge">${unread}</span>` : ''}
      <span class="delete" onclick="event.stopPropagation(); if(confirm('حذف المحادثة؟')) deleteChat('${chat.id}')">×</span>
    `;
    div.onclick = () => openChat(chat.id);
    chatListEl.appendChild(div);
  });
}

function openChat(id) {
  currentChatId = id;
  const chat = getCurrentChat();
  if (chat) chat.unread = 0;
  saveAll();
  renderChatList();
  renderMessages();
  updateHeader();
  if (sidebar) sidebar.classList.remove('show');
}

function deleteChat(id) {
  chats = chats.filter(c => c.id !== id);
  if (currentChatId === id) currentChatId = null;
  saveAll();
  renderChatList();
  if (!currentChatId) showEmptyState();
}

function showEmptyState() {
  if (chatEl) chatEl.innerHTML = '<div class="empty-state">اختار شخصية من القائمة<br>وابدأ محادثة جديدة 💜</div>';
}

function renderMessages() {
  const chat = getCurrentChat();
  if (!chatEl || !chat) return;
  chatEl.innerHTML = '';
  let lastDate = '';
  (chat.messages || []).forEach((m, i) => {
    const ts = m.ts || Date.now();
    const dateLabel = getDateLabel(ts);
    if (dateLabel !== lastDate) {
      const sep = document.createElement('div');
      sep.className = 'date-separator';
      sep.textContent = dateLabel;
      chatEl.appendChild(sep);
      lastDate = dateLabel;
    }
    const div = document.createElement('div');
    div.className = `message ${m.role}`;
    div.style.fontSize = fontSize + 'px';
    const content = (m.content || '').replace(/\n/g, '<br>').replace(/\*([^*]+)\*/g, '<span class="narration">$1</span>');
    const time = formatTime(ts);
    const status = m.role === 'user' ? '<span class="status">✓✓</span>' : '';
    div.innerHTML = `<div class="msg-content">${content}</div><div class="time">${time} ${status}</div>`;
    chatEl.appendChild(div);
  });
  chatEl.scrollTop = chatEl.scrollHeight;
  updateScrollBtn();
}

function addMessage(text, role) {
  const chat = getCurrentChat();
  if (!chat) return;
  if (!chat.messages) chat.messages = [];
  chat.messages.push({ role, content: text, ts: Date.now() });
  if (chat.messages.length === 1) chat.title = text.slice(0, 30);
  if (role === 'bot' && document.hidden) chat.unread = (chat.unread || 0) + 1;
  saveAll();
  renderMessages();
  renderChatList();
}

function updateHeader() {
  const chat = getCurrentChat();
  const char = characters[chat?.char || selectedChar] || characters.rooftop;
  const nameEl = document.getElementById('charName');
  const avatarEl = document.getElementById('avatar');
  if (nameEl) nameEl.textContent = chat?.customName || char.name;
  if (avatarEl) avatarEl.textContent = char.avatar;
}

function buildSystemPrompt() {
  const chat = getCurrentChat();
  const char = characters[chat?.char || selectedChar] || characters.rooftop;
  let prompt = char.system + "\n";
  prompt += "اتكلمي بعامية مصرية طبيعية. استخدمي *للشرح* وإيموجي مناسب.";
  const heat = settings.heat || 80;
  if (heat < 50) prompt += " كوني محتشمة.";
  else if (heat < 75) prompt += " كوني لطيفة وودودة.";
  else prompt += " كوني جريئة شوية.";
  return prompt;
}

async function generateReply() {
  if (isGenerating) return;
  const chat = getCurrentChat();
  if (!chat) { alert('افتح محادثة أولاً'); return; }
  const apiKey = settings.apiKey;
  const proxyUrl = settings.proxyUrl || 'https://api.x.ai/v1/chat/completions';
  if (!apiKey) { alert('أدخل مفتاح API في الإعدادات'); openSettings(); return; }
  isGenerating = true;
  if (sendBtn) sendBtn.disabled = true;
  const loading = document.createElement('div');
  loading.className = 'typing-indicator';
  loading.innerHTML = '<span></span><span></span><span></span>';
  if (chatEl) { chatEl.appendChild(loading); chatEl.scrollTop = chatEl.scrollHeight; }
  try {
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        model: settings.model || 'grok-4',
        messages: [{ role: 'system', content: buildSystemPrompt() }, ...(chat.messages || []).slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }))],
        temperature: parseFloat(settings.temperature) || 0.85
      })
    });
    const data = await res.json();
    if (loading.parentNode) loading.remove();
    if (data.choices && data.choices[0]) {
      addMessage(data.choices[0].message.content.trim(), 'bot');
    } else {
      addMessage('حدث خطأ في الرد', 'bot');
    }
  } catch (e) {
    if (loading.parentNode) loading.remove();
    addMessage('خطأ: ' + e.message, 'bot');
  } finally {
    isGenerating = false;
    if (sendBtn) sendBtn.disabled = false;
  }
}

function openCharSelect() {
  const modal = document.getElementById('charSelectModal');
  const grid = document.getElementById('charGrid');
  if (!modal || !grid) return;
  grid.innerHTML = '';
  Object.keys(characters).forEach(key => {
    const c = characters[key];
    const card = document.createElement('div');
    card.className = 'char-card' + (selectedChar === key ? ' selected' : '');
    card.innerHTML = `<div class="avatar">${c.avatar}</div><div class="name">${c.name}</div><div class="char-bio">${c.bio || ''}</div>`;
    card.onclick = () => {
      selectedChar = key;
      document.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected'));
      card.classList.add('selected');
    };
    grid.appendChild(card);
  });
  modal.classList.add('show');
}

function closeCharSelect() {
  document.getElementById('charSelectModal')?.classList.remove('show');
}

function startNewChat() {
  const id = Date.now().toString();
  const char = characters[selectedChar] || characters.rooftop;
  chats.unshift({ id, char: selectedChar, title: char.name, messages: [], customName: '', unread: 0 });
  currentChatId = id;
  saveAll();
  closeCharSelect();
  renderChatList();
  renderMessages();
  updateHeader();
  addMessage(char.intro || 'هلا', 'bot');
}

function openSettings() {
  const el = document.getElementById('apiKey');
  if (el) el.value = settings.apiKey || '';
  const p = document.getElementById('proxyUrl');
  if (p) p.value = settings.proxyUrl || 'https://api.x.ai/v1/chat/completions';
  const h = document.getElementById('heatSlider');
  if (h) h.value = settings.heat || 80;
  const t = document.getElementById('tempSlider');
  if (t) t.value = settings.temperature || 0.9;
  document.getElementById('settingsModal')?.classList.add('show');
}

function closeSettings() {
  document.getElementById('settingsModal')?.classList.remove('show');
}

function saveSettings() {
  const k = document.getElementById('apiKey');
  if (k) settings.apiKey = k.value.trim();
  const p = document.getElementById('proxyUrl');
  if (p) settings.proxyUrl = p.value.trim() || 'https://api.x.ai/v1/chat/completions';
  const h = document.getElementById('heatSlider');
  if (h) settings.heat = parseInt(h.value) || 80;
  const t = document.getElementById('tempSlider');
  if (t) settings.temperature = parseFloat(t.value) || 0.85;
  saveAll();
  closeSettings();
  alert('تم الحفظ');
}

function toggleSidebar() { sidebar?.classList.toggle('show'); }
function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}
function toggleEmojiPicker() {
  const modal = document.getElementById('emojiModal');
  const grid = document.getElementById('emojiGrid');
  if (!modal || !grid) return;
  grid.innerHTML = '';
  emojis.forEach(e => {
    const btn = document.createElement('button');
    btn.textContent = e;
    btn.onclick = () => {
      inputEl.value += e;
      modal.classList.remove('show');
      inputEl.focus();
    };
    grid.appendChild(btn);
  });
  modal.classList.add('show');
}
function uploadImage() { alert('إرسال الصور قيد التطوير'); }
function changeFontSize(delta) {
  fontSize = Math.max(12, Math.min(22, fontSize + delta));
  settings.fontSize = fontSize;
  saveAll();
  renderMessages();
}
function scrollToBottom() { if (chatEl) chatEl.scrollTop = chatEl.scrollHeight; }
function updateScrollBtn() {
  if (!scrollBtn || !chatEl) return;
  const nearBottom = chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 120;
  scrollBtn.style.display = nearBottom ? 'none' : 'block';
}
function regenerateLast() { generateReply(); }
function runDiagnostics() {
  const results = [];
  results.push(settings.apiKey ? '✅ مفتاح API موجود' : '❌ مفتاح API مفقود');
  results.push(settings.proxyUrl ? '✅ رابط API موجود' : '❌ رابط API مفقود');
  results.push(navigator.onLine ? '✅ الإنترنت متصل' : '❌ لا يوجد إنترنت');
  results.push('📊 عدد المحادثات: ' + chats.length);
  results.push('📊 إجمالي الرسائل: ' + chats.reduce((a, c) => a + (c.messages?.length || 0), 0));
  results.push('🌙 الوضع: ' + (isDark ? 'ليلي' : 'نهاري'));
  results.push('🔤 حجم الخط: ' + fontSize);
  results.push('📱 الشاشة: ' + window.innerWidth + 'x' + window.innerHeight);
  alert('نتائج الفحص:\n\n' + results.join('\n'));
}
function clearAllChats() {
  if (confirm('مسح جميع المحادثات؟')) {
    chats = [];
    currentChatId = null;
    saveAll();
    renderChatList();
    showEmptyState();
  }
}
function backupData() {
  const data = { chats, settings };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'noor-backup.json';
  a.click();
}
function restoreData() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.chats) chats = data.chats;
        if (data.settings) settings = data.settings;
        saveAll();
        renderChatList();
        alert('تم الاسترجاع');
        location.reload();
      } catch (err) { alert('ملف غير صالح'); }
    };
    reader.readAsText(file);
  };
  input.click();
}
function toggleMoreMenu() {
  alert('المزيد: بحث، معرض، صوت، إعدادات الشخصية، تركيز، ثيم، إعادة توليد');
}

// Init
document.body.classList.toggle('light', !isDark);
if (sendBtn) sendBtn.onclick = () => {
  const text = inputEl.value.trim();
  if (!text || isGenerating) return;
  if (!currentChatId) { openCharSelect(); return; }
  addMessage(text, 'user');
  inputEl.value = '';
  generateReply();
};
if (inputEl) {
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendBtn.click(); }
  });
  inputEl.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
  });
}
if (chatEl) {
  chatEl.addEventListener('scroll', updateScrollBtn);
}
renderChatList();
if (currentChatId) { renderMessages(); updateHeader(); } else { showEmptyState(); }
console.log('نور تشات - نسخة موبايل محسنة');