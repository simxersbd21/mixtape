/* =====================================================================
   Sim's 21st Mixtape & Secret Letters — GRAND CELEBRATION EDITION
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

const LOCAL_KEY = "simxers_bd21_friends_local_v2";
const CACHE_KEY = "simxers_bd21_friends_cache_v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

/* ตัวอย่างจดหมาย 2 ฉบับ (Aefsuki & Justxers) */
const SAMPLE_LETTERS = [
  {
    id: "sample-aefsuki",
    sender: "Aefsuki",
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

const REDUCE_MOTION =
  Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/* =====================================================================
   Helpers: Toast, Dates, YouTube Parser
   ===================================================================== */
const toastEl = document.getElementById("toast");
const toastTextEl = document.getElementById("toastText");
let toastTimer = null;

function showToast(msg, ms = 2100) {
  if (!toastEl || !toastTextEl) return;
  toastTextEl.textContent = msg;
  toastEl.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), ms);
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

function extractYouTubeId(input) {
  if (!input) return null;
  const str = String(input).trim();
  const patterns = [
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/
  ];
  for (const rx of patterns) {
    const m = str.match(rx);
    if (m && m[1]) return m[1];
  }
  return null;
}

async function fetchYouTubeMeta(videoId) {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const fallback = {
    videoId,
    url: watchUrl,
    title: `YouTube Track (${videoId})`,
    author: "YouTube",
    thumb: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
  };
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
    const res = await fetch(oembedUrl);
    if (!res.ok) return fallback;
    const data = await res.json();
    return {
      videoId,
      url: watchUrl,
      title: data.title || fallback.title,
      author: data.author_name || "YouTube",
      thumb: data.thumbnail_url || fallback.thumb
    };
  } catch {
    return fallback;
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
   GRAND Fireworks & Confetti Engine
   ===================================================================== */
const confettiCanvas = document.getElementById("confettiCanvas");
const confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
let particles = [];
let fxRaf = null;

function resizeConfetti() {
  if (!confettiCanvas) return;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfetti);
resizeConfetti();

const FX_COLORS = ["#FFD94A", "#FFF3A1", "#D94B4B", "#FF9E80", "#FFE5EC", "#9BD0FF", "#FFAD60", "#FFFFFF"];

function launchConfetti(x = window.innerWidth / 2, y = window.innerHeight * 0.35, count = 52) {
  if (!confettiCtx || REDUCE_MOTION) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    particles.push({
      kind: Math.random() > 0.3 ? "rect" : "circle",
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (3 + Math.random() * 3),
      size: 6 + Math.random() * 6,
      color: FX_COLORS[Math.floor(Math.random() * FX_COLORS.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 16,
      g: 0.14 + Math.random() * 0.08,
      alpha: 1,
      decay: 0.008 + Math.random() * 0.005
    });
  }
  if (!fxRaf) tickFx();
}

function launchFireworkBurst(x, y, count = 46) {
  if (!confettiCtx || REDUCE_MOTION) return;
  const baseColor = FX_COLORS[Math.floor(Math.random() * FX_COLORS.length)];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
    const speed = 3.2 + Math.random() * 5.8;
    particles.push({
      kind: "spark",
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3.5 + Math.random() * 3,
      color: i % 3 === 0 ? "#FFD94A" : baseColor,
      rot: 0,
      vr: 0,
      g: 0.06,
      alpha: 1,
      decay: 0.013 + Math.random() * 0.008
    });
  }
  if (!fxRaf) tickFx();
}

function fireGrandFireworks() {
  if (REDUCE_MOTION) {
    showToast("Happy 21st Birthday, Sim Xers! 🎆🎂", 2600);
    return;
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const spots = [
    [w * 0.22, h * 0.28, 0],
    [w * 0.78, h * 0.26, 220],
    [w * 0.5, h * 0.22, 420],
    [w * 0.34, h * 0.42, 680],
    [w * 0.68, h * 0.38, 860]
  ];
  spots.forEach(([x, y, delay]) => {
    window.setTimeout(() => {
      launchFireworkBurst(x, y, 48);
      launchConfetti(x, y, 28);
    }, delay);
  });
  showToast("Happy 21st Birthday Sim Xers!! 🎆🎉🐣", 2800);
}

function tickFx() {
  if (!confettiCtx) return;
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles = particles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.g;
    p.vx *= 0.985;
    p.rot += p.vr;
    p.alpha -= p.decay;
    if (p.alpha <= 0 || p.y > confettiCanvas.height + 40) return false;

    confettiCtx.save();
    confettiCtx.globalAlpha = p.alpha;
    confettiCtx.translate(p.x, p.y);
    confettiCtx.fillStyle = p.color;

    if (p.kind === "spark") {
      confettiCtx.shadowBlur = 10;
      confettiCtx.shadowColor = p.color;
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, p.size, 0, Math.PI * 2);
      confettiCtx.fill();
    } else if (p.kind === "circle") {
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
      confettiCtx.fill();
    } else {
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
    }
    confettiCtx.restore();
    return true;
  });
  fxRaf = particles.length ? window.requestAnimationFrame(tickFx) : null;
}

