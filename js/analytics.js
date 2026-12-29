// Privacy-Friendly Analytics Sandbox (Separates Unique Devices vs Page Views in localStorage)
(function () {
  const KEY = "ent_cms_demo_analytics_v1";
  const DID_KEY = "ent_cms_demo_did";
  const SID_KEY = "ent_cms_demo_sid";

  function todayKey() {
    return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  }

  function dateKeys(count = 7) {
    const out = [];
    const now = Date.now() + 8 * 3600 * 1000;
    for (let i = count - 1; i >= 0; i--) {
      out.push(new Date(now - i * 86400 * 1000).toISOString().slice(0, 10));
    }
    return out;
  }

  function seedData() {
    const keys = dateKeys(7);
    const sampleViews = [84, 112, 96, 138, 124, 162, 42];
    const sampleDevs = [32, 48, 41, 56, 52, 68, 18];
    const daily = {};
    keys.forEach((k, i) => {
      daily[k] = { views: sampleViews[i], devices: sampleDevs[i] };
    });
    return {
      seeded: true,
      totalViews: sampleViews.reduce((a, b) => a + b, 0) + 1840,
      totalDevices: sampleDevs.reduce((a, b) => a + b, 0) + 640,
      pages: { home: 1240, services: 680, about: 410, contact: 268 },
      daily,
      presence: {}
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return seedData();
      const d = JSON.parse(raw);
      return d && d.daily ? d : seedData();
    } catch {
      return seedData();
    }
  }

  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
  }

  function getId(storage, k) {
    try {
      let v = storage.getItem(k);
      if (!v) {
        v = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        storage.setItem(k, v);
      }
      return v;
    } catch {
      return "demo-session";
    }
  }

  function track(slug = "home") {
    const d = load();
    const t = todayKey();
    const did = getId(localStorage, DID_KEY);
    const sid = getId(sessionStorage, SID_KEY);

    if (!d.daily[t]) d.daily[t] = { views: 0, devices: 0 };
    d.daily[t].views += 1;
    d.totalViews += 1;
    d.pages[slug] = (d.pages[slug] || 0) + 1;

    try {
      if (localStorage.getItem("ent_cms_demo_uv_day") !== t) {
        d.daily[t].devices += 1;
        localStorage.setItem("ent_cms_demo_uv_day", t);
      }
      if (localStorage.getItem("ent_cms_demo_uv_ever") !== "1") {
        d.totalDevices += 1;
        localStorage.setItem("ent_cms_demo_uv_ever", "1");
      }
    } catch {}

    d.presence[sid] = { deviceId: did, page: slug, active: true, ts: Date.now() };
    save(d);
  }

  function heartbeat(slug = "home", active = true) {
    const d = load();
    const did = getId(localStorage, DID_KEY);
    const sid = getId(sessionStorage, SID_KEY);
    d.presence[sid] = { deviceId: did, page: slug, active: Boolean(active), ts: Date.now() };
    save(d);
  }

  function getSnapshot() {
    const d = load();
    const now = Date.now();
    const activeRows = Object.entries(d.presence || {})
      .map(([id, r]) => ({ id, ...r }))
      .filter((r) => r.active && now - (r.ts || 0) <= 150000);
    return {
      ...d,
      dateKeys: dateKeys(7),
      activeRows
    };
  }

  function reset() {
    const s = seedData();
    save(s);
    try {
      localStorage.removeItem("ent_cms_demo_uv_day");
      localStorage.removeItem("ent_cms_demo_uv_ever");
    } catch {}
    return s;
  }

  window.ENT_ANALYTICS = { track, heartbeat, getSnapshot, reset };
})();
