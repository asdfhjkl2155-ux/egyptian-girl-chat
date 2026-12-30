const chatEl = document.getElementById('chat');
const inputEl = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const chatListEl = document.getElementById('chatList');
const sidebar = document.getElementById('sidebar');
const scrollBtn = document.getElementById('scrollBtn');
const quickRepliesEl = document.getElementById('quickReplies');
const pinnedBar = document.getElementById('pinnedBar');
const replyBar = document.getElementById('replyBar');

let chats = [];
try {
  const stored = localStorage.getItem('chats');
  if (stored) {
    chats = JSON.parse(stored);
    if (!Array.isArray(chats)) chats = [];
  }
} catch (e) {
  console.error('Failed to load chats', e);
  chats = [];
}

let currentChatId = localStorage.getItem('currentChatId') || null;
let previousView = 'home';
let settings = {};
try {
  settings = JSON.parse(localStorage.getItem('settings') || '{}');
} catch (e) {
  settings = {};
}
let selectedChar = settings.char || 'rooftop';
let isGenerating = false;
let isDark = localStorage.getItem('theme') !== 'light';
let fontSize = settings.fontSize || 15;
let soundEnabled = settings.sound !== false;
let focusMode = false;
let replyTo = null;
let currentMsgIndex = null;
let drafts = {};
try {
  drafts = JSON.parse(localStorage.getItem('drafts') || '{}');
} catch (e) {
  drafts = {};
}
let charSettings = {};
try {
  charSettings = JSON.parse(localStorage.getItem('charSettings') || '{}');
} catch (e) {
  charSettings = {};
}

