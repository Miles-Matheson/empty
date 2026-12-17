const fs = require("fs");
const path = require("path");

const MOCK_PATH = path.resolve(__dirname, "../assets/js/mock-data.js");

function loadMockData() {
  const ctx = {};
  const src = fs.readFileSync(MOCK_PATH, "utf8");
  const fn = new Function("window", `${src}\nreturn window.KZ_DATA;`);
  return fn(ctx);
}

// ==================== 1. 真实四级科技与产业政策库（国家 / 省 / 市 / 区 共20项） ====================
const REAL_POLICIES = [
  // ---- 国家级（4项） ----
  {
    id: "national-rd",
    title: "国家重点研发计划重点专项申报指南",
    level: "国家级",
    region: "全国",
    docNo: "国科发资〔2026〕6号",
    effectiveDate: "2026 年度重点专项批次",
    policyType: "科技攻关 / 创新联合体",
    supportMode: "中央财政无偿资助（企业自筹配套 ≥ 2:1）",
    estimatedRange: "1500万 - 5000万元",
    tags: ["重点研发", "创新联合体", "高校院所", "前沿技术", "新能源", "人工智能", "新材料"],
    deadline: "2026-08-20",
    fit: 88,
    condition: "聚焦前沿新材料、高端芯片、人工智能、氢能与储能、生物制造等关键共性技术，鼓励行业骨干企业牵头联合1-2家顶尖高校院所组建创新联合体申报。",
    department: "科学技术部 / 主责部委",
    subsidy: "单项国拨 1500万-5000 万元",
    summary: "面向国家重大战略需求与产业链关键瓶颈，重点支持技术就绪度（TRL 4-7级）明确的应用基础研究与工程示范项目。企业牵头申报的应用示范类专项自筹经费与国拨经费比例不低于2:1，结题须形成CNAS/CMA第三方检测报告与产线验证。",
    materials: ["国家重点研发计划预申报书与正式申报书", "产学研联合申报协议（明晰知识产权归属）", "牵头企业自筹配套资金承诺函及近三年审计报告", "项目负责人及骨干国家科管系统限项查重回执"]
  },
  {
    id: "national-little-giant",
    title: "财政部 工业和信息化部关于进一步支持专精特新中小企业高质量发展的通知",
    level: "国家级",
    region: "全国",
    docNo: "财建〔2024〕148号",
    effectiveDate: "2024 - 2026 年分三批实施",
    policyType: "专精特新 / 重点“小巨人”奖补",
    supportMode: "中央财政综合奖补（分期拨付，连续支持3年）",
    estimatedRange: "合计约 600 万元/家",
    tags: ["专精特新", "小巨人", "工业六基", "先进制造", "电子信息", "新材料", "技术改造"],
    deadline: "2026-07-25",
    fit: 91,
    condition: "申报主体须为有效期内未公开发行上市的国家级专精特新“小巨人”企业，聚焦重点产业链及工业“六基”领域推进“三新一强”（打造新动能、攻坚新技术、开发新产品、强化产业链配套能力）。",
    department: "财政部 / 工业和信息化部",
    subsidy: "连续3年合计约 600 万元",
    summary: "2024—2026年中央财政安排专项资金分三批次支持重点领域专精特新“小巨人”企业高质量发展。企业须提出明确的“三新一强”推进计划，新增投资中软件、研发及关键生产检测设备投入须达到规定门槛，奖补资金期初拨付50%、期末绩效考核通过后拨付其余50%。",
    materials: ["重点“小巨人”企业推进计划书（三新一强方案）", "有效期内的国家级专精特新“小巨人”认定证明", "新增研发及关键设备固定资产投资预算与购置清单", "近三年财务审计报告及主导产品产业链配套佐证"]
  },
  {
    id: "national-rd-tax-120",
    title: "集成电路和工业母机企业研发费用税前120%加计扣除政策",
    level: "国家级",
    region: "全国",
    docNo: "财政部 税务总局 国家发改委 工信部公告2023年第44号",
    effectiveDate: "执行至 2027-12-31（普惠100%长期有效）",
    policyType: "税收优惠 / 研发加计扣除",
    supportMode: "企业所得税税前按 120% 加计扣除（无形资产按 220% 摊销）",
    estimatedRange: "按研发投入年减税 150万 - 2000万元+",
    tags: ["研发加计扣除", "集成电路", "半导体", "工业母机", "先进制造", "电子信息", "税收优惠"],
    deadline: "2026-05-31",
    fit: 89,
    condition: "国家鼓励的集成电路设计、装备、材料、封装、测试企业和工业母机企业实际发生的研发费用按120%在税前加计扣除（其他科技型企业按财政部税务总局2023年第7号公告享受100%加计扣除）。",
    department: "财政部 / 国家税务总局 / 国家发改委 / 工信部",
    subsidy: "研发费用 120% 税前加计扣除",
    summary: "在制造业及全行业普惠性100%研发费用加计扣除基础上，对符合清单条件的高端芯片设计、半导体工艺材料装备及高精度数控机床（工业母机）研发制造企业给予120%超高比例税前加计扣除，企业可在当年7月、10月预缴申报及次年汇算清缴时直接享受。",
    materials: ["企业所得税年度纳税申报表及《研发费用加计扣除优惠明细表》", "研发项目立项决议书及研发支出辅助账汇总表", "集成电路或工业母机主营业务收入占比及研发人员清册", "委托/合作研发技术合同认定登记证明（如有委外研发）"]
  },
  {
    id: "national-first-major-equip",
    title: "首台（套）重大技术装备与首批次重点新材料推广应用支持政策",
    level: "国家级",
    region: "全国",
    docNo: "工信部联重装〔2024〕目录版",
    effectiveDate: "年度目录动态更新",
    policyType: "首台套装备 / 首批次新材料",
    supportMode: "保费财政补贴 80% + 首台套示范应用评定激励",
    estimatedRange: "单项目保费及示范支持 100万 - 1000万元",
    tags: ["首台套", "首批次新材料", "先进制造", "高端装备", "新材料", "新能源", "半导体装备"],
    deadline: "2026-09-15",
    fit: 81,
    condition: "国内实现重大技术突破、拥有自主知识产权、核心技术指标符合工信部《首台（套）重大技术装备推广应用指导目录》或《重点新材料首批次应用示范指导目录》的制造企业。",
    department: "工业和信息化部 / 财政部 / 金融监管总局",
    subsidy: "实际投保保费 80% 财政补贴",
    summary: "针对高端半导体装备、新能源智能装备、航空与海洋工程装备、特种陶瓷纤维及稀土光电新材料等首次进入市场面临的用户信任门槛，通过中央财政承担80%综合险保费的方式消除下游应用顾虑，并联动福建省首台（套）认定给予最高500万元省级配套奖励。",
    materials: ["首台（套）装备或首批次新材料申报表及查新报告", "核心发明专利证书及CNAS/CMA法定检测机构性能检测报告", "首台套用户销售合同、交付验收单及科技保险保单发票"]
  },

  // ---- 省级：福建省（6项） ----
  {
    id: "fujian-transfer",
    title: "福建省促进科技成果转化若干措施（职务科技成果转化若干规定）",
    level: "省级",
    region: "福建省",
    docNo: "闽人大常〔2025〕公告 / 闽科成果〔2025〕18号",
    effectiveDate: "2026-01-01 起正式施行",
    policyType: "成果转化 / 中试熟化平台",
    supportMode: "技术交易额 10% 后补助 / 重大中试平台最高 1000 万元",
    estimatedRange: "100万 - 1000万元",
    tags: ["成果转化", "中试平台", "产学研", "高校院所", "全行业"],
    deadline: "2026-07-15",
    fit: 94,
    condition: "《福建省职务科技成果转化若干规定》自2026年1月1日起施行。支持在闽注册企业受让高校院所科技成果本地产业化落地，并支持重点产业链专业化中试创新服务平台建设。",
    department: "福建省科学技术厅 / 福建省财政厅",
    subsidy: "技术交易额10%，中试平台最高 1000 万元",
    summary: "全面推行职务科技成果赋权与单列管理改革。对省内企业购买高校、科研院所职务科技成果并在闽转化产生效益的，按经认定登记技术合同实际到账金额的10%给予补助；对围绕电子信息、新材料、生物医药、新能源等建设的省级中试创新服务平台，最高给予1000万元经费支持。",
    materials: ["全国技术合同认定登记审核表及技术转让/许可合同", "技术交易资金银行回单及税务发票", "科技成果在闽产业化实施情况或中试平台设备投资专项审计报告"]
  },
  {
    id: "fujian-rd-increment",
    title: "福建省企业研发经费投入奖补实施细则（增量6%后补助）",
    level: "省级",
    region: "福建省",
    docNo: "闽政办〔2025〕25号 / 闽科规〔2026〕3号",
    effectiveDate: "2026 年度起按新规执行",
    policyType: "普惠研发奖补 / 增量后补助",
    supportMode: "研发费用较上年增量部分 6% 后补助（省市县共担）",
    estimatedRange: "10万 - 600万元/年",
    tags: ["研发奖补", "高新技术企业", "专精特新", "科技型企业", "电子信息", "新能源", "先进制造", "新材料", "生物医药"],
    deadline: "2026-08-31",
    fit: 95,
    condition: "在福建省内独立纳税核算，年度允许税前加计扣除的研发费用合计达到200万元及以上，且较上一年度增长100万元及以上的科技型企业。",
    department: "福建省科学技术厅 / 福建省财政厅",
    subsidy: "按研发费用增量 6% 补助，单企最高 600 万元",
    summary: "落实《关于支持企业加大研发投入加强研发活动的若干措施》（闽政办〔2025〕25号），对符合研发费用加计扣除政策且年度研发投入达200万元、同比增量达100万元以上的企业，按年度允许扣除研发费用增量的6%给予真金白银后补助，单家企业单年度最高补助600万元，依托省“金服云”平台线上便捷兑现。",
    materials: ["企业所得税年度纳税申报表及研发费用加计扣除优惠明细表（近两个年度）", "税务部门完税及纳税信用等级证明", "福建省金服云平台研发投入奖补线上申请表及信用承诺书"]
  },
  {
    id: "fujian-rd-headquarters",
    title: "福建省引进培育企业研发总部与校企共建联合实验室支持措施",
    level: "省级",
    region: "福建省",
    docNo: "闽政〔2024〕科创平台专项",
    effectiveDate: "2024 - 2027 年",
    policyType: "创新平台 / 校企联合实验室",
    supportMode: "新增研发设备 50% 补助 / 联合实验室最高 1000 万元",
    estimatedRange: "300万 - 3000万元",
    tags: ["研发总部", "联合实验室", "创新平台", "产学研", "高校协同", "设备补助"],
    deadline: "2026-09-30",
    fit: 86,
    condition: "支持国内外龙头企业将新增研发总部或独立研发机构设在福建，支持省内骨干企业与双一流高校、国家级科研院所共建高水平联合实验室或争创国家级科技创新平台。",
    department: "福建省科学技术厅 / 省发改委 / 省工信厅",
    subsidy: "研发总部最高 3000 万元，联合实验室最高 1000 万元",
    summary: "对新增在闽落地的企业研发总部或高水平研发机构，符合条件的可按新增研发仪器设备实际投资额的50%给予补助，最高不超过3000万元；对新获批全国重点实验室等国家级平台基地的牵头企业一次性最高奖励1000万元；对企业与高校院所实质性共建的产学研联合实验室给予最高1000万元后补助。",
    materials: ["研发总部或校企联合实验室组建方案与共建合作协议", "新增研发仪器设备购置合同、发票及专项审计报告", "专职研发团队花名册、场地权属证明及中长期技术攻关任务书"]
  },
  {
    id: "fujian-high-tech-ent",
    title: "福建省高新技术企业培育库入库及国家高企认定联动奖补政策",
    level: "省级",
    region: "福建省",
    docNo: "闽科高〔2025〕认定指南",
    effectiveDate: "常年培育 · 每年分两至三批认定",
    policyType: "资质认定 / 税收减免与奖补",
    supportMode: "企业所得税减按 15% 征收 + 省市叠加认定奖励 + 科技贷授信",
    estimatedRange: "直接奖补 20万-50万元 + 年度所得税减免",
    tags: ["高新技术企业", "税收优惠", "科技贷", "全产业", "电子信息", "化学化工", "环境生态"],
    deadline: "2026-07-31",
    fit: 90,
    condition: "在闽注册满一年以上，拥有核心自主知识产权（Ⅰ类或Ⅱ类），近三年研发费用占销售收入比例符合3%/4%/5%分档标准，高新技术产品（服务）收入占比超过60%。",
    department: "福建省科学技术厅 / 省财政厅 / 福建省税务局",
    subsidy: "企业所得税 15% 优惠税率 + 地市叠加奖励 20-50 万",
    summary: "构建“科技型中小企业—省级高企培育库—国家高新技术企业”梯度体系。通过国家高企认定的企业自当年起连续3年减按15%税率征收企业所得税（较法定25%降低10个百分点），叠加各地市高新区首次/重新认定现金奖励，并自动纳入兴业银行等“科技贷”风险分担白名单。",
    materials: ["高新技术企业认定申请书", "知识产权证书（发明专利/软著/集成电路布图等）及转化证明", "具有资质中介机构出具的近三年研发费用和高新收入专项审计报告", "近三个会计年度财务会计报告及企业职工与科技人员社保证明"]
  },
  {
    id: "fujian-biopharma-platform",
    title: "福建省加快生物医药产业高质量发展的实施方案",
    level: "省级",
    region: "福建省",
    docNo: "闽政办〔2024〕生物医药专项",
    effectiveDate: "有效期至 2027-12-31",
    policyType: "生物医药 / 临床研发与中试奖励",
    supportMode: "I/II/III期临床分阶段奖补 + 公共服务平台补助",
    estimatedRange: "单个品种最高 3000 万元，平台最高 5000 万元",
    tags: ["生物医药", "创新药", "医疗器械", "中药现代化", "临床试验", "中试基地"],
    deadline: "2026-10-15",
    fit: 85,
    condition: "在福建省内开展1类创新药、改良型新药、经典名方中药及第三类创新医疗器械研发、临床试验及本地产业化注册生产的生物医药企业与CRO/CDMO平台。",
    department: "福建省工业和信息化厅 / 省科技厅 / 省药监局",
    subsidy: "创新药研发分阶段最高 3000 万元，平台最高 5000 万元",
    summary: "对在闽转化的1类生物制品、化学创新药和现代中药，按完成I期、II期、III期临床试验及获批上市分节点给予高额资金奖补，单品种累计最高可达3000万元；对新获批第三类创新医疗器械注册证产品给予专项奖励；对省级生物医药应用基础与中试CDMO公共服务平台最高给予5000万元支持。",
    materials: ["国家药监局（NMPA）临床试验默示许可通知书或药品/器械注册批件", "各期临床试验伦理批件、临床研究总结报告及研发投入专项审计", "药品上市许可持有人（MAH）在闽生产或委托省内GMP生产协议"]
  },
  {
    id: "fujian-marine-agri",
    title: "福建省海洋科技创新与现代特色农业生物育种重大专项扶持政策",
    level: "省级",
    region: "福建省",
    docNo: "闽科农〔2025〕海洋与种业指南",
    effectiveDate: "2025 - 2027 年度滚动申报",
    policyType: "海洋高新 / 农业食品与种业攻关",
    supportMode: "省级科技重大专项前资助 + 科技特派员产业化配套",
    estimatedRange: "200万 - 800万元",
    tags: ["农业食品", "海洋高新", "环境生态", "生物育种", "海洋食品", "碳汇", "产学研"],
    deadline: "2026-08-15",
    fit: 80,
    condition: "面向海水健康种业、海洋生物活性物质与预制海洋食品加工、近海海洋蓝碳监测、优质水稻/茶树/食用菌种质创新及绿色生态农业领域的企校联合攻关项目。",
    department: "福建省科学技术厅 / 省海洋与渔业局 / 省农业农村厅",
    subsidy: "重大专项单个项目最高资助 800 万元",
    summary: "紧扣“海上福建”与特色现代农业千亿产业链，重点资助企业联合福建农林大学、厦门大学等涉农涉海高校开展突破性新品种分子育种、深远海养殖疫病生物安保、海洋活性多糖与预制水产锁鲜装备及海湾红树林蓝碳增汇技术示范。",
    materials: ["福建省科技计划重大专项申报书", "企业与涉海涉农高校院所合作研发协议", "新品种审定/中试基地证明及企业配套资金承诺书"]
  },

  // ---- 市级：福州 / 厦门 / 泉州 / 宁德 / 漳州（6项） ----
  {
    id: "xiamen-semi",
    title: "厦门市第三代半导体产业扶持办法",
    level: "市级",
    region: "厦门市",
    docNo: "厦工信电子〔2025〕92号",
    effectiveDate: "有效期至 2027-12-31",
    policyType: "产业扶持 / 半导体设备补助",
    supportMode: "关键设备购置款 20% 补助（国产首台套上浮至 25%）",
    estimatedRange: "100万 - 500万元",
    tags: ["电子信息", "半导体", "碳化硅", "光电", "设备补助", "厦门"],
    deadline: "2026-06-30",
    fit: 84,
    condition: "在厦门市注册纳统并纳入重点培育库的碳化硅、氮化镓等第三代半导体衬底外延、芯片设计制造、先进封测及关键装备材料企业。",
    department: "厦门市工业和信息化局 / 厦门市财政局",
    subsidy: "设备购置款的 20%（国产上浮至25%），最高 500 万元",
    summary: "针对在厦新设立或增资扩产的碳化硅（SiC）、氮化镓（GaN）及Micro-LED化合物半导体企业，对年度新购置并安装调试完毕的关键研发生产设备（总额≥500万元）按不含税额20%给予补贴；采购本土首台套装备并完成产线工艺验证的，补助比例上浮至25%。",
    materials: ["固定资产投资专项审计报告", "关键设备采购合同、增值税专用发票及海关报关单", "厦门市第三代半导体重点企业培育库入库核准材料"]
  },
  {
    id: "xiamen-ai-model",
    title: "厦门市加快推进人工智能产业高质量发展若干措施（千行万模行动）",
    level: "市级",
    region: "厦门市",
    docNo: "厦府办规〔2025〕人工智能专项",
    effectiveDate: "2025 - 2027 年",
    policyType: "人工智能 / 算力券与大模型平台",
    supportMode: "孵化与算力适配平台运营费 30% 补助 + 揭榜优胜奖励",
    estimatedRange: "100万 - 2000万元",
    tags: ["人工智能", "大模型", "算力", "电子信息", "智能制造", "厦门"],
    deadline: "2026-09-10",
    fit: 87,
    condition: "在厦门市从事行业大模型训练微调、端侧AI芯片适配、开源模型评测社区建设及“人工智能+制造/医疗/城市”示范应用的科技企业与平台机构。",
    department: "厦门市工业和信息化局 / 厦门市数据管理局",
    subsidy: "平台每年最高 2000 万元，国家级揭榜最高 1000 万元",
    summary: "发放厦门市“算力券”降低中小企业大模型训练推理成本；对建设大模型开源社区、国产AI芯片评测适配中心、高质量行业语料库等“千行万模”公共服务平台，按年度建设运营费最高30%给予每家每年最高2000万元补助；对获评国家级人工智能揭榜优胜项目给予最高1000万元配套奖励。",
    materials: ["人工智能公共服务平台或行业大模型项目申报书", "算力租赁合同发票、国家网信办大模型备案或算法备案回执", "平台年度建设运营成本专项审计报告及服务企业清单"]
  },
  {
    id: "fuzhou-genai-platform",
    title: "福州市促进人工智能与新一代信息技术产业创新发展行动方案",
    level: "市级",
    region: "福州市",
    docNo: "榕政办规〔2025〕数字经济专项",
    effectiveDate: "2025 - 2027 年",
    policyType: "人工智能 / 概念验证与数智化",
    supportMode: "生成式AI备案奖励 + 概念验证平台补助 + 工业数智化补贴",
    estimatedRange: "20万 - 300万元",
    tags: ["人工智能", "大模型备案", "工业互联网", "电子信息", "概念验证", "福州"],
    deadline: "2026-08-25",
    fit: 88,
    condition: "在福州市注册的人工智能算法与大模型研发企业、工业互联网数字化转型服务商及高校院所共建概念验证中心。",
    department: "福州市工业和信息化局 / 福州市科学技术局",
    subsidy: "模型备案单企最高50万，研发及数智化最高 300 万元",
    summary: "对通过国家网信办生成式人工智能服务备案的模型，每个给予最高20万元奖励（单企每年最高50万元）；对新认定的市级概念验证中心、产业技术研发公共服务平台给予最高50万元建设奖励及最高100万元年度绩效补助；工业互联网数智化示范项目最高补助200万元，企业研发经费市级配套最高300万元。",
    materials: ["国家网信办生成式人工智能模型备案公告截图及批文", "概念验证中心或工业互联网项目建设验收报告", "企业研发费用归集专项审计报告及典型行业应用合同"]
  },
  {
    id: "quanzhou-jiebang-pilot",
    title: "泉州市重大科技成果转化“揭榜挂帅”及中试平台建设扶持规定",
    level: "市级",
    region: "泉州市",
    docNo: "泉科规〔2025〕成果转化专项",
    effectiveDate: "2025 - 2027 年",
    policyType: "揭榜挂帅 / 中试平台与异地研发",
    supportMode: "揭榜攻关最高 300 万（可拨市外高校）+ 中试设备 30% 补助",
    estimatedRange: "100万 - 500万元",
    tags: ["揭榜挂帅", "中试平台", "先进制造", "新材料", "纺织鞋服", "土木建筑", "泉州"],
    deadline: "2026-07-20",
    fit: 85,
    condition: "泉州市注册的制造业企业面向全国高校院所发榜或承接重大科技成果落地转化，或联合高校科研院所建设行业专业化中试熟化基地与异地联合创新中心。",
    department: "泉州市科学技术局 / 泉州市财政局",
    subsidy: "揭榜项目最高 300 万元，中试平台设备最高 500 万元",
    summary: "打破财政科研经费地域限制！企业牵头联合市外知名高校院所“揭榜挂帅”攻关并就地转化重大科技成果的，立项最高支持300万元且经费可按约拨付市外高校合作使用；经认定的市级中试平台按非财政资金新购置设备软件费30%给予最高500万元补助，投运后按服务收入再享连续3年累计最高300万元绩效奖补。",
    materials: ["泉州市重大科技需求揭榜挂帅项目申报书及企校联合攻关合同", "中试平台固定资产与专业软件购置发票清单及审计报告", "对外中试技术服务合同台账及服务性收入发票凭证"]
  },
  {
    id: "ningde-lithium-chain",
    title: "宁德市促进锂电新能源新材料产业链高质量发展若干措施",
    level: "市级",
    region: "宁德市",
    docNo: "宁政规〔2024〕锂电新能源专项",
    effectiveDate: "有效期至 2027-12-31",
    policyType: "锂电新能源 / 设备技改与国家级平台",
    supportMode: "生产设备购置额 5% 补助 + 国家级技术中心奖励",
    estimatedRange: "50万 - 2000万元",
    tags: ["新能源", "锂电池", "储能", "新材料", "电驱系统", "设备技改", "宁德"],
    deadline: "2026-09-20",
    fit: 89,
    condition: "在宁德市投资建设或实施重大技术改造的动力电池、储能系统、正负极与固态电解质材料、新能源电驱电机及电池回收循环利用企业。",
    department: "宁德市工业和信息化局 / 宁德市科学技术局",
    subsidy: "设备投资5%单企最高 2000 万元，国家级平台奖励 200 万",
    summary: "巩固提升“世界锂电之都”全产业链优势：对总投资达5000万元以上的新建及技改锂电新能源新材料项目，在建设有效期内按生产研发设备不含税购置额的5%给予补助，单一企业最高可达2000万元（分3年兑现）；对新获评国家级企业技术中心、全国重点实验室的企业给予200万元一次性奖励（省级给予50万元）。",
    materials: ["企业投资项目备案表（总投资≥5000万元）及竣工投产验收材料", "生产与研发设备购置合同、增值税专用发票及银行付款水单", "国家级/省级企业技术中心或重点实验室批复认定文件"]
  },
  {
    id: "zhangzhou-tech-12",
    title: "漳州市加快科技创新促进高质量发展十二条措施",
    level: "市级",
    region: "漳州市",
    docNo: "漳政综规〔2024〕2号",
    effectiveDate: "2024 - 2026 年",
    policyType: "规上研发奖补 / 重大研发机构引进",
    supportMode: "规上研发增量分档补助 + 独立法人研发机构落地补助",
    estimatedRange: "50万 - 200万元",
    tags: ["生物医药", "化学化工", "农业食品", "研发补助", "研发机构", "科技创新券", "漳州"],
    deadline: "2026-10-20",
    fit: 79,
    condition: "在漳州市（含古雷石化基地、漳州高新区等）注册的规上工业与高新技术企业、新引进建设的高校院所高端研发机构及科技企业孵化载体。",
    department: "漳州市科学技术局 / 漳州市财政局",
    subsidy: "规上研发补助最高 200 万元，引进独立研发机构 200 万元",
    summary: "对规上企业自主研发费用较上年度实现增长且超200万元的部分实行阶梯累加奖补，单企合计最高200万元；围绕片仔癀中医药大健康、古雷绿色精细化工新材料及现代食品加工，对新认定省级引进重大独立法人研发机构给予200万元补助，并支持中小企业申领科技创新券抵扣高校检测研发服务费。",
    materials: ["规上企业研发费用支出统计年报及税务加计扣除申报表", "引进共建高端研发机构法人登记证书及设备人才到位佐证", "福建省科技创新券服务合同、检测报告及创新券兑付申请单"]
  },

  // ---- 区级：厦门火炬高新区 / 福州高新区 / 晋江市 / 宁德东侨经开区（4项） ----
  {
    id: "torch-rd-subsidy",
    title: "厦门火炬高新区推动高质量发展研发费用10%补贴及瞪羚培育政策",
    level: "区级",
    region: "厦门火炬高新区",
    docNo: "厦高管规〔2025〕高质量发展措施",
    effectiveDate: "2025 - 2027 年",
    policyType: "高新区专项 / 研发费10%高比例返还",
    supportMode: "上年度加计扣除研发费 10% 补贴 + 规上高企认定奖 + 创新研究院资助",
    estimatedRange: "35万 - 800万元",
    tags: ["研发补贴10%", "专精特新", "高新技术企业", "瞪羚企业", "电子信息", "新能源", "厦门火炬"],
    deadline: "2026-07-10",
    fit: 92,
    condition: "工商税务统计关系在厦门火炬高新区的园区专精特新工业企业、规模以上国家高新技术企业、火炬瞪羚企业及新型创新研究院。",
    department: "厦门火炬高技术产业开发区管理委员会",
    subsidy: "研发费用 10% 补贴（最高 300 万/年），创新院最高 800 万",
    summary: "国家级高新区超强研发扶持：对纳入火炬高新区专精特新企业库的工业企业、规上国家高企及火炬瞪羚企业，直接按上一年度享受税前加计扣除研发费用数额的10%给予研发补贴，单企每年最高300万元！同时对规上企业首次/重新通过国家高企认定分别奖励35万元/25万元，获评“火炬创新研究院”最高资助800万元。",
    materials: ["厦门火炬高新区惠企政策线上申报表及园区纳统证明", "上年度企业所得税汇算清缴研发费用加计扣除明细表及税务回执", "国家高新技术企业证书、专精特新或火炬瞪羚企业入库批文"]
  },
  {
    id: "fuzhou-hitech-zone",
    title: "福州高新区鼓励产学研成果落地转化及“千名博士”引才扶持办法",
    level: "区级",
    region: "福州高新区",
    docNo: "榕高新管规〔2025〕科创人才专项",
    effectiveDate: "2025 - 2027 年",
    policyType: "园区成果转化 / 硕博青年科技人才补贴",
    supportMode: "技术成果交易转化奖补 + 博士落地 30 万元叠加生活津贴",
    estimatedRange: "单笔最高 100 万元（累计 500 万）+ 博士 30 万/人",
    tags: ["成果转化", "人才补贴", "博士引进", "电子信息", "生物医药", "光电", "福州高新区"],
    deadline: "2026-08-30",
    fit: 88,
    condition: "注册在福州高新区（海西高新技术产业园等园区），与高校、科研院所开展技术转让/合作开发实现成果转化，或全职引进工科硕博高层次科研人才的科技企业。",
    department: "福州高新技术产业开发区管理委员会",
    subsidy: "成果转化单笔最高 100 万（累计500万），引进博士 30 万/人",
    summary: "深度衔接福州大学城高校智力资源：园区企业承接高校院所科技成果转化并产生实际效益的，按实际技术交易支出比例给予单笔最高100万元、每家企业累计最高500万元奖励；全职引进纳入“千名博士”计划的博士研究生给予30万元落地奖励（工科博士/博士后另享每年最高15万元专项津贴及“333制”人才公寓租金减免）。",
    materials: ["技术转让或技术开发合同认定登记证明及发票银行流水", "成果转化新增销售收入纳税证明及知识产权权属变更回执", "引进硕博人才学历学位认证、劳动合同及连续社保缴纳记录"]
  },
  {
    id: "jinjiang-tech-talent",
    title: "晋江市科技创新能力建设及专精特新企业硕博人才自主认定措施",
    level: "区级",
    region: "泉州晋江市",
    docNo: "晋政规〔2025〕科创与硕博倍增方案",
    effectiveDate: "2025 - 2027 年",
    policyType: "县域重点产业链 / 人才自主认定与技改",
    supportMode: "高企与研发技改叠加奖补 + 专精特新人才自主认定生活购房补贴",
    estimatedRange: "企业奖补 30万-200万 + 博士首年5万及三年递增补贴",
    tags: ["专精特新", "人才自主认定", "先进制造", "现代纺织", "农业食品", "新材料", "晋江"],
    deadline: "2026-09-25",
    fit: 82,
    condition: "在晋江市注册的智能装备、功能纺织鞋服新材料、集成电路、现代食品企业，特别是省级以上专精特新中小企业及全职引进理工科硕博研发人员的企业。",
    department: "晋江市科学技术局 / 晋江市工信局 / 市委人才办",
    subsidy: "企业研发技改最高 200 万 + 专精特新骨干人才自主认定津贴",
    summary: "全国县域科技创新标杆政策：赋予晋江专精特新企业“骨干研发人才自主认定权”，由企业按研发实绩自主推荐享受市级人才工作补助、购房安居与子女优质学位绿色通道；实施《硕博人才倍增行动方案》，在享受泉州市级补贴基础上叠加晋江生活补贴，并配套科技创新券支持企业联合华侨大学、中科院泉州装备中心等开展技术攻关。",
    materials: ["晋江市专精特新企业自主认定人才推荐表及研发贡献考核佐证", "企业高企认定批文、年度R&D投入统计台账或创新券服务协议", "硕博人才学位认证、全职在岗证明及个税社保清单"]
  },
  {
    id: "dongqiao-battery-park",
    title: "宁德东侨经济技术开发区锂电新能源配套及多层工业厂房扶持细则",
    level: "区级",
    region: "宁德东侨经开区",
    docNo: "东侨管规〔2024〕产业配套细则",
    effectiveDate: "有效期至 2026-12-31",
    policyType: "园区产业配套 / 紧缺人才与标准厂房",
    supportMode: "急需紧缺人才补贴 + 高标准洁净厂房基础设施与亩均贡献奖",
    estimatedRange: "单企综合奖补 50万 - 400万元",
    tags: ["新能源", "锂电配套", "新材料", "人才补贴", "厂房补助", "宁德东侨"],
    deadline: "2026-10-31",
    fit: 80,
    condition: "入驻宁德东侨经济技术开发区的锂电正负极、隔膜、电解质、结构件、储能PCS/BMS及智能检测装备配套规上工业与高成长科技企业。",
    department: "宁德东侨经济技术开发区管理委员会",
    subsidy: "厂房配套最高 200 万元 + 亩均达产阶梯奖 + 紧缺人才津贴",
    summary: "围绕宁德锂电新能源核心集聚区强链补链：对自建4层及以上高标准多层工业厂房的企业，按重载货梯购置安装费50%给予最高200万元补助；对亩均地方财政贡献达标的高成长配套企业给予最高10万元/亩基础奖励及阶梯叠加奖；对引进锂电新能源急需紧缺研发工艺人才给予每人每年2万元专项补贴。",
    materials: ["东侨开发区工业项目建设工程规划及竣工验收证明", "多层厂房专用设备购置发票及年度亩均产值税收核算表", "锂电新能源急需紧缺人才名单、职称/学位证及社保个税凭证"]
  }
];

