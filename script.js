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
    const parsed =
