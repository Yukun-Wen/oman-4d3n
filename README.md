# 阿曼 4 天 3 晚自驾 · 2026 年 12 月 17–20 日 · 两套方案

同一趟阿曼行程，做了两版，**首页就能切换**：

| | 方案 A · 去尼兹瓦 | 方案 B · 不去尼兹瓦 |
|---|---|---|
| 关键词 | 山羊市场 + 老城集市 + 堡垒日落 | 渔村 + 蓝眼泪 + 城市日落 |
| 自驾 | 466 km | 237 km（原文约 210） |
| 阿曼境内 | AED 1,332 / 两人 | AED 1,257 / 两人 |
| 全程（含大巴等） | 约 AED 1,677 / 每人 838 | 约 AED 1,602 / 每人 801 |
| 最长一天 | 12/17：大巴 7 小时 + 自驾 2 小时 | 12/18：十几个短途段，合计 2 小时 45 分 |
| 适合 | 想看看内陆老城和山羊市场、不介意 12/17 长途 | 不想长时间开车、更想看海和渔村 |

两套方案**共用** 12/17 的迪拜大巴、机场租还车、海豚船比价——换方案不用重新查这些。

> **方案 A 的一处改动**：尼兹瓦只保留周五山羊市场，原来那趟进山的 Misfat Al Abriyeen
> （往返 118 km、多花近 3 小时）已从行程里删掉。省下的时间放在尼兹瓦老城的集市与堡垒外墙，
> 12/18 的纯驾驶从约 5 小时压到 2 小时 40 分，自驾总里程从 566 km 降到 466 km，
> 油费少约 AED 22。页面里已经按新里程重算了预算（境内 AED 1,332 / 全程 1,677）。

> 网页：<https://yukun-wen.github.io/oman-4d3n/>

![方案 A 的地图与每日驾驶摘要](docs/preview-map.png)

<details>
<summary>更多截图：首屏 / 方案选择 / 大巴段 / 方案 B 地图 / 沿途画面</summary>

![首屏与方案切换](docs/preview-hero.png)
![方案选择](docs/preview-choose.png)
![迪拜 → 马斯喀特大巴段](docs/preview-bus.png)
![方案 B 地图](docs/preview-map-b.png)
![沿途画面](docs/preview-gallery.png)

</details>

---

## 页面内容

| 板块 | 说明 |
|---|---|
| 选方案 | 首页两张卡片并排对比：路线、里程、花费、适合谁；点一下整套内容切换，选择记在 localStorage |
| 结论速览 | 该方案的超预算数字、第一要务、已放弃的点 |
| 长途大巴 | 迪拜 Deira → 马斯喀特 Ruwi 的独立小地图（OSRM 实算 428 km）+ 上车点、时刻、票价、订票渠道（两方案共用） |
| 地图 | Leaflet + 4 天驾车路线（OSRM 实算几何）+ 各自 18 / 21 个标注点，按日期与类别筛选，弹窗带照片 |
| 逐日 | 日期 × 去哪 × 住哪 × 路上多久 × 当天花费，下面是逐小时时间轴 |
| 沿途画面 | 方案 A：12 张实景画廊；方案 B 由「景点与拍照」的 13 张卡片承担 |
| 住宿 / 餐饮 / 海豚船 / 租车 / 预算 | 各自的实价、比价与分项条形图 |
| 景点与拍照 | 方案 A：5 个摄影机位；方案 B：13 个景点卡片（推荐词 + 出处 + 机位）＋ iPhone 参数速查表 |
| 预订清单 | 可勾选并本地保存的待办 + 截止日期 |
| 未解决事项 | 尚未核实的事项、影响与确认方式 |

深浅两套主题、响应式布局、打印样式。

## 地图数据是怎么来的

页面里的每条线、每个点都有可追溯来源：

1. **点位坐标** — Nominatim / Photon / Overpass 逐个解析。
   方案 A 的 18 个点里 12 个、方案 B 的 22 个点里 15 个**直接匹配到 OSM 对象**
   （机场、Ruwi 大巴站、尼兹瓦集市、Misfat、马特拉堡垒、鱼市、Sidab、Bandar Khayran、
   Qurum 海滩、瞭望塔、Qantab 海滩…）。
   其余（餐厅、客栈、Yiti 观景台、Gisa Hostel）OSM 无收录，按原文描述定位到街区级，
   地图上以**虚线圆圈**标记，不做精确暗示。
