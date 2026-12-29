// Shared Enterprise Block Renderer (Frontend Demo & Visual CMS Canvas)
(function () {
  function esc(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function sanitizeUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "#";
    if (raw.startsWith("#") || raw.startsWith("/") || raw.endsWith(".html") || raw.startsWith("assets/")) return raw;
    if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;
    return "#";
  }

  function linkAttrs(url, newTab, isEditor) {
    if (isEditor) return `href="javascript:void(0)"`;
    const clean = sanitizeUrl(url);
    const isExternal = /^https?:/i.test(clean);
    if (isExternal && newTab !== false) {
      return `href="${esc(clean)}" target="_blank" rel="noopener noreferrer"`;
    }
    return `href="${esc(clean)}"`;
  }

  function iconSvg(name) {
    const p = 'width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    const map = {
      layers: `<svg ${p}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      palette: `<svg ${p}><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
      chart: `<svg ${p}><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
      globe: `<svg ${p}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
      bolt: `<svg ${p}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
      mail: `<svg ${p}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
      phone: `<svg ${p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
      map: `<svg ${p}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
    };
    return map[name] || map.layers;
  }

  function sanitizeRichHtml(html) {
    const raw = String(html || "");
    if (!raw.trim()) return "";
    if (typeof document === "undefined") {
      return raw.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son\w+\s*=/gi, " data-x=");
    }
    const ALLOWED_TAGS = new Set([
      "P", "DIV", "BR", "B", "STRONG", "I", "EM", "U", "S", "SPAN", "FONT",
      "H1", "H2", "H3", "H4", "UL", "OL", "LI", "A", "BLOCKQUOTE"
    ]);
    const ALLOWED_STYLES = new Set([
      "color", "background-color", "font-size", "font-family",
      "text-align", "font-weight", "font-style", "text-decoration", "line-height"
    ]);
    const tpl = document.createElement("template");
    tpl.innerHTML = raw;
    function clean(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 8) return child.remove();
        if (child.nodeType !== 1) return;
        if (!ALLOWED_TAGS.has(child.tagName)) {
          const frag = document.createDocumentFragment();
          while (child.firstChild) frag.appendChild(child.firstChild);
          clean(frag);
          child.replaceWith(frag);
          return;
        }
        Array.from(child.attributes).forEach((attr) => {
          const name = attr.name.toLowerCase();
          if (child.tagName === "A" && (name === "href" || name === "target" || name === "rel")) {
            if (name === "href") child.setAttribute("href", sanitizeUrl(attr.value));
            if (name === "target" && attr.value === "_blank") child.setAttribute("rel", "noopener noreferrer");
            return;
          }
          if (child.tagName === "FONT" && (name === "color" || name === "size" || name === "face")) return;
          if (name === "style") {
            const kept = [];
            attr.value.split(";").forEach((decl) => {
              const idx = decl.indexOf(":");
              if (idx < 0) return;
              const prop = decl.slice(0, idx).trim().toLowerCase();
              const val = decl.slice(idx + 1).trim();
              if (ALLOWED_STYLES.has(prop) && val && !/expression|url\s*\(|javascript:/i.test(val)) {
                kept.push(`${prop}:${val}`);
              }
            });
            if (kept.length) child.setAttribute("style", kept.join(";"));
            else child.removeAttribute("style");
            return;
          }
          child.removeAttribute(attr.name);
        });
        clean(child);
      });
    }
    clean(tpl.content);
    return tpl.innerHTML;
  }

  function sectionHeader(sec, align = "center") {
    if (!sec.eyebrow && !sec.heading && !sec.subtitle) return "";
    return `
      <div class="ent-sec-head align-${esc(align)}">
        ${sec.eyebrow ? `<span class="ent-eyebrow">${esc(sec.eyebrow)}</span>` : ""}
        ${sec.heading ? `<h2 class="ent-sec-title">${esc(sec.heading)}</h2>` : ""}
        ${sec.subtitle ? `<p class="ent-sec-sub">${esc(sec.subtitle)}</p>` : ""}
      </div>
    `;
  }

  function renderVisualArt(tone = "accent", variant = "mesh") {
    return `
      <div class="ent-art tone-${esc(tone)} var-${esc(variant)}" aria-hidden="true">
        <div class="ent-art-grid"></div>
        <div class="ent-art-orb orb-1"></div>
        <div class="ent-art-orb orb-2"></div>
      </div>
    `;
  }

  function isDarkHex(hex) {
    const clean = String(hex || "").replace("#", "").trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
  }

  function renderSectionBody(sec, isEditor) {
    switch (sec.type) {
      case "hero": {
        const pills = Array.isArray(sec.pills) ? sec.pills : [];
        return `
          <div class="ent-hero">
            <div class="ent-hero-content">
              ${sec.eyebrow ? `<span class="ent-hero-eyebrow">${esc(sec.eyebrow)}</span>` : ""}
              <h1 class="ent-hero-title">${esc(sec.title || "企業網站主標題")}</h1>
              ${sec.subtitle ? `<p class="ent-hero-sub">${esc(sec.subtitle)}</p>` : ""}
              <div class="ent-hero-actions">
                ${sec.primaryLabel ? `<a class="ent-btn ent-btn-primary" ${linkAttrs(sec.primaryUrl, false, isEditor)}>${esc(sec.primaryLabel)}</a>` : ""}
                ${sec.secondaryLabel ? `<a class="ent-btn ent-btn-outline" ${linkAttrs(sec.secondaryUrl, false, isEditor)}>${esc(sec.secondaryLabel)}</a>` : ""}
              </div>
              ${pills.length ? `<div class="ent-hero-pills">${pills.map((p) => `<span class="ent-pill">${esc(p)}</span>`).join("")}</div>` : ""}
            </div>
            <div class="ent-hero-visual">
              <div class="ent-mock-window">
                <div class="ent-mock-bar"><i></i><i></i><i></i><span>Enterprise CMS · Live Preview</span></div>
                <div class="ent-mock-body">
                  <div class="ent-mock-kpis">
                    <div><span>在線裝置</span><strong>24</strong></div>
                    <div><span>今日不重複</span><strong>186</strong></div>
                    <div><span>累計人次</span><strong>4.2k</strong></div>
                  </div>
                  <div class="ent-mock-bars">
                    <span style="height:42%"></span>
                    <span style="height:64%"></span>
                    <span style="height:54%"></span>
                    <span style="height:78%"></span>
                    <span style="height:68%"></span>
                    <span style="height:92%" class="is-hi"></span>
                    <span style="height:84%" class="is-hi"></span>
                  </div>
                  <div class="ent-mock-lines"><i></i><i class="w-80"></i><i class="w-60"></i></div>
                </div>
              </div>
            </div>
          </div>
        `;
      }

      case "bannerSlider": {
        const items = Array.isArray(sec.items) && sec.items.length ? sec.items : [{ title: "橫幅標題", tone: "accent" }];
        const mode = sec.mode === "marquee" ? "marquee" : sec.mode === "fade" ? "fade" : "slide";
        const height = Math.min(Math.max(Number(sec.height) || 360, 180), 680);
        const interval = Math.min(Math.max(Number(sec.interval) || 4.5, 2), 15);
        const trans = Math.min(Math.max(Number(sec.transition) || 0.6, 0.2), 3);
        const speed = Math.min(Math.max(Number(sec.speed) || 26, 8), 80);
        const autoplay = sec.autoplay !== false;
        const pauseHover = sec.pauseOnHover !== false;
        const showArrows = sec.showArrows !== false && items.length > 1;
        const showDots = sec.showDots !== false && items.length > 1;

        if (mode === "marquee") {
          const cardHtml = (it) => `
            <div class="ent-bs-mcard">
              ${it.image ? `<img src="${esc(it.image)}" alt="${esc(it.title || "")}" />` : renderVisualArt(it.tone || "accent", "mesh")}
              <div class="ent-bs-mcap">
                ${it.eyebrow ? `<span>${esc(it.eyebrow)}</span>` : ""}
                <strong>${esc(it.title || "")}</strong>
              </div>
            </div>`;
          const grp = items.map(cardHtml).join("");
          return `
            ${sectionHeader(sec, "center")}
            <div class="ent-bs-marquee${pauseHover ? " is-pause-hover" : ""}" style="--ent-bs-h:${height}px;--ent-bs-speed:${speed}s">
              <div class="ent-bs-mtrack">
                <div class="ent-bs-mgroup">${grp}</div>
                <div class="ent-bs-mgroup" aria-hidden="true">${grp}</div>
              </div>
            </div>
          `;
        }

        const slidesHtml = items
          .map((it, idx) => `
            <div class="ent-bs-slide${idx === 0 ? " is-active" : ""}">
              ${it.image ? `<img class="ent-bs-img" src="${esc(it.image)}" alt="${esc(it.title || "")}" />` : renderVisualArt(it.tone || "accent", "banner")}
              <div class="ent-bs-scrim"></div>
              <div class="ent-bs-inner">
                ${it.eyebrow ? `<span class="ent-bs-eyebrow">${esc(it.eyebrow)}</span>` : ""}
                ${it.title ? `<h3>${esc(it.title)}</h3>` : ""}
                ${it.subtitle ? `<p>${esc(it.subtitle)}</p>` : ""}
                ${it.buttonLabel ? `<a class="ent-btn ent-btn-light" ${linkAttrs(it.url, false, isEditor)}>${esc(it.buttonLabel)} →</a>` : ""}
              </div>
            </div>`)
          .join("");

        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-bs-slider${sec.fullBleed !== false ? " is-full-bleed" : ""}${mode === "fade" ? " is-fade" : ""}"
               data-ent-slider="1" data-mode="${mode}" data-autoplay="${autoplay ? "1" : "0"}" data-interval="${interval}" data-pause-hover="${pauseHover ? "1" : "0"}"
               style="--ent-bs-h:${height}px;--ent-bs-trans:${trans}s">
            <div class="ent-bs-viewport">
              <div class="ent-bs-track">${slidesHtml}</div>
            </div>
            ${showArrows ? `<button type="button" class="ent-bs-ctrl ent-bs-prev" data-dir="-1" aria-label="上一張">‹</button><button type="button" class="ent-bs-ctrl ent-bs-next" data-dir="1" aria-label="下一張">›</button>` : ""}
            ${showDots ? `<div class="ent-bs-dots">${items.map((_, i) => `<button type="button" class="ent-bs-ctrl ent-bs-dot${i === 0 ? " active" : ""}" data-goto="${i}" aria-label="第 ${i + 1} 張"></button>`).join("")}</div>` : ""}
          </div>
        `;
      }

      case "stats": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-stats-grid" style="grid-template-columns: repeat(${Math.min(Math.max(items.length, 1), 4)}, 1fr)">
            ${items
              .map(
                (it) => `
              <div class="ent-stat-card">
                <strong class="ent-stat-val">${esc(it.value || "0")}</strong>
                <span class="ent-stat-label">${esc(it.label || "")}</span>
                ${it.desc ? `<small class="ent-stat-desc">${esc(it.desc)}</small>` : ""}
              </div>`
              )
              .join("")}
          </div>
        `;
      }

      case "cards": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        const cols = Math.min(Math.max(Number(sec.columns) || 3, 1), 4);
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-cards-grid" style="grid-template-columns: repeat(${cols}, 1fr)">
            ${items
              .map(
                (c) => `
              <article class="ent-card">
                <div class="ent-card-top">
                  <span class="ent-card-icon">${iconSvg(c.icon || "layers")}</span>
                  ${c.badge ? `<span class="ent-card-badge">${esc(c.badge)}</span>` : ""}
                </div>
                <h3>${esc(c.title || "卡片標題")}</h3>
                <p>${esc(c.body || "")}</p>
                ${c.url ? `<a class="ent-card-link" ${linkAttrs(c.url, false, isEditor)}>${esc(c.linkText || "了解詳情")} →</a>` : ""}
              </article>`
              )
              .join("")}
          </div>
        `;
      }

      case "mediaText": {
        const layout = sec.layout === "image-left" ? "image-left" : "image-right";
        return `
          <div class="ent-media-text layout-${layout}">
            <div class="ent-mt-text">
              ${sec.eyebrow ? `<span class="ent-eyebrow">${esc(sec.eyebrow)}</span>` : ""}
              ${sec.heading ? `<h2 class="ent-sec-title">${esc(sec.heading)}</h2>` : ""}
              ${sec.body ? `<p class="ent-mt-body">${esc(sec.body)}</p>` : ""}
              ${sec.buttonLabel ? `<div style="margin-top:22px"><a class="ent-btn ent-btn-primary" ${linkAttrs(sec.buttonUrl, false, isEditor)}>${esc(sec.buttonLabel)} →</a></div>` : ""}
            </div>
            <div class="ent-mt-media">
              ${sec.image ? `<img src="${esc(sec.image)}" alt="${esc(sec.heading || "")}" />` : renderVisualArt(sec.tone || "accent", "card")}
            </div>
          </div>
        `;
      }

      case "steps": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-steps-grid" style="grid-template-columns: repeat(${Math.min(Math.max(items.length, 1), 4)}, 1fr)">
            ${items
              .map(
                (it, i) => `
              <div class="ent-step-card">
                <span class="ent-step-num">${esc(it.num || String(i + 1).padStart(2, "0"))}</span>
                <h3>${esc(it.title || "")}</h3>
                <p>${esc(it.desc || "")}</p>
              </div>`
              )
              .join("")}
          </div>
        `;
      }

      case "testimonials": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-testi-grid">
            ${items
              .map(
                (it) => `
              <blockquote class="ent-testi-card">
                <p class="ent-testi-quote">「${esc(it.quote || "")}」</p>
                <footer class="ent-testi-foot">
                  <strong>${esc(it.author || "")}</strong>
                  <span>${esc(it.role || "")}</span>
                </footer>
              </blockquote>`
              )
              .join("")}
          </div>
        `;
      }

      case "faq": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-faq-list">
            ${items
              .map(
                (it, i) => `
              <details class="ent-faq-item"${i === 0 && !isEditor ? " open" : ""}>
                <summary>${esc(it.q || "問題")}</summary>
                <div class="ent-faq-ans">${esc(it.a || "")}</div>
              </details>`
              )
              .join("")}
          </div>
        `;
      }

      case "cta":
        return `
          <div class="ent-cta-band">
            ${sec.eyebrow ? `<span class="ent-cta-eyebrow">${esc(sec.eyebrow)}</span>` : ""}
            <h2>${esc(sec.title || "立即開始")}</h2>
            ${sec.subtitle ? `<p>${esc(sec.subtitle)}</p>` : ""}
            <div class="ent-cta-actions">
              ${sec.primaryLabel ? `<a class="ent-btn ent-btn-light" ${linkAttrs(sec.primaryUrl, false, isEditor)}>${esc(sec.primaryLabel)}</a>` : ""}
              ${sec.secondaryLabel ? `<a class="ent-btn ent-btn-ghost-light" ${linkAttrs(sec.secondaryUrl, false, isEditor)}>${esc(sec.secondaryLabel)}</a>` : ""}
            </div>
          </div>
        `;

      case "text": {
        const alignCls = `align-${esc(sec.align || "left")}`;
        if (sec.richHtml) {
          return `<div class="ent-rich-text ${alignCls}"${isEditor ? ` data-rich-editable="1" data-sec-id="${esc(sec.id)}"` : ""}>${sanitizeRichHtml(sec.richHtml)}</div>`;
        }
        return `
          <div class="ent-rich-text ${alignCls}"${isEditor ? ` data-rich-editable="1" data-sec-id="${esc(sec.id)}"` : ""}>
            ${sec.eyebrow ? `<p class="ent-eyebrow" style="margin-bottom:8px">${esc(sec.eyebrow)}</p>` : ""}
            ${sec.heading ? `<h2 class="ent-sec-title">${esc(sec.heading)}</h2>` : ""}
            ${sec.body ? `<p class="ent-sec-body">${esc(sec.body)}</p>` : ""}
          </div>
        `;
      }

      case "buttons": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        return `
          <div class="ent-btn-row align-${esc(sec.align || "center")}">
            ${items
              .map((b) => `<a class="ent-btn ${b.style === "outline" ? "ent-btn-outline" : "ent-btn-primary"}" ${linkAttrs(b.url, b.newTab, isEditor)}>${esc(b.label || "按鈕")}</a>`)
              .join("")}
          </div>
        `;
      }

      case "quickNav": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        const cols = Math.min(Math.max(Number(sec.columns) || 4, 2), 6);
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-qnav-grid" style="grid-template-columns:repeat(${cols}, 1fr)">
            ${items.map((it) => `
              <a class="ent-qnav-tile" ${linkAttrs(it.url, it.newTab, isEditor)}>
                <strong>${esc(it.label || "連結")}</strong>
                ${it.sub ? `<small>${esc(it.sub)}</small>` : ""}
              </a>`).join("")}
          </div>
        `;
      }

      case "image":
        return `
          ${sectionHeader(sec, "center")}
          <figure class="ent-img-fig">
            ${sec.image ? `<img src="${esc(sec.image)}" alt="${esc(sec.alt || sec.caption || "")}" loading="lazy" />` : renderVisualArt("accent", "card")}
            ${sec.caption ? `<figcaption>${esc(sec.caption)}</figcaption>` : ""}
          </figure>
        `;

      case "gallery": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        const isCar = sec.display === "carousel";
        const cols = Math.min(Math.max(Number(sec.columns) || 3, 1), 4);
        return `
          ${sectionHeader(sec, "center")}
          <div class="${isCar ? "ent-gal-carousel" : "ent-gal-grid"}" ${isCar ? "" : `style="grid-template-columns:repeat(${cols}, 1fr)"`}>
            ${items.map((it) => `
              <figure class="ent-gal-item"${isEditor || !it.image ? "" : ` data-lightbox-src="${esc(it.image)}" data-lightbox-cap="${esc(it.caption || "")}"`}>
                ${it.image ? `<img src="${esc(it.image)}" alt="${esc(it.caption || "")}" loading="lazy" />` : renderVisualArt(it.tone || "accent", "mesh")}
                ${it.caption ? `<figcaption>${esc(it.caption)}</figcaption>` : ""}
              </figure>`).join("")}
          </div>
        `;
      }

      case "video": {
        const val = String(sec.youtubeUrl || "").trim();
        const m = val.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/) || (/^[a-zA-Z0-9_-]{11}$/.test(val) ? [val, val] : null);
        const ytId = m ? m[1] : "";
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-video-frame">
            ${ytId
              ? `<iframe src="https://www.youtube.com/embed/${esc(ytId)}?rel=0" title="${esc(sec.heading || "YouTube")}" allowfullscreen loading="lazy"></iframe>`
              : `<div class="ent-embed-empty">請在右側屬性面板貼上 YouTube 影片網址</div>`}
          </div>
        `;
      }

      case "calendar": {
        const url = String(sec.calendarUrl || "").trim();
        const h = Math.min(Math.max(Number(sec.height) || 480, 280), 900);
        return `
          ${sectionHeader(sec, "center")}
          ${/^https?:\/\//i.test(url)
            ? `<div class="ent-embed-wrap" style="height:${h}px"><iframe src="${esc(url)}" title="${esc(sec.heading || "行事曆")}" loading="lazy"></iframe></div>`
            : `<div class="ent-embed-empty">請在右側屬性填入 Google 行事曆內嵌網址（calendar.google.com/calendar/embed?...）</div>`}
        `;
      }

      case "gasEmbed": {
        const url = String(sec.gasUrl || "").trim();
        const h = Math.min(Math.max(Number(sec.height) || 480, 260), 1000);
        return `
          ${sectionHeader(sec, "center")}
          ${/^https?:\/\//i.test(url)
            ? `<div class="ent-embed-wrap" style="height:${h}px"><iframe src="${esc(url)}" title="${esc(sec.heading || "GAS 微服務")}" loading="lazy" sandbox="allow-scripts allow-forms allow-same-origin allow-popups"></iframe></div>`
            : `<div class="ent-embed-empty">請在右側屬性填入 Google Apps Script Web App 網址（.../exec）</div>`}
        `;
      }

      case "downloads": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-dl-list">
            ${items.map((it) => `
              <div class="ent-dl-row">
                <div class="ent-dl-info">
                  <span class="ent-dl-badge">${esc(it.badge || "PDF")}</span>
                  <div><strong>${esc(it.title || "檔案名稱")}</strong>${it.desc ? `<small>${esc(it.desc)}</small>` : ""}</div>
                </div>
                <a class="ent-btn ent-btn-outline ent-btn-sm" ${linkAttrs(it.url || "#", true, isEditor)}>下載 ↗</a>
              </div>`).join("")}
          </div>
        `;
      }

      case "timeline": {
        const items = Array.isArray(sec.items) ? sec.items : [];
        return `
          ${sectionHeader(sec, "center")}
          <div class="ent-tl-list">
            ${items.map((it) => `
              <div class="ent-tl-item">
                <span class="ent-tl-dot" aria-hidden="true"></span>
                <div class="ent-tl-card">
                  <div class="ent-tl-meta">
                    ${it.time ? `<span class="ent-tl-time">${esc(it.time)}</span>` : ""}
                    ${it.badge ? `<span class="ent-card-badge">${esc(it.badge)}</span>` : ""}
                  </div>
                  <h3>${esc(it.title || "行程項目")}</h3>
                  ${it.desc ? `<p>${esc(it.desc)}</p>` : ""}
                </div>
              </div>`).join("")}
          </div>
        `;
      }

      case "divider":
        return `<hr class="ent-divider" />`;

      default:
        return `<p class="ent-sec-body">未知元件：${esc(sec.type)}</p>`;
    }
  }

  function renderSectionHtml(sec, isEditor = false) {
    const rawBg = String(sec.bg || "white").trim();
    const isHex = /^#[0-9a-fA-F]{6}$/.test(rawBg);
    const darkCls = isHex && isDarkHex(rawBg) ? " is-dark-bg" : "";
    const bgCls = isHex ? "bg-custom" : `bg-${esc(rawBg)}`;
    const fullBleed = sec.type === "bannerSlider" && sec.fullBleed !== false && !sec.heading;
    const inlineStyle = isHex ? ` style="background:${esc(rawBg)};color:${isDarkHex(rawBg) ? "#ffffff" : "var(--ink)"}"` : "";
    return `
      <section class="ent-sec ${bgCls}${darkCls}${fullBleed ? " is-full-bleed" : ""}" data-section-id="${esc(sec.id)}"${inlineStyle}>
        <div class="ent-sec-inner${fullBleed ? " is-bleed" : ""}">
          ${renderSectionBody(sec, isEditor)}
        </div>
      </section>
    `;
  }

  function bindInteractive(root = document) {
    root.querySelectorAll("[data-lightbox-src]").forEach((fig) => {
      fig.onclick = () => {
        const old = document.getElementById("ent-lightbox");
        if (old) old.remove();
        const ov = document.createElement("div");
        ov.id = "ent-lightbox";
        ov.className = "ent-lightbox";
        const cap = fig.getAttribute("data-lightbox-cap") || "";
        ov.innerHTML = `<button type="button" class="ent-lightbox-close" aria-label="關閉">×</button><img src="${esc(fig.getAttribute("data-lightbox-src"))}" alt="${esc(cap)}" />${cap ? `<div class="ent-lightbox-cap">${esc(cap)}</div>` : ""}`;
        ov.onclick = (e) => { if (e.target === ov || e.target.classList.contains("ent-lightbox-close")) ov.remove(); };
        document.body.appendChild(ov);
      };
    });
    root.querySelectorAll("[data-ent-slider]").forEach((slider) => {
      if (slider.dataset.bound === "1") return;
      slider.dataset.bound = "1";
      const track = slider.querySelector(".ent-bs-track");
      const slides = Array.from(slider.querySelectorAll(".ent-bs-slide"));
      const dots = Array.from(slider.querySelectorAll(".ent-bs-dot"));
      const count = slides.length;
      if (!track || count <= 1) return;

      const isFade = slider.dataset.mode === "fade";
      const autoplay = slider.dataset.autoplay === "1";
      const intervalMs = Math.max(2000, Math.min(15000, (Number(slider.dataset.interval) || 4.5) * 1000));
      const pauseHover = slider.dataset.pauseHover === "1";
      let idx = 0;
      let timer = null;
      let paused = false;

      function goTo(next) {
        idx = ((next % count) + count) % count;
        if (isFade) slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
        else track.style.transform = `translateX(-${idx * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle("active", i === idx));
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      function start() {
        stop();
        if (!autoplay || paused) return;
        timer = setInterval(() => {
          if (!document.body.contains(slider)) return stop();
          goTo(idx + 1);
        }, intervalMs);
      }

      slider.querySelectorAll("[data-dir]").forEach((btn) => {
        btn.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          goTo(idx + Number(btn.dataset.dir || 1));
          start();
        };
      });
      dots.forEach((dot) => {
        dot.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          goTo(Number(dot.dataset.goto || 0));
          start();
        };
      });
      if (pauseHover) {
        slider.addEventListener("mouseenter", () => { paused = true; stop(); });
        slider.addEventListener("mouseleave", () => { paused = false; start(); });
      }
      let touchX = null;
      slider.addEventListener("touchstart", (e) => {
        touchX = e.touches?.[0]?.clientX ?? null;
      }, { passive: true });
      slider.addEventListener("touchend", (e) => {
        if (touchX === null) return;
        const dx = (e.changedTouches?.[0]?.clientX ?? touchX) - touchX;
        touchX = null;
        if (Math.abs(dx) > 40) {
          goTo(idx + (dx < 0 ? 1 : -1));
          start();
        }
      }, { passive: true });
      start();
    });
  }

  let revealObserver = null;

  function tagRevealTargets(root) {
    const sections = Array.from(root.querySelectorAll(".ent-sec"));
    sections.forEach((sec, sIdx) => {
      if (sec.classList.contains("is-full-bleed")) return;
      const cards = sec.querySelectorAll(".ent-stat-card, .ent-card, .ent-step-card, .ent-testi-card, .ent-faq-item");
      const head = sec.querySelector(".ent-sec-head");
      const heroContent = sec.querySelector(".ent-hero-content");
      const heroVisual = sec.querySelector(".ent-hero-visual");
      const mtText = sec.querySelector(".ent-mt-text");
      const mtMedia = sec.querySelector(".ent-mt-media");
      const cta = sec.querySelector(".ent-cta-band");

      if (heroContent) {
        heroContent.setAttribute("data-reveal", "left");
        heroContent.style.setProperty("--reveal-delay", "0ms");
      }
      if (heroVisual) {
        heroVisual.setAttribute("data-reveal", "right");
        heroVisual.style.setProperty("--reveal-delay", "140ms");
      }
      if (mtText) {
        mtText.setAttribute("data-reveal", "left");
        mtText.style.setProperty("--reveal-delay", "0ms");
      }
      if (mtMedia) {
        mtMedia.setAttribute("data-reveal", "right");
        mtMedia.style.setProperty("--reveal-delay", "120ms");
      }
      if (head) {
        head.setAttribute("data-reveal", sIdx % 2 === 0 ? "left" : "right");
        head.style.setProperty("--reveal-delay", "0ms");
      }
      if (cta) {
        cta.setAttribute("data-reveal", "left");
        cta.style.setProperty("--reveal-delay", "0ms");
      }
      if (cards.length) {
        cards.forEach((card, i) => {
          card.setAttribute("data-reveal", i % 2 === 0 ? "left" : "right");
          card.style.setProperty("--reveal-delay", `${Math.min(i * 90, 450)}ms`);
        });
      } else if (!heroContent && !mtText && !cta) {
        const inner = sec.querySelector(".ent-sec-inner");
        if (inner) {
          inner.setAttribute("data-reveal", sIdx % 2 === 0 ? "left" : "right");
          inner.style.setProperty("--reveal-delay", "0ms");
        }
      }
    });
  }

  function initScrollAnimations(root = document) {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    tagRevealTargets(root);
    const targets = Array.from(root.querySelectorAll("[data-reveal]"));
    if (!targets.length) return;
    if (document.documentElement.dataset.motion === "none" || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revealObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    targets.forEach((el) => {
      el.classList.remove("is-revealed");
      revealObserver.observe(el);
    });
  }

  function replayScrollAnimations(root = document) {
    const targets = Array.from(root.querySelectorAll("[data-reveal]"));
    targets.forEach((el) => el.classList.remove("is-revealed"));
    // Force reflow so CSS transition restarts cleanly
    void document.body.offsetHeight;
    initScrollAnimations(root);
  }

  window.ENT_RENDERER = {
    esc,
    sanitizeUrl,
    sanitizeRichHtml,
    renderSectionHtml,
    renderSectionBody,
    bindInteractive,
    initScrollAnimations,
    replayScrollAnimations
  };
})();
