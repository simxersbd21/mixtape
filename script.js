/* =====================================================================
   Sim's 21st Mixtape & Secret Letters (VIP Friends & Streamers Edition)
   ===================================================================== */

/* =====================================================================
   [การตั้งค่าหลัก]
   1. SECRET_PASSCODE: รหัสผ่านสำหรับเข้าหน้าฟอร์มเขียนจดหมาย (แก้ตรงนี้ได้เลย)
   2. ใช้โปรเจกต์ Firebase "simxers-bd21" เดียวกัน แต่แยกคอลเลกชันเป็น
      "simxers_bd21_friends" เพื่อไม่ให้ปนกับบอร์ดพี่แชท 200+ ใบ
      (อย่าลืมเพิ่ม Rules ของ simxers_bd21_friends ตาม README.md!)
   ===================================================================== */
const SECRET_PASSCODE = "sim21";
const PASSCODE_SESSION_KEY = "simxers_bd21_friends_unlocked";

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

let firestoreDb = null;
if (window.firebase && typeof window.firebase.initializeApp === "function") {
  try {
    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(firebaseConfig);
    }
    firestoreDb = window.firebase.firestore();
  } catch (err) {
    console.warn("เชื่อมต่อ Firebase ไม่สำเร็จ จะใช้ข้อมูลในเครื่องชั่วคราว:", err);
  }
}

const LOCAL_KEY = "simxers_bd21_friends_local_v1";
const CACHE_KEY = "simxers_bd21_friends_cache_v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

/* ตัวอย่างจดหมาย 2 ฉบับ (Aefsuki & Justxers) */
const SAMPLE_LETTERS = [
  {
    id: "sample-aefsuki",
    sender: "Aefsuki",
    tag: "เพื่อนร่วมสตรีม",
    socialUrl: "",
    seal: "🐣",
    paper: "butter",
    font: "mali",
    message:
      "สุขสันต์วันเกิดอายุครบ 21 ปีนะซิม!\n\n" +
      "ดีใจมากๆ เลยที่ได้มารู้จักและได้อยู่สตรีมด้วยกัน ขอให้ปีที่ 21 นี้เป็นปีที่ซิมยิ้มเยอะๆ กินอิ่มนอนหลับ มีแรงทำสิ่งที่ตัวเองรักแบบไม่ต้องกดดันตัวเองมากไปนะ\n\n" +
      "แนบเพลง \"ระหว่างทาง (Good Time)\" ไว้ให้ด้วย เวลาเหนื่อยๆ อย่าลืมกลับมาเปิดฟังแล้วจำไว้ว่าระหว่างทางยังมีพวกเราคอยอยู่ข้างๆ เสมอเลย 💛",
    song: {
      videoId: "UmfZEAvsYVE",
      url: "https://www.youtube.com/watch?v=UmfZEAvsYVE",
      title: "ระหว่างทาง (Good Time) Ost.Good Old Days ร้านซื้อขายความทรงจำ - BRIGHT x Thanaerng",
      author: "GMMTV RECORDS",
      thumb: "https://i.ytimg.com/vi/UmfZEAvsYVE/hqdefault.jpg"
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
    tilt: -1.4
  },
  {
    id: "sample-justxers",
    sender: "Justxers",
    tag: "แก๊งสตรีมสายชิล",
    socialUrl: "",
    seal: "🍎",
    paper: "notebook",
    font: "itim",
    message:
      "HBD 21 ขวบคับน้องซิม 🎂\n\n" +
      "โตขึ้นอีกหนึ่งปีแล้วนะ ขอบคุณที่เป็นพลังบวกและเสียงหัวเราะให้กับทุกคนในแก๊งตลอดมาเลย บางทีอาจจะมีวันเหนื่อยบ้าง แต่น้องเก่งกว่าที่ตัวเองคิดเยอะมากนะรู้ตัวไว้ด้วย\n\n" +
      "ขอให้ทุกก้าวข้างหน้าสนุก สุขภาพแข็งแรง ปังๆ ในทุกอย่างที่ตั้งใจทำ ปีหน้ามาสร้างความทรงจำดีๆ ด้วยกันอีกเยอะๆ น้า 💛🐣",
    song: null,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    tilt: 1.5
  }
];

/* =====================================================================
   Helpers: Toast, Safe URL, Date, YouTube Parser
   ===================================================================== */
const toastEl = document.getElementById("toast");
const toastTextEl = document.getElementById("toastText");
let toastTimer = null;

function showToast(msg, ms = 2000) {
  if (!toastEl || !toastTextEl) return;
  toastTextEl.textContent = msg;
  toastEl.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), ms);
}

