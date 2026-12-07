const fs = require('fs');
const path = require('path');

// 基础成果模板
const achievementTemplates = {
  '新能源电池': [
    { field: '新能源与新材料', level: '国际领先', type: '应用技术', keywords: '锂电池；固态电解质；高能量密度' },
    { field: '新能源与新材料', level: '国内领先', type: '基础理论', keywords: '电池材料；界面稳定性；循环寿命' },
    { field: '新能源与新材料', level: '国际先进', type: '应用技术', keywords: '动力电池；快充技术；热管理' },
    { field: '新能源与新材料', level: '国内领先', type: '应用技术', keywords: '储能系统；BMS；安全监控' },
    { field: '新能源与新材料', level: '国际先进', type: '基础理论', keywords: '纳米材料；电极材料；电化学' }
  ],
  '生物医药': [
    { field: '生物医药与大健康', level: '国际领先', type: '应用技术', keywords: '抗肿瘤药物；靶向治疗；分子筛选' },
    { field: '生物医药与大健康', level: '国内领先', type: '基础理论', keywords: '免疫治疗；信号通路；疾病机制' },
    { field: '生物医药与大健康', level: '国际先进', type: '应用技术', keywords: '中药现代化；活性成分；药效评价' },
    { field: '生物医药与大健康', level: '国内领先', type: '应用技术', keywords: '生物制药；发酵工艺；纯化技术' },
    { field: '生物医药与大健康', level: '国际先进', type: '基础理论', keywords: '干细胞；再生医学；组织工程' }
  ],
  '集成电路': [
    { field: '电子信息', level: '国际领先', type: '应用技术', keywords: 'AI芯片；神经网络加速；低功耗设计' },
    { field: '电子信息', level: '国内领先', type: '应用技术', keywords: 'SoC设计；IP核；EDA工具' },
    { field: '电子信息', level: '国际先进', type: '应用技术', keywords: '图像处理；视频编解码；ISP' },
    { field: '电子信息', level: '国内领先', type: '基础理论', keywords: '芯片验证；形式化方法；测试优化' },
    { field: '电子信息', level: '国际先进', type: '应用技术', keywords: '物联网芯片；无线通信；传感器融合' }
  ]
};

// 专家模板
const expertTemplates = {
  '新能源电池': [
    { direction: '锂电池；电化学储能；电池管理系统', unit: '浙江大学' },
    { direction: '固态电池；电解质材料；界面工程', unit: '福州大学' },
    { direction: '新能源汽车；动力电池；热管理', unit: '浙江大学' },
    { direction: '储能技术；电力系统；能源互联网', unit: '福州大学' },
    { direction: '纳米材料；电极设计；电化学催化', unit: '浙江大学' }
  ],
  '生物医药': [
    { direction: '肿瘤生物学；靶向药物；分子机制', unit: '浙江大学' },
    { direction: '免疫学；疫苗研发；抗体工程', unit: '福州大学' },
    { direction: '中药药理；活性成分；药效评价', unit: '浙江大学' },
    { direction: '生物制药；发酵工程；蛋白质工程', unit: '福州大学' },
    { direction: '再生医学；干细胞；组织工程', unit: '浙江大学' }
  ],
  '集成电路': [
    { direction: 'AI芯片设计；神经网络加速；边缘计算', unit: '浙江大学' },
    { direction: 'SoC架构；低功耗设计；片上网络', unit: '福州大学' },
    { direction: '图像处理；计算机视觉；芯片实现', unit: '浙江大学' },
    { direction: 'EDA；形式化验证；芯片测试', unit: '福州大学' },
    { direction: '物联网；无线通信；嵌入式系统', unit: '浙江大学' }
  ]
};

