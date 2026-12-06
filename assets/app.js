/* ==========================================================================
   阿曼 4 天 3 晚自驾 · 两套方案 — 交互与渲染
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.DATA;
  const ALL = window.__ROUTES__ || {};
  const CREDITS = DATA.imgCredits || {};

  /* ---------------- helpers ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n, d = 1) => (n == null ? "—" :
    Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const fmt0 = (n) => (n == null ? "—" : Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 }));

  const CAT_LABEL = { sight: "景点", stay: "住宿", food: "餐饮", boat: "出海", airport: "机场", bus: "大巴" };
  const DAY_COLOR = { 1: "#c2603a", 2: "#c98a1c", 3: "#0f8a72", 4: "#5a6b7a" };
  const dayColor = (id) => DAY_COLOR[id] || "#5a6b7a";

  const imgUrl = (key, small) => (CREDITS[key] ? (small ? CREDITS[key].sm : CREDITS[key].file) : "");

  /* ---------------- current plan ---------------- */
  const PLAN_KEY = "oman-plan";
  let currentKey = "nizwa";
  let plan = null;
  let ROUTES = null;
  let POI_BY_ID = {};

  function loadPlan(key) {
    const k = DATA.plans[key] ? key : "nizwa";
    currentKey = k;
    plan = DATA.plans[k];
    ROUTES = ALL[k] || {};
    POI_BY_ID = {};
    plan.pois.forEach((p) => { POI_BY_ID[p.id] = p; });
    try { localStorage.setItem(PLAN_KEY, k); } catch (e) { /* ignore */ }
  }

  /* ======================================================================
     THEME
     ====================================================================== */
  const THEME_KEY = "oman-theme";
  function applyTheme(t, persist) {
    document.documentElement.setAttribute("data-theme", t);
    const label = $("#themeLabel");
    if (label) label.textContent = t === "dark" ? "日间" : "夜色";
    if (persist) { try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ } }
  }
  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
    const dark = saved ? saved === "dark"
      : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(dark ? "dark" : "light", false);
  })();
  $("#themeBtn").addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
  });

  /* ======================================================================
     PLAN SWITCH + CHOOSER
     ====================================================================== */
  function renderSwitcher() {
    $("#planSwitch").innerHTML = DATA.chooser.options.map((o, i) => {
      const on = o.key === currentKey;
      return `<button class="ps-btn${on ? " is-on" : ""}" data-plan="${o.key}" type="button"
        aria-pressed="${on}">
        <span class="ps-k">方案 ${i === 0 ? "A" : "B"}</span>
        <span class="ps-t">${esc(o.label)}</span>
        <span class="ps-s">${o.facts.slice(0, 2).map((f) => esc(f[1])).join(" · ")}</span>
      </button>`;
    }).join("");
    $$(".ps-btn").forEach((b) => b.addEventListener("click", () => switchPlan(b.dataset.plan)));
    $("#kickerPlan").textContent = plan.routeTag + " · 已定版";
  }

  function renderChooser() {
    const C = DATA.chooser;
    $("#chooseTitle").textContent = C.title;
    $("#chooseLead").textContent = C.lead;
    $("#chooseNote").textContent = C.note;
    $("#choiceGrid").innerHTML = C.options.map((o) => {
      const on = o.key === currentKey;
      return `<button class="choice-card${on ? " is-selected" : ""}" data-plan="${o.key}" type="button">
        <span class="choice-top">
          <span class="choice-tag">${esc(o.routeTag)}</span>
          <span class="choice-pick">${on ? "✓ 正在看这套" : "切到这套 →"}</span>
        </span>
        <span class="choice-name">${esc(o.label)}</span>
        <span class="choice-headline">${esc(o.headline)}</span>
        <span class="choice-points">${o.points.map((p) => `<span class="cp"><i></i>${esc(p)}</span>`).join("")}</span>
        <span class="choice-facts">${o.facts.map((f) => `<span class="cf"><b>${esc(f[1])}</b><em>${esc(f[0])}</em></span>`).join("")}</span>
        <span class="choice-best">适合：${esc(o.best)}</span>
      </button>`;
    }).join("");
    $$(".choice-card").forEach((b) => b.addEventListener("click", () => {
      switchPlan(b.dataset.plan);
      $("#verdict").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }

  /* ======================================================================
     HERO + VERDICT
     ====================================================================== */
  function renderHero() {
    $("#heroSub").textContent = plan.tagline;
    $("#heroLead").textContent = plan.heroLead;
    $("#footPlan").textContent = plan.name;
    $("#statRow").innerHTML = plan.stats.map((s) => `<li>
      <span class="s-k">${esc(s.k)}</span>
      <span class="s-v">${esc(s.v)}<span class="s-u">${esc(s.unit)}</span></span>
      <span class="s-s">${esc(s.sub)}</span></li>`).join("");
  }

  function renderVerdict() {
    $("#verdictH").textContent = plan.verdict.headline;
    $("#verdictP").textContent = plan.verdict.body;
    $("#vcardGrid").innerHTML = plan.verdict.cards.map((c) => `
      <article class="vcard" style="--vc:${esc(c.accent)}">
        <p class="v-k">${esc(c.k)}</p>
        <p class="v-v">${esc(c.v)}</p>
        <p class="v-t">${esc(c.t)}</p>
      </article>`).join("");
  }

  /* ======================================================================
     MAPS
     ====================================================================== */
  const BASES = {
    esri: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attr: "Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS, Intermap, OpenStreetMap contributors",
      opts: { maxZoom: 19 } },
    topo: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      attr: "Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS, Intermap, OpenStreetMap contributors",
      opts: { maxZoom: 19 } },
    osm: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attr: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      opts: { maxZoom: 19 } },
    sat: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attr: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
      opts: { maxZoom: 18 } },
  };

  const state = {
    day: "all",
    cats: new Set(["sight", "stay", "food", "boat", "airport", "bus"]),
    activePoi: null,
    base: "esri",
    labels: true,
  };

  let map, tileLayer, routeGroup, markerGroup, markerById = {};
  let busMap, busTileLayer;

  function popupHtml(p, s) {
    const cr = p.img ? CREDITS[p.img] : null;
    return `<div class="pop">
      <p class="pop-e">D${s.day} · ${esc(CAT_LABEL[p.cat] || "")} · 第 ${s.num} 站</p>
      <p class="pop-t">${esc(p.name)}</p>
      ${p.img ? `<a class="pop-img" href="${esc(cr ? cr.page : "#")}" target="_blank" rel="noopener">
        <img src="${esc(imgUrl(p.img, true))}" alt="${esc(p.name)}" loading="lazy">
        <span class="pop-credit">© ${esc(cr ? cr.author : "")} · ${esc(cr ? cr.license : "")}</span></a>` : ""}
      <p class="pop-n">${esc(p.note || "")}</p>
      <p class="pop-meta">
        <span><b>${p.lat.toFixed(4)}</b>, <b>${p.lon.toFixed(4)}</b></span>
        <span>${p.exact ? "OSM 精确位置" : "街区级估算位置"}</span>
      </p>
    </div>`;
  }

  function visibleSequence() {
    const days = state.day === "all" ? [1, 2, 3, 4] : [Number(state.day)];
    const seen = new Set();
    const out = [];
    days.forEach((d) => {
      (plan.dayOrder[d] || []).forEach((id) => {
        if (seen.has(id)) return;
        const p = POI_BY_ID[id];
        if (!p || !state.cats.has(p.cat)) return;
        seen.add(id);
        out.push({ id, day: d });
      });
    });
    return out.map((x, i) => ({ id: x.id, day: x.day, num: i + 1 }));
  }

  function markerIcon(num, color, approx) {
    return L.divIcon({
      className: "mk-wrap",
      html: `<div class="mk${approx ? " is-approx" : ""}" style="--mc:${color}">${num}</div>`,
      iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -14],
    });
  }

  function labelOpts(p, day, permanent) {
    return permanent
      ? { permanent: true, direction: day <= 2 ? "right" : "left", offset: [15, 0],
          className: "poi-label", opacity: 1 }
      : { direction: "top", offset: [0, -14], className: "poi-label poi-label-hover", opacity: 1 };
  }

  /* Permanent labels only at street zoom — the Muttrah cluster packs eight
     stops into ~2 km, so anything wider turns into a wall of text. A hover
     tooltip is always bound, so a name is never more than a mouse-over away. */
  function labelTip(mk, p, day) {
    const z = map ? map.getZoom() : 0;
    const permanent = state.labels && z >= (p.cat === "food" ? 14 : 13);
    mk.bindTooltip(p.name, labelOpts(p, day, permanent));
  }

  function initMap() {
    map = L.map("leafletMap", { zoomControl: true, scrollWheelZoom: false }).setView([23.5, 58.5], 9);
    map.zoomControl.setPosition("bottomright");
    const cfg = BASES[state.base];
    tileLayer = L.tileLayer(cfg.url, Object.assign({ attribution: cfg.attr }, cfg.opts)).addTo(map);
    routeGroup = L.layerGroup().addTo(map);
    markerGroup = L.layerGroup().addTo(map);
    map.on("click focus", () => map.scrollWheelZoom.enable());
    map.on("mouseout", () => map.scrollWheelZoom.disable());
    map.on("zoomend", () => {
      Object.keys(markerById).forEach((id) => {
        const rec = markerById[id];
        rec.marker.unbindTooltip();
        labelTip(rec.marker, POI_BY_ID[id], rec.day);
      });
      setLabelHint();
    });
    renderMap(true);
    setTimeout(() => { map.invalidateSize(); setLabelHint(); }, 200);
  }

  function renderMap(fit) {
    routeGroup.clearLayers();
    markerGroup.clearLayers();
    markerById = {};

    const daysToDraw = state.day === "all" ? [1, 2, 3, 4] : [Number(state.day)];
    daysToDraw.forEach((d) => {
      const r = ROUTES["d" + d];
      if (!r || !r.line) return;
      const active = state.day !== "all";
      L.polyline(r.line, {
        color: DAY_COLOR[d], weight: active ? 5 : 3.6,
        opacity: active ? 0.95 : 0.75, lineJoin: "round", lineCap: "round",
        className: "route-line",
      }).addTo(routeGroup)
        .bindTooltip(`D${d} · ${fmt(r.km)} km · ${Math.round(r.min)} 分`, { sticky: true });
    });

    const seq = visibleSequence();
    seq.forEach((s) => {
      const p = POI_BY_ID[s.id];
      const mk = L.marker([p.lat, p.lon], {
        icon: markerIcon(s.num, dayColor(s.day), !p.exact),
        title: p.name, riseOnHover: true,
      }).addTo(markerGroup);
      mk.bindPopup(popupHtml(p, s), { maxWidth: 300 });
      labelTip(mk, p, s.day);
      mk.on("mouseover", () => {
        const n = mk.getElement() && mk.getElement().querySelector(".mk");
        if (n) n.classList.add("mk-hover");
      });
      mk.on("mouseout", () => {
        const n = mk.getElement() && mk.getElement().querySelector(".mk");
        if (n) n.classList.remove("mk-hover");
      });
      mk.on("click", () => setActivePoi(p.id, false));
      markerById[p.id] = { marker: mk, num: s.num, day: s.day };
    });

    renderPoiList(seq);
    renderLegend();
    if (fit) fitBounds();
  }

  function renderPoiList(seq) {
    const ol = $("#poiList");
    ol.innerHTML = "";
    if (!seq.length) {
      ol.innerHTML = '<li class="poi-item" style="cursor:default"><span></span>'
        + '<span class="poi-main"><span class="poi-name">当前筛选下没有站点</span></span></li>';
      return;
    }
    seq.forEach((s) => {
      const p = POI_BY_ID[s.id];
      const li = document.createElement("li");
      li.className = "poi-item";
      li.dataset.poi = p.id;
      li.innerHTML = `
        <span class="poi-badge${p.exact ? "" : " is-approx"}" style="--pc:${dayColor(s.day)}">${s.num}</span>
        <span class="poi-main">
          <span class="poi-name">${esc(p.name)}</span>
          <span class="poi-sub">D${s.day} · ${esc(CAT_LABEL[p.cat] || "")} · ${p.exact ? "精确" : "估算"}</span>
        </span>`;
      li.addEventListener("click", () => focusPoi(p.id));
      li.addEventListener("mouseenter", () => highlight(p.id, true));
      li.addEventListener("mouseleave", () => highlight(p.id, false));
      ol.appendChild(li);
    });
  }

  function renderLegend() {
    const days = state.day === "all" ? [1, 2, 3, 4] : [Number(state.day)];
    $("#legend").innerHTML = days.map((d) => {
      const r = ROUTES["d" + d];
      return `<span class="legend-item"><span class="legend-swatch" style="background:${dayColor(d)}"></span>
        D${d} · ${r ? fmt(r.km) : "—"} km</span>`;
    }).join("") + `<span class="legend-item">
        <span class="legend-swatch dash" style="color:var(--ink-3)"></span>虚线圆圈 = 街区级估算位置</span>`;
  }

  function fitBounds() {
    const pts = Object.keys(markerById).map((id) => [POI_BY_ID[id].lat, POI_BY_ID[id].lon]);
    if (!pts.length) return;
    if (pts.length === 1) { map.setView(pts[0], 13); return; }
    map.fitBounds(L.latLngBounds(pts).pad(0.06), { animate: false });
  }

  function highlight(id, on) {
    const rec = markerById[id];
    if (rec && rec.marker.getElement()) {
      const n = rec.marker.getElement().querySelector(".mk");
      if (n) n.classList.toggle("mk-hover", on);
    }
  }

  function setActivePoi(id, scrollToList) {
    state.activePoi = id;
    $$(".poi-item").forEach((li) => li.classList.toggle("is-active", li.dataset.poi === id));
    if (scrollToList) {
      const li = $(`.poi-item[data-poi="${id}"]`);
      if (li && li.scrollIntoView) li.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function focusPoi(id) {
    const p = POI_BY_ID[id];
    if (!p) return;
    if (id === "deira_bus" && busMap) {
      $("#busMap").scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => busMap.flyTo([p.lat, p.lon], 13, { duration: 0.8 }), 300);
      return;
    }
    if (!map) return;
    $("#leafletMap").scrollIntoView({ behavior: "smooth", block: "center" });
    map.flyTo([p.lat, p.lon], 14, { duration: 0.8 });
    setActivePoi(id, true);
    const rec = markerById[id];
    if (rec) setTimeout(() => rec.marker.openPopup(), 850);
  }

  function setLabels(on) {
    state.labels = on;
    Object.keys(markerById).forEach((id) => {
      const rec = markerById[id];
      rec.marker.unbindTooltip();
      labelTip(rec.marker, POI_BY_ID[id], rec.day);
    });
    setLabelHint();
  }

  function setLabelHint() {
    const hint = $("#labelHint");
    if (!hint) return;
    const z = map ? map.getZoom() : 0;
    if (!state.labels) {
      hint.textContent = "名称标注已关闭；鼠标移到任意点上仍会显示地名。";
      return;
    }
    hint.textContent = z < 13
      ? "名称标注在放大到街区级（或先选某一天再放大）后常驻；现在把鼠标移到点上即可看名字。"
      : z < 14 ? "餐饮与住宿的名称标注会再放大一些才出现。" : "";
  }

  function initMapControls() {
    $$(".dbtn").forEach((b) => b.addEventListener("click", () => {
      $$(".dbtn").forEach((x) => x.classList.remove("is-on"));
      b.classList.add("is-on");
      state.day = b.dataset.day;
      renderMap(true);
      setLabelHint();
    }));
    $$(".cbtn").forEach((b) => b.addEventListener("click", () => {
      const cat = b.dataset.cat;
      if (state.cats.has(cat) && state.cats.size > 1) {
        state.cats.delete(cat);
        b.classList.remove("is-on");
      } else {
        state.cats.add(cat);
        b.classList.add("is-on");
      }
      renderMap(false);
    }));
    $("#fitBtn").addEventListener("click", fitBounds);
    $("#labelBtn").addEventListener("click", (e) => {
      const on = !state.labels;
      setLabels(on);
      e.currentTarget.classList.toggle("is-on", on);
      e.currentTarget.setAttribute("aria-pressed", String(on));
    });
    $("#baseSel").addEventListener("change", (ev) => {
      state.base = ev.target.value;
      const cfg = BASES[state.base];
      map.removeLayer(tileLayer);
      tileLayer = L.tileLayer(cfg.url, Object.assign({ attribution: cfg.attr }, cfg.opts)).addTo(map);
      tileLayer.bringToBack();
    });
  }

  function initBusMap() {
    const r = ALL.bus;
    if (!r) return;
    busMap = L.map("busMap", { zoomControl: true, scrollWheelZoom: false });
    busMap.zoomControl.setPosition("bottomright");
    const cfg = BASES[state.base];
    busTileLayer = L.tileLayer(cfg.url, Object.assign({ attribution: cfg.attr }, cfg.opts)).addTo(busMap);

    L.polyline(r.line, {
      color: "#c98a1c", weight: 4, opacity: 0.92, lineJoin: "round", lineCap: "round",
      dashArray: "9 6", className: "route-line",
    }).addTo(busMap).bindTooltip(`Al Khanjry 大巴 · ${fmt(r.km)} km · 约 ${Math.round(r.min / 60)} 小时`, { sticky: true });

    const a = DATA.plans.nizwa.pois.find((p) => p.id === "deira_bus");
    const b = DATA.plans.nizwa.pois.find((p) => p.id === "ruwi");
    const icon = (label, color) => L.divIcon({
      className: "mk-wrap",
      html: `<div class="mk is-bus" style="--mc:${color}">${label}</div>`,
      iconSize: [30, 30], iconAnchor: [15, 15],
    });
    L.marker([a.lat, a.lon], { icon: icon("迪", "#c98a1c") }).addTo(busMap)
      .bindPopup(`<div class="pop"><p class="pop-e">12/17 06:15 上车</p>
        <p class="pop-t">${esc(a.name)}</p><p class="pop-n">${esc(a.note)}</p>
        <p class="pop-meta"><span>${a.lat.toFixed(4)}, ${a.lon.toFixed(4)}</span>
        <span>街区级估算位置</span></p></div>`)
      .bindTooltip("迪拜 Deira 上车点", { permanent: true, direction: "right", offset: [16, 0], className: "poi-label", opacity: 1 });
    L.marker([b.lat, b.lon], { icon: icon("马", "#0f8a72") }).addTo(busMap)
      .bindPopup(`<div class="pop"><p class="pop-e">12/17 约 14:00 到达</p>
        <p class="pop-t">${esc(b.name)}</p><p class="pop-n">${esc(b.note)}</p>
        <p class="pop-meta"><span>${b.lat.toFixed(4)}, ${b.lon.toFixed(4)}</span><span>OSM 精确位置</span></p></div>`)
      .bindTooltip("马斯喀特 Ruwi 下车点", { permanent: true, direction: "left", offset: [-16, 0], className: "poi-label", opacity: 1 });

    busMap.fitBounds(L.latLngBounds([[a.lat, a.lon], [b.lat, b.lon]]).pad(0.18), { animate: false });
    setTimeout(() => busMap.invalidateSize(), 250);
  }

  /* ======================================================================
     BUS (shared)
     ====================================================================== */
  function renderBus() {
    const B = DATA.bus;
    $("#busIntro").textContent = B.intro;
    $("#busMapNote").textContent = B.mapNote;
    $("#busTbl").innerHTML = `<thead><tr>${B.tableHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${B.table.map((r) => `<tr>${r.map((c, i) =>
        `<td${i === 0 ? ' class="route-hl"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
    $("#busTips").innerHTML = B.tips.map((t) => `<li>${esc(t)}</li>`).join("");
    $("#busAlts").innerHTML = B.alternatives.map((t) => `<li>${esc(t)}</li>`).join("");
    $("#busEntry").textContent = B.entry;
  }

  /* ======================================================================
     DRIVE SUMMARY
     ====================================================================== */
  function renderDrive() {
    let totPlan = 0, totOsrm = 0;
    const cards = plan.days.map((d) => {
      const r = ROUTES["d" + d.id] || {};
      totPlan += d.drive.planKm;
      totOsrm += r.km || 0;
      const delta = r.km ? ((r.km - d.drive.planKm) / d.drive.planKm) * 100 : 0;
      const cls = Math.abs(delta) <= 15 ? "ok" : "off";
      return `<div class="drive-card" style="--dc:${dayColor(d.id)}">
        <h4>Day ${d.id} · ${esc(d.date)}</h4>
        <p class="dc-d">${esc(d.wd)} · ${esc(d.title)}</p>
        <p class="dc-n">${r.km ? fmt(r.km) : "—"}<small>km</small></p>
        <p class="dc-plan">计划 ${fmt0(d.drive.planKm)} km · ${esc(d.drive.planShort)}</p>
        <p class="dc-delta ${cls}">${delta >= 0 ? "+" : ""}${fmt(delta, 0)}% vs 计划 · ${r.min ? Math.round(r.min) : "—"} 分钟</p>
      </div>`;
    }).join("");

    const pct = totPlan ? ((totOsrm - totPlan) / totPlan) * 100 : 0;
    $("#driveGrid").innerHTML = cards + `<div class="drive-card" style="--dc:var(--ink)">
        <h4>自驾合计</h4>
        <p class="dc-d">4 天 · 不含停留</p>
        <p class="dc-n">${fmt(totOsrm)}<small>km</small></p>
        <p class="dc-plan">计划分段合计 ${fmt0(totPlan)} km</p>
        <p class="dc-delta ${Math.abs(pct) <= 15 ? "ok" : "off"}">${pct >= 0 ? "+" : ""}${fmt(pct, 0)}% vs 计划</p>
      </div>`;

    $("#driveNote").textContent = (plan.driveNote ? plan.driveNote + "  " : "")
      + "计划值来自原文的 Google Maps 实测；实测值由本项目调用 OSRM 在 OpenStreetMap 路网上实时计算，不含交通与停留。"
      + "OSRM 的时长估算普遍长于 Google 的实时路况，所以以计划值为准，实测值用于核对坐标与路网是否吻合。";
  }

  /* ======================================================================
     DAYS SUMMARY + TIMELINE
     ====================================================================== */
  function renderDaysSummary() {
    const tbl = $("#daysTbl");
    const sum = plan.daysSummary;
    if (!sum) {
      tbl.innerHTML = `<thead><tr><th>日期</th><th>行程</th><th>住哪</th><th>计划驾驶</th></tr></thead>`
        + `<tbody>${plan.days.map((d) => `<tr>
            <td class="route-hl">${esc(d.date)} ${esc(d.wd)}</td>
            <td><strong>${esc(d.title)}</strong> — ${esc(d.summary)}</td>
            <td>—</td><td class="num">${fmt0(d.drive.planKm)} km · ${esc(d.drive.planShort)}</td>
          </tr>`).join("")}</tbody>`;
      return;
    }
    tbl.innerHTML = `<thead><tr>${plan.daysSummaryHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${sum.map((r) => `<tr>${r.map((c, i) =>
        `<td${i === 0 ? ' class="route-hl"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }

  function renderDayTabs() {
    const ids = plan.days.map((d) => d.id);
    if (!ids.includes(Number(state.day))) state.day = "all";
    $("#dayTabs").innerHTML = plan.days.map((d) => `
      <button class="day-tab${state.day === String(d.id) ? " is-on" : ""}" data-day="${d.id}"
        style="--dt:${dayColor(d.id)}" type="button">
        <span class="dt-d">${esc(d.date)} ${esc(d.wd)}</span>
        <span class="dt-t">${esc(d.title)}</span>
        <span class="dt-k">${fmt0(d.drive.planKm)} km · ${esc(d.drive.planShort)}</span>
      </button>`).join("");
    $$(".day-tab").forEach((b) => b.addEventListener("click", () => {
      const id = String(b.dataset.day);
      if (state.day === id) {
        state.day = "all";
        $$(".dbtn").forEach((x) => x.classList.toggle("is-on", x.dataset.day === "all"));
        $$(".day-tab").forEach((x) => x.classList.remove("is-on"));
      } else {
        state.day = id;
        $$(".day-tab").forEach((x) => x.classList.toggle("is-on", x.dataset.day === id));
        $$(".dbtn").forEach((x) => x.classList.toggle("is-on", x.dataset.day === id));
      }
      renderDay(Number(id));
      renderMap(true);
      setLabelHint();
    }));
    renderDay(ids[0]);
    $("#routeNotes").innerHTML = (plan.routeNotes || []).map((n) => `<li>${esc(n)}</li>`).join("");
  }

  const costCell = (c) => (c === "0" ? "免费" : esc(c));

  function renderDay(id) {
    const d = plan.days.find((x) => x.id === id);
    const rows = plan.timeline[id] || [];
    const r = ROUTES["d" + id] || {};
    $("#dayPanel").innerHTML = `
      <div class="dp-head" style="--dp:${dayColor(id)}">
        <p class="dp-d">Day ${id} · ${esc(d.date)} ${esc(d.wd)}</p>
        <h3>${esc(d.title)}</h3>
        <p>${esc(d.summary)}</p>
        <div class="dp-drive">
          <span>计划驾驶 <b>${fmt0(d.drive.planKm)} km</b> · <b>${esc(d.drive.planMin)}</b></span>
          <span>OSM 实测 <b>${r.km ? fmt(r.km) : "—"} km</b> · <b>${r.min ? Math.round(r.min) + " 分" : "—"}</b></span>
          <span>行程 <b>${rows.length}</b> 段</span>
        </div>
      </div>
      <ul class="tl">
        ${rows.map((t) => `<li class="tl-row">
          <div class="tl-t">${esc(t.t)}</div>
          <div class="tl-a">${esc(t.act)}<span class="tl-place">${esc(t.place)}</span></div>
          <div class="tl-d">停留 ${esc(t.stay)}<br>驾车 ${esc(t.drive)}</div>
          <div class="tl-c">${costCell(t.cost)}</div>
          ${t.poi ? `<button class="tl-map" data-poi="${esc(t.poi)}" type="button">地图 ↗</button>` : "<span></span>"}
        </li>`).join("")}
      </ul>`;
    $$(".tl-map", $("#dayPanel")).forEach((b) => b.addEventListener("click", () => {
      const p = POI_BY_ID[b.dataset.poi];
      if (p && !state.cats.has(p.cat)) {
        state.cats.add(p.cat);
        $$(".cbtn").forEach((x) => { if (x.dataset.cat === p.cat) x.classList.add("is-on"); });
        renderMap(false);
      }
      focusPoi(b.dataset.poi);
    }));
  }

  /* ======================================================================
     GALLERY
     ====================================================================== */
  function renderGallery() {
    const sec = $("#gallery");
    const nav = $("#navGallery");
    if (!plan.gallery || !plan.gallery.length) {
      sec.style.display = "none";
      if (nav) nav.style.display = "none";
      return;
    }
    sec.style.display = "";
    if (nav) nav.style.display = "";
    $("#galleryGrid").innerHTML = plan.gallery.map((g, i) => {
      const c = CREDITS[g.img] || {};
      return `<figure class="gcard" data-poi="${esc(g.poi || "")}">
        <div class="gcard-img">
          <img src="${esc(imgUrl(g.img, false))}" alt="${esc(g.title)}" loading="lazy">
          <span class="gcard-idx">${String(i + 1).padStart(2, "0")}</span>
        </div>
        <figcaption>
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.text)}</p>
          ${g.note ? `<p class="gcard-note">${esc(g.note)}</p>` : ""}
          <p class="gcard-credit">© <a href="${esc(c.page || "#")}" target="_blank" rel="noopener">${esc(c.author)}</a>
            · ${esc(c.license)} · Wikimedia Commons</p>
        </figcaption>
      </figure>`;
    }).join("");
    $$("#galleryGrid .gcard").forEach((f) => {
      f.addEventListener("click", (ev) => {
        if (ev.target.tagName === "A") return;
        if (f.dataset.poi) focusPoi(f.dataset.poi);
      });
    });
    $("#galleryCredit").textContent =
      "全部照片来自 Wikimedia Commons，按各自许可使用（CC0 / CC BY / CC BY-SA），作者与许可见每张图下方链接。";
  }

  /* ======================================================================
     COMPARE (plan A only)
     ====================================================================== */
  function renderCompare() {
    const sec = $("#compare");
    if (!plan.compareRows) { sec.style.display = "none"; return; }
    sec.style.display = "";
    $("#routeTbl").innerHTML = `<thead><tr>${plan.compareHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${plan.compareRows.map((r) => {
        const taken = r[4] === "采用";
        return `<tr${taken ? ' class="is-taken"' : ""}>${r.map((c, i) => {
          if (i === 0) return `<td class="route-hl">${esc(c)}</td>`;
          if (i === 4) return `<td class="${taken ? "ok-cell" : (c === "放弃" ? "no-cell" : "mute-cell")}">${esc(c)}</td>`;
          return `<td>${esc(c)}</td>`;
        }).join("")}</tr>`;
      }).join("")}</tbody>`;
  }

  /* ======================================================================
     HOTELS
     ====================================================================== */
  function renderHotels() {
    $("#stayH").textContent = plan.hotels.length > 1
      ? `${plan.hotels.reduce((n, b) => n + 1, 0)} 个住处，只换一次酒店`
      : "住在这一带";
    $("#hotelNote").textContent = plan.hotelNote;
    $("#hotelMethod").textContent = plan.hotelMethod || "";
    $("#hotelBlocks").innerHTML = plan.hotels.map((blk) => `
      <div class="hotel-block">
        <h3 class="hotel-city">${esc(blk.city)}</h3>
        <div class="hotel-cards">
          ${blk.rows.map((h) => `<article class="hcard${h.tag === "激进版" || h.tag === "已选" ? " is-best" : ""}">
            <div class="hcard-top">
              <p class="hcard-name">${esc(h.name)}</p>
              <span class="hcard-tag">${esc(h.tag)}</span>
            </div>
            <p class="hcard-price">${esc(h.price)}</p>
            <div class="hcard-metrics">
              <div class="hm"><span class="hm-k">评分</span><span class="hm-v">${esc(h.score)}</span></div>
              <div class="hm"><span class="hm-k">清洁分</span><span class="hm-v">${esc(h.clean)}</span></div>
              <div class="hm"><span class="hm-k">停车</span><span class="hm-v" style="font-size:12px">${esc(h.park)}</span></div>
            </div>
            <p class="hcard-scan"><strong style="color:var(--ink-3);font-size:11.5px;letter-spacing:.04em">评论关键词扫描 · </strong>${esc(h.scan)}</p>
            <p class="hcard-row"><span>位置</span><span>${esc(h.dist)}</span></p>
            <p class="hcard-why">${esc(h.why)}</p>
          </article>`).join("")}
        </div>
        ${blk.excluded ? `<p class="excluded">${esc(blk.excluded)}</p>` : ""}
      </div>`).join("");

    const up = $("#hotelUpgrades");
    if (!plan.hotelUpgrades || !plan.hotelUpgrades.length) {
      up.innerHTML = "";
    } else {
      up.innerHTML = `<h3 class="mini-h">万豪系升级选项（不在预算内）</h3>
        <ul class="notes">${plan.hotelUpgrades.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>`;
    }
  }

  /* ======================================================================
     FOOD
     ====================================================================== */
  function renderFood() {
    $("#foodTotal").textContent = plan.foodTotal;
    $("#foodTbl").innerHTML = `<thead><tr>${plan.foodHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${plan.food.map((r) => `<tr>${r.map((c, i) =>
        `<td${i === r.length - 1 ? ' class="num"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`
      + `<tfoot><tr class="total"><td colspan="${plan.foodHead.length - 1}">合计（两人）</td>
         <td class="num">${esc(plan.foodTotal)}</td></tr></tfoot>`;
    $("#foodNotes").innerHTML = plan.foodNotes.map((n) => `<li>${esc(n)}</li>`).join("");
  }

  /* ======================================================================
     BOAT
     ====================================================================== */
  function renderBoat() {
    const B = plan.boat;
    $("#boatIntro").textContent = B.intro;
    $("#boatTbl").innerHTML = `<thead><tr>${B.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${B.rows.map((b) => `<tr${b.best ? ' class="is-best-row"' : ""}>
        <td>${b.best ? "★ " : ""}${esc(b.op)}</td>
        <td class="num">${esc(b.pp)}</td>
        <td class="num"><strong>${esc(b.total)}</strong></td>
        <td>${esc(b.time)}</td>
        <td>${esc(b.inc)}</td>
        <td>${esc(b.contact)}</td>
        <td>${esc(b.status)}</td>
      </tr>`).join("")}</tbody>`;
    $("#mustAsk").innerHTML = B.mustAsk.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#boatNote").textContent = DATA.commonNotes.dolphinGeneral;
    $("#waText").textContent = B.whatsapp;
  }

  (function copyWa() {
    const btn = $("#copyWa");
    btn.addEventListener("click", async () => {
      const txt = plan.boat.whatsapp;
      try {
        await navigator.clipboard.writeText(txt);
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = txt;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e2) { /* ignore */ }
        document.body.removeChild(ta);
      }
      btn.textContent = "已复制 ✓";
      btn.classList.add("ok");
      setTimeout(() => { btn.textContent = "复制"; btn.classList.remove("ok"); }, 1900);
    });
  })();

  /* ======================================================================
     CAR
     ====================================================================== */
  function renderCar() {
    $("#carTbl").innerHTML = `<thead><tr>${DATA.carHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${DATA.cars.map((c) => `<tr${c.best ? ' class="is-best-row"' : ""}>
        <td>${c.best ? "★ " : ""}${esc(c.plan)}</td>
        <td>${esc(c.model)}</td>
        <td class="num"><strong>${esc(c.total)}</strong></td>
        <td>${esc(c.ins)}</td>
        <td>${esc(c.dep)}</td>
        <td>${esc(c.note)}</td>
      </tr>`).join("")}</tbody>`;
    $("#carNotes").innerHTML = plan.carNotes.map((n) => `<li>${esc(n)}</li>`).join("");
    $("#licence").innerHTML = DATA.licence.map((x) => `<li>${esc(x)}</li>`).join("");
  }

  /* ======================================================================
     BUDGET
     ====================================================================== */
  const COLOR_BY_ITEM = {
    "住宿 3 晚": "#7a5ea8", "租车": "#c2603a", "燃油": "#c98a1c", "停车": "#5a6b7a",
    "餐饮": "#b2792a", "海豚船": "#0f8a72", "马特拉堡垒": "#8a6d3b",
    "东海岸观景台": "#8a8172", "鱼市、Sidab、观景台、蓝眼泪海滩、老集市、瞭望塔、Qurum": "#8a8172",
  };

  function renderBudget() {
    const B = plan.budget;
    const over = B.total - B.target;
    $("#budH").textContent = `阿曼境内 AED ${fmt0(B.total)}，全程约 AED ${fmt0(B.grand)}`;
    $("#budSub").textContent = DATA.commonNotes.currency;

    $("#budSummary").innerHTML = `
      <div class="bs"><span class="bs-k">阿曼境内（两人）</span>
        <span class="bs-v">${fmt(B.total)}<small>AED</small></span></div>
      <div class="bs"><span class="bs-k">每人</span>
        <span class="bs-v">${fmt(B.perPerson)}<small>AED</small></span></div>
      <div class="bs"><span class="bs-k">超预算 AED ${fmt0(B.target)}</span>
        <span class="bs-v over">+${fmt(over)}<small>AED</small></span></div>
      <div class="bs"><span class="bs-k">全程合计</span>
        <span class="bs-v">${fmt0(B.grand)}<small>AED</small></span></div>
      <div class="bs"><span class="bs-k">全程每人</span>
        <span class="bs-v">${fmt0(B.grandPer)}<small>AED</small></span></div>`;

    const max = Math.max.apply(null, B.rows.map((r) => r.amount)) || 1;
    $("#budBars").innerHTML = B.rows.slice().sort((a, b) => b.amount - a.amount).map((x) => `
      <div class="bar-row${x.amount === 0 ? " is-zero" : ""}">
        <span class="bar-lab" title="${esc(x.item)}">${esc(x.item)}</span>
        <span class="bar-track"><span class="bar-fill"
          style="--bc:${COLOR_BY_ITEM[x.item] || "#0f8a72"};width:${Math.max(1.2, (x.amount / max) * 100)}%"></span></span>
        <span class="bar-val">${x.amount === 0 ? "0" : fmt(x.amount)}</span>
      </div>`).join("");

    $("#budTbl").innerHTML = `<thead><tr>${B.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${B.rows.map((b) => `<tr>
        <td class="route-hl">${esc(b.item)}</td><td>${esc(b.basis)}</td>
        <td class="num">${b.amount === 0 ? "0" : fmt(b.amount)}</td><td>${esc(b.status)}</td>
      </tr>`).join("")}</tbody>
      <tfoot>
        <tr><td colspan="2">小计</td><td class="num">${fmt(B.subtotal)}</td><td></td></tr>
        <tr><td colspan="2">应急金 5%</td><td class="num">${fmt(B.reserve)}</td><td></td></tr>
        <tr class="total"><td colspan="2">阿曼境内合计</td><td class="num">${fmt(B.total)}</td>
          <td>每人约 ${fmt(B.perPerson)}</td></tr>
      </tfoot>`;

    $("#budExtraTbl").innerHTML = `<thead><tr>${B.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${B.extra.map((r) => `<tr>
        <td class="route-hl">${esc(r[0])}</td><td>${esc(r[1])}</td>
        <td class="num">${fmt(r[2])}</td><td>${esc(r[3])}</td>
      </tr>`).join("")}</tbody>
      <tfoot><tr class="total"><td colspan="2">全程合计</td><td class="num">约 ${fmt0(B.grand)}</td>
        <td>每人约 ${fmt0(B.grandPer)}</td></tr></tfoot>`;

    $("#budOptional").innerHTML = (B.optional && B.optional.length)
      ? `<h3 class="mini-h">可选加项（未计入）</h3>
         <ul class="notes">${B.optional.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : "";

    $("#budNotes").innerHTML = B.notes.map((n) => `<li>${esc(n)}</li>`).join("");
  }

  /* ======================================================================
     SPOTS (photo cards) + photo tables
     ====================================================================== */
  function renderSpots() {
    $("#photoH").textContent = plan.key === "nizwa" ? "五个点，五段光" : "十三个点，一条光线的顺序";
    $("#photoIntro").textContent = plan.spotsIntro;
    $("#photoGrid").innerHTML = plan.spots.map((p) => {
      const c = CREDITS[p.img] || {};
      return `<article class="pcard">
        <div class="pcard-img">
          <img src="${esc(imgUrl(p.img, false))}" alt="${esc(p.title)}" loading="lazy">
          <span class="pcard-when">${esc(p.when)}</span>
        </div>
        <div class="pcard-body">
          <h3>${esc(p.title)}</h3>
          <dl>${p.fields.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
          <div class="p-foot">
            <span class="p-credit">© <a href="${esc(c.page || "#")}" target="_blank" rel="noopener">${esc(c.author)}</a> · ${esc(c.license)}</span>
            <button data-poi="${esc(p.poi)}" type="button">在地图上看 ↗</button>
          </div>
        </div>
      </article>`;
    }).join("");
    $$("#photoGrid button").forEach((b) => b.addEventListener("click", () => focusPoi(b.dataset.poi)));

    const pt = $("#photoTables");
    pt.innerHTML = (plan.photoTables || []).map((t) => `
      <h3 class="mini-h">${esc(t.title)}</h3>
      <div class="table-wrap"><table class="tbl wide-tbl">${
        `<thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
        + `<tbody>${t.rows.map((r) => `<tr>${r.map((c, i) =>
          `<td${i === 0 ? ' class="route-hl num"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`}</table></div>`
    ).join("");

    const pn = $("#photoNotes");
    pn.innerHTML = (plan.photoNotes && plan.photoNotes.length)
      ? `<h3 class="mini-h">${esc(plan.photoNotesHead || "拍摄要点")}</h3>
         <div class="notegrid">${plan.photoNotes.map(([k, v]) => `
           <div class="ng"><span class="ng-k">${esc(k)}</span><span class="ng-v">${esc(v)}</span></div>`).join("")}</div>`
      : "";
  }

  /* ======================================================================
     CHECKLIST
     ====================================================================== */
  let ckState = {};
  try { ckState = JSON.parse(localStorage.getItem("oman-checklist-v3") || "{}") || {}; } catch (e) { ckState = {}; }
  const saveCk = () => { try { localStorage.setItem("oman-checklist-v3", JSON.stringify(ckState)); } catch (e) { /* ignore */ } };

  function updateProgress() {
    const all = $$("#checkBlocks input[type=checkbox]");
    const done = all.filter((i) => i.checked).length;
    $("#progFill").style.width = (all.length ? (done / all.length) * 100 : 0) + "%";
    $("#progLabel").textContent = `${done} / ${all.length} 项已完成`;
  }

  function renderChecklist() {
    $("#bookingPriority").textContent = plan.bookingPriority;
    $("#checkBlocks").innerHTML = plan.checklist.map((g) => `
      <div class="ck-group">
        <h3>${esc(g.group)}</h3>
        <ul class="ck-list">
          ${g.items.map((it) => `<li><label class="ck${it.crit ? " crit" : ""}" data-key="${esc(it.key)}">
            <input type="checkbox" data-ck="${esc(it.key)}"${ckState[it.key] ? " checked" : ""}>
            <span class="ck-box"><svg viewBox="0 0 12 12"><path d="M2 6.4l2.7 2.6L10 3"/></svg></span>
            <span class="ck-txt">${esc(it.t)}</span>
          </label></li>`).join("")}
        </ul>
      </div>`).join("");

    $$("#checkBlocks input[type=checkbox]").forEach((cb) => {
      const label = cb.closest(".ck");
      if (cb.checked) label.classList.add("is-done");
      cb.addEventListener("change", () => {
        label.classList.toggle("is-done", cb.checked);
        ckState[cb.dataset.ck] = cb.checked;
        saveCk();
        updateProgress();
      });
    });
    updateProgress();

    $("#dlTbl").innerHTML = `<thead><tr>${plan.deadlineHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${plan.deadlines.map((r) => `<tr>${r.map((c, i) =>
        `<td${i === 1 ? ' class="num"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }

  /* ======================================================================
     NOTES / SOURCES
     ====================================================================== */
  function renderNotes() {
    $("#mustConfirm").textContent = plan.openIntro;
    $("#openTbl").innerHTML = `<thead><tr>${plan.openHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
      + `<tbody>${plan.openItems.map((r) => `<tr>${r.map((c, i) =>
        `<td${i === 0 ? ' class="route-hl"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;

    $("#limitsList").innerHTML = plan.limits.research.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#assumeList").innerHTML = plan.limits.assumptions.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#daylightList").innerHTML = plan.daylight.map((x) => `<li>${esc(x)}</li>`).join("");

    $("#confTbl").innerHTML = `<thead><tr><th>信息类别</th><th>包含的内容</th></tr></thead>`
      + `<tbody>${plan.confidence.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</tbody>`;
    $("#srcList").innerHTML = plan.sources.map((s) => `<li><b>${esc(s[0])}</b><span>${esc(s[1])}</span></li>`).join("");
  }

  /* ======================================================================
     SWITCH
     ====================================================================== */
  function renderAll() {
    renderSwitcher();
    renderChooser();
    renderHero();
    renderVerdict();
    renderBus();
    renderDrive();
    renderDaysSummary();
    renderDayTabs();
    renderGallery();
    renderCompare();
    renderHotels();
    renderFood();
    renderBoat();
    renderCar();
    renderBudget();
    renderSpots();
    renderChecklist();
    renderNotes();
    $("#poiCount").textContent = String(plan.pois.length - 1);
  }

  function switchPlan(key) {
    if (!DATA.plans[key] || key === currentKey) return;
    loadPlan(key);
    // reset map filters so the new plan starts clean
    state.day = "all";
    state.activePoi = null;
    $$(".dbtn").forEach((x) => x.classList.toggle("is-on", x.dataset.day === "all"));
    renderAll();
    if (map) { renderMap(true); setLabelHint(); }
  }

  /* ======================================================================
     BOOT
     ====================================================================== */
  let savedPlan = null;
  try { savedPlan = localStorage.getItem(PLAN_KEY); } catch (e) { /* ignore */ }
  const hashPlan = (/plan=([\w-]+)/.exec(location.hash || "") || [])[1];
  loadPlan(hashPlan || savedPlan || "nizwa");

  initMapControls();
  initMap();
  initBusMap();
  renderAll();

  (function reveal() {
    if (!("IntersectionObserver" in window)) return;
    $$("main > section").forEach((s) => s.classList.add("js-reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
    $$("main > section").forEach((s) => io.observe(s));
    requestAnimationFrame(() => {
      $$("main > section").forEach((s) => {
        if (s.getBoundingClientRect().top < window.innerHeight) s.classList.add("in");
      });
    });
  })();

  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (map) map.invalidateSize();
      if (busMap) busMap.invalidateSize();
    }, 220);
  });
})();