// ==================== 2. 真实福建龙头企业成果匹配案例（aiCases：由2个扩充至8个） ====================
const REAL_AI_CASES = [
  {
    id: "case-catl",
    enterprise: {
      name: "宁德时代新能源科技股份有限公司",
      industry: "新能源动力电池与储能",
      inputText: "新能源动力与储能电池龙头企业，重点关注400Wh/kg级全固态/半固态锂电池卤化物与硫化物电解质、高比能富锂/高镍正极固固界面稳定性、电芯原位谱学诊断及氢电新能源动力技术。"
    },
    achievements: [
      { id: "achievement-real-xmu-halide-solid-battery", name: "400Wh/kg级卤化物/硫化物复合全固态锂电池正极界面原位构筑技术", field: "新能源与新材料", level: "国际领先", type: "应用技术", source: "厦门大学", keywords: "全固态锂电池；卤化物固态电解质；富锂锰基正极", summary: "开发出室温离子电导率达2.4×10^-3 S/cm、具备高电压氧化稳定性的锆基卤化物固态电解质及干法自支撑复合正极膜制备工艺，10Ah级软包电芯能量密度突破410Wh/kg、室温循环800圈容量保持率84%。", feasibility: "高转化", fit: 95 },
      { id: "achievement-zju-4d8fb6eb2bf5dfa1", name: "基于硫化物电解质的全固态锂电池设计及界面稳定性改善", field: "新能源与新材料", level: "国际领先", type: "基础理论", source: "浙江大学", keywords: "全固态锂电池；固态电解质；锂金属", summary: "应用无机硫化物电解质匹配金属锂负极的全固态金属锂电池体系，针对固固界面空间电荷层与枝晶生长难题建立多尺度界面改性工艺。", feasibility: "可中试", fit: 92 },
      { id: "achievement-real-xmu-electrochem-raman", name: "高空间分辨原位谱学电化学仪器、方法和应用", field: "新能源表征与科学仪器", level: "国际领先", type: "应用技术", source: "厦门大学", keywords: "针尖增强拉曼光谱；原位电化学表征；电池界面诊断", summary: "2023年度福建省自然科学奖一等奖成果。突破电化学工况下亚纳米级空间分辨谱学表征技术，可原位实时追踪固态电池SEI膜演化与产气失效机理。", feasibility: "高转化", fit: 89 },
      { id: "achievement-real-fjirsm-ev-drive", name: "高效高可靠商用车电驱系统关键技术与工程应用", field: "新能源动力系统", level: "国际先进", type: "应用技术", source: "中国科学院福建物质结构研究所", keywords: "新能源电驱系统；高速永磁同步电机；碳化硅逆变器", summary: "2024年度福建省科技进步奖一等奖成果，联合宁德时代电机科技研发，电驱总成最高效率达96.8%，在新能源重卡与电动船舶大批量装机。", feasibility: "已产业化", fit: 87 },
      { id: "achievement-zju-43173a0c25153989", name: "金属锂负极表面非晶碳纳米多层膜的构建与循环稳定性改善的作用机理", field: "新能源与新材料", level: "国际先进", type: "基础理论", source: "浙江大学", keywords: "锂负极；全固态电池；循环稳定性", summary: "在金属锂负极表面原位构筑高机械模量非晶碳纳米多层人工保护膜，有效抑制大电流密度下锂枝晶穿刺固态电解质。", feasibility: "需研发", fit: 83 }
    ],
    experts: [
      { id: "teacher-real-xmu-yangyong", name: "杨勇", source: "厦门大学", direction: "锂离子电池；全固态电池；原位固体核磁共振表征", email: "yyang@xmu.edu.cn", profile: "厦门大学南强特聘教授、博士生导师、国家杰青，深耕高比能正极材料、卤化物/硫化物全固态电池及工况固体核磁诊断30余年。", homepageUrl: "https://chem.xmu.edu.cn/", qrUrl: "", fit: 96, converted: true },
      { id: "teacher-zju-b2214635a9e6f92d", name: "陆盈盈", source: "浙江大学", direction: "锂电池；电化学催化转化；AI预测电池寿命", email: "yingyinglu@zju.edu.cn", profile: "浙江大学长聘教授、博士生导师，从事高比能金属锂电池、固态电解质界面调控以及AI预测电池寿命研究。", homepageUrl: "https://person.zju.edu.cn/yingyinglu", qrUrl: "", fit: 93 },
      { id: "teacher-real-xmu-sunshigang", name: "孙世刚", source: "厦门大学", direction: "电化学能源；表界面电化学；燃料电池电催化", email: "sgsun@xmu.edu.cn", profile: "中国科学院院士、厦门大学教授，在二次电池电极/电解液界面结构演化与能源电催化领域具有国际权威影响力。", homepageUrl: "https://chem.xmu.edu.cn/", qrUrl: "", fit: 91 },
      { id: "teacher-real-xmu-dongquanfeng", name: "董全峰", source: "厦门大学", direction: "锂硫电池；高安全固态电解质；阻燃电解液设计", email: "qfdong@xmu.edu.cn", profile: "厦门大学化学化工学院教授、福建省电化学储能技术重点实验室主任，专注本征阻燃宽温域电解液与高安全储能电池。", homepageUrl: "https://chem.xmu.edu.cn/", qrUrl: "", fit: 88 },
      { id: "teacher-zju-f1df945a4293d407", name: "杨强", source: "浙江大学", direction: "复杂电力能源系统规划与运行调控；新能源电力智能化运维", email: "qyang@zju.edu.cn", profile: "浙江大学电气工程学院教授、博士生导师，聚焦大规模电化学储能电站智能运维、BMS/EMS安全与电力能源AI算法。", homepageUrl: "https://person.zju.edu.cn/qyang", qrUrl: "", fit: 84 }
    ]
  },
  {
    id: "case-rockchip",
    enterprise: {
      name: "瑞芯微电子股份有限公司",
      industry: "集成电路与端侧AI芯片",
      inputText: "AIoT芯片设计领军企业，重点关注多模态大模型端侧低比特量化压缩与NPU编译部署、超大规模集成电路EDA版图布线算法、异构多核SoC架构及高速存储接口优化。"
    },
    achievements: [
      { id: "achievement-real-xmu-lowcost-ai", name: "面向智慧城市的低开销AI模型训练关键技术及其产业化", field: "人工智能与端侧芯片", level: "国际先进", type: "应用技术", source: "厦门大学", keywords: "大模型轻量化；神经网络压缩量化；端侧AI芯片部署", summary: "2023年度福建省科技进步奖一等奖成果。突破视觉与多模态大模型结构化稀疏剪枝与混合精度量化，推理开销降低70%以上，已适配瑞芯微端侧NPU芯片规模商用。", feasibility: "已产业化", fit: 95 },
      { id: "achievement-fzu-8e5d9c7a2b3f1e4d", name: "超大规模集成电路版图设计中的图论与算法", field: "集成电路EDA", level: "国际先进", type: "基础理论", source: "福州大学", keywords: "集成电路；版图设计；EDA布线算法", summary: "围绕超大规模集成电路物理设计中的X结构非曼哈顿互连布线、多层障碍物规避与时序功耗优化构建高效组合优化算法。", feasibility: "可中试", fit: 91 },
      { id: "achievement-zju-7c3e9a2f5d8b1e6a", name: "面向电力智能系统高性能主控芯片与设备研制及规模化应用", field: "集成电路与嵌入式系统", level: "国际领先", type: "应用技术", source: "浙江大学", keywords: "异构多核主控芯片；高速总线；实时调度", summary: "构建高速总线异构多核处理器专有架构与低时延任务并发调度方法，显著提升边缘工业与智能终端SoC芯片实时吞吐性能。", feasibility: "高转化", fit: 88 },
      { id: "achievement-real-xmu-dedup-storage", name: "高效可靠的重复数据删除关键技术及应用", field: "大数据存储与I/O架构", level: "国际先进", type: "应用技术", source: "厦门大学", keywords: "大数据存储；闪存磨损均衡；高速I/O调度", summary: "2024年度福建省科技进步奖一等奖成果。针对闪存存储写放大与高并发I/O瓶颈研发硬件友好型数据缩减与纠删码引擎。", feasibility: "高转化", fit: 84 }
    ],
    experts: [
      { id: "teacher-real-xmu-jirongrong", name: "纪荣嵘", source: "厦门大学", direction: "多模态大模型高效训练；神经网络轻量化压缩；国产AI芯片算子优化", email: "rrji@xmu.edu.cn", profile: "厦门大学南强特聘教授、国家杰青、信息学院副院长，长期与瑞芯微等合作推进端侧视觉与多模态大模型低比特NPU部署。", homepageUrl: "https://informatics.xmu.edu.cn/", qrUrl: "", fit: 96, converted: true },
      { id: "teacher-fzu-bbe005e8d59a9849", name: "刘耿耿", source: "福州大学", direction: "超大规模集成电路EDA算法；物理设计布图规划；计算智能", email: "liugenggeng@fzu.edu.cn", profile: "福州大学计算机与大数据学院副院长、教授、博士生导师、福建省杰青，深耕VLSI物理设计EDA布局布线核心算法。", homepageUrl: "https://ccds.fzu.edu.cn/info/1202/9820.htm", qrUrl: "", fit: 92 },
      { id: "teacher-real-xmu-maobo", name: "毛波", source: "厦门大学", direction: "闪存SSD存储系统；高速I/O调度；重复数据删除", email: "bmao@xmu.edu.cn", profile: "厦门大学信息学院教授、博士生导师，2024年度福建省科技进步奖一等奖第一完成人，专注高性能闪存控制与存储系统架构。", homepageUrl: "https://informatics.xmu.edu.cn/", qrUrl: "", fit: 86 },
      { id: "teacher-fzu-7c14a685d39db881", name: "印佳丽", source: "福州大学", direction: "可信人工智能；大模型内生安全；边缘视觉计算", email: "", profile: "福州大学研究员、博士生导师、“旗山学者”，专注端侧智能视觉鲁棒性与大模型安全。", homepageUrl: "https://ccds.fzu.edu.cn/info/1202/8451.htm", qrUrl: "", fit: 82 }
    ]
  },
  {
    id: "case-sanan",
    enterprise: {
      name: "厦门三安光电股份有限公司",
      industry: "第三代半导体与Micro-LED光电",
      inputText: "化合物半导体与光电龙头，聚焦8英寸碳化硅（SiC）单晶衬底高效低损伤超精密磨削减薄与CMP化学机械抛光、Micro-LED超高清显示窄带稀土发光材料及晶圆应力微缺陷原位拉曼检测。"
    },
    achievements: [
      { id: "achievement-real-hqu-sic-wafer-grinding", name: "8英寸碳化硅单晶衬底高效低损伤超精密磨削减薄工具与工艺装备", field: "第三代半导体制造装备", level: "国际先进", type: "应用技术", source: "华侨大学", keywords: "8英寸碳化硅晶圆；金刚石减薄砂轮；超精密磨削", summary: "研制微孔有序排布陶瓷结合剂超细金刚石减薄砂轮与在线激光面形闭环补偿工艺，晶圆TTV≤1.5μm，亚表面损伤层≤0.8μm，已在化合物半导体产线批量验证。", feasibility: "高转化", fit: 95 },
      { id: "achievement-real-thu-cmp-slurry-wafer", name: "面向化合物半导体与大硅片制造的超精密化学机械抛光液及在线终点检测技术", field: "半导体材料与CMP装备", level: "国际领先", type: "应用技术", source: "清华大学", keywords: "化学机械抛光CMP；碳化硅抛光液；原子级平坦化", summary: "发明核壳复合纳米磨粒绿色CMP抛光液及光谱-涡流多模态原位终点判停系统，实现SiC/GaN衬底表面粗糙度Ra优于0.12nm。", feasibility: "高转化", fit: 92 },
      { id: "achievement-real-xmu-laser-phosphor-ceramic", name: "车规级超高亮度激光照明与Micro-LED广色域稀土发光陶瓷材料", field: "光电显示与稀土新材料", level: "国际领先", type: "应用技术", source: "厦门大学", keywords: "Micro-LED显示；稀土氮化物荧光粉；激光照明荧光陶瓷", summary: "开发微米级窄带红绿氮化物荧光粉与蓝宝石复合激光荧光陶瓷，耐受功率密度突破45W/mm²，流明效率超260 lm/W。", feasibility: "高转化", fit: 90 },
      { id: "achievement-real-xmu-electrochem-raman", name: "高空间分辨原位谱学电化学仪器、方法和应用", field: "半导体光电精密检测", level: "国际领先", type: "应用技术", source: "厦门大学", keywords: "共聚焦拉曼光谱；晶圆应力与掺杂无损表征；纳米光学", summary: "自主研发高空间分辨共聚焦与针尖增强拉曼光谱检测模块，支持SiC/GaN外延层残余应力、多型体杂晶缺陷快速无损扫描成像。", feasibility: "可中试", fit: 85 }
    ],
    experts: [
      { id: "teacher-real-hqu-xuxipeng", name: "徐西鹏", source: "华侨大学", direction: "第三代半导体碳化硅晶圆超精密磨削；蓝宝石衬底减薄抛光；超硬工具", email: "xpxu@hqu.edu.cn", profile: "华侨大学教授、博士生导师、国家杰青，长期与厦门三安光电等合作攻关SiC与蓝宝石衬底超精密减薄磨抛工具与工艺。", homepageUrl: "https://ime.hqu.edu.cn/", qrUrl: "", fit: 95, converted: true },
      { id: "teacher-real-thu-luojianbin", name: "雒建斌", source: "清华大学", direction: "晶圆化学机械抛光CMP；原子级表面制造；纳米抛光液", email: "luojb@tsinghua.edu.cn", profile: "中国科学院院士、清华大学教授，国家技术发明奖一等奖获得者，我国半导体CMP超精密抛光装备与抛光液领军科学家。", homepageUrl: "https://www.me.tsinghua.edu.cn/", qrUrl: "", fit: 93 },
      { id: "teacher-real-xmu-xierongjun", name: "解荣军", source: "厦门大学", direction: "Micro-LED广色域荧光粉；稀土氮化物发光材料；激光照明陶瓷", email: "rjxie@xmu.edu.cn", profile: "厦门大学材料学院院长、教授、博士生导师，国际稀土固态照明与Micro-LED光转换材料权威学者。", homepageUrl: "https://cm.xmu.edu.cn/", qrUrl: "", fit: 90 },
      { id: "teacher-zju-d6311a72a27ae260", name: "戴道锌", source: "浙江大学", direction: "硅基光子集成；光互联芯片；光传感", email: "dxdai@zju.edu.cn", profile: "浙江大学光电科学与工程学院院长、教授、国家杰青，专注大规模硅基与异质集成光子芯片设计制造。", homepageUrl: "https://person.zju.edu.cn/dxdai", qrUrl: "", fit: 84 }
    ]
  },
  {
    id: "case-pzh",
    enterprise: {
      name: "漳州片仔癀药业股份有限公司",
      industry: "生物医药与现代中药创新",
      inputText: "国家一级中药保护品种及创新药研发龙头，重点关注肝病与消化道肿瘤细胞代谢新靶点药效机制解析、手性药物杂环中间体绿色不对称催化合成、天然产物活性成分挖掘及伴随诊断试剂开发。"
    },
    achievements: [
      { id: "achievement-real-xmu-tumor-metabolism", name: "细胞代谢调控肿瘤生长的新机制和新范式", field: "肿瘤药理与一类新药靶点", level: "国际领先", type: "基础理论", source: "厦门大学", keywords: "肿瘤代谢重编程；肝癌与消化道肿瘤；核受体靶点", summary: "2024年度福建省自然科学奖一等奖成果。揭示核受体与代谢检查点调控肝癌及消化道肿瘤生长和免疫微环境新机制，发现多个高活性抗肿瘤候选先导分子。", feasibility: "可中试", fit: 94 },
      { id: "achievement-real-xmu-alkyne-heterocycle", name: "炔烃转化的选择性控制及其在结构多样性杂环化合物合成中的应用", field: "手性药物绿色合成", level: "国际领先", type: "基础理论", source: "厦门大学", keywords: "不对称催化；手性杂环药物母核；绿色制药工艺", summary: "2024年度福建省自然科学奖一等奖成果。原创无贵金属/无重氮卡宾前体高对映选择性合成20余类手性含氮含氧杂环药物核心骨架，大幅缩短化学创新药原料药合成步数。", feasibility: "高转化", fit: 90 },
      { id: "achievement-real-xmu-hpv-ivd-platform", name: "大肠杆菌原核表达重组多价疫苗与高通量全自动传染病分子诊断平台", field: "生物制品与分子诊断", level: "国际领先", type: "应用技术", source: "厦门大学", keywords: "生物制药工程；化学发光体外诊断；伴随诊断试剂", summary: "国际领先的原核重组蛋白高效表达纯化与全自动化学发光免疫诊断平台技术，可支撑肝病及肿瘤标志物高灵敏伴随诊断试剂盒联合开发。", feasibility: "已产业化", fit: 86 }
    ],
    experts: [
      { id: "teacher-real-xmu-wuqiao", name: "吴乔", source: "厦门大学", direction: "细胞代谢调控与肿瘤生长；核受体靶向抗肿瘤小分子新药；肝癌靶点", email: "qiaow@xmu.edu.cn", profile: "厦门大学生命科学学院教授、国家杰青，2024年度福建省自然科学奖一等奖第一完成人，深耕肝癌与消化道肿瘤核受体靶向新药研发。", homepageUrl: "https://life.xmu.edu.cn/", qrUrl: "", fit: 95 },
      { id: "teacher-real-xmu-yelongwu", name: "叶龙武", source: "厦门大学", direction: "手性杂环药物分子高效构建；绿色不对称催化合成；天然产物导向合成", email: "longwuye@xmu.edu.cn", profile: "厦门大学化学化工学院教授、国家杰青，2024年度福建省自然科学奖一等奖第一完成人，专注手性创新药物分子绿色精准合成。", homepageUrl: "https://chem.xmu.edu.cn/", qrUrl: "", fit: 91 },
      { id: "teacher-real-xmu-xianingshao", name: "夏宁邵", source: "厦门大学", direction: "分子疫苗学；重组蛋白生物药；高灵敏体外诊断试剂", email: "nsxia@xmu.edu.cn", profile: "中国工程院院士、厦门大学教授、国家传染病诊断试剂与疫苗工程技术研究中心主任，生物药物工程化转化权威专家。", homepageUrl: "https://sph.xmu.edu.cn/", qrUrl: "", fit: 88 },
      { id: "teacher-zju-2bd28e08f87f2bc5", name: "丁寒锋", source: "浙江大学", direction: "天然产物全合成；导向天然产物的新合成方法；药物化学", email: "hfding@zju.edu.cn", profile: "浙江大学化学系教授、国家杰青，长期从事复杂活性天然产物高效全合成及结构改造药物化学研究。", homepageUrl: "https://person.zju.edu.cn/hfding", qrUrl: "", fit: 85 }
    ]
  },
  {
    id: "case-fuyao",
    enterprise: {
      name: "福耀玻璃工业集团股份有限公司",
      industry: "智能汽车玻璃与光电功能材料",
      inputText: "全球汽车玻璃龙头企业，重点研发智能全景天幕BIPV半透明光伏发电镀膜玻璃、AR-HUD车载激光投影透明荧光显示介质、大尺寸高反光异形曲面玻璃在线三维机器视觉尺寸缺陷检测及机器人柔性磨边装配。"
    },
    achievements: [
      { id: "achievement-real-scut-opv-polymer", name: "大面积绿色溶剂印刷半透明有机光伏高分子材料与柔性发电模组", field: "光电功能材料与汽车天幕光伏", level: "国际领先", type: "应用技术", source: "华南理工大学", keywords: "半透明有机光伏；汽车天幕发电玻璃；绿色溶剂涂布", summary: "首创非卤素绿色溶剂涂布的高透光率有机光伏高分子夹层膜技术，可见光透过率与隔热发电性能兼备，直接适配智能电动汽车光伏全景天幕。", feasibility: "可中试", fit: 93 },
      { id: "achievement-real-xmu-laser-phosphor-ceramic", name: "车规级超高亮度激光照明与Micro-LED广色域稀土发光陶瓷材料", field: "车规光电材料", level: "国际领先", type: "应用技术", source: "厦门大学", keywords: "车规激光照明；透明荧光玻璃陶瓷；AR-HUD显示", summary: "高导热耐高温稀土透明荧光陶瓷与发光玻璃介质，满足车规级严苛温湿度冲击标准，可应用于前挡风玻璃AR-HUD高清激光投影显示与ADB智能车灯。", feasibility: "高转化", fit: 90 },
      { id: "achievement-real-sjtu-robotic-polishing", name: "大型复杂曲面构件力位混合柔顺机器人磨抛加工装备及数字孪生系统", field: "智能制造与机器人装备", level: "国际领先", type: "应用技术", source: "上海交通大学", keywords: "共融工业机器人；复杂曲面恒力磨抛；在线三维视觉测量", summary: "融合线激光三维测量与主被动恒力柔顺控制，实现大型异形曲面玻璃及包边构件±0.03mm高精度自动化磨边与装配。", feasibility: "高转化", fit: 88 }
    ],
    experts: [
      { id: "teacher-real-fzu-hebingwei", name: "何炳蔚", source: "福州大学", direction: "高反光曲面三维机器视觉精密测量；机器人视觉引导装配", email: "mebwhe@fzu.edu.cn", profile: "福州大学机械工程及自动化学院教授、博士生导师，研发多频偏振结构光三维测量技术，直接解决玻璃与金属高反光自由曲面在线高速检测难题。", homepageUrl: "https://mech.fzu.edu.cn/", qrUrl: "", fit: 94, converted: true },
      { id: "teacher-real-scut-huangfei", name: "黄飞", source: "华南理工大学", direction: "半透明有机光伏材料；光电高分子薄膜；柔性光电器件", email: "msfhuang@scut.edu.cn", profile: "华南理工大学教授、国家杰青、发光材料与器件全国重点实验室常务副主任，半透明光伏高分子夹层与建筑/车载光伏权威专家。", homepageUrl: "https://www2.scut.edu.cn/materials/", qrUrl: "", fit: 91 },
      { id: "teacher-real-xmu-xierongjun", name: "解荣军", source: "厦门大学", direction: "车规级激光照明荧光陶瓷；透明发光功能材料；光学传感", email: "rjxie@xmu.edu.cn", profile: "厦门大学材料学院院长、教授，深耕车规级高亮度激光照明与透明荧光显示陶瓷材料。", homepageUrl: "https://cm.xmu.edu.cn/", qrUrl: "", fit: 89 },
      { id: "teacher-real-sjtu-dinghan", name: "丁汉", source: "上海交通大学", direction: "共融机器人与智能制造；大型复杂曲面机器人化精密加工", email: "hding@sjtu.edu.cn", profile: "中国科学院院士、上海交通大学教授，大型复杂曲面数字化测量-加工一体化与力控工业机器人领军学者。", homepageUrl: "https://me.sjtu.edu.cn/", qrUrl: "", fit: 86 }
    ]
  },
  {
    id: "case-hengshen",
    enterprise: {
      name: "恒申控股集团有限公司",
      industry: "高端化工新材料与功能聚酰胺纤维",
      inputText: "全球己内酰胺与锦纶（聚酰胺）化工新材料龙头，重点关注己内酰胺绿色高效催化工艺、工业尾气CO2多孔配位材料捕集与高值化学品转化、本征无卤阻燃功能高分子改性及印染化工废水深度催化氧化处理。"
    },
    achievements: [
      { id: "achievement-real-fjirsm-mof-catalysis", name: "多孔配位材料体系的构建及催化小分子转化研究", field: "绿色化工催化与碳捕集", level: "国际领先", type: "基础理论", source: "中国科学院福建物质结构研究所", keywords: "多孔配位材料MOF；二氧化碳催化转化；绿色化工", summary: "2024年度福建省自然科学奖一等奖成果。创制高水热稳定疏水MOF气体分离吸附剂与单原子催化体系，适配化工园区尾气碳捕集及高值碳酸酯/烯烃绿色合成。", feasibility: "可中试", fit: 93 },
      { id: "achievement-real-hqu-water-remediation", name: "黑臭水体治理强化控源与生态调控关键技术及应用", field: "化工园区水污染深度治理", level: "国内领先", type: "应用技术", source: "华侨大学", keywords: "高级氧化废水处理；化工印染废水脱色；水环境修复", summary: "2023年度福建省科技进步奖一等奖团队核心水处理技术体系，涵盖非均相催化臭氧耦合深度氧化处理高浓难降解化工与印染废水。", feasibility: "高转化", fit: 87 }
    ],
    experts: [
      { id: "teacher-real-fjirsm-caorong", name: "曹荣", source: "中国科学院福建物质结构研究所", direction: "多孔配位材料MOF/COF；工业气体吸附分离；CO2绿色催化转化", email: "rcao@fjirsm.ac.cn", profile: "中科院福建物构所研究员、国家杰青，2024年度福建省自然科学奖一等奖第一完成人，长期与福建石化化工园区合作开展气体分离与催化中试。", homepageUrl: "http://www.fjirsm.cas.cn/", qrUrl: "", fit: 94 },
      { id: "teacher-real-xmu-dailizong", name: "戴李宗", source: "厦门大学", direction: "无卤阻燃高分子材料；功能聚合物改性；特种防护涂层", email: "lzdai@xmu.edu.cn", profile: "厦门大学材料学院教授、福建省防火阻燃材料重点实验室主任，与恒申等高分子企业长期合作开发本征阻燃聚酰胺与特种功能涂层。", homepageUrl: "https://cm.xmu.edu.cn/", qrUrl: "", fit: 92, converted: true },
      { id: "teacher-zju-ba39b0e8f1c24576", name: "郑强", source: "浙江大学", direction: "高分子流变学；多组分聚合物材料结构与性能；高分子复合材料", email: "zhengqiang@zju.edu.cn", profile: "浙江大学求是特聘教授、国家杰青，我国高分子流变学与高性能多组分聚合物纺丝/成型加工权威学者。", homepageUrl: "https://person.zju.edu.cn/0095005", qrUrl: "", fit: 90 },
      { id: "teacher-real-hqu-yuanbaoling", name: "苑宝玲", source: "华侨大学", direction: "高级氧化工业废水深度处理；印染化工污染控制", email: "blyuan@hqu.edu.cn", profile: "华侨大学教授、闽江学者，2023年度福建省科技进步奖一等奖第一完成人，专注化工与纺织印染园区难降解废水深度净化。", homepageUrl: "https://civil.hqu.edu.cn/", qrUrl: "", fit: 85 }
    ]
  },
  {
    id: "case-anjing-food",
    enterprise: {
      name: "安井食品集团股份有限公司",
      industry: "海洋水产预制食品与健康食品智造",
      inputText: "厦门总部速冻调制食品与海洋预制菜上市龙头，重点寻求大宗海水鱼糜与鲍鱼虾蟹预制菜超高压协同低温锁鲜抗冻融质构保持技术、低GI特种抗性淀粉与D-阿洛酮糖减糖健康配料、海水养殖原料疫病生物安保溯源。"
    },
    achievements: [
      { id: "achievement-real-fafu-marine-food-processing", name: "闽台大宗海洋水产品低温锁鲜与特种淀粉功能食品创制关键技术", field: "海洋食品精深加工", level: "国际先进", type: "应用技术", source: "福建农林大学", keywords: "海洋预制水产加工；超高压锁鲜；慢消化特种淀粉", summary: "突破鲍鱼、大黄鱼及鱼糜制品超高压协同低温真空锁鲜与抗性淀粉质构改良工艺，冻融汁液流失率降低52%，已在安井食品等龙头产线落地。", feasibility: "已产业化", fit: 96 },
      { id: "achievement-real-jn-allulose-probiotics", name: "高活性本土功能益生菌与D-阿洛酮糖健康代糖绿色生物制造技术", field: "功能食品配料与生物制造", level: "国际领先", type: "应用技术", source: "江南大学", keywords: "功能益生菌；D-阿洛酮糖；健康食品配料", summary: "依托食品科学与资源挖掘全国重点实验室，提供耐加工稳态微胶囊益生菌与零卡健康代糖生物配料方案，赋能健康化速冻烘焙与调理食品升级。", feasibility: "高转化", fit: 90 },
      { id: "achievement-real-sysu-mariculture-biosecurity", name: "海水鱼虾重大病毒病生物安保精准防控与循环水绿色健康养殖技术", field: "水产原料健康养殖", level: "国际领先", type: "应用技术", source: "中山大学", keywords: "海水鱼虾健康养殖；疫病快检溯源；绿色水产供应链", summary: "构建对虾与海水鱼上游养殖基地病原高通量分子快检与无抗生态养殖体系，保障水产预制菜核心原料药残零检出与高品质稳定供应。", feasibility: "高转化", fit: 85 }
    ],
    experts: [
      { id: "teacher-real-fafu-zhangyi", name: "张怡", source: "福建农林大学", direction: "闽台海洋食品精深加工；预制水产锁鲜保质；特种淀粉功能化学", email: "zyifst@163.com", profile: "福建农林大学食品科学学院学术院长、国家万人计划领军人才，长期与安井食品、海欣食品合作转化鱼糜制品增弹与海产预制菜锁鲜技术。", homepageUrl: "https://spxy.fafu.edu.cn/", qrUrl: "", fit: 96, converted: true },
      { id: "teacher-real-fafu-zhengbaodong", name: "郑宝东", source: "福建农林大学", direction: "特色农产品精深加工；食品碳水化合物营养；微波真空干燥装备", email: "zbdfst@163.com", profile: "福建农林大学教授、博士生导师、国家万人计划领军人才，深耕福建特色农水产品加工工艺与智能化食品装备。", homepageUrl: "https://spxy.fafu.edu.cn/", qrUrl: "", fit: 92 },
      { id: "teacher-real-jn-chenwei", name: "陈卫", source: "江南大学", direction: "食品微生物与益生菌挖掘；功能食品创制", email: "chenwei66@jiangnan.edu.cn", profile: "中国工程院院士、江南大学教授、国家功能食品工程技术研究中心主任，我国益生菌与现代功能食品生物制造领军科学家。", homepageUrl: "https://foodsci.jiangnan.edu.cn/", qrUrl: "", fit: 89 },
      { id: "teacher-real-jn-jiangbo", name: "江波", source: "江南大学", direction: "食品酶工程；功能性低聚糖与健康代糖配料", email: "bjiang@jiangnan.edu.cn", profile: "江南大学教授、国家杰青、国际食品科学院院士，专注新型健康食品酶法配料与清洁标签食品改良技术。", homepageUrl: "https://foodsci.jiangnan.edu.cn/", qrUrl: "", fit: 86 }
    ]
  },
  {
    id: "case-cscec-hx",
    enterprise: {
      name: "中建海峡建设发展有限公司",
      industry: "装配式建筑与跨海交通基础设施",
      inputText: "东南沿海建筑与基建龙头企业，重点需求沿海高盐雾强台风区装配式高强钢-超高性能混凝土（UHPC）组合结构快速建造技术、大跨度桥梁免蒸养组合桥面系、跨海桥梁多灾害光纤视觉健康监测及城市内河水环境生态治理。"
    },
    achievements: [
      { id: "achievement-real-fzu-steel-concrete", name: "钢—混凝土组合结构高性能化关键技术及工程应用", field: "土木建筑与装配式结构", level: "国际先进", type: "应用技术", source: "福州大学", keywords: "钢-混凝土组合结构；高强钢组合柱；装配式建造", summary: "2023年度福建省科技进步奖一等奖（中建海峡参与联合转化）。建立高强钢-UHPC组合结构设计理论与快速装配节点，钢材节约18%-25%。", feasibility: "已产业化", fit: 96 },
      { id: "achievement-real-fzu-cfst-arch-bridge", name: "超大跨径钢管混凝土拱桥管内真空辅助灌注与UHPC桥面系成套技术", field: "大型桥梁建造工程", level: "国际领先", type: "应用技术", source: "福州大学", keywords: "钢管混凝土拱桥；免蒸养UHPC桥面板；防脱空灌注", summary: "研发管内混凝土真空辅助密实灌注工艺及免蒸养轻型UHPC组合桥面系，大幅提升跨海跨江大型桥梁抗裂抗腐蚀寿命。", feasibility: "高转化", fit: 92 },
      { id: "achievement-real-tongji-bridge-shm", name: "跨海特大桥梁台风浪流多灾害数字孪生健康监测与智能预警平台", field: "智慧基建与结构健康监测", level: "国际先进", type: "应用技术", source: "同济大学", keywords: "跨海桥梁健康监测；台风安全预警；数字孪生运维", summary: "构建台风浪流荷载效应盲源分离、拉索断丝声发射识别与桥面行车安全秒级管控平台，支撑重大跨海市政桥隧智慧运维。", feasibility: "高转化", fit: 89 },
      { id: "achievement-real-hqu-water-remediation", name: "黑臭水体治理强化控源与生态调控关键技术及应用", field: "市政水环境生态工程", level: "国内领先", type: "应用技术", source: "华侨大学", keywords: "城市内河治理；底泥原位修复；海绵城市生态水系", summary: "2023年度福建省科技进步奖一等奖成果，适配市政水系EPC综合治理工程，治理成本降低28%且长效防返黑返臭。", feasibility: "已产业化", fit: 85 }
    ],
    experts: [
      { id: "teacher-real-fzu-laizhichao", name: "赖志超", source: "福州大学", direction: "钢-混凝土组合结构；装配式建筑抗震；海洋工程组合结构", email: "laizc@fzu.edu.cn", profile: "福州大学土木工程学院副院长、教授、国家级青年人才，联合中建海峡获2023年度福建省科技进步奖一等奖。", homepageUrl: "https://civil.fzu.edu.cn/", qrUrl: "", fit: 96, converted: true },
      { id: "teacher-real-fzu-chenbaochun", name: "陈宝春", source: "福州大学", direction: "钢管混凝土拱桥；超高性能混凝土UHPC桥梁", email: "baochunchen@fzu.edu.cn", profile: "全国工程勘察设计大师、福州大学教授，我国钢管混凝土桥梁与UHPC桥梁结构工程权威专家。", homepageUrl: "https://civil.fzu.edu.cn/", qrUrl: "", fit: 93 },
      { id: "teacher-real-hqu-liuyang", name: "刘阳", source: "华侨大学", direction: "装配式核心柱组合结构；工程结构抗震韧性；固废再生混凝土", email: "liuyang@hqu.edu.cn", profile: "华侨大学土木工程学院院长、福建省结构工程与防灾重点实验室主任，深耕东南沿海高烈度区装配式抗震韧性结构。", homepageUrl: "https://civil.hqu.edu.cn/", qrUrl: "", fit: 90 },
      { id: "teacher-real-tongji-sunlimin", name: "孙利民", source: "同济大学", direction: "跨海桥梁结构健康监测；大跨结构振动控制；智慧运维", email: "lmsun@tongji.edu.cn", profile: "同济大学桥梁工程系教授、博士生导师，主持港珠澳大桥、东海大桥等特大跨海桥梁健康监测体系设计。", homepageUrl: "https://civileng.tongji.edu.cn/", qrUrl: "", fit: 87 }
    ]
  }
];

