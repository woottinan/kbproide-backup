#include <stdint.h>

#include "soc/soc_caps.h"
#include "driver/gpio.h"
#include "esp32-hal-ledc.h"

#if SOC_RTCIO_PIN_COUNT > 0
#include "soc/rtc_io_periph.h"
#endif

// ---------------------------------------------------------------------------
// Symbol compatibility shims bridging legacy Arduino ESP32 binaries with the
// newer ESP-IDF toolchain used by KBProIDE.
// ---------------------------------------------------------------------------

// TwoWire::begin compatibility shim (old signature used unsigned int for freq).
extern "C" bool _ZN7TwoWire5beginEiim(int, int, unsigned long);

extern "C" bool _ZN7TwoWire5beginEiij(int sda, int scl, unsigned int frequency) {
  return _ZN7TwoWire5beginEiim(sda, scl, static_cast<unsigned long>(frequency));
}

// TwoWire::setClock compatibility shim (old signature used unsigned int).
extern "C" void _ZN7TwoWire8setClockEm(unsigned long);

extern "C" void _ZN7TwoWire8setClockEj(unsigned int frequency) {
  _ZN7TwoWire8setClockEm(static_cast<unsigned long>(frequency));
}

// HardwareSerial::begin compatibility shim (second argument used to be unsigned long).
extern "C" void _ZN14HardwareSerial5beginEmjaabm(unsigned long,
                                                 unsigned int,
                                                 signed char,
                                                 signed char,
                                                 bool,
                                                 unsigned long);

extern "C" void _ZN14HardwareSerial5beginEmmaabm(unsigned long baud,
                                                 unsigned long config,
                                                 signed char rx_pin,
                                                 signed char tx_pin,
                                                 bool invert,
                                                 unsigned long timeout) {
  _ZN14HardwareSerial5beginEmjaabm(
      baud,
      static_cast<unsigned int>(config),
      rx_pin,
      tx_pin,
      invert,
      timeout);
}

// ESP timer compatibility shim.  Newer IDF no longer exposes this helper, but
// legacy Arduino binaries reference it.  Modern clock code updates APB
// frequency elsewhere so a no-op is sufficient.
extern "C" void esp_timer_impl_update_apb_freq(uint32_t apb_freq) {
  (void)apb_freq;
}

#if SOC_LEDC_SUPPORTED
#ifdef SOC_LEDC_SUPPORT_HS_MODE
static constexpr uint8_t kLegacyLedcChannels = (SOC_LEDC_CHANNEL_NUM << 1);
#else
static constexpr uint8_t kLegacyLedcChannels = SOC_LEDC_CHANNEL_NUM;
#endif

struct LegacyLedcConfig {
  bool configured = false;
  uint32_t freq = 0;
  uint8_t resolution = 0;
  int8_t pin = -1;
};

static LegacyLedcConfig legacyLedcConfig[kLegacyLedcChannels];
static constexpr uint32_t kDefaultLedcFreq = 1000;
static constexpr uint8_t kDefaultLedcResolution = 8;

extern "C" double ledcSetup(uint8_t channel, double freq, uint8_t resolution_bits) {
  if (channel >= kLegacyLedcChannels) {
    return 0.0;
  }
  LegacyLedcConfig &cfg = legacyLedcConfig[channel];
  cfg.configured = true;
  cfg.freq = (freq > 0.0) ? static_cast<uint32_t>(freq + 0.5) : kDefaultLedcFreq;
  cfg.resolution = resolution_bits ? resolution_bits : kDefaultLedcResolution;
  return static_cast<double>(cfg.freq);
}

extern "C" void ledcAttachPin(uint8_t pin, uint8_t channel) {
  if (channel >= kLegacyLedcChannels) {
    return;
  }
  LegacyLedcConfig &cfg = legacyLedcConfig[channel];
  if (!cfg.configured) {
    cfg.freq = kDefaultLedcFreq;
    cfg.resolution = kDefaultLedcResolution;
    cfg.configured = true;
  }
  if (ledcAttachChannel(pin, cfg.freq, cfg.resolution, channel)) {
    cfg.pin = static_cast<int8_t>(pin);
    cfg.freq = ledcReadFreq(pin);
  }
}

extern "C" void ledcDetachPin(uint8_t pin) {
  ledcDetach(pin);
  for (auto &cfg : legacyLedcConfig) {
    if (cfg.pin == static_cast<int8_t>(pin)) {
      cfg.pin = -1;
    }
  }
}
#endif  // SOC_LEDC_SUPPORTED

// ---------------------------------------------------------------------------
// Legacy RTC GPIO descriptor table expected by older Arduino core builds.
// The newer IDF exposes rtc_io_desc/rtc_io_num_map instead, so we build an
// on-demand compatibility table with the legacy layout.
// ---------------------------------------------------------------------------

#if SOC_RTCIO_PIN_COUNT > 0
extern "C" {
extern const rtc_io_desc_t rtc_io_desc[SOC_RTCIO_PIN_COUNT];
extern const int rtc_io_num_map[SOC_GPIO_PIN_COUNT];
}

typedef struct {
  uint32_t reg;
  uint32_t mux;
  uint32_t func;
  uint32_t ie;
  uint32_t pullup;
  uint32_t pulldown;
  uint32_t slpsel;
  uint32_t slpie;
  uint32_t hold;
  uint32_t hold_force;
  uint32_t drv_v;
  uint32_t drv_s;
  int rtc_num;
} rtc_gpio_desc_t;

extern "C" {
rtc_gpio_desc_t rtc_gpio_desc[SOC_GPIO_PIN_COUNT];
}

static struct RtcDescCompatInit {
  RtcDescCompatInit() {
    for (int gpio = 0; gpio < SOC_GPIO_PIN_COUNT; ++gpio) {
      rtc_gpio_desc_t &dst = rtc_gpio_desc[gpio];
      dst = {};

      if (gpio >= SOC_GPIO_PIN_COUNT) {
        continue;
      }

      int rtcio = rtc_io_num_map[gpio];
      if (rtcio < 0 || rtcio >= SOC_RTCIO_PIN_COUNT) {
        dst.rtc_num = -1;
        continue;
      }

      const rtc_io_desc_t &src = rtc_io_desc[rtcio];
      dst.reg = src.reg;
      dst.mux = src.mux;
      dst.func = src.func;
      dst.ie = src.ie;
      dst.pullup = src.pullup;
      dst.pulldown = src.pulldown;
      dst.slpsel = src.slpsel;
      dst.slpie = src.slpie;
      dst.hold = src.hold;
      dst.hold_force = src.hold_force;
      dst.drv_v = src.drv_v;
      dst.drv_s = src.drv_s;
      dst.rtc_num = src.rtc_num;
    }
  }
} rtc_desc_compat_init{};
#else
typedef struct {
  uint32_t reg;
  uint32_t mux;
  uint32_t func;
  uint32_t ie;
  uint32_t pullup;
  uint32_t pulldown;
  uint32_t slpsel;
  uint32_t slpie;
  uint32_t hold;
  uint32_t hold_force;
  uint32_t drv_v;
  uint32_t drv_s;
  int rtc_num;
} rtc_gpio_desc_t;

extern "C" {
rtc_gpio_desc_t rtc_gpio_desc[GPIO_PIN_COUNT] = {};
}
#endif  // SOC_RTCIO_PIN_COUNT > 0