const fireworksBtn = document.getElementById("fireworksBtn");
if (fireworksBtn) {
  fireworksBtn.addEventListener("click", fireGrandFireworks);
}

/* =====================================================================
   Poppable Floating Pastel Balloons
   ===================================================================== */
const balloonLayer = document.getElementById("balloonLayer");
const BALLOON_COLORS = [
  "radial-gradient(circle at 35% 30%, #fff3a1 0%, #ffd94a 65%, #e5a800 100%)",
  "radial-gradient(circle at 35% 30%, #ffd9d9 0%, #e45c5c 68%, #b32f2f 100%)",
  "radial-gradient(circle at 35% 30%, #fff1e6 0%, #ffbe94 68%, #e08d58 100%)",
  "radial-gradient(circle at 35% 30%, #fffdf7 0%, #fff0c2 68%, #e0c36e 100%)",
  "radial-gradient(circle at 35% 30%, #e8f5ff 0%, #9bd0ff 68%, #5998d6 100%)"
];
const POP_WORDS = ["POP! 🎉", "HBD! 🎂", "21st! ✨", "ก๊าบ! 🐣", "LOVE! 💛"];

function showPopWord(x, y) {
  const el = document.createElement("span");
  el.className = "pop-word";
  el.textContent = POP_WORDS[Math.floor(Math.random() * POP_WORDS.length)];
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 900);
}

function spawnBalloon() {
  if (!balloonLayer || REDUCE_MOTION) return;
  if (balloonLayer.childElementCount >= 6) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "party-balloon";
  btn.setAttribute("aria-label", "กดจิ้มลูกโป่ง");

  // ลอยชิดขอบซ้ายหรือขวา ไม่บังข้อความตรงกลาง
  const sideLeft = Math.random() > 0.5;
  const xPct = sideLeft ? 2 + Math.random() * 11 : 87 + Math.random() * 9;
  btn.style.left = `${xPct}%`;
  btn.style.setProperty("--b-color", BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)]);
  btn.style.setProperty("--b-dur", `${15 + Math.random() * 9}s`);

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    btn.remove();
    launchConfetti(cx, cy, 32);
    launchFireworkBurst(cx, cy, 20);
    showPopWord(cx, cy);
  });

  btn.addEventListener("animationend", () => btn.remove());
  balloonLayer.appendChild(btn);
}

if (!REDUCE_MOTION) {
  spawnBalloon();
  window.setTimeout(spawnBalloon, 1800);
  window.setInterval(spawnBalloon, 3600);
}

/* Tap Sparkles anywhere on open background */
document.addEventListener("pointerdown", (e) => {
  if (REDUCE_MOTION) return;
  if (e.target.closest("button, a, input, textarea, .modal-dialog, .floating-player")) return;
  const icons = ["✨", "💛", "🐣", "♪", "🍎"];
  for (let i = 0; i < 4; i++) {
    const sp = document.createElement("span");
    sp.className = "tap-sparkle";
    sp.textContent = icons[Math.floor(Math.random() * icons.length)];
    sp.style.left = `${e.clientX}px`;
    sp.style.top = `${e.clientY}px`;
    const ang = (Math.PI * 2 * i) / 4 + Math.random() * 0.6;
    const dist = 26 + Math.random() * 28;
    sp.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    sp.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
    document.body.appendChild(sp);
    window.setTimeout(() => sp.remove(), 750);
  }
});

