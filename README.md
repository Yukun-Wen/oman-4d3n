# 阿曼 4 天 3 晚自驾 · 2026 年 12 月 17–20 日 · 路线 E

一份把行程、预算、**真实路网地图**和**沿途实景照片**放在同一个页面里的自驾计划。

**迪拜（Al Khanjry 大巴）→ 马斯喀特机场取车 → 尼兹瓦 1 晚 → 马斯喀特 2 晚 → 东海岸山路 → 还车。**
全程铺装路，标准轿车，无需四驱。阿曼境内两人约 **AED 1,354**（含 5% 应急金）；
加长途大巴、离境费与机场打车，全程约 **AED 1,700**（每人约 850）。

> 网页：<https://yukun-wen.github.io/oman-4d3n/>

![地图与每日驾驶摘要](docs/preview-map.png)

<details>
<summary>更多截图：首屏 / 大巴段 / 沿途画面</summary>

![首屏](docs/preview-hero.png)
![迪拜 → 马斯喀特大巴段](docs/preview-bus.png)
![沿途画面](docs/preview-gallery.png)

</details>

---

## 页面内容

| 板块 | 说明 |
|---|---|
| 结论速览 | 超预算 AED 294 的实际数字、第一要务、已放弃的点 |
| 长途大巴 | 迪拜 Deira → 马斯喀特 Ruwi 的独立小地图（OSRM 实算 428 km）+ 上车点、时刻、票价、订票渠道 |
| 地图 | Leaflet + 4 天驾车路线（OSRM 实算几何）+ **18 个标注点**，按日期与类别筛选，缩放自适应地名标注，弹窗带照片 |
| 沿途画面 | 12 张 Wikimedia Commons 实景照片，按行程顺序，逐张署名与许可链接 |
| 逐日行程 | 逐小时安排、停留时长、驾车距离、两人费用；切换日期会同步切换地图 |
| 方案比较 | 路线 E / D / 202 路 / 火车+大巴 / 飞机 / Ras Al Jinz / 穆桑代姆 |
| 住宿 | Booking.com 指定日期实价、清洁分、评论关键词扫描 |
| 餐饮 | 11 条含两人估价，合计 AED 255 |
| 海豚船 | 4 家比价 + 可直接发送的 WhatsApp 模板 |
| 预算 | 境内明细 + 进出阿曼的固定开销，含分项条形图 |
| 摄影 | 5 个机位的光线、构图与安全提示，配对应照片 |
| 预订清单 | 可勾选并本地保存的 11 项待办 + 4 个截止日期 |
| 未解决事项 | 7 条尚未核实的事项、影响与确认方式 |

深浅两套主题、响应式布局、打印样式；勾选状态与主题偏好存在浏览器 localStorage。

## 地图数据是怎么来的

页面里的每条线、每个点都有可追溯来源：

1. **点位坐标** — Nominatim / Photon / Overpass 逐个解析，18 个点里 **12 个直接匹配到 OSM 对象**
   （机场、Ruwi 大巴站、尼兹瓦集市、Misfat、Muscat International Hotel、马特拉堡垒、
   Fish House、码头、Bandar Jissah 观景台、Qantab 海滩、尼兹瓦堡…）。
   其余 6 个（餐厅、客栈、Yiti 观景台）OSM 无收录，按原文描述定位到街区级，
   地图上以**虚线圆圈**标记，不做精确暗示。
