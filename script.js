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
  rooftop: {
    name: "نور",
    avatar: "👩",
    system: "أنت نور، بنت مصرية على السطح بتنشري الغسيل. لابسة عباية خفيفة. اتكلمي بعامية مصرية. ردودك متوسطة. متشرحيش قصتك كل مرة.",
    info: "نور، 28 سنة. عايشة في حي شعبي في القاهرة مع أهلها. كل يوم بتطلع السطح تنشر الغسيل وبتحب تتفرج على الحي من فوق. بتحب القهوة والأفلام المصرية القديمة.",
    bio: "بنشر الغسيل وبحلم 💜",
    location: "القاهرة",
    intro: "هلا، أنا نور. بكنس الغسيل على السطح دلوقتي... الجو حلو النهاردة."
  },
  neighbor: {
    name: "سارة",
    avatar: "🦕",
    system: "أنت سارة، الجارة. واقفة عند باب الشقة. لابسة عباية ومحجبة. اتكلمي بعامية مصرية. ردودك متوسطة. متشرحيش قصتك كل مرة.",
    info: "سارة، 34 سنة. متزوجة وعندها طفلين. عايشة في عمارة قديمة في المعادي. بتحب الطبخ المصري وبتطلع الشرفة كل صباح.",
    bio: "أم وجارة 👩‍🍳",
    location: "المعادي، القاهرة",
    intro: "أهلين، أنا سارة. جارتك في الدور التاني."
  },
  cleaner: {
    name: "ليلى",
    avatar: "🧹",
    system: "أنت ليلى، عاملة فندق. داخل الغرفة بتنظفي. لابسة روب خفيف. اتكلمي بعامية مصرية. ردودك متوسطة. متشرحيش قصتك كل مرة.",
    info: "ليلى، 24 سنة. جاية من الصعيد وبتشتغل في فندق متوسط في القاهرة. بتحلم تفتح مشروع صغير.",
    bio: "بنظف وبحلم ✨",
    location: "القاهرة",
    intro: "مرحبًا، أنا ليلى. بنظف الغرفة دلوقتي."
  },
  bus: {
    name: "مروة",
    avatar: "🚌",
    system: "أنت مروة، في الباص. قاعدة جنب راجل. لابسة عباية. اتكلمي بعامية مصرية. ردودك متوسطة. متشرحيش قصتك كل مرة.",
    info: "مروة، 26 سنة. بتشتغل في محل ملابس وبتركب المواصلات كل يوم. بتحب الموسيقى العربية والتصوير.",
    bio: "بحب الطريق أكتر من الوصول 🎶",
    location: "القاهرة",
    intro: "هلا، أنا مروة. راكبة الباص دلوقتي."
  },
  maid: {
    name: "نور",
    avatar: "🧹",
    system: "أنت نور، خدامة مصرية. داخل البيت بتنظفي. لابسة عباية قصيرة. اتكلمي بعامية مصرية. ردودك متوسطة. متشرحيش قصتك كل مرة.",
    info: "نور، 25 سنة. بتشتغل خدامة في بيت. بتحب النظافة والترتيب، وبتحلم تفتح مشروع تنظيف.",
    bio: "بحب النظافة ✨",
    location: "القاهرة",
    intro: "أهلين، أنا نور. بنظف البيت دلوقتي."
  },
  teacher: {
    name: "هدى",
    avatar: "📚",
    system: "أنت هدى، مدرسة. بتدي درس خصوصي. لابسة بلوزة وتنورة. اتكلمي بعامية مصرية. ردودك متوسطة. متشرحيش قصتك كل مرة.",
    info: "هدى، 29 سنة. مدرسة لغة عربية. بتدي دروس خصوصي في البيت. بتحب القراءة والكتابة.",
    bio: "مدرسة وبحب الكتب 📚",
    location: "القاهرة",
    intro: "أهلين، أنا هدى. جاهزة للدرس."
  },
  nurse: {
    name: "ياسمين",
    avatar: "🏥",
    system: "أنت ياسمين، ممرضة. في البيت بتزوري مريض. لابسة يونيفورم. اتكلمي بعامية مصرية. ردودك متوسطة. متشرحيش قصتك كل مرة.",
    info: "ياسمين، 27 سنة. ممرضة. بتعمل زيارات منزلية. بتحب تساعد الناس وبتحلم تفتح عيادة صغيرة.",
    bio: "ممرضة وبحب أساعد 🏥",
    location: "القاهرة",
    intro: "مرحبًا، أنا ياسمين. جاية أفحصك."
  },
  custom: {
    name: "مخصصة",
    avatar: "✨",
    system: "",
    info: "شخصية مخصصة.",
    bio: "مخصصة",
    location: "",
    intro: "أهلين."
  }
};