2. **路线几何** — `scripts/build_routes.py` 逐日调用 [OSRM](https://project-osrm.org/)
   取真实道路几何，Douglas–Peucker 抽稀，两套方案 + 大巴段一起输出到 `assets/routes.js`。
3. **交叉验证** — 把 OSRM 距离和原文的 Google Maps 实测逐段比对。

方案 A（去尼兹瓦）：

| 分段 | OSRM | 原文 |
|---|---|---|
| 机场 → 尼兹瓦 | 147.9 km | 约 150 km |
| 尼兹瓦 → Firq | 17.9 km | 约 18 km |
| Firq → 酒店 | 146.2 km | 161 km |
| 酒店 → 马特拉 | 17.1 km | 约 20 km |
| 酒店 → 码头 | 23.6 km | 26 km |
| 码头 → Bandar Jissah | 12.0 km | 约 8 km |
| Qantab → Yiti | 10.9 km | 约 10 km |
| 酒店 → 机场 | 18.6 km | 19 km |
| **自驾合计** | **466 km** | **分段合计 509 km（−8%）** |

方案 B（不去尼兹瓦）：

| 分段 | OSRM | 原文 |
|---|---|---|
| 机场 → 老马斯喀特 | 35.4 km | 约 45 km |
| 老马斯喀特 → 鱼市 | 4.6 km | 约 4 km |
| 老马斯喀特 → Sidab | 3.5 km | 约 1 km |
| 码头 → Bandar Jissah | 12.0 km | 约 10 km |
| Qantab → Bandar Khayran | 22.7 km | 约 15 km |
| Bandar Khayran → Yiti | 12.4 km | 约 10 km |
| 瞭望塔 → Gisa | 38.1 km | 约 40 km |
| **自驾合计** | **237 km** | **约 210 km（+13%）** |
| 迪拜 → Ruwi（大巴） | 427.9 km | 约 450 km |

差值大的几段都是 1–10 km 的市内短途（单行道绕行、估算取整），总里程对得上，
说明坐标与路网选取是正确的。OSRM 的**时长**估算普遍长于 Google 的实时路况，
所以页面以原文计划值为准，OSRM 值仅作核对。

### 名称标注的显示规则

方案 B 有 8 个点在马特拉一带、彼此相距不到 2 公里，区域级视图里标注必然打架，
所以按缩放分级（`assets/app.js` 的 `labelTip`）：

| 缩放 | 显示 |
|---|---|
| < 13 | 只显示编号圆圈；鼠标移到点上显示地名 |
| ≥ 13 | 景点 / 住宿 / 出海 / 机场 / 大巴的名字常驻 |
| ≥ 14 | 加上餐饮 |

左上「名称标注」按钮可以整体关掉。

## 照片

19 张全部来自 [Wikimedia Commons](https://commons.wikimedia.org)，按各自许可使用。
`scripts/fetch_images.py` / `fetch_images_muscat.py` 负责检索，
`prepare_images.py` / `prepare_images2.py` 负责下载、按统一画幅裁切、生成 1280px 与 640px 两档，
并把作者与许可写进 `assets/img/credits.json`，页面里逐张显示。

| 图 | 作者 | 许可 |
|---|---|---|
| 尼兹瓦山羊市场 | Andries Oudshoorn | CC BY-SA 2.0 |
| 尼兹瓦集市拱廊 / 尼兹瓦堡 | Dr. Thomas Liptak | CC BY-SA 4.0 |
| 尼兹瓦堡（外观） | dconvertini | CC BY-SA 4.0 |
| 尼兹瓦老城 | dconvertini | CC BY-SA 4.0 |
| 集市里的陶器 | Taha Al-Hayali | CC BY-SA 4.0 |
| 尼兹瓦的夜晚 | Davide Mauro | CC BY-SA 4.0 |
| 苏丹卡布斯港 | Diego Delso | CC BY-SA 4.0 |
| 苏丹王宫（阿拉姆宫） | Diego Delso | CC BY-SA 4.0 |
| 马特拉瞭望塔 | Diego Delso | CC BY-SA 4.0 |
| 马特拉鱼市 | JK Werner | CC BY 2.0 |
| Sidab 渔村海湾 | Karananand2 | CC0 |
| Bandar Khayran | Erfan.arafat | CC BY-SA 4.0 |
| Qurum 海滩 | Alexey Komarov | CC BY-SA 4.0 |
| 马特拉堡垒 | yeowatzup | CC BY 2.0 |
| 马特拉滨海大道 | Muiad123 | CC BY-SA 4.0 |
| 马特拉老集市 | Shawn Stephens | CC BY 2.0 |
| 阿曼湾海豚 | Philipp Weigell | CC BY 3.0 |
| Al Bustan 海岸 | Christoph Strässler | CC BY-SA 2.0 |
| Bandar Jissah | dronepicr | CC BY 2.0 |
| Qantab 渔村 | Allan Henderson | CC BY 2.0 |
| 阿曼海岸（Yiti 通用图） | A1000 | CC0 |
| 夜光藻（蓝眼泪示意图） | Doricono | CC BY-SA 4.0 |

> 两处诚实标注：**Yiti 观景台**没有合适的自由许可实拍，用的是 CC0 的阿曼海岸通用照片；
> **蓝眼泪**用的是日本鎌倉的夜光藻照片。两处页面与 README 都写明「示意图，非本行程实拍」。

## 目录结构

```
.
├── index.html              页面
├── assets/
│   ├── styles.css          样式（深色主题、响应式、打印）
│   ├── data.js             共享数据（选方案文案、大巴、租车比价、图片署名）
│   ├── plan-nizwa.js       方案 A 的全部内容
│   ├── plan-muscat.js      方案 B 的全部内容
│   ├── app.js              渲染、地图交互与标注规则
│   ├── routes.js           生成的驾车几何（两套方案 + 大巴段）
│   └── img/                19 张照片（1280px + 640px）+ credits.json
├── data/
│   ├── pois.json           32 个点位坐标与精度标记
│   └── geocoded.json       早期 Nominatim 原始返回
└── scripts/
    ├── geocode_route_e.py / geocode_route_e2.py   方案 A 点位解析
    ├── geocode_muscat.py                         方案 B 点位解析
    ├── fetch_images.py / fetch_images2.py        Commons 图片检索
    ├── fetch_images_muscat.py                    方案 B 图片检索
    ├── prepare_images.py / prepare_images2.py    下载、裁切、生成署名清单
    ├── build_routes.py                           两套方案的 OSRM 路线 + 交叉验证
    └── shot.mjs                                  无依赖 CDP 截图 / 交互断言（自用 QA）
```

## 本地运行

纯静态页面，直接双击 `index.html` 即可（Leaflet 走 CDN，需要联网取瓦片）。
也可以起本地服务器：`python -m http.server 8000`，打开 <http://127.0.0.1:8000>。

用 `index.html#plan=muscat` 可以直接打开方案 B。

重新生成路线几何（需要联网，OSRM 公共实例限速）：

```bash
python scripts/build_routes.py
```

## 数据可信度

| 类别 | 内容 |
|---|---|
| 已核实 | 两套方案的全部住宿与租车价格（Booking.com / DiscoverCars 指定日期实查）；马特拉堡垒 OMR 3/人；阿联酋离境费 AED 35/人 |
| 2026 年第三方资料 | Al Khanjry 上下车点、发车时刻（07:00 / 15:00 / 21:00）、票价；Mwasalat 203 路时刻 |
| 已广告但未确认 | 海豚船班次与价格（方案 A 12/19、方案 B 12/18） |
| 未核实估算 | 餐饮菜价、油耗、机场—酒店车程、Ruwi—机场打车费 |
| 无法提前确认 | 蓝眼泪当晚是否出现 |

## 声明

行程与价格摘自 `阿曼4天3晚自驾行程（2026年12月17–20日）(1).docx`（方案 A，路线 E）
与 `(3).docx`（方案 B，只玩马斯喀特一带）。价格与库存随时变动，出行前请复核。
底图 © Esri / OpenStreetMap 贡献者；路线几何 © OSRM（ODbL）；点位坐标 © OpenStreetMap 贡献者（ODbL）；
照片 © 上表各作者，按各自 Creative Commons 许可使用。
