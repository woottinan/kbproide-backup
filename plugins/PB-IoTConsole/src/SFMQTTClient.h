/*
  SFMQTTClient.h - Standalone header-only MQTT client for PB-IoTConsole.
  Based on PubSubClient by Nick O'Leary (MIT License).
  Bundled to avoid dependency on NETPIE plugin version.
*/

#ifndef SFMQTTClient_h
#define SFMQTTClient_h

#include <Arduino.h>
#include <IPAddress.h>
#include <Client.h>
#include <Stream.h>

#define SF_MQTT_VERSION_3_1_1   4
#define SF_MQTT_VERSION         SF_MQTT_VERSION_3_1_1

#ifndef SF_MQTT_MAX_PACKET_SIZE
#define SF_MQTT_MAX_PACKET_SIZE 1024
#endif

#ifndef SF_MQTT_KEEPALIVE
#define SF_MQTT_KEEPALIVE 15
#endif

#ifndef SF_MQTT_SOCKET_TIMEOUT
#define SF_MQTT_SOCKET_TIMEOUT 5
#endif

#define SF_MQTT_CONNECTION_TIMEOUT  -4
#define SF_MQTT_CONNECTION_LOST     -3
#define SF_MQTT_CONNECT_FAILED      -2
#define SF_MQTT_DISCONNECTED        -1
#define SF_MQTT_CONNECTED            0

#define SF_MQTTCONNECT      1 << 4
#define SF_MQTTCONNACK      2 << 4
#define SF_MQTTPUBLISH      3 << 4
#define SF_MQTTPUBACK       4 << 4
#define SF_MQTTSUBSCRIBE    8 << 4
#define SF_MQTTSUBACK       9 << 4
#define SF_MQTTPINGREQ     12 << 4
#define SF_MQTTPINGRESP    13 << 4
#define SF_MQTTDISCONNECT  14 << 4

#define SF_MQTTQOS0  (0 << 1)
#define SF_MQTTQOS1  (1 << 1)

#define SF_MQTT_CALLBACK_SIGNATURE void (*callback)(char*, uint8_t*, unsigned int)

class SFMQTTClient {
private:
  Client* _client;
  uint8_t buffer[SF_MQTT_MAX_PACKET_SIZE];
  uint16_t nextMsgId;
  unsigned long lastOutActivity;
  unsigned long lastInActivity;
  bool pingOutstanding;
  SF_MQTT_CALLBACK_SIGNATURE;
  IPAddress ip;
  const char* domain;
  uint16_t port;
  Stream* stream;
  int _state;

  uint16_t writeString(const char* string, uint8_t* buf, uint16_t pos) {
    const char* idp = string;
    uint16_t i = 0;
    pos += 2;
    while (*idp) { buf[pos++] = *idp++; i++; }
    buf[pos - i - 2] = (i >> 8);
    buf[pos - i - 1] = (i & 0xFF);
    return pos;
  }

  boolean readByte(uint8_t* result) {
    uint32_t previousMillis = millis();
    while (!_client->available()) {
      if (millis() - previousMillis >= (uint32_t)(SF_MQTT_SOCKET_TIMEOUT * 1000)) return false;
      yield();
    }
    *result = _client->read();
    return true;
  }

  boolean readByte(uint8_t* result, uint16_t* index) {
    if (readByte(&(result[*index]))) { (*index)++; return true; }
    return false;
  }

  uint16_t readPacket(uint8_t* lengthLength) {
    uint16_t len = 0;
    if (!readByte(buffer, &len)) return 0;
    bool isPublish = (buffer[0] & 0xF0) == SF_MQTTPUBLISH;
    uint32_t multiplier = 1;
    uint16_t length = 0;
    uint8_t digit = 0;
    uint16_t skip = 0;
    uint8_t start = 0;
    do {
      if (!readByte(&digit)) return 0;
      buffer[len++] = digit;
      length += (digit & 127) * multiplier;
      multiplier *= 128;
    } while ((digit & 128) != 0);
    *lengthLength = len - 1;
    if (isPublish) {
      if (!readByte(buffer, &len)) return 0;
      if (!readByte(buffer, &len)) return 0;
      skip = (buffer[*lengthLength + 1] << 8) + buffer[*lengthLength + 2];
      start = 2;
      if (buffer[0] & SF_MQTTQOS1) skip += 2;
    }
    for (uint16_t i = start; i < length; i++) {
      if (!readByte(&digit)) return 0;
      if (this->stream && isPublish && len - *lengthLength - 2 > skip)
        this->stream->write(digit);
      if (len < SF_MQTT_MAX_PACKET_SIZE) buffer[len] = digit;
      len++;
    }
    if (!this->stream && len > SF_MQTT_MAX_PACKET_SIZE) len = 0;
    return len;
  }

