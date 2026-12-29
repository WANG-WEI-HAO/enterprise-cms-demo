// Enterprise Frontend Demo Controller
(function () {
  const R = window.ENT_RENDERER;
  const T = window.ENT_THEME;

  function loadSite() {
    try {
      const raw = localStorage.getItem(window.ENT_STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(window.ENT_DEFAULT_SITE));
      const parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.pages) && parsed.pages.length
        ? parsed
        : JSON.parse(JSON.stringify(window.ENT_DEFAULT_SITE));
    } catch {
      return JSON.parse(JSON.stringify(window.ENT_DEFAULT_SITE));
    }
  }

  let site = loadSite();

  function saveSite() {
    try { localStorage.setItem(window.ENT_STORAGE_KEY, JSON.stringify(site)); } catch {}
  }

  function getActivePage() {
    const hash = window.location.hash || "#page:home";
    const slug = hash.startsWith("#page:") ? hash.slice(6) : "home";
    return site.pages.find((p) => p.slug === slug || p.id === slug) || site.pages[0];
  }

  function render() {
    T.applyTheme(site.theme);
    const page = getActivePage();
    document.title = `${page.title}｜${site.siteName}`;

    // Notice
    const notice = document.getElementById("ent-notice");
    const noticeText = document.getElementById("ent-notice-text");
    notice.classList.toggle("hidden", !site.notice?.enabled || !site.notice?.text);
    noticeText.textContent = site.notice?.text || "";

    // Brand
    document.getElementById("ent-brand-name").textContent = site.siteName;
    document.getElementById("ent-brand-tag").textContent = site.brandTag || "ENTERPRISE";
    document.getElementById("ent-brand-mark").textContent = (site.siteName || "L").slice(0, 1);

    // Nav
    const navPages = site.pages.filter((p) => p.showInNav !== false);
    const navHtml = navPages
      .map((p) => `<a href="#page:${R.esc(p.slug)}" class="ent-nav-link${p.id === page.id ? " active" : ""}">${R.esc(p.title)}</a>`)
      .join("");
    document.getElementById("ent-nav").innerHTML = navHtml;
    document.getElementById("ent-drawer-nav").innerHTML = navHtml;
    document.querySelectorAll("#ent-drawer-nav a").forEach((a) => {
      a.onclick = () => closeDrawer();
    });

    // Main Sections
    const root = document.getElementById("ent-main");
    root.innerHTML = (page.sections || [])
      .filter((s) => !s.hidden)
      .map((s) => R.renderSectionHtml(s, false))
      .join("");
    R.bindInteractive(root);
    if (R.initScrollAnimations) R.initScrollAnimations(root);

    // Scroll Progress Bar visibility
    const scrollBar = document.getElementById("ent-scroll-bar");
    if (scrollBar) scrollBar.classList.toggle("hidden", site.theme?.scrollProgress === false);

    // Footer
    document.getElementById("ft-name").textContent = site.siteName;
    document.getElementById("ft-tagline").textContent = site.footer?.tagline || "";
    document.getElementById("ft-address").textContent = site.footer?.address ? `地址：${site.footer.address}` : "";
    document.getElementById("ft-phone").textContent = site.footer?.phone ? `電話：${site.footer.phone}` : "";
    document.getElementById("ft-email").textContent = site.footer?.email ? `信箱：${site.footer.email}` : "";
    document.getElementById("ft-copy").textContent = site.footer?.copyright || "";
    document.getElementById("ft-links").innerHTML = navPages
      .map((p) => `<li><a href="#page:${R.esc(p.slug)}">${R.esc(p.title)}</a></li>`)
      .join("");

    renderThemePop();
  }

  // Drawer
  const drawer = document.getElementById("ent-drawer");
  const backdrop = document.getElementById("ent-drawer-backdrop");
  function openDrawer() { drawer.classList.remove("hidden"); backdrop.classList.remove("hidden"); }
  function closeDrawer() { drawer.classList.add("hidden"); backdrop.classList.add("hidden"); }
  document.getElementById("ent-menu-btn").onclick = openDrawer;
  document.getElementById("ent-drawer-close").onclick = closeDrawer;
  backdrop.onclick = closeDrawer;

  // Floating Live Theme Customizer Pill
  const fab = document.getElementById("demo-theme-fab");
  const pop = document.getElementById("demo-theme-pop");

  function renderThemePop() {
    const swatches = document.getElementById("demo-swatches");
    const curId = site.theme?.id || "indigo";
    swatches.innerHTML = Object.entries(T.PRESETS)
      .map(
        ([id, p]) => `
        <button type="button" class="demo-swatch${curId === id ? " active" : ""}" data-tid="${id}">
          <i style="background:${p.accent}"></i>
          <span>${p.name}</span>
        </button>`
      )
      .join("");
    swatches.querySelectorAll("[data-tid]").forEach((btn) => {
      btn.onclick = () => {
        site.theme = { ...(site.theme || {}), id: btn.dataset.tid };
        saveSite();
        T.applyTheme(site.theme);
        renderThemePop();
      };
    });
    const resolved = T.resolveTheme(site.theme);
    const picker = document.getElementById("demo-custom-color");
    if (picker) picker.value = resolved.accent;
  }

  fab.onclick = () => pop.classList.toggle("hidden");
  document.getElementById("demo-custom-color").oninput = (e) => {
    site.theme = { ...(site.theme || {}), id: `custom:${e.target.value}:analogous` };
    saveSite();
    T.applyTheme(site.theme);
    renderThemePop();
  };
  document.getElementById("demo-font-sel").onchange = (e) => {
    site.theme = { ...(site.theme || {}), font: e.target.value };
    saveSite();
    T.applyTheme(site.theme);
  };
  document.getElementById("demo-font-sel").value = site.theme?.font || "sans";

  const motionSel = document.getElementById("demo-motion-sel");
  const speedSel = document.getElementById("demo-speed-sel");
  const replayBtn = document.getElementById("demo-replay-motion");
  if (motionSel) {
    motionSel.value = site.theme?.motion || "rise";
    motionSel.onchange = (e) => {
      site.theme = { ...(site.theme || {}), motion: e.target.value };
      saveSite();
      T.applyTheme(site.theme);
      R.replayScrollAnimations?.(document.getElementById("ent-main"));
    };
  }
  if (speedSel) {
    speedSel.value = site.theme?.motionSpeed || "normal";
    speedSel.onchange = (e) => {
      site.theme = { ...(site.theme || {}), motionSpeed: e.target.value };
      saveSite();
      T.applyTheme(site.theme);
      R.replayScrollAnimations?.(document.getElementById("ent-main"));
    };
  }
  if (replayBtn) {
    replayBtn.onclick = () => {
      R.replayScrollAnimations?.(document.getElementById("ent-main"));
    };
  }

  function updateScrollBar() {
    const bar = document.getElementById("ent-scroll-bar");
    if (!bar || bar.classList.contains("hidden")) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    bar.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  window.addEventListener("resize", updateScrollBar);
  updateScrollBar();

  document.addEventListener("click", (e) => {
    if (!pop.classList.contains("hidden") && !pop.contains(e.target) && !fab.contains(e.target)) {
      pop.classList.add("hidden");
    }
  });

  // Listen to live edits made from another tab running cms.html
  window.addEventListener("storage", (e) => {
    if (e.key === window.ENT_STORAGE_KEY) {
      site = loadSite();
      render();
    }
  });

  // Analytics tracking
  function trackCurrent() {
    const p = getActivePage();
    if (window.ENT_ANALYTICS) window.ENT_ANALYTICS.track(p?.slug || "home");
  }

  window.addEventListener("hashchange", () => {
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    trackCurrent();
  });

  render();
  trackCurrent();
  setInterval(() => {
    if (!document.hidden && window.ENT_ANALYTICS) {
      window.ENT_ANALYTICS.heartbeat(getActivePage()?.slug || "home", true);
    }
  }, 45000);
})();