function sanitizeHttpUrl(raw) {
  if (!raw) return "";
  try {
    const parsed = new URL(String(raw).trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch {
    return "";
  }
}

function toMillis(val) {
  if (!val) return 0;
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (typeof val.toMillis === "function") return val.toMillis();
  if (typeof val.seconds === "number") return val.seconds * 1000;
  const p = Date.parse(String(val));
  return Number.isFinite(p) ? p : 0;
}

function formatThaiDate(val) {
  const ms = toMillis(val);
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

function formatShortTime(ms) {
  try {
    return new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit" }).format(new Date(ms));
  } catch {
    return "";
  }
}

const YT_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const YT_HOSTS = new Set([
  "youtu.be",
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com"
]);

function extractYouTubeId(input) {
  if (!input) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  if (YT_ID_REGEX.test(raw)) return raw;

  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    if (!YT_HOSTS.has(host)) return null;

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0] || "";
      return YT_ID_REGEX.test(id) ? id : null;
    }

    const vParam = parsed.searchParams.get("v");
    if (vParam && YT_ID_REGEX.test(vParam)) return vParam;

    const segments = parsed.pathname.split("/").filter(Boolean);
    const prefixIndex = segments.findIndex((seg) =>
      ["embed", "shorts", "live", "v", "e"].includes(seg)
    );
    if (prefixIndex !== -1 && YT_ID_REGEX.test(segments[prefixIndex + 1] || "")) {
      return segments[prefixIndex + 1];
    }
  } catch {}

  const fallbackMatch = raw.match(
    /(?:youtu\.be\/|(?:m\.|music\.|www\.)?youtube(?:-nocookie)?\.com\/(?:watch\?.*?v=|embed\/|shorts\/|live\/|v\/|e\/))([A-Za-z0-9_-]{11})/i
  );
  return fallbackMatch && fallbackMatch[1] ? fallbackMatch[1] : null;
}

async function fetchYouTubeMeta(videoId, timeoutMs = 5000) {
  const cleanId = extractYouTubeId(videoId);
  const watchUrl = `https://www.youtube.com/watch?v=${cleanId || videoId}`;
  const fallback = {
    videoId: cleanId || videoId,
    url: watchUrl,
    title: `YouTube Track (${cleanId || videoId})`,
    author: "YouTube",
    thumb: `https://i.ytimg.com/vi/${cleanId || videoId}/hqdefault.jpg`
  };

  if (!cleanId) return fallback;

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
    const res = await fetch(oembedUrl, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return fallback;

    const data = await res.json();
    const safeThumb = sanitizeHttpUrl(data.thumbnail_url) || fallback.thumb;

    return {
      videoId: cleanId,
      url: watchUrl,
      title: String(data.title || fallback.title).trim(),
      author: String(data.author_name || fallback.author).trim(),
      thumb: safeThumb
    };
  } catch {
    return fallback;
  } finally {
    if (timer) window.clearTimeout(timer);
  }
}

/* =====================================================================
   Copy Link Button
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
      try { await navigator.clipboard.writeText(url); copied = true; } catch { copied = false; }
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
   Confetti Engine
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

function launchConfetti(x = window.innerWidth / 2, y = window.innerHeight * 0.35, count = 48) {
  if (!confettiCtx) return;
  const colors = ["#FFD94A", "#FFF3B0", "#C93A3A", "#FFA987", "#FFE5EC", "#90CDF4"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.8 + Math.random() * 6.5;
    confettiParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3.5,
      size: 6 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 14,
      g: 0.16 + Math.random() * 0.06,
      alpha: 1
    });
  }
  if (!confettiRaf) tickConfetti();
}

function tickConfetti() {
  if (!confettiCtx) return;
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles = confettiParticles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.g;
    p.rot += p.vr;
    p.alpha -= 0.01;
    if (p.alpha <= 0 || p.y > confettiCanvas.height + 30) return false;
    confettiCtx.save();
    confettiCtx.globalAlpha = p.alpha;
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rot * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
    confettiCtx.restore();
    return true;
  });
  confettiRaf = confettiParticles.length ? window.requestAnimationFrame(tickConfetti) : null;
}

/* =====================================================================
   Data Layer: Firestore (Quota-safe .get() + 5-min cache) + Fallback
   ===================================================================== */
const statusBadge = document.getElementById("statusBadge");
const refreshBtn = document.getElementById("refreshBtn");
const backupBtn = document.getElementById("backupBtn");
const letterCountEl = document.getElementById("letterCount");
const songCountEl = document.getElementById("songCount");

let letters = [];
let playlist = [];
let currentTrackIndex = -1;
let isPlayingSong = false;

