// ---------------------------------------------------------------------------
// Build variant: set KBIDE_VARIANT env variable before running electron:build
//   default    - all boards + all plugins, only arduino-esp32 platform (~400 MB)
//                users download other platforms via Package Manager
//   full       - all platforms bundled (~7 GB)
//   esp32      - ESP32 boards only: NKP, ESPRobotV2, Rapbit (esp-idf + arduino-esp32 + arduino-esp32c3)
//   esp32c3    - PicoMini only (esp-idf + arduino-esp32c3, skip xtensa toolchain)
//   pico       - GenieBot/PuppyBot (arduino-pico + arduino-rp2350)
// ---------------------------------------------------------------------------
const VARIANT = (process.env.KBIDE_VARIANT || "default").toLowerCase();

const PLATFORM_SETS = {
  default: ["esp-idf", "arduino-esp32"],  // NKP_ONE — esp-idf required for xtensa toolchain
  full:    null,                          // all platforms (~7 GB)
  esp32:   ["esp-idf", "arduino-esp32", "arduino-esp32c3", "arduino-avr"],
  esp32c3: ["esp-idf", "arduino-esp32c3"],
  pico:    ["arduino-pico", "arduino-rp2350"],
};

const BOARD_SETS = {
  default: null,  // all boards (definitions only, no extra platform needed)
  full:    null,
  esp32:   ["NKP_ONE","NKP_V2","NKP_WIFI","ESPRobotV2","Rapbit32","RapbitPro","kidbright","kidbright-arduino","PicoMini","LineSonic","arduino-uno","arduino-nano","arduino-mega"],
  esp32c3: ["PicoMini","arduino-uno","arduino-nano","arduino-mega"],
  pico:    ["GenieBot","GenieBotV2","PuppyBot","PuppyBot6","PuppyBot6-New","TitanBot","MiniPuppy","PuppyGathering"],
};

function buildExtraResources() {
  const selectedPlatforms = PLATFORM_SETS[VARIANT];
  const selectedBoards    = BOARD_SETS[VARIANT];
  const resources = [];

  // boards
  resources.push(selectedBoards
    ? { from: "boards", to: "../boards", filter: selectedBoards.map(b => `${b}/**`).concat(["!*/**"]) }
    : { from: "boards", to: "../boards" });

  // platforms
  if (!selectedPlatforms) {
    resources.push({ from: "platforms", to: "../platforms" });
  } else {
    selectedPlatforms.forEach(p => {
      const entry = { from: `platforms/${p}`, to: `../platforms/${p}` };
      // esp32c3 variant: only needs RISC-V toolchain, skip xtensa (saves 493 MB)
      if (p === "esp-idf" && VARIANT === "esp32c3") {
        entry.filter = ["**", "!tools/xtensa-esp32-elf/**"];
      }
      // esp32 variant: only needs xtensa toolchain, skip riscv32 (saves 2,322 MB)
      if (p === "esp-idf" && VARIANT === "esp32") {
        entry.filter = ["**", "!tools/riscv32-esp-elf/**"];
      }
      resources.push(entry);
    });
  }

  resources.push({ from: "packages", to: "../packages" });
  resources.push({ from: "plugins",  to: "../plugins"  });

  // Write a manifest so the app can identify bundled vs user-downloaded platforms at runtime.
  const fsBuild = require("fs");
  const bundledManifest = { platforms: selectedPlatforms || null };
  try {
    fsBuild.writeFileSync("platforms/bundled.json", JSON.stringify(bundledManifest));
  } catch (e) {
    console.warn("[vue.config] Could not write platforms/bundled.json:", e.message);
  }
  resources.push({ from: "platforms/bundled.json", to: "../platforms/bundled.json" });

  console.log(`[vue.config] KBIDE_VARIANT="${VARIANT}" → platforms: ${selectedPlatforms ? selectedPlatforms.join(", ") : "all"}`);
  return resources;
}

module.exports = {
  runtimeCompiler: true,
  lintOnSave: false,
  productionSourceMap: false,
  devServer: {
    // Force native WS client/server in dev to avoid SockJS version checks
    // between parent window and iframe.
    transportMode: "ws",
  },
  chainWebpack: (config) => {
    // Electron app does not need browser prefetch/preload hints.
    ["prefetch", "preload", "prefetch-index", "preload-index"].forEach(
      (name) => {
        if (config.plugins.has(name)) config.plugins.delete(name);
      }
    );
  },
  configureWebpack: {
    optimization: {

    },
    externals: {
      vue: "Vue",
    },
  },
  pluginOptions: {
    electronBuilder: {
      outputDir: "dist_electron",
      builderOptions: {
        appId: "com.makerasia.ide",
        "mac": {
          "category": "public.app-category.productivity",
          "target": ["dmg"],
        },
        "dmg": {},
        "copyright": "Copyright © 2019 MakerAsia Co.,Ltd",
        extraResources: buildExtraResources(),
        "win": {
          "target": [
            {
              "target": "nsis",
            }
          ]
        },
        "nsis" : {
          "oneClick" : false,
          "perMachine" : false,
          "allowElevation" : false,
          "include" : "build/installer.nsh"
        }
        // options placed here will be merged with default configuration and passed to electron-builder
      },
      chainWebpackMainProcess: config => {
        // Chain webpack config for electron main process only
        console.log("chaingWebpackMainProcess");
        config.merge({
          externals: {
            serialport: "commonjs2 serialport",
            "@serialport/parser-readline":
              "commonjs2 @serialport/parser-readline",
            "@serialport/bindings-cpp": "commonjs2 @serialport/bindings-cpp",
          },
        });
        // Fix: dev mode outputs index.js but package.json says background.js
        // Electron falls back to index.js without app context → require("electron") returns path string
        // Patch dist_electron/package.json to "main": "index.js" after each dev compile
        if (process.env.NODE_ENV !== "production") {
          config.plugin("fix-electron-main-entry").use(
            class FixElectronMainEntry {
              apply(compiler) {
                compiler.hooks.afterEmit.tap("FixElectronMainEntry", () => {
                  const fs = require("fs");
                  const path = require("path");
                  const pkgPath = path.resolve("./dist_electron/package.json");
                  if (fs.existsSync(pkgPath)) {
                    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
                    if (pkg.main !== "index.js") {
                      pkg.main = "index.js";
                      fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
                      console.log('[fix-electron-main-entry] patched dist_electron/package.json → main: "index.js"');
                    }
                  }
                });
              }
            }
          );
        }
      },
      chainWebpackRendererProcess: config => {
        // Chain webpack config for electron renderer process only
        // The following example will set IS_ELECTRON to true in your app
        config.plugin("define").tap(args => {
          args[0]["IS_ELECTRON"] = true;
          return args;
        });
      },
    },
  },
};
