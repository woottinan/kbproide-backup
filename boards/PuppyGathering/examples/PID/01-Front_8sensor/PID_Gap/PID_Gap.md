# PID Gap — Front 8 Sensors

วิ่งตามเส้นจนตรวจพบช่องว่าง (Gap) แล้วหยุด

- **GapTime:** 200 ms — ถ้าไม่เจอเส้นนานกว่านี้ ถือว่าพบ Gap
- **SumMin:** 100 — ค่า sumSensor ต่ำกว่านี้ = ไม่เจอเส้น
- **Max time:** 10000 ms (timeout รวม)