// ==================== 3. 真实双向企业供需匹配案例（needMatchCases：覆盖福建8大核心产业链，每案例3-4条差异化结果） ====================
const REAL_NEED_MATCH_CASES = [
  // ---- 企业找需求（provider 模式，8个龙头供给案例） ----
  {
    id: "provider-catl",
    mode: "provider",
    shortName: "宁德时代",
    input: {
      name: "宁德时代新能源科技股份有限公司",
      industry: "动力电池与新型储能系统",
      region: "福建省宁德市",
      profileLabel: "核心能力",
      profile: "高比能麒麟/神行电芯、凝聚态半固态电池、零辅源光储融合及百兆瓦级构网型液冷储能PACK+BMS+EMS全栈能力",
      phone: "0593-2888 6666"
    },
    results: [
      {
        id: "shared-energy-storage",
        name: "沿海百兆瓦级构网型共享储能电站液冷系统集成与EMS协同调度",
        field: "新能源储能",
        requester: "国网福建省电力有限公司",
        provider: "宁德时代新能源科技股份有限公司",
        reason: "宁德时代具备长寿命磷酸铁锂储能电芯、EnerC+液冷集装箱及构网型EMS毫秒级一次调频全栈交付实绩，省内宁德—福州供应链响应极快。",
        requesterPhone: "0591-8707 5000",
        providerPhone: "0593-2888 6666",
        techScore: 93, coopScore: 90, regionScore: 95, fit: 92
      },
      {
        id: "semi-solid-battery",
        name: "长续航新能源城际客车4C超充与高安全半固态动力电池包定制",
        field: "新能源电池",
        requester: "厦门金龙联合汽车工业有限公司",
        provider: "宁德时代新能源科技股份有限公司",
        reason: "神行4C超充与高比能半固态模组高度匹配金龙新能源客车轻量化底盘换代需求，双方已有成熟车规CAN通信与联合热失控测试标准。",
        requesterPhone: "0592-6389 888",
        providerPhone: "0593-2888 6666",
        techScore: 89, coopScore: 87, regionScore: 92, fit: 89
      },
      {
        id: "electric-vessel-battery",
        name: "内河及沿海港区纯电动集装箱船高防护船用箱式电源系统",
        field: "电动船舶新能源",
        requester: "福建省马尾造船股份有限公司",
        provider: "宁德时代新能源科技股份有限公司",
        reason: "已获中国船级社（CCS）全套船用动力电池型式认可证书，高盐雾防腐蚀IP68电池包满足闽江及沿海电动船舶换电与直充场景。",
        requesterPhone: "0591-8368 2211",
        providerPhone: "0593-2888 6666",
        techScore: 84, coopScore: 81, regionScore: 90, fit: 84
      },
      {
        id: "mine-heavy-truck-swap",
        name: "紫金山绿色矿山百吨级无人驾驶纯电矿卡高倍率换电总成",
        field: "新能源重卡电池",
        requester: "紫金矿业集团股份有限公司",
        provider: "宁德时代新能源科技股份有限公司",
        reason: "针对高坡度重载矿卡高频振动与大倍率能量回收工况开发的重卡底盘换电模块已在福建矿区实测验证，技术匹配但需定制防尘密封接口。",
        requesterPhone: "0597-3833 066",
        providerPhone: "0593-2888 6666",
        techScore: 78, coopScore: 76, regionScore: 86, fit: 79
      }
    ]
  },
  {
    id: "provider-rockchip",
    mode: "provider",
    shortName: "瑞芯微",
    input: {
      name: "瑞芯微电子股份有限公司",
      industry: "AIoT芯片与端侧算力SoC",
      region: "福建省福州市",
      profileLabel: "核心能力",
      profile: "RK3588/RK3576异构多核端侧AI视觉SoC、6TOPS自研NPU加速IP、多路ISP影像处理及车规级智能座舱芯片方案",
      phone: "0591-8399 1906"
    },
    results: [
      {
        id: "smart-intercom-edge-ai",
        name: "智慧社区楼宇对讲与边缘AI视觉多模态终端国产主控SoC导入",
        field: "集成电路与边缘AI",
        requester: "厦门狄耐克智能科技股份有限公司",
        provider: "瑞芯微电子股份有限公司",
        reason: "瑞芯微高算力低功耗NPU芯片原生支持轻量化视觉与语音大模型端侧推理，可直接替换进口主控并提供完整Linux/Android工具链。",
        requesterPhone: "0592-5705 666",
        providerPhone: "0591-8399 1906",
        techScore: 92, coopScore: 89, regionScore: 93, fit: 91
      },
      {
        id: "industrial-gateway-soc",
        name: "信创云桌面终端与工业边缘计算网关全国产化异构处理器方案",
        field: "集成电路与信创终端",
        requester: "福建星网锐捷通讯股份有限公司",
        provider: "瑞芯微电子股份有限公司",
        reason: "同处福州市软件园与高新区核心电子信息生态圈，RK3588八核架构与多千兆网口/PCIe接口完美适配星网锐捷瘦客户机与工业网关产线。",
        requesterPhone: "0591-8305 7888",
        providerPhone: "0591-8399 1906",
        techScore: 88, coopScore: 91, regionScore: 96, fit: 90
      },
      {
        id: "commercial-cockpit-soc",
        name: "新能源商用车多屏互动智能座舱与360环视拼接车规SoC定制",
        field: "车规级芯片",
        requester: "厦门金龙联合汽车工业有限公司",
        provider: "瑞芯微电子股份有限公司",
        reason: "车规级RK3588M已通过AEC-Q100认证，支持一芯多屏及四路高清环视ISP低延时拼接，可降低整车域控制器BOM成本25%以上。",
        requesterPhone: "0592-6389 888",
        providerPhone: "0591-8399 1906",
        techScore: 82, coopScore: 79, regionScore: 89, fit: 82
      }
    ]
  },
  {
    id: "provider-sanan",
    mode: "provider",
    shortName: "三安光电",
    input: {
      name: "厦门三安光电股份有限公司",
      industry: "第三代化合物半导体与Micro-LED芯片",
      region: "福建省厦门市",
      profileLabel: "核心能力",
      profile: "6/8英寸碳化硅（SiC）衬底外延与车规级MOSFET功率器件垂直整合制造、氮化镓射频功放及Micro-LED车用照明发光芯片量产能力",
      phone: "0592-5907 111"
    },
    results: [
      {
        id: "ups-pcs-sic-mosfet",
        name: "数据中心UPS与百兆瓦储能变流器（PCS）高频1200V碳化硅功率模块联合认证",
        field: "第三代半导体器件",
        requester: "科华数据股份有限公司",
        provider: "厦门三安光电股份有限公司",
        reason: "同处厦门火炬高新区，三安1200V车规/工业级SiC MOSFET可助力科华储能PCS转换效率提升至99%以上并缩短功率模块交期。",
        requesterPhone: "0592-5160 516",
        providerPhone: "0592-5907 111",
        techScore: 91, coopScore: 90, regionScore: 97, fit: 92
      },
      {
        id: "ev-motor-sic-inverter",
        name: "800V高压平台商用车电驱控制器国产碳化硅功率芯片导入验证",
        field: "车规功率半导体",
        requester: "宁德时代电机科技有限公司",
        provider: "厦门三安光电股份有限公司",
        reason: "三安全产业链垂直整合SiC晶圆产能稳定，低导通电阻晶圆裸片（Bare Die）支持电驱逆变器双面银烧结高功率密度封装。",
        requesterPhone: "0593-2998 188",
        providerPhone: "0592-5907 111",
        techScore: 86, coopScore: 83, regionScore: 89, fit: 86
      },
      {
        id: "adb-matrix-led-headlamp",
        name: "智能汽车前挡AR-HUD光机与ADB万级像素矩阵车灯Micro-LED芯片开发",
        field: "汽车光电半导体",
        requester: "福耀玻璃工业集团股份有限公司",
        provider: "厦门三安光电股份有限公司",
        reason: "三安车规级高亮氮化镓Micro-LED阵列与福耀智能调光车窗/HUD投影前挡风玻璃集成方向互补，需进一步联合攻关热管理封装。",
        requesterPhone: "0591-8538 3777",
        providerPhone: "0592-5907 111",
        techScore: 79, coopScore: 75, regionScore: 88, fit: 79
      }
    ]
  },
  {
    id: "provider-fuyao",
    mode: "provider",
    shortName: "福耀玻璃",
    input: {
      name: "福耀玻璃工业集团股份有限公司",
      industry: "智能汽车玻璃与特种功能浮法玻璃",
      region: "福建省福州市",
      profileLabel: "核心能力",
      profile: "纳米银镀膜隔热调光天幕、AR-HUD抬头显示楔形PVB夹层前挡、轻量化超薄钢化玻璃、5G透明天线玻璃及光伏一体化镀膜玻璃制造",
      phone: "0591-8538 3777"
    },
    results: [
      {
        id: "bus-panoramic-smart-glass",
        name: "高端旅游与自动驾驶微循环巴士电致变色调光隔热前挡及5G天线玻璃总成",
        field: "智能汽车玻璃新材料",
        requester: "厦门金龙联合汽车工业有限公司",
        provider: "福耀玻璃工业集团股份有限公司",
        reason: "福耀PDLC/EC电致变色隔热玻璃与隐藏式V2X天线玻璃已成熟量产，可直接满足金龙L4自动驾驶巴士多传感器透波与座舱节能指标。",
        requesterPhone: "0592-6389 888",
        providerPhone: "0591-8538 3777",
        techScore: 90, coopScore: 88, regionScore: 91, fit: 89
      },
      {
        id: "bipv-curtain-wall-glass",
        name: "东南沿海超低能耗公共建筑抗台风BIPV光伏镀膜幕墙特种玻璃供应与联调",
        field: "绿色建筑光电新材料",
        requester: "中建海峡建设发展有限公司",
        provider: "福耀玻璃工业集团股份有限公司",
        reason: "福耀福清基地高强度超白双银Low-E复合光伏幕墙玻璃抗风压性能优异，同城交付大幅降低超大型幕墙玻璃破损率与物流成本。",
        requesterPhone: "0591-8392 0000",
        providerPhone: "0591-8538 3777",
        techScore: 83, coopScore: 84, regionScore: 95, fit: 86
      },
      {
        id: "highspeed-train-windshield",
        name: "沿海城际市域动车组耐飞石冲击电加热防雾复合风挡玻璃国产化配套",
        field: "高端装备特种玻璃",
        requester: "福建中车唐车轨道车辆有限公司",
        provider: "福耀玻璃工业集团股份有限公司",
        reason: "具备轨道交通多层化学钢化与超细钨丝均匀电加热夹层工艺储备，正处于可靠性台架联合验证阶段。",
        requesterPhone: "0595-2755 6688",
        providerPhone: "0591-8538 3777",
        techScore: 77, coopScore: 74, regionScore: 88, fit: 78
      }
    ]
  },
  {
    id: "provider-cosunter",
    mode: "provider",
    shortName: "福建广生堂",
    input: {
      name: "福建广生堂药业股份有限公司",
      industry: "抗病毒与肝病创新药研发生产",
      region: "福建省福州市 / 宁德市",
      profileLabel: "核心能力",
      profile: "乙肝功能性治愈与抗病毒1类小分子创新药研发平台、口服固体制剂欧盟/国内GMP产线及I-III期多中心临床试验组织能力",
      phone: "0591-8395 6789"
    },
    results: [
      {
        id: "hepatitis-b-functional-cure",
        name: "慢性乙型肝炎表面抗原清除（功能性治愈）多靶点创新药联合临床队列研究",
        field: "生物医药临床转化",
        requester: "福建医科大学附属第一医院",
        provider: "福建广生堂药业股份有限公司",
        reason: "广生堂GST-HG141/HG131等乙肝创新药管线与福医附一国家感染病临床重点专科患者队列高度契合，可快速启动真实世界与II/III期联合研究。",
        requesterPhone: "0591-8798 1234",
        providerPhone: "0591-8395 6789",
        techScore: 91, coopScore: 89, regionScore: 94, fit: 91
      },
      {
        id: "targeted-anticancer-drug",
        name: "新型抗消化道与肝纤维化小分子候选药物中试放大及GMP商业化委托生产",
        field: "生物医药CDMO与转化",
        requester: "福州海西新药创制有限公司",
        provider: "福建广生堂药业股份有限公司",
        reason: "广生堂柘荣与福州基地拥有完善的原料药合成中试车间及高标准片剂/胶囊GMP产线，可承接省内创新药企MAH委托生产落地。",
        requesterPhone: "0591-8800 5688",
        providerPhone: "0591-8395 6789",
        techScore: 85, coopScore: 83, regionScore: 93, fit: 86
      },
      {
        id: "liver-health-modern-tcm",
        name: "护肝抗炎经典方剂与小分子抗肝纤维化联用机制药效学协同评价",
        field: "中药现代化与肝病药理",
        requester: "漳州片仔癀药业股份有限公司",
        provider: "福建广生堂药业股份有限公司",
        reason: "双方分别深耕中药名方护肝与化学抗肝纤维化赛道，动物模型与肝病药效评价平台互补性强。",
        requesterPhone: "0596-2301 998",
        providerPhone: "0591-8395 6789",
        techScore: 76, coopScore: 74, regionScore: 87, fit: 77
      }
    ]
  },
  {
    id: "provider-longking",
    mode: "provider",
    shortName: "龙净环保",
    input: {
      name: "福建龙净环保股份有限公司",
      industry: "大气污染治理、工业碳捕集与绿电储能装备",
      region: "福建省龙岩市 / 厦门市",
      profileLabel: "核心能力",
      profile: "工业烟气超低排放脱硫脱硝除尘成套装备、石化冶金尾气VOCs与CO2捕集系统、矿山微电网风光储一体化EPC能力",
      phone: "0597-2290 999"
    },
    results: [
      {
        id: "smelter-fluegas-ccus",
        name: "铜金冶炼高硫烟气深度净化协同万吨级CO2化学吸收捕集示范工程",
        field: "环境生态与工业碳捕集",
        requester: "紫金矿业集团股份有限公司",
        provider: "福建龙净环保股份有限公司",
        reason: "同处龙岩且具备深度股东与产业协同基础，龙净环保冶炼烟气非稳态超净治理与低能耗胺法/吸附法碳捕集装备可直接定制集成。",
        requesterPhone: "0597-3833 066",
        providerPhone: "0597-2290 999",
        techScore: 93, coopScore: 94, regionScore: 97, fit: 94
      },
      {
        id: "petrochem-vocs-rto",
        name: "化工新材料园区己内酰胺及聚合物装置高浓VOCs废气蓄热催化氧化治理",
        field: "化工环保装备",
        requester: "恒申控股集团有限公司",
        provider: "福建龙净环保股份有限公司",
        reason: "龙净沸石转轮浓缩+RTO/RCO催化燃烧成套装备耐腐蚀抗中毒性能强，可满足福清江阴化工园区超低排放与余热回用指标。",
        requesterPhone: "0591-2868 8888",
        providerPhone: "0597-2290 999",
        techScore: 86, coopScore: 84, regionScore: 89, fit: 86
      },
      {
        id: "cement-kiln-nox-ultra-low",
        name: "建材新型干法水泥窑炉低温SCR脱硝催化剂与智能喷氨节能改造",
        field: "先进环保装备",
        requester: "福建水泥股份有限公司",
        provider: "福建龙净环保股份有限公司",
        reason: "低温抗硫抗碱中毒SCR脱硝系统可在不增设高能耗补热炉前提下实现NOx<50mg/m³超低排放，氨逃逸降低35%。",
        requesterPhone: "0591-8752 6888",
        providerPhone: "0597-2290 999",
        techScore: 81, coopScore: 79, regionScore: 88, fit: 82
      }
    ]
  },
  {
    id: "provider-hengshen",
    mode: "provider",
    shortName: "恒申控股",
    input: {
      name: "恒申控股集团有限公司",
      industry: "高性能聚酰胺（锦纶）新材料与电子特气",
      region: "福建省福州市",
      profileLabel: "核心能力",
      profile: "全球领先的己内酰胺-聚酰胺6（PA6）一体化产业链、消费后再生环保锦纶、高强轻量化工程塑料改性及半导体级高纯电子特气/湿化学品",
      phone: "0591-2868 8888"
    },
    results: [
      {
        id: "sports-bio-nylon-yarn",
        name: "专业竞速运动鞋服生物基与化学法再生高弹超轻锦纶66/6功能纤维联合开发",
        field: "现代纺织与高分子新材料",
        requester: "安踏体育用品集团有限公司",
        provider: "恒申控股集团有限公司",
        reason: "恒申化学法解聚再生PA6纱线纯度与原生料一致，兼具抗菌凉感与低碳足迹认证，精准匹配安踏ESG绿色供应链与高端运动面料需求。",
        requesterPhone: "0592-3518 888",
        providerPhone: "0591-2868 8888",
        techScore: 91, coopScore: 90, regionScore: 92, fit: 91
      },
      {
        id: "ev-pack-flame-retardant-pa",
        name: "动力电池包轻量化无卤阻燃玻纤增强聚酰胺结构支架注塑专用料导入",
        field: "新能源车用高分子材料",
        requester: "宁德时代新能源科技股份有限公司",
        provider: "恒申控股集团有限公司",
        reason: "改性PA6工程塑料达到UL94 V-0无卤阻燃与高CTI耐电痕指标，以塑代钢减重35%以上，满足电池模组端板与高压连接器绝缘防护要求。",
        requesterPhone: "0593-2888 6666",
        providerPhone: "0591-2868 8888",
        techScore: 84, coopScore: 82, regionScore: 90, fit: 85
      },
      {
        id: "fab-ultra-pure-wet-chem",
        name: "化合物半导体晶圆清洗蚀刻用ppt级超高纯电子级氨水与双氧水国产化替代",
        field: "电子化学品新材料",
        requester: "厦门三安光电股份有限公司",
        provider: "恒申控股集团有限公司",
        reason: "旗下申远/恒申电子材料基地具备G5等级（金属杂质<10ppt）湿电子化学品量产能力，省内危化品专线直供保障晶圆厂零断供。",
        requesterPhone: "0592-5907 111",
        providerPhone: "0591-2868 8888",
        techScore: 79, coopScore: 77, regionScore: 89, fit: 80
      }
    ]
  },
  {
    id: "provider-starnet",
    mode: "provider",
    shortName: "星网锐捷",
    input: {
      name: "福建星网锐捷通讯股份有限公司",
      industry: "智算中心高速网络、工业互联网与智慧空间",
      region: "福建省福州市",
      profileLabel: "核心能力",
      profile: "400G/800G智算中心无损以太网交换机、硅光共封装CPO交换技术、极简工业以太网与Wi-Fi 7高密无线漫游、制造业车间云桌面底座",
      phone: "0591-8305 7888"
    },
    results: [
      {
        id: "ai-cluster-roce-switch",
        name: "厦门“千行万模”智算中心400G/800G RoCE无损AI算力集群组网工程",
        field: "电子信息与算力网络",
        requester: "厦门算能科技/智算中心运营方",
        provider: "福建星网锐捷通讯股份有限公司",
        reason: "锐捷AI算力中心无损网络交换机已在国内头部大模型集群大规模商用，负载均衡算法可将千卡GPU跨域通信带宽利用率提升至95%以上。",
        requesterPhone: "0592-2958 666",
        providerPhone: "0591-8305 7888",
        techScore: 92, coopScore: 88, regionScore: 91, fit: 91
      },
      {
        id: "smart-factory-agv-wifi7",
        name: "万锭高速纺织与卫浴黑灯工厂AGV零丢包工业Wi-Fi 7及TSN确定性专网改造",
        field: "工业互联网与智能制造",
        requester: "九牧厨卫股份有限公司",
        provider: "福建星网锐捷通讯股份有限公司",
        reason: "针对施釉车间高粉尘多金属遮挡导致的AGV移动漫游掉线痛点，锐捷工业级高密Wi-Fi切换时延<15ms，保障MES与物流全天候连续生产。",
        requesterPhone: "0595-8614 9999",
        providerPhone: "0591-8305 7888",
        techScore: 86, coopScore: 85, regionScore: 91, fit: 87
      },
      {
        id: "hospital-medical-cloud-desktop",
        name: "三甲医院多院区PACS三维医学影像秒级调阅信创云桌面升级项目",
        field: "医疗数字化信创",
        requester: "福建医科大学附属第一医院",
        provider: "福建星网锐捷通讯股份有限公司",
        reason: "升腾威讯医疗云桌面在省内三甲医院占有率领先，支持万兆内网CT/MRI原始影像流式渲染与终端零数据落地安全合规。",
        requesterPhone: "0591-8798 1234",
        providerPhone: "0591-8305 7888",
        techScore: 83, coopScore: 86, regionScore: 96, fit: 87
      }
    ]
  },

  // ---- 需求找企业（requester 模式，8个代表性需求方案例，每个配3条承接方案） ----
  {
    id: "requester-state-grid-fujian",
    mode: "requester",
    shortName: "国网福建",
    input: {
      name: "国网福建省电力有限公司",
      industry: "新型电力系统与海上风电消纳",
      region: "福建省福州市",
      profileLabel: "需求背景",
      profile: "围绕福建沿海千万千瓦级海上风电并网消纳与迎峰度夏调峰，规划建设多座百兆瓦级构网型共享储能电站及变电站国产化智能巡检系统",
      phone: "0591-8707 5000"
    },
    results: [
      {
        id: "shared-energy-storage",
        name: "沿海百兆瓦级构网型共享储能电站液冷系统集成与EMS协同调度",
        field: "新能源储能",
        requester: "国网福建省电力有限公司",
        provider: "宁德时代新能源科技股份有限公司",
        reason: "具备百兆瓦级长寿命液冷储能电芯与构网型并网实证案例，系统循环寿命超12000次。",
        requesterPhone: "0591-8707 5000",
        providerPhone: "0593-2888 6666",
        techScore: 93, coopScore: 90, regionScore: 95, fit: 92
      },
      {
        id: "grid-forming-pcs-system",
        name: "高压级联构网型储能变流器（PCS）及弱电网宽频振荡抑制装置",
        field: "电力电子与储能装备",
        requester: "国网福建省电力有限公司",
        provider: "科华数据股份有限公司",
        reason: "厦门科华数能大功率液冷构网型PCS具备虚拟同步机惯量支撑与黑启动能力，涉网认证齐全。",
        requesterPhone: "0591-8707 5000",
        providerPhone: "0592-5160 516",
        techScore: 88, coopScore: 86, regionScore: 91, fit: 88
      },
      {
        id: "bess-online-health-testing",
        name: "电网侧储能电站电芯级内阻EIS在线健康诊断与早期热失控预警平台",
        field: "电池检测与安全监控",
        requester: "国网福建省电力有限公司",
        provider: "福建星云电子股份有限公司",
        reason: "福州本地锂电检测装备龙头，拥有星云智慧储能在线安全分容检测与SOH精准评估算法。",
        requesterPhone: "0591-8707 5000",
        providerPhone: "0591-2805 1312",
        techScore: 82, coopScore: 84, regionScore: 96, fit: 86
      }
    ]
  },
  {
    id: "requester-kinglong",
    mode: "requester",
    shortName: "厦门金龙",
    input: {
      name: "厦门金龙联合汽车工业有限公司",
      industry: "新能源整车与智能网联商用车",
      region: "福建省厦门市",
      profileLabel: "需求背景",
      profile: "面向新一代出口高端电动大巴与城市自动驾驶巴士，急需4C超充半固态电池模组、智能调光AR前挡玻璃及国产车规级智能座舱芯片协同开发",
      phone: "0592-6389 888"
    },
    results: [
      {
        id: "semi-solid-battery",
        name: "长续航新能源城际客车4C超充与高安全半固态动力电池包定制",
        field: "新能源电池",
        requester: "厦门金龙联合汽车工业有限公司",
        provider: "宁德时代新能源科技股份有限公司",
        reason: "整车底盘CTP高集成度定制经验丰富，支持15分钟快充补能80%且通过欧盟ECE R100认证。",
        requesterPhone: "0592-6389 888",
        providerPhone: "0593-2888 6666",
        techScore: 90, coopScore: 88, regionScore: 92, fit: 90
      },
      {
        id: "bus-panoramic-smart-glass",
        name: "高端旅游与自动驾驶微循环巴士电致变色调光隔热前挡及5G天线玻璃总成",
        field: "智能汽车玻璃新材料",
        requester: "厦门金龙联合汽车工业有限公司",
        provider: "福耀玻璃工业集团股份有限公司",
        reason: "省内福州—厦门两小时供应链协同，解决大曲率客车前挡红外隔热与毫米波/5G信号低损耗透射难题。",
        requesterPhone: "0592-6389 888",
        providerPhone: "0591-8538 3777",
        techScore: 88, coopScore: 87, regionScore: 91, fit: 88
      },
      {
        id: "commercial-cockpit-soc",
        name: "新能源商用车多屏互动智能座舱与360环视拼接车规SoC定制",
        field: "车规级芯片",
        requester: "厦门金龙联合汽车工业有限公司",
        provider: "瑞芯微电子股份有限公司",
        reason: "国产车规RK3588M芯片算力充裕、供货稳定，大幅降低多路摄像头拼接与仪表娱乐域控硬件成本。",
        requesterPhone: "0592-6389 888",
        providerPhone: "0591-8399 1906",
        techScore: 81, coopScore: 79, regionScore: 89, fit: 82
      }
    ]
  },
  {
    id: "requester-zijin",
    mode: "requester",
    shortName: "紫金矿业",
    input: {
      name: "紫金矿业集团股份有限公司",
      industry: "绿色矿冶、资源循环与新能源新材料",
      region: "福建省龙岩市",
      profileLabel: "需求背景",
      profile: "推进大型铜金冶炼厂烟气深度减污降碳CCUS改造、高海拔与露天矿区百吨级纯电无人矿卡清洁运输替代及选冶药剂绿色化升级",
      phone: "0597-3833 066"
    },
    results: [
      {
        id: "smelter-fluegas-ccus",
        name: "铜金冶炼高硫烟气深度净化协同万吨级CO2化学吸收捕集示范工程",
        field: "环境生态与工业碳捕集",
        requester: "紫金矿业集团股份有限公司",
        provider: "福建龙净环保股份有限公司",
        reason: "龙净环保具备冶炼烟气超净治理+矿山风光储绿电+工业碳捕集全链条工程总包能力，同城驻场运维极高效。",
        requesterPhone: "0597-3833 066",
        providerPhone: "0597-2290 999",
        techScore: 94, coopScore: 93, regionScore: 97, fit: 94
      },
      {
        id: "mine-heavy-truck-swap",
        name: "紫金山绿色矿山百吨级无人驾驶纯电矿卡高倍率换电总成",
        field: "新能源重卡电池",
        requester: "紫金矿业集团股份有限公司",
        provider: "宁德时代新能源科技股份有限公司",
        reason: "针对矿山重载上下坡大电流回馈制动开发长寿命高安全换电箱体及矿区无人换电站标准方案。",
        requesterPhone: "0597-3833 066",
        providerPhone: "0593-2888 6666",
        techScore: 84, coopScore: 82, regionScore: 88, fit: 84
      },
      {
        id: "wear-resistant-mill-liner",
        name: "大型半自磨机稀土微合金化碳化钨复合超耐磨衬板材料定制",
        field: "硬质合金新材料",
        requester: "紫金矿业集团股份有限公司",
        provider: "厦门钨业股份有限公司",
        reason: "厦钨硬质合金与耐磨堆焊复合材料抗冲击磨损寿命较传统高锰钢提升1.8倍，减少球磨停机检修频次。",
        requesterPhone: "0597-3833 066",
        providerPhone: "0592-5363 888",
        techScore: 79, coopScore: 77, regionScore: 89, fit: 80
      }
    ]
  },
  {
    id: "requester-anta",
    mode: "requester",
    shortName: "安踏体育",
    input: {
      name: "安踏体育用品集团有限公司",
      industry: "现代运动鞋服新材料与柔性智造",
      region: "福建省泉州市 / 厦门市",
      profileLabel: "需求背景",
      profile: "聚焦奥运竞速装备与低碳可持续产品战略，寻源生物基/化学再生高性能锦纶纤维、超临界氮气发泡中底弹性体及鞋底三维视觉自动喷胶产线",
      phone: "0592-3518 888"
    },
    results: [
      {
        id: "sports-bio-nylon-yarn",
        name: "专业竞速运动鞋服生物基与化学法再生高弹超轻锦纶66/6功能纤维联合开发",
        field: "现代纺织与高分子新材料",
        requester: "安踏体育用品集团有限公司",
        provider: "恒申控股集团有限公司",
        reason: "恒申提供从己内酰胺单体解聚再生到功能母粒纺丝全链条定制，满足国际GRS环保认证与高强耐磨指标。",
        requesterPhone: "0592-3518 888",
        providerPhone: "0591-2868 8888",
        techScore: 92, coopScore: 90, regionScore: 92, fit: 91
      },
      {
        id: "supercritical-peba-midsole",
        name: "超临界流体发泡尼龙弹性体（PEBA）高回弹抗衰减跑鞋中底颗粒国产化攻关",
        field: "高分子弹性体新材料",
        requester: "安踏体育用品集团有限公司",
        provider: "厦门长塑实业有限公司",
        reason: "具备高性能聚酰胺树脂合成聚合与薄膜/弹性体改性工程经验，能量回馈率>82%且低温抗折裂优异。",
        requesterPhone: "0592-3518 888",
        providerPhone: "0592-6885 888",
        techScore: 84, coopScore: 82, regionScore: 95, fit: 85
      },
      {
        id: "shoe-sole-3d-vision-gluing",
        name: "多鞋码混流产线3D线激光视觉引导免示教机器人自动打粗喷胶工作站",
        field: "智能制造装备",
        requester: "安踏体育用品集团有限公司",
        provider: "泉州华中科技大学智能制造研究院",
        reason: "深耕晋江制鞋产业智能化改造，3D点云实时轨迹生成误差≤0.2mm，换款零停机示教。",
        requesterPhone: "0592-3518 888",
        providerPhone: "0595-2869 1888",
        techScore: 81, coopScore: 84, regionScore: 96, fit: 85
      }
    ]
  },
  {
    id: "requester-haixi-pharma",
    mode: "requester",
    shortName: "海西新药",
    input: {
      name: "福州海西新药创制有限公司",
      industry: "抗肿瘤与眼科小分子创新药",
      region: "福建省福州市",
      profileLabel: "需求背景",
      profile: "拥有多个处于II/III期临床及NDA申报阶段的抗肿瘤与眼底病变创新药管线，急需省内高标准MAH商业化GMP产能合作及手性中间体绿色放大工艺",
      phone: "0591-8800 5688"
    },
    results: [
      {
        id: "targeted-anticancer-drug",
        name: "新型抗消化道与肝纤维化小分子候选药物中试放大及GMP商业化委托生产",
        field: "生物医药CDMO与转化",
        requester: "福州海西新药创制有限公司",
        provider: "福建广生堂药业股份有限公司",
        reason: "省内成熟化学创新药原料药+口服固体制剂GMP体系，熟悉NMPA注册核查流程，支持MAH本地化委托生产。",
        requesterPhone: "0591-8800 5688",
        providerPhone: "0591-8395 6789",
        techScore: 87, coopScore: 85, regionScore: 95, fit: 88
      },
      {
        id: "chiral-api-continuous-flow",
        name: "高活性氟代手性杂环医药中间体微通道连续流绿色不对称合成定制",
        field: "医药精细化工",
        requester: "福州海西新药创制有限公司",
        provider: "福建南方制药股份有限公司",
        reason: "三明明溪原料药基地具备高致敏高活性抗肿瘤API专线资质与手性催化放大能力，E因子三废排放降低40%。",
        requesterPhone: "0591-8800 5688",
        providerPhone: "0598-2813 688",
        techScore: 83, coopScore: 80, regionScore: 89, fit: 83
      },
      {
        id: "phase-ii-oncology-clinical",
        name: "晚期消化道实体瘤靶向新药II期多中心临床生物样本PK/PD检测协作",
        field: "临床药理检测",
        requester: "福州海西新药创制有限公司",
        provider: "福建医科大学附属第一医院",
        reason: "国家药物临床试验机构（GCP）肿瘤与I期病房资质完备，同城生物样本冷链转运与研究者沟通高效。",
        requesterPhone: "0591-8800 5688",
        providerPhone: "0591-8798 1234",
        techScore: 80, coopScore: 82, regionScore: 96, fit: 84
      }
    ]
  },
  {
    id: "requester-kehua",
    mode: "requester",
    shortName: "科华数据",
    input: {
      name: "科华数据股份有限公司",
      industry: "智算中心电源与新能源储能PCS",
      region: "福建省厦门市",
      profileLabel: "需求背景",
      profile: "面向高功率密度AI算力中心HVDC供电与1500V液冷储能变流器迭代，寻源车规/工业级1200V-1700V碳化硅MOSFET芯片、高频纳米晶磁芯及液冷散热冷板",
      phone: "0592-5160 516"
    },
    results: [
      {
        id: "ups-pcs-sic-mosfet",
        name: "数据中心UPS与百兆瓦储能变流器（PCS）高频1200V碳化硅功率模块联合认证",
        field: "第三代半导体器件",
        requester: "科华数据股份有限公司",
        provider: "厦门三安光电股份有限公司",
        reason: "同城半导体晶圆制造龙头，支持低寄生电感功率模块定制封装，显著降低开关损耗与散热器体积。",
        requesterPhone: "0592-5160 516",
        providerPhone: "0592-5907 111",
        techScore: 92, coopScore: 90, regionScore: 97, fit: 92
      },
      {
        id: "high-freq-film-capacitor",
        name: "1500V光储变流器耐高温长寿命金属化聚丙烯薄膜直流支撑电容器定制",
        field: "高端电子元器件",
        requester: "科华数据股份有限公司",
        provider: "厦门法拉电子股份有限公司",
        reason: "全球薄膜电容领军企业，同处厦门，超低ESR耐纹波电流性能行业标杆，满足高原高湿热电站15年免维护运行。",
        requesterPhone: "0592-5160 516",
        providerPhone: "0592-6208 888",
        techScore: 90, coopScore: 92, regionScore: 97, fit: 92
      },
      {
        id: "ceramic-capacitor-mlcc",
        name: "AI服务器电源高可靠脉冲滤波多层片式陶瓷电容器（MLCC）国产替代",
        field: "特种电子陶瓷",
        requester: "科华数据股份有限公司",
        provider: "福建火炬电子科技股份有限公司",
        reason: "泉州特种MLCC龙头，高耐压抗热冲击高可靠瓷介电容可直接替代日美进口型号。",
        requesterPhone: "0592-5160 516",
        providerPhone: "0595-2235 3688",
        techScore: 81, coopScore: 80, regionScore: 91, fit: 83
      }
    ]
  },
  {
    id: "requester-jomoo",
    mode: "requester",
    shortName: "九牧厨卫",
    input: {
      name: "九牧厨卫股份有限公司",
      industry: "智能卫浴装备与绿色陶瓷制造",
      region: "福建省泉州市",
      profileLabel: "需求背景",
      profile: "推进5G零碳智能马桶与陶瓷灯塔工厂升级，急需施釉打磨力控工业机器人、全厂区AGV低时延工业无线专网及长效稀土抗菌易洁釉面新材料",
      phone: "0595-8614 9999"
    },
    results: [
      {
        id: "smart-factory-agv-wifi7",
        name: "万锭高速纺织与卫浴黑灯工厂AGV零丢包工业Wi-Fi 7及TSN确定性专网改造",
        field: "工业互联网与智能制造",
        requester: "九牧厨卫股份有限公司",
        provider: "福建星网锐捷通讯股份有限公司",
        reason: "解决高温窑炉与潮湿施釉车间无线干扰掉线问题，支撑百台重载AGV与自动施釉机械臂毫秒级协同。",
        requesterPhone: "0595-8614 9999",
        providerPhone: "0591-8305 7888",
        techScore: 88, coopScore: 86, regionScore: 91, fit: 88
      },
      {
        id: "sanitary-brass-robotic-polishing",
        name: "异形曲面五金水龙头视觉引导六轴力控机器人全自动砂带磨抛单元",
        field: "智能机器人装备",
        requester: "九牧厨卫股份有限公司",
        provider: "中科院海西研究院泉州装备制造研究中心",
        reason: "驻扎泉州本地，针对复杂水暖黄铜铸件分型线开发的恒力柔顺磨抛算法良品率>98.5%，人工替代率80%。",
        requesterPhone: "0595-8614 9999",
        providerPhone: "0595-6818 7888",
        techScore: 86, coopScore: 88, regionScore: 96, fit: 89
      },
      {
        id: "smart-toilet-mcu-voice-ai",
        name: "智能卫浴毫米波跌倒监测与离线语音交互超低功耗端侧AI控制模组",
        field: "智能家居芯片模组",
        requester: "九牧厨卫股份有限公司",
        provider: "瑞芯微电子股份有限公司",
        reason: "高集成度离线语音+雷达信号处理AI芯片支持高湿环境免联网隐私保护语音控制与康养体征监测。",
        requesterPhone: "0595-8614 9999",
        providerPhone: "0591-8399 1906",
        techScore: 78, coopScore: 76, regionScore: 90, fit: 80
      }
    ]
  },
  {
    id: "requester-fjmu-hospital",
    mode: "requester",
    shortName: "福医附一",
    input: {
      name: "福建医科大学附属第一医院",
      industry: "高水平研究型医院与医工交叉转化",
      region: "福建省福州市",
      profileLabel: "机构简介",
      profile: "国家区域医疗中心（华山医院福建医院）共建单位，肝病/感染病、神经医学与骨科领先，重点开展创新药临床联合攻关、多院区医疗信创及手术辅助机器人临床验证",
      phone: "0591-8798 1234"
    },
    results: [
      {
        id: "hepatitis-b-functional-cure",
        name: "慢性乙型肝炎表面抗原清除（功能性治愈）多靶点创新药联合临床队列研究",
        field: "生物医药临床转化",
        requester: "福建医科大学附属第一医院",
        provider: "福建广生堂药业股份有限公司",
        reason: "省内肝病原研1类新药龙头与临床重点专科强强联合，共享慢乙肝随访队列与多中心GCP质控体系。",
        requesterPhone: "0591-8798 1234",
        providerPhone: "0591-8395 6789",
        techScore: 92, coopScore: 90, regionScore: 95, fit: 92
      },
      {
        id: "hospital-medical-cloud-desktop",
        name: "三甲医院多院区PACS三维医学影像秒级调阅信创云桌面升级项目",
        field: "医疗数字化信创",
        requester: "福建医科大学附属第一医院",
        provider: "福建星网锐捷通讯股份有限公司",
        reason: "针对旗山、茶亭、滨海三院区协同办公与PACS影像高并发调阅定制医疗双网隔离信创云终端方案。",
        requesterPhone: "0591-8798 1234",
        providerPhone: "0591-8305 7888",
        techScore: 85, coopScore: 87, regionScore: 96, fit: 88
      },
      {
        id: "rapid-poct-respiratory-kit",
        name: "急诊多重呼吸道与肝病标志物微流控全自动化学发光15分钟床旁快检系统",
        field: "体外诊断医疗器械",
        requester: "福建医科大学附属第一医院",
        provider: "厦门万泰沧海生物技术有限公司",
        reason: "依托厦大国家传染病诊断试剂工程中心产业化平台，高通量发光POCT检测试剂灵敏度与进口品牌一致性>99%。",
        requesterPhone: "0591-8798 1234",
        providerPhone: "0592-6536 555",
        techScore: 82, coopScore: 80, regionScore: 91, fit: 83
      }
    ]
  }
];

