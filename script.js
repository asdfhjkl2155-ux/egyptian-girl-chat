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
let replyTo = null;
let isDark = localStorage.getItem('theme') !== 'light';
let memory = JSON.parse(localStorage.getItem('memory') || '{}');
let fontSize = settings.fontSize || 15;
let focusMode = false;

const emojis = ['😊','😂','😍','😘','😉','😜','😏','😔','😢','😡','😱','😭','😈','💖','💗','💕','💋','👍','👎','👌','🙏','👏','💯','🔥','✨','💫','🎉','🌟','🌈','🌸'];

const characters = {
  rooftop: { name: "نور", avatar: "👩", system: "أنت نور، بنت مصرية 28 سنة. عايشة في حي شعبي في القاهرة. بتنشر الغسيل على السطح. لابسة عباية سودا وحجاب. المستخدم جارك المقابل. اتكلمي بعامية مصرية طبيعية.", info: "نور، 28 سنة. عايشة في حي شعبي. المستخدم جارها المقابل.", bio: "بنشر الغسيل 💜", location: "القاهرة", intro: "هلا، أنا نور. بنشر الغسيل على السطح.", imgStyle: "A young Egyptian woman in her late twenties standing on a Cairo rooftop, wearing a flowing black abaya and elegant hijab, hanging white laundry on a line" },
  neighbor: { name: "سارة", avatar: "🦕", system: "أنت سارة، جارة مصرية 34 سنة. أم. لابسة عباية وحجاب. المستخدم جارك في العمارة. اتكلمي بعامية مصرية طبيعية.", info: "سارة، 34 سنة. المستخدم جارها.", bio: "أم وجارة 👩‍🍳", location: "المعادي", intro: "أهلين، أنا سارة. جارتك.", imgStyle: "An elegant Egyptian woman in her mid-thirties standing at an apartment doorway, wearing a refined hijab and flowing abaya, warm welcoming expression" },
  cleaner: { name: "ليلى", avatar: "🧹", system: "أنت ليلى، عاملة فندق مصرية 24 سنة. لابسة يونيفورم الفندق. المستخدم نزيل في الفندق. اتكلمي بعامية مصرية طبيعية.", info: "ليلى، 24 سنة. بتشتغل في فندق.", bio: "بنظف ✨", location: "القاهرة", intro: "مرحبًا، أنا ليلى. عاملة الفندق.", imgStyle: "A young Egyptian hotel maid in her mid-twenties, wearing a neat light-colored uniform, standing in a modern hotel room" },
  bus: { name: "مروة", avatar: "🚌", system: "أنت مروة، بنت مصرية 26 سنة. في الباص العام. لابسة عباية وحجاب. المستخدم قاعد جنبك. اتكلمي بعامية مصرية طبيعية.", info: "مروة، 26 سنة.", bio: "بحب الطريق 🎶", location: "القاهرة", intro: "هلا، أنا مروة. رايحة فين؟", imgStyle: "A young Egyptian woman in her mid-twenties standing on a crowded Cairo bus, wearing an elegant abaya and hijab" },
  maid: { name: "نور", avatar: "🧹", system: "أنت نور، خدامة مصرية 25 سنة. بتشتغل في بيت المستخدم. لابسة عباية قصيرة. اتكلمي بعامية مصرية طبيعية.", info: "نور، 25 سنة. بتشتغل خدامة.", bio: "بحب النظافة ✨", location: "القاهرة", intro: "أهلين، أنا نور. الخدامة.", imgStyle: "A young Egyptian domestic worker in her mid-twenties, wearing a neat short abaya, in a well-lit home interior" },
  teacher: { name: "هدى", avatar: "📚", system: "أنت هدى، مدرسة مصرية 29 سنة. لابسة بلوزة وتنورة محتشمة. المستخدم طالبك. اتكلمي بعامية مصرية طبيعية.", info: "هدى، 29 سنة. مدرسة.", bio: "مدرسة 📚", location: "القاهرة", intro: "أهلين، أنا هدى. مدرستك.", imgStyle: "An elegant Egyptian teacher in her late twenties, wearing a professional blouse and modest skirt, standing in a classroom" },
  nurse: { name: "ياسمين", avatar: "🏥", system: "أنت ياسمين، ممرضة مصرية 27 سنة. لابسة يونيفورم طبي. المستخدم المريض. اتكلمي بعامية مصرية طبيعية.", info: "ياسمين، 27 سنة. ممرضة.", bio: "ممرضة 🏥", location: "القاهرة", intro: "مرحبًا، أنا ياسمين. ممرضتك.", imgStyle: "A professional Egyptian nurse in her late twenties, wearing a clean medical uniform, in a modern hospital setting" },
  custom: { name: "مخصصة", avatar: "✨", system: "أنت شخصية مصرية. اتكلمي بعامية مصرية طبيعية.", info: "شخصية مخصصة.", bio: "مخصصة", location: "", intro: "أهلين.", imgStyle: "An elegant Egyptian woman, wearing modest contemporary clothing" }
};

