# IoTConsole — ส่งค่าขึ้น Dashboard

ส่งค่าตัวเลขไปแสดงบน IoTConsole dashboard ผ่าน Virtual Pin

**บล็อกที่ใช้:**
- **IoTConsole publish virtual pin V0** — ส่งค่าไปยัง V0 บน dashboard
- เชื่อมค่าจาก sensor หรือตัวเลขเข้ากับช่อง value

**วิธีใช้:**
1. ใน dashboard สร้าง Widget แล้วผูกกับ Virtual Pin V0
2. แก้ค่า `42` ให้เป็นบล็อกอ่านค่าเซนเซอร์จริง เช่น อุณหภูมิ, ความชื้น
3. เพิ่ม delay เพื่อควบคุมความถี่ในการส่ง (ตัวอย่างนี้ใช้ 5000 ms = 5 วินาที)