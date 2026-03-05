#pragma once

/* Expose LwIP DHCP server declarations to Arduino builds without depending on
 * the legacy ESP32 include layout.
 */
#if __has_include("lwip/apps/dhcpserver.h")
#include "lwip/apps/dhcpserver.h"
#elif __has_include("apps/dhcpserver/dhcpserver.h")
#include "apps/dhcpserver/dhcpserver.h"
#else
#error "Unable to locate lwIP dhcpserver headers for ESP32-C3"
#endif