/* =====================================================================
   Data Layer: Firestore (Quota-safe .get() + 5-min cache) + Fallback
   ===================================================================== */
const statusBadge = document.getElementById("statusBadge");
const refreshBtn = document.getElementById("refreshBtn");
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
      if (statusBadge) statusBadge.textContent = "⏳ โควตาวันนี้เต็มชั่วคราว (รีเซ็ต ~15:00 น.)";
    }
    syncViews();
    if (force) showToast("รีเฟรชไม่สำเร็จ ลองใหม่อีกครั้งหลัง ~15:00 น.", 2600);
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

/* =====================================================================
   Mixtape Player & Equalizer Bars
   ===================================================================== */
const heroVinyl = document.getElementById("heroVinyl");
const heroEqBars = document.getElementById("heroEqBars");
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
  if (heroEqBars) heroEqBars.classList.toggle("is-active", active);
  const fpVinyl = floatingPlayer ? floatingPlayer.querySelector(".fp-vinyl") : null;
  if (fpVinyl) fpVinyl.classList.toggle("is-spinning", active);
  document.querySelectorAll(".song-disc").forEach((el) => {
    const vid = el.dataset.videoId;
    const playingVid = currentTrackIndex >= 0 && playlist[currentTrackIndex] ? playlist[currentTrackIndex].videoId : "";
    el.classList.toggle("is-spinning", Boolean(active && vid && vid === playingVid));
  });
}

function playTrackByIndex(idx, showPanel = true) {
  if (!playlist.length) {
    showToast("ยังไม่มีเพลงใน Playlist เลยน้า 🎵");
    return;
  }
  const total = playlist.length;
  currentTrackIndex = ((idx % total) + total) % total;
  const track = playlist[currentTrackIndex];
  isPlayingSong = true;

  if (fpFrameWrap) {
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${track.videoId}?autoplay=1&rel=0`;
    iframe.title = track.title || "YouTube Track";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    fpFrameWrap.innerHTML = "";
    fpFrameWrap.appendChild(iframe);
  }

  if (fpTitle) fpTitle.textContent = track.title;
  if (fpSub) fpSub.textContent = `มอบให้โดย ${track.sender}`;
  if (fpReopenText) fpReopenText.textContent = `${track.title} — ${track.sender}`;
  if (mixtapeNowText) mixtapeNowText.textContent = `กำลังเล่น: ${track.title} (จาก ${track.sender})`;

  if (floatingPlayer) floatingPlayer.classList.toggle("is-open", showPanel);
  if (fpReopenPill) fpReopenPill.hidden = showPanel;

  setSpinState(true);
  renderTracklist();
  if (letterModal && !letterModal.hidden && currentModalIndex >= 0) {
    updateModalSongActiveState();
  }
}

function playSongFromLetter(song, sender) {
  if (!song || !song.videoId) return;
  const idx = playlist.findIndex((t) => t.videoId === song.videoId && t.sender === sender);
  if (idx >= 0) {
    playTrackByIndex(idx, true);
  } else {
    playlist.unshift({ letterIdx: currentModalIndex, sender, ...song });
    playTrackByIndex(0, true);
  }
  showToast(`🎵 กำลังเล่น: ${song.title}`, 2200);
}

function stopMusic() {
  if (fpFrameWrap) fpFrameWrap.innerHTML = "";
  isPlayingSong = false;
  currentTrackIndex = -1;
  if (floatingPlayer) floatingPlayer.classList.remove("is-open");
  if (fpReopenPill) fpReopenPill.hidden = true;
  if (mixtapeNowText) mixtapeNowText.textContent = "กดที่ชื่อเพลงในการ์ด หรือกดปุ่มด้านบนเพื่อเริ่มฟัง";
  setSpinState(false);
  renderTracklist();
  updateModalSongActiveState();
}

function renderTracklist() {
  if (!tracklistWrap) return;
  tracklistWrap.innerHTML = "";
  if (!playlist.length) {
    const empty = document.createElement("p");
    empty.className = "section-desc";
    empty.textContent = "ยังไม่มีเพลงที่แนบมา — วางลิงก์ YouTube ตอนเขียนจดหมายได้เลย!";
    tracklistWrap.appendChild(empty);
    return;
  }

  playlist.forEach((tr, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "track-item" + (idx === currentTrackIndex && isPlayingSong ? " is-active" : "");
    const img = document.createElement("img");
    img.className = "track-thumb";
    img.src = tr.thumb || `https://i.ytimg.com/vi/${tr.videoId}/hqdefault.jpg`;
    img.alt = tr.title;
    const meta = document.createElement("div");
    meta.className = "track-meta";
    const t = document.createElement("span");
    t.className = "track-title";
    t.textContent = tr.title;
    const f = document.createElement("span");
    f.className = "track-from";
    f.textContent = `จาก ${tr.sender}`;
    meta.append(t, f);
    btn.append(img, meta);
    btn.addEventListener("click", () => playTrackByIndex(idx, true));
    tracklistWrap.appendChild(btn);
  });
}

