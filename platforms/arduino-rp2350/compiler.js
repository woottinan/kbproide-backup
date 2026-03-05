// platforms/arduino-rp2350/compiler.js
const util = require("util");
const fs = require("fs");
const path = require("path");
const execPromise = util.promisify(require("child_process").exec);
const exec = require("child_process").exec;
const engine = Vue.prototype.$engine;
const { default: PQueue } = engine.util.requireFunc("p-queue");
const GB = Vue.prototype.$global;
const mkdirp = engine.util.requireFunc("mkdirp");
let lastCompiledBoardName = null;

//---- setup dir and config ----//
const platformName = "arduino-rp2350";
const platformDirectory = `${engine.util.platformDir}/${platformName}`;

const platform_path = platformDirectory + "/sdk";
const python3_path =
  platformDirectory + "/tools/pqt-python3/1.0.1-base-3a57aed-1/python3";
const compiler_path = platformDirectory + "/tools/pqt-gcc/4.1.0-1aec55e/bin/";
const uf2conv_path = platform_path + "/tools/uf2conv.py";
const picotool_path =
  platformDirectory + "/tools/pqt-picotool/4.1.0-1aec55e/picotool.exe";

// ---------- logging helpers (with color & UI channel) ----------
const supportsAnsi = () => process.stdout && process.stdout.isTTY;
const colorize = (s, code) => (supportsAnsi() ? `\x1b[${code}m${s}\x1b[0m` : s);
const c = {
  red: (s) => colorize(s, 31),
  yellow: (s) => colorize(s, 33),
  green: (s) => colorize(s, 32),
  cyan: (s) => colorize(s, 36),
};

function emitUILog(level, text) {
  // ช่องทางเดิม
  GB.$emit("compile-log", `[arduino-rp2350] : ${text}`);
  // ช่องทางใหม่มี level ให้ UI จัดสีได้
  GB.$emit("compile-log-html", { level, text });
}

const log = (msg) => {
  console.log(`[arduino-rp2350] : ${msg}`);
  emitUILog("info", msg);
};
const logWarn = (msg) => {
  console.log(c.yellow(`[arduino-rp2350] : ${msg}`));
  emitUILog("warn", msg);
};
const logError = (msg) => {
  console.log(c.red(`[arduino-rp2350] : ${msg}`));
  emitUILog("error", msg);
};

