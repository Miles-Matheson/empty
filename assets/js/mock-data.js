window.KZ_DATA = {
  industries: [
    { name: "电子信息", code: "IT", companies: 1842, resources: 526, growth: 11.8, color: "#1468ff" },
    { name: "先进装备制造", code: "EQ", companies: 1296, resources: 412, growth: 9.6, color: "#18c7c6" },
    { name: "石油化工", code: "PC", companies: 822, resources: 204, growth: 4.1, color: "#f28a05" },
    { name: "现代纺织服装", code: "TX", companies: 1088, resources: 218, growth: 5.4, color: "#6a7fb8" },
    { name: "食品加工", code: "FD", companies: 964, resources: 186, growth: 6.2, color: "#d2a318" },
    { name: "新能源", code: "NE", companies: 1165, resources: 438, growth: 16.7, color: "#10a66b" },
    { name: "新材料", code: "NM", companies: 1378, resources: 491, growth: 14.3, color: "#3a87ff" },
    { name: "生物医药", code: "BIO", companies: 736, resources: 365, growth: 12.9, color: "#e5484d" },
    { name: "海洋高新", code: "OC", companies: 552, resources: 173, growth: 8.8, color: "#0fa6ad" }
  ],
  regions: [
    { name: "福州", value: 92, parks: 18 },
    { name: "厦门", value: 88, parks: 14 },
    { name: "泉州", value: 84, parks: 21 },
    { name: "漳州", value: 66, parks: 12 },
    { name: "莆田", value: 54, parks: 8 },
    { name: "三明", value: 48, parks: 7 },
    { name: "南平", value: 44, parks: 6 },
    { name: "龙岩", value: 52, parks: 8 },
    { name: "宁德", value: 79, parks: 10 }
  ],
  chainNodes: [
    { id: "battery-material", name: "高端电池材料", industry: "新能源", health: 86, companies: 168, resources: 74, risk: "上游关键材料依赖度偏高", growth: "+18.6%", techHeat: 92, policyCoverage: 76 },
    { id: "semiconductor", name: "第三代半导体", industry: "电子信息", health: 81, companies: 126, resources: 88, risk: "中试平台供给不足", growth: "+14.2%", techHeat: 95, policyCoverage: 82 },
    { id: "marine-bio", name: "海洋生物活性物质", industry: "海洋高新", health: 74, companies: 64, resources: 41, risk: "产业化团队储备偏弱", growth: "+10.3%", techHeat: 78, policyCoverage: 69 }
  ],
  teams: [
    { id: "zju-energy", name: "浙江大学国际科创中心储能团队", location: "浙江杭州", school: "浙江大学", field: "固态电池 / 锂电池 / AI电池", fit: 96, level: 5, fitForFujian: "适配宁德新能源电池产业链核心节点", members: ["陆盈盈", "刘芷珊", "周其航"] },
    { id: "sjtu-robot", name: "上海交通大学智能装备与机器人团队", location: "上海", school: "上海交通大学", field: "工业机器人 / 高端装备控制", fit: 91, level: 5, fitForFujian: "适配泉州、厦门先进装备制造企业智能化改造", members: ["赵亦鸣", "秦书瑶", "黄砚"] },
    { id: "zju-polymer", name: "浙江大学高分子复合材料团队", location: "浙江杭州", school: "浙江大学", field: "高分子流变学 / 复合材料", fit: 94, level: 5, fitForFujian: "适配福建新材料与化工领域高值化需求", members: ["郑强"] },
    { id: "hust-semi", name: "华中科技大学半导体装备团队", location: "湖北武汉", school: "华中科技大学", field: "半导体工艺装备 / 精密制造", fit: 86, level: 4, fitForFujian: "适配厦门电子信息与第三代半导体产业链", members: ["谢临川", "许砺"] },
    { id: "xjtu-ocean", name: "西安交通大学海洋新能源团队", location: "陕西西安", school: "西安交通大学", field: "海上风电 / 电力系统", fit: 84, level: 4, fitForFujian: "适配福建沿海新能源与海洋高新融合场景", members: ["罗峻", "姚青澜"] },
    { id: "sysu-marine", name: "中山大学海洋生物资源团队", location: "广东广州", school: "中山大学", field: "海洋药物 / 生物活性物质", fit: 82, level: 4, fitForFujian: "适配厦门、福州海洋生物医药转化方向", members: ["梁知微", "何隽"] }
  ],
  projects: [
    {
      id: "solid-electrolyte",
      title: "高比能固态电解质界面调控技术",
      unit: "清华大学材料学院",
      location: "北京",
      field: "新能源",
      maturity: "中试阶段",
      fit: 88,
      radar: [92, 88, 75, 90, 82],
      authors: "陆盈盈，长聘教授/博士生导师，浙江大学；研究方向：锂电池、电化学催化转化、水系电池",
      transferTalent: {
        id: "teacher-zju-71ae850db0088477",
        name: "刘东",
        title: "教授/博士生导师",
        unit: "浙江大学光电科学与工程学院",
        field: "成果转化与产业对接"
      },
      tags: ["新能源", "电池材料", "高价值"],
      progress: "中试验证取得新进展，全国科技博览动态 06-21，完成百 Ah 级软包电芯稳定性验证。",
      summary: "固态电解质界面调控技术不与电池材料需求关键词高度重合",
      analysis: "大模型识别该项目与福建宁德动力电池产业链上游材料短板高度相关。技术定位于电池产业链上游材料环节，正对应宁德动力电池产业链上游材料短板。",
      moat: "核心专利覆盖电解质配方、界面涂层和低温循环工艺。",
      radar: [92, 88, 75, 90, 82],
      stats: [
        { label: "技术领域匹配度", value: "92分" },
        { label: "产业链契合度", value: "88分" },
        { label: "成果成熟度", value: "75分" },
        { label: "团队实力", value: "90分" }
      ]
    },
    {
      id: "etching-equipment",
      title: "面向第三代半导体的高精密刻蚀装备",
      unit: "华中科技大学机械学院",
      location: "湖北武汉",
      field: "电子信息",
      maturity: "样机验证",
      fit: 85,
      authors: "张教授团队，华中科技大学机械学院；研究方向：半导体工艺装备、精密制造",
      tags: ["电子信息", "半导体装备"],
      progress: "样机进入企业联合验证阶段，工艺均匀性指标提升。",
      summary: "适合对接厦门电子信息产业链，支撑关键工艺装备补链。",
      analysis: "该项目瞄准第三代半导体制造关键装备，契合厦门电子信息产业升级需求，填补产业链装备环节短板。",
      moat: "具备腔体结构设计、等离子体控制和工艺参数数据库积累。",
      radar: [88, 82, 70, 85, 78],
      stats: [
        { label: "技术领域匹配度", value: "88分" },
        { label: "产业链契合度", value: "82分" },
        { label: "成果成熟度", value: "70分" },
        { label: "团队实力", value: "85分" }
      ]
    },
    {
      id: "marine-polysaccharide",
      title: "海洋源活性多糖绿色提取与高值利用",
      unit: "中山大学海洋科学学院",
      location: "广东广州",
      field: "海洋高新",
      maturity: "实验室阶段",
      fit: 82,
      authors: "李教授团队，中山大学海洋科学学院；研究方向：海洋药物、生物活性物质",
      tags: ["海洋高新", "生物医药"],
      progress: "已完成多批次稳定性实验，正在开展应用场景验证。",
      summary: "可支撑福建海洋生物资源向医用材料和功能食品方向转化。",
      analysis: "福建拥有丰富的海洋生物资源，该技术可有效提升资源附加值，契合海洋经济发展战略。",
      moat: "形成低温萃取、活性保持和规模化纯化工艺组合。",
      radar: [80, 78, 68, 82, 85],
      stats: [
        { label: "技术领域匹配度", value: "80分" },
        { label: "产业链契合度", value: "78分" },
        { label: "成果成熟度", value: "68分" },
        { label: "团队实力", value: "82分" }
      ]
    },
    {
      id: "wcbs-brake-system",
      title: "新一代智能线控制动系统WCBS2.0",
      unit: "芜湖伯特利电子控制系统",
      location: "安徽芜湖",
      field: "电子信息",
      maturity: "产业化阶段",
      fit: 98,
      authors: "徐文泉；刘甲玉；吴立泉；张平平；杨云",
      tags: ["汽车电子", "突破卡脖子", "高价值"],
      progress: "本成果打破国外对线控制动技术的垄断，开发了集成式双冗余架构的WCBS2.0系统。",
      summary: "具备建压速度快、噪音低、能量回收效率高等优势，可全面满足L3+及以上级别自动驾驶的需求。",
      analysis: "该项目实现了线控制动系统的国产化替代，打破了国外技术垄断，填补了国内高端汽车电子领域的空白。",
      moat: "拥有18项核心专利，建压时间≤150ms，能量回收率提升25%。",
      radar: [95, 92, 98, 85, 90],
      stats: [
        { label: "技术领域匹配度", value: "95分" },
        { label: "产业链契合度", value: "92分" },
        { label: "成果成熟度", value: "98分" },
        { label: "团队实力", value: "85分" }
      ]
    },
    {
      id: "pla-fiber",
      title: "功能聚乳酸纤维制备技术及卫生产品开发",
      unit: "芜湖福派卫生用品 / 安徽工程大学",
      location: "安徽芜湖",
      field: "新材料",
      maturity: "中试阶段",
      fit: 95,
      authors: "邢剑；程胜",
      tags: ["新材料", "生物基材料", "高价值"],
      progress: "采用改性聚乳酸熔纺技术，开发了具有广谱抗菌和高亲水性的全降解生物基纤维。",
      summary: "从源头解决了卫生用品的白色污染危机，抑菌率>99.5%，180天内完全降解。",
      analysis: "针对传统卫材难降解的问题，该技术实现了100%全降解，符合国家绿色发展战略。",
      moat: "广谱抗菌性能突出，生产成本降低15%，预计转化估值5000万元。",
      radar: [88, 90, 85, 92, 80],
      stats: [
        { label: "技术领域匹配度", value: "88分" },
        { label: "产业链契合度", value: "90分" },
        { label: "成果成熟度", value: "85分" },
        { label: "团队实力", value: "92分" }
      ]
    },
    {
      id: "microfluidic-chip",
      title: "医用微流控芯片进样过滤装置",
      unit: "安徽福贸生物科技有限公司",
      location: "安徽合肥",
      field: "生物医药",
      maturity: "小批量生产",
      fit: 92,
      authors: "戴江",
      tags: ["生物医药", "POCT诊断"],
      progress: "创新设计了内置超声震荡与阶梯滤膜的进样消杀一体化装置。",
      summary: "显著提升了核酸检测的效率与安全性，过滤效率提升40%，消杀彻底率100%。",
      analysis: "针对当前POCT微流控芯片在复杂样本进样时易堵塞且存在交叉污染风险的痛点。",
      moat: "拥有3件授权专利，样本损耗<1%，防交叉污染技术领先。",
      radar: [90, 85, 82, 88, 85],
      stats: [
        { label: "技术领域匹配度", value: "90分" },
        { label: "产业链契合度", value: "85分" },
        { label: "成果成熟度", value: "82分" },
        { label: "团队实力", value: "88分" }
      ]
    },
    {
      id: "intelligent-dosing",
      title: "物料智能计量投料系统V1.0",
      unit: "安徽赛立科硅材料有限公司",
      location: "安徽芜湖",
      field: "电子信息",
      maturity: "产业化阶段",
      fit: 90,
      authors: "曹大志；余宇航",
      tags: ["智能制造", "工业自动化"],
      progress: "基于高精度传感器阵列与自适应PID闭环控制算法，构建的化工原料全自动配料投料系统。",
      summary: "实现了对粉体与液体物料的微米级动态计量，大幅提升了下游硅材料产品的批次稳定性。",
      analysis: "该系统实现了计量精度±0.1%，人工替代率85%，能耗降低20%。",
      moat: "拥有1件软著授权，闭环控制技术成熟，降本增效效果显著。",
      radar: [85, 95, 90, 82, 88],
      stats: [
        { label: "技术领域匹配度", value: "85分" },
        { label: "产业链契合度", value: "95分" },
        { label: "成果成熟度", value: "90分" },
        { label: "团队实力", value: "82分" }
      ]
    },
    {
      id: "nag-fermentation",
      title: "N-乙酰氨基葡萄糖的发酵生产方法",
      unit: "安徽丰原发酵技术工程研究",
      location: "安徽蚌埠",
      field: "生物医药",
      maturity: "产业化阶段",
      fit: 89,
      authors: "穆晓玲；毕从胜；唐浩等",
      tags: ["生物医药", "合成生物学"],
      progress: "采用合成生物学重组基因工程菌株，通过底物高密度发酵直接合成N-乙酰氨基葡萄糖。",
      summary: "突破传统甲壳素酸水解法的高污染和低得率瓶颈，是绿色生物制造的典型成果。",
      analysis: "产物滴度达120g/L，转化率45%，环保减排90%，拥有5件发明专利。",
      moat: "高产菌株技术成熟，绿色制造工艺领先，环保效益显著。",
      radar: [92, 88, 85, 95, 86],
      stats: [
        { label: "技术领域匹配度", value: "92分" },
        { label: "产业链契合度", value: "88分" },
        { label: "成果成熟度", value: "85分" },
        { label: "团队实力", value: "95分" }
      ]
    },
    {
      id: "thermal-storage-material",
      title: "蓄热调温多功能复合材料及其制备方法",
      unit: "安徽元梦生物基材料科技",
      location: "安徽合肥",
      field: "新材料",
      maturity: "实验室小试",
      fit: 86,
      authors: "张丽；袁梦；张志成",
      tags: ["新材料", "相变储能"],
      progress: "利用石墨烯纳米片网络包裹固液相变材料微胶囊，制备出的新型建筑及穿戴调温基材。",
      summary: "兼具高导热性、高焓值与优异的柔韧性，有效解决了传统相变材料易泄漏和导热差的问题。",
      analysis: "相变潜热185J/g，导热系数2.5W/m·K，循环寿命>5000次，已发表2篇学术论文。",
      moat: "高导热相变材料技术领先，热管理应用前景广阔。",
      radar: [95, 75, 80, 85, 90],
      stats: [
        { label: "技术领域匹配度", value: "95分" },
        { label: "产业链契合度", value: "75分" },
        { label: "成果成熟度", value: "80分" },
        { label: "团队实力", value: "85分" }
      ]
    }
  ],
  achievements: [
    { 
      id: "a1", name: "新一代智能线控制动系统WCBS2.0的研发及产业化", unit: "芜湖伯特利电子控制系统", field: "汽车电子", maturity: "产业化阶段", fit: 98,
      authors: "徐文泉；刘甲玉；吴立泉；张平平；杨云", department: "安徽省科学技术厅", regId: "2025N993Y00010969", date: "2025-12-30",
      summary: "本成果打破国外对线控制动技术的垄断，开发了集成式双冗余架构的WCBS2.0系统。具备建压速度快、噪音低、能量回收效率高等优势，可全面满足L3+及以上级别自动驾驶的需求。",
      stats: [{ label: "建压时间", value: "≤150ms" }, { label: "能量回收率", value: "提升25%" }, { label: "核心专利", value: "18项" }, { label: "预估产值", value: "3.5亿/年" }],
      tags: ["突破卡脖子", "L3+自动驾驶", "全国产化替代"], radar: [95, 92, 98, 85, 90]
    },
    { 
      id: "a2", name: "功能聚乳酸纤维制备技术及卫生产品的开发", unit: "芜湖福派卫生用品 / 安徽工程大学", field: "新材料", maturity: "中试阶段", fit: 95,
      authors: "邢剑；程胜", department: "安徽省科学技术厅", regId: "2025N993Y00010967", date: "2025-12-30",
      summary: "本项目针对传统卫材难降解的问题，采用改性聚乳酸熔纺技术，开发了具有广谱抗菌和高亲水性的全降解生物基纤维。从源头解决了卫生用品的白色污染危机。",
      stats: [{ label: "抑菌率", value: ">99.5%" }, { label: "降解周期", value: "180天" }, { label: "生产成本", value: "降低15%" }, { label: "转化估值", value: "5000万" }],
      tags: ["100%全降解", "广谱抗菌", "生物基材料"], radar: [88, 90, 85, 92, 80]
    },
    { 
      id: "a3", name: "一种便于消杀的医用微流控芯片进样过滤装置", unit: "安徽福贸生物科技有限公司", field: "生物医药", maturity: "小批量生产", fit: 92,
      authors: "戴江", department: "安徽省科学技术厅", regId: "2025N993Y00010998", date: "2025-12-30",
      summary: "针对当前POCT微流控芯片在复杂样本进样时易堵塞且存在交叉污染风险的痛点，创新设计了内置超声震荡与阶梯滤膜的进样消杀一体化装置，显著提升了核酸检测的效率与安全性。",
      stats: [{ label: "过滤效率", value: "提升40%" }, { label: "样本损耗", value: "<1%" }, { label: "消杀彻底率", value: "100%" }, { label: "授权专利", value: "3件" }],
      tags: ["POCT诊断", "微流控", "防交叉污染"], radar: [90, 85, 82, 88, 85]
    },
    { 
      id: "a4", name: "物料智能计量投料系统V1.0", unit: "安徽赛立科硅材料有限公司", field: "智能制造", maturity: "产业化阶段", fit: 90,
      authors: "曹大志；余宇航", department: "安徽省科学技术厅", regId: "2025N993Y00010893", date: "2025-12-30",
      summary: "基于高精度传感器阵列与自适应PID闭环控制算法，构建的化工原料全自动配料投料系统。实现了对粉体与液体物料的微米级动态计量，大幅提升了下游硅材料产品的批次稳定性。",
      stats: [{ label: "计量精度", value: "±0.1%" }, { label: "人工替代率", value: "85%" }, { label: "能耗降低", value: "20%" }, { label: "软著授权", value: "1件" }],
      tags: ["闭环控制", "高精度计量", "降本增效"], radar: [85, 95, 90, 82, 88]
    },
    { 
      id: "a5", name: "一种N-乙酰氨基葡萄糖的发酵生产方法", unit: "安徽丰原发酵技术工程研究", field: "生物医药", maturity: "产业化阶段", fit: 89,
      authors: "穆晓玲；毕从胜；唐浩等", department: "安徽省科学技术厅", regId: "2025N993Y00011012", date: "2025-12-31",
      summary: "突破传统甲壳素酸水解法的高污染和低得率瓶颈，采用合成生物学重组基因工程菌株，通过底物高密度发酵直接合成N-乙酰氨基葡萄糖，是绿色生物制造的典型成果。",
      stats: [{ label: "产物滴度", value: "120g/L" }, { label: "转化率", value: "45%" }, { label: "环保减排", value: "90%" }, { label: "发明专利", value: "5件" }],
      tags: ["合成生物学", "绿色制造", "高产菌株"], radar: [92, 88, 85, 95, 86]
    },
    { 
      id: "a6", name: "一种蓄热调温多功能复合材料及其制备方法与应用", unit: "安徽元梦生物基材料科技", field: "新材料", maturity: "实验室小试", fit: 86,
      authors: "张丽；袁梦；张志成", department: "安徽省科学技术厅", regId: "2025N993Y00010900", date: "2025-12-30",
      summary: "利用石墨烯纳米片网络包裹固液相变材料微胶囊，制备出的新型建筑及穿戴调温基材。其兼具高导热性、高焓值与优异的柔韧性，有效解决了传统相变材料易泄漏和导热差的问题。",
      stats: [{ label: "相变潜热", value: "185J/g" }, { label: "导热系数", value: "2.5W/m·K" }, { label: "循环寿命", value: ">5000次" }, { label: "学术论文", value: "2篇" }],
      tags: ["相变储能", "高导热", "热管理"], radar: [95, 75, 80, 85, 90]
    }
  ],
  talents: [
    {
      id: "liudong", name: "刘东", title: "教授 / 博士生导师", degree: "博士",
      unit: "浙江大学光电科学与工程学院", location: "浙江杭州", address: "玉泉校区教三231室", email: "liudongopt@zju.edu.cn",
      field: "光学检测、激光雷达、机器视觉、深度学习、成果转化与产业对接",
      bio: "浙江大学光电科学与工程学院教授、博士生导师，极端光学技术与仪器重点实验室副主任。长期从事光学检测、激光雷达、机器视觉、深度学习等领域的研究工作，同时致力于科技成果转化与产业对接，在高校成果产业化方面具有丰富经验。",
      stats: [{ label: "职务", value: "重点实验室副主任" }, { label: "主页访问", value: "46万+" }, { label: "研究方向", value: "4个" }],
      tags: ["成果转化专家", "光学检测", "激光雷达", "机器视觉"], radar: [88, 90, 85, 92, 94],
      transformedExperts: [
        {
          id: "zju-expert-1", name: "郑强", affiliation: "浙江大学",
          achievement: "产生经济效益近90亿元", tags: ["4000余条家电业模糊化应用"]
        },
        {
          id: "zju-expert-2", name: "杨强", affiliation: "浙江大学",
          achievement: "14项核心专利转可转化", tags: ["芯片量产销售超2000万颗"]
        },
        {
          id: "zju-expert-3", name: "周昆", affiliation: "浙江大学",
          achievement: "多项技术实现产业落地", tags: ["成果转化20余项"]
        },
        {
          id: "zju-expert-4", name: "杨强", affiliation: "浙江大学",
          achievement: "成果转化类+AVS标准产业化", tags: ["多项技术实现产业落地"]
        },
        {
          id: "zju-expert-5", name: "赵春辉", affiliation: "浙江大学",
          achievement: "多项技术实现产业落地", tags: ["成果转化20余项"]
        },
        {
          id: "zju-expert-6", name: "刘东", affiliation: "浙江大学",
          achievement: "成果转化20余项", tags: ["华为/阿里产业化合作"]
        },
        {
          id: "zju-expert-7", name: "卢霄", affiliation: "浙江大学",
          achievement: "成果转化类+AVS标准产业化", tags: ["科大讯飞/网新合作研究中心"]
        },
        {
          id: "zju-expert-8", name: "陈华钧", affiliation: "浙江大学",
          achievement: "华为/阿里产业化合作", tags: ["医疗器械注册证（产品化）"]
        },
        {
          id: "zju-expert-9", name: "庄越挺", affiliation: "浙江大学",
          achievement: "科大讯飞/网新合作研究中心", tags: ["产学研多项产业化"]
        },
        {
          id: "zju-expert-10", name: "吴健", affiliation: "浙江大学",
          achievement: "医疗器械注册证（产品化）", tags: ["产学研多项产业化"]
        }
      ],
      relations: [
        { type: "所属单位", items: ["浙江大学光电科学与工程学院", "极端光学技术与仪器重点实验室"] },
        { type: "研究领域", items: ["光学检测", "激光雷达", "机器视觉", "深度学习"] },
        { type: "核心职能", items: ["成果转化与产业对接", "重点实验室副主任", "博士生培养"] }
      ]
    },
    {
      id: "lu", name: "陆盈盈", title: "长聘教授 / 博士生导师", degree: "工学博士",
      unit: "浙江大学化学工程与生物工程学院", location: "浙江杭州", address: "杭州市浙大路38号科工楼", email: "yingyinglu@zju.edu.cn",
      field: "锂电池、电化学催化转化、水系电池、AI预测电池寿命",
      bio: "浙江大学长聘教授、博士生导师，从事新能源相关研究工作，在锂电、液流电池、固态电池、多价金属电池以及AI预测电池寿命方面具有长期研究经验。在Nat. Mater., Nat. Energy等期刊发表多篇论文，为2021-2023爱思唯尔中国地区高被引学者。",
      stats: [{ label: "国内/外专利", value: "10余项" }, { label: "高被引学者", value: "连续3年" }, { label: "顶刊论文", value: "数篇" }],
      tags: ["全球高被引学者", "发明专利 18 件", "麻省理工创新35人"], radar: [96, 94, 88, 79, 91],
      transformedExperts: [
        {
          id: "fzu-expert-1", name: "陈明志", affiliation: "福州大学",
          achievement: "创办北卡科技CEO", tags: ["创办北卡科技CEO"]
        },
        {
          id: "fzu-expert-2", name: "郭昌", affiliation: "福州大学",
          achievement: "成果投入企业实际应用", tags: ["成果投入企业实际应用"]
        },
        {
          id: "fzu-expert-3", name: "陈星", affiliation: "福州大学",
          achievement: "专利转让2件+产业化项目", tags: ["专利转让2件+产业化项目"]
        },
        {
          id: "fzu-expert-4", name: "郭文忠", affiliation: "福州大学",
          achievement: "干万级产业化项目", tags: ["干万级产业化项目"]
        },
        {
          id: "fzu-expert-5", name: "陈国龙", affiliation: "福州大学",
          achievement: "产学研多项产业化", tags: ["产学研多项产业化"]
        },
        {
          id: "fzu-expert-6", name: "陈羽中", affiliation: "福州大学",
          achievement: "4项产学合作产业化", tags: ["4项产学合作产业化"]
        },
        {
          id: "fzu-expert-7", name: "郑柏涵", affiliation: "福州大学",
          achievement: "福耀玻璃生产线合作", tags: ["福耀玻璃生产线合作"]
        },
        {
          id: "fzu-expert-8", name: "刘延华", affiliation: "福州大学",
          achievement: "成果应用于多家单位", tags: ["成果应用于多家单位"]
        },
        {
          id: "fzu-expert-9", name: "张栋", affiliation: "福州大学",
          achievement: "产业化+技术推广应用", tags: ["产业化+技术推广应用"]
        },
        {
          id: "fzu-expert-10", name: "柯道", affiliation: "福州大学",
          achievement: "多项示范应用项目", tags: ["多项示范应用项目"]
        },
        {
          id: "fzu-expert-11", name: "於志勇", affiliation: "福州大学",
          achievement: "群智感知平台产业化", tags: ["群智感知平台产业化"]
        },
        {
          id: "fzu-expert-12", name: "刘谭辉", affiliation: "福州大学",
          achievement: "产学合作产业化项目", tags: ["产学合作产业化项目"]
        }
      ],
      relations: [
        { type: "合作学者", items: ["王飞研究员 (复旦大学)", "彭章泉教授 (大连化物所)", "陈海锋教授 (浙大)"] },
        { type: "关联机构", items: ["浙江大学杭州国际科创中心", "天目山实验室", "宁德时代"] },
        { type: "核心成果", items: ["《麻省理工科技评论》35人", "《Nature Materials》顶刊论文", "锂电池界面强化机理"] }
      ]
    },
    { 
      id: "zheng", name: "郑强", title: "求是特聘教授 / 长江学者", degree: "工学博士", 
      unit: "浙江大学高分子科学与工程学系", location: "浙江杭州", address: "紫金港校区和同苑6幢高二439", email: "zhengqiang@zju.edu.cn", 
      field: "高分子流变学、多组分聚合物材料结构与性能、高分子复合材料", 
      bio: "教育部“长江学者奖励计划”特聘教授、国家杰出青年科学基金获得者。主要从事聚合物流变学、高分子复合材料研究。在多相/多组分复杂高分子填充体系流变学研究方面取得一系列成果，提出被国际上誉为“The model of Song and Zheng”的“两相流变”模型。",
      stats: [{ label: "SCI论文", value: "710余篇" }, { label: "国家级项目", value: "40余项" }, { label: "发明专利", value: "80余件" }, { label: "经济效益", value: "约90亿元" }],
      tags: ["国家杰青", "国家级项目40余项", "发明专利80余件"], radar: [98, 92, 96, 85, 94],
      relations: [
        { type: "合作学者", items: ["Song (合作提出流变模型)", "吴子牛教授 (清华)", "吴一弦教授 (北化)"] },
        { type: "关联机构", items: ["太原理工大学", "贵州大学", "高分子合成与物理化学国家重点实验室"] },
        { type: "核心成果", items: ["The model of Song and Zheng 两相流变模型", "近90亿元经济效益转化"] }
      ]
    },
    { 
      id: "diao", name: "刁常宇", title: "副教授", degree: "博士", 
      unit: "浙江大学文化遗产研究院 / 艺术与考古学院", location: "浙江杭州", address: "浙江大学西溪校区", email: "dcy@zju.edu.cn", 
      field: "文物数字化、计算机图形学、计算机视觉、虚拟现实", 
      bio: "浙江大学副教授，于浙江大学获得硕士和博士学位。现担任文化遗产研究院副院长、艺术与考古博物馆信息化主任、浙江大学文物数字化团队带头人。长期从事计算机图形学、计算机视觉等方向研究，在文物信息数字化技术领域处于国内前列水平。",
      stats: [{ label: "国家级项目", value: "多项" }, { label: "软著软件", value: "10+项" }, { label: "央视联播", value: "专题报道" }, { label: "学术论文", value: "13篇" }],
      tags: ["多项国家级项目", "十余项软著专利", "央视新闻联播报道"], radar: [90, 85, 92, 88, 95],
      relations: [
        { type: "合作学者", items: ["鲁东明教授 (浙江大学)", "李志荣研究员 (敦煌研究院)"] },
        { type: "关联机构", items: ["哈佛大学 (VR课程合作)", "敦煌莫高窟", "第一历史档案馆", "云冈石窟"] },
        { type: "核心成果", items: ["云冈石窟3窟、12窟复制", "结构光三维扫描原型系统", "《新闻联播》播报表彰"] }
      ]
    },
    { 
      id: "dai", name: "戴道锌", title: "求是特聘教授 / 杰青", degree: "博士", 
      unit: "浙江大学光电科学与工程学院", location: "浙江杭州", address: "浙江大学紫金港校区东五楼", email: "dxdai@zju.edu.cn", 
      field: "硅基光子集成、光互联、光传感、光计算、多模硅光子学", 
      bio: "浙江大学求是特聘教授、国家杰青、美国光学学会会士(OSA Fellow)。致力于高性能硅基光子集成器件及应用研究，开拓了非对称硅光子学、多模硅光子学等方向。在Science、Nature等顶刊发表论文380余篇，论文被引26900余次，入选全球前0.05%顶尖科学家榜单。",
      stats: [{ label: "国际顶刊", value: "380余篇" }, { label: "学术引用", value: "26900+" }, { label: "中美专利", value: "34项" }, { label: "特邀报告", value: "100余次" }],
      tags: ["国家杰青", "OSA Fellow", "全球顶尖科学家"], radar: [99, 94, 95, 96, 98],
      relations: [
        { type: "合作学者", items: ["John Bowers (UCSB)", "王世鹏 (专利共创)", "吴昊 (专利共创)"] },
        { type: "关联机构", items: ["美国加州大学UCSB分校", "瑞典皇家工学院", "光子学与技术国际合作联合实验室"] },
        { type: "核心成果", items: ["非对称硅光子学方向开拓", "全球前0.05%顶尖科学家", "《Optical and Quantum Electronics》Editor-in-Chief"] }
      ]
    },
    { 
      id: "wu", name: "吴明红", title: "中国工程院院士 / 校长", degree: "博士", 
      unit: "福州大学", location: "福建福州", address: "福州大学", email: "", 
      field: "环境、化学、化工、能源、石墨烯精准调控、污染治理", 
      bio: "中国工程院院士，现任福州大学党委书记、校长。主要从事环境、化学、化工、能源等领域的基础研究及应用开发。率先在国际上实现石墨烯及其复合环境功能材料的精准调控，研发了系列微尺度精确可控的氧化石墨烯精准筛分膜材料，开发了污染物治理、清洁能源生产与资源全量化绿色高效利用成套技术。",
      stats: [{ label: "学术论文", value: "400多篇" }, { label: "国家发明一等奖", value: "1项" }, { label: "国家自然二等奖", value: "2项" }, { label: "省部级一等奖", value: "3项" }],
      tags: ["中国工程院院士", "国家技术发明一等奖", "全国模范教师"], radar: [99, 98, 97, 95, 99],
      relations: [
        { type: "关联机构", items: ["福州大学", "上海大学", "中国科学院上海原子核研究所", "磷矿及共伴生资源全国重点实验室"] },
        { type: "社会职务", items: ["中国核学会常务理事", "福建省科协副主席", "中国工程科技发展战略福建研究院院长"] },
        { type: "核心成果", items: ["国家技术发明奖一等奖", "石墨烯精准筛分膜材料", "Nature等子刊论文400余篇"] }
      ]
    },
    { 
      id: "lai", name: "赖跃坤", title: "国家科创领军人才 / 教授", degree: "博士", 
      unit: "福州大学石油化工学院", location: "福建福州", address: "福州大学", email: "yklai@fzu.edu.cn", 
      field: "多相分离与过滤纯化、仿生表界面特殊浸润性、能源与环境催化", 
      bio: "福州大学教授/博导，英国皇家化学会会士(FRSC)。2018-2023连续入选科睿唯安“全球高被引科学家”，国家科创领军人才，福建省“闽江学者”特聘教授。长期从事多相分离与过滤纯化、环境与能源化工催化、仿生表界面特殊浸润性膜层开发等研究。发表SCI论文200多篇，引用23000余次，h-index为87。",
      stats: [{ label: "SCI论文", value: "200多篇" }, { label: "学术引用", value: "23000+" }, { label: "发明专利", value: "50余项" }, { label: "H-index", value: "87" }],
      tags: ["全球高被引科学家", "FRSC会士", "闽江学者"], radar: [95, 93, 96, 92, 94],
      relations: [
        { type: "合作机构", items: ["漳州旗滨光伏新能源科技有限公司", "苏州大学", "新加坡南洋理工大学", "德国明斯特大学"] },
        { type: "学术任职", items: ["英国皇家化学会会士(FRSC)"] },
        { type: "核心成果", items: ["光伏玻璃用水性减反膜", "二维氮化碳基催化材料设计", "超亲水g-C3N4基复合催化膜"] }
      ]
    },
    { 
      id: "yue", name: "岳源源", title: "教授 / 博导", degree: "工学博士", 
      unit: "福州大学石油化工学院", location: "福建福州", address: "福州大学", email: "yueyy@fzu.edu.cn", 
      field: "石油化工、环境保护催化材料及催化剂", 
      bio: "福州大学石油化工学院教授。主要从事石油加工和环境保护催化材料及催化剂的研究工作，特别是在梯级孔催化材料的科学设计和绿色合成、烟气脱硝及加氢异构等催化材料的制备和应用方面展开系列工作。获国家科技进步奖二等奖1项、中国化工学会基础研究成果奖一等奖1项，多项发明专利实现产业化转让。",
      stats: [{ label: "学术论文", value: "70余篇" }, { label: "授权专利", value: "76件" }, { label: "横向/纵向项目", value: "10余项" }, { label: "科技进步奖", value: "二等奖" }],
      tags: ["国家科技进步二等奖", "专利转让产业化", "中石化横向项目"], radar: [92, 95, 96, 90, 88],
      relations: [
        { type: "合作企业", items: ["中化泉州能源科技", "山东齐鲁华信高科", "中国石油技术开发"] },
        { type: "学术任职", items: ["中国化工学会理事", "中国能源学会专家委员会委员"] },
        { type: "核心成果", items: ["国家科学技术进步奖二等奖", "SSZ-13分子筛开发", "梯级孔分子筛制备与应用"] }
      ]
    }
  ],
    serviceOrgs: [
    {
      id: "east-center", name: "国家技术转移东部中心", area: "成果评价 / 技术交易", region: "华东", location: "上海市杨浦区", fit: 88,
      level: "国家级", cases: 1250, experts: 320, contact: "021-6888 2957",
      summary: "由科技部与上海市人民政府共同设立的国家级区域技术转移平台。具备完善的技术成果评估、确权、交易和投融资服务体系。",
      stats: [{ label: "促成交易额", value: "超150亿元" }, { label: "入库成果", value: "4.5万项" }, { label: "合作高校", value: "86所" }],
      tags: ["国家级平台", "跨区域技术转移", "科技金融结合"]
    },
    {
      id: "haixia-equity", name: "海峡股权交易中心科技金融部", area: "投融资 / 股权服务", region: "华东", location: "福建省福州市", fit: 84,
      level: "省级核心", cases: 480, experts: 56, contact: "0591-8722 4068",
      summary: "立足福建，辐射两岸，专门为科技型中小企业提供股权挂牌、定向增发、科技信用贷等一揽子多层次资本市场服务。",
      stats: [{ label: "服务科创企业", value: "2100+家" }, { label: "累计融资金额", value: "85亿元" }, { label: "上市培育", value: "12家" }],
      tags: ["科创板培育", "投贷联动", "政府引导基金"]
    },
    {
      id: "zhejiang-tech", name: "浙江省科技成果转化中心", area: "成果转化 / 产学研", region: "华东", location: "浙江省杭州市", fit: 86,
      level: "省级重点", cases: 860, experts: 180, contact: "0571-8795 3200",
      summary: "浙江省科技厅直属事业单位，专注于高校院所科技成果转化服务，建立了覆盖全省的技术转移网络体系。",
      stats: [{ label: "年转化项目", value: "1200+项" }, { label: "技术合同额", value: "120亿元" }, { label: "服务企业", value: "3500家" }],
      tags: ["产学研对接", "成果评估", "技术经纪人"]
    },
    {
      id: "jiangsu-innov", name: "江苏省产业技术研究院", area: "技术研发 / 产业化", region: "华东", location: "江苏省南京市", fit: 92,
      level: "省级旗舰", cases: 1580, experts: 450, contact: "025-8562 1000",
      summary: "江苏省重点打造的新型研发机构，采用研发作为产业、技术作为商品的理念，建立50余家专业研究所。",
      stats: [{ label: "专业研究所", value: "52家" }, { label: "技术转让收入", value: "28亿元" }, { label: "孵化企业", value: "320家" }],
      tags: ["新型研发机构", "专业所集群", "产业化加速"]
    },
    {
      id: "shandong-transfer", name: "山东省技术成果交易中心", area: "技术交易 / 成果评价", region: "华东", location: "山东省济南市", fit: 80,
      level: "省级", cases: 620, experts: 95, contact: "0531-8202 5800",
      summary: "山东省科技厅设立的区域性技术转移服务机构，重点服务新旧动能转换重大工程和海洋强省战略。",
      stats: [{ label: "交易总额", value: "65亿元" }, { label: "登记合同", value: "8200份" }, { label: "跨省对接", value: "1500次" }],
      tags: ["海洋科技", "新旧动能转换", "鲁企对接"]
    },
    {
      id: "wuhan-innov", name: "武汉东湖技术转移中心", area: "成果转化 / 投融资", region: "华中", location: "湖北省武汉市", fit: 85,
      level: "市级核心", cases: 720, experts: 140, contact: "027-8769 5000",
      summary: "依托武汉东湖高新区的高校和科研院所资源，为光电子、生物医药等产业提供专业化技术转移服务。",
      stats: [{ label: "服务项目", value: "1800+项" }, { label: "促成投资", value: "45亿元" }, { label: "合作高校", value: "23所" }],
      tags: ["光谷资源", "光电子专长", "产业基金对接"]
    },
    {
      id: "hunan-sci", name: "湖南省科技成果转化服务中心", area: "成果评估 / 技术经纪", region: "华中", location: "湖南省长沙市", fit: 82,
      level: "省级", cases: 550, experts: 88, contact: "0731-8418 7200",
      summary: "聚焦先进制造、新材料、现代农业等优势领域，提供全链条科技成果转化服务。",
      stats: [{ label: "评估项目", value: "950项" }, { label: "对接成功率", value: "68%" }, { label: "技术经纪人", value: "180人" }],
      tags: ["先进制造", "农业科技", "技术经纪"]
    },
    {
      id: "henan-tech", name: "河南省技术产权交易所", area: "技术交易 / 知识产权", region: "华中", location: "河南省郑州市", fit: 78,
      level: "省级", cases: 480, experts: 75, contact: "0371-6589 3000",
      summary: "河南省唯一的省级技术产权交易平台，重点服务装备制造、食品加工等传统产业转型升级。",
      stats: [{ label: "年交易额", value: "32亿元" }, { label: "挂牌技术", value: "6500项" }, { label: "企业会员", value: "2800家" }],
      tags: ["传统产业升级", "技术交易所", "知识产权托管"]
    },
    {
      id: "guangdong-innov", name: "广东省科技成果产业化促进会", area: "产业化服务 / 投资对接", region: "华南", location: "广东省广州市", fit: 89,
      level: "省级行业协会", cases: 920, experts: 210, contact: "020-8765 4300",
      summary: "广东省科技厅主管的科技成果转化服务机构，在珠三角地区建立了完善的产业化服务网络。",
      stats: [{ label: "促成产业化", value: "1500+项" }, { label: "对接资本", value: "180亿元" }, { label: "服务园区", value: "45个" }],
      tags: ["珠三角网络", "产业化加速", "资本对接"]
    },
    {
      id: "shenzhen-tech", name: "深圳市科技金融服务中心", area: "科技金融 / 上市培育", region: "华南", location: "广东省深圳市", fit: 93,
      level: "市级标杆", cases: 1350, experts: 280, contact: "0755-8322 8000",
      summary: "深圳市政府设立的科技金融综合服务平台，为科技企业提供从天使投资到上市辅导的全周期金融服务。",
      stats: [{ label: "服务企业", value: "5200+家" }, { label: "对接融资", value: "320亿元" }, { label: "上市辅导", value: "68家" }],
      tags: ["科技金融", "创业板培育", "风投对接"]
    },
    {
      id: "guangxi-transfer", name: "广西技术转移中心", area: "技术转移 / 东盟合作", region: "华南", location: "广西壮族自治区南宁市", fit: 76,
      level: "省级", cases: 380, experts: 62, contact: "0771-538 9600",
      summary: "立足广西面向东盟的区位优势，重点推动与东盟国家的科技合作和技术转移。",
      stats: [{ label: "东盟合作项目", value: "280项" }, { label: "跨境技术交易", value: "15亿元" }, { label: "合作机构", value: "38家" }],
      tags: ["东盟合作", "跨境技术转移", "国际化"]
    },
    {
      id: "beijing-innov", name: "北京技术市场协会", area: "技术交易 / 成果评价", region: "华北", location: "北京市海淀区", fit: 91,
      level: "市级权威", cases: 1680, experts: 380, contact: "010-6825 7000",
      summary: "国内最早成立的技术市场服务机构之一，依托中关村科技资源，建立了完善的技术转移服务体系。",
      stats: [{ label: "年交易额", value: "260亿元" }, { label: "认定登记", value: "2.8万份" }, { label: "会员单位", value: "1200家" }],
      tags: ["中关村资源", "技术认定", "行业标杆"]
    },
    {
      id: "tianjin-tech", name: "天津市科技成果展示交易运营中心", area: "成果展示 / 线上交易", region: "华北", location: "天津市滨海新区", fit: 83,
      level: "市级", cases: 620, experts: 110, contact: "022-5982 3500",
      summary: "天津市打造的常态化科技成果展示交易平台，线上线下结合推动京津冀协同创新。",
      stats: [{ label: "线上挂牌", value: "1.2万项" }, { label: "促成交易", value: "48亿元" }, { label: "京津冀对接", value: "850次" }],
      tags: ["线上交易平台", "京津冀协同", "常态化展示"]
    },
    {
      id: "hebei-innov", name: "河北省科技成果转化服务中心", area: "成果转化 / 产业对接", region: "华北", location: "河北省石家庄市", fit: 77,
      level: "省级", cases: 450, experts: 72, contact: "0311-8563 2800",
      summary: "服务河北省传统产业转型升级和雄安新区建设，重点推动钢铁、装备制造等领域技术改造。",
      stats: [{ label: "服务项目", value: "1100项" }, { label: "产业对接", value: "680次" }, { label: "雄安专项", value: "120项" }],
      tags: ["传统产业改造", "雄安对接", "京津资源引入"]
    },
    {
      id: "sichuan-tech", name: "四川省技术转移中心", area: "技术转移 / 军民融合", region: "西南", location: "四川省成都市", fit: 87,
      level: "省级重点", cases: 780, experts: 165, contact: "028-8562 1000",
      summary: "依托四川省科技资源和军工企业优势，重点推动军民融合技术转移和成果转化。",
      stats: [{ label: "军民融合项目", value: "420项" }, { label: "转化金额", value: "68亿元" }, { label: "合作军工单位", value: "52家" }],
      tags: ["军民融合", "航空航天", "电子信息"]
    },
    {
      id: "chongqing-innov", name: "重庆市科技成果转化促进中心", area: "成果转化 / 产业园服务", region: "西南", location: "重庆市渝北区", fit: 81,
      level: "市级", cases: 560, experts: 98, contact: "023-6785 4200",
      summary: "聚焦智能制造、新能源汽车等重点产业，为科技成果落地提供全流程服务。",
      stats: [{ label: "落地项目", value: "950项" }, { label: "服务园区", value: "28个" }, { label: "产值贡献", value: "95亿元" }],
      tags: ["智能制造", "新能源汽车", "产业园服务"]
    },
    {
      id: "yunnan-transfer", name: "云南省技术转移示范中心", area: "技术转移 / 南亚东南亚合作", region: "西南", location: "云南省昆明市", fit: 74,
      level: "省级", cases: 320, experts: 58, contact: "0871-6382 5600",
      summary: "面向南亚东南亚辐射中心建设，推动生物医药、高原特色农业等领域技术转移。",
      stats: [{ label: "跨境合作", value: "180项" }, { label: "生物医药专项", value: "85项" }, { label: "合作国家", value: "12个" }],
      tags: ["南亚东南亚", "生物医药", "高原农业"]
    },
    {
      id: "shaanxi-tech", name: "陕西省技术转移中心", area: "技术转移 / 校企合作", region: "西北", location: "陕西省西安市", fit: 84,
      level: "省级", cases: 680, experts: 135, contact: "029-8862 3000",
      summary: "依托西安高校密集优势，建立了覆盖全省的技术转移服务网络，重点服务装备制造和电子信息产业。",
      stats: [{ label: "高校合作", value: "32所" }, { label: "转化项目", value: "1400项" }, { label: "交易金额", value: "52亿元" }],
      tags: ["高校资源丰富", "装备制造", "电子信息"]
    },
    {
      id: "ningxia-innov", name: "宁夏科技成果转化中心", area: "成果转化 / 特色产业", region: "西北", location: "宁夏回族自治区银川市", fit: 72,
      level: "省级", cases: 280, experts: 45, contact: "0951-508 6200",
      summary: "聚焦宁夏特色优势产业，推动煤化工、新材料、现代农业等领域科技成果转化。",
      stats: [{ label: "特色产业项目", value: "320项" }, { label: "东西部协作", value: "150项" }, { label: "服务企业", value: "680家" }],
      tags: ["煤化工", "新材料", "东西部协作"]
    },
    {
      id: "liaoning-tech", name: "辽宁省技术转移中心", area: "技术转移 / 装备制造", region: "东北", location: "辽宁省沈阳市", fit: 79,
      level: "省级", cases: 520, experts: 92, contact: "024-2389 5600",
      summary: "服务辽宁老工业基地振兴，重点推动装备制造、石油化工等传统产业技术改造升级。",
      stats: [{ label: "产业升级项目", value: "780项" }, { label: "技术改造投入", value: "38亿元" }, { label: "合作科研院所", value: "26家" }],
      tags: ["老工业基地", "装备制造", "产业升级"]
    },
    {
      id: "jilin-innov", name: "吉林省科技成果转化中心", area: "成果转化 / 产学研", region: "东北", location: "吉林省长春市", fit: 76,
      level: "省级", cases: 410, experts: 68, contact: "0431-8562 8000",
      summary: "依托吉林大学等高校科研资源，重点推动汽车、光电子、生物医药等领域成果转化。",
      stats: [{ label: "校企对接", value: "520次" }, { label: "转化金额", value: "28亿元" }, { label: "专利转让", value: "350件" }],
      tags: ["汽车产业", "光电子", "校企合作"]
    },
    {
      id: "heilongjiang-tech", name: "黑龙江省技术转移促进中心", area: "技术转移 / 现代农业", region: "东北", location: "黑龙江省哈尔滨市", fit: 73,
      level: "省级", cases: 380, experts: 62, contact: "0451-8269 5200",
      summary: "发挥黑龙江农业大省优势，推动现代农业、绿色食品、寒地装备等领域技术转移。",
      stats: [{ label: "农业科技项目", value: "620项" }, { label: "绿色食品认证", value: "280项" }, { label: "合作农企", value: "1200家" }],
      tags: ["现代农业", "绿色食品", "寒地科技"]
    },
    {
      id: "ip-center", name: "中知知识产权服务中心", area: "专利布局 / 知识产权", region: "华北", location: "北京市海淀区", fit: 81,
      level: "行业标杆", cases: 3000, experts: 150, contact: "400-888-6205",
      summary: "国内领先的综合性知识产权服务机构，擅长围绕卡脖子技术进行全球专利微观导航、高价值专利池培育与技术转移侵权风险规避（FTO）。",
      stats: [{ label: "专利导航项目", value: "320项" }, { label: "知识产权诉讼", value: "胜诉率92%" }, { label: "确权服务", value: "1.2万件" }],
      tags: ["专利池培育", "FTO预警分析", "维权诉讼"]
    }
  ],
  demands: [
    {
      id: "catl-solid", company: "宁德时代新能源科技股份有限公司", title: "高安全固态电解质材料协同研发需求", field: "新能源", demandType: "技术需求", urgency: "极高", difficulty: "需兼顾高离子电导率、界面稳定性与量产工艺窗口。",
      budget: "1000万-3000万元", contact: "宁德时代研发采购部 孙总监", deadline: "2026-12-31",
      summary: "寻源具备百公斤级硫化物或氧化物复合固态电解质规模化制备能力的高校团队或初创企业。要求室温离子电导率≥10^-3 S/cm，空气稳定性好，并能够配合电芯中试线完成联合验证。",
      tags: ["联合攻关", "委托开发", "技术入股", "千万级预算"],
      requirements: ["室温离子电导率≥10^-3 S/cm", "空气稳定性良好", "百公斤级制备能力", "配合中试线验证"],
      benefits: ["千万级研发经费", "技术入股机会", "产业化优先权", "长期战略合作"]
    },
    {
      id: "san-an-sic", company: "厦门三安光电股份有限公司", title: "碳化硅外延缺陷检测算法需求", field: "电子信息", demandType: "技术需求", urgency: "中高", difficulty: "需要结合工艺数据构建缺陷识别与良率预测模型。",
      budget: "200万-500万元", contact: "三安光电制造工程部 李工", deadline: "2026-09-30",
      summary: "针对 8 英寸 SiC 外延片，寻源基于计算机视觉和深度学习的晶圆表面缺陷（如胡萝卜缺陷、三角缺陷等）高速分类与检测算法。要求检测准确率>99.5%，漏检率<0.1%。",
      tags: ["算法外包", "AI模型定制", "产线联合调试"],
      requirements: ["检测准确率>99.5%", "漏检率<0.1%", "支持8英寸晶圆", "实时检测能力"],
      benefits: ["200-500万项目经费", "产线调试机会", "后续项目优先", "技术验证平台"]
    },
    {
      id: "talent-biotech", company: "福建海西新药研究院", title: "生物制药高层次人才引进需求", field: "生物医药", demandType: "人才需求", urgency: "高", difficulty: "需具备海外知名药企研发经历，熟悉我国药政体系。",
      budget: "100万-300万元/年", contact: "海西新药人力资源部 林主任", deadline: "2026-12-31",
      summary: "急需引进3-5名具有国际经验、单克隆抗体或ADC药物开发经验的高层次人才，要求博士学历，有5年以上相关行业经验。",
      tags: ["人才引进", "生物制药", "高层次人才", "海外经历"],
      requirements: ["博士学历", "5年以上药物研发经验", "单抗或ADC开发经验", "熟悉国内药政体系"],
      benefits: ["年薪100-300万", "科研启动经费", "团队组建支持", "人才公寓", "子女入学安排"]
    },
    {
      id: "result-newmat", company: "福建永荣达集团", title: "高性能不锈钢表面处理成果转化需求", field: "新材料", demandType: "成果需求", urgency: "中高", difficulty: "需要开展中试验证，确保产线兼容性。",
      budget: "500万-1000万元", contact: "永荣达技术中心 张工", deadline: "2027-03-31",
      summary: "寻求高校或科研院所的不锈钢纳米表面抗菌涂层技术成果，要求已通过实验室验证，可进入中试阶段。",
      tags: ["成果转化", "中试验证", "新材料", "产线升级"],
      requirements: ["实验室验证完成", "可进入中试阶段", "产线兼容性好", "成本可控"],
      benefits: ["500-1000万转化经费", "中试平台支持", "产业化落地", "专利许可费"]
    },
    {
      id: "equip-semi", company: "厦门三安光电股份有限公司", title: "第三代半导体核心检测设备采购需求", field: "电子信息", demandType: "设备需求", urgency: "高", difficulty: "国内供应商少，需评估国产替代可行性。",
      budget: "2000万-5000万元", contact: "三安光电设备采购部 王总", deadline: "2026-10-31",
      summary: "采购8英寸SiC外延片表面缺陷检测设备及配套软件系统，要求支持AI视觉算法，检测速度≥1片/分钟。",
      tags: ["设备采购", "国产替代", "第三代半导体", "检测设备"],
      requirements: ["支持8英寸SiC晶圆", "检测速度≥1片/分钟", "AI视觉算法", "国产优先"],
      benefits: ["千万级采购订单", "长期合作机会", "技术验证支持", "产线应用案例"]
    },
    {
      id: "market-battery", company: "宁德时代新能源科技股份有限公司", title: "固态电池东南亚市场进入合作伙伴需求", field: "市场需求", demandType: "市场需求", urgency: "中", difficulty: "需熟悉东南亚市场法规与渠道资源。",
      budget: "待定", contact: "宁德时代国际业务部 刘总监", deadline: "2027-06-30",
      summary: "寻求熟悉泰国、越南、印尼等市场的新能源产业合作伙伴，协助开拓固态电池海外市场渠道。",
      tags: ["市场开拓", "国际合作", "东南亚", "新能源"],
      requirements: ["具备东南亚新能源市场经验", "熟悉当地法规与认证流程", "拥有稳定的渠道资源", "能提供本地化技术支持"],
      benefits: ["优先合作权", "市场推广支持", "技术培训", "品牌授权"]
    },
    {
      id: "recruit-ai-expert", company: "福州瑞芯微电子股份有限公司", title: "AI芯片架构师招聘", field: "电子信息", demandType: "招聘", urgency: "高", difficulty: "需具备5年以上AI芯片架构设计经验。",
      budget: "60万-120万元/年", contact: "瑞芯微人力资源部 陈总监", deadline: "2026-12-31",
      summary: "招聘AI芯片架构师2-3名，负责NPU架构设计、算子优化和芯片验证工作。要求硕士及以上学历，熟悉深度学习框架和芯片设计流程。",
      tags: ["校招社招", "AI芯片", "架构师", "高薪"],
      requirements: ["计算机/电子工程硕士及以上", "5年以上AI芯片设计经验", "精通Verilog/SystemVerilog", "熟悉TensorFlow/PyTorch框架", "有成功流片经验优先"],
      benefits: ["年薪60-120万", "股权激励", "五险一金+补充医疗", "弹性工作制", "技术大牛带教"]
    },
    {
      id: "recruit-biopharm", company: "厦门特宝生物工程股份有限公司", title: "生物制药研发工程师", field: "生物医药", demandType: "招聘", urgency: "高", difficulty: "需有蛋白药物研发背景，熟悉GMP规范。",
      budget: "30万-60万元/年", contact: "特宝生物HR部门", deadline: "2026-10-31",
      summary: "招聘生物制药研发工程师5名，从事单抗药物工艺开发与优化。要求生物工程或药学相关专业，3年以上相关经验。",
      tags: ["社招", "生物制药", "研发岗", "上市公司"],
      requirements: ["生物工程/药学本科及以上", "3年以上蛋白药物研发经验", "熟悉细胞培养和纯化工艺", "了解GMP规范", "具备良好的英文文献阅读能力"],
      benefits: ["年薪30-60万", "年终奖", "六险二金", "带薪年假15天", "员工持股计划"]
    },
    {
      id: "collab-university", company: "福建省产业技术研究院", title: "新能源汽车动力系统产学研合作", field: "新能源", demandType: "产学研", urgency: "中高", difficulty: "需要高校具备完整的动力系统测试平台。",
      budget: "300万-800万元", contact: "福建产研院合作发展部", deadline: "2027-06-30",
      summary: "与省内高校联合建立新能源汽车动力系统联合实验室，共同开展电驱动系统、动力电池管理等关键技术研发。",
      tags: ["产学研合作", "联合实验室", "新能源汽车", "长期合作"],
      requirements: ["具备完善的动力系统测试平台", "拥有5人以上稳定研发团队", "近3年发表相关SCI论文10篇以上", "有企业合作经验优先"],
      benefits: ["联合实验室共建", "科研经费支持", "成果转化优先", "研究生联合培养", "企业实习基地"]
    },
    {
      id: "collab-marine-bio", company: "福建百洋海味食品集团", title: "海洋生物活性物质提取产学研项目", field: "海洋高新", demandType: "产学研", urgency: "中", difficulty: "需要在保持活性的前提下实现规模化提取。",
      budget: "200万-500万元", contact: "百洋集团研发中心 张主任", deadline: "2027-03-31",
      summary: "寻求海洋生物技术领域高校团队，联合开发海洋源活性多糖、胶原蛋白等高值化产品的绿色提取与应用技术。",
      tags: ["产学研", "海洋生物", "绿色提取", "技术开发"],
      requirements: ["海洋生物/食品科学相关专业", "具备低温萃取或酶解技术经验", "能开展中试验证", "有食品企业合作案例"],
      benefits: ["横向课题经费", "中试平台使用", "产品应用场景", "专利共享", "学生实践基地"]
    },
    {
      id: "policy-consult-ipo", company: "福建网龙网络控股有限公司", title: "科创板上市政策咨询与辅导需求", field: "政策咨询", demandType: "政策咨询", urgency: "高", difficulty: "需熟悉科创板上市标准与福建省配套政策。",
      budget: "100万-200万元", contact: "网龙财务总监办公室", deadline: "2026-09-30",
      summary: "寻求专业机构提供科创板上市全流程咨询与辅导服务，包括科创属性认定、财务规范、申报材料准备等。",
      tags: ["政策咨询", "科创板上市", "专业辅导", "全流程服务"],
      requirements: ["具备科创板上市辅导资质", "近3年成功辅导3家以上企业上市", "熟悉福建省上市奖补政策", "提供全流程一对一服务"],
      benefits: ["固定咨询费+成功提成", "长期战略合作", "后续资本运作咨询"]
    },
    {
      id: "tech-textile-smart", company: "福建恒申控股集团", title: "智能纺织产线升级技术需求", field: "现代纺织服装", demandType: "技术需求", urgency: "中高", difficulty: "需兼容现有产线，实现智能化改造。",
      budget: "800万-1500万元", contact: "恒申集团技术改造部 林总工", deadline: "2027-01-31",
      summary: "对现有锦纶纺织产线进行智能化升级改造，引入机器视觉质检、AGV物流、MES系统等智能制造技术，提升生产效率30%以上。",
      tags: ["技术需求", "智能制造", "产线升级", "纺织行业"],
      requirements: ["具备纺织行业智能化改造经验", "提供整体解决方案", "包含软硬件集成", "提供1年以上售后服务"],
      benefits: ["千万级项目合作", "行业标杆案例", "后续产线复制机会", "技术验证平台"]
    },
    {
      id: "fund-startup-ai", company: "福建人工智能产业创新中心", title: "AI初创企业种子轮融资需求", field: "资金需求", demandType: "资金需求", urgency: "高", difficulty: "需展示清晰的商业模式和技术壁垒。",
      budget: "500万-2000万元", contact: "福建AI产业中心投资部", deadline: "2026-12-31",
      summary: "中心正在筹备AI产业种子基金，寻找具备核心技术和创新商业模式的AI初创企业，重点关注计算机视觉、自然语言处理、智能机器人等方向。",
      tags: ["资金需求", "种子轮融资", "AI创业", "政府引导基金"],
      requirements: ["拥有自主知识产权的核心技术", "创始团队具备相关行业经验", "已有MVP产品或商业化案例", "清晰的商业模式和盈利路径"],
      benefits: ["种子轮投资500万-2000万", "产业资源对接", "办公场地支持", "后续融资协助", "不要求控股权"]
    },
    {
      id: "recruit-cto", company: "福州物联网开放实验室", title: "首席技术官(CTO)招聘", field: "电子信息", demandType: "招聘", urgency: "极高", difficulty: "需有大型物联网项目经验和团队管理能力。",
      budget: "100万-200万元/年+股权", contact: "物联网实验室理事会", deadline: "2026-08-31",
      summary: "招聘首席技术官1名，负责实验室整体技术战略规划、重大项目攻关和团队建设。要求10年以上物联网行业经验，有成功产品经验。",
      tags: ["高管招聘", "CTO", "物联网", "股权激励"],
      requirements: ["计算机/通信工程博士或硕士+15年经验", "10年以上物联网行业经验", "有大型项目管理经验", "有成功产品落地案例", "优秀的团队领导力"],
      benefits: ["年薪100-200万", "股权激励", "配车配助理", "科研经费自主", "院士资源对接"]
    },
    {
      id: "collab-battery-safety", company: "宁德时代新能源科技股份有限公司", title: "电池安全预警技术联合攻关", field: "新能源", demandType: "产学研", urgency: "极高", difficulty: "需要在毫秒级实现热失控预警。",
      budget: "1000万-3000万元", contact: "宁德时代前瞻研究院", deadline: "2027-12-31",
      summary: "与顶尖高校联合攻关动力电池热失控早期预警技术，开发基于多物理场传感和AI算法的实时监测系统，实现毫秒级预警响应。",
      tags: ["产学研", "联合攻关", "电池安全", "千万级项目"],
      requirements: ["电化学/材料/AI交叉背景", "具备传感器开发能力", "有电池安全研究经验", "能提供中试验证平台"],
      benefits: ["千万级科研经费", "联合实验室", "专利共享", "成果优先转化", "博士后工作站"]
    }
  ],
  policies: [
    { 
      id: "fujian-transfer", title: "福建省促进科技成果转化若干措施", level: "省级", tags: ["成果转化", "中试平台", "科技金融"], deadline: "2026-07-15", fit: 94, condition: "《福建省职务科技成果转化若干规定》已由福建省第十四届人民代表大会常务委员会第十九次会议于2025年11月27日通过，现予公布。本规定自2026年1月1日起施行",
      department: "福建省科学技术厅", subsidy: "最高补助 1000 万元",
      summary: "大力支持省内高校和科研院所进行职务科技成果赋权改革。对在福建省内落地转化、产生重大经济效益的成果，省财政将按转化合同到账金额的 10% 给予补贴；针对重大中试熟化平台建设，最高给予 1000 万元经费支持。",
      materials: ["科技成果转化合同登记表", "资金到账凭证及税务发票", "绩效评价报告"]
    },
    { 
      id: "national-rd", title: "国家重点研发计划重点专项申报指南", level: "国家级", tags: ["重点研发", "高校院所", "产业协同"], deadline: "2026-08-20", fit: 87, condition: "鼓励企业牵头，联合高校院所和产业链上下游单位申报。",
      department: "科学技术部", subsidy: "全额或定额资助 (根据课题)",
      summary: "聚焦前沿新材料、高端芯片、人工智能等核心技术。本批次专项要求必须由企业联合 1-2 家顶尖高校院所组建创新联合体进行申报。项目需具备清晰的技术路线图和产业化应用场景（TRL等级要求覆盖 4-7 级）。",
      materials: ["项目申报书", "联合申报协议（明晰知识产权归属）", "牵头企业自筹资金承诺函"]
    },
    { 
      id: "xiamen-semi", title: "厦门市第三代半导体产业扶持办法", level: "市级", tags: ["电子信息", "半导体", "设备补助"], deadline: "2026-06-30", fit: 82, condition: "支持关键设备采购、研发平台建设和示范应用。",
      department: "厦门市工业和信息化局", subsidy: "设备购置款的 20%，最高 500 万",
      summary: "针对在厦新设立或增资扩产的碳化硅、氮化镓等第三代半导体相关企业，给予力度空前的重资产补贴。支持企业购买 MOCVD、高能离子注入机等高端装备，同时鼓励本土装备实现国产化替代验证。",
      materials: ["固定资产投资专项审计报告", "设备采购合同及海关报关单", "企业入库核准材料"]
    }
  ],
  finance: [
    // 创投机构 - 政府引导基金
    {
      id: "vc-fund-1",
      org: "福建省创新创业投资管理有限公司",
      product: "科创直投基金",
      stage: "中试至产业化",
      industry: "新材料 / 生物医药",
      coverage: 78,
      amount: "单笔500万-3000万元",
      rate: "股权投资,持股比例5%-20%",
      period: "投资期3-5年",
      contact: "0591-8765 4321",
      address: "福州市鼓楼区五四路158号环球广场",
      description: "专注于科技成果转化的政府引导基金，重点支持处于中试至产业化阶段的新材料和生物医药项目。基金由福建省财政出资设立，采用市场化运作方式。",
      conditions: ["拥有自主知识产权的核心技术", "项目已完成中试验证", "具备清晰的产业化路径", "团队具备产业化经验"],
      advantages: ["政策性资金支持", "产业资源对接", "后续融资协助", "不要求控股权"],
      process: ["在线提交申请材料", "初审通过后尽调(2-4周)", "投委会决策", "签署投资协议", "资金到账(1-2周)"],
      cases: ["某新型锂电池隔膜项目获投2000万", "某生物可降解材料项目获投1500万", "某抗肿瘤新药项目获投2500万"]
    },
    {
      id: "gov-fund-1",
      org: "福建省产业股权投资基金",
      product: "战略性新兴产业子基金",
      stage: "成长期",
      industry: "新能源 / 新材料 / 电子信息",
      coverage: 85,
      amount: "单笔3000万-1亿元",
      rate: "股权投资,持股比例10%-30%",
      period: "投资期5-7年",
      contact: "0591-8734 5678",
      address: "福州市台江区江滨中大道363号华闽大厦",
      description: "福建省政府设立的战略性新兴产业投资基金，重点投资新能源、新材料、电子信息等领域的成长期企业，助力企业快速做大做强。",
      conditions: ["年营收3000万元以上", "近三年营收复合增长率≥30%", "拥有行业领先技术或市场地位", "符合福建省产业发展规划"],
      advantages: ["大额资金支持", "政府背景背书", "产业资源整合", "IPO上市辅导"],
      process: ["提交商业计划书", "基金管理人初审", "实地尽调(4-6周)", "投决会审议", "投资协议签署", "分批到账"],
      cases: ["宁德某新能源电池企业获投8000万", "厦门某芯片设计公司获投5000万", "泉州某功能材料企业获投6000万"]
    },
    {
      id: "gov-fund-2",
      org: "福州市产业引导基金",
      product: "科技创新专项子基金",
      stage: "天使至A轮",
      industry: "人工智能 / 物联网 / 生物医药",
      coverage: 72,
      amount: "单笔300万-2000万元",
      rate: "股权投资,持股比例8%-25%",
      period: "投资期3-5年",
      contact: "0591-8722 3456",
      address: "福州市鼓楼区古田路128号福州软件园",
      description: "福州市政府主导的科技创新专项基金，专注早期科技项目投资，为初创企业提供资金和资源支持。",
      conditions: ["注册地在福州或愿意迁入福州", "核心技术团队完整", "已完成产品原型或MVP", "有明确的商业模式"],
      advantages: ["早期投资支持", "创业辅导服务", "园区入驻优惠", "后续融资对接"],
      process: ["提交BP和团队介绍", "路演展示", "投资经理尽调", "投委会决策", "签约并到账(2周内)"],
      cases: ["某AI医疗诊断项目获投800万", "某工业物联网平台获投1200万", "某基因检测公司获投1500万"]
    },
    { id: "gov-fund-3", org: "厦门市产业投资基金", product: "集成电路产业子基金", stage: "全阶段", industry: "集成电路 / 半导体材料", coverage: 88 },
    { id: "gov-fund-4", org: "泉州市产业投资基金", product: "先进制造专项基金", stage: "成长至成熟期", industry: "智能装备 / 纺织新材料", coverage: 76 },
    { id: "gov-fund-5", org: "宁德市新能源产业基金", product: "动力电池产业链基金", stage: "扩产及产业化", industry: "新能源电池 / 储能", coverage: 92 },
    { id: "gov-fund-6", org: "福建海峡股权投资基金", product: "两岸科技合作基金", stage: "Pre-A至B轮", industry: "电子信息 / 精密制造", coverage: 70 },

    // 创投机构 - 市场化投资机构
    { id: "vc-fund-2", org: "福建红杉创投", product: "科技成长基金III期", stage: "A轮至C轮", industry: "人工智能 / 企业服务", coverage: 82 },
    { id: "vc-fund-3", org: "厦门创投集团", product: "种子期创新基金", stage: "种子至天使", industry: "软件信息 / 文创科技", coverage: 68 },
    { id: "vc-fund-4", org: "福州高新投", product: "高新技术产业化基金", stage: "B轮至Pre-IPO", industry: "生物医药 / 新材料", coverage: 80 },
    { id: "vc-fund-5", org: "海峡创新资本", product: "海洋经济产业基金", stage: "成长期", industry: "海洋生物 / 海洋装备", coverage: 74 },
    { id: "vc-fund-6", org: "元禾控股（福建）", product: "硬科技投资基金", stage: "A轮至C轮", industry: "半导体 / 先进制造", coverage: 86 },
    { id: "vc-fund-7", org: "达晨创投福建分公司", product: "战略新兴产业基金", stage: "成长至成熟期", industry: "新能源 / 智能制造", coverage: 83 },

    // 科技信贷 - 银行类
    {
      id: "tech-loan-1",
      org: "兴业银行福建分行",
      product: "技术流科创贷",
      stage: "研发扩产",
      industry: "电子信息 / 新能源",
      coverage: 86,
      amount: "300万-5000万元",
      rate: "年化利率4.5%-6.5%",
      period: "1-3年,可循环使用",
      contact: "0591-8788 1234",
      address: "福州市鼓楼区湖东路154号兴业银行大厦",
      description: "兴业银行专为科技型企业设计的信用贷款产品，以技术价值和未来现金流为主要评估依据，无需传统抵押物，快速审批放款。",
      conditions: ["高新技术企业或科技型中小企业认定", "拥有自主知识产权(发明专利优先)", "近两年营收或融资额达标", "企业成立满1年"],
      advantages: ["无需抵押担保", "纯信用授信", "快速审批(5-7个工作日)", "随借随还降低成本", "配套结算账户服务"],
      process: ["在线申请或网点咨询", "提交企业资料和专利材料", "银行尽调和技术价值评估", "授信审批", "签署合同", "额度生效,随时支用"],
      cases: ["某芯片设计公司获批3000万额度", "某锂电材料企业获批2000万额度", "某智能硬件公司获批1500万额度"]
    },
    {
      id: "tech-loan-2",
      org: "福建海峡银行",
      product: "科技成果转化贷",
      stage: "成果产业化",
      industry: "全产业",
      coverage: 78,
      amount: "500万-3000万元",
      rate: "年化利率5.0%-7.0%",
      period: "1-5年",
      contact: "0591-8766 5432",
      address: "福州市台江区江滨中大道618号海峡银行总部",
      description: "专门支持科技成果产业化的贷款产品,可接受专利质押或政府担保,利率优惠,支持科研成果快速落地。",
      conditions: ["拥有已评估的科技成果或专利", "有明确的产业化计划", "预期市场前景良好", "可提供一定比例自有资金"],
      advantages: ["接受专利质押", "可配套政府担保", "还款方式灵活", "提供财务顾问服务"],
      process: ["咨询并提交成果材料", "专利评估(与第三方合作)", "授信审查", "审批通过", "签约放款(1-2周)"],
      cases: ["某生物医药成果转化获贷2500万", "某环保技术产业化获贷1800万", "某新材料量产项目获贷2200万"]
    },
    {
      id: "tech-loan-3",
      org: "招商银行福州分行",
      product: "专利质押融资",
      stage: "研发至生产",
      industry: "高新技术企业",
      coverage: 81,
      amount: "200万-2000万元",
      rate: "年化利率5.5%-7.5%",
      period: "1-3年",
      contact: "0591-8755 6789",
      address: "福州市鼓楼区五四路266号招商银行大厦",
      description: "以企业自有专利作为质押物的融资产品,支持轻资产科技企业获得资金支持,配套专业的知识产权评估服务。",
      conditions: ["拥有已授权的发明专利", "专利权属清晰无纠纷", "企业信用记录良好", "有稳定的经营收入"],
      advantages: ["盘活专利资产", "评估合理公允", "手续相对简便", "可组合多项专利质押"],
      process: ["提交专利清单", "第三方评估机构评估", "质押登记", "银行审批", "签署质押合同", "发放贷款"],
      cases: ["某软件企业以8项专利质押获贷1000万", "某医疗器械企业以专利包获贷1500万"]
    },
    { id: "tech-loan-4", org: "中国银行福建省分行", product: "科创企业信用贷", stage: "初创至成长", industry: "软件信息 / 智能制造", coverage: 75 },
    { id: "tech-loan-5", org: "建设银行厦门分行", product: "科技孵化贷", stage: "孵化至初创", industry: "互联网 / 文创科技", coverage: 70 },
    { id: "tech-loan-6", org: "农业银行福建分行", product: "农业科技贷", stage: "中试至产业化", industry: "现代农业 / 生物育种", coverage: 72 },
    { id: "tech-loan-7", org: "工商银行泉州分行", product: "智能制造设备贷", stage: "扩产升级", industry: "装备制造 / 纺织机械", coverage: 77 },
    { id: "tech-loan-8", org: "浦发银行福州分行", product: "投贷联动产品", stage: "A轮及以后", industry: "生物医药 / 新材料", coverage: 84 },
    { id: "tech-loan-9", org: "民生银行厦门分行", product: "轻资产科创贷", stage: "研发至量产", industry: "集成电路 / 软件", coverage: 79 },
    { id: "tech-loan-10", org: "平安银行福建分行", product: "知识产权质押贷", stage: "成长期", industry: "电子信息 / 生物医药", coverage: 82 },

    // 科技信贷 - 融资租赁
    { id: "lease-1", org: "海峡金融租赁", product: "科研设备融资租赁", stage: "设备采购", industry: "全行业", coverage: 73 },
    { id: "lease-2", org: "厦门金融租赁", product: "智能产线融资租赁", stage: "生产线建设", industry: "先进制造 / 新能源", coverage: 76 },
    { id: "lease-3", org: "兴业金融租赁", product: "研发仪器售后回租", stage: "资金周转", industry: "生物医药 / 新材料", coverage: 71 },

    // 担保与增信
    { id: "guarantee-1", org: "福建省融资担保集团", product: "科技成果转化担保", stage: "成果转化", industry: "全产业链", coverage: 73 },
    { id: "guarantee-2", org: "福州市中小企业担保公司", product: "科技型企业信用担保", stage: "初创至成长", industry: "软件信息 / 文创", coverage: 68 },
    { id: "guarantee-3", org: "厦门市担保集团", product: "高新技术企业担保", stage: "研发至扩产", industry: "电子信息 / 生物医药", coverage: 75 },
    { id: "guarantee-4", org: "泉州市融资担保公司", product: "传统产业升级担保", stage: "技改扩产", industry: "纺织 / 装备制造", coverage: 72 },

    // 政府引导基金 - 专项基金
    { id: "special-fund-1", org: "福建省科技厅", product: "重大科技专项配套资金", stage: "项目申报配套", industry: "重点攻关领域", coverage: 65 },
    { id: "special-fund-2", org: "福建省工信厅", product: "技术改造专项资金", stage: "设备更新改造", industry: "制造业", coverage: 70 },
    { id: "special-fund-3", org: "福建省发改委", product: "战略性新兴产业专项", stage: "产业化", industry: "新兴产业", coverage: 68 },
    { id: "special-fund-4", org: "厦门火炬管委会", product: "火炬计划配套基金", stage: "国家级项目配套", industry: "高新技术", coverage: 72 },

    // 科技保险
    { id: "insurance-1", org: "中国人保财险福建分公司", product: "科技保险专项产品", stage: "研发至量产", industry: "全行业", coverage: 66 },
    { id: "insurance-2", org: "太平洋保险福建分公司", product: "首台套装备保险", stage: "首批次应用", industry: "装备制造", coverage: 69 },
    { id: "insurance-3", org: "平安保险福建分公司", product: "关键研发设备保险", stage: "设备使用期", industry: "生物医药 / 新材料", coverage: 67 },

    // 股权投资
    { id: "equity-1", org: "福建省电子信息集团", product: "产业并购基金", stage: "并购重组", industry: "电子信息", coverage: 80 },
    { id: "equity-2", org: "厦门建发集团", product: "供应链金融+股权投资", stage: "成长至成熟", industry: "供应链企业", coverage: 74 },
    { id: "equity-3", org: "福耀集团产业基金", product: "汽车产业链投资", stage: "B轮及以后", industry: "汽车零部件 / 新能源汽车", coverage: 78 }
  ],
  predictionNeeds: [
    { id: "need-solid", title: "高安全固态电解质材料", priority: "P1", basis: "产品路线、公开专利和产业链上游短板共同指向。" },
    { id: "need-thermal", title: "电池热失控智能监测算法", priority: "P2", basis: "海外召回事件与行业安全标准升级驱动。" },
    { id: "need-recycle", title: "回收材料一致性检测工艺", priority: "P2", basis: "产能扩张后退役电池回收利用场景增加。" }
  ],
  needMatchCases: [
    {
      id: "provider-catl",
      mode: "provider",
      shortName: "宁德时代",
      input: {
        name: "宁德时代新能源科技股份有限公司",
        industry: "动力电池与储能系统",
        region: "福建省宁德市",
        profileLabel: "核心能力",
        profile: "电池正极材料、电芯设计、模组PACK、BMS、EMS全栈能力",
        phone: "0593-2888 6666"
      },
      results: [
        {
          id: "semi-solid-battery",
          name: "高能量密度半固态动力电池模组集成方案",
          field: "新能源电池",
          requester: "福建星云动力科技股份有限公司",
          provider: "宁德时代新能源科技股份有限公司",
          reason: "半固态电池模组属宁德时代核心业务，自有材料体系+模组集成能力可直接对接",
          requesterPhone: "0593-2588 9999",
          providerPhone: "0593-2888 6666"
        },
        {
          id: "shared-energy-storage",
          name: "百兆瓦级共享储能电站系统集成与EMS能量管理",
          field: "新能源储能",
          requester: "国网福建电力有限公司",
          provider: "宁德时代新能源科技股份有限公司",
          reason: "宁德时代储能业务覆盖电池PACK+EMS全栈，2024年国内储能系统出货量第一",
          requesterPhone: "0591-8788 5000",
          providerPhone: "0593-2888 6666"
        }
      ]
    },
    {
      id: "provider-cosunter",
      mode: "provider",
      shortName: "福建广生堂",
      input: {
        name: "福建广生堂药业股份有限公司",
        industry: "创新药研发与生产",
        region: "福建省宁德市",
        profileLabel: "核心能力",
        profile: "肝病领域研发管线丰富、GMP生产能力、I-IV期临床经验",
        phone: "0591-8395 6789"
      },
      results: [
        {
          id: "targeted-anticancer-drug",
          name: "新型靶向抗肿瘤药物候选分子筛选与临床前研究",
          field: "生物医药",
          requester: "福州海西新药创制有限公司",
          provider: "福建广生堂药业股份有限公司",
          reason: "Neddylation靶点与广生堂抗肿瘤管线高度契合，已有靶向药物研发经验",
          requesterPhone: "0591-8800 0000",
          providerPhone: "0591-8395 6789"
        },
        {
          id: "hepatitis-b-functional-cure",
          name: "慢性乙型肝炎功能性治愈创新药联合用药方案",
          field: "生物医药",
          requester: "福建医科大学附属第一医院",
          provider: "福建广生堂药业股份有限公司",
          reason: "广生堂深耕肝病领域20余年，与福医附一医院临床资源互补，可快速开展联合用药临床",
          requesterPhone: "0591-8800 0000",
          providerPhone: "0591-8395 6789"
        }
      ]
    },
    {
      id: "provider-rockchip",
      mode: "provider",
      shortName: "瑞芯微",
      input: {
        name: "瑞芯微电子股份有限公司",
        industry: "AIoT芯片设计",
        region: "福建省福州市",
        profileLabel: "核心能力",
        profile: "低功耗SoC设计、AI加速IP、车规级认证经验",
        phone: "0591-8337 8888"
      },
      results: [
        {
          id: "edge-ai-vision-chip",
          name: "低功耗端侧AI视觉处理芯片定制开发",
          field: "集成电路",
          requester: "深圳极目未来智能终端有限公司",
          provider: "瑞芯微电子股份有限公司",
          reason: "低功耗AI视觉SoC正是瑞芯微核心产品线，4TOPS/2W规格匹配现役RK3588系列",
          requesterPhone: "0591-8811 7777",
          providerPhone: "0591-8337 8888"
        }
      ]
    },
    {
      id: "requester-nebula-power",
      mode: "requester",
      shortName: "星云动力",
      input: {
        name: "福建星云动力科技股份有限公司",
        industry: "新能源整车",
        region: "福建省宁德市",
        profileLabel: "企业简介",
        profile: "主营新能源商用车，年产能2万辆，正在布局下一代车型",
        phone: "0593-2588 9999"
      },
      results: [
        {
          id: "semi-solid-battery",
          name: "高能量密度半固态动力电池模组集成方案",
          field: "新能源电池",
          requester: "福建星云动力科技股份有限公司",
          provider: "宁德时代新能源科技股份有限公司",
          requesterPhone: "0593-2588 9999",
          providerPhone: "0593-2888 6666"
        }
      ]
    },
    {
      id: "requester-haixi-pharma",
      mode: "requester",
      shortName: "海西新药",
      input: {
        name: "福州海西新药创制有限公司",
        industry: "生物医药",
        region: "福建省福州市",
        profileLabel: "企业简介",
        profile: "聚焦抗肿瘤、抗病毒创新药研发，2024年新立项3个管线",
        phone: "0591-8800 0000"
      },
      results: [
        {
          id: "targeted-anticancer-drug",
          name: "新型靶向抗肿瘤药物候选分子筛选与临床前研究",
          field: "生物医药",
          requester: "福州海西新药创制有限公司",
          provider: "福建广生堂药业股份有限公司",
          requesterPhone: "0591-8800 0000",
          providerPhone: "0591-8395 6789"
        }
      ]
    },
    {
      id: "requester-jimu-future",
      mode: "requester",
      shortName: "极目未来",
      input: {
        name: "深圳极目未来智能终端有限公司",
        industry: "消费电子",
        region: "广东省深圳市",
        profileLabel: "企业简介",
        profile: "专注AR/MR头显设备研发，急需国产化AI主控芯片替代方案",
        phone: "0591-8811 7777"
      },
      results: [
        {
          id: "edge-ai-vision-chip",
          name: "低功耗端侧AI视觉处理芯片定制开发",
          field: "集成电路",
          requester: "深圳极目未来智能终端有限公司",
          provider: "瑞芯微电子股份有限公司",
          requesterPhone: "0591-8811 7777",
          providerPhone: "0591-8337 8888"
        }
      ]
    },
    {
      id: "requester-state-grid-fujian",
      mode: "requester",
      shortName: "国网福建",
      input: {
        name: "国网福建电力有限公司",
        industry: "电力能源",
        region: "福建省福州市",
        profileLabel: "企业简介",
        profile: "福建省电网运营主体，2025年规划建设5座百兆瓦级共享储能电站",
        phone: "0591-8788 5000"
      },
      results: [
        {
          id: "shared-energy-storage",
          name: "百兆瓦级共享储能电站系统集成与EMS能量管理",
          field: "新能源储能",
          requester: "国网福建电力有限公司",
          provider: "宁德时代新能源科技股份有限公司",
          requesterPhone: "0591-8788 5000",
          providerPhone: "0593-2888 6666"
        }
      ]
    },
    {
      id: "requester-fjmu-hospital",
      mode: "requester",
      shortName: "福医附一",
      input: {
        name: "福建医科大学附属第一医院",
        industry: "医疗机构",
        region: "福建省福州市",
        profileLabel: "机构简介",
        profile: "福建省三甲医院，肝病/感染病为重点学科，年门诊量200万+",
        phone: "0591-8800 0000"
      },
      results: [
        {
          id: "hepatitis-b-functional-cure",
          name: "慢性乙型肝炎功能性治愈创新药联合用药方案",
          field: "生物医药",
          requester: "福建医科大学附属第一医院",
          provider: "福建广生堂药业股份有限公司",
          requesterPhone: "0591-8800 0000",
          providerPhone: "0591-8395 6789"
        }
      ]
    }
  ],
  aiCases: [
    {
      id: "case-catl",
      enterprise: {
        name: "宁德时代新能源科技股份有限公司",
        industry: "新能源电池",
        inputText: "新能源电池企业，重点关注高比能、高安全、固态/半固态锂电池材料与界面稳定性技术，面向动力电池研发和产业化储备。"
      },
      achievements: [
        { id: "achievement-zju-fd82dac83d7f06ac", name: "半固态锂金属电池的微纳结构与界面设计相关基础研究", field: "新能源与新材料", level: "国内领先", type: "基础理论", source: "浙江大学", keywords: "锂金属电池；高能量密度；界面设计", summary: "近年来，锂电池已成为储能设备中最关键的器件之一，其性能直接决定了智能设备的安全性及续航时间。然而，广泛使用的锂离子电池能量密度低，已难以满足长续航需求。锂电池实现高效储能的主要技术瓶颈在于：1）常规锂", feasibility: "需研发", fit: 98 },
        { id: "achievement-zju-4d8fb6eb2bf5dfa1", name: "基于硫化物电解质的全固态锂电池设计及界面稳定性改善", field: "新能源与新材料", level: "国际领先", type: "基础理论", source: "浙江大学", keywords: "全固态锂电池；固态电解质；锂金属", summary: "该项目属于材料加工工艺研究领域。传统的液态锂离子电池已不能满足《中国制造2025》提出的更高能量密度需求（2025、2030年达到400、500 Wh/kg）。应用无机电解质匹配金属锂负极的全固态金属", feasibility: "需研发", fit: 96 },
        { id: "achievement-zju-43173a0c25153989", name: "金属锂负极表面非晶碳纳米多层膜的构建与循环稳定性改善的作用机理", field: "新能源与新材料", level: "国际先进", type: "基础理论", source: "浙江大学", keywords: "锂负极；全固态电池；循环稳定性", summary: "该项目属于全固态电池领域的基础研究内容。传统的液态锂离子电池已不能满足《中国制造2025》提出的更高能量密度需求（2025年、2030年达到400 Wh/kg、500 Wh/kg）。应用无机电解质匹配", feasibility: "需研发", fit: 94 },
        { id: "achievement-fzu-35c0c8da7980494f", name: "固体电解质电池材料研究", field: "新能源与新材料", level: "国际先进", type: "基础理论", source: "福州大学", keywords: "固体电解质；电池材料；正极材料", summary: "1.Sodium phase sYnthesis and characterization of Na3Zr2-YNb0.8YSi2PO12 sYstem，SOLID STATE IONIC", feasibility: "需研发", fit: 92 },
        { id: "achievement-fzu-d883a73fd534f38d", name: "基于碳纳米复合体系的电子器件设计与性能优化", field: "新能源与新材料", level: "国际先进", type: "基础理论", source: "福州大学", keywords: "石墨烯；碳纳米材料；纳米复合", summary: "新型碳纳米材料，从零维的富勒烯到二维的石墨烯，从无定型碳到高晶体质量碳薄膜，表现出特殊的光学、电学、力学性能。开展碳纳米材料在电子器件中的应用研究具有重要的学术意义和实用价值。本成果围绕石碳纳米材料应", feasibility: "需研发", fit: 90 }
      ],
      experts: [
        { id: "teacher-zju-b2214635a9e6f92d", name: "陆盈盈", source: "浙江大学", direction: "锂电池；电化学催化转化；水系电池", email: "yingyinglu@zju.edu.cn", profile: "浙江大学长聘教授、博士生导师，从事新能源相关研究工作，在锂电、液流电池、固态电池、多价金属电池以及AI预测电池寿命方面具有长期研究经验，从材料、单体、系统层面协同提升电池安全性及能量密度。", homepageUrl: "https://person.zju.edu.cn/yingyinglu", qrUrl: "https://person.zju.edu.cn/person/getQRcode.php?uid=0015014&type=1&sign=fb4076548a18d45279271e", fit: 98 },
        { id: "teacher-zju-39bd7e96bc394d00", name: "张绍志", source: "浙江大学", direction: "制冷空调系统自动化；生物材料的低温保存和冻干保存；制冷空调系统节能", email: "enezsz@zju.edu.cn", profile: "工学博士，浙江大学教授、制冷与低温研究所副所长，浙江省制冷学会理事。承担多项国家自然科学基金、浙江省自然科学基金及企事业单位委托项目，深耕制冷空调系统节能与生物材料低温冻干保存技术。", homepageUrl: "https://person.zju.edu.cn/enezsz", qrUrl: "https://person.zju.edu.cn/person/getQRcode.php?uid=0098049&type=1&sign=f257f5f7db350a95f68f3d", fit: 96 },
        { id: "teacher-zju-f1df945a4293d407", name: "杨强", source: "浙江大学", direction: "复杂电力能源系统规划与运行调控；新能源电力基础设施智能化运维；电力关键基础设施网络空间安全", email: "qyang@zju.edu.cn", profile: "浙江大学电气工程学院教授、博士生导师、先进电气国际研究中心主任、智慧能源系统技术实验室PI，长期从事复杂电力能源系统规划调控、新能源智能化运维及工业信息安全研究。", homepageUrl: "https://person.zju.edu.cn/qyang", qrUrl: "https://person.zju.edu.cn/person/getQRcode.php?uid=0010085&type=1&sign=a53e1bb95236b98ed1d8e9", fit: 94 },
        { id: "teacher-zju-837483fd63556473", name: "欧阳宏伟", source: "浙江大学", direction: "干细胞与再生医学；运动医学；组织工程学", email: "hwoy@zju.edu.cn", profile: "浙江大学求是特聘教授、博士生导师、良渚实验室主任、英国爱丁堡大学荣誉教授，长期从事干细胞与再生医学、组织工程学及生物医用材料转化研究。", homepageUrl: "https://person.zju.edu.cn/ouyanghongwei", qrUrl: "https://person.zju.edu.cn/person/getQRcode.php?uid=0005020&type=1&sign=54d7f1a68e1da75e0bab19", fit: 92 },
        { id: "teacher-zju-96634a7abad57709", name: "沈建新", source: "浙江大学", direction: "电机与驱动控制；新能源技术", email: "J_X_Shen@zju.edu.cn", profile: "浙江大学电气工程学院教授、博士生导师，1997年获浙江大学博士学位，曾在新加坡南洋理工大学及英国谢菲尔德大学开展研究，专注高速永磁电机、电机驱动控制与新能源装备研发。", homepageUrl: "https://person.zju.edu.cn/jxs", qrUrl: "https://person.zju.edu.cn/person/getQRcode.php?uid=0004154&type=1&sign=e2ec2cc1b335ce899a91ac", fit: 90 }
      ]
    },
    {
      id: "case-rockchip",
      enterprise: {
        name: "瑞芯微电子股份有限公司",
        industry: "集成电路设计",
        inputText: "集成电路设计企业，重点关注高性能芯片、微纳尺度器件、版图设计、建模仿真与智能系统主控芯片。"
      },
      achievements: [
        { id: "achievement-fzu-8e5d9c7a2b3f1e4d", name: "超大规模集成电路版图设计中的图论与算法", field: "信息技术与人工智能", level: "国际先进", type: "基础理论", source: "福州大学", keywords: "集成电路；版图设计；超大规模", summary: "集成电路产业是我国高科技领域的重点发展方向之一。本项目以《国家中长期科学和技术发展规划纲要》为指导，在国家重点基础研究发展计划（973计划）、国家自然科学基金重点项目等支持下，围绕国家在超大规模集成电", feasibility: "需研发", fit: 98 },
        { id: "achievement-zju-5a9b3d7e8f2c6a1b", name: "微纳尺度芯片电磁理论模型及应用", field: "信息技术与人工智能", level: "国际先进", type: "基础理论", source: "浙江大学", keywords: "微纳尺度；电磁理论；电磁学", summary: "随着微纳制造技术的持续演进，电子与光子器件不断向更小尺寸、更高集成度方向发展。在纳米尺度下，器件内部的电磁行为呈现出显著的非经典特性，包括空间色散、非局域响应、量子涨落及界面/表面电荷影响等。这些特性", feasibility: "需研发", fit: 96 },
        { id: "achievement-zju-7c3e9a2f5d8b1e6a", name: "面向电力智能系统高性能主控芯片与设备研制及规模化应用", field: "信息技术与人工智能", level: "国际领先", type: "应用技术", source: "浙江大学", keywords: "主控芯片；智能系统；设备研制", summary: "主要创新点1：针对面向电力智能系统高性能主控芯片运算能力不足，多任务并发处理时资源冲突、系统响应延时的难题，构建高速总线设备连接调整的异构多核处理器专有架构，设计出资源高效调度优化方法，有效提升了芯片", feasibility: "高转化", fit: 94 },
        { id: "achievement-zju-2f6d8e3a9b5c7d1f", name: "基于单层MoS2异质结的超薄、超快响应二极管建模和联合仿真方法研究", field: "信息技术与人工智能", level: "国际先进", type: "应用技术", source: "浙江大学", keywords: "联合仿真；快响应；建模仿真", summary: "项目针对新型异质结二极管，构建了器件结构中的电磁、量子输运、漂移扩散输运和热传导多物理耦合模型，开发了不同物理过程高效求解算法，实现了多物理耦合过程并行求解，揭示了器件中的多物理过程作用规律，提出了器", feasibility: "高转化", fit: 92 },
        { id: "achievement-fzu-4b8e2a6f9c3d5e7a", name: "不确定非线性系统的鲁棒H∞控制及应用研究", field: "信息技术与人工智能", level: "国内领先", type: "基础理论", source: "福州大学", keywords: "非线性鲁棒H∞控制；非脆弱H∞控制；降阶H∞控制", summary: "本项目属于自动化领域的基础应用研究。其主要内容是提出了一种求解具有结构不确定性系统的鲁棒H∞控制问题的新方法，可以根据求解具有结构不确定性系统的H∞状态反馈控制问题的结果，直接用于求解具有结构不确定性", feasibility: "需研发", fit: 90 }
      ],
      experts: [
        { id: "teacher-fzu-bbe005e8d59a9849", name: "刘耿耿", source: "福州大学", direction: "EDA算法；计算智能及其应用等", email: "liugenggeng@fzu.edu.cn", profile: "刘耿耿，男，1988年生，教授，博士生导师，福建省杰青，福建省“雏鹰计划”青年拔尖人才，福建省百千万人才工程，福建省高层次人才B类，旗山学者，CCF杰出会员，现任福州大学计算机与大数据学院副院长、网络", homepageUrl: "https://ccds.fzu.edu.cn/info/1202/9820.htm", qrUrl: "", fit: 98 },
        { id: "teacher-fzu-36454a50c6623c69", name: "张浩", source: "福州大学", direction: "主要研究领域：", email: "zhanghao@fzu.edu.cn", profile: "张浩，男，1981年生，研究生学历，博士学位，副教授，硕士生导师，中国计算机学会高级会员，计算机安全专业委员会执行委员。2006年4月起就职于福州大学计算机与大数据学院（原数学与计算机科学学院），现任", homepageUrl: "https://ccds.fzu.edu.cn/info/1203/5012.htm", qrUrl: "", fit: 96 },
        { id: "teacher-fzu-46f8bc9806399288", name: "刘延华", source: "福州大学", direction: "为网络空间安全；数据安全；知识图谱及应用", email: "Lyhwa@fzu.edu.cn", profile: "刘延华，博士，教授，博士生导师，现任福建省大数据产业技术创新研究院副院长，大数据智能教育部工程研究中心和福建省网络计算与智能信息处理重点实验室骨干教师，国家级智库某专业组成员和某专家组专家，兼任福州大", homepageUrl: "https://ccds.fzu.edu.cn/info/1202/10638.htm", qrUrl: "", fit: 94, converted: true },
        { id: "teacher-fzu-7c14a685d39db881", name: "印佳丽", source: "福州大学", direction: "为可信人工智能；大模型内生安全；智能对抗攻防。主持国家自然科学基金委青年项目1项", email: "", profile: "印佳丽，女，博士，研究员，博士生导师，福州大学网络工程与系统安全系副主任，“旗山”学者。主要研究方向为可信人工智能、大模型内生安全、智能对抗攻防。主持国家自然科学基金委青年项目1项、联合重点基金子任务", homepageUrl: "https://ccds.fzu.edu.cn/info/1202/8451.htm", qrUrl: "", fit: 92 },
        { id: "teacher-fzu-517cc244b1bc1677", name: "叶泽坤", source: "福州大学", direction: "", email: "yezekun@fzu.edu.cn", profile: "叶泽坤，男，副教授，福建省引进生，博士毕业于南京大学。研究兴趣包括量子计算、量子算法与复杂性等。在TIT、IANDC、computational complexity、TCS、PRA、Science", homepageUrl: "https://ccds.fzu.edu.cn/info/1203/11338.htm", qrUrl: "", fit: 90 }
      ]
    }
  ],
  reports: [
    { id: "report-catl", title: "宁德时代高安全电池材料技术预测报告", type: "深度预测报告", status: "已完成", time: "06-22 09:42" },
    { id: "report-semi", title: "第三代半导体核心节点简报", type: "产业链节点简报", status: "已完成", time: "06-21 17:20" },
    { id: "report-marine", title: "海洋生物资源成果匹配简报", type: "成果匹配简报", status: "生成中", time: "06-22 10:18" },
    { id: "report-policy-transfer", title: "科技成果转化政策联动研判简报", type: "AI 研判报告", status: "已完成", time: "06-22 08:56" },
    { id: "report-university-match", title: "高校成果产业化机会研判简报", type: "成果匹配简报", status: "已完成", time: "06-21 15:36" },
    { id: "report-specialized-enterprise", title: "专精特新申报窗口研判简报", type: "政策研判报告", status: "已完成", time: "06-21 10:12" }
  ],
  notifications: [
    { id: "notice-policy", type: "政策提醒", text: "3 条适配新能源企业的省级政策进入申报倒计时。", time: "10 分钟前", status: "未读" },
    { id: "notice-project", type: "项目动态", text: "清华大学固态电解质项目新增中试验证动态。", time: "38 分钟前", status: "未读" },
    { id: "notice-ai", type: "AI 任务", text: "宁德时代深度预测报告已生成完成。", time: "今天 09:42", status: "已读" },
    { id: "notice-system", type: "系统通知", text: "全国高校项目雷达数据已更新至 06-22 08:00。", time: "今天 08:05", status: "已读" }
  ],
  savedFilters: [
    { id: "filter-ne", title: "新能源 / 宁德 / 近一年 / 高新技术企业", page: "dashboard" },
    { id: "filter-it", title: "电子信息 / 厦门 / 第三代半导体 / 专精特新", page: "dashboard" },
    { id: "filter-bio", title: "生物医药 / 福州 / 高校成果 / 中试阶段", page: "market" }
  ],
  subscriptions: [
    { id: "sub-ne", title: "新能源产业链动态", on: true },
    { id: "sub-project", title: "全国高校项目雷达", on: true },
    { id: "sub-semi", title: "第三代半导体政策主题", on: true },
    { id: "sub-bio", title: "生物医药成果转化提醒", on: false }
  ]
};
