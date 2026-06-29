# KBIDE — Claude Code Reference

**Stack:** Electron 15.5.7 + Vue 2.6.10 + Vuetify 1.5.16 + Monaco Editor + Blockly (custom fork)
**Platform:** Windows (primary), Linux/macOS (build targets)
**Branch convention:** `main` = production, `chore/electron-migration` = current active branch

---

## Architecture Overview

```
KBProIDE/
├── background.js          Electron Main Process (IPC, Serial, Window, Updater)
├── src/                   Vue Renderer Process
│   ├── main.js            Entry — creates $global + $engine Vue instances
│   ├── App.vue            Root component — multipane layout
│   ├── store.js           Vuex (minimal — only raw-code mode toggle)
│   ├── router/            Vue Router (Editor, Simulator, Login, Error pages)
│   └── engine/
│       ├── BoardManager.js
│       ├── PlatformManager.js
│       ├── PluginManager.js
│       ├── PackageManager.js
│       ├── UIManager.js
│       ├── ComponentManager.js
│       ├── components/    editor/, board_selector/, setting/, package/, plugin/, raw_code/
│       ├── utils/         compiler.js, file.js, blockly.js, ai-explain.js, unzip.js, ui.js
│       └── views/         AppToolbar.vue, AppFooter.vue, dialogs/, widgets/
├── boards/                20+ board definitions (see Board Structure below)
├── platforms/             Toolchains — arduino-avr, arduino-esp32, arduino-esp32c3, arduino-pico, arduino-rp2350, esp-idf
├── plugins/               15+ extension packages (BLE, IoT, sensors, ML...)
├── packages/              kbide-extension-pack, kbide-package-clang-format
├── public/                index.html, icons
└── scripts/               clean-electron-cache.js
```

---

## State Architecture

| Object | Type | Purpose |
|--------|------|---------|
| `$global` | Vue instance | Persistent state: editor, board, settings, ui, components |
| `$engine` | Vue instance | Manager instances + utilities |
| `Vuex store` | Vuex | Minimal — raw code mode toggle only |
| `localStorage` | Browser API | Persist `setting.*`, `board.*`, `editor.*` keys |

**DO NOT** add complex state to Vuex — this project uses `$global` / `$engine` pattern instead.

---

## Board Structure

Every board lives in `boards/[BoardName]/`:

```
boards/[BoardName]/
├── config.js          REQUIRED — board metadata
├── block/
│   ├── config.js      Block toolbox/category definitions
│   ├── blocks_*.js    Block shape definitions
│   ├── generators_*.js Code generators (Arduino C/C++)
│   └── block_design/  Blockly XML definitions + arduino_blocks.js
├── include/           C/C++ header files (.h)
├── template.c         C/C++ code template (wraps generated code)
├── compiler.js        Custom compile instructions (optional)
├── context.json       Build context config (optional)
└── static/            Cover image, assets
```

### boards/config.js Fields
```js
module.exports = {
  name: "Display Name",
  platform: "arduino-pico",          // matches platforms/ dir name
  fqbn: "rp2040:rp2040:rpipico",    // fully qualified board name
  download_url: "https://...",       // board package URL
  version: "1.0.0",
  upload_port: "auto",
}
```

---

## Editor Modes

| Mode | Description |
|------|-------------|
| `block` | Visual Blockly drag-and-drop |
| `raw` | Arduino C/C++ source (Monaco Editor) |
| `split` | Both side-by-side |

**File formats:**
- `.bly` — Base64-encoded Blockly XML
- `.ino` — Arduino C/C++ source

---

## Plugin System

Plugins live in `plugins/[PluginName]/` and are loaded dynamically via `PluginManager.js` using `eval()` at runtime. Each plugin contains:
- Block definitions (`block*.js`)
- Code generators (`generator*.js`)
- Metadata config

**Currently available plugins:** KB-BLE, KB-BlynkV2, KB-EEPROM, KB-Exten, KB-HX711WEIGHT, KB-PS3, KB-Pulsein, KB-Robot, KB_ExtenV2, MLBlockSerial, MPU6050, NETPIE, Neopixel, PB-IoTConsole, PB-LineSonic, Smart_Farm, DHT_ESP32-master

---

## Build Variants

Controlled via `KBIDE_VARIANT` env var in `vue.config.js`:

| Variant | Boards Included | Platforms Included |
|---------|----------------|-------------------|
| `full` (default) | All | All (~7GB) |
| `esp32` | ESP32 boards | arduino-esp32, esp-idf (xtensa) |
| `esp32c3` | ESP32-C3 boards | arduino-esp32c3 (RISC-V only) |
| `pico` | RP2040/RP2350 boards | arduino-pico, arduino-rp2350 |

```bash
set KBIDE_VARIANT=esp32 && npm run electron:build
```

---

## NPM Scripts

