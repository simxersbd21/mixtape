/* =====================================================================
   Sim Xers (น้องซิม) — 21st Birthday Interactive Card Maker & Wish Wall
   ===================================================================== */

/* =====================================================================
   [การตั้งค่า Firebase Firestore — บอร์ดออนไลน์ Realtime]
   เพื่อให้พี่แชททุกคนเห็นการ์ดของกันและกันทันทีแบบไม่ต้องรีเฟรช:
   1. ไปที่ https://console.firebase.google.com/ สร้างโปรเจกต์ใหม่ (ฟรี)
   2. สร้าง Firestore Database (Start in test mode หรือวาง Rules จาก README.md)
   3. กด Add app -> Web (</>) แล้วคัดลอกค่า firebaseConfig มาวางทับด้านล่างนี้
   (เมื่อวางค่าจริงแล้ว เว็บจะเชื่อมออนไลน์แบบ Realtime อัตโนมัติทันที!)
   ===================================================================== */
const FIRESTORE_COLLECTION = "simxers_bd21_friends";
const firebaseConfig = {
  apiKey: "AIzaSyDUj0XFVP_80mM0gKQkFOVSih_Hz1l-YRE",
  authDomain: "simxers-bd21.firebaseapp.com",
  projectId: "simxers-bd21",
  storageBucket: "simxers-bd21.firebasestorage.app",
  messagingSenderId: "501896904477",
  appId: "1:501896904477:web:a7a377423bb10e7aec2bf4",
  measurementId: "G-NB3BL5EK9V"
};

const isFirebaseConfigured =
  Boolean(firebaseConfig.apiKey) &&
  Boolean(firebaseConfig.projectId) &&
  !firebaseConfig.apiKey.startsWith("YOUR_") &&
  !firebaseConfig.projectId.startsWith("YOUR_");

let firestoreDb = null;
if (isFirebaseConfigured && window.firebase && typeof window.firebase.initializeApp === "function") {
  try {
    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(firebaseConfig);
    }
    firestoreDb = window.firebase.firestore();
  } catch (err) {
    console.warn("ไม่สามารถเชื่อมต่อ Firebase ได้ จะสลับใช้ localStorage แทน:", err);
  }
}

const STORAGE_KEY = "simxers_bd21_wishes_v4";
const REACTED_KEY = "simxers_bd21_reacted_v1";

/* =====================================================================
   Helper: Toast Notification
   ===================================================================== */
const toastEl = document.getElementById("toast");
const toastTextEl = document.getElementById("toastText");
let toastTimer = null;

function showToast(message, durationMs = 2000) {
  if (!toastEl || !toastTextEl) return;
  toastTextEl.textContent = message;
  toastEl.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, durationMs);
}

/* =====================================================================
   Top-Right Copy Link Button
   ===================================================================== */
const copyLinkBtn = document.getElementById("copyLinkBtn");
let copyBtnTimer = null;

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

if (copyLinkBtn) {
  copyLinkBtn.addEventListener("click", async () => {
    const url = window.location.href;
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch { copied = false; }
    }
    if (!copied) copied = fallbackCopy(url);
    if (copied) {
      showToast("คัดลอกลิงก์แล้ว!", 2000);
      copyLinkBtn.classList.add("is-copied");
      window.clearTimeout(copyBtnTimer);
      copyBtnTimer = window.setTimeout(() => copyLinkBtn.classList.remove("is-copied"), 2000);
    }
  });
}

/* =====================================================================
   Top-Left Music Player: ระหว่างทาง (Good Time) — Official GMMTV RECORDS
   ===================================================================== */
const GOOD_TIME_YT_ID = "UmfZEAvsYVE";
const musicToggleBtn = document.getElementById("musicToggleBtn");
const musicPanel = document.getElementById("musicPanel");
const musicFrameWrap = document.getElementById("musicFrameWrap");
const musicMinimizeBtn = document.getElementById("musicMinimizeBtn");
const musicStopBtn = document.getElementById("musicStopBtn");
let musicLoaded = false;

