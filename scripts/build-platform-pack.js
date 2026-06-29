/**
 * build-platform-pack.js
 * สร้าง zip แต่ละ platform สำหรับ KBIDE Package Manager
 *
 * Usage:
 *   node scripts/build-platform-pack.js <platform-id>
 *   node scripts/build-platform-pack.js all          ← zip ทุก platform ทีละอัน
 *
 * Platform IDs:
 *   arduino-esp32     → NKP_ONE, NKP_V2, NKP_WIFI, ESPRobotV2, Rapbit32, RapbitPro, kidbright-arduino
 *   arduino-esp32c3   → PicoMini
 *   arduino-pico      → GenieBot, GenieBotV2, PuppyBot, TitanBot
 *   arduino-rp2350    → MiniPuppy, PuppyBot6, PuppyBot6-New, PuppyGathering
 *   arduino-avr       → arduino-uno, arduino-nano, arduino-mega, LineSonic
 *   esp-idf           → kidbright
 *
 * Output:
 *   <platform-id>-v<version>.zip   (upload ไปที่ DO Space: platforms/<platform-id>-v<version>.zip)
 *
 * Zip structure (extractPack strips first level):
 *   <platform-id>-v<version>/
 *     platforms/
 *       <platform-id>/
 *         ... toolchain files
 *
 * After extract to extensionsDir:
 *   extensionsDir/platforms/<platform-id>/   ← compiler finds it here
 */

const path = require("path");
const fs = require("fs");
const archiver = require("archiver");

const ROOT = path.resolve(__dirname, "..");
const PLATFORMS_DIR = path.join(ROOT, "platforms");
const VERSION = "1.0.0";

const ALL_PLATFORMS = [
  "arduino-esp32",
  "arduino-esp32c3",
  "arduino-pico",
  "arduino-rp2350",
  "arduino-avr",
  "esp-idf",
];

const arg = process.argv[2];

if (!arg) {
  console.error("Usage: node scripts/build-platform-pack.js <platform-id|all>");
  console.error("  platform-id: " + ALL_PLATFORMS.join(" | "));
  process.exit(1);
}

const targets = arg === "all" ? ALL_PLATFORMS : [arg];

for (const id of targets) {
  if (!ALL_PLATFORMS.includes(id)) {
    console.error(`Unknown platform: "${id}". Valid: ${ALL_PLATFORMS.join(", ")}`);
    process.exit(1);
  }
}

// ── zip one platform ──────────────────────────────────────────────
function zipPlatform(id) {
  const srcDir = path.join(PLATFORMS_DIR, id);
  if (!fs.existsSync(srcDir)) {
    console.error(`[SKIP] ${id}: directory not found at ${srcDir}`);
    return Promise.resolve();
  }

  const outName = `${id}-v${VERSION}.zip`;
  const outPath = path.join(ROOT, outName);
  const topDir  = `${id}-v${VERSION}`;

  console.log(`\n▶ Zipping ${id}...`);
  console.log(`  Source : ${srcDir}`);
  console.log(`  Output : ${outPath}`);

  return new Promise((resolve, reject) => {
    const output  = fs.createWriteStream(outPath);
    const archive = archiver("zip", { zlib: { level: 1 } }); // level 1 = fast (binaries don't compress much)

    let lastLog = Date.now();

    archive.on("progress", (p) => {
      const now = Date.now();
      if (now - lastLog >= 3000) {
        const mb      = (p.fs.processedBytes / 1024 / 1024).toFixed(0);
        const entries = p.entries.processed;
        process.stdout.write(`\r  ${entries} files, ${mb} MB...`);
        lastLog = now;
      }
    });

    archive.on("error", reject);

    output.on("close", () => {
      const sizeBytes = archive.pointer();
      const sizeMB    = (sizeBytes / 1024 / 1024).toFixed(1);
      console.log(`\r  ✅ Done: ${outName}  (${sizeMB} MB, ${sizeBytes} bytes)\n`);
      console.log(`  Registry entry for ${id}:`);
      console.log(`    "url": "https://princebot-kbide.sgp1.digitaloceanspaces.com/platforms/${outName}",`);
      console.log(`    "size": ${sizeBytes},`);
      resolve();
    });

    archive.pipe(output);
    archive.directory(srcDir, `${topDir}/platforms/${id}`);
    archive.finalize();
  });
}

// ── run sequentially ──────────────────────────────────────────────
(async () => {
  console.log(`Building ${targets.length} platform zip(s): ${targets.join(", ")}`);
  for (const id of targets) {
    await zipPlatform(id);
  }
  console.log("\nAll done. Upload zip files to DO Space → platforms/ folder");
  console.log("Then update registry.json with the correct size values shown above.");
})();