if (playMixtapeBtn) playMixtapeBtn.addEventListener("click", () => playTrackByIndex(0, true));
if (prevTrackBtn) prevTrackBtn.addEventListener("click", () => playTrackByIndex(currentTrackIndex - 1, true));
if (nextTrackBtn) nextTrackBtn.addEventListener("click", () => playTrackByIndex(currentTrackIndex + 1, true));
if (fpMinimizeBtn) {
  fpMinimizeBtn.addEventListener("click", () => {
    if (floatingPlayer) floatingPlayer.classList.remove("is-open");
    if (fpReopenPill && isPlayingSong) fpReopenPill.hidden = false;
  });
}
if (fpReopenPill) {
  fpReopenPill.addEventListener("click", () => {
    if (floatingPlayer) floatingPlayer.classList.add("is-open");
    fpReopenPill.hidden = true;
  });
}
if (fpStopBtn) fpStopBtn.addEventListener("click", stopMusic);
if (toggleTracklistBtn && tracklistWrap) {
  toggleTracklistBtn.addEventListener("click", () => {
    const isHidden = tracklistWrap.hidden;
    tracklistWrap.hidden = !isHidden;
    toggleTracklistBtn.setAttribute("aria-expanded", String(isHidden));
    toggleTracklistBtn.textContent = isHidden ? "ซ่อนรายการเพลง ▴" : "ดูรายการเพลง ▾";
  });
}

/* =====================================================================
   Render Sealed Envelope Grid
   ===================================================================== */
const envelopeGrid = document.getElementById("envelopeGrid");

function renderEnvelopes() {
  if (!envelopeGrid) return;
  envelopeGrid.innerHTML = "";

  letters.forEach((lt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "envelope-btn";
    const tilt = typeof lt.tilt === "number" ? lt.tilt : ((String(lt.id || idx).length % 5) - 2) * 0.9;
    btn.style.setProperty("--tilt", `${tilt}deg`);
    btn.setAttribute("aria-label", `เปิดซองจดหมายจาก ${lt.sender || "ไม่ระบุชื่อ"}`);

    const body = document.createElement("div");
    body.className = `envelope-body env-${lt.paper || "cream"}`;

    const flap = document.createElement("div");
    flap.className = "envelope-flap";

    const seal = document.createElement("div");
    seal.className = "wax-seal";
    seal.textContent = lt.seal || "🐣";

    body.append(flap, seal);

    if (lt.song && lt.song.videoId) {
      const songBadge = document.createElement("span");
      songBadge.className = "env-song-badge";
      songBadge.textContent = "🎵 มีเพลง";
      body.appendChild(songBadge);
    }

    const label = document.createElement("div");
    label.className = "env-label";
    const to = document.createElement("span");
    to.className = "env-to";
    to.textContent = "ถึง น้องซิม";
    const from = document.createElement("span");
    from.className = "env-from";
    from.textContent = `จาก ${lt.sender || "ไม่ระบุชื่อ"}`;
    label.append(to, from);

    body.appendChild(label);
    btn.appendChild(body);
    btn.addEventListener("click", () => openLetterModal(idx, true));
    envelopeGrid.appendChild(btn);
  });
}