const ospath = function (p) {
  if (process.platform == "win32") {
    return p.replace(/\//g, "\\\\");
  }
  return p;
};

const getFileName = (file) => path.basename(file);
const getName = (file) => getFileName(file).split(".")[0];

// ---------- diagnostics helpers (ทำเส้นแดงใน editor) ----------
function parseGccDiagnostics(raw) {
  const lines = String(raw || "").split(/\r?\n/);
  const out = [];
  const rx1 =
    /^(.+?):(\d+):(\d+):\s+(fatal error|error|warning|note):\s+(.+)$/i;
  const rx2 = /^(.+?):(\d+):\s+(fatal error|error|warning|note):\s+(.+)$/i;
  for (const ln of lines) {
    let m = ln.match(rx1);
    if (m) {
      const [, file, l, c, sev, msg] = m;
      out.push({
        file,
        line: Math.max(1, parseInt(l, 10)),
        column: Math.max(1, parseInt(c, 10)),
        endLine: Math.max(1, parseInt(l, 10)),
        endColumn: Math.max(2, parseInt(c, 10) + 1),
        message: msg.trim(),
        severity: /warning/i.test(sev) ? "warning" : "error",
      });
      continue;
    }
    m = ln.match(rx2);
    if (m) {
      const [, file, l, sev, msg] = m;
      out.push({
        file,
        line: Math.max(1, parseInt(l, 10)),
        column: 1,
        endLine: Math.max(1, parseInt(l, 10)),
        endColumn: 2,
        message: msg.trim(),
        severity: /warning/i.test(sev) ? "warning" : "error",
      });
    }
  }
  return out;
}

function emitEditorDiagnostics(raw) {
  const diags = parseGccDiagnostics(raw).filter((d) => d.severity === "error");
  if (!diags.length) return;
  GB.$emit("editor-diagnostics", {
    origin: "arduino-rp2350",
    diagnostics: diags,
  });
}

function clearEditorDiagnostics() {
  GB.$emit("editor-diagnostics", { origin: "arduino-rp2350", diagnostics: [] });
}

// --- Pretty error formatting (no huge JSON/cmd dump) ---
const shortPath = (p) => (p ? String(p).split(/[\\/]/).pop() : "");
function formatPrettyError({ message, stderr, stage, file }) {
  const text = (stderr || message || "").replace(/\r/g, "");
  // GCC/Clang form: path/file.cpp:line:col: error|warning: msg
  const m = text.match(
    /([A-Za-z]:[\\/].*?|\S*?)([^:\\/\n]*\.(?:c|cpp)):(\d+)(?::(\d+))?:\s*(error|warning):\s*([^\n]+)/i
  );
  let loc = "",
    kind = "ERROR",
    msg = "",
    blockNote = "";
  if (m) {
    const fname = shortPath(m[2]);
    const line = m[3],
      col = m[4] || "";
    kind = (m[5] || "error").toUpperCase();
    msg = (m[6] || "").trim();
    loc = `${fname}:${line}${col ? ":" + col : ""}`;

    // ถ้าเป็น sketch.cpp ลองแมปไปยังบล็อกในโหมดบล็อก
    if (
      (stage === "compile" || stage === "link") &&
      /sketch\.cpp$/i.test(fname)
    ) {
      const b = findBlockByLine(parseInt(line, 10));
      if (b) blockNote = ` [BLOCK: ${b.label || b.id}]`;
    }
  }
  const n = text.match(/note:.*previously declared.*?:(\d+)(?::(\d+))?/i);
  const prev = n
    ? ` (ประกาศไว้ก่อนที่บรรทัด ${n[1]}${n[2] ? ":" + n[2] : ""})`
    : "";
  const header =
    (stage ? stage.toUpperCase() : "ERROR") + (loc ? ` @ ${loc}` : "");
  if (msg) return `${header}${blockNote} — ${msg}${prev}`;

  // fallback
  const first = (text.split("\n").find((l) => l.trim()) || "").trim();
  const f = shortPath(file);
  return `${header}${blockNote}${f ? " " + f : ""} — ${
    first || "ไม่ทราบสาเหตุ"
  }`;
}

// ===== Block-index helpers (สำหรับโหมดบล็อก) =====
let BLOCK_INDEX = null;
/**
 * ก่อนโค้ดของแต่ละบล็อกควรมีคอมเมนต์มาร์กเกอร์ เช่น:
 *   // [KBIDE_BLOCK id="move_forward" label="Move Forward (speed:50)"]
 */
const BLOCK_MARKER_RE =
  /^\s*\/\/\s*\[KBIDE_BLOCK\s+id="([^"]+)"(?:\s+label="([^"]*)")?\s*\]\s*$/;

/** สแกน sourceCode คืน [{id,label,startLine,endLine}, ...] */
function buildBlockIndexFromSource(sourceCode) {
  const lines = sourceCode.replace(/\r/g, "").split("\n");
  const marks = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(BLOCK_MARKER_RE);
    if (m)
      marks.push({
        id: m[1],
        label: m[2] || "",
        startLine: i + 1,
        endLine: null,
      });
  }
  for (let i = 0; i < marks.length; i++) {
    marks[i].endLine =
      i + 1 < marks.length ? marks[i + 1].startLine - 1 : lines.length;
  }
  return marks;
}
/** หา block ที่ครอบบรรทัด line (1-based) */
function findBlockByLine(line) {
  if (!BLOCK_INDEX || !BLOCK_INDEX.length) return null;
  for (const b of BLOCK_INDEX) {
    if (line >= b.startLine && line <= b.endLine) return b;
  }
  return null;
}

/** ให้ error ที่โยนออกไปมี stderr/stdout เสมอ + ส่ง diagnostics เข้า editor */
function enrichAndThrow({ stage, file, execErr, prettyMessage, cb }) {
  logError(prettyMessage);
  if (execErr && (execErr.stderr || execErr.stdout || execErr.message)) {
    emitEditorDiagnostics(execErr.stderr || execErr.stdout || execErr.message);
  }
  if (typeof cb === "function") cb(prettyMessage);
  const ex = new Error(prettyMessage);
  ex.error = prettyMessage;
  ex.stderr = (execErr && (execErr.stderr != null ? execErr.stderr : "")) || "";
  ex.stdout = (execErr && (execErr.stdout != null ? execErr.stdout : "")) || "";
  ex.stage = stage;
  ex.file = file;
  throw ex;
}

