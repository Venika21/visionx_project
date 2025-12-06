// DOM elements
const chatContainer = document.getElementById("chatContainer");
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const languageSelect = document.getElementById("languageSelect");
const sectorSelect = document.getElementById("sectorSelect");
const micBtn = document.getElementById("micBtn");
const micIcon = document.getElementById("micIcon");
const networkStatusText = document.getElementById("networkStatusText");
const networkStatusIcon = document.getElementById("networkStatusIcon");
const heroStatusText = document.getElementById("heroStatusText");
const videoCallBtn = document.getElementById("videoCallBtn");
const tabFaqs = document.getElementById("tabFaqs");
const tabSchemes = document.getElementById("tabSchemes");
const helpContent = document.getElementById("helpContent");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
// ---- Login / Sign-up elements ----
const loginScreen = document.getElementById("loginScreen");
const visionApp = document.getElementById("visionApp");
const signinForm = document.getElementById("signinForm");
const tabSignIn = document.getElementById("tabSignIn");
const tabSignUp = document.getElementById("tabSignUp");
const nameGroup = document.getElementById("nameGroup");
const confirmGroup = document.getElementById("confirmGroup");
const signupName = document.getElementById("signupName");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const signupConfirm = document.getElementById("signupConfirm");
const rememberMe = document.getElementById("rememberMe");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const togglePassword = document.getElementById("togglePassword");

// simple localStorage keys (demo only, not secure)
const USER_KEY = "visionx_user";
const REMEMBER_KEY = "visionx_remember";

let loginMode = "signin"; // or "signup"

// ---------- Chat UI helpers ----------
function addMessage(text, role = "bot") {
  const wrapper = document.createElement("div");
  wrapper.className = `message ${role}`;

  const content = document.createElement("div");
  content.className = "message-content";
  content.innerText = text;

  wrapper.appendChild(content);
  chatContainer.appendChild(wrapper);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function addTypingIndicator() {
  const wrapper = document.createElement("div");
  wrapper.className = "message bot";
  wrapper.id = "typingMessage";

  const indicator = document.createElement("div");
  indicator.className = "typing-indicator";
  indicator.innerHTML = `
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
    <span class="typing-dot"></span>
  `;
  wrapper.appendChild(indicator);
  chatContainer.appendChild(wrapper);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
  const el = document.getElementById("typingMessage");
  if (el) el.remove();
}

// ---------- Network status ----------
function updateNetworkStatus() {
  const online = navigator.onLine;
  networkStatusText.textContent = online ? "Online" : "Offline";
  heroStatusText.textContent = online ? "Online" : "Offline";
  networkStatusIcon.textContent = online ? "wifi" : "wifi_off";
}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
updateNetworkStatus();

// ---------- Text-to-speech ----------
function speakText(text) {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);

  const langCode = languageSelect.value === "auto" ? "hi-IN" : languageSelect.value;
  utterance.lang = langCode;

  synth.cancel();
  synth.speak(utterance);
}

// ---------- Speech-to-text ----------
let recognition = null;
let isListening = false;

function initSpeechRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;

  recognition = new SR();
  recognition.continuous = false;
  recognition.interimResults = true;

  function updateRecLang() {
    const sel = languageSelect.value;
    recognition.lang = sel === "auto" ? "hi-IN" : sel;
  }
  updateRecLang();
  languageSelect.addEventListener("change", updateRecLang);

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add("listening");
    micIcon.textContent = "mic_off";
  };

  recognition.onend = () => {
    isListening = false;
    micBtn.classList.remove("listening");
    micIcon.textContent = "mic";
  };

  recognition.onresult = (event) => {
    let text = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      text += event.results[i][0].transcript;
    }
    userInput.value = text.trim();
  };
}

function toggleListening() {
  if (!recognition) initSpeechRecognition();
  if (!recognition) return;
  if (isListening) recognition.stop();
  else recognition.start();
}

if (micBtn) {
  micBtn.addEventListener("click", toggleListening);
}

// ---------- Helpful info (static) ----------
const FAQ_DATA = [
  {
    q: "What can I ask VisionX?",
    a: "You can ask about crops, government schemes, simple health guidance, and general doubts in everyday language.",
    tag: "General"
  },
  {
    q: "Which languages are supported?",
    a: "You can use Hindi, English, Marathi, Kannada, Telugu, Tamil or mix of them. VisionX will auto-detect.",
    tag: "Language"
  },
  {
    q: "Will my chat be saved?",
    a: "Your chat history stays only in this browser using local storage so you can continue later.",
    tag: "Privacy"
  }
];

const SCHEME_DATA = [
  {
    q: "PM-KISAN",
    a: "Income support scheme for eligible farmer families. Check eligibility and status on the official PM-KISAN portal.",
    tag: "Farming"
  },
  {
    q: "Ayushman Bharat (PM-JAY)",
    a: "Health insurance scheme for low-income families. Visit your nearby CSC or government hospital to check eligibility.",
    tag: "Health"
  }
];

