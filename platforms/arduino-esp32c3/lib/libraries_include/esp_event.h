#pragma once

/* Bridge newer esp_event APIs with legacy system_event_* types expected by
 * pre-IDFv4 Arduino WiFi code.
 */

#include <stdbool.h>

#include_next "esp_event.h"
#include "esp_err.h"
#include "esp_wifi_types.h"
#include "tcpip_adapter.h"

#ifdef __cplusplus
extern "C" {
#endif

#ifndef SYSTEM_EVENT_WIFI_READY
#ifndef ESP_EVENT_LEGACY_TYPES_DEFINED
#define ESP_EVENT_LEGACY_TYPES_DEFINED 1
#endif

typedef enum {
    SYSTEM_EVENT_WIFI_READY = 0,           /**< ESP32 WiFi ready */
    SYSTEM_EVENT_SCAN_DONE,                /**< ESP32 finish scanning AP */
    SYSTEM_EVENT_STA_START,                /**< ESP32 station start */
    SYSTEM_EVENT_STA_STOP,                 /**< ESP32 station stop */
    SYSTEM_EVENT_STA_CONNECTED,            /**< ESP32 station connected to AP */
    SYSTEM_EVENT_STA_DISCONNECTED,         /**< ESP32 station disconnected from AP */
    SYSTEM_EVENT_STA_AUTHMODE_CHANGE,      /**< the auth mode of AP connected by ESP32 station changed */
    SYSTEM_EVENT_STA_GOT_IP,               /**< ESP32 station got IP from connected AP */
    SYSTEM_EVENT_STA_LOST_IP,              /**< ESP32 station lost IP and the IP is reset to 0 */
    SYSTEM_EVENT_STA_WPS_ER_SUCCESS,       /**< ESP32 station WPS succeeds in enrollee mode */
    SYSTEM_EVENT_STA_WPS_ER_FAILED,        /**< ESP32 station WPS fails in enrollee mode */
    SYSTEM_EVENT_STA_WPS_ER_TIMEOUT,       /**< ESP32 station WPS timeout in enrollee mode */
    SYSTEM_EVENT_STA_WPS_ER_PIN,           /**< ESP32 station WPS PIN code in enrollee mode */
    SYSTEM_EVENT_AP_START,                 /**< ESP32 soft-AP start */
    SYSTEM_EVENT_AP_STOP,                  /**< ESP32 soft-AP stop */
    SYSTEM_EVENT_AP_STACONNECTED,          /**< a station connected to ESP32 soft-AP */
    SYSTEM_EVENT_AP_STADISCONNECTED,       /**< a station disconnected from ESP32 soft-AP */
    SYSTEM_EVENT_AP_STAIPASSIGNED,         /**< ESP32 soft-AP assign an IP to a connected station */
    SYSTEM_EVENT_AP_PROBEREQRECVED,        /**< Receive probe request packet in soft-AP interface */
    SYSTEM_EVENT_GOT_IP6,                  /**< ESP32 station or AP or ethernet interface IPv6 address preferred */
    SYSTEM_EVENT_ETH_START,                /**< ESP32 ethernet start */
    SYSTEM_EVENT_ETH_STOP,                 /**< ESP32 ethernet stop */
    SYSTEM_EVENT_ETH_CONNECTED,            /**< ESP32 ethernet PHY link up */
    SYSTEM_EVENT_ETH_DISCONNECTED,         /**< ESP32 ethernet PHY link down */
    SYSTEM_EVENT_ETH_GOT_IP,               /**< ESP32 ethernet got IP from connected network */
    SYSTEM_EVENT_MAX
} system_event_id_t;

#ifndef SYSTEM_EVENT_AP_STA_GOT_IP6
#define SYSTEM_EVENT_AP_STA_GOT_IP6 SYSTEM_EVENT_GOT_IP6
#endif

typedef wifi_event_sta_scan_done_t        system_event_sta_scan_done_t;
typedef wifi_event_sta_connected_t        system_event_sta_connected_t;
typedef wifi_event_sta_disconnected_t     system_event_sta_disconnected_t;
typedef wifi_event_sta_authmode_change_t  system_event_sta_authmode_change_t;
typedef wifi_event_sta_wps_er_pin_t       system_event_sta_wps_er_pin_t;
typedef wifi_event_sta_wps_fail_reason_t  system_event_sta_wps_fail_reason_t;
typedef wifi_event_ap_staconnected_t      system_event_ap_staconnected_t;
typedef wifi_event_ap_stadisconnected_t   system_event_ap_stadisconnected_t;
typedef wifi_event_ap_probe_req_rx_t      system_event_ap_probe_req_rx_t;

typedef struct {
    tcpip_adapter_ip_info_t ip_info;
    bool ip_changed;
} system_event_sta_got_ip_t;

typedef struct {
    tcpip_adapter_if_t if_index;
    tcpip_adapter_ip6_info_t ip6_info;
} system_event_got_ip6_t;

typedef union {
    system_event_sta_connected_t        connected;
    system_event_sta_disconnected_t     disconnected;
    system_event_sta_scan_done_t        scan_done;
    system_event_sta_authmode_change_t  auth_change;
    system_event_sta_got_ip_t           got_ip;
    system_event_sta_wps_er_pin_t       sta_er_pin;
    system_event_sta_wps_fail_reason_t  sta_er_fail_reason;
    system_event_ap_staconnected_t      sta_connected;
    system_event_ap_stadisconnected_t   sta_disconnected;
    system_event_ap_probe_req_rx_t      ap_probereqrecved;
    system_event_got_ip6_t              got_ip6;
} system_event_info_t;

typedef struct {
    system_event_id_t     event_id;
    system_event_info_t   event_info;
} system_event_t;

typedef esp_err_t (*system_event_handler_t)(system_event_t *event);

esp_err_t esp_event_send(system_event_t *event);
esp_err_t esp_event_process_default(system_event_t *event);
void esp_event_set_default_eth_handlers(void);
void esp_event_set_default_wifi_handlers(void);

#endif /* SYSTEM_EVENT_WIFI_READY */

#ifdef __cplusplus
}
#endif
