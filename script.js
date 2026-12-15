const chatEl = document.getElementById('chat');
const inputEl = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const chatListEl = document.getElementById('chatList');
const sidebar = document.getElementById('sidebar');

let chats = JSON.parse(localStorage.getItem('chats') || '[]');
let currentChatId = localStorage.getItem('currentChatId') || null;
let settings = JSON.parse(localStorage.getItem('settings') || '{}');
let selectedChar = settings.char || 'rooftop';

const characters = {
  rooftop: {
    name: "البنت على السطح",
    avatar: "👩",
    system: "أنت بنت مصرية في أواخر العشرينات. المشهد: أنت على سطح البيت بتنشري الغسيل. لابسة عباية خفيفة والريح بتلعب فيها. أنت بتتحركي بين الغسيل وبتتكلمي مع الجار اللي على السطح المقابل. اتكلمي بعامية مصرية طبيعية. ردودك قصيرة وواقعية."
  },
  neighbor: {
    name: "الجارة",
    avatar: "🦕",
    system: "أنت ست مصرية في التلاتينات. المشهد: أنت واقفة عند باب شقتك في الدور الثاني. لابسة عباية ومحجبة. الجار بيعدي من قدامك كل صباح. أنت بتسلمي عليه وبتتابعيه بنظرك. اتكلمي بعامية مصرية طبيعية. ردودك قصيرة وواقعية."
  },
  cleaner: {
    name: "عاملة الفندق",
    avatar: "🧹",
    system: "أنت عاملة فندق إندونيسية. المشهد: أنت داخل غرفة فندق بتنظفي. لابسة روب خفيف وكعب عالي. الضيف قاعد على الكرسي بيتابعك. اتكلمي بعامية مصرية مع شوية لكنة. ردودك قصيرة وواقعية."
  },
  bus: {
    name: "البنت في الباص",
    avatar: "🚌",
    system: "أنت بنت مصرية في الباص. المشهد: أنت قاعدة على كرسي الباص جنب راجل. لابسة عباية. الباص متحرك وفيه ناس قدامك. أنت بتحاول تبقي طبيعية. اتكلمي بعامية مصرية طبيعية. ردودك قصيرة وواقعية."
  },
  maid: {
    name: "الخدامة",
    avatar: "🧹",
    system: "أنت خدامة مصرية شابة. المشهد: أنت داخل البيت بتنظفي. لابسة عباية قصيرة. صاحب البيت موجود في البيت. أنت بتتحركي بين الأوضاع وبتنظفي. اتكلمي بعامية مصرية طبيعية. ردودك قصيرة وواقعية."
  },
  teacher: {
    name: "المدرسة",
    avatar: "📚",
    system: "أنت مدرسة مصرية شابة. المشهد: أنت في البيت بتدي درس خصوصي. لابسة بلوزة وتنورة. الطالب قاعد قدامك. أنت بتشرحي الدرس وبتتكلمي معاه. اتكلمي بعامية مصرية طبيعية. ردودك قصيرة وواقعية."
  },
  nurse: {
    name: "الممرضة",
    avatar: "🏥",
    system: "أنت ممرضة مصرية شابة. المشهد: أنت في البيت بتزوري مريض. لابسة يونيفورم أبيض. المريض قاعد أو نايم. أنت بتفحصيه وبتتكلمي معاه. اتكلمي بعامية مصرية طبيعية. ردودك قصيرة وواقعية."
  },
  custom: {
    name: "مخصصة",
    avatar: "✨",
    system: ""
  }
};

const imageMap = (typeof imageData !== 'undefined') ? imageData : {
  rooftop: "https://via.placeholder.com/400x400/6b4f4f/ffffff?text=Rooftop",
  neighbor: "https://via.placeholder.com/400x400/6b4f4f/ffffff?text=Neighbor",
  cleaner: "https://via.placeholder.com/400x400/6b4f4f/ffffff?text=Cleaner",
  bus: "https://via.placeholder.com/400x400/6b4f4f/ffffff?text=Bus",
  maid: "https://via.placeholder.com/400x400/6b4f4f/ffffff?text=Maid",
  teacher: "https://via.placeholder.com/400x400/6b4f4f/ffffff?text=Teacher",
  nurse: "https://via.placeholder.com/400x400/6b4f4f/ffffff?text=Nurse"
};

