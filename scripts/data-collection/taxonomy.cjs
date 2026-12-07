const TAG_RULES = [
  ["keyword-new-energy", "新能源", /新能源|锂电|电池|储能|光伏|风电|氢能|燃料电池/i],
  ["keyword-new-materials", "新材料", /新材料|纳米|高分子|复合材料|合金|陶瓷|石墨烯|三元正极|膜材料/i],
  ["keyword-information-technology", "电子信息", /人工智能|计算机|软件|芯片|半导体|通信|网络|大数据|机器视觉|图像|光电|电磁/i],
  ["keyword-advanced-manufacturing", "先进制造", /智能制造|高端装备|机器人|机械|增材制造|焊接|精密加工|检测设备/i],
  ["keyword-biomedicine", "生物医药", /医学|医药|临床|肿瘤|细胞|基因|蛋白|免疫|疾病|药物|护理/i],
  ["keyword-chemical-engineering", "化学化工", /化工|催化|化学|反应精馏|分离过程|燃烧机理/i],
  ["keyword-environment", "环境生态", /环境|污染|废水|废气|治理|减排|生态容量/i],
  ["keyword-agriculture-food", "农业食品", /农业|作物|食品|果蔬|水产|养殖|贮藏保鲜/i],
  ["keyword-civil-engineering", "土木建筑", /建筑|混凝土|桥梁|岩土|结构工程|基坑|工程结构/i],
  ["keyword-economics-management", "经济管理", /经济|管理优化|金融|企业经营|多属性决策/i]
];

function deriveTags(text) {
  const source = String(text || "");
  const tags = [];
  for (const [ruleId, value, pattern] of TAG_RULES) {
    const match = source.match(pattern);
    if (!match) continue;
    tags.push({
      taxonomy: "industry",
      value,
      ruleId,
      evidence: match[0]
    });
  }
  return tags;
}

module.exports = { TAG_RULES, deriveTags };