/* =====================================================================
   Spotlight Letter Reader Modal + Random Envelope Shuffle
   ===================================================================== */
const letterModal = document.getElementById("letterModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalCounter = document.getElementById("modalCounter");
const modalStage = document.getElementById("modalStage");
const modalPrevBtn = document.getElementById("modalPrevBtn");
const modalRandomBtn = document.getElementById("modalRandomBtn");
const modalNextBtn = document.getElementById("modalNextBtn");
const downloadLetterBtn = document.getElementById("downloadLetterBtn");
const randomEnvelopeBtn = document.getElementById("randomEnvelopeBtn");

let currentModalIndex = -1;
const seenRandomIds = new Set();
let shuffleTimer = null;
let isShuffling = false;

function updateModalSongActiveState() {
  if (!modalStage) return;
  const bar = modalStage.querySelector(".letter-song-bar");
  const playPill = modalStage.querySelector(".letter-song-play");
  const disc = modalStage.querySelector(".song-disc");
  if (!bar) return;
  const vid = bar.dataset.videoId;
  const playingVid = currentTrackIndex >= 0 && playlist[currentTrackIndex] ? playlist[currentTrackIndex].videoId : "";
  const active = Boolean(isPlayingSong && vid && vid === playingVid);
  bar.classList.toggle("is-active", active);
  if (disc) disc.classList.toggle("is-spinning", active);
  if (playPill) playPill.textContent = active ? "♪ กำลังเล่น" : "▶ กดฟัง";
}

function openLetterModal(index, celebrate = false) {
  if (!letterModal || !modalStage || !letters.length) return;
  const total = letters.length;
  currentModalIndex = ((index % total) + total) % total;
  const lt = letters[currentModalIndex];
  seenRandomIds.add(String(lt.id));

  if (modalCounter) modalCounter.textContent = `ฉบับที่ ${currentModalIndex + 1} / ${total}`;

  const sheet = document.createElement("article");
  sheet.className = `letter-sheet paper-${lt.paper || "cream"} font-${lt.font || "mali"}`;
  sheet.id = "activeLetterSheet";

  const head = document.createElement("div");
  head.className = "letter-sheet-head";
  const sal = document.createElement("span");
  sal.className = "letter-salutation";
  sal.textContent = "ถึง น้องซิม (Sim Xers) • 21st Birthday";
  const sealBadge = document.createElement("span");
  sealBadge.className = "letter-seal-badge";
  sealBadge.textContent = lt.seal || "🐣";
  head.append(sal, sealBadge);

  const body = document.createElement("div");
  body.className = "letter-body";
  body.textContent = lt.message || "";

  sheet.append(head, body);

  if (lt.song && lt.song.videoId) {
    const songBar = document.createElement("button");
    songBar.type = "button";
    songBar.className = "letter-song-bar";
    songBar.dataset.videoId = lt.song.videoId;

    const disc = document.createElement("span");
    disc.className = "song-disc";
    disc.dataset.videoId = lt.song.videoId;

    const info = document.createElement("span");
    info.className = "letter-song-info";
    const kicker = document.createElement("span");
    kicker.className = "letter-song-kicker";
    kicker.textContent = "🎵 เพลงที่อยากมอบให้น้องซิม";
    const title = document.createElement("span");
    title.className = "letter-song-title";
    title.textContent = lt.song.title || "กดฟังเพลงบน YouTube";
    info.append(kicker, title);

    const playPill = document.createElement("span");
    playPill.className = "letter-song-play";
    playPill.textContent = "▶ กดฟัง";

    songBar.append(disc, info, playPill);
    songBar.addEventListener("click", () => playSongFromLetter(lt.song, lt.sender || "ไม่ระบุชื่อ"));
    sheet.appendChild(songBar);
  }

  const foot = document.createElement("div");
  foot.className = "letter-sheet-foot";
  const sig = document.createElement("div");
  sig.className = "letter-signature";
  const name = document.createElement("span");
  name.className = "letter-sender-name";
  name.textContent = `— จาก ${lt.sender || "ไม่ระบุชื่อ"}`;
  sig.appendChild(name);
  const dateStr = formatThaiDate(lt.createdAt);
  if (dateStr) {
    const sub = document.createElement("span");
    sub.className = "letter-sender-tag";
    sub.textContent = dateStr;
    sig.appendChild(sub);
  }
  foot.appendChild(sig);

  sheet.appendChild(foot);
  modalStage.innerHTML = "";
  modalStage.appendChild(sheet);
  updateModalSongActiveState();

  letterModal.hidden = false;
  document.body.classList.add("modal-open");

  if (celebrate) {
    launchFireworkBurst(window.innerWidth / 2, window.innerHeight * 0.28, 36);
    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.34, 46);
  }
}

