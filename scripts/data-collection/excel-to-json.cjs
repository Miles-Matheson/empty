const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

/**
 * 从 Excel 读取成果匹配和需求匹配案例数据，转换为 JSON 格式
 */

const rootDir = path.resolve(__dirname, '../..');
const excelPath = path.join(rootDir, '需求资料/成果+人才.xlsx');
const outputPath = path.join(rootDir, 'data/collected/excel-cases.json');
const achievementsPath = path.join(rootDir, 'data/collected/achievements.json');
const teachersPath = path.join(rootDir, 'data/collected/teachers.json');

// 加载真实的成果和教师数据
let realAchievements = [];
let realTeachers = [];

try {
  realAchievements = JSON.parse(fs.readFileSync(achievementsPath, 'utf8'));
  console.log(`✓ 加载真实成果数据: ${realAchievements.length} 项`);
} catch (err) {
  console.warn('⚠ 无法加载真实成果数据:', err.message);
}

try {
  realTeachers = JSON.parse(fs.readFileSync(teachersPath, 'utf8'));
  console.log(`✓ 加载真实教师数据: ${realTeachers.length} 位`);
} catch (err) {
  console.warn('⚠ 无法加载真实教师数据:', err.message);
}

/**
 * 查找成果的真实 ID
 */
function findAchievementId(name, source) {
  if (!name) return null;

  // 精确匹配
  let match = realAchievements.find(a => a.title === name);
  if (match) return match.id;

  // 模糊匹配：前15个字符
  const prefix = name.slice(0, 15);
  match = realAchievements.find(a => a.title && a.title.startsWith(prefix));
  if (match) return match.id;

  // 包含匹配
  match = realAchievements.find(a => a.title && a.title.includes(name));
  if (match) return match.id;

  return null;
}

/**
 * 查找专家的真实 ID
 */
function findExpertId(name, source) {
  if (!name) return null;

  // 精确匹配姓名
  const match = realTeachers.find(t => t.name === name);
  if (match) return match.id;

  return null;
}

function parseSheet1(sheet) {
  const range = XLSX.utils.decode_range(sheet['!ref']);
  const cases = [];

  // 定义三个企业案例的起始行
  const caseRanges = [
    { name: '宁德时代新能源科技股份有限公司', industry: '新能源电池', startRow: 3, achievementStart: 6, expertStart: 14 },
    { name: '福建广生堂药业股份有限公司', industry: '生物医药', startRow: 21, achievementStart: 24, expertStart: 32 },
    { name: '瑞芯微电子股份有限公司', industry: '集成电路设计', startRow: 39, achievementStart: 42, expertStart: 50 }
  ];

  caseRanges.forEach((caseInfo, caseIdx) => {
    const caseId = caseIdx === 0 ? 'case-catl' : caseIdx === 1 ? 'case-guangshengtang' : 'case-rockchip';

    // 解析成果数据（5项）
    const achievements = [];
    for (let i = 0; i < 5; i++) {
      const rowIdx = caseInfo.achievementStart + i;
      const row = {};

      for (let col = 0; col <= 8; col++) {
        const cellAddr = XLSX.utils.encode_cell({ r: rowIdx, c: col });
        const cell = sheet[cellAddr];
        const value = cell ? (cell.v || '') : '';

        if (col === 0) row['序号'] = value;
        else if (col === 1) row['成果名称'] = value;
        else if (col === 2) row['技术领域'] = value;
        else if (col === 3) row['成果水平'] = value;
        else if (col === 4) row['成果类型'] = value;
        else if (col === 5) row['来源单位'] = value;
        else if (col === 6) row['关键词'] = value;
        else if (col === 7) row['成果简介'] = value;
        else if (col === 8) row['转化可行性'] = value;
      }

      // 添加匹配度字段
      row.fit = 98 - i * 2;

      // 查找真实的成果 ID
      const achievementId = findAchievementId(row['成果名称'], row['来源单位']);
      if (achievementId) {
        row.id = achievementId;
      }

      achievements.push(row);
    }

    // 解析专家数据（5位）
    const experts = [];
    for (let i = 0; i < 5; i++) {
      const rowIdx = caseInfo.expertStart + i;
      const row = {};

      for (let col = 0; col <= 5; col++) {
        const cellAddr = XLSX.utils.encode_cell({ r: rowIdx, c: col });
        const cell = sheet[cellAddr];
        const value = cell ? (cell.v || '') : '';

        if (col === 0) row['序号'] = value;
        else if (col === 1) row['姓名'] = value;
        else if (col === 2) row['来源单位'] = value;
        else if (col === 3) row['研究方向'] = value;
        else if (col === 4) row['邮箱'] = value;
        else if (col === 5) row['个人简介'] = value;
      }

      // 添加匹配度字段
      row.fit = 98 - i * 2;

      // 查找真实的专家 ID
      const expertId = findExpertId(row['姓名'], row['来源单位']);
      if (expertId) {
        row.id = expertId;
      }

      experts.push(row);
    }

    cases.push({
      id: caseId,
      enterprise: {
        name: caseInfo.name,
        industry: caseInfo.industry,
        inputText: caseInfo.industry === '新能源电池'
          ? '新能源电池企业，重点关注高比能、高安全、固态/半固态锂电池材料与界面稳定性技术，面向动力电池研发和产业化储备。'
          : caseInfo.industry === '生物医药'
          ? '生物医药企业，重点关注肝病、抗肿瘤、免疫调控、靶向药物研发与可转化医药成果。'
          : '集成电路设计企业，重点关注高性能芯片、微纳尺度器件、版图设计、建模仿真与智能系统主控芯片。'
      },
      achievements,
      experts
    });
  });

  return cases;
}

