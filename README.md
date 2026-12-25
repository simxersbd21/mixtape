# Sim’s 21st Mixtape & Secret Letters 💌🐣

เว็บสมุดเฟรนด์ชิปและเทปเพลงวันเกิดอายุครบ 21 ปี สำหรับ **พี่สตรีมเมอร์และเพื่อนๆ (ไม่เกิน 50 คน)** แยกจากบอร์ดพี่แชท เพื่อเก็บไว้เซอร์ไพรส์น้องซิม (Sim Xers)

## ฟีเจอร์เด่น
- **เขียนจดหมายยาวสูงสุด 1,500 ตัวอักษร** (ขึ้นย่อหน้าได้ + ลายกระดาษ 6 แบบ + ฟอนต์ไทย 4 แบบ + สติ๊กเกอร์ตราปิดซอง 8 แบบ)
- **แนบเพลง YouTube ประจำการ์ด** — ดึงชื่อเพลงและปกคลิปอัตโนมัติผ่าน YouTube oEmbed พอคลิกที่ชื่อเพลงในการ์ด แผ่นเสียงหมุนและเล่นเพลงทันที
- **Sim’s 21st Mixtape (Playlist Mode)** — รวมเพลงที่เพื่อนๆ ทุกคนมอบให้มาเรียงเป็น Playlist เดียว กดเล่นต่อกันได้ตลอดระหว่างอ่านจดหมาย
- **ซองจดหมายปิดผนึก & สุ่มเปิดซองแบบลุ้นๆ** — กดคลิกเพื่อแกะอ่านฉบับเต็ม + คีย์บอร์ด `←` / `→` / `Esc` สำหรับเปิดอ่านบนไลฟ์
- **ฟอร์มคลีนใช้ง่าย** — กรอกแค่ชื่อ, ลิงก์เพลง YouTube (ไม่ใส่ก็ได้), และคำอวยพร (ไม่ต้องใส่รหัสผ่าน / ความสัมพันธ์ / ลิงก์ช่อง)
- **เซฟ PNG & สำรองไฟล์ `.json`** — กดดาวน์โหลดเก็บไว้เป็นความทรงจำถาวรได้ทันที
- แยกคอลเลกชัน Firestore เป็น **`simxers_bd21_friends`** (ใช้โปรเจกต์ `simxers-bd21` เดิม ไม่ปนกับบอร์ดพี่แชท)

## 1. อัปเดต Firestore Rules (สำคัญ! ต้องทำ 1 ครั้ง)
เข้า Firebase Console (`simxers-bd21`) → **Firestore Database** → แท็บ **Rules** → วางทับของเดิมแล้วกด **Publish**:

```rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // บอร์ดพี่แชท (เดิม)
    match /simxers_bd21_wishes/{wishId} {
      allow read: if true;
      allow create: if request.resource.data.message is string
                    && request.resource.data.message.size() > 0
                    && request.resource.data.message.size() <= 300
                    && request.resource.data.sender is string
                    && request.resource.data.sender.size() <= 40;
      allow update: if request.resource.data.diff(resource.data).affectedKeys().hasOnly(['reactions']);
      allow delete: if false;
    }

    // บอร์ดเพื่อน / พี่สตรีมเมอร์ (ใหม่ — ยาวได้ถึง 1,500 ตัวอักษร)
    match /simxers_bd21_friends/{letterId} {
      allow read: if true;
      allow create: if request.resource.data.message is string
                    && request.resource.data.message.size() > 0
                    && request.resource.data.message.size() <= 1600
                    && request.resource.data.sender is string
                    && request.resource.data.sender.size() <= 50;
      allow update, delete: if false;
    }
  }
}
```

## 2. นำขึ้น GitHub Pages (แยกจากบอร์ดพี่แชท)
1. สร้าง Repository ใหม่ใน `simxersbd21` เช่นชื่อ **`mixtape`** (Public)
2. อัปโหลด `index.html`, `style.css`, `script.js` เข้าไป
3. เปิด **Settings → Pages** → เลือก `main` / `/ (root)` → กด **Save**
   → จะได้ลิงก์ **`https://simxersbd21.github.io/mixtape/`** (ใส่ `<meta name="robots" content="noindex, nofollow">` กันขึ้น Google ให้แล้วครับ)
