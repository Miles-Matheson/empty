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
    { id: "solid-electrolyte", title: "高比能固态电解质界面调控技术", unit: "清华大学材料学院", location: "北京", tags: ["新能源", "电池材料", "高价值"], progress: "完成百 Ah 级软包电芯稳定性验证，正推进中试线适配。", summary: "大模型识别该项目与福建宁德动力电池产业链上游材料短板高度相关。", moat: "核心专利覆盖电解质配方、界面涂层和低温循环工艺。" },
    { id: "etching-equipment", title: "面向第三代半导体的高精密刻蚀装备", unit: "华中科技大学机械学院", location: "湖北武汉", tags: ["电子信息", "半导体装备"], progress: "样机进入企业联合验证阶段，工艺均匀性指标提升。", summary: "适合对接厦门电子信息产业链，支撑关键工艺装备补链。", moat: "具备腔体结构设计、等离子体控制和工艺参数数据库积累。" },
    { id: "marine-polysaccharide", title: "海洋源活性多糖绿色提取与高值利用", unit: "中山大学海洋科学学院", location: "广东广州", tags: ["海洋高新", "生物医药"], progress: "已完成多批次稳定性实验，正在开展应用场景验证。", summary: "可支撑福建海洋生物资源向医用材料和功能食品方向转化。", moat: "形成低温萃取、活性保持和规模化纯化工艺组合。" }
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
      id: "lu", name: "陆盈盈", title: "长聘教授 / 博士生导师", degree: "工学博士", 
      unit: "浙江大学化学工程与生物工程学院", location: "浙江杭州", address: "杭州市浙大路38号科工楼", email: "yingyinglu@zju.edu.cn", 
      field: "锂电池、电化学催化转化、水系电池、AI预测电池寿命", 
      bio: "浙江大学长聘教授、博士生导师，从事新能源相关研究工作，在锂电、液流电池、固态电池、多价金属电池以及AI预测电池寿命方面具有长期研究经验。在Nat. Mater., Nat. Energy等期刊发表多篇论文，为2021-2023爱思唯尔中国地区高被引学者。",
      stats: [{ label: "国内/外专利", value: "10余项" }, { label: "高被引学者", value: "连续3年" }, { label: "顶刊论文", value: "数篇" }],
      tags: ["全球高被引学者", "发明专利 18 件", "麻省理工创新35人"], radar: [96, 94, 88, 79, 91],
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
      id: "east-center", name: "国家技术转移东部中心", area: "成果评价 / 技术交易", region: "上海、福建联动", fit: 88,
      level: "国家级", cases: 1250, experts: 320, contact: "021-6888 2957",
      summary: "由科技部与上海市人民政府共同设立的国家级区域技术转移平台。具备完善的技术成果评估、确权、交易和投融资服务体系。",
      stats: [{ label: "促成交易额", value: "超150亿元" }, { label: "入库成果", value: "4.5万项" }, { label: "合作高校", value: "86所" }],
      tags: ["国家级平台", "跨区域技术转移", "科技金融结合"]
    },
    { 
      id: "haixia-equity", name: "海峡股权交易中心科技金融部", area: "投融资 / 股权服务", region: "福建", fit: 84,
      level: "省级核心", cases: 480, experts: 56, contact: "0591-8722 4068",
      summary: "立足福建，辐射两岸，专门为科技型中小企业提供股权挂牌、定向增发、科技信用贷等一揽子多层次资本市场服务。",
      stats: [{ label: "服务科创企业", value: "2100+家" }, { label: "累计融资金额", value: "85亿元" }, { label: "上市培育", value: "12家" }],
      tags: ["科创板培育", "投贷联动", "政府引导基金"]
    },
    { 
      id: "ip-center", name: "中知知识产权服务中心", area: "专利布局 / 知识产权", region: "全国", fit: 81,
      level: "行业标杆", cases: 3000, experts: 150, contact: "400-888-6205",
      summary: "国内领先的综合性知识产权服务机构，擅长围绕“卡脖子”技术进行全球专利微观导航、高价值专利池培育与技术转移侵权风险规避（FTO）。",
      stats: [{ label: "专利导航项目", value: "320项" }, { label: "知识产权诉讼", value: "胜诉率92%" }, { label: "确权服务", value: "1.2万件" }],
      tags: ["专利池培育", "FTO预警分析", "维权诉讼"]
    }
  ],
  demands: [
    { 
      id: "catl-solid", company: "宁德时代新能源科技股份有限公司", title: "高安全固态电解质材料协同研发需求", field: "新能源", urgency: "极高", difficulty: "需兼顾高离子电导率、界面稳定性与量产工艺窗口。",
      budget: "1000万-3000万元", contact: "宁德时代研发采购部 孙总监", deadline: "2026-12-31",
      summary: "寻源具备百公斤级硫化物或氧化物复合固态电解质规模化制备能力的高校团队或初创企业。要求室温离子电导率≥10^-3 S/cm，空气稳定性好，并能够配合电芯中试线完成联合验证。",
      tags: ["联合攻关", "委托开发", "技术入股", "千万级预算"]
    },
    { 
      id: "san-an-sic", company: "厦门三安光电股份有限公司", title: "碳化硅外延缺陷检测算法需求", field: "电子信息", urgency: "中高", difficulty: "需要结合工艺数据构建缺陷识别与良率预测模型。",
      budget: "200万-500万元", contact: "三安光电制造工程部 李工", deadline: "2026-09-30",
      summary: "针对 8 英寸 SiC 外延片，寻源基于计算机视觉和深度学习的晶圆表面缺陷（如胡萝卜缺陷、三角缺陷等）高速分类与检测算法。要求检测准确率>99.5%，漏检率<0.1%。",
      tags: ["算法外包", "AI模型定制", "产线联合调试"]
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
    { id: "vc-fund", org: "福建省创新创业投资管理有限公司", product: "科创直投基金", stage: "中试至产业化", industry: "新材料 / 生物医药", coverage: 78 },
    { id: "tech-loan", org: "兴业银行福建分行", product: "技术流科创贷", stage: "研发扩产", industry: "电子信息 / 新能源", coverage: 86 },
    { id: "guarantee", org: "福建省融资担保集团", product: "科技成果转化担保", stage: "成果转化", industry: "全产业链", coverage: 73 }
  ],
  predictionNeeds: [
    { id: "need-solid", title: "高安全固态电解质材料", priority: "P1", basis: "产品路线、公开专利和产业链上游短板共同指向。" },
    { id: "need-thermal", title: "电池热失控智能监测算法", priority: "P2", basis: "海外召回事件与行业安全标准升级驱动。" },
    { id: "need-recycle", title: "回收材料一致性检测工艺", priority: "P2", basis: "产能扩张后退役电池回收利用场景增加。" }
  ],
  matchResults: [
    { id: "match-achievement", category: "科技成果", name: "高安全固态电解质界面涂层", source: "清华大学", location: "北京", fit: 96, reason: "技术领域、成熟度、应用场景均命中" },
    { id: "match-team", category: "人才团队", name: "清华大学低碳能源材料团队", source: "高校团队", location: "北京", fit: 94, reason: "固态电池材料与中试经验高度适配" },
    { id: "match-org", category: "服务机构", name: "国家技术转移东部中心", source: "服务机构", location: "上海", fit: 87, reason: "具备成果评价和跨区域转化服务经验" }
  ],
  reports: [
    { id: "report-catl", title: "宁德时代高安全电池材料技术预测报告", type: "深度预测报告", status: "已完成", time: "06-22 09:42" },
    { id: "report-semi", title: "第三代半导体核心节点简报", type: "产业链节点简报", status: "已完成", time: "06-21 17:20" },
    { id: "report-marine", title: "海洋生物资源成果匹配简报", type: "成果匹配简报", status: "生成中", time: "06-22 10:18" }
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
