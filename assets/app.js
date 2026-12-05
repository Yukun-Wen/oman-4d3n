/* ==========================================================================
   阿曼 4 天 3 晚自驾 — 交互与渲染
   ========================================================================== */
(function () {
  "use strict";

  const D = window.DATA;
  const ROUTES = window.__ROUTES__ || {};

  /* ---------------- helpers ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
  const fmt = (n, d = 1) => (n == null ? "—" :
    Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const fmt0 = (n) => (n == null ? "—" : Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 }));

  const CAT_LABEL = { sight: "景点", stay: "住宿", food: "餐饮", boat: "出海", airport: "机场" };
  const CAT_COLOR = { sight: "#c2603a", stay: "#7a5ea8", food: "#b2792a", boat: "#1f7a8c", airport: "#5a6b7a" };
  const DAY_COLOR = { 1: "#c2603a", 2: "#c98a1c", 3: "#0f8a72", 4: "#5a6b7a" };

  const POI_BY_ID = {};
  D.pois.forEach((p) => { POI_BY_ID[p.id] = p; });

  /* ======================================================================
     THEME
     ====================================================================== */
  const THEME_KEY = "oman-theme";
  function applyTheme(t, persist) {
    document.documentElement.setAttribute("data-theme", t);
    const label = $("#themeLabel");
    if (label) label.textContent = t === "dark" ? "日间" : "夜色";
    document.dispatchEvent(new CustomEvent("themechange", { detail: t }));
    if (persist) {
      try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ }
    }
  }
  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
    const dark = saved ? saved === "dark"
      : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(dark ? "dark" : "light", false);
  })();
  $("#themeBtn").addEventListener("click", () => {
    const now = document.documentElement.getAttribute("data-theme");
    applyTheme(now === "dark" ? "light" : "dark", true);
  });

  /* ======================================================================
     HERO STATS
     ====================================================================== */
  (function renderStats() {
    const ul = $("#statRow");
    ul.innerHTML = D.stats.map((s) => `<li>
      <span class="s-k">${esc(s.k)}</span>
      <span class="s-v">${esc(s.v)}<span class="s-u">${esc(s.unit)}</span></span>
      <span class="s-s">${esc(s.sub)}</span>
    </li>`).join("");
  })();

  /* ======================================================================
     VERDICT CARDS
     ====================================================================== */
  (function renderVerdict() {
    $("#vcardGrid").innerHTML = D.verdict.cards.map((c) => `
      <article class="vcard" style="--vc:${esc(c.accent)}">
        <p class="v-k">${esc(c.k)}</p>
        <p class="v-v">${esc(c.v)}</p>
        <p class="v-t">${esc(c.t)}</p>
      </article>`).join("");
  })();

  /* ======================================================================
     MAP
     ====================================================================== */
  const BASES = {
    esri: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attr: "Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS, Intermap, OpenStreetMap contributors",
      opts: { maxZoom: 19 },
    },
    topo: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      attr: "Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS, Intermap, OpenStreetMap contributors",
      opts: { maxZoom: 19 },
    },
    osm: {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attr: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      opts: { maxZoom: 19 },
    },
    sat: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attr: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
      opts: { maxZoom: 18 },
    },
  };

  const state = {
    day: "all",
    cats: new Set(["sight", "stay", "food", "boat", "airport"]),
    activePoi: null,
    base: "esri",
  };

  let map, tileLayer, routeGroup, markerGroup, markerById = {};

  function initMap() {
    map = L.map("leafletMap", {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    }).setView([23.2, 58.5], 7);

    map.zoomControl.setPosition("bottomright");
    const cfg = BASES[state.base];
    tileLayer = L.tileLayer(cfg.url, Object.assign({ attribution: cfg.attr }, cfg.opts)).addTo(map);

    routeGroup = L.layerGroup().addTo(map);
    markerGroup = L.layerGroup().addTo(map);

    // enable wheel zoom only after the user clicks into the map
    map.on("click focus", () => map.scrollWheelZoom.enable());
    map.on("mouseout", () => map.scrollWheelZoom.disable());

    renderMap(true);
    setTimeout(() => map.invalidateSize(), 200);
  }

  function dayColorFor(poiId) {
    // the first day in which this POI appears drives its colour in "all" mode
    for (const d of [1, 2, 3, 4]) {
      if ((D.dayOrder[d] || []).includes(poiId)) return d;
    }
    return 1;
  }

  function visibleSequence() {
    /* returns [{id, day, num}] in true visit order for the current filter.
       "全程" mode numbers the whole trip 1..N; a single day restarts at 1. */
    const days = state.day === "all" ? [1, 2, 3, 4] : [Number(state.day)];
    const seen = new Set();
    const out = [];
    days.forEach((d) => {
      (D.dayOrder[d] || []).forEach((id) => {
        if (seen.has(id)) return;
        const p = POI_BY_ID[id];
        if (!p || !state.cats.has(p.cat)) return;
        seen.add(id);
        out.push({ id, day: d });
      });
    });
    return out.map((x, i) => ({ id: x.id, day: x.day, num: i + 1 }));
  }

  function markerHtml(num, color, approx) {
    return `<div class="mk${approx ? " is-approx" : ""}" style="--mc:${color}">${num}</div>`;
  }

  function renderMap(fit) {
    routeGroup.clearLayers();
    markerGroup.clearLayers();
    markerById = {};

    /* --- route lines --- */
    const daysToDraw = state.day === "all" ? [1, 2, 3, 4] : [Number(state.day)];
    daysToDraw.forEach((d) => {
      const r = ROUTES["d" + d];
      if (!r || !r.line) return;
      const active = state.day !== "all";
      L.polyline(r.line, {
        color: DAY_COLOR[d],
        weight: active ? 5 : 3.6,
        opacity: active ? 0.95 : 0.78,
        lineJoin: "round",
        lineCap: "round",
        className: "route-line",
      }).addTo(routeGroup)
        .bindTooltip(`D${d} · ${fmt(r.km)} km · ${Math.round(r.min)} 分`, { sticky: true });
    });

    /* --- markers --- */
    const seq = visibleSequence();
    seq.forEach((s) => {
      const p = POI_BY_ID[s.id];
      const color = DAY_COLOR[s.day];
      const icon = L.divIcon({
        className: "mk-wrap",
        html: markerHtml(s.num, color, !p.exact),
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        popupAnchor: [0, -14],
      });
      const mk = L.marker([p.lat, p.lon], { icon, title: p.name, riseOnHover: true })
        .addTo(markerGroup);
      mk.bindPopup(popupHtml(p, s));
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

  function popupHtml(p, s) {
    return `<div class="pop">
      <p class="pop-e">D${s.day} · ${esc(CAT_LABEL[p.cat] || "")} · 第 ${s.num} 站</p>
      <p class="pop-t">${esc(p.name)}</p>
      <p class="pop-n">${esc(p.note || "")}</p>
      <p class="pop-meta">
        <span><b>${p.lat.toFixed(4)}</b>, <b>${p.lon.toFixed(4)}</b></span>
        <span>${p.exact ? "OSM 精确位置" : "街区级估算位置"}</span>
      </p>
    </div>`;
  }

  function renderPoiList(seq) {
    const ol = $("#poiList");
    ol.innerHTML = "";
    if (!seq.length) {
      ol.innerHTML = `<li class="poi-item" style="cursor:default"><span></span>
        <div class="poi-main"><div class="poi-name">当前筛选下没有站点</div></div></li>`;
      return;
    }
    seq.forEach((s) => {
      const p = POI_BY_ID[s.id];
      const li = el("li", "poi-item");
      li.dataset.poi = p.id;
      li.innerHTML = `
        <span class="poi-badge${p.exact ? "" : " is-approx"}" style="--pc:${DAY_COLOR[s.day]}">${s.num}</span>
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
    const lg = $("#legend");
    const days = state.day === "all" ? [1, 2, 3, 4] : [Number(state.day)];
    lg.innerHTML = days.map((d) => {
      const r = ROUTES["d" + d];
      const km = r ? fmt(r.km) : "—";
      return `<span class="legend-item">
        <span class="legend-swatch" style="background:${DAY_COLOR[d]}"></span>
        D${d} · ${km} km
      </span>`;
    }).join("") + `<span class="legend-item">
        <span class="legend-swatch dash" style="color:var(--ink-3)"></span>虚线圆圈 = 位置为街区级估算
      </span>`;
  }

  function fitBounds() {
    const pts = [];
    Object.keys(markerById).forEach((id) => {
      pts.push([POI_BY_ID[id].lat, POI_BY_ID[id].lon]);
    });
    if (!pts.length) return;
    if (pts.length === 1) {
      map.setView(pts[0], 13);
      return;
    }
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
    if (!p || !map) return;
    document.getElementById("map").scrollIntoView({ behavior: "smooth", block: "center" });
    map.flyTo([p.lat, p.lon], 14, { duration: 0.8 });
    setActivePoi(id, true);
    const rec = markerById[id];
    if (rec) setTimeout(() => rec.marker.openPopup(), 850);
  }

  function initMapControls() {
    $$(".dbtn").forEach((b) => {
      b.addEventListener("click", () => {
        $$(".dbtn").forEach((x) => x.classList.remove("is-on"));
        b.classList.add("is-on");
        state.day = b.dataset.day;
        renderMap(true);
      });
    });
    $$(".cbtn").forEach((b) => {
      b.addEventListener("click", () => {
        const cat = b.dataset.cat;
        if (state.cats.has(cat) && state.cats.size > 1) {
          state.cats.delete(cat);
          b.classList.remove("is-on");
        } else {
          state.cats.add(cat);
          b.classList.add("is-on");
        }
        renderMap(false);
      });
    });
    $("#fitBtn").addEventListener("click", fitBounds);
    $("#baseSel").addEventListener("change", (e) => {
      state.base = e.target.value;
      const cfg = BASES[state.base];
      map.removeLayer(tileLayer);
      tileLayer = L.tileLayer(cfg.url, Object.assign({ attribution: cfg.attr }, cfg.opts)).addTo(map);
      tileLayer.bringToBack();
    });
  }

  /* ======================================================================
     DRIVE SUMMARY
     ====================================================================== */
  (function renderDrive() {
    const wrap = $("#driveGrid");
    let totPlan = 0, totOsrm = 0;
    wrap.innerHTML = D.days.map((d) => {
      const r = ROUTES["d" + d.id] || {};
      totPlan += d.drive.planKm;
      totOsrm += r.km || 0;
      const delta = r.km ? ((r.km - d.drive.planKm) / d.drive.planKm) * 100 : 0;
      const cls = Math.abs(delta) <= 12 ? "ok" : "off";
      return `<div class="drive-card" style="--dc:${dayColor(d.id)}">
        <h4>Day ${d.id} · ${esc(d.date)}</h4>
        <p class="dc-d">${esc(d.wd)} · ${esc(d.title)}</p>
        <p class="dc-n">${r.km ? fmt(r.km) : "—"}<small>km</small></p>
        <p class="dc-plan">计划 ${fmt0(d.drive.planKm)} km · ${esc(d.drive.planMin)}</p>
        <p class="dc-delta ${cls}">${delta >= 0 ? "+" : ""}${fmt(delta, 0)}% vs 计划 · ${r.min ? Math.round(r.min) : "—"} 分钟</p>
      </div>`;
    }).join("") + `<div class="drive-card" style="--dc:var(--ink)">
        <h4>全程合计</h4>
        <p class="dc-d">4 天 · 不含停留</p>
        <p class="dc-n">${fmt(totOsrm)}<small>km</small></p>
        <p class="dc-plan">原文约 820 km · 9 时 20 分（分段合计 ${fmt0(totPlan)} km）</p>
        <p class="dc-delta ok">${totOsrm ? ((totOsrm - 820) / 820 * 100 >= 0 ? "+" : "") + fmt((totOsrm - 820) / 820 * 100, 0) : "—"}% vs 原文 820 km</p>
      </div>`;

    $("#driveNote").textContent =
      "计划值来自 Google Maps 路线实测（2026-12-05 查询，不含停留）；实测值由本项目调用 OSRM 在 OpenStreetMap 路网上实时计算，"
      + "刷新页面即为当次请求结果，不含交通与停留。OSRM 的时长估算普遍长于 Google 的实时路况，"
      + "因此以计划值为准，实测值用于核对坐标与路网是否吻合。";
  })();

  function dayColor(id) { return DAY_COLOR[id] || "#5a6b7a"; }

  /* ======================================================================
     DAY TABS + TIMELINE
     ====================================================================== */
  function renderDayTabs() {
    $("#dayTabs").innerHTML = D.days.map((d) => `
      <button class="day-tab${d.id === 1 ? " is-on" : ""}" data-day="${d.id}"
        style="--dt:${dayColor(d.id)}" type="button">
        <span class="dt-d">${esc(d.date)} ${esc(d.wd)}</span>
        <span class="dt-t">${esc(d.title)}</span>
        <span class="dt-k">${fmt0(d.drive.planKm)} km · ${esc(d.drive.planShort)}</span>
      </button>`).join("");

    $$(".day-tab").forEach((b) => b.addEventListener("click", () => {
      $$(".day-tab").forEach((x) => x.classList.remove("is-on"));
      b.classList.add("is-on");
      renderDay(Number(b.dataset.day));
    }));
    renderDay(1);
  }

  function costCell(cost) {
    if (cost === "0") return "免费";
    return esc(cost);
  }

  function renderDay(id) {
    const d = D.days.find((x) => x.id === id);
    const rows = D.timeline[id] || [];
    const r = ROUTES["d" + id] || {};
    const panel = $("#dayPanel");
    panel.innerHTML = `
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
          <div class="tl-a">${esc(t.act)}
            <span class="tl-place">${esc(t.place)}</span></div>
          <div class="tl-d">停留 ${esc(t.stay)}<br>驾车 ${esc(t.drive)}</div>
          <div class="tl-c">${costCell(t.cost)}</div>
          ${t.poi ? `<button class="tl-map" data-poi="${esc(t.poi)}" type="button">地图 ↗</button>` : "<span></span>"}
        </li>`).join("")}
      </ul>`;

    $$(".tl-map", panel).forEach((b) => b.addEventListener("click", () => {
      const pid = b.dataset.poi;
      // make sure the POI is visible under current filters before flying to it
      const p = POI_BY_ID[pid];
      if (p && !state.cats.has(p.cat)) {
        state.cats.add(p.cat);
        $$(".cbtn").forEach((x) => { if (x.dataset.cat === p.cat) x.classList.add("is-on"); });
        renderMap(false);
      }
      focusPoi(pid);
    }));
  }

  /* ======================================================================
     GENERIC TABLES
     ====================================================================== */
  function buildTable(tableEl, head, rows, opts = {}) {
    const thead = `<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${rows.map((r) => {
      const cells = Array.isArray(r) ? r : r.cells;
      return `<tr${r.cls ? ` class="${r.cls}"` : ""}${r.attrs || ""}>${cells.map((c, i) =>
        `<td${i === 0 && opts.firstBold ? ' class="route-hl"' : ""}>${c}</td>`).join("")}</tr>`;
    }).join("")}</tbody>`;
    tableEl.innerHTML = thead + tbody;
  }

  /* route compare */
  (function () {
    const t = $("#routeTbl");
    t.innerHTML = `<thead><tr>${D.routeCompareHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${D.routeCompare.map((r, i) => {
        const isLast = i === D.routeCompare.length - 1;
        return `<tr>${r.map((c, j) => {
          let cls = "";
          if (j === 0) cls = "route-hl";
          if (j === 1) cls = "col-a";
          if (j > 0 && j !== 1) cls = "col-alt";
          if (isLast && j === 1) return `<td class="ok-cell"><strong>${esc(c)}</strong></td>`;
          if (isLast && j === 3) return `<td class="no-cell">${esc(c)}</td>`;
          return `<td class="${cls}">${esc(c)}</td>`;
        }).join("")}</tr>`;
      }).join("")}</tbody>`;
    $("#routeNotes").innerHTML = D.routeNotes.map((n) => `<li>${esc(n)}</li>`).join("");
  })();

  /* food */
  (function () {
    const t = $("#foodTbl");
    t.innerHTML = `<thead><tr>${D.foodHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${D.food.map((r) => {
        const cls = r[6] === "alt" ? "alt-row" : "";
        return `<tr class="${cls}">${r.slice(0, 6).map((c, i) =>
          `<td${i === 3 ? ' class="num"' : ""}>${esc(c)}</td>`).join("")}</tr>`;
      }).join("")}</tbody>`;
    $("#foodNotes").innerHTML = D.foodNotes.map((n) => `<li>${esc(n)}</li>`).join("");
  })();

  /* boats */
  (function () {
    const t = $("#boatTbl");
    t.innerHTML = `<thead><tr>${D.boatHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${D.boats.map((b) => `<tr>
        <td class="rank-cell">${esc(b.rank)}</td>
        <td>${esc(b.op)}</td>
        <td class="num">${esc(b.pp)}</td>
        <td class="num">${esc(b.total)}</td>
        <td>${esc(b.time)}</td>
        <td>${esc(b.inc)}</td>
        <td>${esc(b.contact)}</td>
        <td>${esc(b.status)}</td>
      </tr>`).join("")}</tbody>`;
    $("#mustAsk").innerHTML = D.mustAsk.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#boatNotes").innerHTML = D.boatNotes.map((n) => `<li>${esc(n)}</li>`).join("");
    $("#waText").textContent = D.whatsapp;
  })();

  /* copy WhatsApp */
  (function () {
    const btn = $("#copyWa");
    btn.addEventListener("click", async () => {
      const txt = D.whatsapp;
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

  /* cars */
  (function () {
    const t = $("#carTbl");
    t.innerHTML = `<thead><tr>${D.carHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${D.cars.map((c) => `<tr${c.best ? ' class="is-best-row"' : ""}>
        <td>${c.best ? "★ " : ""}${esc(c.plan)}</td>
        <td>${esc(c.model)}</td>
        <td class="num"><strong>${esc(c.total)}</strong></td>
        <td>${esc(c.ins)}</td>
        <td>${esc(c.dep)}</td>
        <td>${esc(c.note)}</td>
      </tr>`).join("")}</tbody>`;
    $("#carNotes").innerHTML = D.carNotes.map((n) => `<li>${esc(n)}</li>`).join("");
    $("#licence").innerHTML = D.licence.map((x) => `<li>${esc(x)}</li>`).join("");
  })();

  /* ======================================================================
     HOTELS
     ====================================================================== */
  (function () {
    $("#hotelNote").textContent = D.hotelNote;
    $("#hotelMethod").textContent = D.hotelMethod;
    const wrap = $("#hotelBlocks");
    wrap.innerHTML = D.hotels.map((blk) => `
      <div class="hotel-block">
        <h3 class="hotel-city">${esc(blk.city)}</h3>
        <div class="hotel-cards">
          ${blk.rows.map((h) => `<article class="hcard${h.tag === "激进版" ? " is-best" : ""}">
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
        <p class="excluded">${esc(blk.excluded)}</p>
      </div>`).join("");
  })();

  /* ======================================================================
     BUDGET
     ====================================================================== */
  let budMode = "lean";
  const BUD_COLORS = ["#c2603a", "#c98a1c", "#0f8a72", "#1f7a8c", "#7a5ea8", "#b2792a", "#5a6b7a"];
  const COLOR_BY_ITEM = {
    "住宿 3 晚": "#7a5ea8",
    "租车及基础保险": "#c2603a",
    "燃油": "#c98a1c",
    "停车": "#5a6b7a",
    "餐饮": "#b2792a",
    "海豚观赏 + 浮潜": "#0f8a72",
    "Wadi Shab 渡船": "#1f7a8c",
    "山羊市场 / Misfat / Bimmah": "#8a8172",
    "其他必要开支（过路费等）": "#5a6b7a",
  };

  function renderBudget() {
    const key = budMode;
    const isLean = key === "lean";
    const total = isLean ? D.budgetTotal.lean : D.budgetTotal.comf;
    const per = isLean ? D.budgetPerPerson.lean : D.budgetPerPerson.comf;
    const sub = isLean ? D.budgetSubtotal.lean : D.budgetSubtotal.comf;
    const res = isLean ? D.budgetReserve.lean : D.budgetReserve.comf;
    const over = total - D.budgetTarget;

    $("#budSummary").innerHTML = `
      <div class="bs"><span class="bs-k">两人总计</span>
        <span class="bs-v">${fmt(total)}<small>AED</small></span></div>
      <div class="bs"><span class="bs-k">每人</span>
        <span class="bs-v">${fmt(per)}<small>AED</small></span></div>
      <div class="bs"><span class="bs-k">目标 AED ${fmt0(D.budgetTarget)}</span>
        <span class="bs-v ${over > 0 ? "over" : ""}">${over > 0 ? "+" : ""}${fmt(over)}<small>AED</small></span></div>`;

    const vals = D.budget.map((b) => ({ item: b.item, v: isLean ? b.lean : b.comf }));
    const max = Math.max.apply(null, vals.map((x) => x.v)) || 1;
    $("#budBars").innerHTML = vals.slice().sort((a, b) => b.v - a.v).map((x) => `
      <div class="bar-row${x.v === 0 ? " is-zero" : ""}">
        <span class="bar-lab" title="${esc(x.item)}">${esc(x.item)}</span>
        <span class="bar-track"><span class="bar-fill"
          style="--bc:${COLOR_BY_ITEM[x.item] || BUD_COLORS[0]};width:${Math.max(1.5, (x.v / max) * 100)}%"></span></span>
        <span class="bar-val">${x.v === 0 ? "0" : fmt(x.v)}</span>
      </div>`).join("");

    const t = $("#budTbl");
    t.innerHTML = `<thead><tr>${D.budgetHead.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${D.budget.map((b) => `<tr>
        <td class="route-hl">${esc(b.item)}</td>
        <td class="num">${b.lean === 0 ? "0" : fmt(b.lean)}${b.note ? `<br><span style="font-size:11.5px;color:var(--ink-3)">${esc(b.note)}</span>` : ""}</td>
        <td class="num">${b.comf === 0 ? "0" : fmt(b.comf)}</td>
        <td>${esc(b.basis)}</td>
      </tr>`).join("")}</tbody>
      <tfoot>
        <tr><td>小计</td><td class="num">${fmt(sub)}</td><td class="num">${fmt(D.budgetSubtotal.comf)}</td><td></td></tr>
        <tr><td>应急备用金（5%）</td><td class="num">${fmt(res)}</td><td class="num">${fmt(D.budgetReserve.comf)}</td><td></td></tr>
        <tr class="total"><td>两人总支出</td><td class="num">${fmt(D.budgetTotal.lean)}</td><td class="num">${fmt(D.budgetTotal.comf)}</td><td></td></tr>
        <tr class="per"><td>每人成本</td><td class="num">${fmt(D.budgetPerPerson.lean)}</td><td class="num">${fmt(D.budgetPerPerson.comf)}</td><td></td></tr>
      </tfoot>`;
  }

  (function initBudget() {
    $$(".seg-btn").forEach((b) => b.addEventListener("click", () => {
      $$(".seg-btn").forEach((x) => x.classList.remove("is-on"));
      b.classList.add("is-on");
      budMode = b.dataset.mode;
      renderBudget();
    }));
    renderBudget();
    $("#budNotes").innerHTML = D.budgetNotes.map((n) => `<li>${esc(n)}</li>`).join("");
  })();

  /* ======================================================================
     PHOTO
     ====================================================================== */
  (function () {
    $("#photoIntro").textContent = D.photoIntro;
    $("#photoGrid").innerHTML = D.photo.map((p) => `
      <article class="pcard">
        <div class="pcard-top">
          <h3>${esc(p.name)}</h3>
          <span class="p-when">${esc(p.when)}</span>
        </div>
        <dl>
          <div><dt>光线</dt><dd>${esc(p.light)}</dd></div>
          <div><dt>机位</dt><dd>${esc(p.spot)}</dd></div>
          <div><dt>构图</dt><dd>${esc(p.comp)}</dd></div>
          <div><dt>独特主体</dt><dd>${esc(p.subject)}</dd></div>
          <div><dt>限制与安全</dt><dd class="safety">${esc(p.safety)}</dd></div>
        </dl>
        <div class="p-foot">
          <button data-poi="${esc(p.poi)}" type="button">在地图上看 ↗</button>
        </div>
      </article>`).join("");
    $$("#photoGrid button").forEach((b) => b.addEventListener("click", () => focusPoi(b.dataset.poi)));
  })();

  /* ======================================================================
     CHECKLIST
     ====================================================================== */
  const CK_KEY = "oman-checklist-v1";
  let ckState = {};
  try { ckState = JSON.parse(localStorage.getItem(CK_KEY) || "{}") || {}; } catch (e) { ckState = {}; }

  function saveCk() {
    try { localStorage.setItem(CK_KEY, JSON.stringify(ckState)); } catch (e) { /* ignore */ }
  }

  function updateProgress() {
    const all = $$("#checkBlocks input[type=checkbox]");
    const done = all.filter((i) => i.checked).length;
    const pct = all.length ? (done / all.length) * 100 : 0;
    $("#progFill").style.width = pct + "%";
    $("#progLabel").textContent = `${done} / ${all.length} 项已完成`;
  }

  (function initChecklist() {
    $("#bookingPriority").textContent = D.bookingPriority;
    const wrap = $("#checkBlocks");
    wrap.innerHTML = D.checklist.map((g) => `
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

    /* The <label> wraps the input, so the browser already forwards a click on
       anywhere in the row to the checkbox. Listen for `change` only — a manual
       toggle here as well would cancel the native one out. */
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

    const t = $("#dlTbl");
    t.innerHTML = `<thead><tr><th>日期</th><th>事项</th></tr></thead>
      <tbody>${D.deadlines.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</tbody>`;
    $("#dlWarn").textContent = D.deadlineWarn;
  })();

  /* ======================================================================
     LIMITS / SOURCES
     ====================================================================== */
  (function () {
    $("#mustConfirm").textContent = D.limits.mustConfirm;
    $("#limitsList").innerHTML = D.limits.research.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#assumeList").innerHTML = D.limits.assumptions.map((x) => `<li>${esc(x)}</li>`).join("");
    $("#daylightList").innerHTML = D.daylight.map((x) => `<li>${esc(x)}</li>`).join("");

    const t = $("#confTbl");
    t.innerHTML = `<thead><tr><th>信息类别</th><th>包含的内容</th></tr></thead>
      <tbody>${D.confidence.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</tbody>`;

    $("#srcList").innerHTML = D.sources.map((s) => `<li><b>${esc(s[0])}</b><span>${esc(s[1])}</span></li>`).join("");
  })();

  /* ======================================================================
     SCROLL REVEAL
     ====================================================================== */
  (function reveal() {
    if (!("IntersectionObserver" in window)) return;
    const secs = $$("main > section");
    secs.forEach((s) => s.classList.add("js-reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
    secs.forEach((s) => io.observe(s));
    // anything already in view on load shows immediately
    requestAnimationFrame(() => {
      secs.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top < window.innerHeight) s.classList.add("in");
      });
    });
  })();

  /* ======================================================================
     BOOT
     ====================================================================== */
  renderDayTabs();
  initMapControls();
  initMap();

  // re-fit on resize (debounced)
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (map) map.invalidateSize(); }, 220);
  });

  // deep-link: #map?poi=wadi_shab
  (function deepLink() {
    const m = /poi=([\w-]+)/.exec(location.hash || "");
    if (m && POI_BY_ID[m[1]]) setTimeout(() => focusPoi(m[1]), 600);
  })();
})();