function cancelShuffle() {
  window.clearTimeout(shuffleTimer);
  shuffleTimer = null;
  isShuffling = false;
  if (modalRandomBtn) modalRandomBtn.disabled = false;
  if (modalPrevBtn) modalPrevBtn.disabled = false;
  if (modalNextBtn) modalNextBtn.disabled = false;
}

function openRandomLetter() {
  if (isShuffling) return;
  if (!letters.length) {
    showToast("ยังไม่มีซองจดหมายให้สุ่มเลยน้า 💌");
    return;
  }

  let pool = letters.map((lt, idx) => ({ lt, idx })).filter(({ lt }) => !seenRandomIds.has(String(lt.id)));
  if (!pool.length) {
    seenRandomIds.clear();
    if (letters.length > 1) {
      showToast("เปิดอ่านครบทุกซองแล้ว! เริ่มวนรอบใหม่ 🎉", 2000);
      pool = letters.map((lt, idx) => ({ lt, idx })).filter(({ idx }) => idx !== currentModalIndex);
    } else {
      pool = letters.map((lt, idx) => ({ lt, idx }));
    }
  }

  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (letters.length < 2 || REDUCE_MOTION) {
    openLetterModal(pick.idx, true);
    return;
  }

  isShuffling = true;
  letterModal.hidden = false;
  document.body.classList.add("modal-open");
  if (modalCounter) modalCounter.textContent = "🎲 กำลังสุ่มซอง...";
  if (modalRandomBtn) modalRandomBtn.disabled = true;
  if (modalPrevBtn) modalPrevBtn.disabled = true;
  if (modalNextBtn) modalNextBtn.disabled = true;

  const delays = [60, 65, 70, 80, 95, 115, 145, 185, 235];
  let step = 0;

  function tick() {
    if (step >= delays.length) {
      cancelShuffle();
      openLetterModal(pick.idx, true);
      return;
    }
    const sample = letters[Math.floor(Math.random() * letters.length)];
    modalStage.innerHTML = "";
    const box = document.createElement("div");
    box.className = "shuffle-box";
    const em = document.createElement("span");
    em.className = "shuffle-emoji";
    em.textContent = sample.seal || "💌";
    const lbl = document.createElement("span");
    lbl.className = "shuffle-label";
    lbl.textContent = "กำลังสุ่มซองจดหมาย...";
    const nm = document.createElement("span");
    nm.className = "shuffle-name";
    nm.textContent = `จาก ${sample.sender || "ไม่ระบุชื่อ"}`;
    box.append(em, lbl, nm);
    modalStage.appendChild(box);
    const wait = delays[step++];
    shuffleTimer = window.setTimeout(tick, wait);
  }
  tick();
}

function closeLetterModal() {
  cancelShuffle();
  if (!letterModal) return;
  letterModal.hidden = true;
  document.body.classList.remove("modal-open");
}