// ==================== 4. 扩充真实供需广场企业需求（新增9条覆盖全领域） ====================
const EXTRA_REAL_DEMANDS = [
  {
    id: "demand-fuyao-arhud",
    company: "福耀玻璃工业集团股份有限公司",
    title: "车规级AR-HUD前挡风玻璃高透光纳米透明荧光显示膜层联合攻关",
    field: "新材料",
    demandType: "技术需求",
    urgency: "高",
    difficulty: "需同时满足可见光透过率≥78%、耐-40℃~105℃车规双85湿热老化及广视角无重影成像。",
    budget: "600万-1200万元",
    contact: "福耀研究院前瞻光学部 郑总监",
    deadline: "2026-11-30",
    summary: "面向智能电动汽车全风挡全景抬头显示（P-HUD/AR-HUD）产品升级，寻求具备稀土透明荧光陶瓷/纳米光学超表面膜层技术的高校材料与光电团队联合开发夹层功能介质。",
    tags: ["联合攻关", "智能汽车玻璃", "光电新材料", "车规级验证"],
    requirements: ["可见光透过率≥78%", "车规级耐候性与抗紫外线衰减", "适配现有PVB热压合产线工艺窗口", "自主核心专利无侵权风险"],
    benefits: ["千万级研发预算", "全球主机厂量产车型导入机会", "联合申报省重大科技专项"]
  },
  {
    id: "demand-zijin-ccus",
    company: "紫金矿业集团股份有限公司",
    title: "有色冶炼低浓度烟气低能耗MOF/胺基复合碳捕集与矿化封存中试",
    field: "环境生态",
    demandType: "产学研",
    urgency: "高",
    difficulty: "烟气含微量SO2/粉尘及水汽，需解决吸附剂抗中毒寿命与再生热耗≤2.4GJ/tCO2指标。",
    budget: "800万-1800万元",
    contact: "紫金矿业环保与低碳研究院 赖院长",
    deadline: "2026-12-15",
    summary: "围绕集团2029碳达峰路线图，征集耐湿热抗硫中毒的多孔配位材料（MOFs）或新型相变吸收剂体系，并结合尾矿渣碳酸盐矿化固碳开展万吨级工业侧线中试。",
    tags: ["碳捕集CCUS", "绿色矿山", "环境生态", "中试示范"],
    requirements: ["再生能耗≤2.4GJ/tCO2", "连续运行2000小时吸附容量衰减<8%", "提供百公斤级吸附剂成型放大方案"],
    benefits: ["集团自有冶炼烟气中试场地", "专项低碳科研经费", "集团全球矿山推广优先权"]
  },
  {
    id: "demand-xiamen-tungsten-cathode",
    company: "厦门厦钨新能源材料股份有限公司",
    title: "4.55V超高电压钴酸锂及富锂锰基正极固态电解质原位包覆技术需求",
    field: "新能源",
    demandType: "技术需求",
    urgency: "极高",
    difficulty: "需抑制高截止电压下晶格氧析出与过渡金属溶出，实现公斤至百公斤级均匀包覆。",
    budget: "500万-1500万元",
    contact: "厦钨新能前沿材料研究所 黄所长",
    deadline: "2026-10-30",
    summary: "针对下一代AI手机高硅负极快充电池及400Wh/kg半固态动力电池需求，寻源卤化物/氧化物快离子导体纳米级均匀原位包覆及体相梯度掺杂工艺，配套原位核磁/同步辐射表征。",
    tags: ["正极材料", "固态电池", "高电压锂电", "联合研发"],
    requirements: ["4.55V半电池1C循环500周保持率≥88%", "高温60℃存储产气膨胀率降低40%", "兼容现有回转窑烧结设备"],
    benefits: ["上市龙头联合实验室共建", "中试产线快速放大验证", "专利共有及产业化提成"]
  },
  {
    id: "demand-pzh-liver-target",
    company: "漳州片仔癀药业股份有限公司",
    title: "非酒精性脂肪性肝炎（MASH）与肝纤维化多组学药效机制及伴随标志物研究",
    field: "生物医药",
    demandType: "产学研",
    urgency: "中高",
    difficulty: "需结合单细胞空间转录组与代谢组学阐明多成分协同作用靶点群。",
    budget: "400万-900万元",
    contact: "片仔癀药业院士专家工作站 洪主任",
    deadline: "2027-03-31",
    summary: "依托国家一级中药保护品种二次开发及1类创新中药管线，联合高水平生命科学及临床医学团队运用空间代谢组学、类器官芯片解析改善肝纤维化与肿瘤免疫微环境分子机制。",
    tags: ["中药现代化", "肿瘤与肝病代谢", "空间多组学", "药效机制"],
    requirements: ["具备国家重点实验室或GCP临床平台资质", "拥有肝脏类器官及动物模型体系", "目标发表高水平SCI期刊论文并形成专利"],
    benefits: ["充足横向科研经费", "国家级名方临床队列资源", "联合申报省级科技进步奖"]
  },
  {
    id: "demand-anjing-lockfresh",
    company: "安井食品集团股份有限公司",
    title: "海洋鱼糜与鲍鱼预制菜超高压非热杀菌及抗冻融慢消化淀粉改良技术",
    field: "农业食品",
    demandType: "成果需求",
    urgency: "中高",
    difficulty: "需解决反复冻融循环下肌原纤维蛋白变性脱水与传统变性淀粉清洁标签替代难题。",
    budget: "300万-600万元",
    contact: "安井食品集团研发中心 俞总监",
    deadline: "2026-11-20",
    summary: "面向高端锁鲜装与清洁标签海洋预制肴馔产品线，引进物理改性天然特种淀粉（莲子/木薯/甘薯淀粉）复配亲水胶体抗冻融技术及低温锁鲜杀菌工艺成果。",
    tags: ["海洋食品加工", "预制菜锁鲜", "清洁标签配料", "成果转化"],
    requirements: ["3次冻融循环汁液流失率≤3.5%", "不添加化学合成磷酸盐保水剂", "已完成中试风味与质构盲测"],
    benefits: ["全国万吨级食品产线快速转化", "技术转让费+销量提成", "共建教育部工程中心实训基地"]
  },
  {
    id: "demand-cscec-uhpc-bridge",
    company: "中建海峡建设发展有限公司",
    title: "东南沿海跨海市政桥梁免蒸养超高性能混凝土（UHPC）快速装配连接技术",
    field: "土木建筑",
    demandType: "技术需求",
    urgency: "高",
    difficulty: "需在常温自然养护下达到130MPa抗压强度并控制低水胶比自收缩开裂。",
    budget: "400万-800万元",
    contact: "中建海峡工程技术研究院 郭总工",
    deadline: "2026-09-30",
    summary: "针对福建沿海高盐雾强台风环境下城市快速路高架与跨海通道短窗口期施工需求，寻源免高温蒸养低收缩UHPC本地原材料配合比及预制节段梁钢-混湿接缝快速连接设计技术。",
    tags: ["土木建筑", "超高性能混凝土", "装配式桥梁", "防灾耐久"],
    requirements: ["常温28d抗压强度≥130MPa、抗拉强度≥7MPa", "利用福建本地机制砂与矿物掺合料降本20%以上", "通过200万次疲劳荷载足尺试验"],
    benefits: ["省市重点市政桥梁示范工程应用", "联合编制福建省地方工程建设标准", "联合申报省部级科技奖"]
  },
  {
    id: "demand-jomoo-robotic-glaze",
    company: "九牧厨卫股份有限公司",
    title: "复杂异形陶瓷洁具与五金龙头3D视觉免示教力控打磨施釉机器人系统",
    field: "先进制造",
    demandType: "设备需求",
    urgency: "高",
    difficulty: "卫浴小批量多品种换型频繁，需实现3D点云自动生成无碰撞力控磨抛轨迹。",
    budget: "600万-1500万元",
    contact: "九牧智能制造灯塔工厂推进办 林总监",
    deadline: "2026-10-25",
    summary: "针对南安、永春零碳卫浴灯塔工厂升级需求，采购并联合定制融合抗高反光三维结构光视觉与主被动恒力末端的机器人自动打磨抛光及均匀施釉成套工作站。",
    tags: ["智能制造", "工业机器人", "3D机器视觉", "灯塔工厂"],
    requirements: ["新产品换款视觉自动轨迹规划时间≤3分钟", "曲面恒力控制精度±2N以内", "防粉尘水汽达IP65工业防护等级"],
    benefits: ["首期示范线验收后集团多基地批量复制采购", "首台套装备应用证明支持"]
  },
  {
    id: "demand-kehua-sic-pcs",
    company: "科华数据股份有限公司",
    title: "构网型液冷储能变流器（PCS）碳化硅多芯片并联均流与双面散热封装攻关",
    field: "电子信息",
    demandType: "产学研",
    urgency: "高",
    difficulty: "高频大电流下寄生电感不对称易引发动态均流失衡与局部结温过热。",
    budget: "400万-900万元",
    contact: "科华数能电力电子研发院 曾院长",
    deadline: "2026-11-15",
    summary: "联合高校功率电子与微纳封装团队，开展1500V直流系统用国产SiC MOSFET多芯片低杂散电感并联布局、纳米银烧结高可靠互连及微通道液冷冷板多物理场耦合优化设计。",
    tags: ["功率半导体封装", "碳化硅PCS", "构网型储能", "热电协同"],
    requirements: ["模块杂散电感<6nH，多管动态电流不均度<5%", "功率循环寿命提升2倍以上", "满载系统峰值转换效率≥99.1%"],
    benefits: ["百兆瓦级风光储大基地实证平台", "研发经费与器件封装流片支持"]
  }
];