  boolean writePacket(uint8_t header, uint8_t* buf, uint16_t length) {
    uint8_t lenBuf[4];
    uint8_t llen = 0;
    uint8_t digit;
    uint8_t pos = 0;
    uint16_t len = length;
    do {
      digit = len % 128;
      len = len / 128;
      if (len > 0) digit |= 0x80;
      lenBuf[pos++] = digit;
      llen++;
    } while (len > 0);
    buf[4 - llen] = header;
    for (int i = 0; i < llen; i++) buf[5 - llen + i] = lenBuf[i];
    uint16_t rc = _client->write(buf + (4 - llen), length + 1 + llen);
    lastOutActivity = millis();
    return (rc == 1 + llen + length);
  }

public:
  SFMQTTClient() {
    _state = SF_MQTT_DISCONNECTED; _client = NULL; stream = NULL; callback = NULL;
  }
  SFMQTTClient(Client& client) {
    _state = SF_MQTT_DISCONNECTED; setClient(client); stream = NULL;
  }

  SFMQTTClient& setServer(const char* d, uint16_t p) {
    domain = d; port = p; return *this;
  }
  SFMQTTClient& setServer(IPAddress addr, uint16_t p) {
    ip = addr; port = p; domain = NULL; return *this;
  }
  SFMQTTClient& setCallback(SF_MQTT_CALLBACK_SIGNATURE) {
    this->callback = callback; return *this;
  }
  SFMQTTClient& setClient(Client& client) {
    _client = &client; return *this;
  }
  SFMQTTClient& setStream(Stream& s) {
    stream = &s; return *this;
  }

  boolean connect(const char* id) {
    return connect(id, NULL, NULL, 0, 0, 0, 0);
  }

  boolean connect(const char* id, const char* user, const char* pass) {
    return connect(id, user, pass, 0, 0, 0, 0);
  }

  boolean connect(const char* id, const char* user, const char* pass,
                  const char* willTopic, uint8_t willQos, boolean willRetain, const char* willMessage) {
    if (!connected()) {
      int result = domain ? _client->connect(domain, port) : _client->connect(ip, port);
      if (result) {
        nextMsgId = 1;
        uint16_t length = 5;
        uint8_t d[7] = {0x00, 0x04, 'M', 'Q', 'T', 'T', SF_MQTT_VERSION};
        for (int j = 0; j < 7; j++) buffer[length++] = d[j];
        uint8_t v = willTopic ? (0x06 | (willQos << 3) | (willRetain << 5)) : 0x02;
        if (user) { v |= 0x80; if (pass) v |= 0x40; }
        buffer[length++] = v;
        buffer[length++] = (SF_MQTT_KEEPALIVE >> 8);
        buffer[length++] = (SF_MQTT_KEEPALIVE & 0xFF);
        length = writeString(id, buffer, length);
        if (willTopic) { length = writeString(willTopic, buffer, length); length = writeString(willMessage, buffer, length); }
        if (user) { length = writeString(user, buffer, length); if (pass) length = writeString(pass, buffer, length); }
        writePacket(SF_MQTTCONNECT, buffer, length - 5);
        lastInActivity = lastOutActivity = millis();
        while (!_client->available()) {
          if (millis() - lastInActivity >= (uint32_t)(SF_MQTT_SOCKET_TIMEOUT * 1000)) {
            _state = SF_MQTT_CONNECTION_TIMEOUT; _client->stop(); return false;
          }
        }
        uint8_t llen;
        uint16_t len = readPacket(&llen);
        if (len == 4 && buffer[3] == 0) {
          lastInActivity = millis(); pingOutstanding = false; _state = SF_MQTT_CONNECTED; return true;
        } else { _state = buffer[3]; }
        _client->stop();
      } else { _state = SF_MQTT_CONNECT_FAILED; }
      return false;
    }
    return true;
  }

