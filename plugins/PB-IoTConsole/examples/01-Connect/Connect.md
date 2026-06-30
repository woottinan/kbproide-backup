# IoTConsole — เชื่อมต่อ WiFi และ MQTT

เชื่อมต่อบอร์ดเข้า IoTConsole dashboard ผ่าน WiFi และ MQTT

**บล็อกที่ใช้:**
- **IoTConsole setup** — ใส่ชื่อ WiFi, รหัสผ่าน และ Token จาก dashboard (ใน Setup)
- **IoTConsole MQTT run** — รักษาการเชื่อมต่อให้คงอยู่ (ใน Loop)

**วิธีใช้:**
1. เปิด IoTConsole dashboard แล้วคัดลอก Token
2. แก้ `YOUR_WIFI_SSID` และ `YOUR_WIFI_PASSWORD` ให้ตรงกับ WiFi ของคุณ
3. วาง Token ลงในช่อง token ของบล็อก setup