if (randomEnvelopeBtn) randomEnvelopeBtn.addEventListener("click", openRandomLetter);
if (modalRandomBtn) modalRandomBtn.addEventListener("click", openRandomLetter);
if (modalPrevBtn) modalPrevBtn.addEventListener("click", () => { cancelShuffle(); openLetterModal(currentModalIndex - 1, false); });
if (modalNextBtn) modalNextBtn.addEventListener("click", () => { cancelShuffle(); openLetterModal(currentModalIndex + 1, false); });
if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeLetterModal);
if (modalBackdrop) modalBackdrop.addEventListener("click", closeLetterModal);

window.addEventListener("keydown", (e) => {
  if (!letterModal || letterModal.hidden) return;
  if (e.key === "Escape") closeLetterModal();
  else if (isShuffling) return;
  else if (e.key === "ArrowLeft") openLetterModal(currentModalIndex - 1, false);
  else if (e.key === "ArrowRight") openLetterModal(currentModalIndex + 1, false);
});

/* เซฟจดหมายเป็นรูป PNG */
if (downloadLetterBtn) {
  downloadLetterBtn.addEventListener("click", async () => {
    const sheet = document.getElementById("activeLetterSheet");
    if (!sheet || typeof window.html2canvas !== "function") {
      showToast("โหลดเครื่องมือสร้างรูปไม่สำเร็จ ลองใหม่อีกครั้ง");
      return;
    }
    downloadLetterBtn.disabled = true;
    const prev = downloadLetterBtn.textContent;
    downloadLetterBtn.textContent = "กำลังสร้างรูป...";
    try {
      const canvas = await window.html2canvas(sheet, { scale: 2, backgroundColor: null, logging: false });
      const a = document.createElement("a");
      a.download = "simxers-21-letter.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      showToast("เซฟจดหมายเป็นรูป PNG แล้ว! 📸");
    } catch {
      showToast("เซฟรูปไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      downloadLetterBtn.disabled = false;
      downloadLetterBtn.textContent = prev;
    }
  });
}

/* =====================================================================
   Write Letter Form
   ===================================================================== */
const letterForm = document.getElementById("letterForm");
const senderInput = document.getElementById("senderInput");
const youtubeInput = document.getElementById("youtubeInput");
const ytPreview = document.getElementById("ytPreview");
const ytPreviewThumb = document.getElementById("ytPreviewThumb");
const ytPreviewTitle = document.getElementById("ytPreviewTitle");
const ytPreviewAuthor = document.getElementById("ytPreviewAuthor");
const clearYtBtn = document.getElementById("clearYtBtn");
const messageInput = document.getElementById("messageInput");
const charCount = document.getElementById("charCount");
const submitLetterBtn = document.getElementById("submitLetterBtn");

const formState = { paper: "cream", font: "mali", seal: "🐣", song: null };
let ytLookupTimer = null;

function bindPills(groupId, attr, key) {
  const group = document.getElementById(groupId);
  if (!group) return;
  group.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !btn.dataset[attr]) return;
    group.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    formState[key] = btn.dataset[attr];
  });
}

bindPills("paperOptions", "paper", "paper");
bindPills("fontOptions", "font", "font");
bindPills("sealOptions", "seal", "seal");

if (messageInput && charCount) {
  messageInput.addEventListener("input", () => {
    charCount.textContent = String(messageInput.value.length);
  });
}

function scheduleYouTubeLookup(immediate = false) {
  if (!youtubeInput) return;
  window.clearTimeout(ytLookupTimer);
  const val = youtubeInput.value.trim();
  if (!val) {
    formState.song = null;
    if (ytPreview) ytPreview.hidden = true;
    return;
  }
  const vid = extractYouTubeId(val);
  if (!vid) {
    formState.song = null;
    if (ytPreview) ytPreview.hidden = true;
    return;
  }
  ytLookupTimer = window.setTimeout(async () => {
    if (ytPreview) ytPreview.hidden = false;
    if (ytPreviewTitle) ytPreviewTitle.textContent = "กำลังดึงชื่อเพลงจาก YouTube...";
    if (ytPreviewAuthor) ytPreviewAuthor.textContent = "";
    if (ytPreviewThumb) ytPreviewThumb.src = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
    const meta = await fetchYouTubeMeta(vid);
    formState.song = meta;
    if (ytPreviewTitle) ytPreviewTitle.textContent = meta.title;
    if (ytPreviewAuthor) ytPreviewAuthor.textContent = meta.author;
  }, immediate ? 40 : 280);
}

