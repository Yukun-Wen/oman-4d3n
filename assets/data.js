/* ==========================================================================
   阿曼 4 天 3 晚自驾行程 — 结构化数据
   来源：阿曼4天3晚自驾行程（2026）.docx（2026-12-05 编制）
   坐标：OpenStreetMap（Nominatim / Photon / OSM 对象）
   ========================================================================== */
window.DATA = {
  meta: {
    title: "阿曼 4 天 3 晚自驾",
    subtitle: "尼兹瓦 → 马斯喀特 · 两人 · 铺装路 · 无需四驱",
    dates: "2026 年 12 月 17 – 20 日",
    compiled: "行程编制于 2026-12-05",
    currency: "AED · OMR（1 OMR ≈ 9.55 AED）",
    routeName: "路线 A",
  },

  /* ---------- 核心结论 ---------- */
  verdict: {
    headline: "AED 1,060 覆盖不了五项必选体验 + 合格住宿",
    body: "激进省钱版的现实总花费约为 AED 1,500（两人合计，含 5% 应急金），即每人约 AED 750，超出目标约 AED 440。不计应急金的硬性底线约 AED 1,335。",
    cards: [
      {
        k: "推荐路线",
        v: "尼兹瓦 1 晚 → 马斯喀特 2 晚",
        t: "12/18 上午山羊市场 + Misfat，下午开往马斯喀特；12/19 08:00 海豚浮潜 → Bimmah → Wadi Shab；12/20 酒店到机场 19 km、约 18 分钟。",
        icon: "route",
        accent: "var(--c-d1)",
      },
      {
        k: "成败关键",
        v: "12/19 08:00 拼团船",
        t: "大多数拼团海豚浮潜船 09:45–10:00 出发、约 13:00 回港，这样 Wadi Shab 只剩约 2 小时，到不了洞穴。须先用 WhatsApp 确认 08:00 时段（Ahlan Arabia 有广告，但未确认当天可用）。",
        icon: "boat",
        accent: "var(--c-d3)",
      },
      {
        k: "超支主因",
        v: "12 月是旺季",
        t: "经济型轿车 3 天含基础保险约 AED 254；卫生可靠的双人间最低约 OMR 15–16/晚（AED 145–155）；海豚+浮潜拼团最低 OMR 15/人。",
        icon: "cost",
        accent: "var(--c-warn)",
      },
      {
        k: "需备押金",
        v: "AED 1,435（会退还）",
        t: "租车信用卡预授权，还车后释放，不计入花费。另建议留 AED 200 额度给酒店预授权，带约 OMR 10 小面额现金给 Wadi Shab 渡船。",
        icon: "card",
        accent: "var(--c-mute)",
      },
    ],
  },

  /* ---------- 顶部关键数字 ---------- */
  stats: [
    { k: "总驾驶", v: "807", unit: "km", sub: "计划约 820 km · 地图实测" },
    { k: "纯驾驶", v: "11.0", unit: "h", sub: "OSRM 估算，无交通数据" },
    { k: "两人总支出", v: "1,500", unit: "AED", sub: "激进版含 5% 应急金" },
    { k: "每人", v: "750", unit: "AED", sub: "两人目标 AED 1,060 · 超 440" },
  ],

  /* ---------- 地图 POI ---------- */
  pois: [
    { id: "mct",        name: "马斯喀特国际机场 MCT", en: "Muscat International Airport", cat: "airport",
      lat: 23.59950, lon: 58.27380, exact: true,
      note: "12/17 落地后约 1 小时在航站楼内 Goldcar 柜台取车（45–60 分）；12/20 还车后进航站楼。" },
    { id: "nizwa_hotel", name: "尼兹瓦老城住宿", en: "Nizwa old town lodging", cat: "stay",
      lat: 22.93400, lon: 57.53000, exact: false,
      note: "候选：Nizwa CIT（OMR 16）/ Nima guest house（OMR 23）/ House 76（OMR 26）。步行约 3–5 分钟到山羊市场。入住最晚到 21:00–24:00，视物业而定。" },
    { id: "souq",       name: "尼兹瓦集市 · 山羊市场", en: "Nizwa Souq / Friday goat market", cat: "sight",
      lat: 22.93430, lon: 57.53469, exact: true,
      note: "周五 06:30–08:30。06:45 前到场才能占到拍卖圈内圈位置。日出约 06:47，低角度暖光侧光。" },
    { id: "cheese_prata", name: "Cheese Prata（早餐）", en: "Cheese Prata, Al Aqr", cat: "food",
      lat: 22.93170, lon: 57.52900, exact: false,
      note: "Al Aqr 老街、市场旁。阿曼早餐拼盘 + 2 杯卡拉克茶，两人约 AED 15–19。周五 07:30–11:30。" },
    { id: "turath",     name: "Turath Al Mandi（晚餐）", en: "Turath Al Mandi", cat: "food",
      lat: 22.93400, lon: 57.53500, exact: false,
      note: "老城集市旁，步行可达。一大份鸡肉或羊肉 Mandi，店家附送汤和沙拉，两人约 AED 30–33。周四 09:00–23:00。评分 4.4（252）。" },
    { id: "misfat",     name: "Misfat Al Abriyeen", en: "Misfat Al Abriyeen", cat: "sight",
      lat: 23.14063, lon: 57.31141, exact: true,
      note: "10:10–11:50。村口观景台俯拍泥砖房与枣椰林；沿法拉吉水渠环线约 2 km。住人村庄：长袖长裤、安静、不进私人院落。6 km 之字山路全程铺装。" },
    { id: "bait_al_arab", name: "Bait Al Arab（午餐）", en: "Bait Al Arab, Firq", cat: "food",
      lat: 22.87900, lon: 57.61000, exact: false,
      note: "Firq，尼兹瓦—马斯喀特高速旁。Shuwa 或 Madhbi 烤鸡配米饭加沙拉，两人约 AED 38。评分 4.7（535）。周五正午礼拜时段可能暂停营业。" },
    { id: "mih_hotel",  name: "Muscat International Hotel", en: "Muscat International Hotel, Al Khuwair", cat: "stay",
      lat: 23.59444, lon: 58.43566, exact: true,
      note: "Al Khuwair，连住 12/18、12/19 两晚。到码头 26 km / 25 分，到机场 19 km / 18 分。入住时间 13:00–20:00。舒适版可换 Elizabeth（Azaiba 海边）。" },
    { id: "mandis",     name: "Bait Al Mandi / Mandi's", en: "Bait Al Mandi, Al Maha St", cat: "food",
      lat: 23.58434, lon: 58.42629, exact: true,
      note: "Al Maha St，距酒店约 2 km / 5 分。半只鸡 Madhbi 配米饭或羊肉 Haneeth，两人约 AED 33。评分 4.1（728），评论量大、顺路。" },
    { id: "karak_tea",  name: "Karak Tea（Wadi Kabir）", en: "Karak Tea, Wadi Kabir", cat: "food",
      lat: 23.57156, lon: 58.57046, exact: true,
      note: "去码头顺路，24 小时。2 杯卡拉克茶 + 芝士蛋薄饼外带，约 AED 10。评分 4.0（294），但评论量大且顺路。" },
    { id: "marina",     name: "Marina Bandar Al Rowdha", en: "Marina Bandar Al Rowdha", cat: "boat",
      lat: 23.58200, lon: 58.60636, exact: true,
      note: "Al Bustan Palace 附近，码头内免费停车。07:30 报到，08:00–10:30 海豚观赏 + 浮潜。所有比较过的船公司都在此出发。" },
    { id: "bimmah",     name: "Bimmah Sinkhole", en: "Bimmah Sinkhole / Hawiyat Najm Park", cat: "sight",
      lat: 23.03584, lon: 59.07193, exact: true,
      note: "12:10–12:40。公园免费，08:00–20:00。正午顶光时坑内被直射照亮，蓝绿色最饱和；下午坑壁挡光。在公园凉亭吃野餐午饭。入园着装保守。" },
    { id: "wadi_shab",  name: "Wadi Shab 渡口 / 停车场", en: "Wadi Shab", cat: "sight",
      lat: 22.83971, lon: 59.24675, exact: true,
      note: "13:00–16:50。过河渡船每人往返 OMR 1，只收现金。13:00 前必须过河开始徒步，14:45 前到最后一个水池才进洞，16:45 前回到渡口。洞穴要游过窄缝，水深。" },
    { id: "al_isra",    name: "Al Isra Restaurant（晚餐）", en: "Al Isra Restaurant, Quriyat", cat: "food",
      lat: 23.26400, lon: 58.92100, exact: false,
      note: "Quriyat。当天鲜鱼油煎配米饭，或鸡肉 Mandi，两人约 AED 33。评分 4.3（120），周六 06:00–24:00。餐后回酒店途中加满油。" },
  ],

  /* ---------- 每日站点顺序（决定地图编号） ---------- */
  dayOrder: {
    1: ["mct", "nizwa_hotel", "turath"],
    2: ["nizwa_hotel", "souq", "cheese_prata", "misfat", "bait_al_arab", "mih_hotel", "mandis"],
    3: ["mih_hotel", "karak_tea", "marina", "bimmah", "wadi_shab", "al_isra", "mih_hotel"],
    4: ["mih_hotel", "mct"],
  },

  days: [
    { id: 1, date: "12/17", wd: "周四", title: "落地 → 尼兹瓦",
      color: "#c2603a",
      summary: "机场取车后直接开 148 km 进内陆，入住尼兹瓦老城，步行吃 Mandi。",
      drive: { planKm: 148, planShort: "1 时 28 分", planMin: "1 时 28 分", osrmKm: 158.6, osrmMin: 115 } },
    { id: 2, date: "12/18", wd: "周五", title: "山羊市场 → Misfat → 马斯喀特",
      color: "#c98a1c",
      summary: "清晨拍周五山羊拍卖，上午走进山村水渠梯田，午饭后翻山下到海边住两晚。",
      drive: { planKm: 279, planShort: "3 时 24 分", planMin: "约 3 小时 24 分", osrmKm: 264.0, osrmMin: 225 } },
    { id: 3, date: "12/19", wd: "周六", title: "海豚浮潜 → Bimmah → Wadi Shab",
      color: "#0f8a72",
      summary: "全天最关键的一天：08:00 出船，回岸后沿海公路南下天坑与峡谷，晚上绕回马斯喀特。",
      drive: { planKm: 358, planShort: "4 时 08 分", planMin: "约 4 小时 08 分", osrmKm: 364.4, osrmMin: 294 } },
    { id: 4, date: "12/20", wd: "周日", title: "酒店 → 机场还车",
      color: "#5a6b7a",
      summary: "航班前约 3 小时出发，退房、加满油、还车进航站楼。",
      drive: { planKm: 19, planShort: "18 分", planMin: "18 分", osrmKm: 19.8, osrmMin: 27 } },
  ],

  /* ---------- 逐小时行程 ---------- */
  timeline: {
    1: [
      { t: "落地后约 1 小时", act: "机场取车", place: "MCT 到达大厅 · Goldcar 柜台在航站楼内",
        stay: "45–60 分", drive: "—", cost: "已含于租车", poi: "mct" },
      { t: "约 17:00–18:30", act: "开往尼兹瓦，入住", place: "Nizwa CIT（入住至 23:00）",
        stay: "—", drive: "148 km · 1 时 28 分", cost: "—", poi: "nizwa_hotel" },
      { t: "19:15–20:15", act: "晚餐：也门 Mandi", place: "Turath Al Mandi（老城集市旁）",
        stay: "1 时", drive: "步行", cost: "约 33", poi: "turath" },
    ],
    2: [
      { t: "06:30–08:30", act: "山羊市场，06:45 前到场抢内圈位置", place: "尼兹瓦集市旁的牲畜棚",
        stay: "1 时 45 分", drive: "步行", cost: "0", poi: "souq" },
      { t: "08:30–09:10", act: "早餐：阿曼早餐拼盘 + 卡拉克茶", place: "Cheese Prata（Al Aqr 老街区）",
        stay: "40 分", drive: "步行", cost: "约 19", poi: "cheese_prata" },
      { t: "09:15–10:10", act: "退房，开往山村", place: "Nizwa → Misfat",
        stay: "—", drive: "约 57 km · 约 55 分", cost: "—", poi: "misfat" },
      { t: "10:10–11:50", act: "Misfat Al Abriyeen：观景台、老村巷道、法拉吉水渠与梯田环线（约 2 km）",
        place: "村口停车场", stay: "1 时 40 分", drive: "—", cost: "0", poi: "misfat" },
      { t: "11:50–12:45", act: "下山，开往午餐点", place: "Misfat → Firq",
        stay: "—", drive: "约 61 km · 约 55 分", cost: "—", poi: "bait_al_arab" },
      { t: "12:45–13:30", act: "午餐：Shuwa 或 Madhbi 烤鸡配米饭", place: "Bait Al Arab（Firq，高速旁）",
        stay: "45 分", drive: "—", cost: "约 38", poi: "bait_al_arab" },
      { t: "13:30–15:05", act: "开往马斯喀特，入住", place: "Muscat International Hotel（Al Khuwair）",
        stay: "—", drive: "161 km · 1 时 34 分", cost: "—", poi: "mih_hotel" },
      { t: "18:30–20:00", act: "超市采购次日野餐和饮水；晚餐吃 Madhbi 或 Mandi",
        place: "Mandi's（Bait Al Mandi），Al Maha St", stay: "1 时 30 分",
        drive: "约 2 km · 5 分", cost: "约 24 + 33", poi: "mandis" },
    ],
    3: [
      { t: "06:45–07:30", act: "外带卡拉克茶和薄饼，开往码头，07:30 报到", place: "Marina Bandar Al Rowdha",
        stay: "—", drive: "26 km · 25 分", cost: "约 10", poi: "marina" },
      { t: "08:00–10:00/10:30", act: "海豚观赏 + 浮潜（拼团，08:00 时段须确认）", place: "同上，码头内免费停车",
        stay: "2–2.5 时", drive: "—", cost: "约 382", poi: "marina" },
      { t: "10:40–12:10", act: "沿海公路南下", place: "码头 → Bimmah",
        stay: "—", drive: "134 km · 1 时 28 分", cost: "—", poi: "bimmah" },
      { t: "12:10–12:40", act: "Bimmah Sinkhole（正午顶光，水色最蓝）；在公园凉亭吃野餐午饭",
        place: "Hawiyat Najm Park（08:00–20:00，免费）", stay: "30 分", drive: "—", cost: "约 10", poi: "bimmah" },
      { t: "12:40–13:00", act: "开往 Wadi Shab", place: "Bimmah → Wadi Shab 停车场",
        stay: "—", drive: "31.5 km · 20 分", cost: "—", poi: "wadi_shab" },
      { t: "13:00–16:50", act: "Wadi Shab：过河，徒步约 45–60 分到水池区，游泳；14:45 前到最后一个水池才进洞；16:45 前回到渡口",
        place: "桥下停车场", stay: "3 时 50 分", drive: "—", cost: "19（渡船每人往返 OMR 1，付现金）", poi: "wadi_shab" },
      { t: "17:10–18:00", act: "开往晚餐点", place: "Wadi Shab → Quriyat",
        stay: "—", drive: "约 70 km · 约 50 分", cost: "—", poi: "al_isra" },
      { t: "18:00–18:45", act: "晚餐：鲜鱼或 Mandi", place: "Al Isra Restaurant（Quriyat）",
        stay: "45 分", drive: "—", cost: "约 33", poi: "al_isra" },
      { t: "18:45–19:50", act: "回酒店，途中加满油（按满油还车）", place: "Quriyat → Al Khuwair",
        stay: "—", drive: "约 97 km · 约 1 时 05 分", cost: "燃油见预算", poi: "mih_hotel" },
    ],
    4: [
      { t: "航班前约 3 小时", act: "外带早餐，退房，还车", place: "Muscat International Hotel → MCT",
        stay: "—", drive: "19 km · 18 分", cost: "约 10", poi: "mct" },
    ],
  },

  /* ---------- 路线方案比较 ---------- */
  routeCompare: [
    ["过夜", "尼兹瓦 → 马斯喀特 Al Khuwair ×2", "同 A", "尼兹瓦 → Tiwi → 马斯喀特"],
    ["12 月 19 日顺序", "08:00 海豚浮潜 → Bimmah → Wadi Shab", "10:00 海豚浮潜 → Wadi Shab（仅水池段）→ Bimmah（黄昏）", "Wadi Shab 08:00 → Bimmah → 下午海豚船"],
    ["Wadi Shab 可用时间", "约 3 小时 45 分，可到洞穴", "约 2 小时，不建议进洞", "约 3.5 小时，最凉爽、人最少"],
    ["总驾驶", "约 820 km / 9 小时 20 分", "约 820 km", "约 900 km（18 日单日约 4.5 小时驾驶）"],
    ["住宿（指定日期实价）", "OMR 45 / AED 430", "同 A", "约 OMR 54（Nizwa CIT OMR 16 + Tiwi Pearl OMR 23 + 马斯喀特 1 晚约 OMR 15）"],
    ["主要风险", "08:00 拼团船须确认", "洞穴放弃；黄昏 Bimmah 光线差", "下午拼团海豚浮潜船基本没有，无法满足必选 5"],
    ["结论", "采用", "08:00 船订不到时使用", "放弃"],
  ],
  routeCompareHead: ["项目", "路线 A（推荐）", "路线 A2（备选：只订到 10:00 船）", "路线 B（18 日住 Tiwi）"],
  routeNotes: [
    "Wadi Shab 和 Bimmah 不能放在 12/18：从 Misfat 开到 Wadi Shab 约 340 km、3.5–4 小时，到达约 15:00，离最后一班渡船（约 17:00）只剩约 2 小时。",
    "Quriyat 也作过比较：它在 19 日顺路，但没有比马斯喀特更便宜、评分 ≥8.5 的选择。在马斯喀特连住两晚还能省去一次退房。",
    "如果只订到 10:00–13:00 的船（路线 A2）：13:15 离开码头，约 15:05 到 Wadi Shab，只走到第一组水池，16:45 前返回渡口，放弃洞穴。Bimmah 改到约 17:20 日落时分看，坑内光线已暗。",
  ],

  /* ---------- 驾驶分段（OSRM 实测 vs 计划） ---------- */
  legNotes: {
    plan: "计划值来自 Google Maps 路线实测（2026-12-05 查询，不含停留）。",
    osrm: "实测值来自 OSRM/OpenStreetMap 实时路由，由本项目脚本生成，不含交通与停留；OSRM 的时长估算普遍长于 Google 的实时路况。",
  },

  /* ---------- 住宿 ---------- */
  hotels: [
    { city: "12 月 17 日 · 尼兹瓦", rows: [
      { name: "Nizwa CIT", price: "OMR 16 / AED 153（不可退）；OMR 18 / AED 172（12/16 前免费取消）",
        score: "8.5（97）", clean: "8.2", scan: "扫描 64 条文字评论，未发现臭虫或其他虫害投诉；2026 年 2 月 1 条说冰箱内部不干净",
        park: "免费", dist: "步行约 5 分钟", why: "最便宜的 8.5 分私人卫浴房，入住到 23:00；清洁分是三家中最低的", tag: "激进版" },
      { name: "Nima guest house", price: "OMR 23 / AED 220（12/16 前免费取消，到店付）",
        score: "8.8（983）", clean: "9.0", scan: "扫描 120 条，未发现虫害、霉味投诉；2026 年 11 月 1 条说因部分施工被转到附近另一家客栈",
        park: "免费，巷口停车场", dist: "步行约 5 分钟", why: "评论量大、口碑稳，入住到 24:00；需问清是否仍在施工", tag: "更稳" },
      { name: "House 76", price: "OMR 26 / AED 248（12/16 前免费取消）",
        score: "8.6（547）", clean: "8.9", scan: "扫描 120 条，未发现虫害投诉；2025 年 4 月提到早上有施工噪音",
        park: "门前公共车位，未标注免费，需确认", dist: "步行约 3 分钟", why: "设计感强、可看堡垒；入住只到 21:00，晚到须提前联系", tag: "设计感" },
    ], excluded: "已排除：AL-aqyr Rest Garden（8.8 分，OMR 25）——2026 年 3 月有住客写到房内有苍蝇、飞蛾和蟑螂，浴室有下水道味。另外，尼兹瓦周四晚常提前订满，建议尽早预订。" },
    { city: "12 月 18–19 日 · 马斯喀特（连住两晚）", rows: [
      { name: "Muscat International Hotel（Al Khuwair）", price: "2 晚 OMR 29 / AED 277（12/17 前免费取消，入住前向酒店付款）",
        score: "8.6（182）", clean: "9.0", scan: "扫描 81 条：2025 年 11 月 1 条说房内发现一只蟑螂；2026 年 7 月 1 条写“异味”；未发现臭虫",
        park: "免费", dist: "26 km、25 分 / 19 km、18 分", why: "位置居中、价格最低；入住时间 13:00–20:00；这个价位只剩 1 间", tag: "激进版" },
      { name: "Elizabeth（Azaiba 海边）", price: "2 晚 OMR 46 / AED 439（12/16 前免费取消）",
        score: "9.4（220）", clean: "9.7", scan: "扫描 120 条，未发现卫生投诉",
        park: "免费", dist: "约 30 km / 约 12 km", why: "舒适版首选：仅限成人，24 小时前台，入住须出示信用卡", tag: "舒适版" },
      { name: "Shahan Residence（Qurum）", price: "仅 12/18 一晚有房：OMR 15 / AED 143（免费取消）",
        score: "9.3（37）", clean: "9.6", scan: "扫描 26 条：2026 年 11 月 1 条说茶几有残留食物污渍、浴室天花破旧、停车不便",
        park: "免费，车位有限", dist: "约 15 km / 约 27 km", why: "离码头最近；19 日须另订一家", tag: "受限" },
    ], excluded: "不推荐：Riwaq Hostel（两晚 OMR 18，最便宜的私人卫浴双人间——2026 年 10 月有住客说毛毯气味很重，像没洗过）；Muscat Airport Guesthouse（两晚 OMR 27，离机场约 6 km——2026 年 9 月有一条“Dirty”的 2 分评价，10 月有住客反映全房有烟味）。评分 ≥8.5 的万豪系酒店（Aloft、Courtyard、Four Points）没有出现在这两个日期按价格排序的前 25 个结果中（这些结果的价格都不超过 OMR 23），因此未单独查价。" },
  ],
  hotelNote: "每晚的首选是：尼兹瓦住 Nizwa CIT（激进）或 Nima guest house（更稳）；马斯喀特连住两晚 Muscat International Hotel（激进）或 Elizabeth（舒适）。没有一家符合每晚 AED 80–120 的目标；卫生评价稳定的最低价是每晚 OMR 14.5–16（AED 138–153）。需要放宽的是价格目标，而不是卫生。",
  hotelMethod: "价格是 2026-12-05 在 Booking.com 按指定日期、两名成人查到的含税总价（已核实，但会变动）。“关键词扫描”指抓取该物业在 Booking 上可读的住客评论文字（每家最多 120 条），检索 bug、cockroach、insect、dirty、smell、mold、stain。“未发现投诉”不等于“经证实无虫害”。Google Maps 评分未能逐家核实，预订前请自行查看。",

  /* ---------- 餐饮 ---------- */
  food: [
    ["12/17 晚餐", "Turath Al Mandi（尼兹瓦集市）", "一大份鸡肉或羊肉 Mandi，店家附送汤和沙拉", "约 AED 30–33", "4.4（252）", "周四 09:00–23:00", "main"],
    ["备选", "Al Yahar Restaurant（城南约 3.5 km）", "混合 Mandi 配羊肉或鸡肉 Madfoon", "约 AED 30–38", "4.3（873）", "周四 08:00–24:00", "alt"],
    ["12/18 早餐", "Cheese Prata（Al Aqr 老街，市场旁）", "阿曼早餐拼盘配烤饼和多种蘸酱，加 2 杯卡拉克茶", "约 AED 15–19", "4.6（213）", "周五 07:30–11:30", "main"],
    ["备选", "Shawathin 咖啡馆（集市内，屋顶可看集市）", "鸡蛋芝士薄饼、鸡肉沙威玛", "约 AED 10–15", "4.4（418）", "周五 06:00–23:00", "alt"],
    ["12/18 午餐", "Bait Al Arab（Firq，尼兹瓦—马斯喀特高速旁）", "一份 Shuwa 或 Madhbi 烤鸡配米饭，加一份沙拉", "约 AED 38", "4.7（535）", "周五 11:00–23:30（正午礼拜时段可能暂停）", "main"],
    ["12/18 晚餐", "Mandi's Restaurant（又名 Bait Al Mandi，Al Maha St）", "半只鸡 Madhbi 配米饭，或羊肉 Haneeth", "约 AED 33", "4.1（728）", "周五 11:00–23:30", "main"],
    ["备选", "Mandi Manzil Al Khuwair", "鸡肉 Mandi（可半份拼两种口味）", "约 AED 30–35", "4.4（52）", "周五 12:30–24:00", "alt"],
    ["12/18 超市", "酒店附近超市", "6 L 饮水、面包、芝士、水果、坚果，作为 19 日野餐", "约 AED 24", "—", "—", "main"],
    ["12/19 早餐", "Karak Tea（Wadi Kabir，去码头顺路）", "2 杯卡拉克茶 + 芝士蛋薄饼，外带", "约 AED 10", "4.0（294）", "24 小时", "main"],
    ["12/19 午餐", "Bimmah 公园凉亭野餐；不够吃可在 Tiwi Restaurant 买外带", "前一晚买好的食物；沙威玛或鸡肉三明治", "约 AED 10", "Tiwi 4.3（377）", "周六 05:00–23:30", "main"],
    ["12/19 晚餐", "Al Isra Restaurant（Quriyat）", "当天鲜鱼油煎配米饭，或鸡肉 Mandi", "约 AED 33", "4.3（120）", "周六 06:00–24:00", "main"],
    ["备选", "Al Sumood Restaurant（Quriyat 工业区）", "羊肉或鸡肉 Zurbian，份量大", "约 AED 30–38", "4.4（458）", "未列出，须确认", "alt"],
    ["12/20 早餐", "酒店附近任意卡拉克茶铺", "卡拉克茶 + 薄饼", "约 AED 10", "未指定", "—", "main"],
  ],
  foodHead: ["餐次", "餐厅", "推荐菜 / 两人点单", "两人估价", "Google 评分（评论数）", "当天营业时间"],
  foodNotes: [
    "全程餐饮估算为两人合计约 AED 210（激进版）。做法是：正餐点一份大份量的烤肉米饭两人分食，另加一个小菜。菜价未能用菜单逐一核实，表中金额是按阿曼平价餐厅常见价位做的估算（半只鸡 Mandi 约 OMR 2.5–3.5，卡拉克茶约 OMR 0.1–0.2）。唯一有住客报价佐证的是 Bait Al Arab，有评论写到晚餐每人 OMR 2–4。",
    "Mandi's（4.1）和 Karak Tea（4.0）低于 4.3 的阈值。保留它们是因为评论量大、顺路，并且各配了一个评分更高的备选。按要求排除了 Al Aqur Traditional Restaurant（3.8）和 Rydan（3.9）。",
    "舒适版可以把 19 日午餐换成 Wadi Shab 村口的传统房屋自助餐（4.5 分，139 条评论，有住客说每人 OMR 5，营业 11:00–21:00）。但这会占用徒步时间，故未放入主线。",
  ],

  /* ---------- 海豚船 ---------- */
  boats: [
    { rank: "1", op: "Mansa Tourism（官网直订）", pp: "OMR 15", total: "OMR 30 / AED 287", time: "10:00，3 小时",
      inc: "救生衣、浮潜装备、饮水、果汁、船上卫生间", contact: "WhatsApp +968 9823 3698；官网未写取消和天气退款政策", status: "广告价，当天可用性未确认" },
    { rank: "1", op: "Muscat Yacht Club（官网直订）", pp: "OMR 15", total: "OMR 30 / AED 287", time: "10:00，3 小时",
      inc: "安全装备、浮潜装备、饮品", contact: "WhatsApp +968 9148 4412；08:00 只有私人包船（OMR 140），不符合要求", status: "广告价，未确认" },
    { rank: "3", op: "Royal Blue Cruise（官网直订）", pp: "OMR 18", total: "OMR 36 / AED 344", time: "10:00–13:00，提前 20 分钟报到",
      inc: "浮潜装备、救生衣、果汁、饮水、沿海观光、免费停车", contact: "WhatsApp +968 9922 0444；每船最多 28 人", status: "广告价，未确认" },
    { rank: "4", op: "Sidab Sea Tours（Expedia，自驾选项）", pp: "US$52", total: "US$104 / AED 382", time: "09:45 出发（09:30 报到），3 小时",
      inc: "小食、软饮、饮水、浮潜装备", contact: "平台评分 9.8/10，可免费取消，有平台消费者保障", status: "平台标价，指定日期未查" },
    { rank: "5", op: "Ahlan Arabia（Expedia）", pp: "US$65", total: "US$130 / AED 477", time: "广告 08:00–10:00 和 10:00–12:00 两个时段；部分页面只显示 09:45",
      inc: "饮水、软饮、小食、浮潜装备、救生衣", contact: "可免费取消；在码头内遮阳伞处集合", status: "路线 A 唯一公开的 08:00 选项，须确认" },
    { rank: "6", op: "Platinumlist 代售（未写运营商名）", pp: "OMR 27", total: "OMR 54 / AED 516", time: "10:00–13:00",
      inc: "海豚 2 小时、浮潜 40 分钟", contact: "每单最多 15 人", status: "广告价" },
  ],
  boatHead: ["排名", "运营商（渠道）", "每人", "两人合计", "已广告的出发时间 / 时长", "包含", "联系与备注", "信息状态"],
  boatNotes: [
    "最便宜的可靠选项是 Mansa Tourism 或 Muscat Yacht Club，拼团每人 OMR 15，两人合计 AED 287。但它们的官网只列出 10:00 出发，会压缩 Wadi Shab 的时间。路线 A 需要 08:00 的船，目前只有 Ahlan Arabia 广告了 08:00–10:00 时段。",
    "所有列出的船都从 Marina Bandar Al Rowdha 出发（Al Bustan Palace 附近，码头内可免费停车）。各家都表示无法保证看到野生海豚。下表按两人总价从低到高排列。",
    "最佳价值：先用下方模板问 Mansa、Muscat Yacht Club、Royal Blue 能否安排 12 月 19 日 08:00 的拼团船。如果有人能以 OMR 15–20/人安排，就选他们。否则在 Expedia 订 Ahlan Arabia 08:00 时段。预算暂按 OMR 20/人（两人 AED 382）计。",
  ],
  mustAsk: [
    "最低成团人数。",
    "是否另收许可证和服务税。有代理商列明每人另收 OMR 3 不包含在标价内。",
    "恶劣海况取消时是否全额退款。",
    "船上救生衣是否充足。",
  ],
  whatsapp: `Hello! We are 2 adults looking for a SHARED dolphin watching + snorkeling trip from Marina Bandar Al Rowdha on Saturday 19 December 2026, ideally departing at 8:00 AM (we need to be back by about 10:30 AM).

1) Do you have an 8:00 AM shared departure that day, and is there space for 2?
2) What is the total price for 2 adults, and is it fully inclusive (snorkel gear, life jackets, water, permit fees, VAT)?
3) Is there a minimum number of passengers for the trip to run?
4) What is your cancellation and bad-weather refund policy?

We will drive ourselves to the marina, so no transfer is needed. Thank you!`,

  /* ---------- 租车 ---------- */
  cars: [
    { plan: "Goldcar（DiscoverCars）", model: "Suzuki Dzire 或同级，经济型三厢，自动挡", total: "AED 253.59",
      ins: "碰撞损失豁免，自付额 AED 1,435；含盗抢险、第三者责任险、补充责任险",
      dep: "AED 1,435，须用主驾驶人名下的信用卡", note: "不限里程；取车前 48 小时可免费取消；供应商评分 8.1", best: true },
    { plan: "SIXT（DiscoverCars）", model: "Suzuki Swift 或同级，小型两厢", total: "AED 242.61",
      ins: "基础保障（未点开看自付额）", dep: "“中等押金”", note: "供应商评分 7.9；行李箱小" },
    { plan: "DiscoverCars（免押金报价）", model: "Hyundai Elantra 或同级", total: "AED 457.91",
      ins: "未展开", dep: "无", note: "专人接车取车；供应商评分 8.8；适合不想冻结信用卡额度的人" },
  ],
  carHead: ["报价", "车型", "3 天总价", "保险", "押金", "备注"],
  carNotes: [
    "推荐在 DiscoverCars 上租 Goldcar 的 Suzuki Dzire 或同级自动挡轿车。机场航站楼内取还车，3 天总价 AED 253.59（约 OMR 26.6）。该报价于 2026-12-05 按 12/17 至 12/20 查询，已核实，但会变动。",
    "租期：DiscoverCars 以 24 小时为一天。只要还车时间不晚于取车时间 + 72 小时，就是 3 天。例如 12/17 16:00 取车，12/20 早上还车，约 65 小时，不会触发第 4 天。",
    "机场附加费与单程费：上述为同一机场取还的含税总价，没有单程费。平台未单列机场附加费，取车时请问清是否另收。",
    "可否开到各景点：可以。去 Misfat 的 6 km 之字山路全程铺装。马斯喀特到 Sur 的沿海公路和各停车场都是铺装路。租车合同通常禁止开进沙漠和干河床（Wadi）路段，本行程不涉及。",
    "燃油：约 820 km。山路加空调按 7.5 L/100 km 保守估计，约 61.5 L。阿曼 2026 年 12 月 M91 汽油约 OMR 0.229/L，合计约 OMR 14.1（AED 135）。按“满油取、满油还”，19 日晚回酒店前加满。",
    "停车：尼兹瓦集市、Misfat、Bandar Al Rowdha 码头、Bimmah、Wadi Shab 和两家酒店均为免费停车（House 76 除外，需确认）。周五山羊市场时停车场会有二手车市集，建议把车留在住处、步行前往。",
    "税费与过路费：阿曼高速无过路费。",
  ],
  licence: [
    "年龄 21–75 岁，持有正式驾照满 1 年。",
    "主驾驶人名下的信用卡，用于冻结押金。",
    "护照及入境记录。",
    "阿曼皇家警察允许持旅游签证的访客用本国驾照驾驶，最长 3 个月。",
    "驾照若非拉丁字母或阿拉伯文，常见要求是另带国际驾驶许可证。各租车公司要求不一，例如 SIXT 对多数国际客户要求国际驾照。以所订公司的租车条款为准。",
    "DiscoverCars 的价格会因“居住国”设置而变。本次查询使用网站默认值，下单前请改为主驾驶人的实际居住国并重新核价。",
  ],

  /* ---------- 预算 ---------- */
  budgetHead: ["项目", "激进版（两人合计）", "舒适版（两人合计）", "依据"],
  budget: [
    { item: "住宿 3 晚", lean: 429.8, comf: 659.0, basis: "指定日期实价，已核实",
      note: "激进：OMR 45（Nizwa CIT OMR 16 + Muscat International 2 晚 OMR 29）；舒适：OMR 69（Nima OMR 23 + Elizabeth 2 晚 OMR 46）" },
    { item: "租车及基础保险", lean: 253.6, comf: 253.6, basis: "指定日期实价，已核实" },
    { item: "燃油", lean: 134.5, comf: 134.5, basis: "820 km × 7.5 L/100 km × OMR 0.229/L，估算", note: "OMR 14.1" },
    { item: "停车", lean: 0, comf: 0, basis: "各点均为免费停车" },
    { item: "餐饮", lean: 210, comf: 320, basis: "估算，菜价未核实（见餐饮一节）" },
    { item: "海豚观赏 + 浮潜", lean: 382.0, comf: 477.4, basis: "激进为估算；舒适为平台标价",
      note: "激进按直订 OMR 20/人 08:00 船估算；舒适为 Ahlan Arabia via Expedia US$65/人" },
    { item: "Wadi Shab 渡船", lean: 19.1, comf: 19.1, basis: "近期旅行者报告", note: "每人往返 OMR 1" },
    { item: "山羊市场 / Misfat / Bimmah", lean: 0, comf: 0, basis: "均免费" },
    { item: "其他必要开支（过路费等）", lean: 0, comf: 0, basis: "阿曼无过路费" },
  ],
  budgetSubtotal: { lean: 1429.0, comf: 1863.6 },
  budgetReserve: { lean: 71.5, comf: 93.2, pct: "5%" },
  budgetTotal: { lean: 1500.5, comf: 1956.8 },
  budgetPerPerson: { lean: 750.2, comf: 978.4 },
  budgetTarget: 1060,
  budgetNotes: [
    "汇率按 1 OMR = 9.551 AED，1 USD = 3.6725 AED。",
    "激进版超出目标约 AED 440；硬性底线约 AED 1,335，仍超出约 AED 275。底线的前提是：海豚船在 08:00 拿到 OMR 15/人的拼团价，并且不留应急金。",
    "差异来自三项刚性成本：旺季租车约 AED 85/天；卫生可靠的双人间每晚至少约 AED 140（高于 AED 80–120 的目标）；海豚+浮潜拼团两人至少 AED 287。",
    "如果愿意接受已知风险，最多还能再省约 AED 105：马斯喀特改住 Riwaq Hostel（10 月有毛毯未洗干净的评论）。不建议这样做。",
    "不建议通过取消必选体验来达标：省掉海豚船可省 AED 287–382，但会失去旅程中最重要的付费体验。",
    "可退还押金（不计入支出，但需要准备额度）：租车押金 AED 1,435（选择免押金的 Elantra 则为 0，但租车费多 AED 204）；Elizabeth 入住须出示信用卡，可能预授权，建议另留 AED 200 额度；建议带约 OMR 10 小面额现金，用于 Wadi Shab 渡船和小店。",
  ],

  /* ---------- 摄影 ---------- */
  photo: [
    { name: "尼兹瓦周五山羊市场", when: "07:00–08:30", light: "日出约 06:47，低角度暖色侧光",
      spot: "圆形拍卖圈内线，卖家牵羊绕圈行走的路径旁。07:00 前到场才能占到内圈。之后可到旁边的集市和堡垒外墙继续拍。",
      comp: "35–50mm 等效焦距贴近人群。以买家的手势和羊的一瞬为前景。快门不低于 1/500 秒以凝固动作。",
      subject: "白色长袍与彩色头巾、长毛山羊、拍卖人喊价。",
      safety: "棚下阴影和亮部反差大，对亮部测光。拍卖圈里人和牲畜都在走动，不要站进行走路线。不拍正面人像，除非对方同意。", poi: "souq" },
    { name: "Misfat Al Abriyeen", when: "10:10–11:50", light: "阳光已越过山脊，照亮梯田，巷内仍有明暗对比",
      spot: "村口观景平台俯拍整片泥砖房和下方枣椰林；沿法拉吉水渠走的环线（约 2 km）；水渠和窄巷交汇处。",
      comp: "用水渠作引导线。用竖幅表现窄巷高墙。以石墙或门框作画框，框住梯田。",
      subject: "依岩而建的泥砖老屋、木门、法拉吉灌溉水渠、香蕉和枣椰梯田。",
      safety: "这是住人的村子。按入口告示穿着得体，长袖长裤；保持安静，不进私人院落，不拍民居内部和居民正面。石阶湿滑。", poi: "misfat" },
    { name: "Wadi Shab", when: "13:00–16:00", light: "下午阳光被岩壁反射进峡谷，水色偏翡翠绿；15:30 后谷底开始变暗",
      spot: "过河渡船上回望出海口；进入峡谷后第一处碧绿水池与岩壁倒影；最后一个深水池；洞穴入口的窄缝。",
      comp: "低机位贴近水面拍倒影。在画面里放人作尺度对比，凸显岩壁高度。",
      subject: "峡谷岩壁、翡翠色水池、枣椰树、洞穴瀑布。",
      safety: "进洞要游过窄缝，只带防水手机或运动相机，不要带普通相机。用防水袋装手机和车钥匙。下水用泳衣即可，在徒步路段请穿上 T 恤和短裤或长裤以示尊重。下雨或上游有雨时不要进谷。16:45 前回到渡口。", poi: "wadi_shab" },
    { name: "Bimmah Sinkhole", when: "12:10–12:40", light: "太阳接近头顶时坑内被直射照亮，蓝绿色最饱和；下午坑壁会挡住光线",
      spot: "坑边护栏处俯拍全景，看清水色分层；下阶梯走到水边平台，拍岩壁和水面。",
      comp: "广角从坑边俯拍。用游泳者作尺度对比。加偏振镜可减少水面反光。",
      subject: "石灰岩天坑、淡水与海水混合的碧蓝水色、坑内会啃脚的小鱼。",
      safety: "入园须着装保守，到水边再换泳衣。阶梯陡，石面湿滑。不要从高处跳水。", poi: "bimmah" },
    { name: "马斯喀特海豚观赏与浮潜", when: "08:00–10:00", light: "早晨海面较平，侧逆光能拍出水花",
      spot: "船头两侧（海豚常在船首破浪处出现），站稳并靠近扶手。",
      comp: "用连拍和不低于 1/1000 秒的快门，对焦设为连续对焦。预留跃出水面的空间。浮潜时用运动相机拍海龟和珊瑚。",
      subject: "飞旋海豚、宽吻海豚，Al Bustan 一带的海蚀拱门和海岸山崖。",
      safety: "看到海豚不保证。不要追逐、触摸或投喂。浮潜时穿救生衣，听船员指挥。", poi: "marina" },
  ],
  photoIntro: "行程时间已经照顾到五处的最佳光线：山羊市场是清晨侧光，Misfat 是上午，Bimmah 是正午顶光，Wadi Shab 是下午峡谷反射光。拍当地人（尤其是女性）前先征得同意。无人机在阿曼须事先取得民航主管部门许可，本行程不建议携带。",

  /* ---------- 预订清单 ---------- */
  checklist: [
    { group: "立即办理（今天 → 12 月 7 日）", items: [
      { t: "用询价模板向 Mansa、Muscat Yacht Club、Royal Blue、Ahlan Arabia 询问 12/19 08:00 拼团船", key: "c1", crit: true },
      { t: "订尼兹瓦 12/17 一晚：Nima（OMR 23）或 Nizwa CIT 的免费取消价（OMR 18），12/16 前可免费取消", key: "c2" },
      { t: "订马斯喀特 12/18–20 两晚：Muscat International Hotel（OMR 29，该价只剩 1 间，12/17 前可免费取消）；舒适版订 Elizabeth（OMR 46，12/16 前可免费取消）", key: "c3" },
      { t: "订租车：Goldcar Dzire，AED 253.59，取车前 48 小时可免费取消。下单前改为实际居住国和航班时间", key: "c4" },
    ]},
    { group: "提前确认", items: [
      { t: "海豚船：是否另收每人 OMR 3 左右的许可证和服务税；最低成团人数；恶劣天气退款。收到书面确认后再付款", key: "c5" },
      { t: "Nima：是否仍在施工、会不会把客人转到别家。House 76：停车，以及 21:00 后能否入住", key: "c6" },
      { t: "Muscat International Hotel：入住截止 20:00，我们 15:00 左右到，没问题；确认“入住前付款”的具体方式", key: "c7" },
      { t: "Bait Al Arab：周五午间礼拜时段是否营业", key: "c8" },
      { t: "出发前一周查看海况预报和 Wadi Shab 水位。下雨后干河床可能有山洪风险", key: "c9" },
    ]},
    { group: "到达后支付", items: [
      { t: "燃油、餐饮、超市采购", key: "c10" },
      { t: "Wadi Shab 渡船：只收现金，请备零钱", key: "c11" },
      { t: "Nizwa CIT、Nima、House 76 均可到店付款", key: "c12" },
    ]},
  ],
  deadlines: [
    ["12/15 约 16:00", "租车免费取消截止（取车前 48 小时，以实际取车时间为准）"],
    ["12/16", "Nima、House 76、Nizwa CIT（灵活价）、Elizabeth 免费取消截止"],
    ["12/17", "Muscat International Hotel 免费取消截止"],
    ["12/18 约 08:00", "Expedia 海豚船取消截止（一般为出发前 24 小时，以订单为准）"],
  ],
  deadlineWarn: "注意：Nizwa CIT 的 OMR 16 是不可退价，只在行程已完全确定后再选。",
  bookingPriority: "第一步是今天就发 WhatsApp 确认 08:00 海豚船，它决定走路线 A 还是 A2。住宿和租车都先订可免费取消的价位，低价房已经所剩不多。",

  /* ---------- 局限与假设 ---------- */
  limits: {
    mustConfirm: "预订前必须确认的只有一项：12/19 08:00 是否有拼团海豚+浮潜船。其余大多是价格波动和未能逐家核实的细节。",
    research: [
      "Google Maps 评分：未能逐家核实住宿的 Google Maps 评分，“≥ 4.3”这一条未验证。",
      "评论扫描：只覆盖 Booking.com 上可读的部分文字评论，每家最多 120 条，按“最相关”排序。可能漏掉没有写文字的低分评价。",
      "海豚船安全：未能核实船只安全证书、保险和近 6 个月的独立评价。",
      "渠道覆盖：未查 Agoda、Trip.com 的比价，未拿到本地租车公司报价。",
    ],
    assumptions: [
      "12/17 下午抵达 MCT，当天约 16:00 取车。",
      "12/20 上午航班，当天不观光。",
      "两人都会游泳，并能完成 Wadi Shab 往返徒步。",
      "主驾驶人持有可用于租车的驾照和信用卡。",
    ],
  },

  /* ---------- 来源 ---------- */
  sources: [
    ["Oman Observer", "尼兹瓦周五市场约 06:30–09:30"],
    ["Omantripper", "山羊市场拍卖时间；Misfat 山路全程铺装"],
    ["Oman.de", "尼兹瓦周四到周五酒店常提前订满"],
    ["The Restless Beans", "Wadi Shab 指南；渡船 08:00–17:00"],
    ["Zigzag on Earth", "Wadi Shab 渡船每人往返 OMR 1"],
    ["Oman Wanderlust", "Bimmah 免费开放 08:00–20:00、着装要求；山羊市场指南"],
    ["Yallamotor", "阿曼 2026 年 12 月油价 M91 OMR 0.229/L"],
    ["Gulf News", "访客可用本国驾照驾驶至多 3 个月"],
    ["SIXT 阿曼", "租车条件"],
    ["Mansa Tourism · Muscat Yacht Club · Royal Blue Cruise", "官网价格与时段"],
    ["Expedia / Platinumlist", "Sidab Sea Tours · Ahlan Arabia"],
    ["Weather2Travel", "马斯喀特 12 月日出日落与海水温度"],
    ["Booking.com · DiscoverCars · Google Maps", "住宿、租车、路线与餐厅信息"],
    ["OpenStreetMap", "本页所有坐标与驾车路网几何（Nominatim / Photon / OSRM）"],
  ],

  /* ---------- 信息可信度分级 ---------- */
  confidence: [
    ["已核实的指定日期价格与库存", "全部住宿价格（Booking.com）；租车价格（DiscoverCars）；均为 2026-12-05 查询"],
    ["近期参考价", "Wadi Shab 渡船每人往返 OMR 1；2026 年 12 月油价 M91 OMR 0.229/L"],
    ["已广告但未确认可用", "所有海豚船价格和时段；尤其是 Ahlan Arabia 的 08:00 时段"],
    ["未核实估算", "餐饮价格；油耗；部分短距离分段（标“约”的）"],
    ["需要直接确认", "见预订清单“提前确认”一节"],
  ],

  /* ---------- 12 月中旬马斯喀特日程与安全 ---------- */
  daylight: [
    "12 月中旬马斯喀特日出约 06:41、日落约 17:22（尼兹瓦日出约 06:47）。",
    "Wadi Shab 渡船通常 08:00–17:00 运行，最后一班随季节变化，到达时须当面问清。",
    "13:00 前必须过河开始徒步，16:45 前回到渡口。",
    "洞穴要游过窄缝，水深，只在体力和水况允许时进去。",
    "12 月马斯喀特海水均温约 25°C，不需要湿衣。",
  ],
};
