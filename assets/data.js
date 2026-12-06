/* ==========================================================================
   阿曼 4 天 3 晚自驾 · 共享数据（两个方案通用）
   来源：（2026年12月17–20日）(1).docx 与 (3).docx
   坐标：OpenStreetMap（Nominatim / Photon / Overpass）
   图片：Wikimedia Commons，逐张标注作者与许可（imgCredits）
   ========================================================================== */
window.DATA = {
  meta: {
    title: "阿曼 4 天 3 晚自驾",
    dates: "2026 年 12 月 17 – 20 日",
    compiled: "两套方案定稿于 2026-12-05 / 12-06",
  },

  /* ---------- 选方案：首页对照 ---------- */
  chooser: {
    title: "先选一个：这 4 天要不要往内陆跑一趟？",
    lead: "两套方案都从迪拜坐 Al Khanjry 大巴进马斯喀特、在机场取还车，共用的部分（大巴、租车、海豚船比价）完全一致。"
      + "差别只在 12/18 到 12/19 这两天怎么过——换方案不会影响你已经查过的大巴和租车。",
    options: [
      {
        key: "nizwa",
        label: "去尼兹瓦",
        routeTag: "路线 E",
        headline: "山羊市场 + 老城集市 + 堡垒日落",
        points: [
          "12/18 清晨拍周五山羊拍卖，上午在尼兹瓦老城的集市和堡垒外墙逛（不再往山里跑）",
          "12/18 傍晚在马特拉堡垒看 S 湾落日，12/19 上午出海看海豚",
          "只多约 240 公里自驾，12/17 一整天在路上（大巴 7 小时 + 自驾 2 小时）",
        ],
        facts: [["自驾", "466 km"], ["阿曼境内", "AED 1,332"], ["全程", "AED 1,677"], ["换酒店", "1 次"]],
        best: "想看看内陆老城和山羊市场、不介意 12/17 长途的人",
      },
      {
        key: "muscat",
        label: "不去尼兹瓦",
        routeTag: "马斯喀特周边",
        headline: "渔村 + 蓝眼泪 + 城市日落",
        points: [
          "12/18 从清晨鱼市开始：Sidab 渔村、海豚船、东海岸山路一路到 Yiti 日落，天黑后去找蓝眼泪",
          "12/19 马特拉老集市 → Qurum 海滩 → 瞭望塔看滨海大道蓝调",
          "只有 237 公里自驾，每天开车不超过 3 小时，全程住 2 家（都在海边/机场旁）",
        ],
        facts: [["自驾", "237 km"], ["阿曼境内", "AED 1,257"], ["全程", "AED 1,602"], ["换酒店", "1 次"]],
        best: "不想长时间开车、更想看海和渔村的人",
      },
    ],
    note: "两套方案的差额主要在住宿与里程：不去尼兹瓦省约 AED 75（阿曼境内），也少了 12/17 一整天在路上；但去尼兹瓦才有山羊市场和老城集市这两个「只有内陆才有」的画面。",
  },

  /* ---------- 大巴（两套方案完全一致） ---------- */
  bus: {
    intro: "12/17 从迪拜坐 Al Khanjry Transport 的私营大巴到马斯喀特。迪拜 RTA 和 Mwasalat 合营的 201 路 2023 年停运后至今没恢复，目前迪拜出发主要靠这家。",
    tableHead: ["项目", "内容", "状态"],
    table: [
      ["上车点", "Deira，DNATA 大楼后面的 Al Khanjry 办公室，靠近 Abu Hail 地铁站", "2026 年第三方资料"],
      ["发车时间", "每天 07:00、15:00、21:00；本行程坐 07:00", "出发前用 WhatsApp 再确认"],
      ["车程", "约 6–7 小时，途经苏哈尔，官方未公布到达时间", "估算"],
      ["下车点", "马斯喀特 Ruwi", "待确认"],
      ["票价", "网上订每人 AED 90，现场买每人 AED 100", "2026 年第三方资料"],
      ["离境费", "过阿联酋边境时每人 AED 35", "已核实"],
      ["订票", "alkhanjryonline.com；WhatsApp +968 9255 0199 或 +968 9241 9799；迪拜电话 +971 4 295 9390", "—"],
    ],
    tips: [
      "只在官网、WhatsApp 或办公室订。第三方平台 12go 上有乘客反映付了钱没收到票、按时间去了也没车。",
      "问清楚 07:00 这班的上车点、能否在马斯喀特机场附近下车，以及行李限额。",
      "订票时一般要提供护照信息，出发当天带上护照原件。",
    ],
    alternatives: [
      "Mwasalat 203 路从沙迦 Al Jubail 车站发车，资料列有 06:30、15:30、20:30 三班，单程约 AED 95；以 mwasalat.om 为准。",
      "飞机：迪拜或阿布扎比飞马斯喀特约 1 小时，最省体力，机票不在本预算内。",
    ],
    entry: "入境阿曼：签证和入境条件取决于你们各自的护照。出发前请到阿曼皇家警察（ROP）官网，或通过航司、使馆渠道确认，本攻略不做假设。",
    mapNote: "迪拜到马斯喀特这段坐大巴，不并入自驾主图——单独画在下面这张小图上，免得主图被拉得看不开。",
  },

  /* ---------- 图片（Wikimedia Commons，逐张署名） ---------- */
  imgCredits: {
    /* 两套方案共用 */
    dolphin: { file: "assets/img/dolphin.jpg", sm: "assets/img/dolphin-sm.jpg", author: "Philipp Weigell（derivative: Donkey shot）", license: "CC BY 3.0", page: "https://commons.wikimedia.org/wiki/File:Dolphins_Oman-2.jpg" },
    marina: { file: "assets/img/bustan.jpg", sm: "assets/img/bustan-sm.jpg", author: "Christoph Strässler", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Coast_near_Muscat_with_Al_Bustan_Palace_Hotel.jpg" },
    bustan: { file: "assets/img/bustan.jpg", sm: "assets/img/bustan-sm.jpg", author: "Christoph Strässler", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Coast_near_Muscat_with_Al_Bustan_Palace_Hotel.jpg" },
    jissah: { file: "assets/img/jissah.jpg", sm: "assets/img/jissah-sm.jpg", author: "dronepicr", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Aerial_view_of_Turtle_Beach_in_Bandar_Jissah,_Oman_(53696857787).jpg" },
    qantab: { file: "assets/img/qantab.jpg", sm: "assets/img/qantab-sm.jpg", author: "Allan Henderson", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Qantab_and_Qantab_Beach_(31144173757).jpg" },
    yiti: { file: "assets/img/yiti.jpg", sm: "assets/img/yiti-sm.jpg", author: "A1000", license: "CC0", page: "https://commons.wikimedia.org/wiki/File:Beach-oman-2.jpg" },
    muttrah_fort: { file: "assets/img/muttrah_fort.jpg", sm: "assets/img/muttrah_fort-sm.jpg", author: "yeowatzup", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Muttrah_Fort,_Muscat,_Oman_(4324651138).jpg" },
    corniche: { file: "assets/img/corniche.jpg", sm: "assets/img/corniche-sm.jpg", author: "Muiad123", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Muttrah_corniche_(3).jpg" },
    souq_muttrah: { file: "assets/img/souq_muttrah.jpg", sm: "assets/img/souq_muttrah-sm.jpg", author: "Shawn Stephens", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Muttrah_Souq.jpg" },
    /* 去尼兹瓦方案 */
    goat: { file: "assets/img/goat.jpg", sm: "assets/img/goat-sm.jpg", author: "Andries Oudshoorn", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Nizwa_goat_market_(12).jpg" },
    souq_nizwa: { file: "assets/img/souq_nizwa.jpg", sm: "assets/img/souq_nizwa-sm.jpg", author: "Dr. Thomas Liptak", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Oman,_Nizwa,_Souq_(Basar).jpg" },
    fort_nizwa: { file: "assets/img/fort_nizwa.jpg", sm: "assets/img/fort_nizwa-sm.jpg", author: "Dr. Thomas Liptak", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Oman,_Nizwa,_Fort_Nizwa.jpg" },
    nizwa_fort: { file: "assets/img/nizwa_fort.jpg", sm: "assets/img/nizwa_fort-sm.jpg", author: "dconvertini", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Nizwa_Fort,_Oman_2024_15.jpg" },
    nizwa_city: { file: "assets/img/nizwa_city.jpg", sm: "assets/img/nizwa_city-sm.jpg", author: "dconvertini", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Nizwa_Fort,_Oman_2024_3.jpg" },
    nizwa_pottery: { file: "assets/img/nizwa_pottery.jpg", sm: "assets/img/nizwa_pottery-sm.jpg", author: "Taha Al-Hayali", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Earthenware_of_Nizwa_Souq_I.jpg" },
    nizwa_night: { file: "assets/img/nizwa_night.jpg", sm: "assets/img/nizwa_night-sm.jpg", author: "Davide Mauro", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Nizwa_by_night_01.jpg" },
    muttrah_port: { file: "assets/img/muttrah_port.jpg", sm: "assets/img/muttrah_port-sm.jpg", author: "Diego Delso", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Puerto_de_Mutrah,_Om%C3%A1n,_2024-08-14,_DD_04.jpg" },
    /* 不去尼兹瓦方案 */
    al_alam: { file: "assets/img/al_alam.jpg", sm: "assets/img/al_alam-sm.jpg", author: "Diego Delso", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Palacio_de_Al_Alam,_Mascate,_Om%C3%A1n,_2024-08-14,_DD_30.jpg" },
    fish_market: { file: "assets/img/fish_market.jpg", sm: "assets/img/fish_market-sm.jpg", author: "JK Werner", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Muttrah_fish_market_(5326377617).jpg" },
    sidab: { file: "assets/img/sidab.jpg", sm: "assets/img/sidab-sm.jpg", author: "Karananand2", license: "CC0", page: "https://commons.wikimedia.org/wiki/File:Marina_Bandar_al_Rowdha,_Sidab.jpg" },
    khayran: { file: "assets/img/khayran.jpg", sm: "assets/img/khayran-sm.jpg", author: "Erfan.arafat", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Bandar_Khayran,_Muscat,_Sultanate_of_Oman.jpg" },
    qurum: { file: "assets/img/qurum.jpg", sm: "assets/img/qurum-sm.jpg", author: "Alexey Komarov", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Qurum_Beach_in_Muscat_2019-11-30.jpg" },
    tower: { file: "assets/img/tower.jpg", sm: "assets/img/tower-sm.jpg", author: "Diego Delso", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Torre_de_vigilancia_de_Riyam,_Mascate,_Om%C3%A1n,_2024-08-14,_DD_58.jpg" },
    bio: { file: "assets/img/bio.jpg", sm: "assets/img/bio-sm.jpg", author: "Doricono", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Sea_sparkle_at_Kamakura_Yuigahama_Beach,_Japan_on_March_2017.jpg" },
  },

  /* ---------- 租车（两套方案一致，只有取车后去哪不同） ---------- */
  carHead: ["报价", "车型", "3 天总价", "保险", "押金", "备注"],
  cars: [
    { plan: "Goldcar（DiscoverCars）", model: "Suzuki Dzire 或同级，经济型三厢，自动挡", total: "AED 253.59",
      ins: "碰撞损失豁免，自付额 AED 1,435；含盗抢险、第三者责任险、补充责任险",
      dep: "AED 1,435，须用主驾驶人名下的信用卡", note: "不限里程；取车前 48 小时可免费取消；供应商评分 8.1", best: true },
    { plan: "SIXT（DiscoverCars）", model: "Suzuki Swift 或同级，小型两厢", total: "AED 242.61",
      ins: "基础保障（未点开看自付额）", dep: "“中等押金”", note: "供应商评分 7.9；行李箱小" },
    { plan: "DiscoverCars（免押金报价）", model: "Hyundai Elantra 或同级", total: "AED 457.91",
      ins: "未展开", dep: "无", note: "专人接车取车；供应商评分 8.8；适合不想冻结信用卡额度的人" },
  ],
  licence: [
    "年龄 21–75 岁，持有正式驾照满 1 年。",
    "主驾驶人名下的信用卡，用于冻结押金。",
    "护照及入境记录。",
    "阿曼皇家警察允许持旅游签证的访客用本国驾照驾驶，最长 3 个月。",
    "驾照若非拉丁字母或阿拉伯文，常见要求是另带国际驾驶许可证。各租车公司要求不一，例如 SIXT 对多数国际客户要求国际驾照。以所订公司的租车条款为准。",
    "DiscoverCars 的价格会因“居住国”设置而变。本次查询使用网站默认值，下单前请改为主驾驶人的实际居住国并重新核价。",
  ],

  /* ---------- 两个方案共用的说明 ---------- */
  commonNotes: {
    currency: "汇率按 1 OMR = 9.551 AED、1 USD = 3.6725 AED 换算。",
    transfer: "大巴到 Ruwi 后打车去机场，约 OMR 10（估算，未核实）。",
    fuelRate: "阿曼 2026 年 12 月 M91 汽油约 OMR 0.229/L；山路加空调按 7.5 L/100 km 保守估计。按“满油取、满油还”，还车前加满。",
    tolls: "阿曼高速无过路费。",
    dolphinGeneral: "野生动物无法保证看到野生海豚，大部分运营商看不到也不退款，下单前问清楚退款政策。12 月马斯喀特海水和气温都舒适，早上海面通常较平静。",
  },
};