  void disconnect() {
    buffer[0] = SF_MQTTDISCONNECT; buffer[1] = 0;
    _client->write(buffer, 2);
    _state = SF_MQTT_DISCONNECTED; _client->stop();
    lastInActivity = lastOutActivity = millis();
  }

  boolean publish(const char* topic, const char* payload) {
    return publish(topic, (const uint8_t*)payload, strlen(payload), false);
  }

  boolean publish(const char* topic, const char* payload, boolean retained) {
    return publish(topic, (const uint8_t*)payload, strlen(payload), retained);
  }

  boolean publish(const char* topic, const uint8_t* payload, unsigned int plength, boolean retained = false) {
    if (!connected()) return false;
    if (SF_MQTT_MAX_PACKET_SIZE < 5 + 2 + strlen(topic) + plength) return false;
    uint16_t length = 5;
    length = writeString(topic, buffer, length);
    for (unsigned int i = 0; i < plength; i++) buffer[length++] = payload[i];
    uint8_t header = SF_MQTTPUBLISH | (retained ? 1 : 0);
    return writePacket(header, buffer, length - 5);
  }

  boolean subscribe(const char* topic) {
    if (!connected() || SF_MQTT_MAX_PACKET_SIZE < 9 + strlen(topic)) return false;
    uint16_t length = 5;
    nextMsgId++;
    if (nextMsgId == 0) nextMsgId = 1;
    buffer[length++] = (nextMsgId >> 8);
    buffer[length++] = (nextMsgId & 0xFF);
    length = writeString(topic, buffer, length);
    buffer[length++] = 0;
    return writePacket(SF_MQTTSUBSCRIBE | SF_MQTTQOS1, buffer, length - 5);
  }

  boolean loop() {
    if (!connected()) return false;
    unsigned long t = millis();
    if ((t - lastInActivity > SF_MQTT_KEEPALIVE * 1000UL) ||
        (t - lastOutActivity > SF_MQTT_KEEPALIVE * 1000UL)) {
      if (pingOutstanding) {
        _state = SF_MQTT_CONNECTION_TIMEOUT; _client->stop(); return false;
      } else {
        buffer[0] = SF_MQTTPINGREQ; buffer[1] = 0;
        _client->write(buffer, 2);
        lastOutActivity = lastInActivity = t;
        pingOutstanding = true;
      }
    }
    if (_client->available()) {
      uint8_t llen;
      uint16_t len = readPacket(&llen);
      if (len > 0) {
        lastInActivity = t;
        uint8_t type = buffer[0] & 0xF0;
        if (type == SF_MQTTPUBLISH && callback) {
          uint16_t tl = (buffer[llen + 1] << 8) + buffer[llen + 2];
          char topic[tl + 1];
          for (uint16_t i = 0; i < tl; i++) topic[i] = buffer[llen + 3 + i];
          topic[tl] = 0;
          if ((buffer[0] & 0x06) == SF_MQTTQOS1) {
            uint16_t msgId = (buffer[llen + 3 + tl] << 8) + buffer[llen + 3 + tl + 1];
            callback(topic, buffer + llen + 3 + tl + 2, len - llen - 3 - tl - 2);
            buffer[0] = SF_MQTTPUBACK; buffer[1] = 2;
            buffer[2] = (msgId >> 8); buffer[3] = (msgId & 0xFF);
            _client->write(buffer, 4); lastOutActivity = t;
          } else {
            callback(topic, buffer + llen + 3 + tl, len - llen - 3 - tl);
          }
        } else if (type == SF_MQTTPINGREQ) {
          buffer[0] = SF_MQTTPINGRESP; buffer[1] = 0; _client->write(buffer, 2);
        } else if (type == SF_MQTTPINGRESP) {
          pingOutstanding = false;
        }
      }
    }
    return true;
  }

  boolean connected() {
    if (!_client) return false;
    boolean rc = (boolean)_client->connected();
    if (!rc && _state == SF_MQTT_CONNECTED) {
      _state = SF_MQTT_CONNECTION_LOST; _client->flush(); _client->stop();
    }
    return rc;
  }

  int state() { return _state; }
};

#endif
