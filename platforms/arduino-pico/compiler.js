// platforms/arduino-pico/compiler.js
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
const platformName = "arduino-pico";
const platformDirectory = `${engine.util.platformDir}/${platformName}`;

const platform_path = platformDirectory + "/sdk";
const python3_path = platformDirectory + "/tools/pqt-python3/1.0.1-base-3a57aed/python3";
const elf2uf2_path = platformDirectory + "/tools/pqt-elf2uf2/1.5.0-b-c7bab52/elf2uf2";
const compiler_path = platformDirectory + "/tools/pqt-gcc/1.5.0-b-c7bab52/bin/";
const uf2conv_path = platform_path + "/tools/uf2conv.py";

const log = (msg) => {
  console.log(`[arduino-pico] : ${msg}`);
  GB.$emit("compile-log", `[arduino-pico] : ${msg}`);
};
const elog = (msg) => {
  console.error(`[arduino-pico][ERROR] : ${msg}`);
  GB.$emit("compile-log", `[ERROR] ${msg}`);
};

const ospath = function (p) {
  if (process.platform == "win32") {
    return p.replace(/\//g, "\\\\");
  }
  return p;
};

const getFileName = (file) => path.basename(file);

// ---------- helpers ----------
function toRaw(e) {
  return (e && (e.error || e.stderr || e.stdout || e.message)) || String(e || "");
}
function makeErr(stage, file, e) {
  return { stage, file: path.basename(file || "unknown"), error: toRaw(e) };
}

/** parse ข้อความ error ของ gcc/clang -> diagnostics (file/line/column/severity) */
function parseGccDiagnostics(raw) {
  const lines = String(raw || "").split(/\r?\n/);
  const out = [];
  const rx1 = /^(.+?):(\d+):(\d+):\s+(fatal error|error|warning|note):\s+(.+)$/i;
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

/** ส่ง diagnostics ไปให้ editor (จะกรองให้เหลือเฉพาะ error) */
function emitEditorDiagnostics(raw) {
  const diags = parseGccDiagnostics(raw).filter((d) => d.severity === "error");
  if (!diags.length) return;
  GB.$emit("editor-diagnostics", { origin: "arduino-pico", diagnostics: diags });
}

/** เคลียร์เส้นแดงใน editor */
function clearEditorDiagnostics() {
  GB.$emit("editor-diagnostics", { origin: "arduino-pico", diagnostics: [] });
}

/** ดึงบรรทัด error แรกสไตล์ GCC/Clang แล้วแปลงเป็น "line:col: error: message" แบบสั้น */
function pickFirstGccError(raw) {
  const lines = String(raw || "").split(/\r?\n/);
  const r1 = /^.+?:(\d+):(\d+):\s*(fatal error|error)\s*:\s*(.+)$/i; // file:line:col: error: msg
  const r2 = /^.+?:(\d+):\s*(fatal error|error)\s*:\s*(.+)$/i;       // file:line: error: msg
  for (const ln of lines) {
    let m = ln.match(r1);
    if (m) return `${m[1]}:${m[2]}: ${m[3].toLowerCase()}: ${m[4].trim()}`;
    m = ln.match(r2);
    if (m) return `${m[1]}:1: ${m[2].toLowerCase()}: ${m[3].trim()}`;
  }
  // fallback: หาอะไรก็ได้ที่มี error:
  const anyErr = lines.find((l) => /error\s*:/i.test(l));
  if (anyErr) {
    // พยายามดึงเลขบรรทัดหยาบ ๆ
    const m = anyErr.match(/:(\d+)(?::(\d+))?:\s*error/i);
    const line = m ? m[1] : "1";
    const col = (m && m[2]) ? m[2] : "1";
    const msg = anyErr.replace(/^.*error\s*:\s*/i, "").trim();
    return `${line}:${col}: error: ${msg || "build failed"}`;
  }
  return "1:1: error: build failed";
}

/** แม็ปชื่อสเตจ -> หัวข้อสั้น */
function getStageTitle(stage) {
  switch (stage) {
    case "compile": return "Compile the code";
    case "archive": return "Compile the code";
    case "link":    return "Linking";
    case "bin":     return "Create .uf2";
    default:        return "Compile the code";
  }
}

/** เรียก cb ด้วยข้อความสั้นแบบ "Title\nline:col: error: message" */
function emitShortError(stage, raw, cb) {
  const title = getStageTitle(stage);
  const first = pickFirstGccError(raw);
  const msg = `${title}\n${first}`;
  if (typeof cb === "function") cb(msg);
}

//=====================================//
async function compile(rawCode, boardName, config, cb) {
  log(`compiler.compile platformDir = ${platformDirectory}`);

  const currentBoardName =
    (GB.board && GB.board.board_info && GB.board.board_info.name) || "";
  const boardDirectory = `${engine.util.boardDir}/${currentBoardName}`;
  const boardContext = JSON.parse(fs.readFileSync(boardDirectory + "/context.json", "utf8"));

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

  // required dirs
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

  // ---------- generate full source ----------
  let sourceCode = "";
  let codeContext = {};
  if (config.isSourceCode) {
    sourceCode = rawCode;
    codeContext = { plugins_sources: [], plugins_includes_switch: [] };
    const pluginInfo = GB.plugin.pluginInfo;
    const incsRex = /#include\s*(?:\<|\")(.*?\.h)(?:\>|\")/gm;
    let m;
    while ((m = incsRex.exec(sourceCode))) {
      const incFile = m[1].trim();
      const includedPlugin = pluginInfo.categories.find(
        (obj) => obj.sourceFile.includes(incFile) && !codeContext.plugins_includes_switch.includes(obj.sourceIncludeDir)
      );
      if (includedPlugin) {
        log("Include Plugin to compiler => " + includedPlugin.category.name);
        codeContext.plugins_includes_switch.push(includedPlugin.sourceIncludeDir);
        const cppFiles = includedPlugin.sourceFile
          .filter((el) => el.endsWith(".cpp") || el.endsWith(".c"))
          .map((el) => includedPlugin.sourceIncludeDir + "/" + el);
        codeContext.plugins_sources.push(...cppFiles);
      }
    }
  } else {
    let codegen = null;
    if (fs.existsSync(`${boardDirectory}/codegen.js`)) {
      codegen = require(`${boardDirectory}/codegen.js`);
    } else {
      codegen = engine.util.requireFunc(`${platformDirectory}/codegen`);
    }
    if (codegen) {
      const res = codegen.generate(rawCode);
      sourceCode = res.sourceCode;
      codeContext = res.codeContext;
    }
  }

  const sketch_path = `${build_dir}/sketch.cpp`;
  fs.writeFileSync(sketch_path, sourceCode, "utf8");

  log(">>> Compile Files ...");

  const arduino_version = boardContext.arduino_version || "189";

  // ------- toolchain config -------
  let compiler = {};
  compiler.path = compiler_path;

  compiler.libraries = {};
  compiler.libraries.ldflags = "";

  compiler.warning_flags = "-Werror=return-type";

  let build = {};
  build.flags = {};
  build.flags.optimize = "-Os";
  build.flags.rtti = "-fno-rtti";
  build.flags.cmsis = "-DARM_MATH_CM0_FAMILY -DARM_MATH_CM0_PLUS";
  build.flags.libstdcpp = "-lstdc++";
  build.flags.exceptions = "-fno-exceptions";
  build.flags.stackprotect = "";
  build.libpico = "libpico.a";
  build.libpicow = "libpicow-noipv6-nobtc-noble.a";
  build.boot2 = "boot2_generic_03h_4_padded_checksum";
  build.libpicowdefs = "-DLWIP_IPV6=0 -DLWIP_IPV4=1";
  build.wificc = "-DWIFICC=CYW43_COUNTRY_WORLDWIDE";
  build.debugscript = "picoprobe.tcl";
  build.picodebugflags = "";
  build.extra_flags = "";

  build.board = GB.board.board_info.name;
  build.arch = "RP2040";
  build.f_cpu = "133000000L";
  build.flash_total = "2097152";
  build.flash_length = "2093056";
  build.eeprom_start = "270528512";
  build.fs_start = "270528512";
  build.fs_end = "270528512";
  build.led = "";
  build.usbpid = "-DUSBD_VID=0x2e8a";
  build.usbvid = "-DUSBD_PID=0x000a";
  build.usbpwr = "-DUSBD_MAX_POWER_MA=250";
  build.usb_manufacturer = `-D"USB_MANUFACTURER=\\"Raspberry Pi\\""`;
  build.usb_product = `-D"USB_PRODUCT=\\"Pico\\""`;
  build.ram_length = "256k";
  build.variant = GB.board.board_info.name;
  build.debug_port = "";
  build.debug_level = "";
  build.picodebugflags = "-DENABLE_PICOTOOL_USB";

  if (boardContext.build) build = { ...build, ...boardContext.build };

  compiler.netdefines = `-DPICO_CYW43_ARCH_THREADSAFE_BACKGROUND=1 -DCYW43_LWIP=1 ${build.libpicowdefs} -DLWIP_IGMP=1 -DLWIP_CHECKSUM_CTRL_PER_NETIF=1`;
  compiler.defines = `${build.led} ${build.usbstack_flags || ""} -DCFG_TUSB_MCU=OPT_MCU_RP2040 ${build.usbpid} ${build.usbvid} ${build.usbpwr} ${build.usb_manufacturer} ${build.usb_product} ${compiler.netdefines} -DARDUINO_VARIANT="${build.variant}" -DTARGET_RP2040 -DPICO_FLASH_SIZE_BYTES=${build.flash_total || ""}`;
  compiler.includes = `-iprefix"${platform_path}" "@${platform_path}/lib/platform_inc.txt" "-I${platform_path}/include"`;
  compiler.flags = `-march=armv6-m -mcpu=cortex-m0plus -mthumb -ffunction-sections -fdata-sections ${build.flags.exceptions} ${build.flags.stackprotect} ${build.flags.cmsis} ${build.picodebugflags}`;
  compiler.wrap = `"@${platform_path}/lib/platform_wrap.txt"`;
  compiler.libbearssl = `"${platform_path}/lib/libbearssl.a"`;

  compiler.c = { cmd: "arm-none-eabi-gcc", flags: `-c ${compiler.warning_flags} ${compiler.defines} ${compiler.flags} -MMD ${compiler.includes} -std=gnu17 -g -pipe`, extra_flags: "" };
  compiler.c.elf = { cmd: "arm-none-eabi-g++", flags: `${compiler.warning_flags} ${compiler.defines} ${compiler.flags} ${build.flags.optimize} -u _printf_float -u _scanf_float`, extra_flags: "" };
  compiler.S = { cmd: "arm-none-eabi-gcc", flags: `-c ${compiler.warning_flags} -g -x assembler-with-cpp -MMD ${compiler.includes} -g ${build.flags.cmsis}`, extra_flags: "" };
  compiler.cpp = { cmd: "arm-none-eabi-g++", flags: `-c ${compiler.warning_flags} ${compiler.defines} ${compiler.flags} -MMD ${compiler.includes} ${build.flags.rtti} -std=gnu++17 -g -pipe`, extra_flags: "" };
  compiler.ar = { cmd: "arm-none-eabi-ar", flags: "rcs", extra_flags: "" };
  compiler.objcopy = { cmd: "arm-none-eabi-objcopy" };
  compiler.elf2hex = { cmd: "arm-none-eabi-objcopy", bin: { flags: "-O binary" }, hex: { flags: "-O ihex -R .eeprom" }, extra_flags: "" };
  compiler.ldflags = `${compiler.wrap} -Wl,--cref -Wl,--check-sections -Wl,--gc-sections -Wl,--unresolved-symbols=report-all -Wl,--warn-common`;
  compiler.size = { cmd: "arm-none-eabi-size" };
  compiler.define = "-DARDUINO=";
  compiler.readelf = { cmd: "arm-none-eabi-readelf" };

  // Compile patterns
  let recipe = {};
  recipe.c_o_pattern = `"${compiler.path}${compiler.c.cmd}" ${compiler.c.flags} -DF_CPU=${build.f_cpu} -DARDUINO=${arduino_version} -DARDUINO_${build.board} -DBOARD_NAME="${build.board}" -DARDUINO_ARCH_${build.arch} ${compiler.c.extra_flags} ${build.extra_flags} ${build.debug_port} ${build.debug_level} ${build.flags.optimize} {includes} "{source_file}" -o "{object_file}"`;
  recipe.cpp_o_pattern = `"${compiler.path}${compiler.cpp.cmd}" -I "${build_dir}/core" ${compiler.cpp.flags} -DF_CPU=${build.f_cpu} -DARDUINO=${arduino_version} -DARDUINO_${build.board} -DBOARD_NAME="${build.board}" -DARDUINO_ARCH_${build.arch} ${compiler.cpp.extra_flags} ${build.extra_flags} ${build.debug_port} ${build.debug_level} ${build.flags.optimize} ${build.wificc} {includes} "{source_file}" -o "{object_file}"`;
  recipe.S_o_pattern = `"${compiler.path}${compiler.S.cmd}" ${compiler.S.flags} -DF_CPU=${build.f_cpu} -DARDUINO=${arduino_version} -DARDUINO_${build.board} -DBOARD_NAME="${build.board}" -DARDUINO_ARCH_${build.arch} ${compiler.S.extra_flags} ${build.extra_flags} ${build.debug_port} ${build.debug_level} {includes} "{source_file}" -o "{object_file}"`;
  recipe.ar_pattern = `"${compiler.path}${compiler.ar.cmd}" ${compiler.ar.flags} ${compiler.ar.extra_flags} "{archive_file}" "{object_file}"`;
  recipe.linking_prelink1_pattern = `"${python3_path}" -I "${platform_path}/tools/simplesub.py" --input "${platform_path}/lib/memmap_default.ld" --out "${build_dir}/memmap_default.ld" --sub __FLASH_LENGTH__ ${build.flash_length} --sub __EEPROM_START__ ${build.eeprom_start} --sub __FS_START__ ${build.fs_start} --sub __FS_END__ ${build.fs_end} --sub __RAM_LENGTH__ ${build.ram_length}`;
  recipe.linking_prelink2_pattern = `"${compiler.path}${compiler.S.cmd}" ${compiler.c.elf.flags} ${compiler.c.elf.extra_flags} -c "${platform_path}/boot2/${build.boot2}.S" "-I${platform_path}/pico-sdk/src/rp2040/hardware_regs/include" "-I${platform_path}/pico-sdk/src/common/pico_binary_info/include" -o "${build_dir}/boot2.o"`;
  recipe.c_combine_pattern = `"${compiler.path}${compiler.c.elf.cmd}" "-L${build_dir}" ${compiler.c.elf.flags} ${compiler.c.elf.extra_flags} ${compiler.ldflags} "-Wl,--script=${build_dir}/memmap_default.ld" "-Wl,-Map,${build_dir}/firmware.map" -o "{elf_file}" -Wl,--start-group {object_files} "{archive_file}" "${build_dir}/boot2.o" "${platform_path}/lib/ota.o" ${compiler.libraries.ldflags} "${platform_path}/lib/${build.libpico}" "${platform_path}/lib/${build.libpicow}"  ${compiler.libbearssl} -lm -lc ${build.flags.libstdcpp} -lc -Wl,--end-group`;
  recipe.objcopy_uf2_pattern = `"${elf2uf2_path}" "{elf_file}" "{uf2_file}"`;

  // includes & core sources
  let includes_dir = [
    `${platformDirectory}/sdk/cores/rp2040`,
    `${platformDirectory}/include`,
    `${boardDirectory}/include`,
    ...codeContext.plugins_includes_switch,
  ];
  let sources_cores_dir = [
    `${platformDirectory}/sdk/cores/rp2040`,
    `${platformDirectory}/include`,
    `${boardDirectory}/include`,
  ];

  // ---------- compile one source ----------
  const buildSourceFile = async (source_dir, source_file) => {
    log("Compiling => " + source_file);

    const file_name = getFileName(source_file);
    const object_file = source_file.replace(source_dir, build_dir) + ".o";

    let cmd = "";
    if (source_file.endsWith(".c")) cmd = recipe.c_o_pattern;
    else if (source_file.endsWith(".cpp")) cmd = recipe.cpp_o_pattern;
    else if (source_file.endsWith(".s") || source_file.endsWith(".S")) cmd = recipe.S_o_pattern;

    cmd = cmd.replace("{includes}", includes_dir.map((dir) => `-I"${dir}"`).join(" "));
    cmd = cmd.replace("{source_file}", source_file);
    cmd = cmd.replace("{object_file}", object_file);
    cmd = ospath(cmd).replace(/\s\s+/g, " ");

    // ensure object dir
    const rel = path.dirname(source_file.replace(source_dir, ""));
    if (rel !== ".") {
      const dir = `${build_dir}/${rel}`;
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    }

    try {
      const { stderr } = await execPromise(cmd, { cwd: boardDirectory });
      if (!stderr) {
        log(`Compiled ... ${source_file} OK.`);
        if (typeof cb === "function") cb(`compiling... ${file_name} ok.`);
      } else {
        // warning: ไม่แดง
        log(`Compiled... ${source_file} OK. (with warnings)`);
        if (typeof cb === "function") cb({ file: file_name, error: null });
      }
    } catch (e) {
      const err = makeErr("compile", source_file, e);
      const raw = err.error;
      elog(raw);
      emitEditorDiagnostics(raw);           // เส้นแดงใน editor
      emitShortError("compile", raw, cb);   // << ข้อความสั้นแบบ "Compile the code\n7:1: error: ..."
      throw err;                            // ให้ promise ร่วง -> UI ปลดล็อกปุ่ม Close
    }

    return object_file;
  };

  const archiveFile = async (object_file, archive_file) => {
    log("Archives => " + object_file);
    const file_name = getFileName(object_file);

    let cmd = recipe.ar_pattern
      .replace("{archive_file}", archive_file)
      .replace("{object_file}", object_file);
    cmd = ospath(cmd).replace(/\s\s+/g, " ");

    try {
      const { stderr } = await execPromise(cmd, { cwd: boardDirectory });
      if (!stderr) {
        log(`Archives ... ${object_file} OK.`);
        if (typeof cb === "function") cb(`archives... ${file_name} ok.`);
      } else {
        log(`Archives... ${object_file} OK. (with warnings)`);
        if (typeof typeof cb === "function") cb({ file: file_name, error: null });
      }
    } catch (e) {
      const err = makeErr("archive", object_file, e);
      const raw = err.error;
      elog(raw);
      emitEditorDiagnostics(raw);
      emitShortError("archive", raw, cb);
      throw err;
    }

    return archive_file;
  };

  // ---------- build core cache ----------
  const archive_core_file = `${build_dir}/core.a`;
  if (!fs.existsSync(archive_core_file)) {
    const cores_object_files = [];
    for (const source_dir of sources_cores_dir) {
      const source_files = engine.util
        .walk(source_dir)
        .filter((f) => f.endsWith(".cpp") || f.endsWith(".c") || f.endsWith(".s") || f.endsWith(".S"));
      for (const source_file of source_files) {
        cores_object_files.push(await buildSourceFile(source_dir, source_file));
      }
    }
    for (const object_file of cores_object_files) {
      await archiveFile(object_file, archive_core_file);
    }
  }

  // ---------- build plugins ----------
  const plugin_object_files = [];
  for (const source_file of codeContext.plugins_sources) {
    const source_dir = path.dirname(source_file);
    plugin_object_files.push(await buildSourceFile(source_dir, source_file));
  }

  // ---------- build sketch.cpp ----------
  await buildSourceFile(build_dir, sketch_path);

  // ---------- link ----------
  const elf_file = `${build_dir}/firmware.elf`;
  {
    const file_name = getFileName(elf_file);
    log(`>>> Linking... ${elf_file}`);
    if (typeof cb === "function") cb(`linking... ${file_name}`);

    const object_files = [`${sketch_path}.o`, ...plugin_object_files].map((f) => `"${path.normalize(f)}"`).join(" ");

    for (const recipe_pattern of [
      recipe.linking_prelink1_pattern,
      recipe.linking_prelink2_pattern,
      recipe.c_combine_pattern,
    ]) {
      let cmd = recipe_pattern
        .replace("{object_files}", object_files)
        .replace("{archive_file}", archive_core_file)
        .replace("{elf_file}", elf_file);
      cmd = ospath(cmd).replace(/\s\s+/g, " ");

      try {
        await execPromise(cmd, { cwd: boardDirectory });
      } catch (e) {
        const err = makeErr("link", elf_file, e);
        const raw = err.error;
        elog(raw);
        emitEditorDiagnostics(raw);
        emitShortError("link", raw, cb);
        throw err;
      }
    }

    log(`Linking ... ${elf_file} OK.`);
    if (typeof cb === "function") cb(`linking... ${file_name} ok.`);
  }

  // ---------- create .uf2 ----------
  const uf2_file = `${build_dir}/firmware.uf2`;
  {
    const file_name = getFileName(elf_file);
    log(`>>> Create .uf2 file ... ${uf2_file}`);
    if (typeof cb === "function") cb(`create ${file_name} file ...`);

    let cmd = recipe.objcopy_uf2_pattern
      .replace("{elf_file}", elf_file)
      .replace("{uf2_file}", uf2_file);
    cmd = ospath(cmd).replace(/\s\s+/g, " ");

    try {
      await execPromise(cmd, { cwd: boardDirectory });
      log(`Create ... ${uf2_file} OK.`);
      if (typeof cb === "function") cb(`create... ${file_name} ok.`);
      // ผ่านทั้งหมด เคลียร์เส้นแดง
      clearEditorDiagnostics();
    } catch (e) {
      const err = makeErr("bin", uf2_file, e);
      const raw = err.error;
      elog(raw);
      emitEditorDiagnostics(raw);
      emitShortError("bin", raw, cb);
      throw err;
    }
  }
}

function flash(port, baudrate, stdio) {
  stdio = stdio || "inherit";
  const uf2_file = `${engine.util.boardDir}/${GB.board.board_info.name}/build/firmware.uf2`;
  let cmd = `"${python3_path}" "${uf2conv_path}" --serial "${port}" --family RP2040 --deploy "${uf2_file}"`;
  log(`Flashing ... ${getFileName(uf2_file)}`);
  return execPromise(ospath(cmd), {
    stdio,
  });
}

module.exports = {
  compile,
  flash,
};