function readCache() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    return parsed && Array.isArray(parsed.items) && parsed.items.length ? parsed : null;
  } catch { return null; }
}

function writeCache(items) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ updatedAt: Date.now(), items }));
  } catch {}
}

function loadLocalFallback() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || "null");
    if (Array.isArray(raw) && raw.length) return raw;
  } catch {}
  return SAMPLE_LETTERS.slice();
}

function saveLocalFallback(items) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(items)); } catch {}
}

function rebuildPlaylist() {
  playlist = [];
  letters.forEach((lt, letterIdx) => {
    if (lt.song && lt.song.videoId) {
      playlist.push({
        letterIdx,
        letterId: lt.id,
        sender: lt.sender || "ไม่ระบุชื่อ",
        ...lt.song
      });
    }
  });
  if (songCountEl) songCountEl.textContent = String(playlist.length);
  renderTracklist();
}

async function fetchLetters(force = false) {
  if (!firestoreDb) {
    letters = loadLocalFallback();
    if (statusBadge) statusBadge.textContent = "โหมดในเครื่อง (localStorage)";
    syncViews();
    return;
  }

  const cached = readCache();
  if (cached) {
    letters = cached.items;
    syncViews();
    if (!force && Date.now() - cached.updatedAt < CACHE_TTL_MS) {
      if (statusBadge) statusBadge.textContent = `🟢 ออนไลน์ (ซิงก์ล่าสุด ${formatShortTime(cached.updatedAt)})`;
      return;
    }
  }

  if (refreshBtn) refreshBtn.disabled = true;
  try {
    const snap = await firestoreDb.collection(FIRESTORE_COLLECTION).get();
    if (snap.empty) {
      letters = SAMPLE_LETTERS.slice();
      if (statusBadge) statusBadge.textContent = "🟢 ออนไลน์พร้อมรับจดหมายฉบับแรก";
    } else {
      letters = snap.docs
        .map((doc) => ({ ...doc.data(), id: doc.id }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      writeCache(letters);
      if (statusBadge) statusBadge.textContent = `🟢 ออนไลน์ (อัปเดต ${formatShortTime(Date.now())})`;
    }
    syncViews();
    if (force) showToast("อัปเดตจดหมายล่าสุดแล้ว! 💌", 1800);
  } catch (err) {
    console.warn("ดึงจดหมายจาก Firestore ไม่สำเร็จ:", err);
    if (cached) {
      letters = cached.items;
      if (statusBadge) statusBadge.textContent = "⏳ แสดงจดหมายที่แคชไว้ล่าสุด";
    } else {
      letters = loadLocalFallback();
      if (statusBadge) statusBadge.textContent = "⚠️ เช็ก Firestore Rules ของ simxers_bd21_friends";
    }
    syncViews();
    if (force) showToast("รีเฟรชไม่สำเร็จ ลองเช็กการเชื่อมต่อหรือ Rules น้า", 2400);
  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

function syncViews() {
  if (letterCountEl) letterCountEl.textContent = String(letters.length);
  rebuildPlaylist();
  renderEnvelopes();
}

if (refreshBtn) refreshBtn.addEventListener("click", () => fetchLetters(true));

if (backupBtn) {
  backupBtn.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(letters, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "simxers-21-friends-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast(`สำรองจดหมาย ${letters.length} ฉบับเป็น .json แล้ว! 💾`, 2200);
  });
}

/* =====================================================================
   Mixtape Player & Floating Audio Embed
   ===================================================================== */
const heroVinyl = document.getElementById("heroVinyl");
const mixtapeNowText = document.getElementById("mixtapeNowText");
const playMixtapeBtn = document.getElementById("playMixtapeBtn");
const prevTrackBtn = document.getElementById("prevTrackBtn");
const nextTrackBtn = document.getElementById("nextTrackBtn");
const toggleTracklistBtn = document.getElementById("toggleTracklistBtn");
const tracklistWrap = document.getElementById("tracklistWrap");

const floatingPlayer = document.getElementById("floatingPlayer");
const fpTitle = document.getElementById("fpTitle");
const fpSub = document.getElementById("fpSub");
const fpFrameWrap = document.getElementById("fpFrameWrap");
const fpMinimizeBtn = document.getElementById("fpMinimizeBtn");
const fpStopBtn = document.getElementById("fpStopBtn");
const fpReopenPill = document.getElementById("fpReopenPill");
const fpReopenText = document.getElementById("fpReopenText");

function setSpinState(active) {
  if (heroVinyl) heroVinyl.classList.toggle("is-spinning", active);
  const fpVinyl = floatingPlayer ? floatingPlayer.querySelector(".fp-vinyl
