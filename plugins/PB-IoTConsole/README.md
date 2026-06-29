# PB-IoTConsole

Generic MQTT blocks for NKP_ONE / ESP32 to connect with PrinceBot IoT Console Node.js backend.

## Design
- No sensor-specific block names.
- Use generic key/value, virtual pin, or raw JSON publish blocks.
- Command handling works with any key or V pin.

## Blocks (minimal set)
- IoTConsole MQTT setup (WiFi + broker + deviceId)
- IoTConsole MQTT run
- IoTConsole publish key/value
- IoTConsole publish virtual pin
- IoTConsole publish raw JSON
- IoTConsole on command received
- IoTConsole on Virtual Pin Vx data received
- IoTConsole last command text
- IoTConsole last command topic
- IoTConsole last command number by key
- IoTConsole last command text by key
- IoTConsole MQTT connected?

## Topics
- Telemetry publish: `smartfarm/<deviceId>/telemetry`
- Command subscribe: `smartfarm/<deviceId>/command`

## Usage
1. Put `setup` once in setup section.
2. Put `run` in loop section.
3. Publish telemetry with any key names you need.
4. Handle command with `on command received` or `on Virtual Pin`.

