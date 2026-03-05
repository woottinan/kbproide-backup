/*
 * ________________________________________________________________________________________________________
 * Copyright ...
 * ________________________________________________________________________________________________________
 */

#ifndef _DYN_PROTOCOL_H_
#define _DYN_PROTOCOL_H_

#include <stdint.h>
#include "Invn/VSensor/VSensorConfig.h"

#ifdef __cplusplus
extern "C" {
#endif

#define DYN_PROTOCOL_GROUP_ID  3
#define DYN_PROTOCOL_VERSION   "0.0.1-dev1"

/** @brief Sensor status definition */
enum DynProSensorStatus {
    DYN_PRO_SENSOR_STATUS_DATA_UPDATED   = 0,
    DYN_PRO_SENSOR_STATUS_STATE_CHANGED  = 1,
    DYN_PRO_SENSOR_STATUS_FLUSH_COMPLETE = 2,
    DYN_PRO_SENSOR_STATUS_POLLED_DATA    = 3,
};

/** @brief Sensor type identifier definition */
enum DynSensorType {
    DYN_PRO_SENSOR_TYPE_RESERVED = 0,
    DYN_PRO_SENSOR_TYPE_ACCELEROMETER = 1,
    DYN_PRO_SENSOR_TYPE_MAGNETOMETER = 2,
    DYN_PRO_SENSOR_TYPE_ORIENTATION = 3,
    DYN_PRO_SENSOR_TYPE_GYROSCOPE = 4,
    DYN_PRO_SENSOR_TYPE_LIGHT = 5,
    DYN_PRO_SENSOR_TYPE_PRESSURE = 6,
    DYN_PRO_SENSOR_TYPE_TEMPERATURE = 7,
    DYN_PRO_SENSOR_TYPE_PROXIMITY = 8,
    DYN_PRO_SENSOR_TYPE_GRAVITY = 9,
    DYN_PRO_SENSOR_TYPE_LINEAR_ACCELERATION = 10,
    DYN_PRO_SENSOR_TYPE_ROTATION_VECTOR = 11,
    DYN_PRO_SENSOR_TYPE_HUMIDITY = 12,
    DYN_PRO_SENSOR_TYPE_AMBIENT_TEMPERATURE = 13,
    DYN_PRO_SENSOR_TYPE_UNCAL_MAGNETOMETER = 14,
    DYN_PRO_SENSOR_TYPE_GAME_ROTATION_VECTOR = 15,
    DYN_PRO_SENSOR_TYPE_UNCAL_GYROSCOPE = 16,
    DYN_PRO_SENSOR_TYPE_SMD = 17,
    DYN_PRO_SENSOR_TYPE_STEP_DETECTOR = 18,
    DYN_PRO_SENSOR_TYPE_STEP_COUNTER = 19,
    DYN_PRO_SENSOR_TYPE_GEOMAG_ROTATION_VECTOR = 20,
    DYN_PRO_SENSOR_TYPE_HEART_RATE = 21,
    DYN_PRO_SENSOR_TYPE_TILT_DETECTOR = 22,
    DYN_PRO_SENSOR_TYPE_WAKE_GESTURE = 23,
    DYN_PRO_SENSOR_TYPE_GLANCE_GESTURE = 24,
    DYN_PRO_SENSOR_TYPE_PICK_UP_GESTURE = 25,
    DYN_PRO_SENSOR_TYPE_BAC = 26,
    DYN_PRO_SENSOR_TYPE_PDR = 27,
    DYN_PRO_SENSOR_TYPE_B2S = 28,
    DYN_PRO_SENSOR_TYPE_3AXIS = 29,
    DYN_PRO_SENSOR_TYPE_EIS = 30,
    DYN_PRO_SENSOR_TYPE_OIS = 31,
    DYN_PRO_SENSOR_TYPE_RAW_ACCELEROMETER = 32,
    DYN_PRO_SENSOR_TYPE_RAW_GYROSCOPE = 33,
    DYN_PRO_SENSOR_TYPE_RAW_MAGNETOMETER = 34,
    DYN_PRO_SENSOR_TYPE_RAW_TEMPERATURE = 35,
    DYN_PRO_SENSOR_TYPE_CUSTOM_PRESSURE = 36,
    DYN_PRO_SENSOR_TYPE_MIC = 37,
    DYN_PRO_SENSOR_TYPE_TSIMU = 38,
    DYN_PRO_SENSOR_TYPE_RAW_PPG = 39,
    DYN_PRO_SENSOR_TYPE_HRV = 40,
    DYN_PRO_SENSOR_TYPE_SLEEP_ANALYSIS = 41,
    DYN_PRO_SENSOR_TYPE_BAC_EXTENDED = 42,
    DYN_PRO_SENSOR_TYPE_BAC_STATISTICS = 43,
    DYN_PRO_SENSOR_TYPE_FLOOR_CLIMB_COUNTER = 44,
    DYN_PRO_SENSOR_TYPE_ENERGY_EXPENDITURE = 45,
    DYN_PRO_SENSOR_TYPE_DISTANCE = 46,
    DYN_PRO_SENSOR_TYPE_SHAKE = 47,
    DYN_PRO_SENSOR_TYPE_DOUBLE_TAP = 48,
    DYN_PRO_SENSOR_TYPE_CUSTOM0,
    DYN_PRO_SENSOR_TYPE_CUSTOM1,
    DYN_PRO_SENSOR_TYPE_CUSTOM2,
    DYN_PRO_SENSOR_TYPE_CUSTOM3,
    DYN_PRO_SENSOR_TYPE_CUSTOM4,
    DYN_PRO_SENSOR_TYPE_CUSTOM5,
    DYN_PRO_SENSOR_TYPE_CUSTOM6,
    DYN_PRO_SENSOR_TYPE_CUSTOM7,
    DYN_PRO_SENSOR_TYPE_WOM,
    DYN_PRO_SENSOR_TYPE_SEDENTARY_REMIND,
    DYN_PRO_SENSOR_TYPE_DATA_ENCRYPTION,
    DYN_PRO_SENSOR_TYPE_FSYNC_EVENT,
    DYN_PRO_SENSOR_TYPE_HIGH_RATE_GYRO,
    DYN_PRO_SENSOR_TYPE_CUSTOM_BSCD,
    DYN_PRO_SENSOR_TYPE_HRM_LOGGER,
    DYN_PRO_SENSOR_TYPE_PREDICTIVE_QUATERNION,
    DYN_PRO_SENSOR_TYPE_MAX
};

/** @brief Event identifier definition */
enum DynProtocolEid {
    /* Protocol */
    DYN_PROTOCOL_EID_PROTOCOLVERSION = 0x00,

    /* IDD methods */
    DYN_PROTOCOL_EID_WHO_AM_I           = 0x10,
    DYN_PROTOCOL_EID_RESET              = 0x11,
    DYN_PROTOCOL_EID_SETUP              = 0x12,
    DYN_PROTOCOL_EID_CLEANUP            = 0x13,
    // DYN_PROTOCOL_EID_LOAD             = 0x14,
    DYN_PROTOCOL_EID_SELF_TEST          = 0x15,
    DYN_PROTOCOL_EID_GET_FW_INFO        = 0x16,
    DYN_PROTOCOL_EID_PING_SENSOR        = 0x17,
    // DYN_PROTOCOL_EID_SET_RUNNING_STATE= 0x18,
    DYN_PROTOCOL_EID_START_SENSOR       = 0x19,
    DYN_PROTOCOL_EID_STOP_SENSOR        = 0x1A,
    DYN_PROTOCOL_EID_SET_SENSOR_PERIOD  = 0x1B,
    DYN_PROTOCOL_EID_SET_SENSOR_TIMEOUT = 0x1C,
    DYN_PROTOCOL_EID_FLUSH_SENSOR       = 0x1D,
    DYN_PROTOCOL_EID_SET_SENSOR_BIAS    = 0x1E,
    DYN_PROTOCOL_EID_GET_SENSOR_BIAS    = 0x1F,
    DYN_PROTOCOL_EID_SET_SENSOR_MMATRIX = 0x20,
    DYN_PROTOCOL_EID_GET_SENSOR_DATA    = 0x21,
    DYN_PROTOCOL_EID_GET_SW_REG         = 0x22,
    DYN_PROTOCOL_EID_SET_SENSOR_CFG     = 0x23,
    DYN_PROTOCOL_EID_GET_SENSOR_CFG     = 0x24,

    /* Events */
    DYN_PROTOCOL_EID_NEW_SENSOR_DATA    = 0x30,
};

/** @brief Event type definition */
enum DynProtocolEtype {
    DYN_PROTOCOL_ETYPE_CMD   = 0,
    DYN_PROTOCOL_ETYPE_RESP  = 1,
    DYN_PROTOCOL_ETYPE_ASYNC = 2
};

enum dynamic_protocol_ereg {
    DYN_PROTOCOL_EREG_MAJOR_VERSION = 0,
    DYN_PROTOCOL_EREG_MINOR_VERSION,
    DYN_PROTOCOL_EREG_REV_VERSION,
    DYN_PROTOCOL_EREG_SUFFIX_VERSION,
    DYN_PROTOCOL_EREG_HANDSHAKE_SUPPORT
};

/* ==== NEW: move protocol/receiver states to top-level ==== */
typedef enum {
    /* ต้องมี 4 ค่านี้ เพราะโค้ด .c ใช้ชื่อพวกนี้อยู่ */
    PROTOCOL_STATE_IDLE = 0,
    PROTOCOL_STATE_GID  = 1,
    PROTOCOL_STATE_CID  = 2,
    PROTOCOL_STATE_PAYLOAD = 3
} DynProtoState;

/* (ถ้าจำเป็นต้องใช้ ReceiverState ที่อื่น คงไว้ได้ ไม่ชนกัน) */
typedef enum {
    RECEIVER_STATE_IDLE = 0,
    RECEIVER_STATE_SYNC_1,
    RECEIVER_STATE_SIZE_BYTE_0,
    RECEIVER_STATE_SIZE_BYTE_1,
    RECEIVER_STATE_PACKET_DATA
} ReceiverState;

/* ตัว state machine แยกเป็น struct */
typedef struct {
    DynProtoState state;
    uint16_t current_frame_size;
    uint8_t  event_type;
    uint8_t  group_id;
    uint8_t  cmd_id;
    uint16_t expected_size;
    uint16_t received_size;
    uint8_t  tmp_buffer[256];
} DynProtocolDecodeSM;

/** @brief Event data structure definition */
typedef struct DynProtocolEdata {
    int sensor_id; /* 0 if not applicable */
    union {
        union {
            uint32_t period;
            uint32_t timeout;
            uint8_t  regAddr;
            VSensorConfigContext cfg;
        } command;
        union {
            char version[16];
            int  rc;
            struct {
                int      rc;
                uint32_t status;
                VSensorDataAny vdata;
            } sensorData;
            struct {
                int rc;
                VSensorConfigContext cfg;
            } sensorcfg;
        } response;
        union {
            struct {
                uint32_t status;
                VSensorDataAny vdata;
            } sensorEvent;
            uint8_t buffer[128];
        } async;
    } d;
} DynProtocolEdata_t;

/** @brief Protocol Event callback prototype */
typedef void (*DynProtocolEvent_cb)(
    enum DynProtocolEtype etype,
    enum DynProtocolEid   eid,
    const DynProtocolEdata_t *edata,
    void *cookie);

/** @brief Protocol handler definition */
typedef struct DynProtocol {
    DynProtocolEvent_cb event_cb;
    void *event_cb_cookie;

    DynProtocolDecodeSM decode_state_machine;

    struct {
        uint8_t acc;
        uint8_t gyro;
    } precision;
} DynProtocol_t;

/* API */
void DynProtocol_init(DynProtocol_t *self,
                      DynProtocolEvent_cb event_cb, void *event_cb_cookie);

void DynProtocol_processReset(DynProtocol_t *self);

void DynProtocol_setCurrentFrameSize(DynProtocol_t *self, uint16_t frameSizeB);

int  DynProtocol_setPrecision(DynProtocol_t *self, int sensor, uint8_t precision);

int  DynProtocol_processPktByte(DynProtocol_t *self, uint8_t rcv_byte);

int  DynProtocol_encodeAsync(DynProtocol_t *self,
                             enum DynProtocolEid eid, const DynProtocolEdata_t *edata,
                             uint8_t *outBuffer, uint16_t maxBufferSize, uint16_t *outBufferSize);

int  DynProtocol_encodeResponse(DynProtocol_t *self,
                                enum DynProtocolEid eid, const DynProtocolEdata_t *edata,
                                uint8_t *outBuffer, uint16_t maxBufferSize, uint16_t *outBufferSize);

int  DynProtocol_encodeCommand(DynProtocol_t *self,
                               enum DynProtocolEid eid, const DynProtocolEdata_t *edata,
                               uint8_t *outBuffer, uint16_t maxBufferSize, uint16_t *outBufferSize);

/** @brief Utility */
const char *DynProtocol_sensorTypeToStr(int type);

#ifdef __cplusplus
}
#endif

#endif /* _DYN_PROTOCOL_H_ */
