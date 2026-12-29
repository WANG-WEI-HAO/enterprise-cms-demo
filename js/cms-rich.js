// Google Sites-style Inline Rich Text Editor for Enterprise CMS Demo
(function () {
  let toolbarEl = null;
  let activeEl = null;
  let activeSec = null;
  let activeWrap = null;
  let saveTimer = null;
  let onMutate = () => {};
  let onHistory = () => {};
  let onAction = () => {};
  let snapshotted = false;

  function ensureToolbar() {
    if (toolbarEl) return toolbarEl;
    const tb = document.createElement("div");
    tb.className = "gs-rt-toolbar hidden";
    tb.setAttribute("role", "toolbar");
    tb.innerHTML = `
      <select class="gs-rt-select" data-rt-style title="文字樣式">
        <option value="P">一般文字</option>
        <option value="H1">大標題</option>
        <option value="H2">標題</option>
        <option value="H3">副標題</option>
        <option value="H4">小標題</option>
      </select>
      <span class="gs-rt-sep"></span>
      <select class="gs-rt-select" data-rt-font title="字型">
        <option value="">預設字型</option>
        <option value='"Noto Sans TC", sans-serif'>思源黑體</option>
        <option value='"Noto Serif TC", Georgia, serif'>思源宋體</option>
        <option value='Consolas, monospace'>等寬字型</option>
      </select>
      <select class="gs-rt-select" data-rt-size title="大小">
        <option value="">大小</option>
        <option value="12px">12</option><option value="14px">14</option><option value="16px">16</option>
        <option value="18px">18</option><option value="20px">20</option><option value="24px">24</option><option value="32px">32</option>
      </select>
      <span class="gs-rt-sep"></span>
      <button type="button" class="gs-rt-btn" data-rt-cmd="bold" title="粗體"><strong>B</strong></button>
      <button type="button" class="gs-rt-btn" data-rt-cmd="italic" title="斜體"><em>I</em></button>
      <button type="button" class="gs-rt-btn" data-rt-cmd="underline" title="底線"><u>U</u></button>
      <label class="gs-rt-btn gs-rt-color" title="文字顏色"><span class="gs-rt-a">A</span><input type="color" data-rt-color value="#16202e" /></label>
      <label class="gs-rt-btn gs-rt-color" title="文字螢光底色"><span class="gs-rt-bg-a">A</span><input type="color" data-rt-hilite value="#fff3b0" /></label>
      <label class="gs-rt-btn gs-rt-color" title="文字框背景色"><span class="gs-rt-box-bg"></span><input type="color" data-rt-secbg value="#f1f3f6" /></label>
      <button type="button" class="gs-rt-btn" data-rt-act="link" title="插入連結">🔗</button>
      <span class="gs-rt-sep"></span>
      <button type="button" class="gs-rt-btn" data-rt-align="left" title="靠左">⫠</button>
      <button type="button" class="gs-rt-btn" data-rt-align="center" title="置中">≡</button>
      <button type="button" class="gs-rt-btn" data-rt-align="right" title="靠右">⫟</button>
      <span class="gs-rt-sep"></span>
      <button type="button" class="gs-rt-btn" data-rt-cmd="insertOrderedList" title="編號清單">1.</button>
      <button type="button" class="gs-rt-btn" data-rt-cmd="insertUnorderedList" title="項目清單">•</button>
      <button type="button" class="gs-rt-btn" data-rt-cmd="removeFormat" title="清除格式">⌫</button>
      <span class="gs-rt-sep"></span>
      <button type="button" class="gs-rt-btn" data-rt-act="dup" title="複製區塊">⧉</button>
      <button type="button" class="gs-rt-btn is-danger" data-rt-act="del" title="刪除區塊">🗑</button>
    `;

    tb.addEventListener("mousedown", (e) => {
      if (e.target.closest("select, input")) return;
      e.preventDefault();
    });

    tb.querySelectorAll("[data-rt-cmd]").forEach((btn) => {
      btn.onclick = () => {
        if (!activeEl) return;
        snap();
        activeEl.focus();
        document.execCommand(btn.dataset.rtCmd, false, null);
        schedule();
      };
    });

    tb.querySelector("[data-rt-style]").onchange = (e) => {
      if (!activeEl) return;
      snap(); activeEl.focus();
      document.execCommand("formatBlock", false, `<${e.target.value}>`);
      schedule();
    };
    tb.querySelector("[data-rt-font]").onchange = (e) => {
      if (!activeEl || !e.target.value) return;
      snap(); activeEl.focus();
      document.execCommand("fontName", false, e.target.value);
      e.target.value = "";
      schedule();
    };
    tb.querySelector("[data-rt-size]").onchange = (e) => {
      if (!activeEl || !e.target.value) return;
      snap(); activeEl.focus();
      const sel = window.getSelection();
      if (sel && sel.rangeCount && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const span = document.createElement("span");
        span.style.fontSize = e.target.value;
        try { range.surroundContents(span); } catch { span.appendChild(range.extractContents()); range.insertNode(span); }
      }
      e.target.value = "";
      schedule();
    };
    tb.querySelector("[data-rt-color]").oninput = (e) => {
      if (!activeEl) return;
      snap(); activeEl.focus();
      document.execCommand("foreColor", false, e.target.value);
      tb.querySelector(".gs-rt-a").style.borderBottomColor = e.target.value;
      schedule();
    };
    tb.querySelector("[data-rt-hilite]").oninput = (e) => {
      if (!activeEl) return;
      snap(); activeEl.focus();
      if (!document.execCommand("hiliteColor", false, e.target.value)) document.execCommand("backColor", false, e.target.value);
      tb.querySelector(".gs-rt-bg-a").style.background = e.target.value;
      schedule();
    };
    tb.querySelector("[data-rt-secbg]").oninput = (e) => {
      if (!activeWrap || !activeSec) return;
      snap();
      const hex = e.target.value;
      activeSec.bg = hex;
      const secEl = activeWrap.querySelector(".ent-sec");
      if (secEl) {
        secEl.classList.remove("bg-white", "bg-soft", "bg-warm", "bg-accent", "is-dark-bg");
        secEl.style.background = hex;
        const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        const dark = (0.299 * r + 0.587 * g + 0.114 * b) < 140;
        secEl.classList.toggle("is-dark-bg", dark);
        secEl.style.color = dark ? "#fff" : "var(--ink)";
      }
      tb.querySelector(".gs-rt-box-bg").style.background = hex;
      schedule();
    };
    tb.querySelectorAll("[data-rt-align]").forEach((btn) => {
      btn.onclick = () => {
        if (!activeEl || !activeSec) return;
        snap();
        const a = btn.dataset.rtAlign;
        activeSec.align = a;
        activeEl.classList.remove("align-left", "align-center", "align-right");
        activeEl.classList.add(`align-${a}`);
        activeEl.focus();
        document.execCommand(a === "center" ? "justifyCenter" : a === "right" ? "justifyRight" : "justifyLeft", false, null);
        schedule();
      };
    });
    tb.querySelector('[data-rt-act="link"]').onclick = () => {
      if (!activeEl) return;
      const sel = window.getSelection();
      const saved = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      const url = window.prompt("輸入連結網址（https:// 或 #page:services，留空移除）：", "https://");
      if (url === null) return;
      snap(); activeEl.focus();
      if (saved && sel) { sel.removeAllRanges(); sel.addRange(saved); }
      if (!url.trim()) document.execCommand("unlink", false, null);
      else document.execCommand("createLink", false, url.trim());
      schedule();
    };
    tb.querySelector('[data-rt-act="dup"]').onclick = () => {
      if (!activeSec) return;
      const id = activeSec.id; flush(); deactivate(); onAction("dup", id);
    };
    tb.querySelector('[data-rt-act="del"]').onclick = () => {
      if (!activeSec) return;
      const id = activeSec.id; deactivate(); onAction("del", id);
    };

    document.body.appendChild(tb);
    toolbarEl = tb;
    return tb;
  }

  function snap() { if (!snapshotted) { snapshotted = true; onHistory(); } }
  function flush() {
    clearTimeout(saveTimer);
    if (!activeEl || !activeSec) return;
    activeSec.richHtml = window.ENT_RENDERER.sanitizeRichHtml(activeEl.innerHTML);
    onMutate();
  }
  function schedule() { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 200); }

  function position() {
    if (!toolbarEl || !activeWrap || toolbarEl.classList.contains("hidden")) return;
    const rect = activeWrap.getBoundingClientRect();
    const tr = toolbarEl.getBoundingClientRect();
    let top = rect.top - tr.height - 10;
    if (top < 64) top = Math.min(window.innerHeight - tr.height - 8, rect.bottom + 10);
    let left = Math.max(8, Math.min(rect.left, window.innerWidth - tr.width - 8));
    toolbarEl.style.top = `${Math.round(top)}px`;
    toolbarEl.style.left = `${Math.round(left)}px`;
  }

  function onInput() { snap(); schedule(); position(); }
  function onPaste(e) {
    e.preventDefault();
    snap();
    document.execCommand("insertText", false, e.clipboardData?.getData("text/plain") || "");
    schedule();
  }

  function activate(el, sec, wrap) {
    if (activeEl === el) return position();
    deactivate();
    ensureToolbar();
    activeEl = el; activeSec = sec; activeWrap = wrap; snapshotted = false;
    el.setAttribute("contenteditable", "true");
    wrap.classList.add("is-rt-editing");
    const bgMap = { white: "#ffffff", soft: "#f1f3f6", warm: "#faf7f2", accent: "#1f4f8c" };
    const cur = bgMap[sec.bg] || (/^#[0-9a-fA-F]{6}$/.test(sec.bg || "") ? sec.bg : "#ffffff");
    toolbarEl.querySelector(".gs-rt-box-bg").style.background = cur;
    toolbarEl.querySelector("[data-rt-secbg]").value = cur;
    toolbarEl.classList.remove("hidden");
    el.addEventListener("input", onInput);
    el.addEventListener("paste", onPaste);
    requestAnimationFrame(position);
  }

  function deactivate() {
    if (!activeEl) return;
    flush();
    activeEl.removeEventListener("input", onInput);
    activeEl.removeEventListener("paste", onPaste);
    activeEl.removeAttribute("contenteditable");
    if (activeWrap) activeWrap.classList.remove("is-rt-editing");
    if (toolbarEl) toolbarEl.classList.add("hidden");
    activeEl = null; activeSec = null; activeWrap = null; snapshotted = false;
  }

  function bind(root, page, opts) {
    onMutate = opts.onMutate || (() => {});
    onHistory = opts.onHistory || (() => {});
    onAction = opts.onAction || (() => {});
    root.querySelectorAll("[data-rich-editable='1']").forEach((el) => {
      const wrap = el.closest(".cms-sec-wrap");
      const sec = (page.sections || []).find((s) => s.id === el.dataset.secId);
      if (!wrap || !sec) return;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        document.querySelectorAll(".cms-sec-wrap.selected").forEach((w) => w.classList.remove("selected"));
        wrap.classList.add("selected");
        activate(el, sec, wrap);
        el.focus();
      });
    });
    if (activeEl && !document.body.contains(activeEl)) deactivate();
  }

  document.addEventListener("mousedown", (e) => {
    if (!activeEl) return;
    if (activeWrap?.contains(e.target) || toolbarEl?.contains(e.target)) return;
    deactivate();
  });
  window.addEventListener("scroll", position, true);
  window.addEventListener("resize", position);

  window.ENT_RICH = { bind, deactivate };
})();