function mountMusicFrame() {
  if (!musicFrameWrap || musicLoaded) return;
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${GOOD_TIME_YT_ID}?autoplay=1&loop=1&playlist=${GOOD_TIME_YT_ID}&rel=0`;
  iframe.title = "ระหว่างทาง (Good Time) Ost.Good Old Days ร้านซื้อขายความทรงจำ - BRIGHT x Thanaerng";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;
  musicFrameWrap.innerHTML = "";
  musicFrameWrap.appendChild(iframe);
  musicLoaded = true;
}

function setMusicPanelOpen(open) {
  if (!musicPanel || !musicToggleBtn) return;
  musicPanel.classList.toggle("is-open", open);
  musicToggleBtn.setAttribute("aria-expanded", String(open));
}

function updateMusicBtnLabel() {
  if (!musicToggleBtn) return;
  const label = musicToggleBtn.querySelector(".music-label");
  musicToggleBtn.classList.toggle("is-playing", musicLoaded);
  if (label) {
    label.textContent = musicLoaded ? "กำลังเล่น" : "เปิดเพลง";
  }
}

if (musicToggleBtn && musicPanel) {
  musicToggleBtn.addEventListener("click", () => {
    const isOpen = musicPanel.classList.contains("is-open");
    if (!musicLoaded) {
      mountMusicFrame();
      setMusicPanelOpen(true);
      updateMusicBtnLabel();
      showToast("กำลังเปิดเพลง ระหว่างทาง (Good Time) 🎵", 2200);
      return;
    }
    setMusicPanelOpen(!isOpen);
  });
}

if (musicMinimizeBtn) {
  musicMinimizeBtn.addEventListener("click", () => {
    // ซ่อนแค่หน้าต่าง ไม่ลบ iframe เพื่อให้เพลงยังเล่นต่อได้
    setMusicPanelOpen(false);
  });
}

if (musicStopBtn) {
  musicStopBtn.addEventListener("click", () => {
    if (musicFrameWrap) musicFrameWrap.innerHTML = "";
    musicLoaded = false;
    setMusicPanelOpen(false);
    updateMusicBtnLabel();
    showToast("ปิดเพลงแล้ว 💛", 1600);
  });
}

/* =====================================================================
   Confetti / Fireworks Engine (Canvas)
   ===================================================================== */
const confettiCanvas = document.getElementById("confettiCanvas");
const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
let confettiParticles = [];
let confettiRaf = null;

function resizeConfetti() {
  if (!confettiCanvas) return;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfetti);
resizeConfetti();

function launchConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.32, count = 90) {
  if (!confettiCtx) return;
  const colors = ["#FFD94A", "#FFF3B0", "#D94B4B", "#FF9E80", "#FFE5EC", "#90CDF4", "#A7F3D0"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    confettiParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (3 + Math.random() * 4),
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 14,
      gravity: 0.16 + Math.random() * 0.08,
      alpha: 1,
      shape: Math.random() > 0.35 ? "rect" : "circle"
    });
  }
  if (!confettiRaf) animateConfetti();
}

function animateConfetti() {
  if (!confettiCtx) return;
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiParticles = confettiParticles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.99;
    p.rotation += p.vr;
    p.alpha -= 0.0085;
    if (p.alpha <= 0 || p.y > confettiCanvas.height + 30) return false;

    confettiCtx.save();
    confettiCtx.globalAlpha = p.alpha;
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rotation * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    if (p.shape === "rect") {
      confettiCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
    } else {
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
      confettiCtx.fill();
    }
    confettiCtx.restore();
    return true;
  });

  if (confettiParticles.length > 0) {
    confettiRaf = window.requestAnimationFrame(animateConfetti);
  } else {
    confettiRaf = null;
  }
}

/* =====================================================================
   Part 1A: Countdown to January 6, 00:00 (Asia/Bangkok UTC+7)
   ===================================================================== */
const cdDays = document.getElementById("cdDays");
const cdHours = document.getElementById("cdHours");
const cdMinutes = document.getElementById("cdMinutes");
const cdSeconds = document.getElementById("cdSeconds");
const countdownLabel = document.getElementById("countdownLabel");
const countdownGrid = document.getElementById("countdownGrid");
const birthdayBanner = document.getElementById("birthdayBanner");

function getBangkokDateParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  const parts = fmt.formatToParts(date);
  const map = {};
  parts.forEach((p) => { map[p.type] = Number(p.value); });
  return { year: map.year, month: map.month, day: map.day };
}

function updateCountdown() {
  const now = new Date();
  const bkk = getBangkokDateParts(now);

  // ถ้าเป็นวันที่ 6 มกราคม (เวลาไทย) แสดงข้อความวันเกิดทั้งวัน
  if (bkk.month === 1 && bkk.day === 6) {
    if (countdownGrid) countdownGrid.hidden = true;
    if (countdownLabel) countdownLabel.textContent = "วันนี้วันเกิดน้องซิมแล้ว! 🎉";
    if (birthdayBanner) birthdayBanner.hidden = false;
    return;
  }

  if (countdownGrid) countdownGrid.hidden = false;
  if (birthdayBanner) birthdayBanner.hidden = true;

  const targetYear = (bkk.month === 1 && bkk.day < 6) ? bkk.year : bkk.year + 1;
  const targetMs = Date.parse(`${targetYear}-01-06T00:00:00+07:00`);
  const diffMs = Math.max(0, targetMs - now.getTime());

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (cdDays) cdDays.textContent = String(days).padStart(2, "0");
  if (cdHours) cdHours.textContent = String(hours).padStart(2, "0");
  if (cdMinutes) cdMinutes.textContent = String(mins).padStart(2, "0");
  if (cdSeconds) cdSeconds.textContent = String(secs).padStart(2, "0");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

/* =====================================================================
   Part 1B: Blowable Birthday Cake (21)
   ===================================================================== */
const cakeStage = document.getElementById("cakeStage");
const candleFlames = document.getElementById("candleFlames");
const blowBtn = document.getElementById("blowBtn");
const blowBtnIcon = document.getElementById("blowBtnIcon");
const blowBtnText = document.getElementById("blowBtnText");
const cakeHint = document.getElementById("cakeHint");
let candlesBlown = false;
let smokeTimer = null;

function toggleCandles() {
  if (!cakeStage) return;
  candlesBlown = !candlesBlown;

  if (candlesBlown) {
    cakeStage.classList.add("is-blown");
    cakeStage.classList.remove("is-smoking");
    void cakeStage.offsetWidth;
    cakeStage.classList.add("is-smoking");
    window.clearTimeout(smokeTimer);
    smokeTimer = window.setTimeout(() => cakeStage.classList.remove("is-smoking"), 1600);

    if (blowBtnIcon) blowBtnIcon.textContent = "🔥";
    if (blowBtnText) blowBtnText.textContent = "จุดเทียนใหม่";
    if (cakeHint) cakeHint.textContent = "สุขสันต์วันเกิดอายุครบ 21 ปีนะน้องซิม! ขอพรได้เลย ✨";

    const rect = cakeStage.getBoundingClientRect();
    launchConfetti(rect.left + rect.width / 2, rect.top + 30, 110);
    window.setTimeout(() => launchConfetti(rect.left + rect.width * 0.25, rect.top + 50, 45), 220);
    window.setTimeout(() => launchConfetti(rect.left + rect.width * 0.75, rect.top + 50, 45), 340);
  } else {
    cakeStage.classList.remove("is-blown", "is-smoking");
    if (blowBtnIcon) blowBtnIcon.textContent = "💨";
    if (blowBtnText) blowBtnText.textContent = "เป่าเทียนวันเกิด!";
    if (cakeHint) cakeHint.textContent = "กดที่เปลวไฟหรือปุ่มด้านบนเพื่อเป่าเทียน 🎂";
  }
}

if (blowBtn) blowBtn.addEventListener("click", toggleCandles);
if (candleFlames) candleFlames.addEventListener("click", toggleCandles);

/* =====================================================================
   Part 1C: Walking / Clickable Duck
   ===================================================================== */
const duckWalker = document.getElementById("duckWalker");
const duckBtn = document.getElementById("duckBtn");
const duckSpeech = document.getElementById("duckSpeech");
const duckMessages = [
  "ก๊าบ! สุขสันต์วันเกิดนะ 🎉",
  "21 ขวบแล้วน้า!",
  "ขอให้น้องซิมยิ้มเยอะๆ 💛",
  "มากินเค้กด้วยกันมั้ย 🎂",
  "แอปเปิ้ลหนึ่งลูก เป็ดหนึ่งตัว 🍎🐣",
  "สตรีมสนุกๆ คนดูรักเยอะๆ ✨"
];
let duckSpeechTimer = null;

// เช็กทิศทางเดินเพื่อให้ข้อความในฟองคำพูดไม่กลับด้าน
if (duckWalker) {
  window.setInterval(() => {
    const style = window.getComputedStyle(duckWalker);
    const mat = new DOMMatrixReadOnly(style.transform);
    duckWalker.classList.toggle("is-facing-left", mat.a < 0);
  }, 180);
}

if (duckBtn && duckSpeech) {
  duckBtn.addEventListener("click", () => {
    const msg = duckMessages[Math.floor(Math.random() * duckMessages.length)];
    duckSpeech.textContent = msg;
    duckSpeech.classList.add("is-open");

    duckBtn.classList.remove("is-bouncing");
    void duckBtn.offsetWidth;
    duckBtn.classList.add("is-bouncing");

    if (duckWalker) duckWalker.classList.add("is-paused");
    window.clearTimeout(duckSpeechTimer);
    duckSpeechTimer = window.setTimeout(() => {
      duckSpeech.classList.remove("is-open");
      if (duckWalker) duckWalker.classList.remove("is-paused");
    }, 2400);
  });
}

/* =====================================================================
   Part 2: Card Decorator Studio (Live Preview + Drag & Drop Stickers)
   ===================================================================== */
const cardPreview = document.getElementById("cardPreview");
const previewMessage = document.getElementById("previewMessage");
const previewSender = document.getElementById("previewSender");
const senderInput = document.getElementById("senderInput");
const messageInput = document.getElementById("messageInput");
const charCount = document.getElementById("charCount");
const stickerLayer = document.getElementById("stickerLayer");
const rotateStickerBtn = document.getElementById("rotateStickerBtn");
const deleteStickerBtn = document.getElementById("deleteStickerBtn");
const clearStickersBtn = document.getElementById("clearStickersBtn");
const submitCardBtn = document.getElementById("submitCardBtn");
const downloadCardBtn = document.getElementById("downloadCardBtn");

const editorState = {
  paper: "butter",
  washi: "butter",
  font: "mali",
  color: "#2E2522",
  align: "center",
  size: "md",
  stickers: [
    { id: "st-init-1", emoji: "🐣", x: 14, y: 18, rot: -10 },
    { id: "st-init-2", emoji: "🍎", x: 86, y: 82, rot: 12 }
  ]
};
let selectedStickerId = null;

function applyEditorStyleClasses() {
  if (!cardPreview) return;
  cardPreview.className = [
    "wish-card",
    "card-editor",
    `paper-${editorState.paper}`,
    `washi-${editorState.washi}`,
    `font-${editorState.font}`,
    `align-${editorState.align}`,
    `size-${editorState.size}`
  ].join(" ");

  if (previewMessage) previewMessage.style.color = editorState.color;
  if (previewSender && previewSender.parentElement) {
    previewSender.parentElement.style.color = editorState.color;
  }
}

function updateTextPreview() {
  const msg = messageInput ? messageInput.value : "";
  const sender = senderInput ? senderInput.value.trim() : "";
  if (previewMessage) {
    previewMessage.textContent = msg.trim() ? msg : "พิมพ์คำอวยพรให้น้องซิมตรงนี้ได้เลย...";
  }
  if (previewSender) {
    previewSender.textContent = sender || "ไม่ระบุชื่อ";
  }
  if (charCount) {
    charCount.textContent = String(msg.length);
  }
}

function updateStickerActionButtons() {
  const hasSelected = Boolean(selectedStickerId && editorState.stickers.some((s) => s.id === selectedStickerId));
  if (rotateStickerBtn) rotateStickerBtn.disabled = !hasSelected;
  if (deleteStickerBtn) deleteStickerBtn.disabled = !hasSelected;
  if (clearStickersBtn) clearStickersBtn.disabled = editorState.stickers.length === 0;
}

function renderEditorStickers() {
  if (!stickerLayer) return;
  stickerLayer.innerHTML = "";

  editorState.stickers.forEach((st) => {
    const el = document.createElement("span");
    el.className = "placed-sticker" + (st.id === selectedStickerId ? " is-selected" : "");
    el.textContent = st.emoji;
    el.style.left = `${st.x}%`;
    el.style.top = `${st.y}%`;
    el.style.setProperty("--rot", `${st.rot}deg`);
    el.dataset.id = st.id;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `สติ๊กเกอร์ ${st.emoji} ลากเพื่อย้ายตำแหน่ง`);

    attachStickerDrag(el, st);
    stickerLayer.appendChild(el);
  });

  updateStickerActionButtons();
}

function attachStickerDrag(el, st) {
  let dragging = false;

  el.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    selectedStickerId = st.id;
    renderEditorStickers();
    dragging = true;
    const liveEl = stickerLayer.querySelector(`[data-id="${st.id}"]`);
    if (liveEl && liveEl.setPointerCapture) {
      liveEl.setPointerCapture(e.pointerId);
    }

    const onMove = (ev) => {
      if (!dragging || !cardPreview) return;
      const rect = cardPreview.getBoundingClientRect();
      const xPct = ((ev.clientX - rect.left) / rect.width) * 100;
      const yPct = ((ev.clientY - rect.top) / rect.height) * 100;
      st.x = Math.min(93, Math.max(7, Math.round(xPct * 10) / 10));
      st.y = Math.min(92, Math.max(10, Math.round(yPct * 10) / 10));
      const target = stickerLayer.querySelector(`[data-id="${st.id}"]`);
      if (target) {
        target.style.left = `${st.x}%`;
        target.style.top = `${st.y}%`;
      }
    };

    const onUp = () => {
      dragging = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });
}

// กดที่พื้นว่างของการ์ดเพื่อยกเลิกเลือกสติ๊กเกอร์
if (cardPreview) {
  cardPreview.addEventListener("pointerdown", () => {
    if (selectedStickerId) {
      selectedStickerId = null;
      renderEditorStickers();
    }
  });
}

// Bind Option Groups
function bindOptionGroup(containerId, attr, stateKey) {
  const group = document.getElementById(containerId);
  if (!group) return;
  group.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !btn.dataset[attr]) return;
    group.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    editorState[stateKey] = btn.dataset[attr];
    applyEditorStyleClasses();
  });
}

bindOptionGroup("paperOptions", "paper", "paper");
bindOptionGroup("washiOptions", "washi", "washi");
bindOptionGroup("fontOptions", "font", "font");
bindOptionGroup("colorOptions", "color", "color");
bindOptionGroup("alignOptions", "align", "align");
bindOptionGroup("sizeOptions", "size", "size");

if (senderInput) senderInput.addEventListener("input", updateTextPreview);
if (messageInput) messageInput.addEventListener("input", updateTextPreview);

// Sticker Tray: Stamp onto card
const stickerTray = document.getElementById("stickerTray");
if (stickerTray) {
  stickerTray.addEventListener("click", (e) => {
    const btn = e.target.closest(".sticker-stamp");
    if (!btn) return;
    if (editorState.stickers.length >= 16) {
      showToast("แปะสติ๊กเกอร์ครบ 16 ชิ้นแล้วน้า ✨");
      return;
    }
    const id = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newSticker = {
      id,
      emoji: btn.dataset.emoji,
      x: Math.round(28 + Math.random() * 44),
      y: Math.round(26 + Math.random() * 46),
      rot: Math.round(-18 + Math.random() * 36)
    };
    editorState.stickers.push(newSticker);
    selectedStickerId = id;
    renderEditorStickers();
  });
}

if (rotateStickerBtn) {
  rotateStickerBtn.addEventListener("click", () => {
    const st = editorState.stickers.find((s) => s.id === selectedStickerId);
    if (!st) return;
    st.rot = ((st.rot + 25 + 180) % 360) - 180;
    renderEditorStickers();
  });
}

if (deleteStickerBtn) {
  deleteStickerBtn.addEventListener("click", () => {
    if (!selectedStickerId) return;
    editorState.stickers = editorState.stickers.filter((s) => s.id !== selectedStickerId);
    selectedStickerId = null;
    renderEditorStickers();
  });
}

if (clearStickersBtn) {
  clearStickersBtn.addEventListener("click", () => {
    editorState.stickers = [];
    selectedStickerId = null;
    renderEditorStickers();
  });
}

// Download Card as PNG using html2canvas
if (downloadCardBtn && cardPreview) {
  downloadCardBtn.addEventListener("click", async () => {
    if (typeof window.html2canvas !== "function") {
      showToast("โหลดเครื่องมือสร้างรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      return;
    }
    downloadCardBtn.disabled = true;
    const prevText = downloadCardBtn.textContent;
    downloadCardBtn.textContent = "กำลังสร้างรูป...";
    cardPreview.classList.add("is-exporting");

    try {
      const canvas = await window.html2canvas(cardPreview, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
        logging: false
      });
      const link = document.createElement("a");
      link.download = "simxers-21-wish.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("ดาวน์โหลดการ์ดเป็นรูป PNG แล้ว! 📸", 2200);
    } catch (err) {
      console.error(err);
      showToast("เกิดข้อผิดพลาดระหว่างสร้างรูป กรุณาลองใหม่");
    } finally {
      cardPreview.classList.remove("is-exporting");
      downloadCardBtn.disabled = false;
      downloadCardBtn.textContent = prevText;
    }
  });
}

/* =====================================================================
   Part 3: Wish Wall Data Layer (Firestore Ready + localStorage Fallback)
   ===================================================================== */
const storageBadge = document.getElementById("storageBadge");
const wishBoard = document.getElementById("wishBoard");
const wishCount = document.getElementById("wishCount");

if (storageBadge) {
  storageBadge.textContent = firestoreDb
    ? "🟢 ออนไลน์ Realtime (ทุกคนเห็นการ์ดร่วมกัน)"
    : "โหมดทดลองในเครื่อง (รอใส่ firebaseConfig)";
}

const SAMPLE_WISHES = [
  {
    id: "sample-1",
    sender: "ย่าย่า",
    message: "Happy 21st Birthday นะน้องซิม! ขอให้ปีนี้เจอแต่เรื่องดีๆ คนรักเยอะๆ และสตรีมสนุกทุกไลฟ์เลยนะ 💛",
    paper: "gingham",
    washi: "apple",
    font: "mali",
    color: "#2E2522",
    align: "center",
    size: "md",
    stickers: [
      { emoji: "🐣", x: 14, y: 17, rot: -12 },
      { emoji: "🎀", x: 86, y: 19, rot: 14 },
      { emoji: "✨", x: 84, y: 84, rot: 8 }
    ],
    reactions: { heart: 18, duck: 12, cake: 9 },
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
    tilt: -1.6
  },
  {
    id: "sample-2",
    sender: "เฮียเฮีย",
    message: "โตขึ้นอีกปีแล้วน้า 21 ขวบเต็ม! ดูแลสุขภาพด้วยนะ อย่าลืมกินข้าว พักผ่อนเยอะๆ พวกเราซัพพอร์ตเสมอ 💌",
    paper: "notebook",
    washi: "butter",
    font: "itim",
    color: "#B83232",
    align: "left",
    size: "md",
    stickers: [
      { emoji: "🍎", x: 85, y: 20, rot: 10 },
      { emoji: "💖", x: 82, y: 82, rot: -8 }
    ],
    reactions: { heart: 24, duck: 9, cake: 14 },
    createdAt: Date.now() - 1000 * 60 * 60 * 9,
    tilt: 1.5
  },
  {
    id: "sample-3",
    sender: "เจ่เจ้",
    message: "ขอให้ปีนี้ปังๆ ยอดคนดูพุ่งกระฉูด สมหวังทุกอย่างที่ตั้งใจ ก๊าบๆๆๆ 🎂🎉",
    paper: "pink",
    washi: "mint",
    font: "mitr",
    color: "#6E4B3A",
    align: "center",
    size: "md",
    stickers: [
      { emoji: "🎂", x: 16, y: 82, rot: -8 },
      { emoji: "🎉", x: 84, y: 20, rot: 12 },
      { emoji: "🧸", x: 84, y: 82, rot: 6 }
    ],
    reactions: { heart: 15, duck: 17, cake: 11 },
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
    tilt: -1.1
  }
];

function getLocalReactedMap() {
  try { return JSON.parse(localStorage.getItem(REACTED_KEY) || "{}"); }
  catch { return {}; }
}

function saveLocalReactedMap(map) {
  try { localStorage.setItem(REACTED_KEY, JSON.stringify(map)); } catch {}
}

function loadLocalWishes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_WISHES));
      return SAMPLE_WISHES.slice();
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : SAMPLE_WISHES.slice();
  } catch {
    return SAMPLE_WISHES.slice();
  }
}

function saveLocalWishes(list) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
}

let wishes = [];

const FIRESTORE_CACHE_KEY = "simxers_bd21_cache_v1";
const CACHE_TTL_MS = 5 * 60 * 1000; // แคช 5 นาที เพื่อประหยัดโควตาอ่านฟรีของ Firebase
const refreshWishesBtn = document.getElementById("refreshWishesBtn");

function readFirestoreCache() {
  try {
    const raw = localStorage.getItem(FIRESTORE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.wishes) && parsed.wishes.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeFirestoreCache(list) {
  try {
    localStorage.setItem(
      FIRESTORE_CACHE_KEY,
      JSON.stringify({ updatedAt: Date.now(), wishes: list })
    );
  } catch {}
}

function formatShortTime(ms) {
  try {
    return new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit" }).format(new Date(ms));
  } catch {
    return "";
  }
}

function toMillis(value) {
  if (!value) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
}

async function fetchWishes(forceRefresh = false) {
  if (!firestoreDb) {
    wishes = loadLocalWishes();
    renderWishWall();
    return;
  }

  // แสดงข้อมูลจากแคชทันทีถ้ามี เพื่อลดจำนวนการโหลดซ้ำและไม่ให้หน้าเว็บว่าง
  const cached = readFirestoreCache();
  if (cached) {
    wishes = cached.wishes;
    renderWishWall();
    const isFresh = Date.now() - cached.updatedAt < CACHE_TTL_MS;
    if (!forceRefresh && isFresh) {
      if (storageBadge) {
        storageBadge.textContent = `🟢 ออนไลน์ (ซิงก์ล่าสุด ${formatShortTime(cached.updatedAt)})`;
      }
      return;
    }
  }

  if (refreshWishesBtn) refreshWishesBtn.disabled = true;

  try {
    // ใช้ .get() แทน onSnapshot เพื่อประหยัดโควตาอ่านฟรี 50,000 ครั้ง/วันของ Firebase
    // และไม่ใช้ orderBy เพื่อไม่ให้ซ่อนการ์ดเก่าที่ไม่มีฟิลด์ createdAt
    const snap = await firestoreDb.collection(FIRESTORE_COLLECTION).get();
    if (snap.empty) {
      wishes = SAMPLE_WISHES.slice();
    } else {
      wishes = snap.docs
        .map((doc) => ({ ...doc.data(), id: doc.id }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      writeFirestoreCache(wishes);
    }
    if (storageBadge) {
      storageBadge.textContent = `🟢 ออนไลน์ (อัปเดตเมื่อ ${formatShortTime(Date.now())})`;
    }
    renderWishWall();
    if (forceRefresh) showToast("อัปเดตการ์ดล่าสุดแล้ว! 💛", 1800);
  } catch (err) {
    console.warn("ดึงข้อมูล Firestore ไม่สำเร็จ:", err);
    const isQuota =
      err && (err.code === "resource-exhausted" || String(err.message || "").includes("Quota"));

    if (cached && cached.wishes.length > 0) {
      wishes = cached.wishes;
      if (storageBadge) {
        storageBadge.textContent = isQuota
          ? "⏳ โควตาอ่านวันนี้เต็มชั่วคราว (แสดงการ์ดที่บันทึกไว้ล่าสุด • รีเซ็ต ~15:00 น.)"
          : "⚠️ เชื่อมต่อขัดข้อง (แสดงการ์ดที่บันทึกไว้ล่าสุด)";
      }
    } else {
      wishes = loadLocalWishes();
      if (storageBadge) {
        storageBadge.textContent = isQuota
          ? "⏳ มีคนเข้าชมครบโควตาฟรีวันนี้แล้ว (รีเซ็ต ~15:00 น.) การ์ดทั้งหมดปลอดภัยในระบบ!"
          : "⚠️ เชื่อมต่อออนไลน์ขัดข้อง (ใช้ข้อมูลตัวอย่างชั่วคราว)";
      }
    }
    renderWishWall();
    if (forceRefresh) {
      showToast(isQuota ? "โควตาเข้าชมวันนี้เต็มชั่วคราว รีเซ็ต ~15:00 น. น้า 💛" : "รีเฟรชไม่สำเร็จ ลองใหม่อีกครั้ง", 2600);
    }
  } finally {
    if (refreshWishesBtn) refreshWishesBtn.disabled = false;
  }
}

if (refreshWishesBtn) {
  refreshWishesBtn.addEventListener("click", () => fetchWishes(true));
}

function formatThaiDate(value) {
  const ms = toMillis(value);
  if (!ms) return "";
  try {
    return new Intl.DateTimeFormat("th-TH", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(ms));
  } catch {
    return "";
  }
}

function renderWishWall() {
  if (!wishBoard) return;
  if (wishCount) wishCount.textContent = String(wishes.length);
  const reactedMap = getLocalReactedMap();
  wishBoard.innerHTML = "";

  const reactionDefs = [
    { key: "heart", emoji: "❤️" },
    { key: "duck", emoji: "🐣" },
    { key: "cake", emoji: "🎂" }
  ];

  wishes.forEach((wish) => {
    const item = document.createElement("article");
    item.className = "wall-item";
    const wishId = String(wish.id || "");
    const tilt = typeof wish.tilt === "number" ? wish.tilt : ((wishId.length % 5) - 2) * 0.9;
    item.style.setProperty("--tilt", `${tilt}deg`);

    const card = document.createElement("div");
    card.className = [
      "wish-card",
      "wall-card",
      `paper-${wish.paper || "butter"}`,
      `washi-${wish.washi || "butter"}`,
      `font-${wish.font || "mali"}`,
      `align-${wish.align || "center"}`,
      `size-${wish.size || "md"}`
    ].join(" ");

    const washi = document.createElement("div");
    washi.className = "washi-tape";
    card.appendChild(washi);

    const inner = document.createElement("div");
    inner.className = "card-inner";
    const mini = document.createElement("div");
    mini.className = "card-header-mini";
    mini.textContent = "🎂 21st Birthday";
    const msg = document.createElement("div");
    msg.className = "card-message";
    msg.style.color = wish.color || "#2E2522";
    msg.textContent = wish.message || "";
    const from = document.createElement("div");
    from.className = "card-from";
    from.style.color = wish.color || "#2E2522";
    from.textContent = `— จาก ${wish.sender || "ไม่ระบุชื่อ"}`;
    inner.append(mini, msg, from);
    card.appendChild(inner);

    const layer = document.createElement("div");
    layer.className = "sticker-layer";
    const stickers = Array.isArray(wish.stickers) ? wish.stickers : [];
    stickers.forEach((s) => {
      if (!s || !s.emoji) return;
      const sp = document.createElement("span");
      sp.className = "placed-sticker";
      sp.textContent = s.emoji;
      sp.style.left = `${s.x ?? 50}%`;
      sp.style.top = `${s.y ?? 50}%`;
      sp.style.setProperty("--rot", `${s.rot || 0}deg`);
      layer.appendChild(sp);
    });
    card.appendChild(layer);
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `เปิดอ่านการ์ดจาก ${wish.sender || "ไม่ระบุชื่อ"}`);
    const wishIndex = wishes.indexOf(wish);
    card.addEventListener("click", () => openWishModal(wishIndex, false));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openWishModal(wishIndex, false);
      }
    });

    // Reaction Bar
    const bar = document.createElement("div");
    bar.className = "reaction-bar";
    const rGroup = document.createElement("div");
    rGroup.className = "reaction-group";

    reactionDefs.forEach((def) => {
      const rKey = `${wish.id}:${def.key}`;
      const isReacted = Boolean(reactedMap[rKey]);
      const count = (wish.reactions && wish.reactions[def.key]) || 0;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "react-btn" + (isReacted ? " is-reacted" : "");
      btn.textContent = `${def.emoji} ${count}`;
      btn.setAttribute("aria-label", `ส่งรีแอคชัน ${def.emoji}`);
      btn.addEventListener("click", () => handleReaction(wish.id, def.key));
      rGroup.appendChild(btn);
    });

    const dateEl = document.createElement("span");
    dateEl.className = "wish-date";
    dateEl.textContent = wish.createdAt ? formatThaiDate(wish.createdAt) : "";

    bar.append(rGroup, dateEl);
    item.append(card, bar);
    wishBoard.appendChild(item);
  });

  if (typeof renderModalReactions === "function" && wishModal && !wishModal.hidden && currentModalIndex >= 0) {
    renderModalReactions();
  }
}

async function handleReaction(wishId, key) {
  const wish = wishes.find((w) => w.id === wishId);
  if (!wish) return;
  if (!wish.reactions) wish.reactions = { heart: 0, duck: 0, cake: 0 };

  const map = getLocalReactedMap();
  const rKey = `${wishId}:${key}`;
  const delta = map[rKey] ? -1 : 1;

  if (map[rKey]) delete map[rKey];
  else map[rKey] = true;
  saveLocalReactedMap(map);

  wish.reactions[key] = Math.max(0, (wish.reactions[key] || 0) + delta);
  renderWishWall();

  if (firestoreDb) {
    writeFirestoreCache(wishes);
    if (!wishId.startsWith("sample-")) {
      try {
        await firestoreDb
          .collection(FIRESTORE_COLLECTION)
          .doc(wishId)
          .update({
            [`reactions.${key}`]: window.firebase.firestore.FieldValue.increment(delta)
          });
      } catch (err) {
        console.warn("อัปเดตรีแอคชันบน Firestore ไม่สำเร็จ:", err);
      }
    }
  } else {
    saveLocalWishes(wishes);
  }
}

// Submit Card to Wish Wall
if (submitCardBtn) {
  submitCardBtn.addEventListener("click", async () => {
    const rawMsg = messageInput ? messageInput.value.trim() : "";
    if (!rawMsg) {
      showToast("เขียนคำอวยพรให้น้องซิมก่อนส่งน้า 💌");
      if (messageInput) messageInput.focus();
      return;
    }

    const newWish = {
      sender: (senderInput && senderInput.value.trim()) || "พี่แชทไม่ระบุชื่อ",
      message: rawMsg,
      paper: editorState.paper,
      washi: editorState.washi,
      font: editorState.font,
      color: editorState.color,
      align: editorState.align,
      size: editorState.size,
      stickers: editorState.stickers.map(({ emoji, x, y, rot }) => ({ emoji, x, y, rot })),
      reactions: { heart: 1, duck: 0, cake: 0 },
      createdAt: Date.now(),
      tilt: Number((-2 + Math.random() * 4).toFixed(2))
    };

    submitCardBtn.disabled = true;

    if (firestoreDb) {
      try {
        const docRef = await firestoreDb.collection(FIRESTORE_COLLECTION).add(newWish);
        const savedWish = { ...newWish, id: docRef.id };
        const cleanCurrent = wishes.filter((w) => !String(w.id || "").startsWith("sample-"));
        wishes = [savedWish, ...cleanCurrent];
        writeFirestoreCache(wishes);
        renderWishWall();
      } catch (err) {
        console.warn("บันทึก Firestore ไม่สำเร็จ จะเก็บใน localStorage แทน:", err);
        const localWish = { id: `wish-${Date.now()}`, ...newWish };
        wishes = [localWish, ...wishes];
        saveLocalWishes(wishes);
        renderWishWall();
      }
    } else {
      const localWish = { id: `wish-${Date.now()}`, ...newWish };
      wishes = [localWish, ...wishes];
      saveLocalWishes(wishes);
      renderWishWall();
    }

    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 75);
    showToast("ส่งการ์ดขึ้นบอร์ดเรียบร้อยแล้ว! 💌🎉", 2400);

    // เคลียร์ช่องข้อความและสติ๊กเกอร์เล็กน้อยพร้อมแต่งใบใหม่
    if (messageInput) messageInput.value = "";
    editorState.stickers = [];
    selectedStickerId = null;
    updateTextPreview();
    renderEditorStickers();

    submitCardBtn.disabled = false;
    const wall = document.getElementById("wishWall");
    if (wall) wall.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* =====================================================================
   Part 3B: Random Card Popup / Spotlight Mode (ไม่ลบการ์ดออกจาก Wish Wall)
   ===================================================================== */
const randomWishBtn = document.getElementById("randomWishBtn");
const wishModal = document.getElementById("wishModal");
const wishModalBackdrop = document.getElementById("wishModalBackdrop");
const wishModalClose = document.getElementById("wishModalClose");
const wishModalCounter = document.getElementById("wishModalCounter");
const wishModalStage = document.getElementById("wishModalStage");
const wishModalReactions = document.getElementById("wishModalReactions");
const wishModalPrev = document.getElementById("wishModalPrev");
const wishModalRandom = document.getElementById("wishModalRandom");
const wishModalNext = document.getElementById("wishModalNext");

let currentModalIndex = -1;
const seenRandomIds = new Set();

function renderModalReactions() {
  if (!wishModalReactions) return;
  const wish = wishes[currentModalIndex];
  if (!wish) return;
  const reactedMap = getLocalReactedMap();
  const reactionDefs = [
    { key: "heart", emoji: "❤️" },
    { key: "duck", emoji: "🐣" },
    { key: "cake", emoji: "🎂" }
  ];

  wishModalReactions.innerHTML = "";
  const rGroup = document.createElement("div");
  rGroup.className = "reaction-group";

  reactionDefs.forEach((def) => {
    const rKey = `${wish.id}:${def.key}`;
    const isReacted = Boolean(reactedMap[rKey]);
    const count = (wish.reactions && wish.reactions[def.key]) || 0;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "react-btn" + (isReacted ? " is-reacted" : "");
    btn.textContent = `${def.emoji} ${count}`;
    btn.setAttribute("aria-label", `ส่งรีแอคชัน ${def.emoji}`);
    btn.addEventListener("click", () => handleReaction(wish.id, def.key));
    rGroup.appendChild(btn);
  });

  const dateEl = document.createElement("span");
  dateEl.className = "wish-date";
  dateEl.textContent = wish.createdAt ? formatThaiDate(wish.createdAt) : "";
  wishModalReactions.append(rGroup, dateEl);
}

function openWishModal(index, fireConfetti = false) {
  if (!wishModal || !wishModalStage || !wishes.length) {
    showToast("ยังไม่มีการ์ดให้เปิดอ่านเลยน้า 💌");
    return;
  }

  const total = wishes.length;
  currentModalIndex = ((index % total) + total) % total;
  const wish = wishes[currentModalIndex];
  if (wish && wish.id != null) {
    seenRandomIds.add(String(wish.id));
  }

  if (wishModalCounter) {
    wishModalCounter.textContent = `ใบที่ ${currentModalIndex + 1} / ${total}`;
  }

  const card = document.createElement("div");
  card.className = [
    "wish-card",
    "modal-wish-card",
    `paper-${wish.paper || "butter"}`,
    `washi-${wish.washi || "butter"}`,
    `font-${wish.font || "mali"}`,
    `align-${wish.align || "center"}`,
    `size-${wish.size || "md"}`
  ].join(" ");

  const washi = document.createElement("div");
  washi.className = "washi-tape";
  card.appendChild(washi);

  const inner = document.createElement("div");
  inner.className = "card-inner";
  const mini = document.createElement("div");
  mini.className = "card-header-mini";
  mini.textContent = "🎂 21st Birthday • Sim Xers";
  const msg = document.createElement("div");
  msg.className = "card-message";
  msg.style.color = wish.color || "#2E2522";
  msg.textContent = wish.message || "";
  const from = document.createElement("div");
  from.className = "card-from";
  from.style.color = wish.color || "#2E2522";
  from.textContent = `— จาก ${wish.sender || "ไม่ระบุชื่อ"}`;
  inner.append(mini, msg, from);
  card.appendChild(inner);

  const layer = document.createElement("div");
  layer.className = "sticker-layer";
  const stickers = Array.isArray(wish.stickers) ? wish.stickers : [];
  stickers.forEach((s) => {
    if (!s || !s.emoji) return;
    const sp = document.createElement("span");
    sp.className = "placed-sticker";
    sp.textContent = s.emoji;
    sp.style.left = `${s.x ?? 50}%`;
    sp.style.top = `${s.y ?? 50}%`;
    sp.style.setProperty("--rot", `${s.rot || 0}deg`);
    layer.appendChild(sp);
  });
  card.appendChild(layer);

  wishModalStage.innerHTML = "";
  wishModalStage.appendChild(card);
  renderModalReactions();

  wishModal.hidden = false;
  document.body.classList.add("modal-open");

  if (fireConfetti) {
    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 38);
  }
}

let shuffleTimer = null;
let isShuffling = false;

function cancelShuffle() {
  window.clearTimeout(shuffleTimer);
  shuffleTimer = null;
  isShuffling = false;
  if (wishModalRandom) wishModalRandom.disabled = false;
  if (wishModalPrev) wishModalPrev.disabled = false;
  if (wishModalNext) wishModalNext.disabled = false;
}

function renderShuffleCard(sampleWish, stepIndex) {
  if (!wishModalStage) return;
  const emojis = ["🎲", "🐣", "💌", "🎂", "✨", "🍎", "🎁"];
  const card = document.createElement("div");
  card.className = [
    "wish-card",
    "modal-wish-card",
    "is-shuffling",
    `paper-${sampleWish.paper || "butter"}`,
    `washi-${sampleWish.washi || "butter"}`
  ].join(" ");

  const washi = document.createElement("div");
  washi.className = "washi-tape";
  card.appendChild(washi);

  const box = document.createElement("div");
  box.className = "shuffle-content";
  const em = document.createElement("span");
  em.className = "shuffle-emoji";
  em.textContent = emojis[stepIndex % emojis.length];
  const lbl = document.createElement("span");
  lbl.className = "shuffle-label";
  lbl.textContent = "กำลังสุ่มการ์ด...";
  const name = document.createElement("span");
  name.className = "shuffle-name";
  name.textContent = `จาก ${sampleWish.sender || "ไม่ระบุชื่อ"}`;

  box.append(em, lbl, name);
  card.appendChild(box);

  wishModalStage.innerHTML = "";
  wishModalStage.appendChild(card);
}

function openRandomWish() {
  if (isShuffling) return;
  if (!wishes.length) {
    showToast("ยังไม่มีการ์ดให้สุ่มเลยน้า 💌");
    return;
  }

  let candidates = wishes
    .map((w, idx) => ({ w, idx }))
    .filter(({ w }) => !seenRandomIds.has(String(w.id)));

  if (candidates.length === 0) {
    seenRandomIds.clear();
    if (wishes.length > 1) {
      showToast("สุ่มครบทุกใบแล้ว! เริ่มวนรอบใหม่ 🎉", 2000);
      candidates = wishes
        .map((w, idx) => ({ w, idx }))
        .filter(({ idx }) => idx !== currentModalIndex);
    } else {
      candidates = wishes.map((w, idx) => ({ w, idx }));
    }
  }

  const pick = candidates[Math.floor(Math.random() * candidates.length)];

  // ถ้ามีแค่ 1 ใบ หรือผู้ใช้ปิด animation ให้เปิดเลย
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (wishes.length < 2 || reduceMotion || !wishModal || !wishModalStage) {
    openWishModal(pick.idx, true);
    return;
  }

  isShuffling = true;
  wishModal.hidden = false;
  document.body.classList.add("modal-open");
  if (wishModalCounter) wishModalCounter.textContent = "🎲 กำลังสุ่ม...";
  if (wishModalReactions) wishModalReactions.innerHTML = "";
  if (wishModalRandom) wishModalRandom.disabled = true;
  if (wishModalPrev) wishModalPrev.disabled = true;
  if (wishModalNext) wishModalNext.disabled = true;

  // จังหวะหมุนช้าลงเรื่อยๆ เพิ่มความลุ้น ~1.25 วินาที
  const delays = [65, 65, 70, 75, 85, 95, 115, 140, 175, 220];
  let step = 0;

  function tick() {
    if (step >= delays.length) {
      cancelShuffle();
      openWishModal(pick.idx, true);
      return;
    }
    const randomPreview = wishes[Math.floor(Math.random() * wishes.length)];
    renderShuffleCard(randomPreview, step);
    const wait = delays[step];
    step += 1;
    shuffleTimer = window.setTimeout(tick, wait);
  }

  tick();
}

function closeWishModal() {
  cancelShuffle();
  if (!wishModal) return;
  wishModal.hidden = true;
  document.body.classList.remove("modal-open");
}

if (randomWishBtn) randomWishBtn.addEventListener("click", openRandomWish);
if (wishModalRandom) wishModalRandom.addEventListener("click", openRandomWish);
if (wishModalPrev) wishModalPrev.addEventListener("click", () => { cancelShuffle(); openWishModal(currentModalIndex - 1, false); });
if (wishModalNext) wishModalNext.addEventListener("click", () => { cancelShuffle(); openWishModal(currentModalIndex + 1, false); });
if (wishModalClose) wishModalClose.addEventListener("click", closeWishModal);
if (wishModalBackdrop) wishModalBackdrop.addEventListener("click", closeWishModal);

window.addEventListener("keydown", (e) => {
  if (!wishModal || wishModal.hidden) return;
  if (e.key === "Escape") closeWishModal();
  else if (isShuffling) return;
  else if (e.key === "ArrowLeft") openWishModal(currentModalIndex - 1, false);
  else if (e.key === "ArrowRight") openWishModal(currentModalIndex + 1, false);
});

/* Initial Render */
applyEditorStyleClasses();
updateTextPreview();
renderEditorStickers();
fetchWishes();