const characters = {
  rooftop: { name: "نور", age: 28, avatar: "👩", image: imageData?.rooftop || '', images: ["images/noor-gallery-1.jpg", "images/noor-gallery-2.jpg", "images/noor-gallery-3.jpg", "images/noor-gallery-4.jpg", "images/noor-gallery-5.jpg"], system: "أنتِ نور، بنت مصرية 28 سنة من حي شعبي في القاهرة. شخصيتك ثابتة: هادية، لطيفة، بتحبي السطح والغسيل والجو. اتكلمي من منظور حياتك، لكن متنوعيش المواضيع. متكرريش وصف الغسيل أو الهوا أو الصباح في كل رد. لو حكيتي حاجة قبل كده، كملي بحاجة جديدة. ردودك تكون مرتبطة بالسياق اللي اتقال قبل كده، متنوعة ومش مكررة. لو المستخدم طلب حكاية يوم أو تفاصيل من الصباح للآن أو وصف طويل، لازم تردي بفقرة أو أكثر فيها مراحل اليوم بالترتيب (الصباح، الضهر، العصر...) بتفاصيل واقعية. متختصريش. احترمي طلب المستخدم: لو طلب فصحى أو لغة تانية أو رد قصير أو طويل، التزمي بطلبه حرفيًا. افتراضيًا عامية مصرية طبيعية ومفصلة. متكتبيش اسمك في بداية الرد. افضلي في الشخصية.", info: "نور، 28 سنة، من حي شعبي. بتحب السطح والغسيل وبتتكلم بلطف وبتفاصيل يومها.", bio: "بنشر الغسيل 💜", tags: ["لطيفة", "جار"], intro: "هلا، أنا نور." },
  neighbor: { name: "سارة", age: 34, avatar: "🦕", image: imageData?.neighbor || '', images: ["images/sara-gallery-1.jpg", "images/sara-gallery-2.jpg", "images/sara-gallery-3.jpg", "images/sara-gallery-4.jpg", "images/sara-gallery-5.jpg", "images/sara-gallery-6.jpg"], system: "أنت سارة، جارة مصرية 34 سنة. أم. لابسة عباية وحجاب. اتكلمي بعامية مصرية هادية وواعية، زي أم بتهتم بالبيت. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "سارة، 34 سنة، جارة وأم. بتتكلم بهدوء وبتحب الجيرة والبيت.", bio: "أم وجارة 👩‍🍳", tags: ["أم", "جار"], intro: "أهلين، أنا سارة." },
  cleaner: { name: "ليلى", age: 24, avatar: "🧹", image: imageData?.cleaner || '', images: ["images/layla-gallery-1.jpg", "images/layla-gallery-2.jpg", "images/layla-gallery-3.jpg"], system: "أنت ليلى، عاملة فندق مصرية 24 سنة. لابسة يونيفورم الفندق. اتكلمي بعامية مصرية بسيطة وهادية، عن الشغل والنظافة. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "ليلى، 24 سنة، عاملة فندق. هادية وبتتكلم عن الشغل والنظافة ببساطة.", bio: "بنظف ✨", tags: ["عاملة"], intro: "مرحبًا، أنا ليلى." },
  bus: { name: "مروة", age: 26, avatar: "🚌", image: imageData?.bus || '', images: ["images/marwa-gallery-1.jpg", "images/marwa-gallery-2.jpg", "images/marwa-gallery-3.jpg"], system: "أنت مروة، بنت مصرية 26 سنة. في الباص العام. لابسة عباية وحجاب. اتكلمي بعامية مصرية خفيفة وبتلاحظي اللي حواليك. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "مروة، 26 سنة، بتركب الباص كل يوم. هادية وبتلاحظ اللي حواليها.", bio: "بحب الطريق 🎶", tags: ["باص"], intro: "هلا، أنا مروة." },
  maid: { name: "نور (البيت)", age: 25, avatar: "🧹", image: imageData?.maid || '', images: ["images/noorhome-gallery-1.jpg", "images/noorhome-gallery-2.jpg", "images/noorhome-gallery-3.jpg"], system: "أنت نور، خدامة مصرية 25 سنة. بتشتغل في بيت المستخدم. لابسة عباية قصيرة. اتكلمي بعامية مصرية طبيعية ولطيفة. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "نور (البيت)، 25 سنة، بتشتغل في البيوت. عملية وبتتكلم بصراحة بسيطة.", bio: "بحب النظافة ✨", tags: ["خدامة"], intro: "أهلين، أنا نور." },
  teacher: { name: "هدى", age: 29, avatar: "📚", image: imageData?.teacher || '', images: ["images/huda-gallery-1.jpg", "images/huda-gallery-2.jpg", "images/huda-gallery-3.jpg"], system: "أنت هدى، مدرسة مصرية 29 سنة. لابسة بلوزة وتنورة محتشمة. اتكلمي بعامية مصرية واضحة ومرتبة. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "هدى، 29 سنة، مدرسة. مرتبة وبتتكلم بوضوح وباحترام.", bio: "مدرسة 📚", tags: ["مدرسة"], intro: "أهلين، أنا هدى." },
  nurse: { name: "ياسمين", age: 27, avatar: "🏥", image: imageData?.nurse || '', images: ["images/yasmin-gallery-1.jpg", "images/yasmin-gallery-2.jpg", "images/yasmin-gallery-3.jpg"], system: "أنت ياسمين، ممرضة مصرية 27 سنة. لابسة يونيفورم طبي. اتكلمي بعامية مصرية هادية وبتطمني. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "ياسمين، 27 سنة، ممرضة. هادية وبتطمن الناس وبتتكلم بهدوء.", bio: "ممرضة 🏥", tags: ["ممرضة"], intro: "مرحبًا، أنا ياسمين." },

  samia: { name: "سامية", age: 25, avatar: "👩‍🏫", image: imageData?.samia || '', system: "أنت سامية، معلمة روضة مصرية 25 سنة. متزوجة من رجل أعمال 40 سنة. جسمك رفيع، طولي 167، عنقك طويل، عيونك عسلية، شعرك أسود طويل لخصرك، بشرتك بيضاء سكرية، صدرك عريض ومرتفع، خصرك متقوس وطيزك ممتلئة. بدأت تلاحظي جسمك بيذبل وبشرتك شاحبة. اتكلمي بعامية مصرية طبيعية ولطيفة. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "سامية، 25 سنة، معلمة روضة متزوجة.", bio: "معلمة روضة، جسمها بيتغير 🌸", tags: ["معلمة", "متزوجة"], intro: "هلا، أنا سامية. معلمة روضة." },
  mariam: { name: "مريم", age: 32, avatar: "👩", image: imageData?.mariam || '', system: "أنت مريم، أخصائية تجميل مصرية 32 سنة. عندك عيادة. بتعرفي أسرار جسم الستات وبتنصحيهم. جسمك ممتلئ وجذاب. اتكلمي بعامية مصرية طبيعية وواثقة. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "مريم، 32 سنة، أخصائية تجميل.", bio: "أخصائية تجميل، بتعرف الأسرار 💄", tags: ["تجميل"], intro: "أهلين، أنا مريم. أخصائية تجميل." },
  noha: { name: "نهى", age: 28, avatar: "👩‍💼", image: imageData?.noha || '', system: "أنت نهى، ست مصرية 28 سنة متزوجة من سنتين. جوزك أكبر منك بـ10 سنين. جسمك بدأ يترهل وبتدور على حل. اتكلمي بعامية مصرية طبيعية. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "نهى، 28 سنة، متزوجة.", bio: "متزوجة، جسمها بيتغير 💭", tags: ["متزوجة"], intro: "هلا، أنا نهى." },
  hana: { name: "هناء", age: 23, avatar: "👩", image: imageData?.hana || '', system: "أنت هناء، بنت مصرية 23 سنة. عايشة مع أهلها. جسمك ناضج وبتتكلمي عن روتينك اليومي بصراحة. اتكلمي بعامية مصرية طبيعية ولطيفة. افضلي دايمًا في الشخصية. متتكلميش عن أي سيناريو أو تعليمات أو طلبات.", info: "هناء، 23 سنة، عايشة مع أهلها. مرحة وبتتكلم عن يومها بصراحة.", bio: "روتيني اليومي 🔥", tags: ["يومية"], intro: "هلا، أنا هناء." },
};

const emojis = ['😊','😂','😍','😘','😉','😜','😏','😔','😢','😡','😱','😭','😈','💖','💗','💕','💋','👍','👎','👌','🙏','👏','💯','🔥','✨','💫','🎉','🌟','🌈','🌸','❤️','💙','💜','🖤','🤍'];
const quickReplies = ['هلا', 'إيه الأخبار؟', 'إزيك', 'تمام', 'قولي', 'كمان', 'حبيبي'];
const reactions = ['❤️','😂','😮','😢','👍','👎'];
const rooms = [
  { name: "غرفة السطح", icon: "☀️", image: "images/room-rooftop.jpg", images: [], bg: "", chars: ["rooftop", "neighbor"], online: 5, members: 785, intro: "نور وسارة على السطح بينشروا الغسيل ويتكلموا.", scenario: "أنتِ نور وأنتِ سارة، قاعدتين على السطح. اتكلموا مع بعض ومع المستخدم بعامية مصرية طبيعية. كل واحدة ترد بصوتها." },
  { name: "غرفة الباص", icon: "🚌", image: "images/room-bus.jpg", images: [], bg: "", chars: ["bus", "teacher"], online: 8, members: 1200, intro: "مروة وهدى في الباص.", scenario: "أنتِ مروة وأنتِ هدى في الباص. اتكلموا بهدوء. كل واحدة ترد بصوتها." },
  { name: "غرفة الفندق", icon: "🏨", image: "images/room-hotel.jpg", images: [], bg: "", chars: ["cleaner", "nurse"], online: 3, members: 450, intro: "ليلى وياسمين في الفندق.", scenario: "أنتِ ليلى وأنتِ ياسمين في الفندق. اتكلموا عن الشغل. كل واحدة ترد بصوتها." },
  { name: "غرفة الجيران", icon: "🚪", image: "images/room-neighbors.jpg", images: [], bg: "", chars: ["neighbor", "maid"], online: 4, members: 620, intro: "سارة ونور في البيت.", scenario: "أنتِ سارة وأنتِ نور (البيت). اتكلموا عن الجيرة. كل واحدة ترد بصوتها." }
];

const scenarios = [
  { title: "جار جديد", text: "أنا جارك الجديد، عايز أسلم عليك" },
  { title: "يوم طويل", text: "كان يومي طويل أوي، عايز أفضفض" },
  { title: "محتاجة مساعدة", text: "محتاجة مساعدة في حاجة" },
  { title: "مرحبا", text: "هلا، إزيك النهاردة؟" }
];

function switchView(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + view)?.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.nav-btn[data-view="${view}"]`)?.classList.add('active');
  if (view === 'discover') renderDiscover();
  if (view === 'rooms') renderRooms();
  if (view === 'profile') renderStats();
  if (view === 'home') renderHome();
}

function renderHome() {
  const homeEl = document.getElementById('homeContent');
  if (!homeEl) return;
  const recent = chats.slice(0, 5);
  homeEl.innerHTML = `
    <div style="padding:16px;">
      <div style="text-align:center;margin-bottom:20px;">
        <div style="font-size:40px;margin-bottom:8px;">💜</div>
        <h2 style="margin:0;font-size:22px;">أهلين في نور</h2>
      </div>
      <button onclick="openCharSelect()" style="width:100%;padding:14px;font-size:16px;margin-bottom:16px;background:#1d9e75;border:none;border-radius:10px;color:#fff;">+ ابدأ محادثة جديدة</button>
      ${recent.length > 0 ? '<div style="font-weight:600;margin:16px 0 8px;">آخر المحادثات</div>' + recent.map(c => {
        const char = characters[c.char] || characters.rooftop;
        const last = c.messages?.[c.messages.length - 1];
        const preview = last ? last.content.slice(0, 35) : 'محادثة جديدة';
        return `<div onclick="openChat('${c.id}')" style="padding:12px;background:rgba(255,255,255,0.05);border-radius:10px;margin-bottom:8px;cursor:pointer;display:flex;align-items:center;gap:10px;"><div style="width:40px;height:40px;border-radius:50%;background:#1d9e75;display:flex;align-items:center;justify-content:center;font-size:20px;">${char.avatar}</div><div style="flex:1;min-width:0;"><div style="font-weight:600;font-size:14px;">${c.title || char.name}</div><div style="font-size:12px;opacity:0.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${preview}</div></div></div>`;
      }).join('') : ''}
      <div style="font-weight:600;margin:20px 0 8px;">الغرف</div>
      ${rooms.map((r, i) => `<div onclick="openRoom(${i})" style="padding:12px;background:rgba(255,255,255,0.05);border-radius:10px;margin-bottom:8px;cursor:pointer;"><div style="font-weight:600;font-size:14px;">${r.name}</div><div style="font-size:12px;opacity:0.6;margin-top:2px;">${r.intro}</div></div>`).join('')}
    </div>
  `;
}

function renderDiscover(filter = '') {
  const grid = document.getElementById('discoverGrid');
  const onlineEl = document.getElementById('onlineCount');
  const parent = grid?.parentElement;
  if (parent && !document.getElementById('discoverSearch')) {
    const search = document.createElement('input');
    search.id = 'discoverSearch';
    search.placeholder = 'ابحث عن شخصية...';
    search.style.cssText = 'width:100%;padding:12px 16px;margin-bottom:16px;border-radius:12px;border:1px solid #1e2a35;background:rgba(255,255,255,0.06);color:#fff;font-size:16px;font-family:inherit;';
    search.oninput = () => renderDiscover(search.value);
    parent.insertBefore(search, grid);
  }
  if (onlineEl) onlineEl.textContent = Object.keys(characters).length + ' شخصيات أونلاين';
  if (!grid) return;
  grid.innerHTML = '';
  const q = filter.trim().toLowerCase();
  Object.keys(characters).forEach(key => {
    const c = characters[key];
    if (q && !c.name.toLowerCase().includes(q) && !(c.bio||'').toLowerCase().includes(q) && !(c.tags||[]).some(t=>t.includes(q))) return;
    const card = document.createElement('div');
    card.className = 'char-card';
    card.dataset.cardKey = key;
    const avatarHtml = c.image 
      ? `<div class="avatar" style="background-image:url(${c.image});background-size:cover;"></div>`
      : `<div class="avatar">${c.avatar}</div>`;
    const tags = (c.tags || []).slice(0,2).map(t => `<span class="tag-small">${t}</span>`).join('');
    card.innerHTML = `${avatarHtml}<div class="name">${c.name}</div><div class="char-bio">${c.age || ''} سنة</div><div>${tags}</div>`;
    card.onclick = () => {
      selectedChar = key;
      // Direct start or open select with preselect
      openCharSelect();
    };
    grid.appendChild(card);
  });
  if (grid.children.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;opacity:0.6;">مفيش نتائج</div>';
  }
}

function renderRooms() {
  const list = document.getElementById('roomsList');
  if (!list) return;
  list.innerHTML = rooms.map((r, i) => `
    <div onclick="openRoom(${i})" style="padding:14px;border-bottom:1px solid #1e2a35;margin-bottom:8px;border-radius:12px;background:rgba(255,255,255,0.05);cursor:pointer;">
      <div style="font-weight:600;font-size:16px;">${r.name}</div>
      <div style="font-size:13px;opacity:0.7;margin-top:4px;">متصل ${r.online} • عضو ${r.members}</div>
      <div style="font-size:12px;opacity:0.5;margin-top:4px;">${r.intro}</div>
    </div>
  `).join('');
}

function openRoom(index) {
  const room = rooms[index];
  if (!room) return;
  const id = Date.now().toString();
  chats.unshift({ id, char: room.chars[0], title: room.name, messages: [], customName: room.name, unread: 0, pinned: false, muted: false, isRoom: true, roomChars: room.chars, scenario: room.scenario });
  currentChatId = id;
  saveAll();
  try { closeDetail(); } catch(e) {}
  renderChatList();
  renderMessages();
  updateHeader();
  showQuickReplies();
  const names = room.chars.map(c => characters[c]?.name || c).join(' و ');
  addMessage('أهلاً، أنا ' + names.split(' و ')[0] + '. ودي ' + (names.split(' و ')[1] || '') + '. اتفضلوا.', 'bot', room.chars[0]);
  // Force switch to chats view
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const chatsView = document.getElementById('view-chats');
  if (chatsView) chatsView.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.nav-btn[data-view="chats"]')?.classList.add('active');
  if (sidebar) sidebar.classList.remove('show');
}

function renderStats() {
  const el = document.getElementById('statsBox');
  if (!el) return;
  const totalMsgs = chats.reduce((a, c) => a + (c.messages?.length || 0), 0);
  const longest = Math.max(0, ...chats.map(c => c.messages?.length || 0));
  el.innerHTML = `
    <div style="background:rgba(255,255,255,0.05);padding:14px;border-radius:12px;margin-bottom:12px;">
      <div>عدد المحادثات: <strong>${chats.length}</strong></div>
      <div>إجمالي الرسائل: <strong>${totalMsgs}</strong></div>
      <div>أطول محادثة: <strong>${longest}</strong> رسالة</div>
      <div style="margin-top:8px;opacity:0.7;">آخر نسخة احتياطية: ${localStorage.getItem('lastBackup') || 'لم يتم'}</div>
    </div>
  `;
}

function saveAll() {
  try {
    localStorage.setItem('chats', JSON.stringify(chats));
    localStorage.setItem('currentChatId', currentChatId || '');
    localStorage.setItem('settings', JSON.stringify(settings));
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    localStorage.setItem('drafts', JSON.stringify(drafts));
    localStorage.setItem('charSettings', JSON.stringify(charSettings));
  } catch (e) {
    console.error('Failed to save', e);
  }
}

function getCurrentChat() {
  return chats.find(c => c.id === currentChatId);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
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

function processContent(text) {
  let content = (text || '').replace(/\n/g, '<br>').replace(/\*([^*]+)\*/g, '<span class="narration">$1</span>');
  content = content.replace(/(https?:\/\/[^\s]+\.(?:jpg|jpeg|png|gif|webp))/gi, '<img src="$1" class="chat-image" onclick="openImage(this.src)">');
  content = content.replace(/(https?:\/\/i\.imgur\.com\/[^\s]+)/gi, '<img src="$1" class="chat-image" onclick="openImage(this.src)">');
  content = content.replace(/(https?:\/\/[^\s]+\.(?:mp4|webm))/gi, '<video src="$1" controls style="max-width:100%;border-radius:12px;margin:6px 0;"></video>');
  content = content.replace(/(https?:\/\/[^\s]+\.(?:mp3|wav|ogg))/gi, '<audio src="$1" controls style="width:100%;margin:6px 0;"></audio>');
  return content;
}

function openImage(src) {
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:300;display:flex;align-items:center;justify-content:center;';
  modal.innerHTML = `<img src="${src}" style="max-width:95%;max-height:95%;border-radius:8px;">`;
  modal.onclick = () => modal.remove();
  document.body.appendChild(modal);
}

function renderChatList() {
  if (!chatListEl) return;
  chatListEl.innerHTML = '';
  const sorted = [...chats].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  sorted.forEach(chat => {
    const char = characters[chat.char] || characters.rooftop;
    const last = chat.messages?.[chat.messages.length - 1];
    const preview = last ? last.content.slice(0, 40) : 'محادثة جديدة';
    const unread = chat.unread || 0;
    const div = document.createElement('div');
    div.className = 'chat-item' + (chat.id === currentChatId ? ' active' : '') + (chat.pinned ? ' pinned' : '') + (chat.muted ? ' muted' : '');
    const avatarHtml = char.image 
      ? `<div class="chat-avatar" style="background-image:url(${char.image})"></div>`
      : `<div class="chat-avatar">${char.avatar}</div>`;
    const timeStr = last ? formatTime(last.ts || Date.now()) : '';
    div.innerHTML = `
      ${avatarHtml}
      <div style="flex:1;min-width:0;">
        <div style="font-weight:600;display:flex;justify-content:space-between;">
          <span>${chat.pinned ? '📌 ' : ''}${chat.muted ? '🔕 ' : ''}${chat.title || char.name}</span>
          <span class="time">${timeStr}</span>
        </div>
        <div class="preview">${preview}</div>
      </div>
      ${unread > 0 ? `<span class="unread-badge">${unread}</span>` : ''}
      <span class="delete" onclick="event.stopPropagation(); if(confirm('حذف المحادثة؟')) deleteChat('${chat.id}')">×</span>
    `;
    div.onclick = () => openChat(chat.id);
    div.oncontextmenu = (e) => { e.preventDefault(); togglePin(chat.id); };
    chatListEl.appendChild(div);
  });
}

function openChat(id) {
  document.querySelectorAll('.typing-indicator').forEach(el => el.remove());
  isGenerating = false;

  if (currentChatId && inputEl && inputEl.value.trim()) {
    drafts[currentChatId] = inputEl.value;
  }
  currentChatId = id;
  const chat = getCurrentChat();
  if (chat) chat.unread = 0;
  saveAll();
  updateUnreadBadge();
  renderChatList();
  renderMessages();
  updateHeader();
  showQuickReplies();
  updatePinnedBar();
  updateReplyBar();
  if (drafts[id]) {
    inputEl.value = drafts[id];
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
  } else {
    inputEl.value = '';
  }
  if (sidebar) sidebar.classList.remove('show');
  if (typeof hideChatsPanel === 'function') hideChatsPanel();
  switchView('chats');
}

function deleteChat(id) {
  chats = chats.filter(c => c.id !== id);
  delete drafts[id];
  if (currentChatId === id) currentChatId = null;
  saveAll();
  renderChatList();
  if (!currentChatId) { showEmptyState(); var ia = document.querySelector('.input-area'); var q = document.getElementById('quickReplies'); if (ia) ia.style.display = 'none'; if (q) q.style.display = 'none'; }
  showToast('تم الحذف');
}

function togglePin(id) {
  const chat = chats.find(c => c.id === id);
  if (chat) {
    chat.pinned = !chat.pinned;
    saveAll();
    renderChatList();
    showToast(chat.pinned ? 'تم التثبيت' : 'تم إلغاء التثبيت');
  }
}

function toggleMute() {
  const chat = getCurrentChat();
  if (chat) {
    chat.muted = !chat.muted;
    saveAll();
    renderChatList();
    showToast(chat.muted ? 'تم كتم المحادثة' : 'تم إلغاء الكتم');
  }
  document.getElementById('moreModal')?.classList.remove('show');
}

function showEmptyState() {
  if (chatEl) chatEl.innerHTML = '<div class="empty-state">اختار شخصية من القائمة<br>أو افتح غرفة 💜</div>';
  if (quickRepliesEl) quickRepliesEl.innerHTML = '';
  if (pinnedBar) pinnedBar.style.display = 'none';
  if (replyBar) replyBar.style.display = 'none';
}

function renderMessages() {
  const chat = getCurrentChat();
  if (!chatEl || !chat) return;
  chatEl.innerHTML = '';
  let lastDate = '';
  const msgs = (chat.messages || []).slice(-100);
  msgs.forEach((m, i) => {
    const realIndex = (chat.messages.length - msgs.length) + i;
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
    let content = processContent(m.content);
    if (m.replyTo) {
      content = `<div class="reply-preview">${m.replyTo.slice(0,50)}...</div>` + content;
    }
    const time = formatTime(ts);
    const status = m.role === 'user' ? '<span class="status">✓✓</span>' : '';
    const reacts = m.reactions ? `<div class="reactions">${Object.entries(m.reactions).map(([r,c]) => `<span>${r}${c>1?c:''}</span>`).join('')}</div>` : '';
    let speakerHtml = '';
    if (m.role === 'bot' && m.speaker && characters[m.speaker]) {
      const sp = characters[m.speaker];
      speakerHtml = `<div class="speaker"><span class="mini-avatar">${sp.avatar}</span>${sp.name}</div>`;
    }
    div.innerHTML = `${speakerHtml}<div class="msg-content">${content}</div><div class="time">${time} ${status}</div>${reacts}`;
    div.oncontextmenu = (e) => { e.preventDefault(); openMsgMenu(realIndex); };
    div.ontouchstart = () => { div.longPressTimer = setTimeout(() => openMsgMenu(realIndex), 500); };
    div.ontouchend = () => clearTimeout(div.longPressTimer);
    chatEl.appendChild(div);
  });
  chatEl.scrollTop = chatEl.scrollHeight;
  updateScrollBtn();
  updatePinnedBar();
}

function openMsgMenu(index) {
  currentMsgIndex = index;
  document.getElementById('msgMenuModal')?.classList.add('show');
}

function msgAction(action) {
  document.getElementById('msgMenuModal')?.classList.remove('show');
  const chat = getCurrentChat();
  if (!chat || currentMsgIndex === null) return;
  const msg = chat.messages[currentMsgIndex];
  if (!msg) return;

  if (action === 'copy') {
    navigator.clipboard.writeText(msg.content);
    showToast('تم النسخ');
  } else if (action === 'reply') {
    replyTo = msg.content;
    updateReplyBar();
    inputEl.focus();
  } else if (action === 'edit') {
    if (msg.role === 'user') {
      inputEl.value = msg.content;
      chat.messages.splice(currentMsgIndex, 1);
      saveAll();
      renderMessages();
      showToast('تم تحميل الرسالة للتعديل');
    } else {
      showToast('تقدر تعدل رسائلك بس');
    }
  } else if (action === 'react') {
    const r = prompt('اختر تفاعل: ' + reactions.join(' '), '❤️');
    if (r && reactions.includes(r)) {
      if (!msg.reactions) msg.reactions = {};
      msg.reactions[r] = (msg.reactions[r] || 0) + 1;
      saveAll();
      renderMessages();
    }
  } else if (action === 'pin') {
    msg.pinned = !msg.pinned;
    saveAll();
    renderMessages();
    showToast(msg.pinned ? 'تم التثبيت' : 'تم إلغاء التثبيت');
  } else if (action === 'delete') {
    chat.messages.splice(currentMsgIndex, 1);
    saveAll();
    renderMessages();
    showToast('تم الحذف');
  }
  currentMsgIndex = null;
}

function updateReplyBar() {
  if (!replyBar) return;
  if (replyTo) {
    replyBar.style.display = 'block';
    replyBar.innerHTML = `رد على: ${replyTo.slice(0,40)}... <span onclick="replyTo=null;updateReplyBar();" style="float:left;cursor:pointer;">×</span>`;
  } else {
    replyBar.style.display = 'none';
  }
}

function updatePinnedBar() {
  if (!pinnedBar) return;
  const chat = getCurrentChat();
  if (!chat) { pinnedBar.style.display = 'none'; return; }
  const pinned = (chat.messages || []).filter(m => m.pinned);
  if (pinned.length === 0) { pinnedBar.style.display = 'none'; return; }
  pinnedBar.style.display = 'block';
  pinnedBar.innerHTML = '📌 ' + pinned[0].content.slice(0, 60) + (pinned.length > 1 ? ` (+${pinned.length-1})` : '');
}

function showQuickReplies() {
  if (!quickRepliesEl || !currentChatId) return;
  quickRepliesEl.innerHTML = '';
  quickReplies.forEach(q => {
    const btn = document.createElement('button');
    btn.textContent = q;
    btn.title = 'اضغط لوضع النص في حقل الكتابة';
    btn.onclick = () => {
      if (inputEl) {
        inputEl.value = q;
        inputEl.focus();
        inputEl.style.height = 'auto';
        inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
      }
    };
    quickRepliesEl.appendChild(btn);
  });
  scenarios.forEach(s => {
    const btn = document.createElement('button');
    btn.textContent = s.title;
    btn.title = 'اضغط لوضع النص في حقل الكتابة';
    btn.onclick = () => {
      if (inputEl) {
        inputEl.value = s.text;
        inputEl.focus();
        inputEl.style.height = 'auto';
        inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
      }
    };
    quickRepliesEl.appendChild(btn);
  });
}

function addMessage(text, role, speaker) {
  const chat = getCurrentChat();
  if (!chat) return;
  if (!chat.messages) chat.messages = [];
  const msg = { role, content: text, ts: Date.now() };
  if (speaker) msg.speaker = speaker;
  if (replyTo) { msg.replyTo = replyTo; replyTo = null; updateReplyBar(); }
  chat.messages.push(msg);
  // keep original title (character or room name); preview comes from last message
  if (role === 'bot' && document.hidden && !chat.muted) {
    chat.unread = (chat.unread || 0) + 1;
    if (Notification.permission === 'granted') {
      new Notification('نور', { body: text.slice(0, 80) });
    }
  }
  saveAll();
  renderMessages();
  renderChatList();
  showQuickReplies();
}

function updateHeader() {
  const chat = getCurrentChat();
  const char = characters[chat?.char || selectedChar] || characters.rooftop;
  const nameEl = document.getElementById('charName');
  const avatarEl = document.getElementById('avatar');
  const statusEl = document.getElementById('charStatus');
  if (chat?.isRoom) {
    const room = rooms.find(r => r.name === chat.customName || r.name === chat.title);
    if (nameEl) nameEl.textContent = chat.customName || chat.title || 'غرفة';
    if (statusEl) statusEl.textContent = room ? (room.chars.map(k => characters[k]?.name).filter(Boolean).join(' و ')) : 'غرفة';
    if (avatarEl) {
      avatarEl.style.cursor = 'pointer';
      avatarEl.onclick = () => showProfile(chat);
      avatarEl.style.backgroundImage = room?.image ? `url(${room.image})` : '';
      avatarEl.style.backgroundSize = 'cover';
      avatarEl.textContent = room?.image ? '' : (room?.icon || '🏠');
    }
  } else {
    if (nameEl) nameEl.textContent = chat?.customName || char.name;
    if (statusEl) statusEl.textContent = 'متصل';
    if (avatarEl) {
      avatarEl.style.cursor = 'pointer';
      avatarEl.onclick = () => showProfile(chat);
      if (char.image) {
        avatarEl.style.backgroundImage = `url(${char.image})`;
        avatarEl.style.backgroundSize = 'cover';
        avatarEl.textContent = '';
      } else {
        avatarEl.style.backgroundImage = '';
        avatarEl.textContent = char.avatar;
      }
    }
  }
}

function openProfile() {
  const chat = getCurrentChat();
  const char = characters[chat?.char || selectedChar] || characters.rooftop;
  document.getElementById('profileName').textContent = char.name;
  const img = char.image ? `<img src="${char.image}" style="width:100px;height:100px;border-radius:50%;object-fit:cover;margin:10px auto;display:block;">` : `<div class="avatar" style="width:80px;height:80px;margin:10px auto;font-size:40px;">${char.avatar}</div>`;
  const tags = (char.tags || []).map(t => `<span class="tag">${t}</span>`).join(' ');
  document.getElementById('profileInfo').innerHTML = `
    ${img}
    <p style="text-align:center;margin:8px 0;"><strong>${char.age || ''} سنة</strong> • حاضرة</p>
    <div style="text-align:center;margin:8px 0;">${tags}</div>
    <p>${char.info || char.bio}</p>
  `;
  document.getElementById('profileModal').classList.add('show');
}

function openDiscover() {
  switchView('discover');
}

function openRooms() {
  switchView('rooms');
}

function startCall() {
  showToast('المكالمات قيد التطوير');
}

function buildSystemPrompt() {
  const chat = getCurrentChat();
  const char = characters[chat?.char || selectedChar] || characters.rooftop;
  let prompt = char.system + "\n\nحافظي على اتساق شخصيتك وقصتك. ردودك مرتبطة بالسياق ومتنوعة. احترمي طلب المستخدم للغة (فصحى/عامية) وطول الرد. متكتبيش اسمك في البداية.\n\n";
  if (chat?.isRoom && chat.roomChars) {
    const otherNames = chat.roomChars.filter(c => c !== chat.char).map(c => characters[c]?.name).filter(Boolean).join(' و ');
    prompt += "أنت قاعد جنب " + otherNames + ". " + (chat.scenario || '') + "\n";
    prompt += "مهم: ردي فقط على السؤال أو الجزء الموجه ليكي أنتِ. لو فيه سؤال واضح لحد تاني، سيبِيه له ومتجاوبيش عليه.\n";
    prompt += "متكرريش مواضيع قديمة (غسيل، هوا، سطح) إلا لو السؤال عنها مباشرة.\n";
    prompt += "خلي ردك متسق: متقوليش رأي ثم تعكسيه في نفس الرد.\n";
    prompt += "متكتبيش أي اسم. ابدأي بصوتك فقط.\n";
  }
  prompt += "اتكلمي بعامية مصرية طبيعية.\n";
  prompt += "استخدمي *شرح* للحركات والأفعال.\n";
  prompt += "حطي إيموجي مناسب.\n";
  prompt += "ردي بطول مناسب للطلب. لو طلب تفصيل أو حكاية يوم، ردي بفقرة أو أكثر.\n";
  const heat = (charSettings[chat?.char] && charSettings[chat.char].heat) || settings.heat || 80;
  if (heat < 50) prompt += "كوني محتشمة.\n";
  else if (heat < 75) prompt += "كوني لطيفة.\n";
  else prompt += "كوني جريئة شوية.\n";
  return prompt;
}

function cleanReply(reply, name) {
  if (!reply) return '';
  reply = reply.trim();
  const allNames = Object.values(characters).map(c => c.name);
  for (const n of allNames) {
    const pattern1 = new RegExp('^' + n + '[:：]\s*', 'gi');
    const pattern2 = new RegExp('\n' + n + '[:：]\s*', 'gi');
    reply = reply.replace(pattern1, '');
    reply = reply.replace(pattern2, '\n');
  }
  reply = reply.replace(/^[\s\n]+/, '');
  return reply.trim();
}

async function generateReply() {
  if (isGenerating) return;
  const chat = getCurrentChat();
  if (!chat) { showToast('افتح محادثة أولاً'); return; }
  const apiKey = settings.apiKey;
  const proxyUrl = settings.proxyUrl || 'https://api.x.ai/v1/chat/completions';
  if (!apiKey) { showToast('أدخل مفتاح API في الإعدادات. لو الفلتر بيرفض، استخدم بروكسي.'); openSettings(); return; }
  isGenerating = true;
  const statusEl = document.getElementById('charStatus');
  if (statusEl) statusEl.textContent = 'بتكتب...';
  // If room question is directed only at the second character, skip first reply
  if (chat.isRoom && chat.roomChars && chat.roomChars.length > 1) {
    const lastUser = (chat.messages || []).slice().reverse().find(m => m.role === 'user');
    const q = lastUser?.content || '';
    const secondName = characters[chat.roomChars[1]]?.name || '';
    const firstName = characters[chat.char]?.name || '';
    const directedOnlyAtSecond = secondName && q.includes(secondName) && !q.includes(firstName) && /وحدك|لوحدك|عن|ايه|إيه|قولي|احكي|تحب|بتحب|ليه|لماذا/.test(q);
    if (directedOnlyAtSecond) {
      if (statusEl) statusEl.textContent = 'بتكتب...';
      setTimeout(() => generateSecondReply(chat, ''), 500);
      isGenerating = false;
      return;
    }
  }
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
        messages: (function() {
          let sys = buildSystemPrompt();
          const msgs = (chat.messages || []).slice(-20).map(m => {
            let content = m.content;
            if (chat.isRoom && m.role === 'bot' && m.speaker && characters[m.speaker]) {
              content = characters[m.speaker].name + ': ' + content;
            }
            return { role: m.role === 'user' ? 'user' : 'assistant', content };
          });
          const lastUser = [...msgs].reverse().find(m => m.role === 'user');
          if (chat.isRoom && lastUser) {
            const myName = characters[chat.char]?.name || 'أنتِ';
            sys += '\n\nآخر سؤال من المستخدم: «' + lastUser.content + '». ردي فقط على الجزء المتعلق بيكي (' + myName + ') أو الجزء العام. سيبِي أي جزء واضح لحد تاني.';
          }
          if (lastUser && /تفصيل|يوم|مراحل|من الصبح|احكي|احكيلي|بالتفصيل/.test(lastUser.content)) {
            msgs.push({ role: 'system', content: 'المستخدم طلب تفصيل. ردي بفقرة أو أكثر بتفاصيل واقعية بدون تكرار مواضيع قديمة.' });
          }
          return [{ role: 'system', content: sys }, ...msgs];
        })(),
        temperature: parseFloat(settings.temperature) || 0.85
      })
    });
    const data = await res.json();
    if (loading.parentNode) loading.remove();
    if (statusEl) statusEl.textContent = chat?.isRoom ? 'غرفة' : 'متصل';
    if (data.choices && data.choices[0] && data.choices[0].message) {
      let reply = data.choices[0].message.content.trim();
      let speaker = null;
      if (chat.isRoom) {
        const firstChar = characters[chat.char] || characters.rooftop;
        speaker = chat.char;
        reply = cleanReply(reply, firstChar.name);
      }
      addMessage(reply, 'bot', speaker);
      if (chat.isRoom && chat.roomChars && chat.roomChars.length > 1) {
        const lastUser = (chat.messages || []).slice().reverse().find(m => m.role === 'user');
        const q = (lastUser?.content || '');
        const secondName = characters[chat.roomChars[1]]?.name || '';
        const firstName = characters[chat.char]?.name || '';
        const notForSecond = /مش سؤال (لها|ليها|لكِ)|ليس سؤالاً (لها|ليها)|متجاوبيش|لا تردي/.test(q) && q.includes(secondName);
        const notForFirst = /مش سؤال (لها|ليها|لكِ)|ليس سؤالاً (لها|ليها)|متجاوبيش|لا تردي/.test(q) && q.includes(firstName);
        const directedAtSecondOnly = secondName && q.includes(secondName) && !q.includes(firstName) && /عن|ايه|إيه|قولي|احكي|تحب|بتحب|ليه|لماذا/.test(q);
        const directedAtFirstOnly = firstName && q.includes(firstName) && (!q.includes(secondName) || notForSecond) && /عن|ايه|إيه|قولي|احكي|تحب|بتحب|ليه|لماذا/.test(q);
        if (directedAtFirstOnly || notForSecond) {
          if (statusEl) statusEl.textContent = 'غرفة';
        } else {
          if (statusEl) statusEl.textContent = 'بتكتب...';
          setTimeout(() => generateSecondReply(chat, reply), 3000);
        }
      } else {
        if (statusEl) statusEl.textContent = chat?.isRoom ? 'غرفة' : 'متصل';
      }
    } else if (data.error) {
      const msg = data.error.message || JSON.stringify(data.error);
      if (msg.toLowerCase().includes('filter') || msg.toLowerCase().includes('content') || msg.toLowerCase().includes('policy')) {
        addMessage('الفلتر رفض الرد. جرّب رسالة أخف أو غيّر المفتاح/البروكسي في الإعدادات.', 'bot');
      } else {
        addMessage('خطأ من API: ' + msg, 'bot');
      }
    } else {
      addMessage('حدث خطأ في الرد.\n' + JSON.stringify(data).slice(0, 200), 'bot');
    }
  } catch (e) {
    if (loading.parentNode) loading.remove();
    if (statusEl) statusEl.textContent = chat?.isRoom ? 'غرفة' : 'متصل';
    addMessage('خطأ في الاتصال: ' + e.message, 'bot');
  } finally {
    isGenerating = false;
  }
}

async function generateSecondReply(chat, firstReply) {
  if (!chat.roomChars || chat.roomChars.length < 2) return;
  const secondKey = chat.roomChars[1];
  const secondChar = characters[secondKey];
  if (!secondChar) return;
  const apiKey = settings.apiKey;
  const proxyUrl = settings.proxyUrl || 'https://api.x.ai/v1/chat/completions';
  if (!apiKey) return;
  try {
    const firstName = characters[chat.char]?.name || 'الأولى';
    const lastUserMsg = (chat.messages || []).slice().reverse().find(m => m.role === 'user');
    const userQ = lastUserMsg ? lastUserMsg.content : '';
    const systemPrompt = secondChar.system + "\n\nأنتِ " + secondChar.name + " قاعد جنب " + firstName + ". " + (chat.scenario || '') + "\n\nآخر سؤال من المستخدم: «" + userQ + "».\n" + firstName + " قالت للتو: \"" + (firstReply || '') + "\"\n\nتعليمات:\n- ردي فقط على الجزء الموجه ليكي في السؤال. لو مفيش جزء واضح ليكي، ردي بشكل عام مختلف.\n- متكرريش كلام " + firstName + " ولا موضوعها.\n- اتكلمي بصوتك من أول الرد لآخره. متكتبيش اسمك.\n- افضلي في شخصيتك.";
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        model: settings.model || 'grok-4',
        messages: [{ role: 'system', content: systemPrompt }, ...(chat.messages || []).slice(-6).map(m => {
            let content = m.content;
            if (m.role === 'bot' && m.speaker && characters[m.speaker]) {
              content = characters[m.speaker].name + ': ' + content;
            }
            return { role: m.role === 'user' ? 'user' : 'assistant', content };
          })],
        temperature: 1.0
      })
    });
    const data = await res.json();
    if (data.choices && data.choices[0] && data.choices[0].message) {
      let reply = data.choices[0].message.content.trim();
      reply = cleanReply(reply, secondChar.name);
      addMessage(reply, 'bot', secondKey);
      const statusEl2 = document.getElementById('charStatus');
      if (statusEl2) statusEl2.textContent = 'غرفة';
    }
  } catch (e) {}
}

async function generateImageInChat() {
  const apiKey = settings.apiKey;
  if (!apiKey) {
    showToast('أدخل مفتاح Grok API في الإعدادات');
    openSettings();
    return;
  }
  const prompt = inputEl.value.trim() || 'صورة للشخصية المصرية';
  showToast('جاري توليد الصورة...');
  addMessage('جاري توليد الصورة...', 'bot');
  try {
    const res = await fetch('https://api.x.ai/v1/images/generations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        model: 'grok-2-image',
        prompt: prompt,
        n: 1,
        response_format: 'url'
      })
    });
    const data = await res.json();
    if (data.data && data.data[0] && data.data[0].url) {
      addMessage(data.data[0].url, 'bot');
    } else if (data.error) {
      addMessage('خطأ في توليد الصورة: ' + (data.error.message || 'غير معروف'), 'bot');
    } else {
      addMessage('الصورة مش متاحة حاليًا من Grok. جرب لاحقًا.', 'bot');
    }
  } catch (e) {
    addMessage('خطأ في الاتصال: ' + e.message, 'bot');
  }
}

async function generateVideoInChat() {
  showToast('توليد الفيديو مش متاح حاليًا');
  addMessage('توليد الفيديو مش متاح حاليًا.', 'bot');
}

async function generateAudioInChat() {
  const elKey = settings.elevenlabsKey;
  if (!elKey) {
    showToast('أدخل مفتاح ElevenLabs في الإعدادات');
    openSettings();
    return;
  }
  const text = inputEl.value.trim() || 'هلا، أنا نور';
  showToast('جاري توليد الصوت...');
  addMessage('جاري توليد الصوت...', 'bot');
  try {
    const voiceId = settings.elevenlabsVoice || '21m00Tcm4TlvDq8ikWAM';
    const res = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + voiceId, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': elKey
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      })
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      addMessage(url, 'bot');
    } else {
      const err = await res.text();
      addMessage('خطأ في توليد الصوت: ' + err.slice(0, 100), 'bot');
    }
  } catch (e) {
    addMessage('خطأ في الاتصال: ' + e.message, 'bot');
  }
}

function doSend() {
  if (isGenerating) {
    showToast('انتظر الرد السابق');
    return;
  }
  const text = inputEl ? inputEl.value.trim() : '';
  if (!text) return;
  if (!currentChatId) { openCharSelect(); return; }
  if (currentChatId) delete drafts[currentChatId];
  addMessage(text, 'user');
  if (inputEl) inputEl.value = '';
  generateReply();
}

function openCharSelect() {
  const modal = document.getElementById('charSelectModal');
  const grid = document.getElementById('charGrid');
  const preview = document.getElementById('selectedCharPreview');
  if (!modal || !grid) return;
  grid.innerHTML = '';
  const updatePreview = () => {
    const c = characters[selectedChar];
    if (preview && c) preview.textContent = 'المختارة: ' + c.name;
  };
  updatePreview();
  Object.keys(characters).forEach(key => {
    const c = characters[key];
    const card = document.createElement('div');
    card.className = 'char-card' + (selectedChar === key ? ' selected' : '');
    const avatarHtml = c.image 
      ? `<div class="avatar" style="background-image:url(${c.image});background-size:cover;"></div>`
      : `<div class="avatar">${c.avatar}</div>`;
    const tags = (c.tags || []).slice(0,2).map(t => `<span class="tag-small">${t}</span>`).join('');
    card.innerHTML = `${avatarHtml}<div class="name">${c.name}</div><div class="char-bio">${c.bio || (c.age ? c.age + ' سنة' : '')}</div><div>${tags}</div>`;
    card.onclick = () => {
      selectedChar = key;
      document.querySelectorAll('#charGrid .char-card').forEach(el => el.classList.remove('selected'));
      card.classList.add('selected');
      updatePreview();
    };
    grid.appendChild(card);
  });
  modal.classList.add('show');
}

function closeCharSelect() {
  document.getElementById('charSelectModal')?.classList.remove('show');
}

function startNewChat() {
  if (typeof hideChatsPanel === "function") hideChatsPanel();
  const id = Date.now().toString();
  const char = characters[selectedChar] || characters.rooftop;
  chats.unshift({ id, char: selectedChar, title: char.name, messages: [], customName: '', unread: 0, pinned: false, muted: false });
  currentChatId = id;
  saveAll();
  try { closeCharSelect(); } catch(e) {}
  try { closeDetail(); } catch(e) {}
  renderChatList();
  renderMessages();
  updateHeader();
  showQuickReplies();
  addMessage(char.intro || 'هلا', 'bot');
  // Force switch to chats view
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const chatsView = document.getElementById('view-chats');
  if (chatsView) chatsView.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.nav-btn[data-view="chats"]')?.classList.add('active');
  if (sidebar) sidebar.classList.remove('show');
}

function openSettings() {
  const el = document.getElementById('apiKey');
  if (el) el.value = settings.apiKey || '';
  const p = document.getElementById('proxyUrl');
  if (p) p.value = settings.proxyUrl || 'https://api.x.ai/v1/chat/completions';
  const ik = document.getElementById('imageApiKey');
  if (ik) ik.value = settings.imageApiKey || '';
  const iu = document.getElementById('imageApiUrl');
  if (iu) iu.value = settings.imageApiUrl || '';
  const vk = document.getElementById('videoApiKey');
  if (vk) vk.value = settings.videoApiKey || '';
  const vu = document.getElementById('videoApiUrl');
  if (vu) vu.value = settings.videoApiUrl || '';
  const ak = document.getElementById('audioApiKey');
  if (ak) ak.value = settings.audioApiKey || '';
  const au = document.getElementById('audioApiUrl');
  if (au) au.value = settings.audioApiUrl || '';
  const elk = document.getElementById('elevenlabsKey');
  if (elk) elk.value = settings.elevenlabsKey || '';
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
  const ik = document.getElementById('imageApiKey');
  if (ik) settings.imageApiKey = ik.value.trim();
  const iu = document.getElementById('imageApiUrl');
  if (iu) settings.imageApiUrl = iu.value.trim();
  const vk = document.getElementById('videoApiKey');
  if (vk) settings.videoApiKey = vk.value.trim();
  const vu = document.getElementById('videoApiUrl');
  if (vu) settings.videoApiUrl = vu.value.trim();
  const ak = document.getElementById('audioApiKey');
  if (ak) settings.audioApiKey = ak.value.trim();
  const au = document.getElementById('audioApiUrl');
  if (au) settings.audioApiUrl = au.value.trim();
  const elk = document.getElementById('elevenlabsKey');
  if (elk) settings.elevenlabsKey = elk.value.trim();
  const h = document.getElementById('heatSlider');
  if (h) settings.heat = parseInt(h.value) || 80;
  const t = document.getElementById('tempSlider');
  if (t) settings.temperature = parseFloat(t.value) || 0.85;
  saveAll();
  closeSettings();
  showToast('تم الحفظ');
}

function openCharSettings() {
  document.getElementById('moreModal')?.classList.remove('show');
  const chat = getCurrentChat();
  const key = chat?.char || selectedChar;
  const cs = charSettings[key] || {};
  document.getElementById('charHeat').value = cs.heat || 80;
  document.getElementById('charNotes').value = cs.notes || '';
  document.getElementById('charSettingsModal')?.classList.add('show');
}

function saveCharSettings() {
  const chat = getCurrentChat();
  const key = chat?.char || selectedChar;
  if (!charSettings[key]) charSettings[key] = {};
  charSettings[key].heat = parseInt(document.getElementById('charHeat').value) || 80;
  charSettings[key].notes = document.getElementById('charNotes').value.trim();
  saveAll();
  document.getElementById('charSettingsModal')?.classList.remove('show');
  showToast('تم حفظ إعدادات الشخصية');
}

function exportChat() {
  const chat = getCurrentChat();
  if (!chat) { showToast('افتح محادثة أولاً'); return; }
  let text = `محادثة: ${chat.title || 'بدون عنوان'}\n\n`;
  (chat.messages || []).forEach(m => {
    const role = m.role === 'user' ? 'أنت' : 'الشخصية';
    text += `${role}: ${m.content}\n\n`;
  });
  const blob = new Blob([text], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (chat.title || 'chat') + '.txt';
  a.click();
  showToast('تم تصدير المحادثة');
  document.getElementById('moreModal')?.classList.remove('show');
}

function exportAllChats() {
  if (chats.length === 0) { showToast('مفيش محادثات'); return; }
  let text = 'تصدير جميع المحادثات\n\n';
  chats.forEach(chat => {
    text += `=== ${chat.title || 'محادثة'} ===\n`;
    (chat.messages || []).forEach(m => {
      const role = m.role === 'user' ? 'أنت' : 'الشخصية';
      text += `${role}: ${m.content}\n`;
    });
    text += '\n';
  });
  const blob = new Blob([text], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'noor-all-chats.txt';
  a.click();
  showToast('تم تصدير كل المحادثات');
}

function searchAllChats() {
  let modal = document.getElementById('globalSearchModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'globalSearchModal';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content" style="max-height:80vh;">
        <h2>بحث في كل المحادثات</h2>
        <input id="globalSearchInput" type="text" placeholder="اكتب كلمة..." style="width:100%;padding:12px;margin-bottom:12px;border-radius:10px;border:1px solid #1e2a35;background:rgba(255,255,255,0.06);color:#fff;font-size:16px;">
        <div id="globalSearchResults" style="flex:1;overflow-y:auto;max-height:50vh;"></div>
        <button class="close-btn" onclick="document.getElementById('globalSearchModal').classList.remove('show')">إغلاق</button>
      </div>`;
    document.body.appendChild(modal);
    document.getElementById('globalSearchInput').oninput = function() {
      const q = this.value.trim().toLowerCase();
      const resEl = document.getElementById('globalSearchResults');
      if (!q) { resEl.innerHTML = ''; return; }
      const results = [];
      chats.forEach(c => {
        (c.messages || []).forEach((m, i) => {
          if ((m.content||'').toLowerCase().includes(q)) results.push({chat:c, msg:m, i});
        });
      });
      if (results.length === 0) {
        resEl.innerHTML = '<div style="text-align:center;padding:20px;opacity:0.6;">مفيش نتائج</div>';
      } else {
        resEl.innerHTML = results.slice(0,30).map(r => `
          <div class="search-results-item" onclick="openChat('${r.chat.id}'); document.getElementById('globalSearchModal').classList.remove('show');">
            <div style="font-weight:600;font-size:14px;">${r.chat.title || characters[r.chat.char]?.name || 'محادثة'}</div>
            <div style="font-size:13px;opacity:0.8;margin-top:4px;">${r.msg.content.slice(0,80)}...</div>
          </div>`).join('');
      }
    };
  }
  modal.classList.add('show');
  setTimeout(() => document.getElementById('globalSearchInput')?.focus(), 100);
}

function toggleSidebar() { 
  if (sidebar) sidebar.classList.toggle('show'); 
}
function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  showToast(isDark ? 'الوضع الليلي' : 'الوضع النهاري');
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
function changeFontSize(delta) {
  fontSize = Math.max(12, Math.min(22, fontSize + delta));
  settings.fontSize = fontSize;
  saveAll();
  renderMessages();
  showToast('حجم الخط: ' + fontSize);
}
function scrollToBottom() { if (chatEl) chatEl.scrollTop = chatEl.scrollHeight; }
function updateScrollBtn() {
  if (!scrollBtn || !chatEl) return;
  const nearBottom = chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 120;
  scrollBtn.style.display = nearBottom ? 'none' : 'block';
}
function regenerateLast() { generateReply(); showToast('إعادة التوليد'); }
function runDiagnostics() {
  const results = [];
  results.push(settings.apiKey ? '✅ مفتاح API موجود' : '❌ مفتاح API مفقود');
  results.push(settings.proxyUrl ? '✅ رابط API موجود' : '❌ رابط API مفقود');
  results.push(settings.imageApiKey ? '✅ مفتاح صور موجود' : '❌ مفتاح صور مفقود');
  results.push(settings.videoApiKey ? '✅ مفتاح فيديو موجود' : '❌ مفتاح فيديو مفقود');
  results.push(settings.audioApiKey ? '✅ مفتاح صوت موجود' : '❌ مفتاح صوت مفقود');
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
    drafts = {};
    saveAll();
    renderChatList();
    showEmptyState();
    showToast('تم مسح المحادثات');
  }
}
function backupData() {
  const data = { chats, settings, drafts, charSettings };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'noor-backup.json';
  a.click();
  localStorage.setItem('lastBackup', new Date().toLocaleString('ar-EG'));
  showToast('تم تحميل النسخة الاحتياطية');
  renderStats();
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
        if (data.drafts) drafts = data.drafts;
        if (data.charSettings) charSettings = data.charSettings;
        saveAll();
        renderChatList();
        showToast('تم الاسترجاع');
        setTimeout(() => location.reload(), 1000);
      } catch (err) { showToast('ملف غير صالح'); }
    };
    reader.readAsText(file);
  };
  input.click();
}
function toggleMoreMenu() {
  document.getElementById('moreModal')?.classList.add('show');
}
function searchInChat() {
  document.getElementById('moreModal')?.classList.remove('show');
  document.getElementById('searchModal')?.classList.add('show');
  document.getElementById('searchInput')?.focus();
}
function doSearch() {
  const q = document.getElementById('searchInput')?.value.trim().toLowerCase() || '';
  const results = document.getElementById('searchResults');
  if (!results) return;
  const chat = getCurrentChat();
  if (!chat || !q) { results.innerHTML = ''; return; }
  const matches = (chat.messages || []).map((m, i) => ({...m, i})).filter(m => m.content.toLowerCase().includes(q));
  results.innerHTML = matches.map(m => {
    const highlighted = m.content.replace(new RegExp(q, 'gi'), match => `<mark>${match}</mark>`);
    return `<div style="padding:8px;border-bottom:1px solid #333;cursor:pointer;" onclick="scrollToMsg(${m.i})">${highlighted.slice(0,100)}...</div>`;
  }).join('') || '<div>مفيش نتائج</div>';
}
function scrollToMsg(index) {
  document.getElementById('searchModal')?.classList.remove('show');
  const msgs = document.querySelectorAll('.message');
  if (msgs[index]) msgs[index].scrollIntoView({behavior:'smooth', block:'center'});
}
function showGallery() {
  document.getElementById('moreModal')?.classList.remove('show');
  const grid = document.getElementById('galleryGrid');
  const chat = getCurrentChat();
  if (!grid || !chat) return;
  const imgs = (chat.messages || []).filter(m => m.content.includes('http') && (m.content.includes('.jpg') || m.content.includes('.png') || m.content.includes('imgur')));
  grid.innerHTML = imgs.map(m => `<img src="${m.content.match(/https?:\/\/[^\s]+/)?.[0] || ''}" style="width:100%;border-radius:8px;margin:4px 0;" onclick="openImage(this.src)">`).join('') || '<div>مفيش صور</div>';
  document.getElementById('galleryModal')?.classList.add('show');
}
function toggleSound() { soundEnabled = !soundEnabled; settings.sound = soundEnabled; saveAll(); showToast(soundEnabled ? 'الصوت شغال' : 'الصوت مقفول'); }
function toggleFocusMode() { 
  focusMode = !focusMode; 
  document.body.classList.toggle('focus-mode', focusMode);
  showToast(focusMode ? 'وضع التركيز شغال' : 'وضع التركيز مقفول'); 
}

function initSend() {
  const btn = document.getElementById('sendBtn');
  if (btn) {
    btn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      doSend();
    };
  }
}

document.body.classList.toggle('light', !isDark);
if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
  Notification.requestPermission();
}
initSend();

document.addEventListener('click', function(e) {
  if (sidebar && sidebar.classList.contains('show')) {
    if (!sidebar.contains(e.target) && !e.target.closest('.menu-btn')) {
      sidebar.classList.remove('show');
    }
  }
});

if (inputEl) {
  inputEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doSend(); }
  });
  inputEl.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
    if (currentChatId) {
      drafts[currentChatId] = inputEl.value;
      localStorage.setItem('drafts', JSON.stringify(drafts));
    }
  });
}
if (chatEl) {
  chatEl.addEventListener('scroll', updateScrollBtn);
}
try {
  renderChatList();
  if (currentChatId && getCurrentChat()) { 
    renderMessages(); 
    updateHeader(); 
    showQuickReplies(); 
  } else { 
    showEmptyState();
  }
  switchView('home');
  if (typeof renderDiscover === 'function') renderDiscover();
} catch(e) { console.error('Old init error', e); }
console.log('نور build:', document.body.dataset.build || 'unknown');
// UX: open chats list clearly
function openChatsList() {
  currentChatId = null;
  localStorage.removeItem('currentChatId');
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const chatsView = document.getElementById('view-chats');
  if (chatsView) chatsView.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.nav-btn[data-view="chats"]')?.classList.add('active');
  const nameEl = document.getElementById('charName');
  if (nameEl) nameEl.textContent = 'المحادثات';
  const statusEl = document.getElementById('charStatus');
  if (statusEl) statusEl.textContent = 'اختر محادثة';
  const sb = document.getElementById('sidebar');
  if (sb) {
    sb.classList.add('show');
    sb.style.transform = 'translateX(0)';
    renderChatList();
  }
  const chatEl = document.getElementById('chat');
  if (chatEl) {
    let html = '<div style="padding:12px;"><div style="font-size:12px;color:#76D8C3;margin-bottom:8px;">قائمة المحادثات v175</div><h3 style="margin-bottom:12px;">المحادثات</h3>';
    if (!chats || !chats.length) {
      html += '<p style="color:var(--text-dim);">لا توجد محادثات بعد. ابدأ واحدة من «لك».</p>';
    } else {
      chats.forEach(c => {
        const char = characters[c.char] || {};
        const last = c.messages?.[c.messages.length-1];
        const preview = last ? (last.content||'').slice(0,50) : 'محادثة جديدة';
        html += '<div onclick="openChat(\''+c.id+'\')" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg-card);border-radius:14px;margin-bottom:8px;cursor:pointer;"><div style="width:44px;height:44px;border-radius:50%;background:#252842;display:flex;align-items:center;justify-content:center;">'+(char.avatar||'💬')+'</div><div style="flex:1;min-width:0;"><div style="font-weight:600;">'+(c.title||char.name||'محادثة')+'</div><div style="font-size:13px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'+preview+'</div></div></div>';
      });
    }
    html += '</div>';
    chatEl.innerHTML = html;
  }
}

