# IoTConsole — รับค่า Virtual Pin (Event)

ทำงานทันทีเมื่อ dashboard ส่งค่า V0 มา โดยไม่ต้องวนใน Loop

**บล็อกที่ใช้:**
- **IoTConsole on Virtual Pin V0 data received** — บล็อก event วางได้บน workspace โดยตรง ไม่ต้องอยู่ใน Loop
- **IoTConsole get received number data** — ดึงค่าตัวเลขที่รับมาในขณะนั้น (ใช้ได้เฉพาะภายในบล็อก event นี้)

**ความแตกต่างจาก example 03:**
- แบบ Event (แบบนี้) — ทำงานทันทีที่รับค่ามา เหมาะกับการตอบสนองที่ต้องการ real-time
- แบบ Polling (03) — อ่านค่าทุก loop เหมาะกับการอ่านสถานะที่ไม่เร่งด่วน

**วิธีใช้:**
1. วางบล็อก `on V0 received` บน workspace (ไม่ต้องใส่ใน Setup หรือ Loop)
2. ใส่บล็อกการทำงานที่ต้องการภายใน เช่น ควบคุมมอเตอร์, เปิดปิด LED
3. ใช้ `get received number` เพื่อนำค่าที่รับมาไปใช้ต่อ