2. **路线几何** — `scripts/build_routes.py` 逐日调用 [OSRM](https://project-osrm.org/)
   取真实道路几何，Douglas–Peucker 抽稀，输出 `assets/routes.js`。
   迪拜 → 马斯喀特的大巴段单独计算，画在它自己的小图上。
3. **交叉验证** — 把 OSRM 距离和原文的 Google Maps 实测逐段比对：

| 分段 | OSRM | 原文 | 差异 |
|---|---|---|---|
| 机场 → 尼兹瓦 | 158.6 km | 约 150 km | +6% |
| 尼兹瓦 → Misfat | 53.1 km | 约 57 km | −7% |
| Misfat → Firq | 64.7 km | 约 61 km | +6% |
| Firq → 酒店 | 146.4 km | 161 km | −9% |
| 酒店 → 马特拉堡垒 | 17.0 km | 约 20 km | −15% |
| 马特拉 → Ruwi | 7.7 km | 约 5 km | +54% |
| Ruwi → 酒店 | 16.9 km | 约 18 km | −6% |
| 酒店 → 码头 | 23.6 km | 26 km | −9% |
| 码头 → Bandar Jissah 观景台 | 12.0 km | 约 8 km | +50% |
| 观景台 → Qantab | 6.4 km | 约 5 km | +28% |
| Qantab → Yiti | 10.8 km | 约 10 km | +8% |
| Yiti → Al Ghubra | 36.6 km | 约 45 km | −19% |
| 酒店 → 机场 | 19.8 km | 19 km | +4% |
| **自驾合计** | **578 km** | **约 600 km** | **−4%** |
| 迪拜 → Ruwi（大巴） | 427.9 km | 约 450 km | −5% |

差值大的几段都是 5–8 km 的市内短途（单行道绕行、估算取整），总里程对得上，
说明坐标与路网选取是正确的。OSRM 的**时长**估算普遍长于 Google 的实时路况
（578 km / 8.8 h vs 原文 9 h 左右），所以页面以原文计划值为准，OSRM 值仅作核对。

### 地图标注的显示规则

18 个点在区域级视图里会挤成一团，所以标注按缩放分级显示
（`assets/app.js` 里的 `labelTip`）：

| 缩放 | 显示 |
|---|---|
| < 10（全程视图） | 只显示编号圆圈，左侧列表给出完整顺序 |
| ≥ 10（选任一天后） | 景点 / 住宿 / 出海 / 机场 / 大巴的名称 |
| ≥ 12（放大到街区） | 加上餐饮与住宿 |

点左侧任意条目或时间轴上的「地图 ↗」，地图会飞过去并打开带照片的弹窗。

## 照片

12 张全部来自 [Wikimedia Commons](https://commons.wikimedia.org)，按各自许可使用。
`scripts/fetch_images.py` 负责检索，`scripts/prepare_images.py` 负责下载、
按统一画幅裁切、生成 1280px 与 640px 两档，并把作者与许可写进
`assets/img/credits.json`，页面里逐张显示。

| 图 | 作者 | 许可 |
|---|---|---|
| 尼兹瓦山羊市场 | Andries Oudshoorn | CC BY-SA 2.0 |
| 尼兹瓦集市拱廊 | Dr. Thomas Liptak | CC BY-SA 4.0 |
| 尼兹瓦堡 | Dr. Thomas Liptak | CC BY-SA 4.0 |
| Misfat Al Abriyeen | Christoph Strässler | CC BY-SA 2.0 |
| 马特拉堡垒 | yeowatzup | CC BY 2.0 |
| 马特拉滨海大道 | Muiad123 | CC BY-SA 4.0 |
| 马特拉老集市 | Shawn Stephens | CC BY 2.0 |
| 阿曼湾海豚 | Philipp Weigell | CC BY 3.0 |
| Al Bustan 海岸 | Christoph Strässler | CC BY-SA 2.0 |
| Bandar Jissah | dronepicr | CC BY 2.0 |
| Qantab 渔村 | Allan Henderson | CC BY 2.0 |
| 阿曼海岸（Yiti 通用图） | A1000 | CC0 |

> Yiti 观景台没有合适的自由许可照片，图中用的是 CC0 的阿曼海岸通用照片，
> 页面与 README 都明确标注了这一点，不冒充实拍。

## 目录结构

```
.
├── index.html              页面
├── assets/
│   ├── styles.css          样式（深色主题、响应式、打印）
│   ├── data.js             行程内容（唯一内容来源）
│   ├── app.js              渲染、地图交互与标注规则
│   ├── routes.js           生成的驾车几何（window.__ROUTES__，含大巴段）
│   └── img/                12 张照片（1280px + 640px）+ credits.json
├── data/
│   ├── pois.json           19 个点位坐标与精度标记（含迪拜上车点）
│   └── geocoded.json       早期 Nominatim 原始返回
└── scripts/
    ├── geocode_route_e.py      路线 E 点位解析（Photon + Nominatim）
    ├── geocode_route_e2.py     未命中点位的补充解析
    ├── fetch_images.py         Commons 图片检索
    ├── fetch_images2.py        补充检索（带 429 退避）
    ├── prepare_images.py       下载、裁切、生成两档尺寸与署名清单
    ├── build_routes.py         OSRM 路线生成 + 与原文距离交叉验证
    └── shot.mjs                无依赖 CDP 截图 / 交互断言（自用 QA）
```

## 本地运行

纯静态页面，直接双击 `index.html` 即可（Leaflet 走 CDN，需要联网取瓦片）。
也可以起本地服务器：

```bash
python -m http.server 8000   # 打开 http://127.0.0.1:8000
```

重新生成路线几何（需要联网，OSRM 公共实例限速）：

```bash
python scripts/build_routes.py
```

## 数据可信度

| 类别 | 内容 |
|---|---|
| 已核实 | 全部住宿与租车价格（2026-12-05 实查 Booking.com / DiscoverCars）；马特拉堡垒 OMR 3/人；阿联酋离境费 AED 35/人 |
| 2026 年第三方资料 | Al Khanjry 上下车点、发车时刻（07:00 / 15:00 / 21:00）、票价；Mwasalat 203 路时刻 |
| 已广告但未确认 | 海豚船 12/19 10:00 班次与 OMR 10/人 的价格 |
| 未核实估算 | 餐饮菜价、油耗、机场—尼兹瓦车程、Ruwi—机场打车费 |
| 需直接确认 | 大巴班次与下车点、租车柜台营业时间、海豚船班次 |

## 声明

行程与价格摘自 `阿曼4天3晚自驾行程（2026年12月17–20日）(1).docx`（路线 E 最终版，2026-12-05）。
价格与库存随时变动，出行前请复核。
底图 © Esri / OpenStreetMap 贡献者；路线几何 © OSRM（ODbL）；点位坐标 © OpenStreetMap 贡献者（ODbL）；
照片 © 上表各作者，按各自 Creative Commons 许可使用。
