(function () {
  const key = "kz-ai-html-prototype-state";
  const data = window.KZ_DATA;

  const defaultState = {
    selectedIndustry: "电子信息",
    filters: {
      industry: "电子信息",
      region: "福建省",
      time: "近一年",
      enterpriseType: "高新技术企业",
      field: "集成电路"
    },
    favorites: [
      { id: "tsinghua-energy", type: "全国高校团队", title: "清华大学低碳能源材料团队" }
    ],
    subscriptions: data.subscriptions,
    reports: data.reports,
    notifications: data.notifications,
    savedFilters: data.savedFilters,
    history: ["AI智能体", "企业需求预测", "政策匹配"],
    expertHistory: [],
    expertSearchStatus: false,
    capitalCategory: "创投机构",
    appointments: [],
    policyLevelFilter: "",
    enterpriseProfile: {
      name: "福建智链微电子科技有限公司",
      industry: "电子信息",
      region: "福州市",
      qualification: "高新技术企业 / 专精特新",
      rdRatio: "6.5%",
      contactName: "张明",
      role: "研发中心负责人",
      phone: "138-0000-8888"
    },
    customDemands: [],
    agentQuery: ""
  };

  function read() {
    try {
      return { ...defaultState, ...JSON.parse(localStorage.getItem(key) || "{}") };
    } catch (error) {
      return { ...defaultState };
    }
  }

  function write(next) {
    localStorage.setItem(key, JSON.stringify(next));
    return next;
  }

  function update(partial) {
    return write({ ...read(), ...partial });
  }

  function nowLabel() {
    const date = new Date();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const mi = String(date.getMinutes()).padStart(2, "0");
    return `${mm}-${dd} ${hh}:${mi}`;
  }

  function addNotification(type, text, extra = {}) {
    const state = read();
    const item = { id: `notice-${Date.now()}`, type, text, time: "刚刚", status: "未读", ...extra };
    return update({ notifications: [item, ...state.notifications] });
  }

  function markNotificationRead(id) {
    if (!id) return null;
    const state = read();
    let changed = false;
    const notifications = state.notifications.map((item) => {
      if (item.id === id && item.status !== "已读") {
        changed = true;
        return { ...item, status: "已读" };
      }
      return item;
    });
    if (changed) update({ notifications });
    return notifications.find((item) => item.id === id) || null;
  }

  function addReport(title, type = "AI 研判报告", status = "已完成", progress) {
    const state = read();
    // 进度缺省规则：生成中默认 65%，其余视为 100%（供最近研判进度环实时展示）
    const value = typeof progress === "number"
      ? Math.max(0, Math.min(100, progress))
      : (status === "生成中" ? 65 : 100);
    const item = { id: `report-${Date.now()}`, title, type, status, progress: value, time: nowLabel() };
    update({ reports: [item, ...state.reports] });
    addNotification("AI 任务", `${title}已生成完成。`, { targetRoute: "reportView", targetId: item.id });
    return item;
  }

  // 最近研判「生成中」报告的进度推进：每次调用 +2%（上限 99%）；达到 100 时置为已完成并推送通知。
  function advanceReportProgress(step = 2) {
    const state = read();
    const idx = state.reports.findIndex((r) => r && r.status === "生成中");
    if (idx === -1) return null;
    const report = state.reports[idx];
    const next = Math.min(100, (typeof report.progress === "number" ? report.progress : 65) + step);
    if (next >= 100) {
      const done = { ...report, status: "已完成", progress: 100 };
      const reports = state.reports.slice();
      reports[idx] = done;
      update({ reports });
      addNotification("AI 任务", `${report.title}已生成完成。`, { targetRoute: "reportView", targetId: done.id });
      return { ...done, completed: true };
    }
    const reports = state.reports.slice();
    reports[idx] = { ...report, progress: next };
    update({ reports });
    return { ...reports[idx], completed: false };
  }

  function deleteReport(id) {
    const state = read();
    update({ reports: state.reports.filter((item) => item.id !== id) });
  }

  function regenerateReport(id) {
    const state = read();
    let updatedItem = null;
    const reports = state.reports.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, status: "已完成", time: nowLabel() };
        return updatedItem;
      }
      return item;
    });
    if (updatedItem) {
      update({ reports });
      addNotification("AI 任务", `《${updatedItem.title}》已完成最新数据重算。`, { targetRoute: "reportView", targetId: updatedItem.id });
    }
    return updatedItem;
  }

  function toggleFavorite(item) {
    const state = read();
    const exists = state.favorites.some((favorite) => favorite.id === item.id);
    const favorites = exists
      ? state.favorites.filter((favorite) => favorite.id !== item.id)
      : [item, ...state.favorites];
    update({ favorites });
    return !exists;
  }

  function removeFavorite(id) {
    const state = read();
    const favorites = state.favorites.filter((favorite) => favorite.id !== id);
    update({ favorites });
    return favorites;
  }

  function addAppointment(payload) {
    const state = read();
    const item = {
      id: `appt-${Date.now()}`,
      time: nowLabel(),
      status: "已提交",
      ...payload
    };
    const appointments = [item, ...(state.appointments || [])];
    update({ appointments });
    addNotification(
      "对接预约",
      `已提交「${item.targetTitle}」的${item.targetType === "金融产品" ? "金融咨询" : "对接预约"}（联系人：${item.contactName}），预计1个工作日内反馈。`,
      { targetRoute: item.targetRoute || "mine", targetId: item.targetId || "" }
    );
    return item;
  }

  function updateEnterpriseProfile(patch) {
    const state = read();
    const nextProfile = { ...(state.enterpriseProfile || defaultState.enterpriseProfile), ...patch };
    update({ enterpriseProfile: nextProfile });
    return nextProfile;
  }

  function addDemand(payload) {
    const state = read();
    const profile = state.enterpriseProfile || defaultState.enterpriseProfile;
    const item = {
      id: `demand-custom-${Date.now()}`,
      title: payload.title,
      demandType: payload.demandType || "技术需求",
      company: payload.company || profile.name,
      field: payload.field || profile.industry,
      urgency: payload.urgency || "紧急",
      budget: payload.budget || "面议",
      summary: payload.difficulty || "寻求省内外高校及科研团队联合技术攻关，推进中试验证与产业化落地。",
      difficulty: payload.difficulty || "待进一步技术评估与方案对接",
      contact: `${profile.contactName} ${profile.phone}`,
      deadline: "长期有效 / 优先对接",
      tags: [payload.demandType || "技术需求", payload.field || profile.industry || "重点产业", "企业直发"],
      publishTime: nowLabel(),
      isCustom: true
    };
    const customDemands = [item, ...(state.customDemands || [])];
    update({ customDemands, marketPanel: "demand" });
    addNotification(
      "需求发布",
      `您的技术需求「${item.title}」已发布至需求广场，正在智能匹配高校与机构。`,
      { targetRoute: "demandDetail", targetId: item.id }
    );
    return item;
  }

  function applySavedFilter(id) {
    const state = read();
    const found = state.savedFilters.find((item) => item.id === id);
    if (!found) return null;
    const parts = String(found.title || "").split("/").map((s) => s.trim()).filter(Boolean);
    const nextFilters = { ...state.filters };
    let nextIndustry = state.selectedIndustry;
    if (parts[0] && (data.industries || []).some((ind) => ind.name === parts[0])) {
      nextIndustry = parts[0];
      nextFilters.industry = parts[0];
    }
    if (parts[1]) nextFilters.region = parts[1];
    if (parts[2]) nextFilters.time = parts[2];
    if (parts[3]) nextFilters.enterpriseType = parts[3];
    update({ selectedIndustry: nextIndustry, filters: nextFilters });
    return found;
  }

  function saveFilter(title) {
    const state = read();
    const item = { id: `filter-${Date.now()}`, title, page: "dashboard" };
    update({ savedFilters: [item, ...state.savedFilters] });
    return item;
  }

  function deleteFilter(id) {
    const state = read();
    update({ savedFilters: state.savedFilters.filter((item) => item.id !== id) });
  }

  function toggleSubscription(id) {
    const state = read();
    const subscriptions = state.subscriptions.map((item) =>
      item.id === id ? { ...item, on: !item.on } : item
    );
    update({ subscriptions });
    return subscriptions.find((item) => item.id === id);
  }

  function setIndustry(name) {
    const state = read();
    update({
      selectedIndustry: name,
      filters: { ...state.filters, industry: name }
    });
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function addExpertHistory(query, results) {
    const state = read();
    const item = { id: `expert-${Date.now()}`, query, results, time: nowLabel() };
    update({ expertHistory: [item, ...state.expertHistory] });
    return item;
  }

  window.KZState = {
    read,
    write,
    update,
    addNotification,
    markNotificationRead,
    addReport,
    advanceReportProgress,
    deleteReport,
    regenerateReport,
    toggleFavorite,
    removeFavorite,
    addAppointment,
    updateEnterpriseProfile,
    addDemand,
    applySavedFilter,
    saveFilter,
    deleteFilter,
    toggleSubscription,
    setIndustry,
    getParam,
    nowLabel,
    addExpertHistory
  };
})();
