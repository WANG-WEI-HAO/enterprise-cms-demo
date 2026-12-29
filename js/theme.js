// Enterprise Theme Engine: 6 curated palettes + unlimited HSL harmony generator
(function () {
  const PRESETS = {
    indigo: {
      name: "商務靛藍",
      accent: "#1f4f8c",
      accentHover: "#173d6e",
      accentSoft: "#eef4fb",
      secondary: "#0f766e",
      dark: "#111c2d"
    },
    emerald: {
      name: "永續森林",
      accent: "#1f6b63",
      accentHover: "#17544d",
      accentSoft: "#ecf5f3",
      secondary: "#c75b39",
      dark: "#132624"
    },
    cinnabar: {
      name: "典雅朱紅",
      accent: "#8b2626",
      accentHover: "#6e1c1c",
      accentSoft: "#fbf1f1",
      secondary: "#a67532",
      dark: "#261816"
    },
    obsidian: {
      name: "曜石黑金",
      accent: "#27272a",
      accentHover: "#18181b",
      accentSoft: "#f4f4f5",
      secondary: "#b08946",
      dark: "#121214"
    },
    amber: {
      name: "創新暖橘",
      accent: "#c2511a",
      accentHover: "#9e3f12",
      accentSoft: "#fdf3ec",
      secondary: "#1f5f78",
      dark: "#241812"
    },
    plum: {
      name: "現代紫韻",
      accent: "#5b3b8c",
      accentHover: "#462c6e",
      accentSoft: "#f3eef9",
      secondary: "#c25a7a",
      dark: "#1d152a"
    }
  };

  function clamp(v, min, max) {
    return Math.min(Math.max(v, min), max);
  }

  function hexToHsl(hex) {
    const clean = String(hex || "").replace("#", "").trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 214, s: 64, l: 34 };
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  function hslToHex(h, s, l) {
    const hh = ((h % 360) + 360) % 360;
    const ss = clamp(s, 0, 100) / 100;
    const ll = clamp(l, 0, 100) / 100;
    const k = (n) => (n + hh / 30) % 12;
    const a = ss * Math.min(ll, 1 - ll);
    const f = (n) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
  }

  function generateHarmony(baseHex, mode = "analogous") {
    const { h, s, l } = hexToHsl(baseHex);
    const accL = clamp(l, 22, 48);
    const accS = clamp(s, 12, 86);
    const accent = hslToHex(h, accS, accL);
    const accentHover = hslToHex(h, accS, clamp(accL - 9, 12, 40));
    const accentSoft = hslToHex(h, clamp(accS, 14, 48), 95);

    let secHue = (h + 36) % 360;
    let secS = clamp(accS, 32, 72);
    let secL = 44;
    let darkHue = (h - 12 + 360) % 360;

    if (mode === "monochromatic") {
      secHue = h;
      secS = clamp(accS * 0.65, 14, 52);
      secL = 52;
      darkHue = h;
    } else if (mode === "complementary") {
      secHue = (h + 180) % 360;
      secS = clamp(accS, 34, 68);
      secL = 42;
      darkHue = h;
    } else if (mode === "triadic") {
      secHue = (h + 120) % 360;
      secS = clamp(accS, 32, 66);
      secL = 42;
      darkHue = (h + 240) % 360;
    }

    return {
      name: "自訂配色",
      accent,
      accentHover,
      accentSoft,
      secondary: hslToHex(secHue, secS, secL),
      dark: hslToHex(darkHue, clamp(accS * 0.42, 10, 32), 14)
    };
  }

  function resolveTheme(theme) {
    const id = String(theme?.id || "indigo");
    if (id.startsWith("custom:")) {
      const [, hex = "#1f4f8c", mode = "analogous"] = id.split(":");
      return generateHarmony(hex, mode);
    }
    return PRESETS[id] || PRESETS.indigo;
  }

  function applyTheme(theme) {
    const t = resolveTheme(theme);
    const root = document.documentElement.style;
    root.setProperty("--t-accent", t.accent);
    root.setProperty("--t-accent-hover", t.accentHover);
    root.setProperty("--t-accent-soft", t.accentSoft);
    root.setProperty("--t-secondary", t.secondary);
    root.setProperty("--t-dark", t.dark);

    if (theme?.font === "serif") {
      root.setProperty("--font-heading", '"Noto Serif TC", Georgia, serif');
    } else {
      root.setProperty("--font-heading", '"Plus Jakarta Sans", "Noto Sans TC", -apple-system, BlinkMacSystemFont, sans-serif');
    }

    const r = theme?.radius || "md";
    if (r === "sharp") {
      root.setProperty("--radius-sm", "2px");
      root.setProperty("--radius-md", "4px");
      root.setProperty("--radius-lg", "8px");
    } else if (r === "soft") {
      root.setProperty("--radius-sm", "12px");
      root.setProperty("--radius-md", "20px");
      root.setProperty("--radius-lg", "28px");
    } else {
      root.setProperty("--radius-sm", "8px");
      root.setProperty("--radius-md", "14px");
      root.setProperty("--radius-lg", "22px");
    }

    const motion = theme?.motion || "rise";
    const speedMap = { fast: "0.4s", normal: "0.68s", slow: "0.95s" };
    const speed = speedMap[theme?.motionSpeed] || speedMap.normal;
    document.documentElement.dataset.motion = motion;
    document.documentElement.dataset.stagger = theme?.motionStagger === false ? "0" : "1";
    document.documentElement.dataset.menuSide = theme?.menuSide === "right" ? "right" : "left";
    const mStyle = ["classic", "outlined", "pill", "dark", "glass"].includes(theme?.menuStyle) ? theme.menuStyle : "classic";
    document.documentElement.dataset.menuStyle = mStyle;
    document.documentElement.dataset.menuDesktop = theme?.menuShowDesktop === false ? "0" : "1";
    root.setProperty("--motion-dur", speed);
  }

  const MOTION_PRESETS = {
    rise: { name: "商務上浮", desc: "柔和上浮＋淡入（經典官網）" },
    fade: { name: "典雅淡入", desc: "克制優雅漸顯（顧問／精品）" },
    slide: { name: "俐落滑入", desc: "左右交錯滑入（科技／製造）" },
    zoom: { name: "視覺展開", desc: "輕微縮放浮現（設計／發表）" },
    none: { name: "極簡靜態", desc: "關閉動畫，直接呈現" }
  };

  window.ENT_THEME = { PRESETS, MOTION_PRESETS, generateHarmony, resolveTheme, applyTheme, hexToHsl, hslToHex };
})();