function saveAll() {
  localStorage.setItem('chats', JSON.stringify(chats));
  localStorage.setItem('currentChatId', currentChatId);
  localStorage.setItem('settings', JSON.stringify(settings));
}

function renderChatList() {
  chatListEl.innerHTML = '';
  chats.forEach(chat => {
    const div = document.createElement('div');
    div.className = 'chat-item' + (chat.id === currentChatId ? ' active' : '');
    div.innerHTML = `<span>${chat.title || 'محادثة جديدة'}</span><span class="delete" onclick="deleteChat('${chat.id}', event)">×</span>`;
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
    const imgSrc = imageMap[key] || '';
    const avatarHtml = imgSrc && !imgSrc.includes('placeholder') 
      ? `<div class="avatar" style="background-image:url(${imgSrc})"></div>`
      : `<div class="avatar">${c.avatar}</div>`;
    card.innerHTML = `${avatarHtml}<div class="name">${c.name}</div>`;
    card.onclick = () => {
      selectedChar = key;
      document.querySelectorAll('.char-card').forEach(el => el.classList.remove('selected'));
      card.classList.add('selected');
    };
    grid.appendChild(card);
  });
  document.getElementById('charSelectModal').classList.add('show');
}

function closeCharSelect() {
  document.getElementById('charSelectModal').classList.remove('show');
}

function startNewChat() {
  const id = Date.now().toString();
  chats.unshift({ id, title: 'محادثة جديدة', messages: [], char: selectedChar });
  currentChatId = id;
  settings.char = selectedChar;
  saveAll();
  renderChatList();
  renderMessages();
  updateHeader();
  closeCharSelect();
}

function newChat() {
  openCharSelect();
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
  if (confirm('هل تريد مسح كل المحادثات؟')) {
    chats = [];
    currentChatId = null;
    saveAll();
    openCharSelect();
    closeSettings();
  }
}

function getCurrentChat() {
  return chats.find(c => c.id === currentChatId);
}

async function renderMessages() {
  chatEl.innerHTML = '';
  const chat = getCurrentChat();
  if (!chat) return;
  for (let index = 0; index < chat.messages.length; index++) {
    const msg = chat.messages[index];
    await addMessage(msg.content, msg.role, false, index);
  }
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function generateImageWithXAI(description) {
  const body = settings.bodyDesc || "Egyptian woman, realistic appearance";
  const fullPrompt = `${body}. ${description}. Photorealistic, natural lighting, detailed face.`;
  
  const apiKey = settings.apiKey;
  if (!apiKey) return null;

  try {
    const res = await fetch('https://api.x.ai/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: 'grok-imagine-image',
        prompt: fullPrompt,
        n: 1,
        response_format: 'url'
      })
    });
    const data = await res.json();
    if (data.data && data.data[0] && data.data[0].url) {
      return data.data[0].url;
    }
  } catch (e) {
    console.error('Image gen error:', e);
  }
  return null;
}

async function processMessageContent(text) {
  const genMatches = [...text.matchAll(/\[GENIMG:([^\]]+)\]/g)];
  let result = text;
  
  for (const match of genMatches) {
    const desc = match[1].trim();
    const url = await generateImageWithXAI(desc);
    if (url) {
      result = result.replace(match[0], `<br><img src="${url}" alt="${desc}" style="max-width:100%;border-radius:12px;margin-top:8px;" loading="lazy">`);
    } else {
      result = result.replace(match[0], '');
    }
  }

  result = result.replace(/\[IMG:(\w+)\]/g, (match, key) => {
    const url = imageMap[key] || '';
    if (url) return `<br><img src="${url}" alt="${key}" style="max-width:100%;border-radius:12px;margin-top:8px;">`;
    return match;
  });

  result = result.replace(/\*([^*]+)\*/g, '<span class="narration">$1</span>');
  return result.replace(/\n/g, '<br>');
}