//=====================================//
async function compile(rawCode, boardName, config, cb) {
  log(`compiler.compile platformDir = ${platformDirectory}`);

  const currentBoardName =
    (GB.board && GB.board.board_info && GB.board.board_info.name) || "";
  const boardDirectory = `${engine.util.boardDir}/${currentBoardName}`;
  const boardContext = JSON.parse(
    fs.readFileSync(boardDirectory + "/context.json", "utf8")
  );
  const build_dir = `${boardDirectory}/build`;
  const boardChanged = lastCompiledBoardName !== currentBoardName;

  if (!GB.not_first_compile || boardChanged) {
    if (fs.existsSync(build_dir)) {
      // Clear build folder
      engine.util.rmdirf(build_dir);
    }
    mkdirp.sync(build_dir);

    GB.not_first_compile = true;
    lastCompiledBoardName = currentBoardName;
  } else if (!fs.existsSync(build_dir)) {
    mkdirp.sync(build_dir);
  }

  const requiredDirs = [
    `${build_dir}/Invn`,
    `${build_dir}/Invn/Devices`,
    `${build_dir}/Invn/Devices/Drivers`,
    `${build_dir}/Invn/Devices/Drivers/Icm20948`,
  ];

  requiredDirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      log(`Created missing directory: ${dir}`);
    }
  });

  let sourceCode = "";
  let codeContext = {};
  if (config.isSourceCode) {
    // code mode
    sourceCode = rawCode;

    // Search includes → collect plugin sources
    codeContext = {
      plugins_sources: [],
      plugins_includes_switch: [],
    };
    const pluginInfo = GB.plugin.pluginInfo;
    const incsRex = /#include\s*(?:\<|\")(.*?\.h)(?:\>|\")/gm;
    let m;
    while ((m = incsRex.exec(sourceCode))) {
      let incFile = m[1].trim();
      let includedPlugin = pluginInfo.categories.find(
        (obj) =>
          obj.sourceFile.includes(incFile) &&
          !codeContext.plugins_includes_switch.includes(obj.sourceIncludeDir)
      );
      if (includedPlugin) {
        log(`Include Plugin to compiler => ${includedPlugin.category.name}`);
        codeContext.plugins_includes_switch.push(
          includedPlugin.sourceIncludeDir
        );
        let cppFiles = includedPlugin.sourceFile
          .filter((el) => el.endsWith(".cpp") || el.endsWith(".c"))
          .map((el) => includedPlugin.sourceIncludeDir + "/" + el);
        codeContext.plugins_sources.push(...cppFiles);
      }
    }
  } else {
    // block mode → use codegen
    let codegen = null;
    if (fs.existsSync(`${boardDirectory}/codegen.js`)) {
      codegen = require(`${boardDirectory}/codegen.js`);
    } else {
      codegen = engine.util.requireFunc(`${platformDirectory}/codegen`);
    }
    if (codegen) {
      const res = codegen.generate(rawCode);
      sourceCode = res.sourceCode;
      codeContext = res.codeContext || {};
    }
  }

  const sketch_path = `${build_dir}/sketch.cpp`;
  fs.writeFileSync(sketch_path, sourceCode, "utf8");

  // สร้างดัชนีบล็อกจากซอร์ส (ถ้ามีมาร์กเกอร์)
  try {
    BLOCK_INDEX = buildBlockIndexFromSource(sourceCode);
    if (BLOCK_INDEX && BLOCK_INDEX.length) {
      log(`Indexed ${BLOCK_INDEX.length} code blocks for error mapping.`);
    } else {
      BLOCK_INDEX = null;
    }
  } catch {
    BLOCK_INDEX = null;
  }

  log(">>> Compile Files ...");

  const arduino_version = boardContext.arduino_version || "10607";

  // Compiler
  let compiler = {};
  compiler.path = compiler_path;

  compiler.libraries = {};
  compiler.libraries.ldflags = "";

  // ปิด warning ทั้งหมดเพื่อกัน dialog รบกวน
  compiler.warning_flags = "-w";

  let build = {};

  // ตั้งค่า build ที่สำคัญ
  build.chip = "rp2350";
  build.flash_total = "4194304";
  build.flash_length = "4194304";
  build.eeprom_start = "0";
  build.fs_start = "0";
  build.fs_end = "0";

  build.flags = {};
  build.flags.optimize = "-Os";
  build.flags.rtti = "-fno-rtti";
  build.flags.cmsis = "-DARM_MATH_CM33_FAMILY";
  build.flags.libstdcpp = "-lstdc++";
  build.flags.exceptions = "-fno-exceptions";
  build.flags.stackprotect = "";

  build.libpico = "libpico.a";
  build.libpicow = "";
  build.boot2 = "boot2_w25q64jv_4_padded_checksum";
  build.libpicowdefs = "-DLWIP_IPV6=0 -DLWIP_IPV4=1";
  build.wificc = "-DWIFICC=CYW43_COUNTRY_WORLDWIDE";
  build.debugscript = "picoprobe.tcl";
  build.picodebugflags = "";

  build.extra_flags = "";

  // board override
  build.board = GB.board.board_info.name;
  build.arch = "RP2350";
  build.f_cpu = "150000000L";
  build.usbpid = "0x0005";
  build.usbvid = "0x2E8A";
  build.usbpwr = "-DUSBD_MAX_POWER_MA=250";
  build.usb_manufacturer = `-DUSB_MANUFACTURER=\\"puppybot6\\"`;
  build.usb_product = `-DUSB_PRODUCT=\\"puppybot6\\"`;
  build.ram_length = "524288";
  build.psram_length = 0;

  build.variant = GB.board.board_info.name;
  build.debug_port = "";
  build.debug_level = "";
  build.picodebugflags = "-DENABLE_PICOTOOL_USB";

  const libpicow_path = build.libpicow
    ? `"${platform_path}/lib/${build.chip}/${build.libpicow}"`
    : "";

  // overridden by board context.json
  if (boardContext.build) {
    build = { ...build, ...boardContext.build };
  }

  compiler.netdefines = `-DPICO_CYW43_ARCH_THREADSAFE_BACKGROUND=1 -DCYW43_LWIP=1 ${build.libpicowdefs} -DLWIP_IGMP=1 -DLWIP_CHECKSUM_CTRL_PER_NETIF=1`;

  compiler.defines = `-DPICO_RP2350 -DCFG_TUSB_MCU=OPT_MCU_RP2350 ${
    build.usbvid
  } ${build.usbpwr} ${build.usb_manufacturer} ${
    build.usb_product
  } -DARDUINO_VARIANT="${
    build.variant || GB.board.board_info.name
  }" -DTARGET_RP2350 -DPICO_FLASH_SIZE_BYTES=${build.flash_total}`;

  compiler.includes = `-iprefix"${platform_path}" "@${platform_path}/lib/${build.chip}/platform_inc.txt" "@${platform_path}/lib/core_inc.txt" "-I${platform_path}/include" "-I${platform_path}/pico-sdk/src/${build.chip}/hardware_structs/include"`;

  compiler.flags = `-mcpu=cortex-m33 -march=armv8-m.main+fp+dsp -mthumb -mfloat-abi=softfp -mcmse -ffunction-sections -fdata-sections -fno-exceptions`;

  compiler.wrap = `"@${platform_path}/lib/${build.chip}/platform_wrap.txt" "@${platform_path}/lib/core_wrap.txt"`;

  compiler.libbearssl = `"${platform_path}/lib/${build.chip}/libbearssl.a"`;

  compiler.c = {};
  compiler.c.cmd = "arm-none-eabi-gcc";
  compiler.c.flags = `-c ${compiler.warning_flags} ${compiler.defines} ${compiler.flags} -MMD ${compiler.includes} -std=gnu17 -g -pipe`;

  compiler.c.elf = {};
  compiler.c.elf.cmd = "arm-none-eabi-g++";
  compiler.c.elf.flags = `${compiler.warning_flags} ${compiler.defines} ${compiler.flags} ${build.flags.optimize} -u _printf_float -u _scanf_float`;

  compiler.S = {};
  compiler.S.cmd = "arm-none-eabi-gcc";
  compiler.S.flags = `-c ${compiler.warning_flags} -g -x assembler-with-cpp -MMD ${compiler.includes} -g ${build.flags.cmsis}`;

  compiler.cpp = {};
  compiler.cpp.cmd = "arm-none-eabi-g++";
  compiler.cpp.flags = `-c ${compiler.warning_flags} ${compiler.defines} ${compiler.flags} -MMD ${compiler.includes} ${build.flags.rtti} -std=gnu++17 -g -pipe`;

  compiler.ar = {};
  compiler.ar.cmd = "arm-none-eabi-ar";
  compiler.ar.flags = "rcs";

  compiler.objcopy = {};
  compiler.objcopy.cmd = "arm-none-eabi-objcopy";
  compiler.objcopy.eep = {};
  compiler.objcopy.eep.flags =
    "-O ihex -j .eeprom --set-section-flags=.eeprom=alloc,load --no-change-warnings --change-section-lma .eeprom=0";

  compiler.elf2hex = {};
  compiler.elf2hex.cmd = "arm-none-eabi-objcopy";
  compiler.elf2hex.bin = {};
  compiler.elf2hex.bin.flags = "-O binary";
  compiler.elf2hex.hex = {};
  compiler.elf2hex.hex.flags = "-O ihex -R .eeprom";

  const undefined_symbols_flags = [
    "-Wl,--undefined=runtime_init_install_ram_vector_table",
    "-Wl,--undefined=__pre_init_runtime_init_clocks",
    "-Wl,--undefined=__pre_init_runtime_init_bootrom_reset",
    "-Wl,--undefined=__pre_init_runtime_init_early_resets",
    "-Wl,--undefined=__pre_init_runtime_init_usb_power_down",
    "-Wl,--undefined=__pre_init_runtime_init_clocks",
    "-Wl,--undefined=__pre_init_runtime_init_post_clock_resets",
    "-Wl,--undefined=__pre_init_runtime_init_spin_locks_reset",
    "-Wl,--undefined=__pre_init_runtime_init_boot_locks_reset",
    "-Wl,--undefined=__pre_init_runtime_init_bootrom_locking_enable",
    "-Wl,--undefined=__pre_init_runtime_init_mutex",
    "-Wl,--undefined=__pre_init_runtime_init_default_alarm_pool",
    "-Wl,--undefined=__pre_init_first_per_core_initializer",
    "-Wl,--undefined=__pre_init_runtime_init_per_core_bootrom_reset",
    "-Wl,--undefined=__pre_init_runtime_init_per_core_h3_irq_registers",
    "-Wl,--undefined=__pre_init_runtime_init_per_core_irq_priorities",
  ].join(" ");

  compiler.ldflags = `${compiler.wrap} -Wl,--cref -Wl,--check-sections -Wl,--gc-sections -Wl,--unresolved-symbols=report-all -Wl,--warn-common -Wl,-z,noexecstack ${undefined_symbols_flags}`;

  compiler.size = {};
  compiler.size.cmd = "arm-none-eabi-size";

  compiler.define = "-DARDUINO="; // not used

  compiler.readelf = {};
  compiler.readelf.cmd = "arm-none-eabi-readelf";

  compiler.c.extra_flags = "";
  compiler.c.elf.extra_flags = "";
  compiler.cpp.extra_flags = "";
  compiler.S.extra_flags = "";
  compiler.ar.extra_flags = "";
  compiler.elf2hex.extra_flags = "";

  // Compile patterns
  let recipe = {};

  // Compile c files
  recipe.c_o_pattern = `"${compiler.path}${compiler.c.cmd}" ${compiler.c.flags} -DF_CPU=${build.f_cpu} -DARDUINO=${arduino_version} -DARDUINO_${build.board} -DBOARD_NAME="${build.board}" -DARDUINO_ARCH_${build.arch} ${compiler.c.extra_flags} ${build.extra_flags} ${build.debug_port} ${build.debug_level} ${build.flags.optimize} {includes} "{source_file}" -o "{object_file}"`;

  // Compile c++ files
  recipe.cpp_o_pattern = `"${compiler.path}${compiler.cpp.cmd}" -I "${build_dir}/core" ${compiler.netdefines} ${compiler.cpp.flags} -DF_CPU=${build.f_cpu} -DARDUINO=${arduino_version} -DARDUINO_${build.board} -DBOARD_NAME="${build.board}" -DARDUINO_ARCH_${build.arch} ${compiler.cpp.extra_flags} ${build.extra_flags} ${build.debug_port} ${build.debug_level} ${build.flags.optimize} ${build.wificc} {includes} "{source_file}" -o "{object_file}"`;

  // Compile S files
  recipe.S_o_pattern = `"${compiler.path}${compiler.S.cmd}" ${compiler.S.flags} -DF_CPU=${build.f_cpu} -DARDUINO=${arduino_version} -DARDUINO_${build.board} -DBOARD_NAME="${build.board}" -DARDUINO_ARCH_${build.arch} ${compiler.S.extra_flags} ${build.extra_flags} ${build.debug_port} ${build.debug_level} {includes} "{source_file}" -o "{object_file}"`;

  // Create archives
  recipe.ar_pattern = `"${compiler.path}${compiler.ar.cmd}" ${compiler.ar.flags} ${compiler.ar.extra_flags} "{archive_file}" "{object_file}"`;

  // Generate linker map with specific flash sizes/locations
  recipe.linking_prelink1_pattern = `"${python3_path}" -I "${platform_path}/tools/simplesub.py" --input "${platform_path}/lib/${build.chip}/memmap_default.ld" --out "${build_dir}/memmap_default.ld" --sub __FLASH_LENGTH__ ${build.flash_length} --sub __EEPROM_START__ ${build.eeprom_start} --sub __FS_START__ ${build.fs_start} --sub __FS_END__ ${build.fs_end} --sub __RAM_LENGTH__ ${build.ram_length} --sub __PSRAM_LENGTH__ ${build.psram_length}`;
  // Compile boot stage 2 blob
  recipe.linking_prelink2_pattern = `"${compiler.path}${compiler.S.cmd}" ${compiler.c.elf.flags} ${compiler.c.elf.extra_flags} -c "${platform_path}/boot2/rp2040/${build.boot2}.S" "-I${platform_path}/pico-sdk/src/${build.chip}/hardware_regs/include" "-I${platform_path}/pico-sdk/src/common/pico_binary_info/include" -o "${build_dir}/boot2.o"`;
  // Combine gc-sections, archives, and objects
  recipe.c_combine_pattern = `"${compiler.path}${compiler.c.elf.cmd}" "-L${build_dir}" ${compiler.c.elf.flags} ${compiler.c.elf.extra_flags} ${compiler.ldflags} "-Wl,--script=${build_dir}/memmap_default.ld" "-Wl,-Map,${build_dir}/firmware.map" -o "{elf_file}" -Wl,--start-group {object_files} "{archive_file}" "${build_dir}/boot2.o" "${platform_path}/lib/${build.chip}/ota.o" "${platform_path}/lib/${build.chip}/libpico.a" ${libpicow_path} ${compiler.libbearssl} -lm -lc ${build.flags.libstdcpp} -lc -Wl,--end-group`;

  // Create output (UF2 file)
  recipe.objcopy_uf2_pattern = `"${picotool_path}" uf2 convert "{elf_file}" "{uf2_file}" --family rp2350-arm-s --abs-block`;

  // Gen include dir
  let includes_dir = [];
  includes_dir.push(`${platformDirectory}/sdk/cores/rp2350`);
  includes_dir.push(`${platformDirectory}/lib/${build.chip}`);
  includes_dir.push(`${platformDirectory}/include`);
  includes_dir.push(`${boardDirectory}/include`);
  includes_dir = includes_dir.concat(codeContext.plugins_includes_switch || []);

  // Gen sources dir
  let sources_cores_dir = [];
  sources_cores_dir.push(`${platformDirectory}/sdk/cores/rp2350`);
  sources_cores_dir.push(`${platformDirectory}/include`);
  sources_cores_dir.push(`${boardDirectory}/include`);

  // Build source files
  const buildSourceFile = async (source_dir, source_file) => {
    log(`Compiling => ${source_file}`);

    const file_name = getFileName(source_file);

    // object_file path (แปลงไป build_dir)
    let relPath = path.relative(source_dir, source_file);
    relPath = relPath.replace(/\.\.[/\\]/g, "_"); // กันหลุดนอก
    const object_file = path.normalize(path.join(build_dir, relPath + ".o"));

    // 👇 ประกาศ cmd ตรงนี้
    let cmd = "";

    if (source_file.endsWith(".c")) {
      cmd = recipe.c_o_pattern;
    } else if (source_file.endsWith(".cpp")) {
      cmd = recipe.cpp_o_pattern;
    } else if (source_file.endsWith(".s") || source_file.endsWith(".S")) {
      cmd = recipe.S_o_pattern;
    }

    cmd = cmd.replace(
      "{includes}",
      includes_dir.map((dir) => `-I"${dir}"`).join(" ")
    );
    cmd = cmd
      .replace("{source_file}", `"${ospath(source_file)}"`)
      .replace("{object_file}", `"${ospath(object_file)}"`);
    cmd = cmd.replace(/\s\s+/g, " ");

    // make dir if needs
    const dir = path.dirname(object_file);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    try {
      const { stdout, stderr } = await execPromise(cmd, {
        cwd: boardDirectory,
        maxBuffer: 10 * 1024 * 1024,
      });
      if (stderr) {
        logWarn(`Compiled... ${source_file} OK. (with warnings)`);
        if (typeof cb === "function") cb({ file: file_name, warning: stderr });
      } else {
        log(`Compiled ... ${source_file} OK.`);
        if (typeof cb === "function") cb(`compiling... ${file_name} ok.`);
      }
    } catch (e) {
      const pretty = formatPrettyError({
        message: e && e.message,
        stderr: e && e.stderr,
        stage: "compile",
        file: file_name,
      });
      enrichAndThrow({
        stage: "compile",
        file: file_name,
        execErr: e,
        prettyMessage: pretty,
        cb,
      });
    }

    return object_file;
  };

  const archiveFile = async (object_file, archive_file) => {
    log(`Archives => ${object_file}`);

    const file_name = getFileName(object_file);

    let cmd = recipe.ar_pattern;
    cmd = cmd
      .replace("{archive_file}", `"${ospath(archive_file)}"`)
      .replace("{object_file}", `"${ospath(object_file)}"`);

    cmd = cmd.replace(/\s\s+/g, " ");

    try {
      const { stderr } = await execPromise(cmd, {
        cwd: boardDirectory,
        maxBuffer: 10 * 1024 * 1024,
      });
      if (stderr) {
        logWarn(`Archives... ${file_name} OK. (with warnings)`);
        if (typeof cb === "function") cb({ file: file_name, warning: stderr });
      } else {
        log(`Archives ... ${object_file} OK.`);
        if (typeof cb === "function") cb(`archives... ${file_name} ok.`);
      }
    } catch (e) {
      const pretty = formatPrettyError({
        message: e && e.message,
        stderr: e && e.stderr,
        stage: "archive",
        file: file_name,
      });
      enrichAndThrow({
        stage: "archive",
        file: file_name,
        execErr: e,
        prettyMessage: pretty,
        cb,
      });
    }

    return archive_file;
  };

  // Build core file & Archives
  const archive_core_file = `${build_dir}/core.a`;
  if (!fs.existsSync(archive_core_file)) {
    const cores_object_files = [];
    for (const source_dir of sources_cores_dir) {
      const source_files = engine.util
        .walk(source_dir)
        .filter(
          (f) =>
            f.endsWith(".cpp") ||
            f.endsWith(".c") ||
            f.endsWith(".s") ||
            f.endsWith(".S")
        );
      for (const source_file of source_files) {
        cores_object_files.push(await buildSourceFile(source_dir, source_file));
      }
    }
    for (const object_file of cores_object_files) {
      await archiveFile(object_file, archive_core_file);
    }
  }

  // Build plugin
  const plugin_object_files = [];
  for (const source_file of codeContext.plugins_sources || []) {
    const source_dir = path.dirname(source_file);
    plugin_object_files.push(await buildSourceFile(source_dir, source_file));
  }

  // Build sketch.cpp
  await buildSourceFile(build_dir, sketch_path);

  // Link object
  const elf_file = `${build_dir}/firmware.elf`;
  {
    const file_name = getFileName(elf_file);

    log(`>>> Linking... ${elf_file}`);
    if (typeof cb === "function") cb(`linking... ${file_name}`);

    const object_files = [`${sketch_path}.o`, ...plugin_object_files]
      .map((f) => `"${path.normalize(f)}"`)
      .join(" ");

    for (const recipe_pattern of [
      recipe.linking_prelink1_pattern,
      recipe.linking_prelink2_pattern,
      recipe.c_combine_pattern,
    ]) {
      let cmd = recipe_pattern
        .replace("{object_files}", object_files)
        .replace("{archive_file}", `"${ospath(archive_core_file)}"`)
        .replace("{elf_file}", `"${ospath(elf_file)}"`);
      cmd = cmd.replace(/\s\s+/g, " ");

      try {
        const { stderr } = await execPromise(cmd, {
          cwd: boardDirectory,
          maxBuffer: 10 * 1024 * 1024,
        });
        if (stderr) {
          if (typeof cb === "function")
            cb({ file: file_name, warning: stderr });
          logWarn(`Link stage warning:\n${stderr}`);
        }
      } catch (e) {
        const pretty = formatPrettyError({
          message: e && e.message,
          stderr: e && e.stderr,
          stage: "link",
          file: file_name,
        });
        enrichAndThrow({
          stage: "link",
          file: file_name,
          execErr: e,
          prettyMessage: pretty,
          cb,
        });
      }
    }
    log(`Linking ... ${elf_file} OK.`);
    if (typeof cb === "function") cb(`linking... ${file_name} ok.`);
  }

  // Create .uf2 file
  const uf2_file = `${build_dir}/firmware.uf2`;
  {
    log(`>>> Create .uf2 file ... ${uf2_file}`);
    if (typeof cb === "function") cb(`create UF2 file ...`);

    const elf_file = `${build_dir}/firmware.elf`;

    let cmd = `"${ospath(picotool_path)}" uf2 convert "${ospath(
      elf_file
    )}" "${ospath(uf2_file)}" --family rp2350-arm-s --abs-block`;

    try {
      const { stderr } = await execPromise(cmd, {
        cwd: boardDirectory,
        maxBuffer: 10 * 1024 * 1024,
      });
      if (stderr) {
        if (typeof cb === "function")
          cb({ file: "firmware.uf2", warning: stderr });
        logWarn(`UF2 convert warning:\n${stderr}`);
      }
      // เสร็จครบ เคลียร์เส้นแดง
      clearEditorDiagnostics();
    } catch (e) {
      const pretty = formatPrettyError({
        message: e && e.message,
        stderr: e && e.stderr,
        stage: "uf2",
        file: "firmware.uf2",
      });
      enrichAndThrow({
        stage: "uf2",
        file: "firmware.uf2",
        execErr: e,
        prettyMessage: pretty,
        cb,
      });
    }

    log(`Create ... ${uf2_file} OK.`);
    if (typeof cb === "function") cb(`create UF2 file ok.`);
  }
}

async function flash(port, baudrate = 921600) {
  const uf2_file = `${engine.util.boardDir}/${GB.board.board_info.name}/build/firmware.uf2`;

  let cmd = `"${ospath(python3_path)}" "${ospath(
    uf2conv_path
  )}" --serial "${port}" --family RP2040 --deploy "${ospath(uf2_file)}"`;

  log(`Flashing via serial port ${port} ... ${getFileName(uf2_file)}`);

  try {
    const { stdout, stderr } = await execPromise(cmd, {
      maxBuffer: 10 * 1024 * 1024,
    });
    if (stdout) log(`Flashing stdout: ${stdout}`);
    if (stderr) logWarn(`Flashing stderr: ${stderr}`);
    log("Flashing complete.");
  } catch (e) {
    const pretty = formatPrettyError({
      message: e && e.message,
      stderr: e && e.stderr,
      stage: "flash",
      file: getFileName(uf2_file),
    });
    enrichAndThrow({
      stage: "flash",
      file: getFileName(uf2_file),
      execErr: e,
      prettyMessage: pretty,
      cb: null,
    });
  }
}

module.exports = {
  compile,
  flash,
};
