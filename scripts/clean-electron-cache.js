const fs = require("fs");
const path = require("path");

const rootDir = process.cwd();
const targets = [
  path.join(rootDir, "dist_electron"),
  path.join(rootDir, "node_modules", ".cache"),
];

for (const target of targets) {
  try {
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
      console.log("[clean-electron-cache] removed:", target);
    }
  } catch (err) {
    console.warn("[clean-electron-cache] skip:", target, err.message);
  }
}

