// Enterprise Visual CMS Sandbox Controller (No login required; localStorage synced with index.html)
(function () {
  const R = window.ENT_RENDERER;
  const T = window.ENT_THEME;

  const TYPE_LABELS = {
    hero: "企業 Hero 主視覺",
    bannerSlider: "滿版橫幅輪播",
    stats: "數據指標列",
    cards: "核心服務卡片",
    mediaText: "圖文並茂區塊",
    steps: "01→04 流程步驟",
    testimonials: "客戶見證回饋",
    quickNav: "快速導覽格",
    image: "圖片區塊",
    gallery: "相簿 / 輪播",
    video: "YouTube 影音",
    calendar: "Google 行事曆",
    gasEmbed: "GAS 微服務",
    downloads: "檔案下載",
    timeline: "活動時間軸",
    faq: "常見問答 FAQ",
    cta: "行動呼籲橫幅",
    text: "可直接打字文字框",
    buttons: "按鈕組",
    divider: "分隔線"
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid(p) { return `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`; }

  function loadSite() {
    try {
      const raw = localStorage.getItem(window.ENT_STORAGE_KEY);
      if (!raw) return clone(window.ENT_DEFAULT_SITE);
      const parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.pages) && parsed.pages.length ? parsed : clone(window.ENT_DEFAULT_SITE);
    } catch {
      return clone(window.ENT_DEFAULT_SITE);
    }
  }

  let site = loadSite();
  let currentPageId = site.pages[0].id;
  let selectedSecId = null;
  let activePanel = "theme"; // theme | insert | pages | props
  let undoStack = [];
  let redoStack = [];

  function currentPage() {
    let p = site.pages.find((x) => x.id === currentPageId);
    if (!p) { p = site.pages[0]; currentPageId = p.id; }
    return p;
  }

  function toast(msg) {
    const el = document.getElementById("cms-toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  function persist(label = "已自動儲存") {
    try { localStorage.setItem(window.ENT_STORAGE_KEY, JSON.stringify(site)); } catch {}
    document.getElementById("cms-status").textContent = label;
  }

  function snapshot() {
    undoStack.push(clone(site));
    if (undoStack.length > 30) undoStack.shift();
    redoStack = [];
    updateHistBtns();
  }

  function updateHistBtns() {
    document.getElementById("btn-undo").disabled = undoStack.length === 0;
    document.getElementById("btn-redo").disabled = redoStack.length === 0;
  }

  function createSection(type) {
    const id = uid("sec");
    switch (type) {
      case "text":
        return { id, type, bg: "white", hidden: false, align: "center", eyebrow: "NEW SECTION", heading: "點一下這段文字，就能直接在畫布上打字", body: "上方會浮出 Google Sites 風格的格式工具列，支援字型、大小、粗斜底線、文字顏色、螢光底色、文字框背景色與超連結。" };
      case "stats":
        return { id, type, bg: "soft", hidden: false, eyebrow: "KEY METRICS", heading: "企業關鍵數據", subtitle: "", items: [{ id: uid("st"), value: "50+", label: "合作客戶" }, { id: uid("st"), value: "99%", label: "專案準時率" }, { id: uid("st"), value: "10+", label: "年經驗" }, { id: uid("st"), value: "24h", label: "技術支援" }] };
      case "bannerSlider":
        return { id, type, bg: "white", hidden: false, mode: "slide", fullBleed: true, height: 340, autoplay: true, interval: 4.5, transition: 0.6, pauseOnHover: true, showArrows: true, showDots: true, items: [{ id: uid("sl"), tone: "accent", eyebrow: "HIGHLIGHT 01", title: "滿版橫幅輪播標題一", subtitle: "支援單張滑動、淡入淡出與連續跑馬燈三種模式。", buttonLabel: "了解更多", url: "#page:services" }, { id: uid("sl"), tone: "secondary", eyebrow: "HIGHLIGHT 02", title: "滿版橫幅輪播標題二", subtitle: "背景色會隨著您選擇的企業主題自動同步！", buttonLabel: "立即聯繫", url: "#page:contact" }] };
      case "steps":
        return { id, type, bg: "white", hidden: false, eyebrow: "PROCESS", heading: "四步驟啟動合作", items: [{ id: uid("sp"), num: "01", title: "需求訪談", desc: "確認目標與範圍" }, { id: uid("sp"), num: "02", title: "提案報價", desc: "規劃架構與時程" }, { id: uid("sp"), num: "03", title: "開發測試", desc: "預覽微調細節" }, { id: uid("sp"), num: "04", title: "交付上線", desc: "操作教學與維護" }] };
      case "testimonials":
        return { id, type, bg: "soft", hidden: false, eyebrow: "TESTIMONIALS", heading: "客戶好評回饋", items: [{ id: uid("tm"), quote: "視覺很有企業質感，配色切換起來也非常直覺。", author: "王經理", role: "營運部" }, { id: uid("tm"), quote: "自己點一下文字框就能改公告，節省很多溝通時間。", author: "李總監", role: "行銷部" }, { id: uid("tm"), quote: "數據分析把裝置和人次分開顯示，報告非常實用。", author: "陳主任", role: "專案組" }] };
      case "cards":
        return { id, type, bg: "white", hidden: false, eyebrow: "FEATURES", heading: "特色服務模組", columns: 3, items: [{ id: uid("cd"), icon: "layers", badge: "特色", title: "模組一", body: "可自由修改文字、圖示與連結。", url: "#page:services", linkText: "查看" }, { id: uid("cd"), icon: "palette", badge: "特色", title: "模組二", body: "整站配色即時連動。", url: "#page:services", linkText: "查看" }, { id: uid("cd"), icon: "chart", badge: "特色", title: "模組三", body: "內建隱私友善網站分析。", url: "#page:services", linkText: "查看" }] };
      case "mediaText":
        return { id, type, bg: "warm", hidden: false, layout: "image-right", tone: "accent", eyebrow: "SPOTLIGHT", heading: "圖文並茂品牌故事", body: "點擊右側屬性面板可切換左圖右文或右圖左文。", buttonLabel: "進一步了解", buttonUrl: "#page:about" };
      case "faq":
        return { id, type, bg: "soft", hidden: false, eyebrow: "FAQ", heading: "常見問答", items: [{ id: uid("fq"), q: "可以自由更換網站配色嗎？", a: "可以！左側「主題」分頁提供 6 套企業配色與自由色盤。" }] };
      case "cta":
        return { id, type, bg: "white", hidden: false, eyebrow: "GET STARTED", title: "打造您的企業級官方網站", subtitle: "聯繫我們取得客製化提案與免費 Demo 演示。", primaryLabel: "預約諮詢", primaryUrl: "#page:contact", secondaryLabel: "返回前台", secondaryUrl: "index.html" };
      case "buttons":
        return { id, type, bg: "white", hidden: false, align: "center", items: [{ id: uid("btn"), label: "主要按鈕", url: "#page:contact", style: "primary" }, { id: uid("btn"), label: "次要按鈕", url: "index.html", style: "outline" }] };
      case "hero":
        return { id, type, bg: "white", hidden: false, eyebrow: "ENTERPRISE SOLUTION", title: "打造專業且可自主維護的品牌網站", subtitle: "從視覺設計到視覺化 CMS 與數據分析，一站完成。", primaryLabel: "開始了解", primaryUrl: "#page:services", secondaryLabel: "聯絡我們", secondaryUrl: "#page:contact", pills: ["自由配色", "直接打字編輯"] };
      case "quickNav":
        return { id, type, bg: "soft", hidden: false, eyebrow: "QUICK ACCESS", heading: "快速導覽", columns: 4, items: [{ id: uid("qn"), label: "核心服務", sub: "方案總覽", url: "#page:services" }, { id: uid("qn"), label: "關於我們", sub: "品牌故事", url: "#page:about" }, { id: uid("qn"), label: "聯絡諮詢", sub: "預約演示", url: "#page:contact" }, { id: uid("qn"), label: "開啟後台", sub: "CMS 沙盒", url: "cms.html" }] };
      case "image":
        return { id, type, bg: "white", hidden: false, eyebrow: "MEDIA", heading: "精選形象圖片", image: "", alt: "形象圖片", caption: "可於右側屬性面板輸入圖片網址或上傳本機圖片。" };
      case "gallery":
        return { id, type, bg: "soft", hidden: false, eyebrow: "GALLERY", heading: "活動相簿 / 輪播", display: "grid", columns: 3, items: [{ id: uid("gl"), tone: "accent", image: "", caption: "精選剪影一" }, { id: uid("gl"), tone: "secondary", image: "", caption: "精選剪影二" }, { id: uid("gl"), tone: "dark", image: "", caption: "精選剪影三" }] };
      case "video":
        return { id, type, bg: "warm", hidden: false, eyebrow: "VIDEO", heading: "精選 YouTube 影片", youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" };
      case "calendar":
        return { id, type, bg: "white", hidden: false, eyebrow: "SCHEDULE", heading: "活動行事曆", subtitle: "貼上 Google 行事曆內嵌網址即可顯示。", calendarUrl: "", height: 480 };
      case "gasEmbed":
        return { id, type, bg: "white", hidden: false, eyebrow: "WEB APP", heading: "GAS 微服務嵌入", subtitle: "貼上 Google Apps Script Web App 網址（.../exec）。", gasUrl: "", height: 480 };
      case "downloads":
        return { id, type, bg: "soft", hidden: false, eyebrow: "RESOURCES", heading: "表單與檔案下載", items: [{ id: uid("dl"), badge: "PDF", title: "年度服務簡介", desc: "可於右側屬性修改下載連結。", url: "https://" }, { id: uid("dl"), badge: "DOC", title: "專案需求訪談表", desc: "填寫後與我們聯繫。", url: "https://" }] };
      case "timeline":
        return { id, type, bg: "warm", hidden: false, eyebrow: "TIMELINE", heading: "活動流程與時間軸", items: [{ id: uid("tl"), time: "09:00 – 09:30", badge: "報到", title: "迎賓簽到與交流", desc: "領取活動手冊與簡報資料。" }, { id: uid("tl"), time: "09:30 – 11:00", badge: "專題", title: "主題分享與案例演示", desc: "實際操作 CMS 與即時換色。" }, { id: uid("tl"), time: "11:00 – 12:00", badge: "Q&A", title: "自由交流與問答", desc: "針對需求討論客製方案。" }] };
      default:
        return { id, type: "divider", bg: "white", hidden: false };
    }
  }

  function renderAll() {
    T.applyTheme(site.theme);
    document.getElementById("cms-site-name").value = site.siteName;
    renderCanvas();
    renderSidebar();
    updateHistBtns();
  }

  function renderCanvas() {
    const page = currentPage();
    document.getElementById("mock-brand").textContent = site.siteName;
    document.getElementById("mock-nav").innerHTML = site.pages
      .map((p) => `<button type="button" class="${p.id === page.id ? "active" : ""}" data-pid="${R.esc(p.id)}">${R.esc(p.title)}</button>`)
      .join("");
    document.querySelectorAll("#mock-nav button").forEach((b) => {
      b.onclick = () => {
        window.ENT_RICH?.deactivate();
        currentPageId = b.dataset.pid;
        selectedSecId = null;
        renderAll();
      };
    });

    const listEl = document.getElementById("cms-sections");
    listEl.innerHTML = (page.sections || [])
      .map((sec, idx) => `
        <div class="cms-sec-wrap${sec.id === selectedSecId ? " selected" : ""}${sec.hidden ? " is-hidden" : ""}" draggable="true" data-sec-id="${R.esc(sec.id)}" data-idx="${idx}">
          <div class="cms-sec-toolbar">
            <span>⋮⋮ ${R.esc(TYPE_LABELS[sec.type] || sec.type)}</span>
            <button type="button" class="cms-tb-btn" data-act="up">↑</button>
            <button type="button" class="cms-tb-btn" data-act="down">↓</button>
            <button type="button" class="cms-tb-btn" data-act="dup">複製</button>
            <button type="button" class="cms-tb-btn" data-act="eye">${sec.hidden ? "顯示" : "隱藏"}</button>
            <button type="button" class="cms-tb-btn danger" data-act="del">刪</button>
          </div>
          ${R.renderSectionHtml(sec, true)}
        </div>`)
      .join("");

    let dragIdx = null;
    const clearDrop = () => listEl.querySelectorAll(".drag-over-top,.drag-over-bottom,.dragging").forEach((x) => x.classList.remove("drag-over-top", "drag-over-bottom", "dragging"));

    listEl.querySelectorAll(".cms-sec-wrap").forEach((wrap) => {
      const id = wrap.dataset.secId;
      const idx = Number(wrap.dataset.idx);
      wrap.onclick = (e) => {
        if (e.target.closest(".cms-sec-toolbar") || e.target.closest(".ent-bs-ctrl") || e.target.closest("[data-rich-editable='1']")) return;
        selectedSecId = id;
        activePanel = "props";
        renderAll();
        if (window.innerWidth <= 960) setMobileView("props");
      };
      wrap.querySelectorAll("[data-act]").forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          handleSecAction(btn.dataset.act, id);
        };
      });
      wrap.addEventListener("dragstart", (e) => {
        if (wrap.classList.contains("is-rt-editing")) { e.preventDefault(); return; }
        dragIdx = idx;
        wrap.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
      });
      wrap.addEventListener("dragend", () => { dragIdx = null; clearDrop(); });
      wrap.addEventListener("dragover", (e) => {
        if (dragIdx === null || dragIdx === idx) return;
        e.preventDefault();
        const r = wrap.getBoundingClientRect();
        const top = e.clientY < r.top + r.height / 2;
        wrap.classList.toggle("drag-over-top", top);
        wrap.classList.toggle("drag-over-bottom", !top);
      });
      wrap.addEventListener("dragleave", () => wrap.classList.remove("drag-over-top", "drag-over-bottom"));
      wrap.addEventListener("drop", (e) => {
        e.preventDefault();
        if (dragIdx === null || dragIdx === idx) { clearDrop(); return; }
        const r = wrap.getBoundingClientRect();
        const top = e.clientY < r.top + r.height / 2;
        clearDrop();
        const secs = currentPage().sections;
        let target = top ? idx : idx + 1;
        if (dragIdx < target) target -= 1;
        if (target !== dragIdx) {
          snapshot();
          const [moved] = secs.splice(dragIdx, 1);
          secs.splice(target, 0, moved);
          persist("已重新排序");
          renderAll();
        }
        dragIdx = null;
      });
    });

    R.bindInteractive(listEl);
    window.ENT_RICH?.bind(listEl, page, {
      onHistory: snapshot,
      onMutate: () => persist("已自動儲存"),
      onAction: handleSecAction
    });
  }

  function handleSecAction(act, secId) {
    const secs = currentPage().sections;
    const idx = secs.findIndex((s) => s.id === secId);
    if (idx < 0) return;
    snapshot();
    if (act === "up" && idx > 0) [secs[idx - 1], secs[idx]] = [secs[idx], secs[idx - 1]];
    else if (act === "down" && idx < secs.length - 1) [secs[idx + 1], secs[idx]] = [secs[idx], secs[idx + 1]];
    else if (act === "dup") { const c = clone(secs[idx]); c.id = uid("sec"); secs.splice(idx + 1, 0, c); selectedSecId = c.id; }
    else if (act === "eye") secs[idx].hidden = !secs[idx].hidden;
    else if (act === "del") { secs.splice(idx, 1); if (selectedSecId === secId) selectedSecId = null; }
    persist();
    renderAll();
  }

  function renderSidebar() {
    document.querySelectorAll(".cms-tab").forEach((t) => t.classList.toggle("active", t.dataset.panel === activePanel));
    const body = document.getElementById("cms-side-body");
    if (activePanel === "theme") renderThemePanel(body);
    else if (activePanel === "insert") renderInsertPanel(body);
    else if (activePanel === "pages") renderPagesPanel(body);
    else renderPropsPanel(body);
  }

  function renderThemePanel(body) {
    const curId = site.theme?.id || "indigo";
    const resolved = T.resolveTheme(site.theme);
    const customMode = curId.startsWith("custom:") ? (curId.split(":")[2] || "analogous") : "analogous";
    body.innerHTML = `
      <p class="cms-hint">自由選擇任一企業配色，整站按鈕、標籤、圖表與橫幅視覺都會<strong>即時連動更新</strong>。</p>
      <div class="cms-theme-grid">
        ${Object.entries(T.PRESETS)
          .map(([id, p]) => `
            <button type="button" class="cms-theme-card${curId === id ? " active" : ""}" data-preset="${id}">
              <div class="cms-theme-swatches"><i style="background:${p.accent}"></i><i style="background:${p.secondary}"></i><i style="background:${p.dark}"></i></div>
              <strong>${p.name}</strong>
            </button>`)
          .join("")}
      </div>
      <div class="cms-field">
        <label>自由選色（任意品牌主色）</label>
        <div style="display:flex;gap:8px;align-items:center">
          <input type="color" id="t-color" value="${resolved.accent}" style="width:44px;height:36px;border:1px solid #cbd5e1;border-radius:8px;padding:2px;cursor:pointer" />
          <input type="text" id="t-hex" class="cms-input" value="${resolved.accent}" maxlength="7" />
        </div>
      </div>
      <div class="cms-field">
        <label>諧和配色演算法</label>
        <select id="t-harmony" class="cms-select">
          <option value="analogous"${customMode === "analogous" ? " selected" : ""}>類比色（穩重調和）</option>
          <option value="monochromatic"${customMode === "monochromatic" ? " selected" : ""}>單色階（極簡一致）</option>
          <option value="complementary"${customMode === "complementary" ? " selected" : ""}>互補色（鮮明對比）</option>
          <option value="triadic"${customMode === "triadic" ? " selected" : ""}>三分色（活潑層次）</option>
        </select>
      </div>
      <div class="cms-field">
        <label>標題字型風格</label>
        <select id="t-font" class="cms-select">
          <option value="sans"${site.theme?.font !== "serif" ? " selected" : ""}>現代無襯線（商務科技）</option>
          <option value="serif"${site.theme?.font === "serif" ? " selected" : ""}>典雅襯線（顧問人文）</option>
        </select>
      </div>
      <div class="cms-field">
        <label>元件圓角風格</label>
        <select id="t-radius" class="cms-select">
          <option value="sharp"${site.theme?.radius === "sharp" ? " selected" : ""}>俐落方正</option>
          <option value="md"${(site.theme?.radius || "md") === "md" ? " selected" : ""}>企業標準（推薦）</option>
          <option value="soft"${site.theme?.radius === "soft" ? " selected" : ""}>柔和圓角</option>
        </select>
      </div>
      <div class="cms-field">
        <label>捲動動畫風格</label>
        <select id="t-motion" class="cms-select">
          ${Object.entries(T.MOTION_PRESETS).map(([k, v]) => `<option value="${k}"${(site.theme?.motion || "rise") === k ? " selected" : ""}>${v.name} — ${v.desc}</option>`).join("")}
        </select>
      </div>
      <div class="cms-field">
        <label>動畫速度</label>
        <select id="t-motion-speed" class="cms-select">
          <option value="fast"${site.theme?.motionSpeed === "fast" ? " selected" : ""}>俐落快速（0.4s）</option>
          <option value="normal"${(site.theme?.motionSpeed || "normal") === "normal" ? " selected" : ""}>商務標準（0.68s）</option>
          <option value="slow"${site.theme?.motionSpeed === "slow" ? " selected" : ""}>沉穩優雅（0.95s）</option>
        </select>
      </div>
      <div class="cms-field" style="display:flex;flex-direction:column;gap:6px;font-size:0.8rem">
        <label style="display:flex;align-items:center;gap:6px;margin:0"><input id="t-stagger" type="checkbox"${site.theme?.motionStagger !== false ? " checked" : ""} /> 卡片依序交錯出現（Stagger）</label>
        <label style="display:flex;align-items:center;gap:6px;margin:0"><input id="t-progress" type="checkbox"${site.theme?.scrollProgress !== false ? " checked" : ""} /> 前台頂部顯示捲動進度條</label>
      </div>
      <div class="cms-field">
        <label>漢堡選單與側欄位置</label>
        <select id="t-menu-side" class="cms-select">
          <option value="left"${(site.theme?.menuSide || "left") === "left" ? " selected" : ""}>左側（預設）</option>
          <option value="right"${site.theme?.menuSide === "right" ? " selected" : ""}>右側</option>
        </select>
      </div>
      <div class="cms-field">
        <label>漢堡選單與側欄風格</label>
        <select id="t-menu-style" class="cms-select">
          <option value="classic"${(site.theme?.menuStyle || "classic") === "classic" ? " selected" : ""}>簡潔無框（經典 SVG・預設）</option>
          <option value="outlined"${site.theme?.menuStyle === "outlined" ? " selected" : ""}>現代外框（卡片清單）</option>
          <option value="pill"${site.theme?.menuStyle === "pill" ? " selected" : ""}>柔和膠囊（主色圓潤）</option>
          <option value="dark"${site.theme?.menuStyle === "dark" ? " selected" : ""}>深色質感（商務對比）</option>
          <option value="glass"${site.theme?.menuStyle === "glass" ? " selected" : ""}>毛玻璃極簡（半透明模糊）</option>
        </select>
      </div>
      <div class="cms-field" style="font-size:0.8rem">
        <label style="display:flex;align-items:center;gap:6px;margin:0"><input id="t-menu-desktop" type="checkbox"${site.theme?.menuShowDesktop !== false ? " checked" : ""} /> 桌機版也顯示漢堡選單</label>
      </div>
      <div class="cms-field">
        <label>頂部公告文字</label>
        <input type="text" id="t-notice" class="cms-input" value="${R.esc(site.notice?.text || "")}" />
      </div>
    `;
    body.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.onclick = () => {
        snapshot();
        site.theme = { ...(site.theme || {}), id: btn.dataset.preset };
        persist(); renderAll();
      };
    });
    const applyCustom = (hex) => {
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
      site.theme = { ...(site.theme || {}), id: `custom:${hex}:${document.getElementById("t-harmony").value}` };
      T.applyTheme(site.theme);
      persist();
    };
    document.getElementById("t-color").oninput = (e) => {
      document.getElementById("t-hex").value = e.target.value;
      applyCustom(e.target.value);
    };
    document.getElementById("t-hex").oninput = (e) => applyCustom(e.target.value.trim());
    document.getElementById("t-harmony").onchange = () => applyCustom(document.getElementById("t-color").value);
    document.getElementById("t-font").onchange = (e) => { site.theme.font = e.target.value; persist(); renderAll(); };
    document.getElementById("t-radius").onchange = (e) => { site.theme.radius = e.target.value; persist(); renderAll(); };
    document.getElementById("t-motion").onchange = (e) => { site.theme.motion = e.target.value; persist(); T.applyTheme(site.theme); toast("已更新前台捲動動畫"); };
    document.getElementById("t-motion-speed").onchange = (e) => { site.theme.motionSpeed = e.target.value; persist(); T.applyTheme(site.theme); };
    document.getElementById("t-stagger").onchange = (e) => { site.theme.motionStagger = e.target.checked; persist(); T.applyTheme(site.theme); };
    document.getElementById("t-progress").onchange = (e) => { site.theme.scrollProgress = e.target.checked; persist(); };
    document.getElementById("t-menu-side").onchange = (e) => { site.theme.menuSide = e.target.value; persist(); T.applyTheme(site.theme); toast(e.target.value === "right" ? "已切換漢堡選單至右側" : "已切換漢堡選單至左側"); };
    document.getElementById("t-menu-style").onchange = (e) => { site.theme.menuStyle = e.target.value; persist(); T.applyTheme(site.theme); toast("已更新漢堡選單與側欄風格"); };
    document.getElementById("t-menu-desktop").onchange = (e) => { site.theme.menuShowDesktop = e.target.checked; persist(); T.applyTheme(site.theme); };
    document.getElementById("t-notice").oninput = (e) => { site.notice = { enabled: Boolean(e.target.value.trim()), text: e.target.value }; persist(); };
  }

  function renderInsertPanel(body) {
    const items = [
      ["text", "文字框", "點選直接打字"],
      ["bannerSlider", "橫幅輪播", "滑動/淡入/滾動"],
      ["hero", "Hero主視覺", "雙欄大標+CTA"],
      ["stats", "數據指標列", "企業信任數字"],
      ["cards", "服務卡片", "SVG圖示卡片"],
      ["mediaText", "圖文並茂", "左右排版對調"],
      ["steps", "流程步驟", "01→04 步驟卡"],
      ["testimonials", "客戶見證", "回饋引述卡片"],
      ["quickNav", "快速導覽格", "多格捷徑方塊"],
      ["image", "圖片區塊", "網址/本機上傳"],
      ["gallery", "相簿/輪播", "網格/燈箱放大"],
      ["video", "YouTube影音", "貼上網址內嵌"],
      ["calendar", "Google行事曆", "內嵌行程表"],
      ["gasEmbed", "GAS微服務", "嵌入 Apps Script"],
      ["downloads", "檔案下載", "PDF/DOC 下載"],
      ["timeline", "活動時間軸", "時程與大事記"],
      ["faq", "常見問答", "摺疊手風琴"],
      ["cta", "行動呼籲", "強調轉換橫幅"],
      ["buttons", "按鈕組", "主次CTA並排"],
      ["divider", "分隔線", "節奏區隔"]
    ];
    body.innerHTML = `
      <p class="cms-hint">點擊任一企業元件即可加入目前頁面底部，並立即同步至前台。</p>
      <div class="cms-insert-grid">
        ${items.map(([type, name, sub]) => `<button type="button" class="cms-tile" data-add="${type}"><strong>${name}</strong><span>${sub}</span></button>`).join("")}
      </div>
    `;
    body.querySelectorAll("[data-add]").forEach((btn) => {
      btn.onclick = () => {
        snapshot();
        const sec = createSection(btn.dataset.add);
        currentPage().sections.push(sec);
        selectedSecId = sec.id;
        activePanel = "props";
        persist(); renderAll();
        toast(`已新增「${TYPE_LABELS[sec.type]}」`);
      };
    });
  }

  function renderPagesPanel(body) {
    body.innerHTML = `
      <p class="cms-hint">點選頁面即可切換編輯畫布。</p>
      ${site.pages.map((p) => `
        <div class="cms-page-row${p.id === currentPageId ? " active" : ""}" data-sel-p="${R.esc(p.id)}">
          <div><strong>${R.esc(p.title)}</strong> <small style="color:#64748b">#page:${R.esc(p.slug)}</small></div>
          <small style="color:#64748b">${(p.sections || []).length} 區塊</small>
        </div>`).join("")}
      <button type="button" id="btn-add-page" class="cms-btn cms-btn-primary" style="width:100%;margin-top:8px">＋ 新增頁面</button>
    `;
    body.querySelectorAll("[data-sel-p]").forEach((row) => {
      row.onclick = () => { currentPageId = row.dataset.selP; selectedSecId = null; renderAll(); };
    });
    document.getElementById("btn-add-page").onclick = () => {
      const title = window.prompt("輸入新頁面名稱：", "成功案例");
      if (!title || !title.trim()) return;
      snapshot();
      const slug = `page-${Date.now().toString(36).slice(-4)}`;
      const p = { id: uid("page"), title: title.trim(), slug, showInNav: true, sections: [createSection("text")] };
      site.pages.push(p);
      currentPageId = p.id;
      persist(); renderAll();
    };
  }

  function renderPropsPanel(body) {
    const sec = currentPage().sections.find((s) => s.id === selectedSecId);
    if (!sec) {
      body.innerHTML = `<p class="cms-hint">請先點擊左側畫布中的任一區塊（或直接點文字框打字），即可在這裡調整背景色與屬性。</p>`;
      return;
    }
    const bgPresets = [["white", "#ffffff", "白"], ["soft", "#f1f3f6", "灰"], ["warm", "#faf7f2", "暖"], ["accent", T.resolveTheme(site.theme).accent, "主色"]];
    let html = `
      <strong style="display:block;margin-bottom:10px;font-size:0.9rem">區塊：${R.esc(TYPE_LABELS[sec.type] || sec.type)}</strong>
      <div class="cms-field">
        <label>區塊背景色</label>
        <div class="cms-bg-dots">
          ${bgPresets.map(([id, hex, lbl]) => `<button type="button" class="cms-bg-dot${sec.bg === id ? " active" : ""}" data-bg="${id}" title="${lbl}" style="background:${hex}"></button>`).join("")}
          <input type="color" id="p-bg-custom" value="${/^#[0-9a-fA-F]{6}$/.test(sec.bg || "") ? sec.bg : "#ffffff"}" title="自訂區塊背景色" style="width:28px;height:28px;border:1px solid #cbd5e1;border-radius:999px;padding:0;cursor:pointer" />
        </div>
      </div>
    `;
    if (sec.type === "text") {
      html += `<p class="cms-hint">可直接點選畫布上的文字框打字，上方會浮出格式工具列（字型、大小、粗斜底線、文字色、螢光底色、文字框背景色）。</p>`;
    }
    if (sec.eyebrow !== undefined) html += `<div class="cms-field"><label>英文眉標 Eyebrow</label><input id="p-eyebrow" class="cms-input" value="${R.esc(sec.eyebrow)}" /></div>`;
    if (sec.heading !== undefined) html += `<div class="cms-field"><label>區塊標題</label><input id="p-heading" class="cms-input" value="${R.esc(sec.heading)}" /></div>`;
    if (sec.title !== undefined) html += `<div class="cms-field"><label>主標題</label><textarea id="p-title" class="cms-textarea" style="min-height:60px">${R.esc(sec.title)}</textarea></div>`;
    if (sec.subtitle !== undefined) html += `<div class="cms-field"><label>副標題</label><textarea id="p-sub" class="cms-textarea">${R.esc(sec.subtitle)}</textarea></div>`;
    if (sec.body !== undefined && !sec.richHtml) html += `<div class="cms-field"><label>內文</label><textarea id="p-body" class="cms-textarea">${R.esc(sec.body)}</textarea></div>`;
    if (sec.type === "bannerSlider") {
      html += `
        <div class="cms-field"><label>輪播模式</label>
          <select id="p-bs-mode" class="cms-select">
            <option value="slide"${(sec.mode || "slide") === "slide" ? " selected" : ""}>單張橫向滑動</option>
            <option value="fade"${sec.mode === "fade" ? " selected" : ""}>一張一張淡入淡出</option>
            <option value="marquee"${sec.mode === "marquee" ? " selected" : ""}>連續橫向滾動（跑馬燈）</option>
          </select>
        </div>
        <div class="cms-field"><label>高度（px）</label><input id="p-bs-h" type="number" min="180" max="680" class="cms-input" value="${Number(sec.height) || 360}" /></div>
        <div class="cms-field"><label>停留秒數（播放速度）</label><input id="p-bs-int" type="number" min="2" max="15" step="0.5" class="cms-input" value="${Number(sec.interval) || 4.5}" /></div>
      `;
    }
    if (sec.type === "mediaText") {
      html += `<div class="cms-field"><label>圖文位置</label><select id="p-layout" class="cms-select"><option value="image-right"${sec.layout !== "image-left" ? " selected" : ""}>左文右圖</option><option value="image-left"${sec.layout === "image-left" ? " selected" : ""}>左圖右文</option></select></div>`;
      html += `<div class="cms-field"><label>圖片網址（或上傳）</label><input id="p-image" class="cms-input" value="${R.esc(sec.image || "")}" placeholder="留空使用主題漸層視覺" /><input id="p-image-file" type="file" accept="image/*" style="margin-top:6px;font-size:0.76rem;width:100%" /></div>`;
    }
    if (sec.type === "image") {
      html += `<div class="cms-field"><label>圖片網址（或上傳）</label><input id="p-image" class="cms-input" value="${R.esc(sec.image || "")}" /><input id="p-image-file" type="file" accept="image/*" style="margin-top:6px;font-size:0.76rem;width:100%" /></div>`;
      html += `<div class="cms-field"><label>圖片說明</label><input id="p-caption" class="cms-input" value="${R.esc(sec.caption || "")}" /></div>`;
    }
    if (sec.type === "gallery") {
      html += `<div class="cms-field"><label>顯示模式</label><select id="p-display" class="cms-select"><option value="grid"${sec.display !== "carousel" ? " selected" : ""}>網格排列（點圖放大）</option><option value="carousel"${sec.display === "carousel" ? " selected" : ""}>橫向滑動輪播</option></select></div>`;
    }
    if (sec.type === "video") {
      html += `<div class="cms-field"><label>YouTube 影片網址</label><input id="p-yt" class="cms-input" value="${R.esc(sec.youtubeUrl || "")}" placeholder="https://www.youtube.com/watch?v=..." /></div>`;
    }
    if (sec.type === "calendar") {
      html += `<div class="cms-field"><label>Google 行事曆內嵌網址</label><input id="p-cal-url" class="cms-input" value="${R.esc(sec.calendarUrl || "")}" placeholder="https://calendar.google.com/calendar/embed?..." /></div>`;
      html += `<div class="cms-field"><label>高度（px）</label><input id="p-height" type="number" min="280" max="900" class="cms-input" value="${Number(sec.height) || 480}" /></div>`;
    }
    if (sec.type === "gasEmbed") {
      html += `<div class="cms-field"><label>GAS Web App 網址（.../exec）</label><input id="p-gas-url" class="cms-input" value="${R.esc(sec.gasUrl || "")}" placeholder="https://script.google.com/macros/s/.../exec" /></div>`;
      html += `<div class="cms-field"><label>高度（px）</label><input id="p-height" type="number" min="260" max="1000" class="cms-input" value="${Number(sec.height) || 480}" /></div>`;
    }

    // Generic Full Item-Level Editor (add/delete/reorder/edit/upload)
    if (Array.isArray(sec.items)) {
      const ITEM_FIELDS = {
        bannerSlider: [["image", "圖片網址(選填)"], ["eyebrow", "眉標"], ["title", "標題"], ["subtitle", "副標"], ["buttonLabel", "按鈕文字"], ["url", "連結網址"]],
        gallery: [["image", "圖片網址(選填)"], ["caption", "圖片說明"]],
        cards: [["badge", "標籤"], ["title", "標題"], ["body", "說明"], ["linkText", "連結文字"], ["url", "連結網址"]],
        stats: [["value", "數值"], ["label", "名稱"], ["desc", "補充說明"]],
        steps: [["num", "編號"], ["title", "標題"], ["desc", "說明"]],
        testimonials: [["quote", "回饋內容"], ["author", "姓名/稱謂"], ["role", "單位/職稱"]],
        faq: [["q", "問題"], ["a", "回答"]],
        downloads: [["badge", "格式(PDF/DOC)"], ["title", "檔案名稱"], ["desc", "說明"], ["url", "下載網址"]],
        timeline: [["time", "時間"], ["badge", "標籤"], ["title", "標題"], ["desc", "說明"]],
        quickNav: [["label", "名稱"], ["sub", "副標"], ["url", "連結網址"]],
        buttons: [["label", "按鈕文字"], ["url", "連結網址"]]
      };
      const fields = ITEM_FIELDS[sec.type] || [];
      if (fields.length) {
        html += `<div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0 8px"><strong style="font-size:0.84rem">項目清單（${sec.items.length}）</strong><button type="button" id="p-add-item" class="cms-btn cms-btn-primary cms-btn-sm">＋ 新增</button></div>`;
        html += sec.items.map((it, i) => `
          <div class="cms-item-card" data-iidx="${i}">
            <div class="cms-item-head">
              <span>項目 ${i + 1}</span>
              <div style="display:flex;gap:3px">
                <button type="button" class="cms-tb-btn dark" data-iact="up">↑</button>
                <button type="button" class="cms-tb-btn dark" data-iact="down">↓</button>
                <button type="button" class="cms-tb-btn danger dark" data-iact="del">刪</button>
              </div>
            </div>
            ${fields.map(([k, lbl]) => {
              const isLong = k === "body" || k === "quote" || k === "a" || k === "desc";
              return `<div class="cms-field" style="margin-bottom:7px"><label>${lbl}</label>${
                isLong
                  ? `<textarea class="cms-textarea" style="min-height:54px" data-ikey="${k}">${R.esc(it[k] || "")}</textarea>`
                  : `<input class="cms-input" data-ikey="${k}" value="${R.esc(it[k] || "")}" />`
              }${k === "image" ? `<input type="file" accept="image/*" data-iupload="${i}" style="margin-top:4px;font-size:0.72rem;width:100%" />` : ""}</div>`;
            }).join("")}
          </div>`).join("");
      }
    }

    body.innerHTML = html;
    body.querySelectorAll("[data-bg]").forEach((b) => {
      b.onclick = () => { snapshot(); sec.bg = b.dataset.bg; persist(); renderAll(); };
    });
    document.getElementById("p-bg-custom").oninput = (e) => { sec.bg = e.target.value; persist(); renderCanvas(); };
    const bind = (id, key, evt = "oninput") => {
      const el = document.getElementById(id);
      if (!el) return;
      el[evt] = () => { sec[key] = el.value; persist(); renderCanvas(); };
    };
    bind("p-eyebrow", "eyebrow");
    bind("p-heading", "heading");
    bind("p-title", "title");
    bind("p-sub", "subtitle");
    bind("p-body", "body");
    bind("p-bs-mode", "mode", "onchange");
    bind("p-bs-h", "height");
    bind("p-bs-int", "interval");
    bind("p-layout", "layout", "onchange");
    bind("p-image", "image");
    bind("p-caption", "caption");
    bind("p-display", "display", "onchange");
    bind("p-yt", "youtubeUrl");
    bind("p-cal-url", "calendarUrl");
    bind("p-gas-url", "gasUrl");
    bind("p-height", "height");

    const compressFile = (file, cb) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 1000;
          let w = img.width, h = img.height;
          if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
          const cv = document.createElement("canvas");
          cv.width = w; cv.height = h;
          cv.getContext("2d").drawImage(img, 0, 0, w, h);
          cb(cv.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };

    const imgFile = document.getElementById("p-image-file");
    if (imgFile) {
      imgFile.onchange = () => {
        const f = imgFile.files?.[0];
        if (!f) return;
        compressFile(f, (url) => { snapshot(); sec.image = url; persist(); renderAll(); toast("已上傳並壓縮圖片"); });
      };
    }

    const addBtn = document.getElementById("p-add-item");
    if (addBtn) {
      addBtn.onclick = () => {
        snapshot();
        const defaults = {
          bannerSlider: { id: uid("sl"), tone: "accent", eyebrow: "NEW", title: "新橫幅標題", subtitle: "副標說明", buttonLabel: "了解更多", url: "#page:services" },
          gallery: { id: uid("gl"), tone: "accent", image: "", caption: "新相片說明" },
          cards: { id: uid("cd"), icon: "layers", badge: "特色", title: "新卡片", body: "說明內容", linkText: "查看", url: "#page:services" },
          stats: { id: uid("st"), value: "100+", label: "新指標", desc: "補充" },
          steps: { id: uid("sp"), num: String(sec.items.length + 1).padStart(2, "0"), title: "新步驟", desc: "步驟說明" },
          testimonials: { id: uid("tm"), quote: "客戶回饋內容", author: "姓名", role: "單位" },
          faq: { id: uid("fq"), q: "新問題", a: "回答內容" },
          downloads: { id: uid("dl"), badge: "PDF", title: "新檔案", desc: "檔案說明", url: "https://" },
          timeline: { id: uid("tl"), time: "12:00", badge: "活動", title: "新行程", desc: "說明" },
          quickNav: { id: uid("qn"), label: "新連結", sub: "說明", url: "#page:home" },
          buttons: { id: uid("btn"), label: "新按鈕", url: "#page:contact", style: "primary" }
        };
        sec.items.push(defaults[sec.type] || { id: uid("it"), title: "新項目" });
        persist(); renderAll();
      };
    }

    body.querySelectorAll(".cms-item-card").forEach((card) => {
      const i = Number(card.dataset.iidx);
      card.querySelectorAll("[data-ikey]").forEach((inp) => {
        inp.oninput = () => { sec.items[i][inp.dataset.ikey] = inp.value; persist(); renderCanvas(); };
      });
      card.querySelectorAll("[data-iupload]").forEach((fi) => {
        fi.onchange = () => {
          const f = fi.files?.[0];
          if (!f) return;
          compressFile(f, (url) => { snapshot(); sec.items[i].image = url; persist(); renderAll(); toast("已上傳相片"); });
        };
      });
      card.querySelectorAll("[data-iact]").forEach((btn) => {
        btn.onclick = () => {
          const a = btn.dataset.iact;
          snapshot();
          if (a === "up" && i > 0) [sec.items[i - 1], sec.items[i]] = [sec.items[i], sec.items[i - 1]];
          else if (a === "down" && i < sec.items.length - 1) [sec.items[i + 1], sec.items[i]] = [sec.items[i], sec.items[i + 1]];
          else if (a === "del") sec.items.splice(i, 1);
          persist(); renderAll();
        };
      });
    });
  }

  // Analytics Modal
  function openAnalytics() {
    const ov = document.getElementById("an-overlay");
    ov.classList.remove("hidden");
    const snap = window.ENT_ANALYTICS.getSnapshot();
    const keys = snap.dateKeys;
    const tk = keys[keys.length - 1];
    const devSet = new Set(snap.activeRows.map((r) => r.deviceId || r.id));
    const today = snap.daily[tk] || { views: 0, devices: 0 };
    const weekV = keys.reduce((s, k) => s + (snap.daily[k]?.views || 0), 0);
    const weekD = keys.reduce((s, k) => s + (snap.daily[k]?.devices || 0), 0);

    document.getElementById("an-live-dev").textContent = String(Math.max(1, devSet.size));
    document.getElementById("an-live-tab").textContent = `${Math.max(1, snap.activeRows.length)} 個開啟分頁`;
    document.getElementById("an-today-dev").textContent = today.devices.toLocaleString();
    document.getElementById("an-today-view").textContent = `瀏覽人次 ${today.views.toLocaleString()}`;
    document.getElementById("an-week-dev").textContent = weekD.toLocaleString();
    document.getElementById("an-week-view").textContent = `瀏覽人次 ${weekV.toLocaleString()}`;
    document.getElementById("an-total-dev").textContent = snap.totalDevices.toLocaleString();
    document.getElementById("an-total-view").textContent = `總瀏覽人次 ${snap.totalViews.toLocaleString()}`;

    const maxVal = Math.max(1, ...keys.map((k) => Math.max(snap.daily[k]?.views || 0, snap.daily[k]?.devices || 0)));
    document.getElementById("an-chart").innerHTML = keys.map((k) => {
      const e = snap.daily[k] || { views: 0, devices: 0 };
      const dp = Math.max(6, Math.round((e.devices / maxVal) * 100));
      const vp = Math.max(6, Math.round((e.views / maxVal) * 100));
      return `<div class="an-bar-col"><span class="an-bar-val">${e.devices}/${e.views}</span><div class="an-bar-pair"><div class="an-bar-track"><div class="an-bar-fill is-dev" style="height:${dp}%"></div></div><div class="an-bar-track"><div class="an-bar-fill is-view" style="height:${vp}%"></div></div></div><span class="an-bar-lbl">${k === tk ? "今日" : k.slice(5).replace("-", "/")}</span></div>`;
    }).join("");

    const entries = Object.entries(snap.pages || {}).sort((a, b) => b[1] - a[1]);
    const maxP = Math.max(1, entries[0]?.[1] || 1);
    const labelOf = (slug) => site.pages.find((p) => p.slug === slug)?.title || slug;
    document.getElementById("an-pages").innerHTML = entries.map(([slug, cnt], i) => `
      <div class="an-page-row">
        <span class="an-page-rank">${i + 1}</span>
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;font-size:0.84rem"><strong>${R.esc(labelOf(slug))}</strong><span>${cnt.toLocaleString()} 人次</span></div>
          <div class="an-page-bar"><div class="an-page-bar-fill" style="width:${Math.round((cnt / maxP) * 100)}%"></div></div>
        </div>
      </div>`).join("");
  }

  // Global bindings
  document.getElementById("cms-site-name").oninput = (e) => { site.siteName = e.target.value; persist(); document.getElementById("mock-brand").textContent = site.siteName; };
  document.querySelectorAll(".cms-tab").forEach((t) => {
    t.onclick = () => { activePanel = t.dataset.panel; renderSidebar(); };
  });
  document.querySelectorAll(".cms-vp-btn").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll(".cms-vp-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      const cv = document.getElementById("cms-canvas");
      cv.className = `cms-canvas vp-${b.dataset.vp}`;
    };
  });
  document.getElementById("btn-undo").onclick = () => {
    if (!undoStack.length) return;
    redoStack.push(clone(site));
    site = undoStack.pop();
    persist(); renderAll();
  };
  document.getElementById("btn-redo").onclick = () => {
    if (!redoStack.length) return;
    undoStack.push(clone(site));
    site = redoStack.pop();
    persist(); renderAll();
  };
  document.getElementById("btn-analytics").onclick = openAnalytics;
  document.getElementById("an-close").onclick = () => document.getElementById("an-overlay").classList.add("hidden");
  document.getElementById("an-overlay").onclick = (e) => { if (e.target.id === "an-overlay") e.target.classList.add("hidden"); };
  document.getElementById("btn-reset").onclick = () => {
    if (!window.confirm("確定要重置為預設企業 Demo 內容與配色嗎？")) return;
    snapshot();
    site = clone(window.ENT_DEFAULT_SITE);
    currentPageId = site.pages[0].id;
    selectedSecId = null;
    persist("已重置為預設"); renderAll();
    toast("已重置為預設 Demo");
  };
  document.getElementById("btn-export").onclick = () => {
    const blob = new Blob([JSON.stringify(site, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "enterprise-demo-site.json";
    a.click();
    toast("已下載 JSON 備份");
  };

  // Mobile Bottom Tab Bar (App-like UX)
  function setMobileView(view) {
    const isCanvas = view === "canvas";
    document.body.classList.toggle("cms-mob-canvas", isCanvas);
    document.body.classList.toggle("cms-mob-panel", !isCanvas);
    if (!isCanvas) { activePanel = view; renderSidebar(); }
    document.querySelectorAll(".cms-mob-tab").forEach((t) => t.classList.toggle("active", t.dataset.mview === view));
  }
  document.querySelectorAll(".cms-mob-tab").forEach((t) => {
    t.onclick = () => setMobileView(t.dataset.mview);
  });
  setMobileView("canvas");

  // Full-screen Preview Overlay
  let previewPageId = currentPageId;
  function renderPreview() {
    const page = site.pages.find((p) => p.id === previewPageId) || currentPage();
    const frame = document.getElementById("preview-frame");
    const navHtml = site.pages.map((p) => `<button type="button" class="${p.id === page.id ? "active" : ""}" data-prev-pid="${R.esc(p.id)}">${R.esc(p.title)}</button>`).join("");
    const bodyHtml = (page.sections || []).filter((s) => !s.hidden).map((s) => R.renderSectionHtml(s, false)).join("");
    frame.innerHTML = `<div class="cms-mock-header"><strong>${R.esc(site.siteName)}</strong><div class="cms-mock-nav">${navHtml}</div></div>${bodyHtml}`;
    frame.querySelectorAll("[data-prev-pid]").forEach((b) => {
      b.onclick = () => { previewPageId = b.dataset.prevPid; renderPreview(); };
    });
    R.bindInteractive(frame);
    if (R.initScrollAnimations) R.initScrollAnimations(frame);
  }
  const prevBtn = document.getElementById("btn-preview");
  const prevOv = document.getElementById("preview-overlay");
  if (prevBtn && prevOv) {
    prevBtn.onclick = () => {
      window.ENT_RICH?.deactivate();
      previewPageId = currentPageId;
      prevOv.classList.remove("hidden");
      renderPreview();
    };
    document.getElementById("btn-close-preview").onclick = () => prevOv.classList.add("hidden");
    prevOv.querySelectorAll("[data-pvp]").forEach((b) => {
      b.onclick = () => {
        prevOv.querySelectorAll("[data-pvp]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        document.getElementById("preview-frame").className = `cms-preview-frame vp-${b.dataset.pvp}`;
      };
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && prevOv && !prevOv.classList.contains("hidden")) prevOv.classList.add("hidden");
  });

  renderAll();
})();