function main() {
  const data = loadMockData();

  data.policies = REAL_POLICIES;
  data.aiCases = REAL_AI_CASES;
  data.needMatchCases = REAL_NEED_MATCH_CASES;

  const existingDemandIds = new Set(EXTRA_REAL_DEMANDS.map((d) => d.id));
  const baseDemands = (data.demands || []).filter((d) => !existingDemandIds.has(d.id));
  data.demands = [...EXTRA_REAL_DEMANDS, ...baseDemands];

  const output = `window.KZ_DATA = ${JSON.stringify(data, null, 2)};\n`;
  fs.writeFileSync(MOCK_PATH, output, "utf8");

  console.log(`Updated assets/js/mock-data.js successfully:`);
  console.log(`  policies: ${data.policies.length} (国家:${data.policies.filter(p=>p.level==="国家级").length}, 省:${data.policies.filter(p=>p.level==="省级").length}, 市:${data.policies.filter(p=>p.level==="市级").length}, 区:${data.policies.filter(p=>p.level==="区级").length})`);
  console.log(`  aiCases: ${data.aiCases.length}`);
  console.log(`  needMatchCases: ${data.needMatchCases.length} (provider:${data.needMatchCases.filter(c=>c.mode==="provider").length}, requester:${data.needMatchCases.filter(c=>c.mode==="requester").length})`);
  console.log(`  demands: ${data.demands.length}`);
}

main();