function parseSheet2(sheet) {
  const range = XLSX.utils.decode_range(sheet['!ref']);
  const cases = [];

  // Part 1: 企业找需求（provider模式）
  const providerCases = [
    { name: '宁德时代新能源科技股份有限公司', startRow: 6, count: 2 },
    { name: '福建广生堂药业股份有限公司', startRow: 12, count: 2 },
    { name: '瑞芯微电子股份有限公司', startRow: 18, count: 1 }
  ];

  providerCases.forEach((caseInfo, idx) => {
    const results = [];
    for (let i = 0; i < caseInfo.count; i++) {
      const rowIdx = caseInfo.startRow + i;
      const cellName = sheet[XLSX.utils.encode_cell({ r: rowIdx, c: 1 })];
      const cellField = sheet[XLSX.utils.encode_cell({ r: rowIdx, c: 2 })];
      const cellReason = sheet[XLSX.utils.encode_cell({ r: rowIdx, c: 3 })];

      results.push({
        id: `demand-${idx}-${i}`,
        name: cellName ? cellName.v : '',
        field: cellField ? cellField.v : '',
        reason: cellReason ? cellReason.v : '',
        requester: '需求方企业',
        provider: caseInfo.name
      });
    }

    cases.push({
      id: `provider-${idx}`,
      mode: 'provider',
      input: {
        name: caseInfo.name,
        region: idx === 0 ? '福建省宁德市' : idx === 1 ? '福建省宁德市' : '福建省福州市',
        industry: idx === 0 ? '动力电池与储能系统' : idx === 1 ? '创新药研发与生产' : 'AIoT芯片设计',
        profile: idx === 0
          ? '电池正极材料、电芯设计、模组PACK、BMS、EMS全栈能力'
          : idx === 1
          ? '肝病领域研发管线丰富、GMP生产能力、I-IV期临床经验'
          : '低功耗SoC设计、AI加速IP、车规级认证经验',
        profileLabel: '核心能力'
      },
      results
    });
  });

  // Part 2: 需求找企业（requester模式）
  const requesterCases = [
    { name: '福建星云动力科技股份有限公司', startRow: 25, providerRow: 25 },
    { name: '福州海西新药创制有限公司', startRow: 30, providerRow: 30 },
    { name: '深圳极目未来智能终端有限公司', startRow: 35, providerRow: 35 },
    { name: '国网福建电力有限公司', startRow: 40, providerRow: 40 },
    { name: '福建医科大学附属第一医院', startRow: 45, providerRow: 45 }
  ];

  requesterCases.forEach((caseInfo, idx) => {
    const rowIdx = caseInfo.providerRow;
    const cellName = sheet[XLSX.utils.encode_cell({ r: rowIdx, c: 1 })];
    const cellProvider = sheet[XLSX.utils.encode_cell({ r: rowIdx, c: 2 })];

    cases.push({
      id: `requester-${idx}`,
      mode: 'requester',
      input: {
        name: caseInfo.name,
        region: idx < 2 || idx === 4 ? '福建省福州市' : idx === 2 ? '广东省深圳市' : '福建省福州市',
        industry: idx === 0 ? '新能源整车' : idx === 1 ? '生物医药' : idx === 2 ? '消费电子' : idx === 3 ? '电力能源' : '医疗机构',
        profile: idx === 0
          ? '主营新能源商用车，年产能2万辆，正在布局下一代车型'
          : idx === 1
          ? '聚焦抗肿瘤、抗病毒创新药研发，2024年新立项3个管线'
          : idx === 2
          ? '专注AR/MR头显设备研发，急需国产化AI主控芯片替代方案'
          : idx === 3
          ? '福建省电网运营主体，2025年规划建设5座百兆瓦级共享储能电站'
          : '福建省三甲医院，肝病/感染病为重点学科，年门诊量200万+',
        profileLabel: '企业情况'
      },
      results: [{
        id: `result-${idx}`,
        name: cellName ? cellName.v : '',
        field: idx === 0 ? '新能源电池' : idx === 1 ? '生物医药' : idx === 2 ? '集成电路' : idx === 3 ? '新能源储能' : '生物医药',
        requester: caseInfo.name,
        provider: cellProvider ? cellProvider.v : '',
        reason: '高度匹配'
      }]
    });
  });

  return cases;
}

function main() {
  console.log('读取 Excel 文件:', excelPath);

  if (!fs.existsSync(excelPath)) {
    console.error('错误：Excel 文件不存在');
    process.exit(1);
  }

  const workbook = XLSX.readFile(excelPath);

  // 解析 Sheet1 - 成果匹配案例
  const sheet1 = workbook.Sheets[workbook.SheetNames[0]];
  const achievementMatchCases = parseSheet1(sheet1);

  // 解析 Sheet2 - 需求匹配案例
  const sheet2 = workbook.Sheets[workbook.SheetNames[1]];
  const needMatchCases = parseSheet2(sheet2);

  const output = {
    achievementMatchCases,
    needMatchCases
  };

  // 确保输出目录存在
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 写入 JSON 文件
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf8');

  console.log('✓ 成功转换数据');
  console.log(`  - 成果匹配案例: ${achievementMatchCases.length} 个`);
  console.log(`  - 需求匹配案例: ${needMatchCases.length} 个`);
  console.log(`  - 输出文件: ${outputPath}`);
}

if (require.main === module) {
  main();
}

module.exports = { parseSheet1, parseSheet2 };
