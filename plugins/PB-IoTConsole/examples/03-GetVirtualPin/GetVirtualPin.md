# IoTConsole — อ่านค่า Virtual Pin (Polling)

อ่านค่าล่าสุดที่รับมาจาก dashboard แบบ polling ใน Loop โดยไม่ต้องรอ event

**บล็อกที่ใช้:**
- **IoTConsole get virtual pin V0** — ดึงค่าล่าสุดของ V0 ที่ส่งมาจาก dashboard
- ใช้ภายใน Loop เพื่ออ่านค่าซ้ำๆ ตลอดเวลา

**ความแตกต่างจาก example 04:**
- แบบนี้ (Polling) — อ่านค่าทุก loop ไม่ว่า dashboard จะส่งมาหรือไม่
- แบบ Event (04) — ทำงานเฉพาะตอนที่ dashboard ส่งค่ามาใหม่

**วิธีใช้:**
1. ใน dashboard กดปุ่มหรือเลื่อน Slider เพื่อส่งค่า V0
2. บล็อก `get V0` จะคืนค่าล่าสุดที่รับมา เก็บในตัวแปร `vpin_value`
3. นำตัวแปรไปใช้ต่อ เช่น ควบคุมมอเตอร์, แสดงผล