```bash
npm run electron:serve          # Dev mode (Vue HMR + Electron)
npm run electron:build          # Production build (all platforms)
npm run electron:build:dir      # Build to dir (no installer)
npm run electron:rebuild-serial # Rebuild serialport native module
npm run serve                   # Web-only dev mode (no Electron)
```

**Note:** `electron:serve` clears `ELECTRON_RUN_AS_NODE` before launching to prevent VS Code terminal interference (`set "ELECTRON_RUN_AS_NODE=" && vue-cli-service electron:serve`).

---

## Electron IPC Channels

All handlers are in `background.js`:

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `open-zip-dialog` | renderer → main | Open file picker (.zip) |
| `open-file-dialog` | renderer → main | Open file picker (generic) |
| `save-file-dialog` | renderer → main | Save file picker |
| `serialport-list` | renderer → main | List available COM ports |
| `serialport-open` | renderer → main | Open serial session |
| `serialport-write` | renderer → main | Write data to serial |
| `serialport-close` | renderer → main | Close serial session |
| `serialport-control` | renderer → main | Pause/resume serial |
| `serialport-set-clock` | renderer → main | Set RTC via serial |
| `window-control` | renderer → main | Minimize/maximize/close |
| `window-frame-mode` | renderer → main | Query custom frame mode |
| `package-menu-sync` | renderer → main | Sync board package menus |
| `app-get-version` | renderer → main | Get app version |
| `app-get-path` | renderer → main | Get electron app paths |
| `update:check` | renderer → main | Check for app update |
| `update:download` | renderer → main | Download update |
| `update:install` | renderer → main | Install and restart |
| `update-restart` | renderer → main | Relaunch app |
| `menu:get-structure` | renderer → main (handle) | Get menu tree |
| `menu:run-path` | renderer → main (handle) | Click menu item by path |
| `kbide-calibration-data` | main → renderer | Calibration data from serial |
| `serialport-data:[sessionId]` | main → renderer | Incoming serial data |
| `serialport-status:[sessionId]` | main → renderer | Serial open/close/error |
| `update:state` | main → renderer | Updater state broadcast |
| `update:progress` | main → renderer | Download progress |
| `update:error` | main → renderer | Updater error |
| `menu-template-updated` | main → renderer | Menu structure changed |
| `window-maximize-state` | main → renderer | Window maximize state |

---

## Key Known Issues & Fixes

### ELECTRON_RUN_AS_NODE (VS Code Terminal)
VS Code sets `ELECTRON_RUN_AS_NODE=1` in all terminal sessions. This causes `require("electron")` to return a path string instead of the module, making all Electron APIs (`ipcMain`, `app`, etc.) undefined.

**Fix applied in two places:**
1. `package.json` `electron:serve` script clears the var first
2. `node_modules/vue-cli-plugin-electron-builder/index.js` sets `ELECTRON_RUN_AS_NODE: undefined` in the electron spawn env (fragile — lost on `npm install`)

### Webpack + Electron Main Entry
`vue-cli-plugin-electron-builder` v1.1.2 outputs `dist_electron/index.js` in serve mode but the root `package.json` has `main: "background.js"`. The `fix-electron-main-entry` webpack plugin in `vue.config.js` patches `dist_electron/package.json → main: "index.js"` after each compile.

### serialport Native Module
Must rebuild after `npm install` with `npm run electron:rebuild-serial`. The module is externalized in webpack via `vue.config.js` `chainWebpackMainProcess`.

---

## Extensibility Guide

### Add a New Board
1. Create `boards/[BoardName]/` with `config.js` (see Board Structure above)
2. Add `block/config.js` for toolbox categories
3. Add `block/generators_*.js` for code generation
4. Add `include/` headers and `template.c`
5. Add cover image in `static/`

### Add a New Plugin
1. Create `plugins/[PluginName]/`
2. Add block definitions + generators JS files
3. Register in PluginManager if needed

### Add a New IPC Channel
1. Add handler in `background.js` using `ipcMain.on()` or `ipcMain.handle()`
2. Call from renderer via `ipcRenderer.send()` or `ipcRenderer.invoke()`
3. Document channel name in this file

---

## UI Auto-scaling
Window content scales automatically based on width:
- Base width: 1600px
- Min factor: 0.3, Max factor: 0.9
- Applied via `webContents.setZoomFactor()` on window resize/maximize

Custom window frame (titlebar) enabled on Windows when `KBIDE_CUSTOM_FRAME !== "0"`.

---

## Development Notes

- **Vue 2** — do NOT use Vue 3 APIs (Composition API, `defineComponent`, etc.)
- **Vuetify 1.x** — use Vuetify 1 component names (`v-toolbar`, not `v-app-bar`)
- **Electron 15** — uses older Electron APIs; some modern Electron APIs may differ
- **webPreferences** — `nodeIntegration: true`, `contextIsolation: false` (legacy mode)
- **No TypeScript** — pure JavaScript throughout
- **ESLint** — configured in `.eslintrc.js`; run `npm run lint` before committing