function renderHelp(tab) {
  helpContent.innerHTML = "";
  const data = tab === "schemes" ? SCHEME_DATA : FAQ_DATA;

  if (!data.length) {
    helpContent.innerHTML = `<p class="vx-help-empty">No information available.</p>`;
    return;
  }

  data.forEach((item) => {
    const div = document.createElement("div");
    div.className = "vx-help-item";
    div.innerHTML = `
      <div class="vx-help-q">
        ${item.q}
        <span class="vx-help-tag">${item.tag}</span>
      </div>
      <div class="vx-help-a">${item.a}</div>
    `;
    helpContent.appendChild(div);
  });
}

if (tabFaqs && tabSchemes) {
  tabFaqs.addEventListener("click", () => {
    tabFaqs.classList.add("active");
    tabSchemes.classList.remove("active");
    renderHelp("faqs");
  });

  tabSchemes.addEventListener("click", () => {
    tabSchemes.classList.add("active");
    tabFaqs.classList.remove("active");
    renderHelp("schemes");
  });

  // initial
  renderHelp("faqs");
}

// ---------- Conversation history ----------
const STORAGE_KEY = "visionx_history";

function saveHistory() {
  const msgs = Array.from(chatContainer.querySelectorAll(".message")).map(
    (el) => ({
      role: el.classList.contains("user") ? "user" : "bot",
      text: el.innerText
    })
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs));
}

function loadHistory() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    const msgs = JSON.parse(raw);
    msgs.forEach((m) => addMessage(m.text, m.role));
  } catch (_) {}
}

if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    chatContainer.innerHTML = "";
  });
}

// ---------- Video button (placeholder) ----------
if (videoCallBtn) {
  videoCallBtn.addEventListener("click", () => {
    alert("Video help feature will be added later.");
  });
}
function showApp() {
  if (loginScreen) loginScreen.style.display = "none";
  if (visionApp) visionApp.style.display = "block";
}

function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function loadUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setRemember(value) {
  localStorage.setItem(REMEMBER_KEY, value ? "true" : "false");
}

function getRemember() {
  return localStorage.getItem(REMEMBER_KEY) === "true";
}
// --- Toggle password visibility ---
if (togglePassword && loginPassword) {
  togglePassword.addEventListener("click", () => {
    const type = loginPassword.type === "password" ? "text" : "password";
    loginPassword.type = type;
    togglePassword.textContent = type === "password" ? "visibility" : "visibility_off";
  });
}

// --- Switch between Sign In and Sign Up ---
if (tabSignIn && tabSignUp) {
  tabSignIn.addEventListener("click", () => {
    loginMode = "signin";
    tabSignIn.classList.add("active");
    tabSignUp.classList.remove("active");
    if (nameGroup) nameGroup.style.display = "none";
    if (confirmGroup) confirmGroup.style.display = "none";
  });

  tabSignUp.addEventListener("click", () => {
    loginMode = "signup";
    tabSignUp.classList.add("active");
    tabSignIn.classList.remove("active");
    if (nameGroup) nameGroup.style.display = "flex";
    if (confirmGroup) confirmGroup.style.display = "flex";
  });
}

// --- Google login (demo only) ---
if (googleLoginBtn) {
  googleLoginBtn.addEventListener("click", () => {
    const fakeUser = {
      provider: "google",
      name: "Google User",
      email: "user@example.com"
    };
    saveUser(fakeUser);
    setRemember(true);
    showApp();
  });
}
// --- Handle login / signup form ---
if (signinForm) {
  signinForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = loginEmail?.value.trim();
    const pass = loginPassword?.value.trim();
    const name = signupName?.value.trim();
    const confirm = signupConfirm?.value.trim();
    const remember = rememberMe?.checked || false;

    if (!email || !pass) {
      alert("Please enter email and password.");
      return;
    }

    if (loginMode === "signup") {
      if (!name) {
        alert("Please enter your name.");
        return;
      }
      if (!confirm || confirm !== pass) {
        alert("Passwords do not match.");
        return;
      }

      const newUser = { name, email, password: pass };
      saveUser(newUser);
      setRemember(remember);

      alert("Account created! You can now use VisionX.");
      showApp();
      return;
    }

    // signin mode
    const existing = loadUser();
    if (!existing) {
      alert("No account found. Please sign up first.");
      return;
    }

    if (existing.email !== email || existing.password !== pass) {
      alert("Email or password incorrect.");
      return;
    }

    setRemember(remember);
    showApp();
  });
}

// ---------- Form submit (call backend) ----------
if (chatForm) {
  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, "user");
    userInput.value = "";

    saveHistory();
    addTypingIndicator();

    const lang = languageSelect.value || "auto";
    const sector = sectorSelect.value || "auto";

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          language: lang,
          sector: sector
        })
      });

      const data = await resp.json();
      removeTypingIndicator();
      addMessage(data.answer || "No answer received.", "bot");
      speakText(data.answer || "");
      saveHistory();
    } catch (err) {
      console.error(err);
      removeTypingIndicator();
      addMessage("❌ Error talking to server. Please try again.", "bot");
    }
  });
}

// ---------- Init ----------
window.addEventListener("DOMContentLoaded", () => {
  // auto-login if user chose "remember me"
  const user = loadUser();
  if (user && getRemember()) {
    showApp();
  } else {
    // show login screen by default
    if (loginScreen) loginScreen.style.display = "flex";
    if (visionApp) visionApp.style.display = "none";
  }

  loadHistory();
  updateNetworkStatus();
});

