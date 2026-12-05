# 阿曼 4 天 3 晚自驾 · 2026 年 12 月 17–20 日

一份把行程、预算和**真实路网地图**放在同一个页面里的自驾计划：

**尼兹瓦 1 晚 → 马斯喀特 Al Khuwair 2 晚**，全程铺装路，标准轿车，无需四驱。
两人合计约 **AED 1,500**（激进版，含 5% 应急金），总驾驶 **约 807 km / 11 小时**。

> 网页：<https://yukun-wen.github.io/oman-4d3n/>

![地图与每日驾驶摘要](docs/preview-map.png)

<details>
<summary>首屏</summary>

![首屏](docs/preview-hero.png)

</details>

---

## 页面内容

| 板块 | 说明 |
|---|---|
| 结论速览 | AED 1,060 目标与现实的差距、三项刚性成本、需备押金 |
| 地图 | Leaflet + 4 天驾车路线（OSRM 实算几何）+ 14 个停靠点，可按日期与类别筛选 |
| 逐日行程 | 路线 A 的逐小时安排、停留时长、驾车距离、两人费用 |
| 方案比较 | 路线 A（08:00 船）/ A2（10:00 船）/ B（住 Tiwi） |
| 住宿 | 尼兹瓦 3 家 + 马斯喀特 3 家的含税实价、清洁分、评论关键词扫描 |
| 餐饮 | 13 条含评分、营业时间与两人估价 |
| 海豚船 | 6 家运营商比价 + 可直接发送的 WhatsApp 询价模板 |
| 预算 | 激进版 / 舒适版一键切换，含分项条形图与依据 |
| 摄影 | 5 个机位的光线、构图与安全提示 |
| 预订清单 | 可勾选并本地保存的 12 项待办 + 4 个取消截止日期 |

深浅两套主题、响应式布局、打印样式；勾选状态与主题偏好存在浏览器 localStorage。

## 地图数据是怎么来的

页面里的每条线、每个点都有可追溯的来源，不靠手绘：

1. **点位坐标** — 用 [Nominatim](https://nominatim.openstreetmap.org/)、
   [Photon](https://photon.komoot.io/) 与 OSM 对象检索逐个解析。
   - `assets/data.js` 中 `exact: true` 的 9 个点直接匹配到 OSM 对象（机场、尼兹瓦集市、
     Misfat、Muscat International Hotel、Bait Al Mandi、Karak Tea、码头、Bimmah、Wadi Shab）。
   - `exact: false` 的 5 个点是餐厅/客栈，OSM 无收录，按原文描述定位到街区级，
     地图上以**虚线圆圈**标记，不做精确暗示。
2. **路线几何** — `scripts/build_routes.py` 逐日调用
   [OSRM](https://project-osrm.org/)（OSM 路网）取真实道路几何，Douglas–Peucker 抽稀到
   ~1000 个点，输出 `assets/routes.js`。
3. **交叉验证** — 脚本把 OSRM 距离与原文 Google Maps 实测值逐段比对：

| 分段 | OSRM | 原文 | 差异 |
|---|---|---|---|
| 酒店 → 码头（经 Karak Tea） | 26.7 km | 26 km | +3% |
| 码头 → Bimmah | 133.2 km | 134 km | −1% |
| Bimmah → Wadi Shab | 31.3 km | 31.5 km | −1% |
| Wadi Shab → Quriyat | 66.8 km | 70 km | −4% |
| Quriyat → 酒店 | 106.2 km | 97 km | +9% |
| 酒店 → 机场 | 19.8 km | 19 km | +4% |
| **全程** | **806.8 km** | **约 820 km** | **−1.6%** |

误差都在 10% 以内，说明坐标与路网选取是正确的；OSRM 的**时长**估算普遍长于
Google 的实时路况（806.8 km / 11.0 h vs 9 h 20 min），所以页面以原文计划值为准，
OSRM 值仅作核对。

## 目录结构

```
.
├── index.html              页面
├── assets/
│   ├── styles.css          样式（含深色主题、响应式、打印）
│   ├── data.js             行程内容（唯一内容来源）
│   ├── app.js              渲染与地图交互
│   └── routes.js           生成的驾车几何（window.__ROUTES__）
├── data/
│   ├── pois.json           14 个点位坐标与精度标记
│   └── geocoded.json       Nominatim 解析原始返回（含 display_name）
└── scripts/
    ├── geocode.py          Nominatim 批量解析
    ├── geocode_photon.py   Photon 补充解析（Nominatim 未收录的锚点）
    ├── build_routes.py     OSRM 路线生成 + 与原文距离交叉验证
    └── shot.mjs            无依赖 CDP 截图/错误检查（自用 QA）
```

## 本地运行

页面是纯静态的，直接双击 `index.html` 即可（Leaflet 走 CDN，需要联网取瓦片）。
若想用本地服务器：

```bash
python -m http.server 8000
# 打开 http://127.0.0.1:8000
```

重新生成路线几何（需要联网，OSRM 公共实例限速）：

```bash
python scripts/build_routes.py
```

## 数据可信度

| 类别 | 内容 |
|---|---|
| 已核实 | 全部住宿与租车价格（2026-12-05 按指定日期实查 Booking.com / DiscoverCars） |
| 近期参考 | Wadi Shab 渡船 OMR 1/人往返；2026 年 12 月 M91 油价 OMR 0.229/L |
| 已广告未确认 | 所有海豚船时段与价格，尤其 Ahlan Arabia 的 08:00 时段 |
| 未核实估算 | 餐饮价格、油耗、标「约」的短途分段 |
| 需直接确认 | 12/19 08:00 是否有拼团海豚+浮潜船——这一项决定走 A 还是 A2 |

## 声明

行程与价格摘自 `阿曼4天3晚自驾行程（2026）.docx`（2026-12-05 编制）。
价格与库存随时变动，出行前请复核。地图瓦片 © Esri / OpenStreetMap 贡献者，
路线几何 © OSRM（ODbL），点位坐标 © OpenStreetMap 贡献者（ODbL）。
