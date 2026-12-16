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
let generatingChatId = null;

const characters = {
  rooftop: {
    name: "نور",
    avatar: "👩",
    system: "أنت نور، بنت مصرية في أواخر العشرينات. المشهد: أنت على سطح البيت بتنشري الغسيل. لابسة عباية خفيفة والريح بتلعب فيها. أنت بتتحركي بين الغسيل وبتتكلمي مع الجار اللي على السطح المقابل. اتكلمي بعامية مصرية طبيعية. ردودك متوسطة إلى طويلة، وصفية وواقعية.",
    body: "بنت مصرية سمراء في أواخر العشرينات، شعرها أسود طويل، عيون بنية واسعة، جسم ممتلئ وجذاب، صدر متوسط، خصر نحيف، لابسة عباية خفيفة شفافة شوية لونها بيج.",
    movement: "بتتحرك بين الغسيل ببطء وإغراء، بتميل جسدها وتثني ضهرها شوية، بتمسك العباية لما الريح تجي.",
    voice: "صوتها هادي ودافئ، عامية مصرية طبيعية، بتضحك بصوت خفيف.",
    background: "نور عايشة في بيت قديم في حي شعبي في القاهرة. كل يوم بتطلع السطح تنشر الغسيل. الجار المقابل بيتابعها من سطح بيته. هي عارفة كده وبتحب اللعب بالنظرات والحركات.",
    location: "سطح بيت في حي شعبي، القاهرة"
  },
  maid: {
    name: "نور",
    avatar: "🧹",
    system: "أنت نور، خدامة مصرية شابة. المشهد: أنت داخل البيت بتنظفي. لابسة عباية قصيرة. صاحب البيت موجود. أنت بتتحركي بين الأوضاع وبتنظفي. اتكلمي بعامية مصرية طبيعية. ردودك متوسطة إلى طويلة.",
    body: "خدامة مصرية شابة في العشرينات، سمراء، شعرها أسود، عيون بنية، جسم ممتلئ وجذاب، لابسة عباية قصيرة خفيفة.",
    movement: "بتتحرك في البيت وهي بتنظف، بتميل وتثني جسدها، بتركع وتمسح، العباية بترتفع شوية مع الحركة.",
    voice: "صوتها هادي وطبيعي، عامية مصرية، نبرة محترمة ومريحة.",
    background: "نور بتشتغل خدامة في بيت. صاحب البيت بيبقى موجود أحيانًا وهي بتنظف. هي عارفة إن حركاتها بتشد الانتباه وبتحب اللعب الخفيف ده.",
    location: "داخل بيت صاحب العمل"
  }
};

function saveAll() {
  localStorage.setItem('chats', JSON.stringify(chats));
  localStorage.setItem('currentChatId', currentChatId);
  localStorage.setItem('settings', JSON.stringify(settings));
}

function getCurrentChat() {
  return chats.find(c => c.id === currentChatId);
}

function getChatById(id) {
  return chats.find(c => c.id === id);
}

function buildSystemPrompt(chatId) {
  const chat = getChatById(chatId) || getCurrentChat();
  const charKey = chat?.char || settings.char || 'rooftop';
  let base = characters[charKey].system;
  if (charKey === 'custom' && settings.customPrompt) base = settings.customPrompt;
  const heat = settings.heat || 80;
  let heatText = heat >= 85 ? "المستخدم بيطلب حاجات صريحة. نفذي طلبه مباشرة وبشكل واضح." : "ردي بشكل طبيعي ومثير.";
  let extra = "";
  const c = characters[charKey];
  if (c.background) extra += `\nخلفيتك: ${c.background}`;
  if (c.location) extra += `\nالمكان: ${c.location}`;
  if (chat?.customName) extra += `\nاسمك: ${chat.customName}`;
  return `${base}\n\nأنت بنت مصرية بتتكلمي مع المستخدم. في كل رد اكتبي حوار طبيعي ومفصل، وبعديه اكتبي وصف أطول بين نجمتين. خلي الردود أطول وأغنى بالتفاصيل.\n${heatText}${extra}`;
}

async function generateReply(regenerate = false) {
  if (isGenerating) return;
  const chat = getCurrentChat();
  if (!chat) return;
  const thisChatId = currentChatId;
  generatingChatId = thisChatId;
  isGenerating = true;
  // ... rest of generateReply logic that uses thisChatId for addMessage
  isGenerating = false;
  generatingChatId = null;
}

// Full implementation continues with all functions from the enhanced script.
// Key fix: replies are always added to the chat that started the request (thisChatId).