const imageMap = (typeof imageData !== 'undefined') ? imageData : {};

const blockedWords = ['transparent', 'sheer', 'see-through', 'naked', 'nude', 'topless', 'breast', 'nipple', 'sexy', 'erotic', 'seductive', 'provocative', 'wet', 'glistening', 'clinging', 'revealing', 'lingerie', 'underwear', 'bra', 'panties', 'body', 'skin', 'curves', 'curvy'];
function sanitizePrompt(text) {
  let result = text.toLowerCase();
  blockedWords.forEach(w => { result = result.replace(new RegExp(w, 'gi'), ''); });
  return result.replace(/\s+/g, ' ').trim();
}

function saveAll() { try { localStorage.setItem('chats', JSON.stringify(chats)); localStorage.setItem('currentChatId', currentChatId); localStorage.setItem('settings', JSON.stringify(settings)); localStorage.setItem('theme', isDark ? 'dark' : 'light'); localStorage.setItem('memory', JSON.stringify(memory)); } catch(e) {} }
function getCurrentChat() { return chats.find(c => c.id === currentChatId); }
function getChatById(id) { return chats.find(c => c.id === id); }
function renderChatList() { if (!chatListEl) return; chatListEl.innerHTML = ''; const sorted = [...chats].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)); sorted.filter(c => !c.archived).forEach(chat => { const div = document.createElement('div'); div.className = 'chat-item' + (chat.id === currentChatId ? ' active' : '') + (chat.pinned ? ' pinned' : ''); div.innerHTML = `<span>${chat.pinned ? '📌 ' : ''}${chat.title || 'محادثة'}</span><span class="delete" onclick="deleteChat('${chat.id}', event)">×</span>`; div.onclick = () => switchChat(chat.id); chatListEl.appendChild(div); }); }
function openCharSelect() { const grid = document.getElementById('charGrid'); if (!grid) return; grid.innerHTML = ''; Object.keys(characters).forEach(key => { const c = characters[key]; const card = document.createElement('div'); card.className = 'char-card' + (key === selectedChar ? ' selected' : ''); const imgSrc = imageMap[key] || ''; const avatarHtml = imgSrc ? `<div class="avatar" style="background-image:url(${imgSrc});background-size:cover;background-position:center;"></div>` : `<div class="avatar">${c.avatar}</div>`; card.innerHTML = `${avatarHtml}<div class="name">${c.name}</div><div class="char-bio">${c.bio || ''}</div>`; card.onclick = () => { selectedChar = key; document.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected')); card.classList.add('selected'); }; grid.appendChild(card); }); document.getElementById('charSelectModal').classList.add('show'); }
function closeCharSelect() { document.getElementById('charSelectModal')?.classList.remove('show'); }
function startNewChat() { const id = Date.now().toString(); const c = characters[selectedChar] || characters.rooftop; chats.unshift({ id, title: c.name, messages: [], char: selectedChar, customName: c.name, pinned: false, archived: false }); currentChatId = id; settings.char = selectedChar; saveAll(); renderChatList(); renderMessages(); updateHeader(); closeCharSelect(); if (c.intro) { setTimeout(() => addMessage(c.intro, 'bot'), 400); } }
function switchChat(id) { currentChatId = id; saveAll(); renderChatList(); renderMessages(); updateHeader(); }
function deleteChat(id, e) { e.stopPropagation(); chats = chats.filter(c => c.id !== id); if (currentChatId === id) currentChatId = chats[0]?.id || null; saveAll(); renderChatList(); renderMessages(); }
function archiveChat(id) { const chat = getChatById(id); if (chat) { chat.archived = !chat.archived; saveAll(); renderChatList(); } }
function pinChat(id) { const chat = getChatById(id); if (chat) { chat.pinned = !chat.pinned; saveAll(); renderChatList(); } }
function clearAllChats() { if (confirm('هل تريد مسح جميع المحادثات؟')) { chats = []; currentChatId = null; saveAll(); openCharSelect(); } }
function showEmptyState() { if (!chatEl) return; chatEl.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;opacity:0.5;text-align:center;padding:20px;"><div style="font-size:48px;margin-bottom:16px;">💬</div><div style="font-size:18px;margin-bottom:8px;">لا توجد محادثة</div><div style="font-size:14px;">اختر شخصية وابدأ محادثة جديدة</div><button onclick="openCharSelect()" style="margin-top:16px;padding:10px 20px;border:none;border-radius:8px;background:#2c3e50;color:#fff;cursor:pointer;">+ محادثة جديدة</button></div>`; }
async function renderMessages() { if (!chatEl) return; const chat = getCurrentChat(); if (!chat) { showEmptyState(); return; } chatEl.innerHTML = ''; for (let i = 0; i < chat.messages.length; i++) await addMessage(chat.messages[i].content, chat.messages[i].role, false, i, null, chat.messages[i].pinned, chat.messages[i].reactions); chatEl.scrollTop = chatEl.scrollHeight; }
async function generateImageWithXAI(description) {
  const apiKey = settings.imageApiKey || settings.apiKey;
  const imageUrl = settings.imageApiUrl || 'https://api.x.ai/v1/images/generations';
  if (!apiKey) return { error: 'مفيش مفتاح API للصور' };
  const chat = getCurrentChat();
  const c = characters[chat?.char] || characters.rooftop;
  const style = c.imgStyle || 'An elegant Egyptian woman';
  const cleanDesc = sanitizePrompt(description);
  const prompt = `${style}. ${cleanDesc}. Soft natural window light from the side, warm golden tones. Shot on 85mm lens at f/2.0, shallow depth of field, Kodak Portra 400 color tones, natural skin texture, fine film grain.`;
  try {
    const res = await fetch(imageUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey }, body: JSON.stringify({ model: 'grok-imagine-image-2.0', prompt, n: 1, aspect_ratio: '3:4', quality: 'medium' }) });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch(e) { return { error: `HTTP ${res.status}: ${text.slice(0, 200)}` }; }
    if (!res.ok) return { error: `HTTP ${res.status}: ${JSON.stringify(data).slice(0, 200)}` };
    if (data.data && data.data[0] && data.data[0].url) return { url: data.data[0].url };
    return { error: JSON.stringify(data).slice(0, 200) };
  } catch (e) { return { error: e.message }; }
}
async function processMessageContent(text) {
  const genMatches = [...text.matchAll(/\[GENIMG:([^\]]+)\]/g)];
  let result = text;
  for (const match of genMatches) {
    const desc = match[1].trim();
    const imgResult = await generateImageWithXAI(desc);
    if (imgResult && imgResult.url) {
      result = result.replace(match[0], `<br><img src="${imgResult.url}" style="max-width:100%;border-radius:12px;cursor:pointer;" onclick="openLightbox(this.src)"><button onclick="saveImage('${imgResult.url}')" style="font-size:11px;padding:4px 8px;margin-top:4px;border:none;border-radius:4px;background:#333;color:#fff;cursor:pointer;">💾 حفظ</button>`);
    } else {
      const errMsg = imgResult?.error || 'خطأ غير معروف';
      result = result.replace(match[0], `<br><div style="color:#e66;font-size:11px;word-break:break-all;">فشل: ${errMsg}</div>`);
    }
  }
  result = result.replace(/\*([^*]+)\*/g, '<span class="narration">$1</span>');
  return result.replace(/\n/g, '<br>');
}
function saveImage(url) { const a = document.createElement('a'); a.href = url; a.download = 'image_' + Date.now() + '.png'; a.target = '_blank'; a.click(); }
async function addMessage(text, role, save = true, index = -1, targetChatId = null, pinned = false, reactions = []) {
  const chatId = targetChatId || currentChatId;
  const isCurrent = chatId === currentChatId;
  if (isCurrent && chatEl) {
    const div = document.createElement('div');
    div.className = `message ${role}` + (pinned ? ' pinned' : '');
    div.dataset.index = index;
    div.style.fontSize = fontSize + 'px';
    const quick = text.replace(/\[GENIMG:[^\]]+\]/g, '').replace(/\*([^*]+)\*/g, '<span class="narration">$1</span>').replace(/\n/g, '<br>');
    const status = role === 'user' ? '<span class="status">✓✓</span>' : '';
    const editBtn = role === 'user' && index >= 0 ? `<button onclick="editMessage(${index})" title="تعديل">✏</button>` : '';
    const reactionHtml = reactions.length ? `<div class="reactions">${reactions.map(r => `<span>${r}</span>`).join('')}</div>` : '';
    div.innerHTML = `<div class="message-actions"><button onclick="replyToMessage(${index})" title="رد">↩</button><button onclick="addReaction(${index})" title="رياكشن">😊</button>${editBtn}<button onclick="copyMessage(this)">📋</button><button onclick="forwardMessage(${index})" title="توجيه">➡</button>${index >= 0 ? `<button onclick="pinMessage(${index})">📌</button><button onclick="deleteMessage(${index})">🗑️</button>` : ''}</div><div class="msg-content">${quick}</div>${reactionHtml}<div class="time">${new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})} ${status}</div>`;
    chatEl.appendChild(div);
    chatEl.scrollTop = chatEl.scrollHeight;
    processMessageContent(text).then(p => { const c = div.querySelector('.msg-content'); if (c) c.innerHTML = p; });
  }
  if (save) { const chat = getChatById(chatId); if (chat) { chat.messages.push({ role, content: text, pinned: false, reactions: [] }); if (chat.messages.length === 1) chat.title = chat.customName || text.slice(0, 30); saveAll(); renderChatList(); } }
}
function addReaction(index) {
  const chat = getCurrentChat();
  if (!chat || !chat.messages[index]) return;
  const emoji = prompt('اختر رياكشن: 😊 😂 😍 😘 😉 💖 🔥 👍');
  if (emoji) {
    if (!chat.messages[index].reactions) chat.messages[index].reactions = [];
    chat.messages[index].reactions.push(emoji);
    saveAll();
    renderMessages();
  }
}
function forwardMessage(index) {
  const chat = getCurrentChat();
  if (!chat || !chat.messages[index]) return;
  const msg = chat.messages[index].content;
  const targets = chats.filter(c => c.id !== currentChatId).map(c => c.title).join('\n');
  const target = prompt('انسخ اسم المحادثة:\n' + targets);
  if (target) {
    const dest = chats.find(c => c.title === target);
    if (dest) { dest.messages.push({ role: 'user', content: '[مُحوّل] ' + msg, pinned: false, reactions: [] }); saveAll(); alert('تم التوجيه'); }
  }
}
function editMessage(index) { const chat = getCurrentChat(); if (chat && chat.messages[index]) { const newText = prompt('عدّل الرسالة:', chat.messages[index].content); if (newText !== null && newText.trim()) { chat.messages[index].content = newText.trim(); chat.messages[index].edited = true; saveAll(); renderMessages(); } } }
function replyToMessage(index) { const chat = getCurrentChat(); if (chat && chat.messages[index]) { replyTo = chat.messages[index].content.slice(0, 50); inputEl.placeholder = 'رد على: ' + replyTo + '...'; inputEl.focus(); } }
function pinMessage(index) { const chat = getCurrentChat(); if (chat && chat.messages[index]) { chat.messages[index].pinned = !chat.messages[index].pinned; saveAll(); renderMessages(); } }
function copyMessage(btn) { const t = btn.closest('.message')?.querySelector('.msg-content')?.innerText || ''; navigator.clipboard.writeText(t); btn.textContent = '✓'; setTimeout(() => btn.textContent = '📋', 1000); }
function deleteMessage(index) { const chat = getCurrentChat(); if (chat && chat.messages[index]) { chat.messages.splice(index, 1); saveAll(); renderMessages(); } }
function searchInChat() {
  let modal = document.getElementById('searchModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'searchModal';
    modal.className = 'modal';
    modal.innerHTML = `<div class="modal-content" style="max-width:400px;"><h2>بحث</h2><input type="text" id="searchInput" placeholder="اكتب كلمة البحث..." onkeypress="if(event.key==='Enter')doSearch()"><label style="margin-top:8px;"><input type="checkbox" id="searchAll"> بحث في جميع المحادثات</label><div id="searchResults" style="margin-top:12px;max-height:200px;overflow-y:auto;"></div><div style="margin-top:12px;"><button onclick="doSearch()">بحث</button><button class="close-btn" onclick="document.getElementById('searchModal').classList.remove('show')">إلغاء</button></div></div>`;
    document.body.appendChild(modal);
  }
  modal.classList.add('show');
  document.getElementById('searchInput').focus();
}
function doSearch() {
  const q = document.getElementById('searchInput').value.trim();
  if (!q) return;
  const searchAll = document.getElementById('searchAll').checked;
  const resultsEl = document.getElementById('searchResults');
  let results = [];
  if (searchAll) {
    chats.forEach(chat => { chat.messages.forEach((m, i) => { if (m.content.toLowerCase().includes(q.toLowerCase())) results.push({ chatId: chat.id, chatTitle: chat.title, index: i, preview: m.content.slice(0, 60) }); }); });
  } else {
    const chat = getCurrentChat();
    if (chat) chat.messages.forEach((m, i) => { if (m.content.toLowerCase().includes(q.toLowerCase())) results.push({ chatId: chat.id, chatTitle: chat.title, index: i, preview: m.content.slice(0, 60) }); });
  }
  if (results.length === 0) { resultsEl.innerHTML = '<div style="opacity:0.6;padding:8px;">لا توجد نتائج</div>'; return; }
  resultsEl.innerHTML = results.map(r => `<div style="padding:8px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,0.1);" onclick="goToResult('${r.chatId}', ${r.index})"><div style="font-size:11px;opacity:0.5;">${r.chatTitle}</div>${r.preview}...</div>`).join('');
}
function goToResult(chatId, index) { document.getElementById('searchModal').classList.remove('show'); if (chatId !== currentChatId) switchChat(chatId); setTimeout(() => { const msg = document.querySelector(`.message[data-index="${index}"]`); if (msg) { msg.scrollIntoView({ behavior: 'smooth', block: 'center' }); msg.style.outline = '3px solid #2c3e50'; setTimeout(() => msg.style.outline = '', 3000); } }, 100); }
function goToMessage(index) { goToResult(currentChatId, index); }
function updateHeader() {
  const chat = getCurrentChat();
  const c = characters[chat?.char] || characters.rooftop;
  const nameEl = document.getElementById('charName');
  const statusEl = document.getElementById('charStatus');
  const avatarEl = document.getElementById('avatar');
  if (nameEl) nameEl.textContent = chat?.customName || c.name;
  if (statusEl) statusEl.textContent = c.bio || 'متصل';
  if (avatarEl) {
    const imgSrc = imageMap[chat?.char] || '';
    if (imgSrc) { avatarEl.style.backgroundImage = `url(${imgSrc})`; avatarEl.style.backgroundSize = 'cover'; avatarEl.style.backgroundPosition = 'center'; avatarEl.textContent = ''; }
    else { avatarEl.style.backgroundImage = ''; avatarEl.textContent = c.avatar; }
    avatarEl.style.cursor = 'pointer';
    avatarEl.onclick = () => showCharacterProfile(chat?.char || 'rooftop');
  }
}
function showCharacterProfile(charKey) {
  const c = characters[charKey] || characters.rooftop;
  const imgSrc = imageMap[charKey] || '';
  let overlay = document.getElementById('profileOverlay');
  if (!overlay) { overlay = document.createElement('div'); overlay.id = 'profileOverlay'; overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;'; document.body.appendChild(overlay); overlay.onclick = (e) => { if (e.target === overlay) overlay.style.display = 'none'; }; }
  overlay.innerHTML = `<div style="background:#222;border-radius:16px;max-width:380px;width:100%;overflow:hidden;color:#fff;"><div style="height:80px;background:#2c3e50;"></div><div style="text-align:center;margin-top:-40px;padding:0 20px 20px;">${imgSrc ? `<img src="${imgSrc}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid #222;cursor:pointer;" onclick="openLightbox('${imgSrc}')">` : `<div style="width:80px;height:80px;border-radius:50%;background:#333;display:flex;align-items:center;justify-content:center;font-size:36px;margin:0 auto;border:3px solid #222;">${c.avatar}</div>`}<h2 style="margin:10px 0 4px;">${c.name}</h2><div style="font-size:13px;opacity:0.7;margin-bottom:8px;">${c.bio || ''}</div><div style="font-size:12px;opacity:0.5;margin-bottom:12px;">📍 ${c.location || ''}</div><p style="font-size:14px;line-height:1.6;text-align:right;opacity:0.9;">${c.info || ''}</p><button onclick="document.getElementById('profileOverlay').style.display='none'" style="margin-top:14px;padding:8px 24px;border:none;border-radius:8px;background:#2c3e50;color:#fff;cursor:pointer;">إغلاق</button></div></div>`;
  overlay.style.display = 'flex';
}
function openLightbox(src) {
  let lb = document.getElementById('lightbox');
  if (!lb) { lb = document.createElement('div'); lb.id = 'lightbox'; lb.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:99999;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;'; document.body.appendChild(lb); lb.onclick = (e) => { if (e.target === lb) lb.style.display = 'none'; }; }
  lb.innerHTML = `<img src="${src}" style="max-width:90%;max-height:80%;border-radius:8px;"><button onclick="saveImage('${src}')" style="padding:8px 16px;border:none;border-radius:8px;background:#2c3e50;color:#fff;cursor:pointer;">💾 حفظ الصورة</button>`;
  lb.style.display = 'flex';
}
function buildSystemPrompt(chatId) {
  const chat = getChatById(chatId) || getCurrentChat();
  const c = characters[chat?.char] || characters.rooftop;
  const charSettings = chat?.charSettings || {};
  const msgCount = chat?.messages?.length || 0;
  let stage = "";
  if (msgCount < 4) stage = "أنتي في بداية المحادثة. كوني محتشمة وطبيعية. اعرفي على المستخدم أولاً.";
  else if (msgCount < 10) stage = "المحادثة تطورت شوية. ممكن تكوني ألطف وأقرب. اذكري اللي اتقال فيه قبل كدا.";
  else stage = "المحادثة وصلت لمرحلة متقدمة. ممكن تكوني أجرأ وأكثر صراحة. ارجعي للمحادثات السابقة.";
  const heat = charSettings.heat || settings.heat || 80;
  let heatText = "";
  if (heat < 40) heatText = "كوني محتشمة جداً. متتكلميش في مواضيع حساسة.";
  else if (heat < 60) heatText = "كوني لطيفة وودودة. ردي بشكل طبيعي.";
  else if (heat < 80) heatText = "كوني جريئة شوية. وصفي المشاهد بشكل مثير.";
  else heatText = "نفذي الطلبات الصريحة مباشرة. وصفي المشاهد بتفصيل كامل.";
  let extra = "";
  const body = charSettings.bodyDesc || settings.bodyDesc;
  const movement = charSettings.movementDesc || settings.movementDesc;
  const voice = charSettings.voiceDesc || settings.voiceDesc;
  const personality = charSettings.personality || settings.personality;
  const length = charSettings.length || "medium";
  const emojiLevel = charSettings.emoji || "normal";
  if (body) extra += "\nالشكل: " + body;
  if (movement) extra += "\nالحركة: " + movement;
  if (voice) extra += "\nالصوت: " + voice;
  if (personality) extra += "\nالشخصية: " + personality;
  if (length === "short") extra += "\nردودك قصيرة ومختصرة.";
  else if (length === "long") extra += "\nردودك طويلة ومفصلة.";
  if (emojiLevel === "none") extra += "\nمتستخدميش إيموجي.";
  else if (emojiLevel === "few") extra += "\nاستخدمي إيموجي واحد بس.";
  else if (emojiLevel === "many") extra += "\nاستخدمي إيموجي كتير.";
  else extra += "\nحطي إيموجي واحد في الآخر.";
  const mem = memory[chatId] || [];
  if (mem.length > 0) extra += "\nذكريات: " + mem.slice(-5).join(" | ");
  return `${c.system}\n\n${stage}\n${heatText}${extra}\n\nقواعد الرد:\n- اتكلمي بعامية مصرية طبيعية زي الحقيقة\n- ارجعي للمحادثات السابقة واذكري اللي اتقال\n- ردي على اللي المستخدم قاله مش تكرري نفسك\n- حطي وصف قصير بين نجمتين *كدا* للمشهد\n- متشرحيش قصتك أو مين أنتي\n- لو عايزة صورة اكتبي [GENIMG:وصف المشهد بالإنجليزي]`;
}
function addMemory(chatId, fact) { if (!memory[chatId]) memory[chatId] = []; memory[chatId].push(fact); if (memory[chatId].length > 20) memory[chatId] = memory[chatId].slice(-20); saveAll(); }
async function generateReply(regenerate = false) {
  if (isGenerating) return;
  const chat = getCurrentChat();
  if (!chat) return;
  const apiKey = settings.apiKey;
  const proxyUrl = settings.proxyUrl;
  if (!apiKey || !proxyUrl) { showApiWarning(); return; }
  const thisChatId = currentChatId;
  isGenerating = true;
  sendBtn.disabled = true;
  if (regenerate && chat.messages.length > 0 && chat.messages[chat.messages.length-1].role === 'bot') { chat.messages.pop(); saveAll(); if (currentChatId === thisChatId) renderMessages(); }
  let loading = null;
  if (currentChatId === thisChatId && chatEl) { loading = document.createElement('div'); loading.className = 'typing-indicator'; loading.innerHTML = '<span></span><span></span><span></span>'; chatEl.appendChild(loading); chatEl.scrollTop = chatEl.scrollHeight; }
  try {
    const res = await fetch(proxyUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey }, body: JSON.stringify({ model: settings.model || 'grok-4', messages: [{ role: 'system', content: buildSystemPrompt(thisChatId) }, ...chat.messages.slice(-16).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }))], temperature: settings.temperature || 0.85 }) });
    const data = await res.json();
    if (loading && loading.parentNode) loading.remove();
    if (data.choices && data.choices[0]) addMessage(data.choices[0].message.content.trim(), 'bot', true, -1, thisChatId);
    else addMessage('حدث خطأ', 'bot', true, -1, thisChatId);
  } catch (e) { if (loading && loading.parentNode) loading.remove(); addMessage('خطأ: ' + e.message, 'bot', true, -1, thisChatId); }
  finally { isGenerating = false; sendBtn.disabled = false; replyTo = null; inputEl.placeholder = 'اكتب رسالتك هنا...'; }
}
function showApiWarning() {
  let modal = document.getElementById('apiWarning');
  if (!modal) { modal = document.createElement('div'); modal.id = 'apiWarning'; modal.className = 'modal'; modal.innerHTML = `<div class="modal-content" style="max-width:350px;text-align:center;"><h2>⚙ إعدادات مطلوبة</h2><p style="margin:12px 0;opacity:0.8;">يرجى إدخال مفتاح API ورابط الخدمة للبدء</p><button onclick="openSettings();document.getElementById('apiWarning').classList.remove('show')">فتح الإعدادات</button><button class="close-btn" onclick="document.getElementById('apiWarning').classList.remove('show')">إلغاء</button></div>`; document.body.appendChild(modal); }
  modal.classList.add('show');
}
function toggleTheme() { isDark = !isDark; document.body.classList.toggle('light', !isDark); saveAll(); }
function toggleFocusMode() { focusMode = !focusMode; sidebar.style.display = focusMode ? 'none' : ''; }
function changeFontSize(delta) { fontSize = Math.max(12, Math.min(22, fontSize + delta)); settings.fontSize = fontSize; saveAll(); document.querySelectorAll('.message').forEach(m => m.style.fontSize = fontSize + 'px'); }
function toggleEmojiPicker() {
  let picker = document.getElementById('emojiPicker');
  if (!picker) {
    picker = document.createElement('div');
    picker.id = 'emojiPicker';
    picker.style.cssText = 'position:absolute;bottom:70px;right:16px;background:#222;border-radius:12px;padding:12px;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;z-index:50;box-shadow:0 4px 20px rgba(0,0,0,0.3);';
    picker.innerHTML = emojis.map(e => `<span style="font-size:24px;cursor:pointer;" onclick="insertEmoji('${e}')">${e}</span>`).join('');
    document.body.appendChild(picker);
  }
  picker.style.display = picker.style.display === 'none' ? 'grid' : 'none';
}
function insertEmoji(e) { inputEl.value += e; inputEl.focus(); document.getElementById('emojiPicker').style.display = 'none'; }
function scrollToBottom() { if (chatEl) chatEl.scrollTop = chatEl.scrollHeight; }
function backupData() {
  const data = { chats, settings, memory };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'backup_' + Date.now() + '.json';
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
        if (data.memory) memory = data.memory;
        saveAll();
        location.reload();
      } catch(err) { alert('خطأ في الملف'); }
    };
    reader.readAsText(file);
  };
  input.click();
}
function uploadImage() { const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.onchange = (e) => { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = (ev) => { addMessage(`[GENIMG:${ev.target.result}]`, 'user'); generateReply(); }; reader.readAsDataURL(file); }; input.click(); }
function handleDrop(e) { e.preventDefault(); const file = e.dataTransfer.files[0]; if (!file || !file.type.startsWith('image/')) return; const reader = new FileReader(); reader.onload = (ev) => { addMessage(`[GENIMG:${ev.target.result}]`, 'user'); generateReply(); }; reader.readAsDataURL(file); }
function openSettings() { document.getElementById('apiKey').value = settings.apiKey || ''; document.getElementById('proxyUrl').value = settings.proxyUrl || ''; document.getElementById('imageApiKey').value = settings.imageApiKey || ''; document.getElementById('imageApiUrl').value = settings.imageApiUrl || ''; document.getElementById('customName').value = getCurrentChat()?.customName || ''; document.getElementById('heatSlider').value = settings.heat || 80; document.getElementById('tempSlider').value = settings.temperature || 0.85; document.getElementById('bodyDesc').value = settings.bodyDesc || ''; document.getElementById('movementDesc').value = settings.movementDesc || ''; document.getElementById('voiceDesc').value = settings.voiceDesc || ''; document.getElementById('settingsModal').classList.add('show'); }
function closeSettings() { document.getElementById('settingsModal')?.classList.remove('show'); }
function openCharSettings() {
  const chat = getCurrentChat();
  if (!chat) { alert("افتح محادثة أولاً"); return; }
  const cs = chat.charSettings || {};
  let modal = document.getElementById("charSettingsModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "charSettingsModal";
    modal.className = "modal";
    modal.innerHTML = `<div class="modal-content"><h2>إعدادات الشخصية</h2>
      <label>درجة الصراحة</label>
      <input type="range" id="charHeat" min="20" max="100" value="${cs.heat || 80}">
      <label>طول الرد</label>
      <select id="charLength"><option value="short">قصير</option><option value="medium">متوسط</option><option value="long">طويل</option></select>
      <label>الإيموجي</label>
      <select id="charEmoji"><option value="none">بدون</option><option value="few">قليل</option><option value="normal">عادي</option><option value="many">كثير</option></select>
      <label>الشخصية</label>
      <select id="charPersonality"><option value="">افتراضي</option><option value="خجولة">خجولة</option><option value="جريئة">جريئة</option><option value="رومانسية">رومانسية</option><option value="مرحة">مرحة</option></select>
      <label>وصف الشكل</label>
      <textarea id="charBody" rows="2">${cs.bodyDesc || ""}</textarea>
      <label>طريقة الحركة</label>
      <textarea id="charMovement" rows="2">${cs.movementDesc || ""}</textarea>
      <label>الصوت</label>
      <textarea id="charVoice" rows="2">${cs.voiceDesc || ""}</textarea>
      <div style="margin-top:16px;"><button onclick="saveCharSettings()">حفظ</button><button class="close-btn" onclick="document.getElementById('charSettingsModal').classList.remove('show')">إغلاق</button></div></div>`;
    document.body.appendChild(modal);
  }
  document.getElementById("charHeat").value = cs.heat || 80;
  document.getElementById("charPersonality").value = cs.personality || "";
  document.getElementById("charLength").value = cs.length || "medium";
  document.getElementById("charEmoji").value = cs.emoji || "normal";
  document.getElementById("charBody").value = cs.bodyDesc || "";
  document.getElementById("charMovement").value = cs.movementDesc || "";
  document.getElementById("charVoice").value = cs.voiceDesc || "";
  modal.classList.add("show");
}
function saveCharSettings() {
  const chat = getCurrentChat();
  if (!chat) return;
  chat.charSettings = {
    heat: parseInt(document.getElementById("charHeat").value) || 80,
    personality: document.getElementById("charPersonality").value,
    length: document.getElementById("charLength").value,
    emoji: document.getElementById("charEmoji").value,
    bodyDesc: document.getElementById("charBody").value.trim(),
    movementDesc: document.getElementById("charMovement").value.trim(),
    voiceDesc: document.getElementById("charVoice").value.trim()
  };
  saveAll();
  document.getElementById("charSettingsModal").classList.remove("show");
  alert("تم حفظ إعدادات الشخصية");
}
function saveSettings() { settings.apiKey = document.getElementById('apiKey').value.trim(); settings.proxyUrl = document.getElementById('proxyUrl').value.trim(); settings.imageApiKey = document.getElementById('imageApiKey').value.trim(); settings.imageApiUrl = document.getElementById('imageApiUrl').value.trim(); settings.model = document.getElementById('modelSelect').value; settings.heat = parseInt(document.getElementById('heatSlider').value) || 80; settings.temperature = parseFloat(document.getElementById('tempSlider').value) || 0.85; settings.char = document.getElementById('charSelect').value; settings.bodyDesc = document.getElementById('bodyDesc').value.trim(); settings.movementDesc = document.getElementById('movementDesc').value.trim(); settings.voiceDesc = document.getElementById('voiceDesc').value.trim(); const chat = getCurrentChat(); if (chat) { const n = document.getElementById('customName').value.trim(); if (n) { chat.customName = n; chat.title = n; } chat.char = settings.char; } saveAll(); updateHeader(); renderChatList(); closeSettings(); }
function toggleSidebar() { sidebar?.classList.toggle('show'); }
function regenerateLast() { generateReply(true); }
function exportChat() { const chat = getCurrentChat(); if (!chat) return; const text = chat.messages.map(m => (m.role === 'user' ? 'أنت: ' : 'هي: ') + m.content).join('\n\n'); const blob = new Blob([text], { type: 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chat.txt'; a.click(); }
function exportJSON() { const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chats.json'; a.click(); }
function printChat() { window.print(); }
function fillCharSpecs() {}
function toggleCustomPrompt() {}
if (sendBtn) sendBtn.onclick = () => { if (isGenerating) return; const text = inputEl.value.trim(); if (!text) return; addMessage(text, 'user'); inputEl.value = ''; generateReply(); };
if (inputEl) { inputEl.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendBtn.click(); } }); inputEl.addEventListener('input', () => { inputEl.style.height = 'auto'; inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px'; }); }
if (chatEl) { chatEl.addEventListener('dragover', e => e.preventDefault()); chatEl.addEventListener('drop', handleDrop); }
document.body.classList.toggle('light', !isDark);
renderChatList();
if (currentChatId) { renderMessages(); updateHeader(); } else { showEmptyState(); }