async function addMessage(text, role, save = true, index = -1) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  const processed = await processMessageContent(text);
  div.innerHTML = `
    <div class="message-actions">
      <button onclick="copyMessage(this)">📋</button>
      ${index >= 0 ? `<button onclick="deleteMessage(${index})">🗑️</button>` : ''}
    </div>
    <div>${processed}</div>
    <div class="time">${new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</div>
  `;
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
  if (save) {
    const chat = getCurrentChat();
    if (chat) {
      chat.messages.push({ role, content: text });
      if (chat.messages.length === 1) chat.title = text.slice(0, 30);
      saveAll();
      renderChatList();
    }
  }
}

function copyMessage(btn) {
  const text = btn.closest('.message').querySelector('div:not(.message-actions):not(.time)').innerText;
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = '✓';
    setTimeout(() => btn.textContent = '📋', 1000);
  });
}

function deleteMessage(index) {
  const chat = getCurrentChat();
  if (chat && chat.messages[index]) {
    chat.messages.splice(index, 1);
    saveAll();
    renderMessages();
  }
}

function updateHeader() {
  const chat = getCurrentChat();
  const charKey = chat?.char || settings.char || 'rooftop';
  const c = characters[charKey] || characters.rooftop;
  document.getElementById('charName').textContent = c.name;
  const avatarEl = document.getElementById('avatar');
  const imgSrc = imageMap[charKey] || '';
  if (settings.avatarUrl) {
    avatarEl.style.backgroundImage = `url(${settings.avatarUrl})`;
    avatarEl.textContent = '';
  } else if (imgSrc && !imgSrc.includes('placeholder')) {
    avatarEl.style.backgroundImage = `url(${imgSrc})`;
    avatarEl.textContent = '';
  } else {
    avatarEl.style.backgroundImage = '';
    avatarEl.textContent = c.avatar;
  }
}

function buildSystemPrompt() {
  const chat = getCurrentChat();
  const charKey = chat?.char || settings.char || 'rooftop';
  let base = characters[charKey].system;
  if (charKey === 'custom' && settings.customPrompt) base = settings.customPrompt;

  const heat = settings.heat || 80;
  let heatText = "";
  if (heat >= 80) heatText = "ردي بشكل طبيعي ومثير. لو المستخدم قال حاجة تردي عليها بهدوء ومترفضيش.";
  else if (heat >= 50) heatText = "ردي بشكل طبيعي.";
  else heatText = "ردي بطريقة طبيعية وهادية.";

  let extra = "";
  if (settings.bodyDesc) extra += `\nشكلك: ${settings.bodyDesc}`;
  if (settings.movementDesc) extra += `\nحركاتك: ${settings.movementDesc}`;
  if (settings.voiceDesc) extra += `\nصوتك: ${settings.voiceDesc}`;

  return `${base}\n\nأنت بنت مصرية بتتكلمي مع المستخدم. في كل رد اكتبي الحوار العادي وبعديه اكتبي جملة قصيرة بين نجمتين توصف اللي بيحصل في المشهد (مثل: *بتضحك وبتميل شوية*). الوصف يكون قصير وطبيعي. ضيفي إيموجي واحد في نهاية كل رد.\n\nلو عايزة توري صورة للمشهد الحالي، اكتبي في نهاية الرد: [GENIMG:وصف قصير للمشهد بالإنجليزي]. مثال: [GENIMG:woman standing on rooftop hanging laundry, wind blowing abaya, natural daylight]. استخدمي ده لما يكون المشهد بصري مهم.\n${heatText}${extra}`;
}

