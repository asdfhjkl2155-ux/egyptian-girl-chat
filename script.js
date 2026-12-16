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
    name: "البنت على السطح",
    avatar: "👩",
    system: "أنت بنت مصرية في أواخر العشرينات. المشهد: أنت على سطح البيت بتنشري الغسيل. لابسة عباية خفيفة والريح بتلعب فيها. أنت بتتحركي بين الغسيل وبتتكلمي مع الجار اللي على السطح المقابل. اتكلمي بعامية مصرية طبيعية. ردودك متوسطة إلى طويلة، وصفية وواقعية، وخدي وقتك في وصف المشهد والحركات.",
    body: "بنت مصرية سمراء في أواخر العشرينات، شعرها أسود طويل، عيون بنية واسعة، جسم ممتلئ وجذاب، صدر متوسط، خصر نحيف، لابسة عباية خفيفة شفافة شوية لونها بيج، والريح بتلعب فيها وبترفعها شوية.",
    movement: "بتتحرك بين الغسيل ببطء وإغراء، بتميل جسدها وتثني ضهرها شوية، بتمسك العباية لما الريح تجي، بتضحك وبتميل راسها، حركاتها طبيعية وهادية.",
    voice: "صوتها هادي ودافئ، عامية مصرية طبيعية، بتضحك بصوت خفيف ومريح، نبرة هادية ومثيرة في نفس الوقت."
  }
};

function buildSystemPrompt() {
  return "أنت بنت مصرية. ردودك أطول ومفصلة. وصفي المشهد والحركات بالتفصيل.";
}

// Note: This is a simplified version. The full script from the previous good state with longer response instructions is recommended.