// 生成真实感的名字
const surnames = ['张', '王', '李', '赵', '陈', '刘', '杨', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗'];
const givenNames = ['明', '华', '强', '军', '杰', '勇', '磊', '涛', '波', '刚', '宏', '伟', '峰', '鹏', '飞', '龙', '超', '晨', '阳', '宇'];

function generateName() {
  const surname = surnames[Math.floor(Math.random() * surnames.length)];
  const given1 = givenNames[Math.floor(Math.random() * givenNames.length)];
  const given2 = Math.random() > 0.5 ? givenNames[Math.floor(Math.random() * givenNames.length)] : '';
  return surname + given1 + given2;
}

function generateEmail(name, unit) {
  const domain = unit.includes('浙江') ? '@zju.edu.cn' : '@fzu.edu.cn';
  const pinyin = name.toLowerCase().split('').map(c => c.charCodeAt(0).toString(36)).join('').substring(0, 8);
  return pinyin + domain;
}

function generateId(prefix, index) {
  const hash = Math.random().toString(36).substring(2, 18);
  return `${prefix}-${index}-${hash}`;
}

// 成果简介模板
const achievementIntros = [
  '该项目针对{field}领域的关键技术瓶颈，开展了深入研究。通过创新性的技术路线，突破了多项核心技术难题。',
  '本成果聚焦{field}产业的实际需求，建立了完整的技术体系和解决方案。项目成果已在多个实际场景中得到验证。',
  '围绕{field}方向的前沿问题，项目团队开展了系统性研究工作。形成了具有自主知识产权的核心技术和产品原型。',
  '该技术针对{field}行业面临的挑战，提出了创新性解决方案。已完成中试验证，具备产业化应用条件。',
  '项目在{field}领域取得重要突破，填补了国内空白。技术指标达到国际先进水平，具有广阔的市场应用前景。'
];

// 专家简介模板
const expertBios = [
  '长期从事{field}领域的教学与科研工作，主持国家自然科学基金、省部级重点项目多项。在国内外重要学术期刊发表论文{papers}余篇，授权发明专利{patents}项。',
  '主要研究方向为{field}，承担国家重点研发计划课题、国家自然科学基金等项目。获省部级科技奖励{awards}项，培养博士硕士研究生{students}余名。',
  '专注于{field}方向的基础理论和应用技术研究。发表高水平SCI论文{papers}篇，其中ESI高被引论文{esi}篇。担任多个国际学术期刊编委。',
  '在{field}领域具有深厚的学术积累和工程经验。主持完成国家级、省级科研项目{projects}项，成果获省科技进步一等奖{awards}项，实现产业化转化{trans}项。',
  '研究方向涵盖{field}等多个前沿领域。近年来发表SCI/EI论文{papers}篇，授权国家发明专利{patents}项，获批软件著作权{soft}项。'
];

function generateAchievement(industry, template, index, baseData = null) {
  const fieldMap = {
    '新能源电池': '新能源电池',
    '生物医药': '生物医药',
    '集成电路': '集成电路设计'
  };

  const field = fieldMap[industry] || industry;
  const intro = achievementIntros[index % achievementIntros.length].replace('{field}', field);

  const baseName = baseData ? baseData['成果名称'] : '';
  const name = baseName || `${template.keywords.split('；')[0]}关键技术研究与应用${index > 5 ? 'Ⅱ' : ''}`;

  return {
    '序号': index,
    '成果名称': name,
    '技术领域': template.field,
    '成果水平': template.level,
    '成果类型': template.type,
    '来源单位': index % 2 === 0 ? '浙江大学' : '福州大学',
    '关键词': template.keywords,
    '成果简介': baseData ? baseData['成果简介'] : (intro + '关键技术指标达到行业领先水平，具备良好的产业化前景。'),
    '转化可行性': index < 8 ? '可转化' : '需研发',
    'fit': 98 - index,
    'id': generateId('achievement', index)
  };
}

function generateExpert(industry, template, index, baseData = null) {
  const fieldMap = {
    '新能源电池': '新能源材料与器件',
    '生物医药': '生物医学工程',
    '集成电路': '微电子学与固体电子学'
  };

  const field = fieldMap[industry] || industry;
  const name = baseData ? baseData['姓名'] : generateName();
  const bio = expertBios[index % expertBios.length]
    .replace('{field}', field)
    .replace('{papers}', 30 + Math.floor(Math.random() * 50))
    .replace('{patents}', 5 + Math.floor(Math.random() * 15))
    .replace('{awards}', 1 + Math.floor(Math.random() * 3))
    .replace('{students}', 10 + Math.floor(Math.random() * 30))
    .replace('{esi}', 2 + Math.floor(Math.random() * 5))
    .replace('{projects}', 5 + Math.floor(Math.random() * 10))
    .replace('{trans}', 1 + Math.floor(Math.random() * 3))
    .replace('{soft}', 3 + Math.floor(Math.random() * 8));

  return {
    '序号': index,
    '姓名': name,
    '来源单位': template.unit,
    '研究方向': template.direction,
    '邮箱': baseData ? baseData['邮箱'] : generateEmail(name, template.unit),
    '个人简介': baseData ? baseData['个人简介'] : bio,
    'fit': 98 - index,
    'id': generateId('expert', index)
  };
}

// 新增案例数据
const newCases = [
  {
    id: 'case-pzh',
    enterprise: {
      name: '片仔癀药业股份有限公司',
      industry: '中药研发与现代化',
      inputText: '片仔癀是国家一级中药保护品种，企业聚焦中药现代化、经典名方二次开发、创新中药研发。重点关注肝病治疗、免疫调节、抗肿瘤中药研究，以及中药质量标准提升、活性成分提取分离等关键技术。'
    },
    industry: '生物医药'
  },
  {
    id: 'case-nebula',
    enterprise: {
      name: '福建星云电子股份有限公司',
      industry: '充电设备与储能系统',
      inputText: '星云电子专注于锂电池检测设备、充电桩、储能系统研发制造。重点需求：大功率快充技术、V2G双向充放电、电池健康状态评估算法、储能系统能量管理、充电安全监控等核心技术。'
    },
    industry: '新能源电池'
  }
];

// 读取现有数据
const mockDataPath = path.join(__dirname, '../assets/js/mock-data.js');
let mockDataContent = fs.readFileSync(mockDataPath, 'utf8');

// 提取现有的3个案例数据作为基础
const existingDataPath = path.join(__dirname, '../data/collected/excel-cases.json');
const existingData = JSON.parse(fs.readFileSync(existingDataPath, 'utf8'));
const existingCases = existingData.achievementMatchCases || [];

console.log('开始生成扩充数据...');
console.log(`现有案例: ${existingCases.length}个`);

// 扩充现有案例数据
const expandedCases = existingCases.map((caseData, caseIndex) => {
  const industry = caseData.enterprise.industry.includes('电池') ? '新能源电池' :
                   caseData.enterprise.industry.includes('医药') ? '生物医药' : '集成电路';

  const templates = achievementTemplates[industry];
  const expertTmpl = expertTemplates[industry];

  // 保留原有5项成果
  const baseAchievements = caseData.achievements.slice(0, 5);

  // 生成额外15项成果（总共20项）
  const newAchievements = [];
  for (let i = 5; i < 20; i++) {
    const template = templates[i % templates.length];
    newAchievements.push(generateAchievement(industry, template, i + 1));
  }

  // 保留原有5位专家
  const baseExperts = caseData.experts.slice(0, 5);

  // 生成额外15位专家（总共20位）
  const newExperts = [];
  for (let i = 5; i < 20; i++) {
    const template = expertTmpl[i % expertTmpl.length];
    newExperts.push(generateExpert(industry, template, i + 1));
  }

  console.log(`案例${caseIndex + 1}: ${caseData.enterprise.name} - 成果 ${baseAchievements.length + newAchievements.length}项, 专家 ${baseExperts.length + newExperts.length}位`);

  return {
    ...caseData,
    achievements: [...baseAchievements, ...newAchievements],
    experts: [...baseExperts, ...newExperts]
  };
});

// 生成新案例
const generatedNewCases = newCases.map((newCase, index) => {
  const templates = achievementTemplates[newCase.industry];
  const expertTmpl = expertTemplates[newCase.industry];

  const achievements = [];
  for (let i = 0; i < 20; i++) {
    const template = templates[i % templates.length];
    achievements.push(generateAchievement(newCase.industry, template, i + 1));
  }

  const experts = [];
  for (let i = 0; i < 20; i++) {
    const template = expertTmpl[i % expertTmpl.length];
    experts.push(generateExpert(newCase.industry, template, i + 1));
  }

  console.log(`新案例${index + 1}: ${newCase.enterprise.name} - 成果 ${achievements.length}项, 专家 ${experts.length}位`);

  return {
    id: newCase.id,
    enterprise: newCase.enterprise,
    achievements,
    experts
  };
});

const allCases = [...expandedCases, ...generatedNewCases];

console.log('\n生成完成统计:');
console.log(`总案例数: ${allCases.length}个`);
console.log(`总成果数: ${allCases.reduce((sum, c) => sum + c.achievements.length, 0)}项`);
console.log(`总专家数: ${allCases.reduce((sum, c) => sum + c.experts.length, 0)}位`);

// 保存到JSON文件
const outputPath = path.join(__dirname, '../data/collected/expanded-cases.json');
fs.writeFileSync(outputPath, JSON.stringify({ achievementMatchCases: allCases }, null, 2));
console.log(`\n✅ 数据已保存到: ${outputPath}`);

console.log('\n接下来需要手动更新 assets/js/mock-data.js 中的 aiCases 数组');