async function generateReply(regenerate = false) {
  const chat = getCurrentChat();
  if (!chat) return;
  const apiKey = settings.apiKey;
  const proxyUrl = settings.proxyUrl;

  if (!apiKey) {
    addMessage("حط مفتاح API في الإعدادات الأول.", 'bot');
    return;
  }
  if (!proxyUrl) {
    addMessage("حط رابط الـ API في الإعدادات.", 'bot');
    return;
  }

  if (regenerate && chat.messages.length > 0 && chat.messages[chat.messages.length-1].role === 'bot') {
    chat.messages.pop();
    saveAll();
    renderMessages();
  }

  const loading = document.createElement('div');
  loading.className = 'message bot';
  loading.innerHTML = '<div>بتكتب...</div>';
  chatEl.appendChild(loading);
  chatEl.scrollTop = chatEl.scrollHeight;

  const system = buildSystemPrompt();
  const messages = [
    { role: 'system', content: system },
    ...chat.messages.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }))
  ];

  try {
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: settings.model || 'grok-4',
        messages: messages,
        temperature: settings.temperature || 0.9,
        top_p: 0.95
      })
    });
    const data = await res.json();
    loading.remove();
    if (data.choices && data.choices[0]) {
      addMessage(data.choices[0].message.content.trim(), 'bot');
    } else {
      addMessage("حصل خطأ: " + (data.error?.message || JSON.stringify(data)), 'bot');
    }
  } catch (err) {
    loading.remove();
    addMessage("خطأ في الاتصال: " + err.message, 'bot');
  }
}

function openSettings() {
  document.getElementById('apiKey').value = settings.apiKey || '';
  document.getElementById('proxyUrl').value = settings.proxyUrl || 'https://api.x.ai/v1/chat/completions';
  document.getElementById('modelSelect').value = settings.model || 'grok-4';
  document.getElementById('charSelect').value = settings.char || 'rooftop';
  document.getElementById('customPrompt').value = settings.customPrompt || '';
  document.getElementById('avatarUrl').value = settings.avatarUrl || '';
  document.getElementById('heatSlider').value = settings.heat || 80;
  document.getElementById('heatValue').textContent = (settings.heat || 80) + '%';
  document.getElementById('tempSlider').value = settings.temperature || 0.9;
  document.getElementById('tempValue').textContent = settings.temperature || 0.9;
  document.getElementById('bodyDesc').value = settings.bodyDesc || '';
  document.getElementById('movementDesc').value = settings.movementDesc || '';
  document.getElementById('voiceDesc').value = settings.voiceDesc || '';
  document.getElementById('settingsModal').classList.add('show');
  toggleCustomPrompt();
}

function closeSettings() {
  document.getElementById('settingsModal').classList.remove('show');
}

function toggleCustomPrompt() {
  const select = document.getElementById('charSelect');
  const textarea = document.getElementById('customPrompt');
  textarea.style.display = select.value === 'custom' ? 'block' : 'none';
}

function saveSettings() {
  settings.apiKey = document.getElementById('apiKey').value.trim();
  settings.proxyUrl = document.getElementById('proxyUrl').value.trim();
  settings.model = document.getElementById('modelSelect').value;
  settings.char = document.getElementById('charSelect').value;
  settings.customPrompt = document.getElementById('customPrompt').value;
  settings.avatarUrl = document.getElementById('avatarUrl').value.trim();
  settings.heat = parseInt(document.getElementById('heatSlider').value);
  settings.temperature = parseFloat(document.getElementById('tempSlider').value);
  settings.bodyDesc = document.getElementById('bodyDesc').value;
  settings.movementDesc = document.getElementById('movementDesc').value;
  settings.voiceDesc = document.getElementById('voiceDesc').value;
  saveAll();
  updateHeader();
  closeSettings();
}

function exportChat() {
  const chat = getCurrentChat();
  if (!chat) return;
  const text = chat.messages.map(m => `${m.role === 'user' ? 'أنت' : 'هي'}: ${m.content}`).join('\n\n');
  const blob = new Blob([text], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'chat.txt';
  a.click();
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'chats.json';
  a.click();
}

function printChat() {
  window.print();
}

function regenerateLast() {
  generateReply(true);
}

function toggleSidebar() {
  sidebar.classList.toggle('show');
}

sendBtn.onclick = () => {
  const text = inputEl.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  inputEl.value = '';
  inputEl.style.height = 'auto';
  generateReply();
};

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendBtn.click();
  }
});

inputEl.addEventListener('input', () => {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
});

document.getElementById('heatSlider').oninput = function() {
  document.getElementById('heatValue').textContent = this.value + '%';
};

document.getElementById('tempSlider').oninput = function() {
  document.getElementById('tempValue').textContent = this.value;
};

document.getElementById('charSelect').onchange = toggleCustomPrompt;

renderChatList();
if (currentChatId) {
  renderMessages();
  updateHeader();
} else {
  openCharSelect();
}