if (youtubeInput) {
  youtubeInput.addEventListener("input", () => scheduleYouTubeLookup(false));
  youtubeInput.addEventListener("change", () => scheduleYouTubeLookup(true));
  youtubeInput.addEventListener("paste", () => {
    window.setTimeout(() => scheduleYouTubeLookup(true), 20);
  });
}

if (clearYtBtn) {
  clearYtBtn.addEventListener("click", () => {
    formState.song = null;
    if (youtubeInput) youtubeInput.value = "";
    if (ytPreview) ytPreview.hidden = true;
  });
}

if (letterForm) {
  letterForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const sender = senderInput ? senderInput.value.trim() : "";
    const message = messageInput ? messageInput.value.trim() : "";
    if (!sender) {
      showToast("ใส่ชื่อของคุณก่อนส่งน้า 💌");
      if (senderInput) senderInput.focus();
      return;
    }
    if (!message) {
      showToast("เขียนข้อความถึงน้องซิมก่อนส่งน้า 💛");
      if (messageInput) messageInput.focus();
      return;
    }

    let songData = formState.song;
    const rawYt = youtubeInput ? youtubeInput.value.trim() : "";
    if (rawYt && (!songData || extractYouTubeId(rawYt) !== songData.videoId)) {
      const vid = extractYouTubeId(rawYt);
      if (vid) songData = await fetchYouTubeMeta(vid);
    }

    const newLetter = {
      sender,
      message,
      paper: formState.paper,
      font: formState.font,
      seal: formState.seal,
      song: songData || null,
      createdAt: Date.now(),
      tilt: Number((-1.8 + Math.random() * 3.6).toFixed(2))
    };

    if (submitLetterBtn) submitLetterBtn.disabled = true;

    if (firestoreDb) {
      try {
        const docRef = await firestoreDb.collection(FIRESTORE_COLLECTION).add(newLetter);
        const cleanCurrent = letters.filter((x) => !String(x.id || "").startsWith("sample-"));
        letters = [{ ...newLetter, id: docRef.id }, ...cleanCurrent];
        writeCache(letters);
      } catch (err) {
        console.warn("บันทึก Firestore ไม่สำเร็จ เก็บในเครื่องชั่วคราว:", err);
        const localItem = { ...newLetter, id: `local-${Date.now()}` };
        letters = [localItem, ...letters];
        saveLocalFallback(letters);
      }
    } else {
      const localItem = { ...newLetter, id: `local-${Date.now()}` };
      letters = [localItem, ...letters];
      saveLocalFallback(letters);
    }

    syncViews();
    fireGrandFireworks();
    showToast("ปิดผนึกและส่งจดหมายเรียบร้อยแล้ว! 💌🎆", 2800);

    if (messageInput) messageInput.value = "";
    if (youtubeInput) youtubeInput.value = "";
    if (ytPreview) ytPreview.hidden = true;
    if (charCount) charCount.textContent = "0";
    formState.song = null;
    if (submitLetterBtn) submitLetterBtn.disabled = false;

    const wall = document.getElementById("lettersWall");
    if (wall) wall.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* Initial Load + Subtle Welcome Fireworks */
fetchLetters(false);
if (!REDUCE_MOTION) {
  window.setTimeout(() => {
    launchFireworkBurst(window.innerWidth * 0.25, window.innerHeight * 0.24, 34);
    launchFireworkBurst(window.innerWidth * 0.75, window.innerHeight * 0.24, 34);
    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.2, 50);
  }, 550);
}
