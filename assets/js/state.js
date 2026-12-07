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
    capitalCategory: "创投机构"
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

  function addNotification(type, text) {
    const state = read();
    const item = { id: `notice-${Date.now()}`, type, text, time: "刚刚", status: "未读" };
    return update({ notifications: [item, ...state.notifications] });
  }

  function addReport(title, type = "AI 研判报告", status = "已完成") {
    const state = read();
    const item = { id: `report-${Date.now()}`, title, type, status, time: nowLabel() };
    update({ reports: [item, ...state.reports] });
    addNotification("AI 任务", `${title}已生成完成。`);
    return item;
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
    addReport,
    toggleFavorite,
    saveFilter,
    deleteFilter,
    toggleSubscription,
    setIndustry,
    getParam,
    nowLabel,
    addExpertHistory
  };
})();
