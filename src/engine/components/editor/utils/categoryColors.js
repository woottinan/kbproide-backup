// NOTE:
// Toolbox category header colors are centralized here.
// Block/body colors in the workspace still come from each block definition
// via setColour(...). If those ever need to match the toolbox automatically,
// do it with a central recolor/patch layer instead of editing boards one by one.
export const CATEGORY_COLORS_MAP = {
  default: {},
  PuppyBot: {
    PuppyBot: "#f78932",
    Display: "#febb3a",
    Motor: "#bfd54f",
    PID: "#63c08a",
    Time: "#28b9d6",
    Music: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Text: "#fa5252",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  NKP_ONE: {
    Display: "#f78932",
    Sensor: "#febb3a",
    GPIO: "#bfd54f",
    Time: "#63c08a",
    Motor: "#28b9d6",
    PID: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    WiFi: "#ff6b6b",
    Bluetooth: "#ff8787",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  NKP_V2: {
    Display: "#f78932",
    Sensor: "#febb3a",
    GPIO: "#bfd54f",
    Time: "#63c08a",
    Motor: "#28b9d6",
    PID: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    WiFi: "#ff6b6b",
    Bluetooth: "#ff8787",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  GenieBot: {
    GenieBot: "#f78932",
    การเดินของหุ่นยนต์: "#febb3a",
    Display: "#bfd54f",
    Motor: "#63c08a",
    PID: "#28b9d6",
    Time: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    Serial: "#ff6b6b",
    Plugins: "#ff9500",
  },
  GenieBotV2: {
    GenieBotV2: "#f78932",
    การเดินของหุ่นยนต์: "#febb3a",
    Display: "#bfd54f",
    Motor: "#63c08a",
    PID: "#28b9d6",
    Time: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    Serial: "#ff6b6b",
    Plugins: "#ff9500",
  },
  ESPRobotV2: {
    Display: "#f78932",
    Sensor: "#febb3a",
    GPIO: "#bfd54f",
    Time: "#63c08a",
    Motor: "#28b9d6",
    PID: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    WiFi: "#ff6b6b",
    Bluetooth: "#ff8787",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  LineSonic: {
    LineSonic: "#f78932",
    Motor: "#febb3a",
    PID: "#bfd54f",
    GPIO: "#63c08a",
    Time: "#28b9d6",
    Music: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    Serial: "#ff6b6b",
    Plugins: "#ff9500",
  },
  puppybot6: {
    PuppyBot: "#f78932",
    Display: "#febb3a",
    Motor: "#bfd54f",
    PID: "#63c08a",
    Time: "#28b9d6",
    Music: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Text: "#fa5252",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  NKP_WIFI: {
    Display: "#f78932",
    Sensor: "#febb3a",
    GPIO: "#bfd54f",
    Time: "#63c08a",
    Motor: "#28b9d6",
    PID: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    WiFi: "#ff6b6b",
    Bluetooth: "#ff8787",
    Serial: "#ffa8a8",
    Task: "#ffc9c9",
    MQTT: "#ffe3e3",
    Plugins: "#ff9500",
  },
  Rapbit32: {
    Motor: "#f78932",
    Display: "#febb3a",
    Sensor: "#bfd54f",
    GPIO: "#63c08a",
    Time: "#28b9d6",
    PID: "#1c7ed6",
    Variables: "#7950f2",
    Math: "#9c36b5",
    Logic: "#9c3f7d",
    Loops: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    WiFi: "#ff6b6b",
    Bluetooth: "#ff8787",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  RapbitPro: {
    Display: "#f78932",
    Motor: "#febb3a",
    Sensor: "#bfd54f",
    Mission: "#63c08a",
    Time: "#28b9d6",
    Variables: "#1c7ed6",
    Math: "#7950f2",
    Logic: "#9c36b5",
    Loops: "#9c3f7d",
    GPIO: "#d6336c",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Text: "#f03e3e",
    WiFi: "#fa5252",
    Bluetooth: "#ff8787",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  TitanBot: {
    TitanBot: "#f78932",
    Display: "#febb3a",
    Motor: "#bfd54f",
    PID: "#63c08a",
    GPIO: "#28b9d6",
    Time: "#1c7ed6",
    Music: "#7950f2",
    Variables: "#9c36b5",
    Math: "#9c3f7d",
    Logic: "#d6336c",
    Loops: "#c92a2a",
    Advanced: "#e03131",
    Functions: "#f03e3e",
    Text: "#fa5252",
    Serial: "#ff8787",
    Plugins: "#ffa8a8",
  },
  PicoMini: {
    Sensor: "#f78932",
    Time: "#febb3a",
    Motor: "#bfd54f",
    PID: "#63c08a",
    Variables: "#28b9d6",
    Math: "#1c7ed6",
    Logic: "#7950f2",
    Loops: "#9c36b5",
    Advanced: "#c92a2a",
    Functions: "#e03131",
    Custom: "#f03e3e",
    Text: "#fa5252",
    WiFi: "#ff6b6b",
    Bluetooth: "#ff8787",
    Serial: "#ffa8a8",
    Plugins: "#ff9500",
  },
  MiniPuppy: {
    MiniPuppy: "#f78932",
    Display: "#febb3a",
    Motor: "#bfd54f",
    PID: "#63c08a",
    GPIO: "#28b9d6",
    Time: "#1c7ed6",
    Music: "#7950f2",
    Variables: "#9c36b5",
    Math: "#9c3f7d",
    Logic: "#d6336c",
    Loops: "#c92a2a",
    Advanced: "#e03131",
    Functions: "#f03e3e",
    Text: "#fa5252",
    Serial: "#ff8787",
    Plugins: "#ffa8a8",
  },
};

const TOOLBOX_ICON_FALLBACK =
  "data:image/png;base64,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";
const TOOLBOX_PLUGIN_ICON = "/static/icons/icons8_module_96px.png";

// quick fixes (เหมือนในไฟล์เดิม)
function normalizeMap(map) {
  if (map.GenieBot && map.GenieBot.Serial === "#ff6b6b")
    map.GenieBot.Serial = "#ff6b6b";
  if (map.RapbitPro && map.RapbitPro.GPIO === "#d6336c")
    map.RapbitPro.GPIO = "#d6336c";
  if (map.NKP_WIFI && map.NKP_WIFI.Logic === "#9c3f7d")
    map.NKP_WIFI.Logic = "#9c3f7d";
  if (map.RapbitPro && map.RapbitPro.Time === "#28b9d6")
    map.RapbitPro.Time = "#28b9d6";
  return map;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(input) {
  const hex = String(input || "")
    .trim()
    .replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) return null;
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbStringToRgb(input) {
  const m =
    /^\s*rgba?\s*\(\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})\s*,\s*([0-9]{1,3})/i.exec(
      String(input || "")
    );
  if (!m) return null;
  return {
    r: clamp(parseInt(m[1], 10), 0, 255),
    g: clamp(parseInt(m[2], 10), 0, 255),
    b: clamp(parseInt(m[3], 10), 0, 255),
  };
}

function rgbToHsl(rgb) {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        break;
      case g:
        h = ((b - r) / d + 2) * 60;
        break;
      default:
        h = ((r - g) / d + 4) * 60;
        break;
    }
  }

  return { h, s: s * 100, l: l * 100 };
}

function hslToRgb(h, s, l) {
  const hh = ((h % 360) + 360) % 360;
  const ss = clamp(s, 0, 100) / 100;
  const ll = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hh < 60) {
    r1 = c;
    g1 = x;
  } else if (hh < 120) {
    r1 = x;
    g1 = c;
  } else if (hh < 180) {
    g1 = c;
    b1 = x;
  } else if (hh < 240) {
    g1 = x;
    b1 = c;
  } else if (hh < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

function rgbToHex(rgb) {
  const toHex = (n) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

function getResolvedPrimaryColor(themeColor, doc) {
  const fromArg = hexToRgb(themeColor) || rgbStringToRgb(themeColor);
  if (fromArg) return fromArg;

  try {
    const root = doc && doc.documentElement ? doc.documentElement : null;
    const win =
      (doc && doc.defaultView) ||
      (typeof window !== "undefined" ? window : null);
    if (root && win && typeof win.getComputedStyle === "function") {
      const cssVar = win
        .getComputedStyle(root)
        .getPropertyValue("--v-primary-base");
      const fromVar = hexToRgb(cssVar) || rgbStringToRgb(cssVar);
      if (fromVar) return fromVar;
    }
  } catch (_) {}

  return { r: 0, g: 150, b: 136 };
}

// Reference palette based on the provided MiniPuppy style.
const TOOLBOX_REFERENCE_PALETTE = [
  "#f08a2b", // orange
  "#f0bd3f", // amber
  "#b5cf49", // lime
  "#63bf8e", // green-teal
  "#2e85d5", // blue
  "#6f52df", // violet
  "#9a39b8", // purple
  "#9a3c7f", // plum
  "#cf2f74", // magenta
  "#d52f3a", // red
  "#ef3d3d", // bright red
];

function getThemeColorByIndex(_baseRgb, index, _total) {
  // Keep palette order close to the reference image for all boards.
  const palette = TOOLBOX_REFERENCE_PALETTE;
  const slot = index % palette.length;
  const cycle = Math.floor(index / palette.length);
  const rgb = hexToRgb(palette[slot]) || { r: 100, g: 100, b: 100 };
  if (cycle <= 0) return palette[slot];

  // For extra categories beyond palette size, darken a bit per cycle.
  const hsl = rgbToHsl(rgb);
  const nextLight = clamp(hsl.l - cycle * 5, 24, 55);
  return rgbToHex(hslToRgb(hsl.h, hsl.s, nextLight));
}

function getTextColorForBackground(hexColor) {
  const rgb = hexToRgb(hexColor);
  if (!rgb) return "#102a43";
  const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
  return luminance < 0.55 ? "#ffffff" : "#102a43";
}

export function resolveCategoryColor(
  boardName,
  categoryName,
  index,
  doc = document,
  options = {}
) {
  const explicitCategoryColorMap =
    options &&
    options.categoryColorMap &&
    typeof options.categoryColorMap === "object"
      ? options.categoryColorMap
      : null;
  if (
    explicitCategoryColorMap &&
    categoryName &&
    explicitCategoryColorMap[categoryName]
  ) {
    return explicitCategoryColorMap[categoryName];
  }

  const map = normalizeMap({ ...CATEGORY_COLORS_MAP });
  const categoryColors = map[boardName] || map.default || {};
  const useLegacyBoardMap = options && options.useLegacyBoardMap === true;
  const baseRgb = getResolvedPrimaryColor(
    options && options.themeColor,
    doc || document
  );
  const colorFromMap =
    useLegacyBoardMap && categoryColors && categoryName
      ? categoryColors[categoryName]
      : null;
  return colorFromMap || getThemeColorByIndex(baseRgb, index, options.total);
}

function applyToolboxIconFallback(row, doc, categoryName) {
  const isPluginsCategory =
    String(categoryName || "")
      .trim()
      .toLowerCase() === "plugins";
  const preferredIcon = isPluginsCategory
    ? TOOLBOX_PLUGIN_ICON
    : TOOLBOX_ICON_FALLBACK;

  let iconEl = row.querySelector(
    ".blocklyTreeIcon, .blocklyTreeIconOpen, .blocklyTreeIconClosed, .blocklyTreeIconNone, img"
  );
  // Some rows (notably Plugins) may be rendered without icon elements.
  // Create one so toolbox styling and icon assignment stay consistent.
  if (!iconEl && isPluginsCategory && row && doc && doc.createElement) {
    const iconCol = doc.createElement("div");
    iconCol.className = "divImg";

    const iconCircle = doc.createElement("div");
    iconCircle.className = "divImg1";

    const img = doc.createElement("img");
    img.setAttribute("src", preferredIcon);
    img.setAttribute("alt", "Plugins");
    img.setAttribute("draggable", "false");

    iconCircle.appendChild(img);
    iconCol.appendChild(iconCircle);

    const rowLabelContainer =
      row.querySelector(".divLabel") || row.querySelector(".blocklyTreeLabel");
    if (rowLabelContainer && rowLabelContainer.parentNode === row) {
      row.insertBefore(iconCol, rowLabelContainer);
    } else {
      const firstChild = row.firstChild;
      if (firstChild) {
        row.insertBefore(iconCol, firstChild);
      } else {
        row.appendChild(iconCol);
      }
    }
    iconEl = img;
  }
  if (!iconEl) return;

  if ((iconEl.tagName || "").toUpperCase() === "IMG") {
    const src = String(iconEl.getAttribute("src") || "").trim();
    const invalidSrc = !src || src === "undefined" || src === "null";
    if (
      isPluginsCategory ||
      invalidSrc ||
      (iconEl.complete && iconEl.naturalWidth === 0)
    ) {
      iconEl.setAttribute("src", preferredIcon);
    }
    iconEl.style.filter = "none";
    iconEl.onerror = () => {
      iconEl.onerror = null;
      iconEl.setAttribute("src", TOOLBOX_ICON_FALLBACK);
    };
    return;
  }

  const win =
    (doc && doc.defaultView) || (typeof window !== "undefined" ? window : null);
  const cs =
    win && typeof win.getComputedStyle === "function"
      ? win.getComputedStyle(iconEl)
      : null;
  const bg = (cs && cs.backgroundImage) || iconEl.style.backgroundImage || "";
  const hasBg = bg && bg !== "none";
  if (isPluginsCategory || !hasBg) {
    iconEl.style.backgroundImage = `url("${preferredIcon}")`;
  }
  iconEl.style.backgroundRepeat = "no-repeat";
  iconEl.style.backgroundPosition = "center";
  iconEl.style.backgroundSize = "contain";
  iconEl.style.backgroundColor = "transparent";
  iconEl.style.filter = "none";
}

/**
 * ระบายสีแถบ Category ใน Blockly Toolbox ตามบอร์ด
 * @param {string} boardName ชื่อบอร์ด (เช่น 'NKP_WIFI')
 * @param {Document} doc เอกสาร (สำหรับทดสอบ/iframe) – ไม่ระบุจะใช้ document ปัจจุบัน
 */
export function applyCategoryColors(boardName, doc = document, options = {}) {
  const rows = doc.querySelectorAll(".blocklyTreeRow");
  let visibleIndex = 0;
  rows.forEach((row) => {
    const label = row.querySelector(".blocklyTreeLabel");
    const name = label && label.innerText ? label.innerText.trim() : null;
    if (!name) {
      row.style.setProperty("display", "none", "important");
      return;
    }
    row.style.removeProperty("display");
    const isPluginsCategory = String(name).toLowerCase() === "plugins";
    if (row.classList && typeof row.classList.toggle === "function") {
      row.classList.toggle("kb-toolbox-row-plugins", isPluginsCategory);
    }

    const isSubCategory =
      !!row.parentElement &&
      !!row.parentElement.closest(".blocklyTreeRow");
    const color = resolveCategoryColor(
      boardName,
      isSubCategory ? null : name,
      visibleIndex,
      doc,
      { ...options, total: rows.length }
    );
    visibleIndex += 1;
    const textColor = getTextColorForBackground(color);
    row.style.setProperty("--kb-row-color", color, "important");
    row.style.setProperty("--kb-row-text-color", textColor, "important");
    row.style.setProperty("background-color", color, "important");
    if (label) {
      label.style.setProperty("color", textColor, "important");
    }
    applyToolboxIconFallback(row, doc, name);
  });
}
