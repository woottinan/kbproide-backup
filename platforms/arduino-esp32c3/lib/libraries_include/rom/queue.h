#pragma once

/* Bridge legacy ROM queue API into the Arduino build include path.
 * On ESP32-C3 the BSD queue macros live in newlib's sys/queue.h,
 * so include that directly.
 */
#include <sys/queue.h>