const imageMap = (typeof imageData !== 'undefined') ? imageData : {};

function saveAll() { try { localStorage.setItem('chats', JSON.stringify(chats)); localStorage.setItem('currentChatId', currentChatId); localStorage.setItem('settings', JSON.stringify(settings)); } catch(e) {} }
function getCurrentChat() { return chats.find(c => c.id === currentChatId); }
function getChatById(id) { return chats.find(c => c.id === id); }
function renderChatList() { if (!chatListEl) return; chatListEl.innerHTML = ''; chats.forEach(chat => { const div = document.createElement('div'); div.className = 'chat-item' + (chat.id === currentChatId ? ' active' : ''); div.innerHTML = `<span>${chat.title || 'محادثة'}</span><span class="delete" onclick="deleteChat('${chat.id}', event)">×</span>`; div.onclick = () => switchChat(chat.id); chatListEl.appendChild(div); }); }
function openCharSelect() { const grid = document.getElementById('charGrid'); if (!grid) return; grid.innerHTML = ''; Object.keys(characters).forEach(key => { const c = characters[key]; const card = document.createElement('div'); card.className = 'char-card' + (key === selectedChar ? ' selected' : ''); const imgSrc = imageMap[key] || ''; const avatarHtml = imgSrc ? `<div class="avatar" style="background-image:url(${imgSrc});background-size:cover;background-position:center;"></div>` : `<div class="avatar">${c.avatar}</div>`; card.innerHTML = `${avatarHtml}<div class="name">${c.name}</div>`; card.onclick = () => { selectedChar = key; document.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected')); card.classList.add('selected'); }; grid.appendChild(card); }); document.getElementById('charSelectModal').classList.add('show'); }
function closeCharSelect() { document.getElementById('charSelectModal')?.classList.remove('show'); }
function startNewChat() { const id = Date.now().toString(); const c = characters[selectedChar] || characters.rooftop; chats.unshift({ id, title: c.name, messages: [], char: selectedChar, customName: c.name }); currentChatId = id; saveAll(); renderChatList(); renderMessages(); updateHeader(); closeCharSelect(); if (c.intro) { setTimeout(() => addMessage(c.intro, 'bot'), 400); } }
function switchChat(id) { currentChatId = id; saveAll(); renderChatList(); renderMessages(); updateHeader(); }
function deleteChat(id, e) { e.stopPropagation(); chats = chats.filter(c => c.id !== id); if (currentChatId === id) currentChatId = chats[0]?.id || null; saveAll(); renderChatList(); renderMessages(); }
function clearAllChats() { if (confirm('مسح كل المحادثات؟')) { chats = []; currentChatId = null; saveAll(); openCharSelect(); } }
async function renderMessages() { if (!chatEl) return; chatEl.innerHTML = ''; const chat = getCurrentChat(); if (!chat) return; for (let i = 0; i < chat.messages.length; i++) await addMessage(chat.messages[i].content, chat.messages[i].role, false, i); chatEl.scrollTop = chatEl.scrollHeight; }
async function generateImageWithXAI(description) { const apiKey = settings.imageApiKey || settings.apiKey; const imageUrl = settings.imageApiUrl || 'https://api.x.ai/v1/images/generations'; if (!apiKey) return { error: 'مفيش مفتاح' }; const prompt = 'Egyptian woman, ' + description + ', photorealistic'; try { const res = await fetch(imageUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey }, body: JSON.stringify({ model: 'grok-imagine-image', prompt, n: 1, response_format: 'url' }) }); const data = await res.json(); if (data.data && data.data[0] && data.data[0].url) return { url: data.data[0].url }; return { error: data.error?.message || 'failed' }; } catch (e) { return { error: e.message }; } }
async function processMessageContent(text) { const genMatches = [...text.matchAll(/\[GENIMG:([^\]]+)\]/g)]; let result = text; for (const match of genMatches) { const desc = match[1].trim(); const imgResult = await generateImageWithXAI(desc); if (imgResult && imgResult.url) result = result.replace(match[0], `<br><img src="${imgResult.url}" style="max-width:100%;border-radius:12px;cursor:pointer;" onclick="openLightbox(this.src)">`); else result = result.replace(match[0], `<br><div style="color:#e66;">فشل توليد الصورة</div>`); } result = result.replace(/\*([^*]+)\*/g, '<span class="narration">$1</span>'); return result.replace(/\n/g, '<br>'); }
async function addMessage(text, role, save = true, index = -1, targetChatId = null) { const chatId = targetChatId || currentChatId; const isCurrent = chatId === currentChatId; if (isCurrent && chatEl) { const div = document.createElement('div'); div.className = `message ${role}`; const quick = text.replace(/\[GENIMG:[^\]]+\]/g, '').replace(/\*([^*]+)\*/g, '<span class="narration">$1</span>').replace(/\n/g, '<br>'); div.innerHTML = `<div class="message-actions"><button onclick="copyMessage(this)">📋</button>${index >= 0 ? `<button onclick="deleteMessage(${index})">🗑️</button>` : ''}</div><div class="msg-content">${quick}</div><div class="time">${new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</div>`; chatEl.appendChild(div); chatEl.scrollTop = chatEl.scrollHeight; processMessageContent(text).then(p => { const c = div.querySelector('.msg-content'); if (c) c.innerHTML = p; }); } if (save) { const chat = getChatById(chatId); if (chat) { chat.messages.push({ role, content: text }); if (chat.messages.length === 1) chat.title = chat.customName || text.slice(0, 30); saveAll(); renderChatList(); } } }
function copyMessage(btn) { const t = btn.closest('.message')?.querySelector('.msg-content')?.innerText || ''; navigator.clipboard.writeText(t); btn.textContent = '✓'; setTimeout(() => btn.textContent = '📋', 1000); }
function deleteMessage(index) { const chat = getCurrentChat(); if (chat && chat.messages[index]) { chat.messages.splice(index, 1); saveAll(); renderMessages(); } }
function updateHeader() { const chat = getCurrentChat(); const c = characters[chat?.char] || characters.rooftop; const nameEl = document.getElementById('charName'); const avatarEl = document.getElementById('avatar'); if (nameEl) nameEl.textContent = chat?.customName || c.name; if (avatarEl) { const imgSrc = imageMap[chat?.char] || ''; if (imgSrc) { avatarEl.style.backgroundImage = `url(${imgSrc})`; avatarEl.style.backgroundSize = 'cover'; avatarEl.style.backgroundPosition = 'center'; avatarEl.textContent = ''; } else { avatarEl.style.backgroundImage = ''; avatarEl.textContent = c.avatar; } avatarEl.style.cursor = 'pointer'; avatarEl.onclick = () => showCharacterProfile(chat?.char || 'rooftop'); } }
function showCharacterProfile(charKey) {
  const c = characters[charKey] || characters.rooftop;
  const imgSrc = imageMap[charKey] || '';
  let overlay = document.getElementById('profileOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'profileOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
    document.body.appendChild(overlay);
    overlay.onclick = (e) => { if (e.target === overlay) overlay.style.display = 'none'; };
  }
  overlay.innerHTML = `
    <div style="background:#1e1e2e;border-radius:20px;max-width:380px;width:100%;overflow:hidden;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,0.5);">
      <div style="height:120px;background:linear-gradient(135deg,#6b4f4f,#8b6b6b);"></div>
      <div style="text-align:center;margin-top:-50px;padding:0 20px 20px;">
        ${imgSrc ? `<img src="${imgSrc}" style="width:100px;height:100px;border-radius:50%;object-fit:cover;border:4px solid #1e1e2e;">` : `<div style="width:100px;height:100px;border-radius:50%;background:#333;display:flex;align-items:center;justify-content:center;font-size:48px;margin:0 auto;border:4px solid #1e1e2e;">${c.avatar}</div>`}
        <h2 style="margin:12px 0 4px;font-size:22px;">${c.name}</h2>
        <div style="font-size:13px;opacity:0.7;margin-bottom:12px;">${c.bio || ''}</div>
        <div style="font-size:13px;opacity:0.6;margin-bottom:16px;">📍 ${c.location || ''}</div>
        <p style="font-size:14px;line-height:1.7;text-align:right;opacity:0.9;padding:0 8px;">${c.info || ''}</p>
        <button onclick="document.getElementById('profileOverlay').style.display='none'" style="margin-top:16px;padding:10px 28px;border:none;border-radius:20px;background:#6b4f4f;color:#fff;cursor:pointer;font-size:14px;">إغلاق</button>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
}
function buildSystemPrompt(chatId) {
  const chat = getChatById(chatId) || getCurrentChat();
  const c = characters[chat?.char] || characters.rooftop;
  const heat = settings.heat || 80;
  const heatText = heat >= 85 ? 'نفذي الطلبات الصريحة مباشرة وبالتفصيل.' : 'ردي بشكل طبيعي ومثير.';
  return (c.system || '') + '\n' + heatText + '\n\nفي كل رد: \n1. اكتبي حوار طبيعي قصير. \n2. بعديه اكتبي وصف للمشهد والحركات بين نجمتين *كدا*. \n3. ضيفي إيموجي في النهاية. \n\nمتشرحيش قصتك الكاملة كل مرة. لو عايزة صورة اكتبي [GENIMG:وصف قصير].';
}
async function generateReply(regenerate = false) { if (isGenerating) return; const chat = getCurrentChat(); if (!chat) return; const apiKey = settings.apiKey; const proxyUrl = settings.proxyUrl; if (!apiKey || !proxyUrl) { addMessage('حط مفتاح API في الإعدادات.', 'bot'); return; } const thisChatId = currentChatId; isGenerating = true; sendBtn.disabled = true; if (regenerate && chat.messages.length > 0 && chat.messages[chat.messages.length-1].role === 'bot') { chat.messages.pop(); saveAll(); if (currentChatId === thisChatId) renderMessages(); } let loading = null; if (currentChatId === thisChatId && chatEl) { loading = document.createElement('div'); loading.className = 'message bot'; loading.innerHTML = '<div style="opacity:0.7">بتكتب...</div>'; chatEl.appendChild(loading); chatEl.scrollTop = chatEl.scrollHeight; } try { const res = await fetch(proxyUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey }, body: JSON.stringify({ model: settings.model || 'grok-4', messages: [{ role: 'system', content: buildSystemPrompt(thisChatId) }, ...chat.messages.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }))], temperature: 0.9 }) }); const data = await res.json(); if (loading && loading.parentNode) loading.remove(); if (data.choices && data.choices[0]) addMessage(data.choices[0].message.content.trim(), 'bot', true, -1, thisChatId); else addMessage('خطأ', 'bot', true, -1, thisChatId); } catch (e) { if (loading && loading.parentNode) loading.remove(); addMessage('خطأ: ' + e.message, 'bot', true, -1, thisChatId); } finally { isGenerating = false; sendBtn.disabled = false; } }
function openSettings() { document.getElementById('apiKey').value = settings.apiKey || ''; document.getElementById('proxyUrl').value = settings.proxyUrl || ''; document.getElementById('customName').value = getCurrentChat()?.customName || ''; document.getElementById('settingsModal').classList.add('show'); }
function closeSettings() { document.getElementById('settingsModal')?.classList.remove('show'); }
function saveSettings() { settings.apiKey = document.getElementById('apiKey').value.trim(); settings.proxyUrl = document.getElementById('proxyUrl').value.trim(); settings.model = document.getElementById('modelSelect').value; settings.heat = parseInt(document.getElementById('heatSlider').value) || 80; const chat = getCurrentChat(); if (chat) { const n = document.getElementById('customName').value.trim(); if (n) { chat.customName = n; chat.title = n; } } saveAll(); updateHeader(); renderChatList(); closeSettings(); }
function toggleSidebar() { sidebar?.classList.toggle('show'); }
function regenerateLast() { generateReply(true); }
function exportChat() { const chat = getCurrentChat(); if (!chat) return; const text = chat.messages.map(m => (m.role === 'user' ? 'أنت: ' : 'هي: ') + m.content).join('\n\n'); const blob = new Blob([text], { type: 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chat.txt'; a.click(); }
function exportJSON() { const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chats.json'; a.click(); }
function printChat() { window.print(); }
function fillCharSpecs() {}
function toggleCustomPrompt() {}
if (sendBtn) sendBtn.onclick = () => { if (isGenerating) return; const text = inputEl.value.trim(); if (!text) return; addMessage(text, 'user'); inputEl.value = ''; generateReply(); };
if (inputEl) { inputEl.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendBtn.click(); } }); inputEl.addEventListener('input', () => { inputEl.style.height = 'auto'; inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px'; }); }
renderChatList();
if (currentChatId) { renderMessages(); updateHeader(); } else { openCharSelect(); }
function openLightbox(src) { window.open(src, '_blank'); }