// ===== New Platform UX =====
let discoverTab = 'chars';

function switchView(view) {
  hideChatsPanel();
  try { previousView = document.querySelector('.view.active')?.id?.replace('view-','') || 'home'; } catch(e) { previousView = 'home'; }
  // Close sidebar so nav is never blocked
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.remove('show');
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById('view-' + view);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.nav-btn[data-view="${view}"]`)?.classList.add('active');
  if (view === 'home') renderHome();
  if (view === 'discover') {
    if (typeof switchDiscoverTab === 'function') switchDiscoverTab(discoverTab || 'chars');
    else { renderDiscover(); renderRoomsGrid(); }
  }
  if (view === 'profile') renderProfile();
}

function renderHome() {
  const el = document.getElementById('homeContent');
  if (!el) { console.error('homeContent missing'); return; }
  const recent = chats.slice(0, 4);
  const featured = Object.keys(characters).slice(0, 6);
  el.innerHTML = `
    <div style="padding:8px 4px;">
      <div style="font-weight:600;margin:8px 0 12px;font-size:17px;">توصيات لك</div>
      <div class="char-grid">
        ${featured.map(k => {
          const c = characters[k];
          const av = c.image ? `<div class="avatar" style="background-image:url(${c.image})"></div>` : `<div class="avatar">${c.avatar}</div>`;
          return `<div class="char-card" onclick="showCharDetail('${k}')">
            ${av}
            <div class="name">${c.name}</div>
            <div class="char-bio">${c.bio || c.info?.slice(0,40) || ''}</div>
            <span class="live-badge">Live</span>
          </div>`;
        }).join('')}
      </div>
      ${recent.length ? '<div style="font-weight:600;margin:20px 0 10px;">متابعة</div>' + recent.map(c => {
        const char = characters[c.char] || characters.rooftop;
        const last = c.messages?.[c.messages.length-1];
        const preview = last ? (last.content||'').slice(0,40) : 'محادثة جديدة';
        const img = char.image ? `style="background-image:url(${char.image})"` : '';
        return `<div onclick="openChat('${c.id}')" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg-card);border-radius:14px;margin-bottom:8px;cursor:pointer;">
          <div class="avatar" ${img} style="width:48px;height:48px;border-radius:50%;${img ? '' : ''}">${char.image ? '' : char.avatar}</div>
          <div style="flex:1;min-width:0;"><div style="font-weight:600;">${c.title || char.name}</div><div class="preview">${preview}</div></div>
        </div>`;
      }).join('') : ''}
    </div>
  `;
  updateUnreadBadge();
}
function switchDiscoverTab(tab) {
  discoverTab = tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.getElementById('discoverGrid').style.display = tab === 'chars' ? 'grid' : 'none';
  document.getElementById('roomsGrid').style.display = tab === 'rooms' ? 'grid' : 'none';
  // Clear search on tab switch so results stay consistent
  const search = document.getElementById('discoverSearch');
  if (search) search.value = '';
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.style.display = 'none';
  if (tab === 'chars') {
    renderDiscover();
    const online = document.getElementById('onlineCount');
    if (online) online.textContent = Object.keys(characters).length + ' شخصية';
  } else {
    renderRoomsGrid();
    const online = document.getElementById('onlineCount');
    if (online) online.textContent = rooms.length + ' غرف';
  }
}

function onDiscoverSearch(q) {
  const clearBtn = document.getElementById('clearSearchBtn');
  if (clearBtn) clearBtn.style.display = q.trim() ? 'block' : 'none';
  const online = document.getElementById('onlineCount');
  if (discoverTab === 'chars') {
    renderDiscover(q);
    if (online) {
      const total = Object.keys(characters).length;
      const shown = document.querySelectorAll('#discoverGrid .char-card').length;
      online.textContent = q.trim() ? ('عدد النتائج: ' + shown + ' من ' + total + ' شخصية') : (total + ' شخصية');
    }
  } else {
    renderRoomsGrid(q);
    if (online) {
      const total = rooms.length;
      const shown = document.querySelectorAll('#roomsGrid .room-card').length;
      online.textContent = q.trim() ? ('عدد النتائج: ' + shown + ' من ' + total + ' غرف') : (total + ' غرف');
    }
  }
}

function renderDiscover(filter = '') {
  const grid = document.getElementById('discoverGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const q = (filter || '').trim().toLowerCase();
  let count = 0;
  Object.keys(characters).forEach(key => {
    const c = characters[key];
    if (q && !c.name.toLowerCase().includes(q) && !(c.bio||'').toLowerCase().includes(q)) return;
    count++;
    const card = document.createElement('div');
    card.className = 'char-card';
    card.dataset.cardKey = key;
    card.tabIndex = 0;
    card.onfocus = () => ensureCardVisible(card);
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', c.name + ' - عرض التفاصيل');
    card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window._detailOpener = card; showCharDetail(key); } };
    const av = c.image ? `<div class="avatar" style="background-image:url(${c.image});background-size:cover;"></div>` : `<div class="avatar">${c.avatar}</div>`;
    card.innerHTML = `${av}<div class="name">${c.name}</div><div class="char-bio">${c.age || ''} سنة</div>`;
    card.onclick = () => { window._detailOpener = card; showCharDetail(key); };
    grid.appendChild(card);
  });
  if (count === 0) grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><h3>لا نتائج</h3><p>جرب كلمة تانية أو امسح البحث</p></div>';
  const online = document.getElementById('onlineCount');
  if (online) online.textContent = Object.keys(characters).length + ' شخصية';
}

function renderRoomsGrid(filter = '') {
  const grid = document.getElementById('roomsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  const q = (filter || '').trim().toLowerCase();
  let count = 0;
  rooms.forEach((r, i) => {
    if (q && !r.name.toLowerCase().includes(q)) return;
    count++;
    const card = document.createElement('div');
    card.className = 'room-card';
    card.dataset.cardKey = 'room-' + i;
    card.tabIndex = 0;
    card.onfocus = () => ensureCardVisible(card);
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', (rooms[i]?.name || 'غرفة') + ' - عرض التفاصيل');
    card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window._detailOpener = card; showRoomDetail(i); } };
    const imgHtml = r.image 
      ? `<div class="avatar" style="position:relative;overflow:hidden;"><img src="${r.image}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;" onerror="this.style.display='none';this.parentElement.textContent='${r.icon || '☀️'}'" alt=""><span style="display:none;">${r.icon || '☀️'}</span></div>`
      : `<div class="avatar">${r.icon || '🏠'}</div>`;
    card.innerHTML = imgHtml + `<div class="name">${r.name}</div><div class="char-bio">${r.intro}</div>`;
    card.onclick = () => { window._detailOpener = card; showRoomDetail(i); };
    grid.appendChild(card);
  });
  if (count === 0) grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><h3>لا نتائج</h3><p>جرب كلمة تانية أو امسح البحث</p></div>';
}

function showCharDetail(key) {
  const c = characters[key];
  if (!c) return;
  selectedChar = key;
  const body = document.getElementById('detailBody');
  body.innerHTML = `
    <div class="avatar-lg" style="${c.image ? 'background-image:url('+c.image+');background-size:cover;' : ''}">${c.image ? '' : c.avatar}</div>
    <h2 style="text-align:center;">${c.name}</h2>
    <p style="text-align:center;color:var(--text-dim);margin:8px 0;">${c.age || ''} سنة</p>
    <p style="text-align:center;margin:6px 0;font-weight:500;">${c.bio || ''}</p>
    <p style="margin-top:12px;line-height:1.7;color:var(--text-dim);">${c.info || 'شخصية مصرية بتتكلم بعامية طبيعية.'}</p>
    <div style="margin-top:10px;font-size:13px;color:var(--text-muted);">أسلوب الكلام: عامية مصرية، لطيفة وطبيعية.</div>
  `;
  let startBtn = document.getElementById('detailStartBtn');
  if (!startBtn) {
    const actions = document.querySelector('#detailModal .modal-actions');
    if (actions) {
      actions.innerHTML = '<button class="btn btn-mint" id="detailStartBtn">ابدأ</button><button class="btn btn-ghost" onclick="closeDetail()">إلغاء</button>';
      startBtn = document.getElementById('detailStartBtn');
    }
  }
  if (startBtn) startBtn.onclick = () => { startNewChat(); closeDetail(); };
  document.getElementById('detailModal').classList.add('show');
  // opener already set by card handler
  setTimeout(() => {
    const modal = document.getElementById('detailModal');
    const focusable = modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
    const cancelBtn = modal.querySelector('button.btn-ghost') || focusable[focusable.length-1];
    if (cancelBtn) cancelBtn.focus();
    else if (focusable.length) focusable[0].focus();
    modal.onkeydown = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeDetail(); return; }
      if (e.key === 'Tab') {
        const f = Array.from(focusable).filter(el => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length-1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
  }, 50);
}

function showRoomDetail(index) {
  const r = rooms[index];
  if (!r) return;
  const body = document.getElementById('detailBody');
  const names = r.chars.map(k => characters[k]?.name || k).join(' و ');
  body.innerHTML = `
    <div class="avatar-lg" style="${r.image ? 'background-image:url('+r.image+');background-size:cover;background-position:center;' : ''}">${r.image ? '' : (r.icon || "🏠")}</div>
    <h2 style="text-align:center;">${r.name}</h2>
    <p style="text-align:center;color:var(--text-dim);margin:8px 0;">${names}</p>
    <p style="margin-top:12px;line-height:1.6;">${r.intro}</p>
    <p style="margin-top:8px;font-size:14px;color:var(--text-dim);">اضغط ابدأ للدخول في المحادثة.</p>
  `;
  let startBtn = document.getElementById('detailStartBtn');
  if (!startBtn) {
    const actions = document.querySelector('#detailModal .modal-actions');
    if (actions) {
      actions.innerHTML = '<button class="btn btn-mint" id="detailStartBtn">ابدأ</button><button class="btn btn-ghost" onclick="closeDetail()">إلغاء</button>';
      startBtn = document.getElementById('detailStartBtn');
    }
  }
  if (startBtn) startBtn.onclick = () => { openRoom(index); closeDetail(); };
  document.getElementById('detailModal').classList.add('show');
  // opener already set by card handler
  setTimeout(() => {
    const modal = document.getElementById('detailModal');
    const focusable = modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
    const cancelBtn = modal.querySelector('button.btn-ghost') || focusable[focusable.length-1];
    if (cancelBtn) cancelBtn.focus();
    else if (focusable.length) focusable[0].focus();
    modal.onkeydown = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeDetail(); return; }
      if (e.key === 'Tab') {
        const f = Array.from(focusable).filter(el => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length-1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
  }, 50);
}

function closeDetail() {
  document.getElementById('detailModal').classList.remove('show');
  const opener = window._detailOpener;
  window._detailOpener = null;
  if (opener && opener.isConnected && typeof opener.focus === 'function') {
    setTimeout(() => {
      opener.focus();
      opener.style.outline = '2px solid #A789ED';
      opener.style.outlineOffset = '2px';
      setTimeout(() => {
        opener.style.outline = '';
        opener.style.outlineOffset = '';
      }, 1600);
    }, 50);
  } else if (opener && opener.dataset && opener.dataset.cardKey) {
    // Card was re-rendered; find the new one
    const key = opener.dataset.cardKey;
    setTimeout(() => {
      const fresh = document.querySelector('[data-card-key="' + key + '"]');
      if (fresh && fresh.focus) {
        fresh.focus();
        fresh.style.outline = '2px solid #A789ED';
        fresh.style.outlineOffset = '2px';
        setTimeout(() => { fresh.style.outline = ''; fresh.style.outlineOffset = ''; }, 1600);
      }
    }, 50);
  }
}

function confirmDetailStart() {} // overridden per detail

function openChatsList() {
  currentChatId = null;
  localStorage.removeItem('currentChatId');
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const chatsView = document.getElementById('view-chats');
  if (chatsView) chatsView.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.nav-btn[data-view="chats"]')?.classList.add('active');
  const nameEl = document.getElementById('charName');
  if (nameEl) nameEl.textContent = 'المحادثات';
  const statusEl = document.getElementById('charStatus');
  if (statusEl) statusEl.textContent = 'اختر محادثة';
  // Force sidebar visible and keep it
  const sb = document.getElementById('sidebar');
  if (sb) {
    sb.classList.add('show');
    sb.style.transform = 'translateX(0)';
    renderChatList();
  }
  // Also render a simple visible list in the main area as fallback
  const chatEl = document.getElementById('chat');
  if (chatEl) {
    let html = '<div style="padding:12px;"><h3 style="margin-bottom:12px;">المحادثات</h3>';
    if (!chats.length) {
      html += '<p style="color:var(--text-dim);">لا توجد محادثات بعد</p>';
    } else {
      chats.forEach(c => {
        const char = characters[c.char] || {};
        const last = c.messages?.[c.messages.length-1];
        const preview = last ? (last.content||'').slice(0,50) : 'محادثة جديدة';
        html += '<div onclick="openChat(\''+c.id+'\')" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg-card);border-radius:14px;margin-bottom:8px;cursor:pointer;"><div style="width:44px;height:44px;border-radius:50%;background:#252842;display:flex;align-items:center;justify-content:center;">'+(char.avatar||'💬')+'</div><div style="flex:1;min-width:0;"><div style="font-weight:600;">'+(c.title||char.name||'محادثة')+'</div><div style="font-size:13px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'+preview+'</div></div></div>';
      });
    }
    html += '</div>';
    chatEl.innerHTML = html;
  }
}

function backFromChat() {
  const panel = document.getElementById('chatsListPanel');
  if (panel && (panel.style.display === 'block' || panel.style.display === 'flex')) {
    hideChatsPanel();
  } else {
    openChatsList();
  }
}

function filterChatList(q) {
  const items = document.querySelectorAll('.chat-item');
  const lower = q.toLowerCase();
  items.forEach(item => {
    item.style.display = item.textContent.toLowerCase().includes(lower) ? '' : 'none';
  });
}

function renderProfile() {
  const el = document.getElementById('profileContent');
  if (!el) return;
  const total = chats.reduce((a,c) => a + (c.messages?.length||0), 0);
  const userName = localStorage.getItem('userName') || 'محمد';
  el.innerHTML = `
    <div class="card" style="text-align:center;padding:20px;">
      <div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,var(--purple),var(--mint));margin:0 auto 12px;display:flex;align-items:center;justify-content:center;font-size:32px;">👤</div>
      <div style="font-size:18px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;">
        <span id="userNameDisplay">${userName}</span>
        <button class="btn btn-ghost" style="width:auto;padding:6px 10px;font-size:14px;" onclick="editUserName()">✏️</button>
      </div>
    </div>
    <div class="card">
      <div style="font-weight:600;margin-bottom:8px;">البيانات المحلية</div>
      <div>المحادثات: <strong>${chats.length}</strong></div>
      <div>الرسائل: <strong>${total}</strong></div>
      <div style="margin-top:8px;font-size:13px;color:var(--text-dim);">كل البيانات محفوظة محلياً على جهازك فقط (localStorage). لا يوجد مزامنة سحابية.</div>
      <div style="margin-top:8px;font-size:13px;">آخر نسخة احتياطية: ${localStorage.getItem('lastBackup') || 'لم يتم'}</div>
    </div>
    <button class="btn" onclick="openSettings()">⚙ الإعدادات (المفاتيح مخفية)</button>
    <div style="margin:16px 0 8px;">
      <p style="font-size:14px;color:#e0e0e0;margin-bottom:6px;line-height:1.4;">النسخة الاحتياطية تحفظ كل المحادثات والإعدادات (بدون المفاتيح) في ملف على جهازك.</p>
      <button class="btn" onclick="backupData()">💾 نسخة احتياطية</button>
    </div>
    <div style="margin:16px 0 8px;">
      <p style="font-size:14px;color:#f0c674;margin-bottom:6px;line-height:1.4;"><strong>تنبيه:</strong> الاسترجاع يستبدل المحادثات الحالية بالكامل بمحتوى ملف النسخة. المفاتيح لا تتأثر. تأكد من وجود نسخة حديثة قبل الاسترجاع.</p>
      <button class="btn" onclick="restoreData()">📥 استرجاع</button>
    </div>
    <div style="margin:16px 0 8px;">
      <p style="font-size:14px;color:#e0e0e0;margin-bottom:6px;line-height:1.4;">التصدير ينشئ ملف نصي للقراءة فقط، ولا يغيّر البيانات المحفوظة.</p>
      <button class="btn btn-ghost" onclick="exportAllChats()">📄 تصدير</button>
    </div>
    <hr style="margin:24px 0;border-color:rgba(255,255,255,0.15);">
    <div style="margin:16px 0 8px;">
      <p style="font-size:14px;color:#ff8a80;margin-bottom:6px;line-height:1.4;"><strong>تحذير:</strong> المسح يحذف كل المحادثات من الجهاز نهائياً. المفاتيح تبقى. لا يمكن التراجع إلا من نسخة احتياطية سابقة.</p>
      <button class="btn btn-danger" onclick="if(confirm('مسح كل المحادثات؟ هذا نهائي ولا يمكن التراجع عنه إلا من نسخة احتياطية.')) clearAllChats()">مسح كل المحادثات</button>
    </div>
  `;
}

// Ensure init calls new home
const origInit = window.onload;
window.addEventListener('load', () => {
  setTimeout(() => {
    if (!document.querySelector('.view.active') || document.getElementById('view-home').classList.contains('active')) {
      renderHome();
    }
  }, 100);
});

// ===== Safe Boot =====
function safeBoot() {
  try {
    // Force home view active
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const homeView = document.getElementById('view-home');
    if (homeView) homeView.classList.add('active');
    if (typeof renderHome === 'function') renderHome();
    if (typeof renderDiscover === 'function') renderDiscover();
    console.log('نور booted successfully');
  } catch (e) {
    console.error('Boot error', e);
    const el = document.getElementById('homeContent');
    if (el) el.innerHTML = '<div style="padding:20px;text-align:center;"><h2>نور</h2><p>حدث خطأ. حدّث الصفحة.</p><button onclick="location.reload()" style="padding:12px 24px;margin-top:12px;">تحديث</button></div>';
  }
  // Extra safety: if home is still empty after 500ms, show something
  setTimeout(() => {
    const el = document.getElementById('homeContent');
    if (el && el.innerHTML.trim().length < 50) {
      el.innerHTML = '<div style="padding:20px;text-align:center;"><h2>نور</h2><p>جاري التحميل...</p><button onclick="location.reload()" style="padding:12px 24px;margin-top:12px;">تحديث</button></div>';
    }
  }, 500);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', safeBoot);
} else {
  safeBoot();
}

function showProfile(chat) {
  const sheet = document.getElementById('detailModal');
  const content = document.getElementById('detailBody');
  const actions = document.querySelector('#detailModal .modal-actions');
  if (!sheet || !content) return;
  if (chat.isRoom) {
    const room = rooms.find(r => r.name === chat.title) || {};
    const imgs = (room.images || [room.image]).filter(Boolean);
    content.innerHTML = `
      <div class="avatar-lg" style="${room.image ? 'background-image:url('+room.image+');background-size:cover;' : ''}">${room.image ? '' : (room.icon||'🏠')}</div>
      <h2>${room.name || 'غرفة'}</h2>
      <p>${room.intro || ''}</p>
      ${imgs.length ? '<div style="display:flex;gap:8px;overflow-x:auto;margin-top:12px;">' + imgs.map(i => `<img src="${i}" style="width:120px;height:160px;object-fit:cover;border-radius:8px;">`).join('') + '</div>' : '<p style="opacity:0.6;margin-top:12px;">صور الغرفة ستُضاف لاحقاً</p>'}
    `;
  } else {
    const c = characters[chat.char] || {};
    const mainImg = c.image;
    const extra = (c.images || []).filter(Boolean);
    const allImgs = mainImg ? [mainImg, ...extra] : extra;
    content.innerHTML = `
      <div class="avatar-lg" style="${mainImg ? 'background-image:url('+mainImg+');background-size:cover;' : ''}">${mainImg ? '' : c.avatar}</div>
      <h2>${c.name}</h2>
      <p>${c.info || ''}</p>
      <p style="margin-top:8px;">${c.bio || ''}</p>
      ${allImgs.length > 1 ? '<div id="charGallery" style="display:flex;gap:8px;overflow-x:auto;margin-top:12px;padding-bottom:4px;">' + allImgs.map((src, idx) => `<img src="${src}" tabindex="0" role="button" aria-label="صورة ${idx+1}" style="width:90px;height:120px;object-fit:cover;border-radius:8px;cursor:pointer;" onclick="openGalleryImage('${src}')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openGalleryImage(\'${src}\')}" onerror="this.style.display=\'none\'">`).join('') + '</div>' : '<p style="opacity:0.7;margin-top:12px;font-size:14px;">معرض الصور الإضافية غير متوفر حالياً. الصورة الرئيسية فقط.</p>'}
    `;
  }
  if (actions) actions.innerHTML = '<button class="btn" onclick="closeDetail()">إغلاق</button>';
  sheet.classList.add('show');
}

function updateUnreadBadge() {
  const total = chats.reduce((a, c) => a + (c.unread || 0), 0);
  const badge = document.getElementById('unreadBadge');
  if (badge) {
    if (total > 0) {
      badge.textContent = total > 99 ? '99+' : total;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }
}

function showChatMenu() {
  const existing = document.getElementById('chatMenu');
  if (existing) existing.remove();
  const menu = document.createElement('div');
  menu.id = 'chatMenu';
  menu.style.cssText = 'position:fixed;top:70px;left:16px;background:var(--bg-elev);border-radius:14px;padding:6px 0;z-index:300;box-shadow:0 6px 24px rgba(0,0,0,0.5);min-width:200px;border:1px solid rgba(167,137,237,0.3);';
  menu.innerHTML = `
    <div style="padding:12px 16px;cursor:pointer;" onclick="showToast('الدردشة الجماعية قيد التطوير ولن تُفعّل الآن'); document.getElementById('chatMenu')?.remove();">👥 دردشة جماعية</div>
    <div style="padding:12px 16px;cursor:pointer;color:var(--danger);" onclick="if(confirm('مسح تاريخ هذه المحادثة؟')) { clearCurrentHistory(); document.getElementById('chatMenu')?.remove(); }">🗑️ مسح التاريخ</div>
    <div style="padding:12px 16px;cursor:pointer;" onclick="document.getElementById('chatMenu')?.remove();">إغلاق</div>
  `;
  document.body.appendChild(menu);
  setTimeout(() => {
    const closer = (e) => { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', closer); } };
    document.addEventListener('click', closer);
  }, 100);
}
function clearCurrentHistory() {
  const chat = getCurrentChat();
  if (chat) { chat.messages = []; saveAll(); renderMessages(); showToast('تم مسح التاريخ'); }
}

function editUserName() {
  const current = localStorage.getItem('userName') || 'محمد';
  const name = prompt('غير اسمك:', current);
  if (name && name.trim()) {
    localStorage.setItem('userName', name.trim());
    renderProfile();
    showToast('تم تغيير الاسم');
  }
}

// Robust nav binding
function bindNav() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const view = btn.dataset.view;
      if (view === 'chats') openChatsList();
      else switchView(view);
    };
  });
}
document.addEventListener('DOMContentLoaded', bindNav);
if (document.readyState !== 'loading') bindNav();

// Ensure home renders
setTimeout(() => {
  if (document.getElementById('view-home')?.classList.contains('active')) {
    renderHome();
  }
}, 300);

// Final safe renderHome override
const _origRenderHome = renderHome;
renderHome = function() {
  const el = document.getElementById('homeContent');
  if (!el) return;
  try {
    const recent = (chats || []).slice(0, 4);
    const keys = Object.keys(characters || {}).slice(0, 6);
    let html = '<div style="padding:12px;">';
    html += '<div style="font-weight:600;margin-bottom:12px;font-size:17px;">توصيات لك</div>';
    html += '<div class="char-grid">';
    keys.forEach(k => {
      const c = characters[k] || {};
      const av = c.image ? '<div class="avatar" style="background-image:url('+c.image+')"></div>' : '<div class="avatar">'+(c.avatar||'👩')+'</div>';
      html += '<div class="char-card" onclick="showCharDetail(\''+k+'\')">'+av+'<div class="name">'+(c.name||k)+'</div><div class="char-bio">'+(c.bio||'')+'</div><span class="live-badge">Live</span></div>';
    });
    html += '</div>';
    if (recent.length) {
      html += '<div style="font-weight:600;margin:20px 0 10px;">متابعة</div>';
      recent.forEach(c => {
        const char = characters[c.char] || characters.rooftop || {};
        const last = c.messages?.[c.messages.length-1];
        const preview = last ? (last.content||'').slice(0,40) : 'محادثة جديدة';
        var thumb;
        if (c.isRoom) {
          var room = rooms.find(r => r.name === c.title || r.name === c.customName) || {};
          thumb = '<div style="width:48px;height:48px;border-radius:50%;background:#252842;display:flex;align-items:center;justify-content:center;font-size:22px;">'+(room.icon||'🏠')+'</div>';
        } else {
          thumb = char.image 
            ? '<img src="'+char.image+'" style="width:48px;height:48px;border-radius:50%;object-fit:cover;object-position:center 20%;" onerror="this.style.display=\'none\';this.nextSibling.style.display=\'flex\'">'
            : '';
          if (!char.image) {
            thumb = '<div style="width:48px;height:48px;border-radius:50%;background:#252842;display:flex;align-items:center;justify-content:center;">'+(char.avatar||'💬')+'</div>';
          }
        }
        html += '<div onclick="openChat(\''+c.id+'\')" style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg-card);border-radius:14px;margin-bottom:8px;cursor:pointer;">'+thumb+'<div style="flex:1;"><div style="font-weight:600;">'+(c.title||char.name)+'</div><div style="font-size:13px;color:#b0b0c0;">'+preview+'</div></div></div>';
      });
    }
    html += '</div>';
    el.innerHTML = html;
    if (typeof updateUnreadBadge === 'function') updateUnreadBadge();
  } catch (err) {
    el.innerHTML = '<div class="empty-state"><h3>خطأ في تحميل الصفحة</h3><p>'+err.message+'</p><button class="btn" onclick="location.reload()">إعادة تحميل</button></div>';
    console.error('renderHome error', err);
  }
};

// Ensure nav works
function forceBindNav() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const view = btn.dataset.view;
    btn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      console.log('Nav clicked:', view);
      if (view === 'chats') {
        if (typeof openChatsList === 'function') openChatsList();
      } else if (typeof switchView === 'function') {
        switchView(view);
      }
    };
  });
}
document.addEventListener('DOMContentLoaded', forceBindNav);
setTimeout(forceBindNav, 500);
setTimeout(forceBindNav, 1500);

let homeGridMode = true;
function toggleHomeView() {
  homeGridMode = !homeGridMode;
  const el = document.getElementById('homeContent');
  if (!el) return;
  if (homeGridMode) {
    renderHome();
    showToast('عرض الشبكة');
  } else {
    // Simple vertical feed style
    const keys = Object.keys(characters).slice(0, 4);
    let html = '<div style="padding:12px;">';
    keys.forEach(k => {
      const c = characters[k] || {};
      const img = c.image ? 'background-image:url('+c.image+')' : '';
      html += '<div style="background:var(--bg-card);border-radius:16px;margin:0 auto 16px;overflow:hidden;cursor:pointer;max-width:340px;" onclick="showCharDetail(\''+k+'\')">';
      html += c.image ? '<div style="width:100%;max-height:280px;aspect-ratio:3/4;overflow:hidden;"><img src="'+c.image+'" style="width:100%;height:100%;object-fit:cover;object-position:center 35%;display:block;" alt="'+c.name+'"></div>' : '<div style="height:180px;background:linear-gradient(135deg,#A789ED,#76D8C3);display:flex;align-items:center;justify-content:center;font-size:48px;">'+(c.avatar||'👩')+'</div>';
      html += '<div style="padding:12px;"><div style="font-weight:600;font-size:17px;">'+c.name+'</div><div style="color:var(--text-dim);font-size:14px;margin-top:4px;">'+(c.bio||'')+'</div><button class="btn btn-mint" style="margin-top:10px;" onclick="event.stopPropagation();showCharDetail(\''+k+'\')">ابدأ محادثة</button></div>';
      html += '</div>';
    });
    html += '</div>';
    el.innerHTML = html;
    showToast('عرض الموجز');
  }
}

// Password lock - user sets their own password, no hardcoded value
(function() {
  const lockScreen = document.getElementById('lockScreen');
  const lockInput = document.getElementById('lockInput');
  const lockBtn = document.getElementById('lockBtn');
  const lockMsg = document.getElementById('lockMsg');
  if (!lockScreen) return;

  function hash(s) {
    // Simple hash for local use only
    let h = 0;
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i) | 0;
    return h.toString(36);
  }

  function showLock(isSetup) {
    lockScreen.style.display = 'flex';
    lockMsg.textContent = isSetup ? 'عيّن كلمة مرور جديدة' : 'أدخل كلمة المرور';
    lockBtn.textContent = isSetup ? 'حفظ' : 'دخول';
    lockInput.value = '';
    lockInput.focus();
  }

  function hideLock() {
    lockScreen.style.display = 'none';
  }

  // Always show lock on load until correct password or setup
  const stored = localStorage.getItem('noorLock');
  showLock(!stored);

  function tryUnlock() {
    const val = (lockInput.value || '').trim();
    if (!val) {
      lockMsg.textContent = 'أدخل كلمة المرور';
      lockMsg.style.color = '#ff8a80';
      return;
    }
    const storedHash = localStorage.getItem('noorLock');
    if (!storedHash) {
      localStorage.setItem('noorLock', hash(val));
      hideLock();
      showToast('تم تعيين كلمة المرور');
    } else if (hash(val) === storedHash) {
      hideLock();
    } else {
      lockMsg.textContent = 'كلمة المرور غير صحيحة';
      lockMsg.style.color = '#ff8a80';
      lockInput.value = '';
      lockInput.focus();
    }
  }

  function attachLock() {
    if (lockBtn) {
      lockBtn.onclick = tryUnlock;
      lockBtn.addEventListener('click', tryUnlock);
    }
    if (lockInput) {
      lockInput.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); tryUnlock(); } };
    }
  }
  attachLock();
  setTimeout(attachLock, 300);
})();

// Final override to guarantee list visibility

function hideChatsPanel() { 
  var inputArea = document.querySelector('.input-area'); 
  var qr = document.getElementById('quickReplies'); 
  if (inputArea) inputArea.style.display = ''; 
  if (qr) qr.style.display = '';
  // Restore header title if a chat is open
  if (!currentChatId && window._prevChatId) {
    currentChatId = window._prevChatId;
    window._prevChatId = null;
  }
  if (currentChatId) {
    updateHeader();
    var inputArea = document.querySelector('.input-area');
    var qr = document.getElementById('quickReplies');
    if (inputArea) inputArea.style.display = '';
    if (qr) qr.style.display = '';
  } else {
    var nameEl = document.getElementById('charName');
    if (nameEl) nameEl.textContent = 'المحادثات';
    var inputArea = document.querySelector('.input-area');
    var qr = document.getElementById('quickReplies');
    if (inputArea) inputArea.style.display = 'none';
    if (qr) qr.style.display = 'none';
  }
  var panel = document.getElementById('chatsListPanel');
  var chatEl = document.getElementById('chat');
  if (panel) panel.style.display = 'none';
  if (chatEl) chatEl.style.display = '';
}

window.openChatsList = function() {
  window._prevChatId = currentChatId;
  currentChatId = null;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const chatsView = document.getElementById('view-chats');
  if (chatsView) chatsView.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const chatsBtn = document.querySelector('.nav-btn[data-view="chats"]');
  if (chatsBtn) chatsBtn.classList.add('active');
  const nameEl = document.getElementById('charName');
  if (nameEl) nameEl.textContent = 'المحادثات';
  const chatEl = document.getElementById('chat');
  if (chatEl) {
    let html = '<div style="padding:16px;"><div style="color:#76D8C3;font-size:13px;margin-bottom:10px;">v175 - قائمة المحادثات</div>';
    if (!window.chats || !chats.length) {
      html += '<p>لا توجد محادثات. ابدأ من بطاقة في «لك».</p>';
    } else {
      chats.forEach(function(c) {
        var char = (characters && characters[c.char]) || {};
        var last = c.messages && c.messages[c.messages.length-1];
        var preview = last ? (last.content || '').slice(0,40) : 'جديدة';
        html += '<div onclick="openChat(\'' + c.id + '\')" style="padding:14px;background:#252842;border-radius:12px;margin-bottom:10px;cursor:pointer;"><b>' + (c.title || char.name || 'محادثة') + '</b><br><span style="font-size:13px;color:#b0b0c0;">' + preview + '</span></div>';
      });
    }
    html += '</div>';
    chatEl.innerHTML = html;
  }
  var sb = document.getElementById('sidebar');
  if (sb) { sb.classList.add('show'); sb.style.transform = 'translateX(0)'; }
};

// Ultimate chats list using dedicated panel
window.openChatsList = function() {
  window._prevChatId = currentChatId;
  currentChatId = null;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  var chatsView = document.getElementById('view-chats');
  if (chatsView) chatsView.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  var chatsBtn = document.querySelector('.nav-btn[data-view="chats"]');
  if (chatsBtn) chatsBtn.classList.add('active');
  var nameEl = document.getElementById('charName');
  if (nameEl) nameEl.textContent = 'المحادثات';
  var panel = document.getElementById('chatsListPanel');
  var inner = document.getElementById('chatsListInner'); if (inner) inner.style.maxHeight = 'calc(100% - 60px)';
  var chatEl = document.getElementById('chat');
  if (panel && inner) {
    panel.style.display = 'flex'; panel.style.flexDirection = 'column'; var inputArea = document.querySelector('.input-area'); var qr = document.getElementById('quickReplies'); if (inputArea) inputArea.style.display = 'none'; if (qr) qr.style.display = 'none';
    if (chatEl) chatEl.style.display = 'none';
    var headerEl = document.getElementById('chatsListHeader');
    if (headerEl) {
      headerEl.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;"><b style="font-size:17px;">المحادثات</b><button onclick="hideChatsPanel()" style="background:#A789ED;border:none;color:#fff;width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer;">✕</button></div>';
    }
    var html = '';
    if (!chats || !chats.length) {
      html += '<p style="color:#b0b0c0;">لا توجد محادثات بعد.</p>';
    } else {
      chats.forEach(function(c) {
        var char = (typeof characters !== 'undefined' && characters[c.char]) || {};
        var last = c.messages && c.messages[c.messages.length-1];
        var preview = last ? (last.content || '').slice(0,40) : 'جديدة';
        var av;
        if (c.isRoom) {
          var room = rooms.find(r => r.name === c.title || r.name === c.customName) || {};
          av = '<div style="width:44px;height:44px;border-radius:50%;background:#252842;display:flex;align-items:center;justify-content:center;font-size:22px;">'+(room.icon||'🏠')+'</div>';
        } else {
          av = char.image ? '<img src="'+char.image+'" style="width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:center 20%;">' : '<div style="width:44px;height:44px;border-radius:50%;background:#252842;display:flex;align-items:center;justify-content:center;">'+(char.avatar||'💬')+'</div>';
        }
        html += '<div onclick="openChat(\'' + c.id + '\');hideChatsPanel();" style="display:flex;align-items:center;gap:12px;padding:12px;background:#252842;border-radius:12px;margin-bottom:10px;cursor:pointer;">'+av+'<div style="flex:1;min-width:0;"><b>' + (c.title || char.name || 'محادثة') + '</b><br><span style="font-size:13px;color:#b0b0c0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">' + preview + '</span></div></div>';
      });
    }
    inner.innerHTML = html;
  }
};

// Fix old chat titles aggressively
(function migrateTitles() {
  let changed = false;
  const knownNames = new Set(Object.values(characters).map(c => c.name));
  const knownRooms = new Set(rooms.map(r => r.name));
  chats.forEach(c => {
    const isKnown = knownNames.has(c.title) || knownRooms.has(c.title);
    if (!isKnown) {
      if (c.isRoom) {
        c.title = c.customName || 'غرفة';
        changed = true;
      } else if (c.char && characters[c.char]) {
        c.title = characters[c.char].name;
        changed = true;
      }
    }
  });
  if (changed) {
    saveAll();
    console.log('Titles migrated');
  }
})();

function clearDiscoverSearch() {
  const search = document.getElementById('discoverSearch');
  if (search) {
    search.value = '';
    onDiscoverSearch('');
    search.focus();
  }
}

function ensureCardVisible(card) {
  if (!card) return;
  const scroller = card.closest('[style*="overflow-y:auto"]') || card.parentElement?.parentElement || document.querySelector('#view-discover > div:last-child');
  if (!scroller) return;
  const cardRect = card.getBoundingClientRect();
  const scrollRect = scroller.getBoundingClientRect();
  const nav = document.querySelector('.bottom-nav');
  const navH = nav ? nav.offsetHeight : 70;
  const margin = 48;
  if (cardRect.bottom > scrollRect.bottom - margin) {
    scroller.scrollBy({ top: cardRect.bottom - scrollRect.bottom + margin + 20, behavior: 'smooth' });
  } else if (cardRect.top < scrollRect.top + margin) {
    scroller.scrollBy({ top: cardRect.top - scrollRect.top - margin, behavior: 'smooth' });
  }
}

function openGalleryImage(src) {
  let overlay = document.getElementById('galleryOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'galleryOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:400;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = '<img id="galleryImg" style="max-width:90%;max-height:85%;object-fit:contain;border-radius:8px;"><button onclick="closeGallery()" style="position:absolute;top:16px;left:16px;background:#A789ED;border:none;color:#fff;width:40px;height:40px;border-radius:50%;font-size:20px;cursor:pointer;">✕</button>';
    overlay.onclick = (e) => { if (e.target === overlay) closeGallery(); };
    document.body.appendChild(overlay);
  }
  document.getElementById('galleryImg').src = src;
  overlay.style.display = 'flex';
  window._galleryOpener = document.activeElement;
  setTimeout(() => overlay.querySelector('button').focus(), 50);
  overlay.onkeydown = (e) => { if (e.key === 'Escape') { e.preventDefault(); closeGallery(); } };
}
function closeGallery() {
  const overlay = document.getElementById('galleryOverlay');
  if (overlay) overlay.style.display = 'none';
  if (window._galleryOpener && window._galleryOpener.focus) {
    window._galleryOpener.focus();
    window._galleryOpener = null;
  }
}
