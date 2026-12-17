(function () {
  const data = window.KZ_DATA;
  const store = window.KZState;
  const repository = window.KZ_REPOSITORY_DATA;
  const repositoryModel = window.KZRepositoryModel;
  const collected = window.KZ_COLLECTED_DATA;
  function getRoot() {
    return window.location.pathname.includes("/pages/") ? "../" : "";
  }

  function safeReadState() {
    if (!store || typeof store.read !== 'function') {
      console.error('KZState 未正确初始化');
      return null;
    }
    return store.read();
  }

  function fuzzyMatch(query, text) {
    if (!query) return true;
    if (!text) return false;
    const q = String(query).toLowerCase().trim();
    const t = String(text).toLowerCase();
    
    if (/^[a-z0-9\s]+$/i.test(q)) {
      return t.includes(q);
    }
    
    const pattern = q.split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*?');
    return new RegExp(pattern, 'i').test(t);
  }

  const routes = {
    newHome: "pages/new-home.html",
    expertList: "pages/expert-list.html",
    home: "index.html",
    dashboard: "pages/dashboard.html",
    filter: "pages/filter.html",
    node: "pages/node.html",
    innovation: "pages/innovation.html",
    talentRadar: "pages/talent-radar.html",
    talentProfile: "pages/talent-detail.html",
    capital: "pages/capital.html",
    policyChain: "pages/policy-chain.html",
    market: "pages/market.html",
    projects: "pages/projects.html",
    achievements: "pages/achievements.html",
    orgs: "pages/orgs.html",
    projectDetail: "pages/project-detail.html",
    achievementDetail: "pages/achievement-detail.html",
    talentDetail: "pages/talent-detail.html",
    orgDetail: "pages/org-detail.html",
    demandDetail: "pages/demand-detail.html",
    policyDetail: "pages/policy-detail.html",
    policyInterpret: "pages/policy-interpret.html",
    financeDetail: "pages/finance-detail.html",
    messageDetail: "pages/message-detail.html",
    agent: "pages/agent.html",
    agentComboResult: "pages/agent-combo-result.html",
    recentAnalysis: "pages/recent-analysis.html",
    needMatch: "pages/need-match.html",
    needMatchDetail: "pages/need-match-detail.html",
    achievementMatch: "pages/achievement-match.html",
    prediction: "pages/prediction.html",
    policyMatch: "pages/policy-match.html",
    expertSearch: "pages/expert-search.html",
    expertMatchResult: "pages/expert-match-result.html",
    expertHistory: "pages/expert-history.html",
    nodeCompare: "pages/node-compare.html",
    nodeReportGenerating: "pages/node-report-generating.html",
    mine: "pages/mine.html",
    messages: "pages/messages.html",
    reports: "pages/reports.html",
    reportView: "pages/report-view.html",
    watchlist: "pages/watchlist.html",
    savedFilters: "pages/saved-filters.html",
    settings: "pages/settings.html"
  };

  function href(route, params = {}) {
    let file;
    if (route === "home" || route === "newHome") {
      const homeMode = localStorage.getItem("kz-home-mode") || "new";
      file = homeMode === "new" ? routes.newHome : routes.home;
    } else {
      file = routes[route];
    }
    const query = new URLSearchParams(params).toString();
    return `${getRoot()}${file}${query ? `?${query}` : ""}`;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function repositoryReady() {
    return Boolean(repositoryModel && repositoryModel.validateRepository(repository));
  }

  function collectedTeacherById(id) {
    if (!collected || !Array.isArray(collected.teachers) || !id) return null;
    return collected.teachers.find((teacher) => teacher && teacher.id === id) || null;
  }

  function collectedTeacherSearchText(teacher) {
    const sections = (teacher.sections || []).map((section) => section && section.contentText).filter(Boolean);
    const legacySections = (teacher.legacySections || []).map((section) => section && section.rawMarkdown).filter(Boolean);
    const overview = teacher.homepageOverview && teacher.homepageOverview.contentText;
    const derived = (teacher.derived || []).reduce((values, item) => values.concat(item && item.value, item && item.evidence), []);
    return [].concat(
      teacher.name,
      teacher.aliases || [],
      teacher.degrees || [],
      teacher.titles || [],
      teacher.roles || [],
      teacher.affiliations || [],
      teacher.researchDirections || [],
      derived,
      overview,
      sections,
      legacySections
    ).filter(Boolean).join(" ").toLowerCase();
  }

  function collectedTeacherSearch(query, limit = 4) {
    if (!collected || !Array.isArray(collected.teachers)) return [];
    const tokens = String(query || "").toLowerCase().split(/[\s,，、/;；|]+/).map((token) => token.trim()).filter(Boolean);
    const matches = collected.teachers.map((teacher, index) => {
      const text = collectedTeacherSearchText(teacher);
      const score = tokens.reduce((total, token) => total + (text.includes(token) ? 1 : 0), 0);
      return { teacher, score, index };
    }).filter((item) => !tokens.length || item.score > 0)
      .sort((left, right) => right.score - left.score || left.index - right.index)
      .slice(0, limit);
    return matches.map((item) => item.teacher);
  }

  function collectedTeacherListItem(teacher) {
    const meta = Array.from(new Set([].concat(teacher.titles || [], teacher.roles || [], teacher.affiliations || []).filter(Boolean))).join(" / ");
    const description = Array.from(new Set([].concat(teacher.researchDirections || [], (teacher.derived || []).map((item) => item && item.value)).filter(Boolean))).join("、");
    return { id: teacher.id, title: teacher.name, meta, description };
  }

  function repositoryError(message = "数据载入失败") {
    return `<div class="empty-state">${icon("info", 24)}<b>${escapeHtml(message)}</b></div>`;
  }

  function detailFact(iconName, label, value, fullWidth = true) {
    if (!value) return "";
    return `<div class="rpc-detail-item${fullWidth ? " full-width" : ""}">${icon(iconName, 14)} <span><strong style="color:#86909C; font-weight:normal;">${escapeHtml(label)}:</strong> ${escapeHtml(value)}</span></div>`;
  }

  const outlineIcons = {
    target: `<circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="3.7"/><path d="M12 2.7v3.1M21.3 12h-3.1M12 18.2v3.1M5.8 12H2.7"/><path d="m15.2 8.8 3.7-3.7M18.9 5.1h-3.5v3.5"/>`,
    layers: `<path d="m12 3.6 8 4.1-8 4.1-8-4.1 8-4.1Z"/><path d="m4 12 8 4.1 8-4.1"/><path d="m4 16.3 8 4.1 8-4.1"/>`,
    "trending-up": `<path d="M4 16.5 9.1 11l3.7 3.7L20 7.5"/><path d="M15.1 7.5H20v4.9"/>`,
    "file-check-2": `<path d="M7 3.8h7.1L19 8.6v11.6H7V3.8Z"/><path d="M14 3.8v5h5"/><path d="m9.8 15.2 2 2 4.3-5"/>`,
    home: `<path d="M4.5 10.8 12 4.6l7.5 6.2v8.5H15v-5.2H9v5.2H4.5v-8.5Z"/>`,
    store: `<path d="M5.2 9.7h13.6l-1-4.5H6.2l-1 4.5Z"/><path d="M6.1 9.7v9.1h11.8V9.7"/><path d="M8.8 18.8v-5h6.4v5"/><path d="M5.4 9.7c.5 1.2 2.6 1.2 3.1 0 .5 1.2 2.6 1.2 3.1 0 .5 1.2 2.6 1.2 3.1 0 .5 1.2 2.6 1.2 3.1 0"/>`,
    hexagon: `<path d="m12 3.4 7.2 4.2v8.8L12 20.6l-7.2-4.2V7.6L12 3.4Z"/><path d="m9 12 2 2 4.2-4.5"/>`,
    "user-round": `<circle cx="12" cy="8.2" r="3.5"/><path d="M5.2 20.2c.9-3.6 3.1-5.4 6.8-5.4s5.9 1.8 6.8 5.4"/>`,
    user: `<circle cx="12" cy="8.3" r="3.2"/><path d="M5.7 19.4c.9-3.3 3-4.9 6.3-4.9s5.4 1.6 6.3 4.9"/>`,
    check: `<path d="m6 12.5 3.8 3.8L18.5 7"/>`,
    "check-circle-2": `<circle cx="12" cy="12" r="8.2"/><path d="m8.5 12.2 2.3 2.4 4.9-5.2"/>`,
    clock: `<circle cx="12" cy="12" r="8.2"/><path d="M12 7.2v5.2l3.2 1.9"/>`,
    "clock-3": `<circle cx="12" cy="12" r="8.2"/><path d="M12 7.5v5l3.7 2.1"/>`,
    search: `<circle cx="10.8" cy="10.8" r="6.2"/><path d="m16 16 4 4"/>`,
    "message-square": `<path d="M5 5.4h14v10.1H9.2L5 18.6V5.4Z"/>`,
    bell: `<path d="M6.8 16.5h10.4l-1.2-1.9v-3.8a4 4 0 0 0-8 0v3.8l-1.2 1.9Z"/><path d="M10 18.1c.5 1 1.1 1.5 2 1.5s1.5-.5 2-1.5"/>`,
    "bar-chart-3": `<path d="M5.5 18.5V11"/><path d="M12 18.5V5.5"/><path d="M18.5 18.5V8.5"/>`,
    lightbulb: `<path d="M8.3 13.6a5.3 5.3 0 1 1 7.4 0c-.8.7-1.2 1.5-1.3 2.5H9.6c-.1-1-.5-1.8-1.3-2.5Z"/><path d="M9.8 19h4.4"/>`,
    radar: `<circle cx="12" cy="12" r="7.6"/><path d="M12 12 17.3 6.7"/><path d="M12 12h6.7"/><circle cx="12" cy="12" r="2"/>`,
    "circle-dollar-sign": `<circle cx="12" cy="12" r="8.2"/><path d="M12 7.5v9"/><path d="M14.7 9.1c-.8-.8-4-.9-4.3.7-.4 2.4 4.4 1.6 4.2 4-.2 1.8-3.3 1.8-4.7.8"/>`,
    landmark: `<path d="m4.6 9 7.4-4.3L19.4 9H4.6Z"/><path d="M6.3 10.7v6.7M10.1 10.7v6.7M13.9 10.7v6.7M17.7 10.7v6.7"/><path d="M4.8 19.5h14.4"/>`,
    microchip: `<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3.8v3.2M14 3.8v3.2M10 17v3.2M14 17v3.2M3.8 10h3.2M3.8 14h3.2M17 10h3.2M17 14h3.2"/>`,
    factory: `<path d="M4.7 19.2V8.8l4.8 3V8.9l4.7 2.9V6h5.1v13.2H4.7Z"/><path d="M8 15.1h2.2M12 15.1h2.2"/>`,
    "flask-conical": `<path d="M10 4.2h4"/><path d="M10.8 4.2v4.3l-5.1 8.7c-.8 1.4.2 3 1.8 3h9c1.6 0 2.6-1.6 1.8-3l-5.1-8.7V4.2"/><path d="M8.3 15h7.4"/>`,
    shirt: `<path d="M8 5.5 4.8 8.3 7 11v8h10v-8l2.2-2.7L16 5.5l-2.5 1.2a3.5 3.5 0 0 1-3 0L8 5.5Z"/>`,
    package: `<path d="m12 3.8 7.2 4.1v8.2L12 20.2l-7.2-4.1V7.9L12 3.8Z"/><path d="m5 8 7 4 7-4"/><path d="M12 12v8"/>`,
    leaf: `<path d="M19.2 4.8C11 4.8 6 9.5 6 16.2c0 1.7 1.1 3 2.8 3 6.7 0 10.4-6.2 10.4-14.4Z"/><path d="M6.2 18.2c2.6-4.2 5.8-6.8 9.7-8"/>`,
    atom: `<ellipse cx="12" cy="12" rx="8" ry="3.2"/><ellipse cx="12" cy="12" rx="8" ry="3.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="8" ry="3.2" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.3"/>`,
    "shield-plus": `<path d="M12 3.8 18.5 6v5.6c0 4.1-2.4 6.8-6.5 8.6-4.1-1.8-6.5-4.5-6.5-8.6V6L12 3.8Z"/><path d="M12 8.6v5.6M9.2 11.4h5.6"/>`,
    waves: `<path d="M4 9.8c1.3-1.1 2.7-1.1 4 0s2.7 1.1 4 0 2.7-1.1 4 0 2.7 1.1 4 0"/><path d="M4 14.2c1.3-1.1 2.7-1.1 4 0s2.7 1.1 4 0 2.7-1.1 4 0 2.7 1.1 4 0"/>`,
    "chevron-left": `<path d="m14.8 5.8-6.4 6.2 6.4 6.2"/>`,
    "chevron-right": `<path d="m9.2 5.8 6.4 6.2-6.4 6.2"/>`,
    "sliders-horizontal": `<path d="M4 7.2h7.2M15.3 7.2H20"/><circle cx="13.2" cy="7.2" r="2"/><path d="M4 16.8h4.7M12.8 16.8H20"/><circle cx="10.8" cy="16.8" r="2"/>`,
    save: `<path d="M5.3 4.8h11.1l2.3 2.4v12H5.3V4.8Z"/><path d="M8.1 4.8v5h7.3"/><path d="M8.4 19.2v-5.1h7.2v5.1"/>`,
    "file-text": `<path d="M6.5 3.8h7.2l4.8 4.8v11.6h-12V3.8Z"/><path d="M13.6 3.8v5h4.9"/><path d="M9.2 13.2h5.6M9.2 16.2h5.1"/>`,
    network: `<circle cx="6.5" cy="7" r="2.5"/><circle cx="17.5" cy="7" r="2.5"/><circle cx="12" cy="17" r="2.8"/><path d="m8.7 8.6 2.1 5.5M15.3 8.6l-2.1 5.5M9 7h6"/>`,
    "graduation-cap": `<path d="m12 4.4 8 4.2-8 4.2-8-4.2 8-4.2Z"/><path d="M7.4 11.1v4.2c1.2 1.4 2.8 2.1 4.6 2.1s3.4-.7 4.6-2.1v-4.2"/><path d="M20 8.7v5.2"/>`,
    users: `<circle cx="9" cy="8.5" r="3"/><path d="M3.7 19.4c.7-3.3 2.5-5 5.3-5s4.6 1.7 5.3 5"/><circle cx="16.5" cy="9.4" r="2.3"/><path d="M15.6 14.5c2.4.2 3.9 1.8 4.7 4.8"/>`,
    "building-2": `<path d="M5.8 20V5.2h7.4V20"/><path d="M13.2 9h5v11"/><path d="M8.1 8.2h2.8M8.1 11.4h2.8M8.1 14.6h2.8M15.2 12.4h1.2M15.2 15.5h1.2"/><path d="M4 20h16"/>`,
    "clipboard-list": `<path d="M8.3 5.2h7.4v2.6H8.3V5.2Z"/><path d="M6.4 6.6H5.2v13h13.6v-13h-1.2"/><path d="M8.5 12h.1M11 12h4.6M8.5 15.4h.1M11 15.4h4.1"/>`,
    newspaper: `<path d="M4.6 6.2h11.2v12.6H4.6V6.2Z"/><path d="M15.8 9.2h3.6v7.9c0 1.1-.7 1.7-1.8 1.7H15.8"/><path d="M7.1 9.2h5.9M7.1 12h5.9M7.1 14.8h3.6"/>`,
    info: `<circle cx="12" cy="12" r="8.2"/><path d="M12 10.7v5.5"/><path d="M12 7.6h.1"/>`,
    settings: `<path d="M12 8.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4Z"/><path d="m18.2 9.4-.8-1.4 1-2-2.1-1.3-1.5 1.4c-.5-.2-1-.3-1.5-.4L12.5 3h-2.4l-.4 2.7c-.5.1-1 .2-1.5.4L6.7 4.7 4.6 6l1 2-.8 1.4-2.1.7v2.6l2.1.7c.2.5.4 1 .8 1.4l-1 2 2.1 1.3 1.5-1.4c.5.2 1 .3 1.5.4l.4 2.7h2.4l.4-2.7c.5-.1 1-.2 1.5-.4l1.5 1.4 2.1-1.3-1-2c.3-.4.6-.9.8-1.4l2.1-.7v-2.6l-2.1-.7Z"/>`,
    star: `<path d="m12 4.2 2.2 4.7 5.1.7-3.7 3.7.9 5.1L12 16l-4.5 2.4.9-5.1-3.7-3.7 5.1-.7L12 4.2Z"/>`,
    "badge-check": `<path d="M12 3.4 14.1 5l2.6-.2.8 2.5 2.1 1.5-.9 2.4.9 2.4-2.1 1.5-.8 2.5-2.6-.2L12 20.6 9.9 19l-2.6.2-.8-2.5-2.1-1.5.9-2.4-.9-2.4 2.1-1.5.8-2.5 2.6.2L12 3.4Z"/><path d="m8.7 12.2 2.2 2.2 4.7-5"/>`,
    sparkles: `<path d="M12 3.8 13.5 9l4.8 1.5-4.8 1.5L12 17.2 10.5 12 5.7 10.5 10.5 9 12 3.8Z"/><path d="m18.1 15.2.7 2.2 2.1.7-2.1.7-.7 2.1-.7-2.1-2.2-.7 2.2-.7.7-2.2Z"/>`,
    bot: `<rect x="6" y="7.6" width="12" height="9.8" rx="3"/><path d="M12 7.6V4.8"/><path d="M8.9 11.5h.1M15 11.5h.1"/><path d="M9.4 14.4h5.2"/><path d="M4.2 12.2h1.8M18 12.2h1.8"/>`,
    "brain-circuit": `<path d="M9.2 5.2a3 3 0 0 0-4.1 2.7 3 3 0 0 0 .5 5.8 3 3 0 0 0 3.6 4.8"/><path d="M14.8 5.2a3 3 0 0 1 4.1 2.7 3 3 0 0 1-.5 5.8 3 3 0 0 1-3.6 4.8"/><path d="M12 4.2v15.6M8.1 9.2H12M12 14.5h4.1"/><circle cx="7.2" cy="9.2" r=".8"/><circle cx="16.8" cy="14.5" r=".8"/>`,
    "loader-circle": `<path d="M12 4a8 8 0 0 1 7.7 5.9"/><path d="M20 12a8 8 0 0 1-5.9 7.7"/><path d="M12 20a8 8 0 0 1-7.7-5.9"/><path d="M4 12a8 8 0 0 1 5.9-7.7"/>`,
    "bell-off": `<path d="M6.8 16.5h10.4l-1.2-1.9v-3.8a4 4 0 0 0-5.6-3.7"/><path d="M10 18.1c.5 1 1.1 1.5 2 1.5s1.5-.5 2-1.5"/><path d="m4.5 4.5 15 15"/>`,
    box: `<path d="m12 3.8 7.2 4.1v8.2L12 20.2l-7.2-4.1V7.9L12 3.8Z"/><path d="m5 8 7 4 7-4M12 12v8"/>`,
    banknote: `<rect x="3.8" y="6.2" width="16.4" height="11.6" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.1h.1M17.5 14.9h.1"/>`,
    coins: `<ellipse cx="9" cy="7" rx="4.5" ry="2.2"/><path d="M4.5 7v4c0 1.2 2 2.2 4.5 2.2s4.5-1 4.5-2.2V7"/><path d="M10.5 15.2c.7 1 2.4 1.7 4.4 1.7 2.5 0 4.5-1 4.5-2.2v-4"/><ellipse cx="14.9" cy="10.7" rx="4.5" ry="2.2"/>`,
    briefcase: `<rect x="4.2" y="7.5" width="15.6" height="11.3" rx="2"/><path d="M9 7.5V5.3h6v2.2M4.2 12h15.6M10 12v1.8h4V12"/>`,
    mail: `<rect x="4" y="5.5" width="16" height="13" rx="2"/><path d="m5 7 7 5.3L19 7"/>`,
    "map-pin": `<path d="M12 20.2s6-5.2 6-10.4a6 6 0 1 0-12 0c0 5.2 6 10.4 6 10.4Z"/><circle cx="12" cy="9.8" r="2"/>`,
    microscope: `<path d="m9.4 4.2 4.4 4.4-2.5 2.5-4.4-4.4 2.5-2.5Z"/><path d="M12.7 9.7a5.6 5.6 0 0 1-1.9 7.2M7.3 13.2h3M5 19.5h14M15.5 5.5l1.8-1.8"/>`,
    phone: `<path d="M7.1 4.3 9.7 8 8.2 9.6c1.2 2.5 2.7 4 5.2 5.2l1.6-1.5 3.7 2.6-.8 3c-.2.8-1 1.3-1.8 1.2-6.8-.9-11.2-5.3-12.1-12.1-.1-.8.4-1.6 1.2-1.8l1.9-.5Z"/>`,
    zap: `<path d="m13.4 3.7-7 9.1h5.3l-1.1 7.5 7-9.1h-5.3l1.1-7.5Z"/>`,
    "alert-circle": `<circle cx="12" cy="12" r="8.5"/><path d="M12 8.2v4.6M12 16.2h.01"/>`,
    "arrow-right": `<path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5"/>`,
    award: `<circle cx="12" cy="9" r="5"/><path d="M9.2 13.3 8 20.5l4-2.2 4 2.2-1.2-7.2"/>`,
    "briefcase-business": `<rect x="3.5" y="7" width="17" height="12.5" rx="2.2"/><path d="M8.5 7V5.4A1.4 1.4 0 0 1 9.9 4h4.2a1.4 1.4 0 0 1 1.4 1.4V7M3.5 12.2h17M10.5 12.2v1.6h3v-1.6"/>`,
    "calendar-check": `<rect x="3.5" y="5" width="17" height="15" rx="2.2"/><path d="M8 3.2v3.6M16 3.2v3.6M3.5 9.6h17m-11.5 4.9 2.1 2.1 4-4.2"/>`,
    plus: `<path d="M12 5v14M5 12h14"/>`,
    "edit-3": `<path d="M12 20h8.5M16.5 4.5a2.1 2.1 0 0 1 3 3L8.2 18.8 4 20l1.2-4.2L16.5 4.5Z"/>`,
    send: `<path d="M20.5 3.8 10.5 13.8M20.5 3.8 14 20.5l-3.5-6.7-6.7-3.5 16.7-6.5Z"/>`,
    calculator: `<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 7.5h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.8h.01M12 15.8h.01M15.5 15.8h.01"/>`,
    download: `<path d="M12 4.2v10.6M7.8 10.8 12 15l4.2-4.2"/><path d="M4.8 16.5v2.3a1.2 1.2 0 0 0 1.2 1.2h12a1.2 1.2 0 0 0 1.2-1.2v-2.3"/>`,
    eye: `<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>`,
    circle: `<circle cx="12" cy="12" r="7.5"/>`
  };

  const duotoneIcons = {
    "chain-industry": `<path class="icon-secondary" d="M3.6 14.3h4.2v5.2H3.6zM9.9 9.1h4.2v10.4H9.9zM16.2 4.5h4.2v15h-4.2z"/><path class="icon-stroke" d="M3.6 14.3h4.2v5.2H3.6zM9.9 9.1h4.2v10.4H9.9zM16.2 4.5h4.2v15h-4.2zM5.7 11.3l6.3-5 6.3-2.5"/>`,
    "chain-innovation": `<path class="icon-secondary" d="M7.2 11.1a4.8 4.8 0 1 1 9.6 0c0 2.2-1.6 3.1-2.2 4.6H9.4c-.6-1.5-2.2-2.4-2.2-4.6Z"/><path class="icon-stroke" d="M7.2 11.1a4.8 4.8 0 1 1 9.6 0c0 2.2-1.6 3.1-2.2 4.6H9.4c-.6-1.5-2.2-2.4-2.2-4.6ZM9.5 18.6h5M12 2.5V1M4.7 5.1 3.6 4M19.3 5.1 20.4 4"/><path class="icon-primary" d="m12 7.2.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z"/>`,
    "chain-talent": `<circle class="icon-secondary" cx="12" cy="9" r="3.2"/><path class="icon-secondary" d="M6.2 20c.8-3.7 2.7-5.5 5.8-5.5s5 1.8 5.8 5.5H6.2Z"/><path class="icon-stroke" d="M6.2 20c.8-3.7 2.7-5.5 5.8-5.5s5 1.8 5.8 5.5M12 5.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4Z"/><circle class="icon-primary" cx="18.6" cy="5.4" r="1.7"/><path class="icon-stroke" d="M4.2 9.2A8.4 8.4 0 0 1 15.7 2"/>`,
    "chain-capital": `<ellipse class="icon-secondary" cx="10" cy="16.6" rx="5.4" ry="2.7"/><path class="icon-secondary" d="M4.6 12.5c0 1.5 2.4 2.7 5.4 2.7s5.4-1.2 5.4-2.7v4.1c0 1.5-2.4 2.7-5.4 2.7s-5.4-1.2-5.4-2.7v-4.1Z"/><path class="icon-stroke" d="M4.6 12.5v4.1c0 1.5 2.4 2.7 5.4 2.7s5.4-1.2 5.4-2.7v-4.1M4.6 12.5c0 1.5 2.4 2.7 5.4 2.7s5.4-1.2 5.4-2.7-2.4-2.7-5.4-2.7-5.4 1.2-5.4 2.7Z"/><path class="icon-primary icon-primary-stroke" d="m13.3 9 2.7-2.7 2 2 2.6-3M17.7 5.3h2.9v2.9"/>`,
    "chain-policy": `<path class="icon-secondary" d="M6.1 3.8h8l3.8 3.8v12.6H6.1V3.8Z"/><path class="icon-stroke" d="M6.1 3.8h8l3.8 3.8v12.6H6.1V3.8ZM14 3.8v4h3.9M9 11.2h6M9 14.2h3.1"/><circle class="icon-primary" cx="15.6" cy="16.5" r="2.6"/><path class="icon-cutout" d="m14.4 16.5.8.8 1.6-1.8"/>`,
    target: `<circle class="icon-secondary" cx="11" cy="13" r="7"/><circle class="icon-stroke" cx="11" cy="13" r="7"/><circle class="icon-primary" cx="11" cy="13" r="2.4"/><path class="icon-primary icon-primary-stroke" d="m14.3 9.7 5.2-5.2M19.5 4.5h-3.3v3.3"/>`,
    layers: `<path class="icon-secondary" d="m12 4 8 4.2-8 4.2-8-4.2L12 4Z"/><path class="icon-stroke" d="m12 4 8 4.2-8 4.2-8-4.2L12 4ZM4 12.2l8 4.1 8-4.1M4 16.2l8 4 8-4"/>`,
    "trending-up": `<path class="icon-secondary" d="M4.3 18.8V14l4.8-4.4 3.7 3.5 6.9-7v12.7H4.3Z"/><path class="icon-primary icon-primary-stroke" d="m4.3 15.7 4.8-4.6 3.7 3.6 6.9-7.2M15.3 7.5h4.4v4.4"/>`,
    "brain-circuit": `<path class="icon-secondary" d="M9.5 4.7A3.3 3.3 0 0 0 5 7.8a3.1 3.1 0 0 0 .5 6 3.2 3.2 0 0 0 4 5V4.7ZM14.5 4.7A3.3 3.3 0 0 1 19 7.8a3.1 3.1 0 0 1-.5 6 3.2 3.2 0 0 1-4 5V4.7Z"/><path class="icon-stroke" d="M9.5 4.7A3.3 3.3 0 0 0 5 7.8a3.1 3.1 0 0 0 .5 6 3.2 3.2 0 0 0 4 5V4.7ZM14.5 4.7A3.3 3.3 0 0 1 19 7.8a3.1 3.1 0 0 1-.5 6 3.2 3.2 0 0 1-4 5V4.7ZM9.5 9H7M14.5 14.5H17"/><circle class="icon-primary" cx="6.2" cy="9" r="1.2"/><circle class="icon-primary" cx="17.8" cy="14.5" r="1.2"/>`,
    "file-check-2": `<path class="icon-secondary" d="M6.3 3.7h7.6l4.5 4.5v12H6.3V3.7Z"/><path class="icon-stroke" d="M6.3 3.7h7.6l4.5 4.5v12H6.3V3.7ZM13.8 3.7v4.6h4.6"/><path class="icon-primary icon-primary-stroke" d="m9.2 14.7 2 2 4.2-4.5"/>`,
    network: `<path class="icon-secondary" d="m6.7 7.2 5.3 9.4 5.3-9.4H6.7Z"/><path class="icon-stroke" d="M8.8 8.8 11 14M15.2 8.8 13 14M9.3 7.2h5.4"/><circle class="icon-primary" cx="6.7" cy="7.2" r="2.7"/><circle class="icon-primary" cx="17.3" cy="7.2" r="2.7"/><circle class="icon-primary" cx="12" cy="17" r="3"/>`,
    "flask-conical": `<path class="icon-secondary" d="m10.6 9-5 8.4c-.8 1.4.2 3 1.8 3h9.2c1.6 0 2.6-1.6 1.8-3l-5-8.4h-2.8Z"/><path class="icon-stroke" d="M9.8 4h4.4M10.7 4v4.6l-5.1 8.8c-.8 1.4.2 3 1.8 3h9.2c1.6 0 2.6-1.6 1.8-3l-5.1-8.8V4M8.3 15h7.4"/><circle class="icon-primary" cx="11" cy="17.4" r="1.1"/>`,
    users: `<circle class="icon-secondary" cx="9" cy="8.5" r="3.2"/><path class="icon-secondary" d="M3.7 19.7c.7-3.5 2.5-5.2 5.3-5.2s4.6 1.7 5.3 5.2H3.7Z"/><path class="icon-stroke" d="M3.7 19.7c.7-3.5 2.5-5.2 5.3-5.2s4.6 1.7 5.3 5.2M9 5.3a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4Z"/><circle class="icon-primary" cx="16.6" cy="9.2" r="2.3"/><path class="icon-primary icon-primary-stroke" d="M15.6 14.2c2.5.2 4.1 2 4.8 5"/>`,
    "building-2": `<path class="icon-secondary" d="M5.3 4.5h8.2v15H5.3zM13.5 8.8h5.2v10.7h-5.2z"/><path class="icon-stroke" d="M5.3 19.5v-15h8.2v15M13.5 8.8h5.2v10.7M3.7 19.5h16.6M8 8h2.8M8 11.4h2.8M8 14.8h2.8M15.7 12.2h.9M15.7 15.4h.9"/>`,
    microchip: `<rect class="icon-secondary" x="7" y="7" width="10" height="10" rx="2.2"/><rect class="icon-stroke" x="7" y="7" width="10" height="10" rx="2.2"/><path class="icon-stroke" d="M10 3.8V7M14 3.8V7M10 17v3.2M14 17v3.2M3.8 10H7M3.8 14H7M17 10h3.2M17 14h3.2"/><rect class="icon-primary" x="10" y="10" width="4" height="4" rx="1"/>`,
    factory: `<path class="icon-secondary" d="M4.5 19.4V8.7l5 3.1V8.7l4.8 3V5.8h5.2v13.6h-15Z"/><path class="icon-stroke" d="M4.5 19.4V8.7l5 3.1V8.7l4.8 3V5.8h5.2v13.6h-15ZM8 15.2h2.1M12.2 15.2h2.1"/><path class="icon-primary" d="M16.2 8.5h1.5v3h-1.5z"/>`,
    shirt: `<path class="icon-secondary" d="M8 5.3 4.6 8.2l2.3 2.9v8.2h10.2v-8.2l2.3-2.9L16 5.3l-2.4 1.3a3.5 3.5 0 0 1-3.2 0L8 5.3Z"/><path class="icon-stroke" d="M8 5.3 4.6 8.2l2.3 2.9v8.2h10.2v-8.2l2.3-2.9L16 5.3l-2.4 1.3a3.5 3.5 0 0 1-3.2 0L8 5.3Z"/><path class="icon-primary icon-primary-stroke" d="M9.2 13.2h5.6"/>`,
    package: `<path class="icon-secondary" d="m12 3.7 7.3 4.1v8.4L12 20.3l-7.3-4.1V7.8L12 3.7Z"/><path class="icon-stroke" d="m12 3.7 7.3 4.1v8.4L12 20.3l-7.3-4.1V7.8L12 3.7ZM4.9 7.9l7.1 4 7.1-4M12 12v8.2"/><path class="icon-primary icon-primary-stroke" d="m8.4 5.7 7.2 4.1"/>`,
    leaf: `<path class="icon-secondary" d="M19.5 4.5C11 4.5 5.8 9.4 5.8 16.3c0 1.9 1.2 3.2 3.1 3.2 6.8 0 10.6-6.4 10.6-15Z"/><path class="icon-stroke" d="M19.5 4.5C11 4.5 5.8 9.4 5.8 16.3c0 1.9 1.2 3.2 3.1 3.2 6.8 0 10.6-6.4 10.6-15ZM6 18.7c2.8-4.4 6-7.1 10.2-8.3"/>`,
    atom: `<ellipse class="icon-secondary" cx="12" cy="12" rx="8.2" ry="3.3"/><ellipse class="icon-stroke" cx="12" cy="12" rx="8.2" ry="3.3"/><ellipse class="icon-stroke" cx="12" cy="12" rx="8.2" ry="3.3" transform="rotate(60 12 12)"/><ellipse class="icon-stroke" cx="12" cy="12" rx="8.2" ry="3.3" transform="rotate(120 12 12)"/><circle class="icon-primary" cx="12" cy="12" r="1.7"/>`,
    "shield-plus": `<path class="icon-secondary" d="M12 3.6 18.7 6v5.7c0 4.2-2.5 7-6.7 8.8-4.2-1.8-6.7-4.6-6.7-8.8V6L12 3.6Z"/><path class="icon-stroke" d="M12 3.6 18.7 6v5.7c0 4.2-2.5 7-6.7 8.8-4.2-1.8-6.7-4.6-6.7-8.8V6L12 3.6Z"/><path class="icon-primary icon-primary-stroke" d="M12 8.4v6M9 11.4h6"/>`,
    waves: `<path class="icon-secondary" d="M4 10c1.3-1.2 2.7-1.2 4 0s2.7 1.2 4 0 2.7-1.2 4 0 2.7 1.2 4 0v6.2c-1.3 1.2-2.7 1.2-4 0s-2.7-1.2-4 0-2.7 1.2-4 0-2.7-1.2-4 0V10Z"/><path class="icon-stroke" d="M4 9.7c1.3-1.2 2.7-1.2 4 0s2.7 1.2 4 0 2.7-1.2 4 0 2.7 1.2 4 0M4 14.3c1.3-1.2 2.7-1.2 4 0s2.7 1.2 4 0 2.7-1.2 4 0 2.7 1.2 4 0"/>`,
    "notice-policy": `<path class="icon-secondary" d="M5.2 4h9l4.6 4.6v11.2H5.2V4Z"/><path class="icon-stroke" d="M5.2 4h9l4.6 4.6v11.2H5.2V4ZM14.2 4v4.6h4.6M8.2 11h7.4M8.2 14h3.8"/><circle class="icon-primary" cx="16.6" cy="16.8" r="3.1"/><path class="icon-cutout" d="M15 18h3.2M15.5 16.4h2.2M16.6 14.8v3.2"/>`,
    "notice-project": `<path class="icon-secondary" d="M4.2 6.2h6.2v5.2H4.2zM13.6 12.6h6.2v5.2h-6.2z"/><path class="icon-stroke" d="M4.2 6.2h6.2v5.2H4.2zM13.6 12.6h6.2v5.2h-6.2zM10.4 8.8h3.2v6.4"/><circle class="icon-primary" cx="7.3" cy="8.8" r="1.5"/><circle class="icon-primary" cx="16.7" cy="15.2" r="1.5"/><path class="icon-primary icon-primary-stroke" d="m14.9 6.7 1.5 1.5 3.1-3.2"/>`,
    "notice-ai": `<path class="icon-secondary" d="M5.5 4h8.3l4.7 4.7v11.1h-13V4Z"/><path class="icon-stroke" d="M5.5 4h8.3l4.7 4.7v11.1h-13V4ZM13.7 4v4.8h4.8M8.4 15.8h5.2"/><path class="icon-primary" d="m12.2 9.2.8 2.3 2.3.8-2.3.8-.8 2.3-.8-2.3-2.3-.8 2.3-.8.8-2.3Z"/><path class="icon-primary" d="m18.5 14.3.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5.5-1.4Z"/>`,
    "notice-system": `<ellipse class="icon-secondary" cx="10.6" cy="6.6" rx="6.1" ry="2.8"/><path class="icon-secondary" d="M4.5 6.6v8.5c0 1.6 2.7 2.8 6.1 2.8s6.1-1.2 6.1-2.8V6.6H4.5Z"/><path class="icon-stroke" d="M16.7 6.6c0 1.6-2.7 2.8-6.1 2.8s-6.1-1.2-6.1-2.8 2.7-2.8 6.1-2.8 6.1 1.2 6.1 2.8ZM4.5 6.6v4.2c0 1.6 2.7 2.8 6.1 2.8M4.5 10.8v4.3c0 1.6 2.7 2.8 6.1 2.8"/><circle class="icon-primary" cx="17.6" cy="16.2" r="3.5"/><path class="icon-cutout" d="M17.6 14.1v2.3l1.5.9"/>`,
    "industry-electronics": `<rect class="icon-secondary" x="6.2" y="6.2" width="11.6" height="11.6" rx="2.4"/><rect class="icon-stroke" x="6.2" y="6.2" width="11.6" height="11.6" rx="2.4"/><path class="icon-stroke" d="M9 3.6v2.6M12 3.6v2.6M15 3.6v2.6M9 17.8v2.6M12 17.8v2.6M15 17.8v2.6M3.6 9h2.6M3.6 12h2.6M3.6 15h2.6M17.8 9h2.6M17.8 12h2.6M17.8 15h2.6"/><rect class="icon-primary" x="9.1" y="9.1" width="5.8" height="5.8" rx="1.3"/><path class="icon-cutout" d="M10.8 12h2.4M12 10.8v2.4"/>`,
    "industry-equipment": `<path class="icon-secondary" d="M5 17.1h14v3.2H5z"/><circle class="icon-secondary" cx="8.1" cy="9.1" r="3.2"/><path class="icon-stroke" d="M5 20.3v-3.2h14v3.2M6.5 17.1v-3.6l2.1-1.5M10.8 10.1l4.1 2.5 2.1-3.7M16.9 8.9l1.8 1M5.2 9.1a2.9 2.9 0 1 1 5.8 0 2.9 2.9 0 0 1-5.8 0Z"/><circle class="icon-primary" cx="8.1" cy="9.1" r="1.2"/><circle class="icon-primary" cx="15" cy="12.6" r="1.2"/>`,
    "industry-petrochemical": `<path class="icon-secondary" d="M7.2 7.2h9.6v8.4a4.8 4.8 0 0 1-9.6 0V7.2Z"/><path class="icon-stroke" d="M7.2 7.2h9.6v8.4a4.8 4.8 0 0 1-9.6 0V7.2ZM9.2 3.7h5.6v3.5M4 10.2h3.2M16.8 11h3.1v5.6M9.1 20.4h5.8"/><path class="icon-primary" d="M12 9.7c1.4 1.6 2.1 2.8 2.1 3.7a2.1 2.1 0 1 1-4.2 0c0-.9.7-2.1 2.1-3.7Z"/>`,
    "industry-textile": `<rect class="icon-secondary" x="4.2" y="5.2" width="15.6" height="13.6" rx="2.2"/><rect class="icon-stroke" x="4.2" y="5.2" width="15.6" height="13.6" rx="2.2"/><path class="icon-stroke" d="M8.1 5.2v13.6M12 5.2v13.6M15.9 5.2v13.6M4.2 9.7h15.6M4.2 14.3h15.6"/><path class="icon-primary icon-primary-stroke" d="M5.4 16.5c2.1-3 4.1-4.5 6.2-4.5s4.2-1.5 6.9-4.5"/>`,
    "industry-food": `<path class="icon-secondary" d="M5.3 7.2h13.4l-1.1 12.1H6.4L5.3 7.2Z"/><path class="icon-stroke" d="M5.3 7.2h13.4l-1.1 12.1H6.4L5.3 7.2ZM4.2 7.2h15.6M8.2 4.3h7.6"/><path class="icon-primary icon-primary-stroke" d="M12 16.8V9.6M12 12.1c-1.8 0-2.7-.8-2.7-2.2 1.8 0 2.7.7 2.7 2.2ZM12 14.6c1.8 0 2.7-.8 2.7-2.2-1.8 0-2.7.7-2.7 2.2Z"/>`,
    "industry-energy": `<path class="icon-secondary" d="M4.3 9h11.9l-1.4 7.1H2.9L4.3 9Z"/><path class="icon-stroke" d="M4.3 9h11.9l-1.4 7.1H2.9L4.3 9ZM8.2 9l-.7 7.1M12.3 9l-.7 7.1M3.6 12.5h11.9M8.9 16.1v3.2M5.8 19.3H12"/><path class="icon-primary icon-primary-stroke" d="m18.7 3.7-3 4.5h2.8l-1.1 4.2 3.7-5.2h-2.8l.4-3.5Z"/>`,
    "industry-materials": `<path class="icon-secondary" d="m12 3.8 7.3 4.1v8.2L12 20.2l-7.3-4.1V7.9L12 3.8Z"/><path class="icon-stroke" d="m12 3.8 7.3 4.1v8.2L12 20.2l-7.3-4.1V7.9L12 3.8ZM12 3.8v8.3M4.7 7.9l7.3 4.2 7.3-4.2M12 12.1v8.1"/><circle class="icon-primary" cx="12" cy="3.8" r="1.6"/><circle class="icon-primary" cx="4.7" cy="7.9" r="1.4"/><circle class="icon-primary" cx="19.3" cy="7.9" r="1.4"/><circle class="icon-primary" cx="12" cy="12.1" r="1.8"/>`,
    "industry-biomedical": `<path class="icon-secondary" d="M8 4.2c0 5.2 8 10.4 8 15.6H8c0-5.2 8-10.4 8-15.6H8Z"/><path class="icon-stroke" d="M8 4.2c0 5.2 8 10.4 8 15.6M16 4.2c0 5.2-8 10.4-8 15.6M9.2 7.2h5.6M9.1 16.8h5.8M10.2 10.4h3.6M10.2 13.6h3.6"/><circle class="icon-primary" cx="18.3" cy="6.1" r="3"/><path class="icon-cutout" d="M18.3 4.6v3M16.8 6.1h3"/>`,
    "industry-marine": `<path class="icon-secondary" d="M3.5 13.3c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0v5.6h-18v-5.6Z"/><path class="icon-stroke" d="M3.5 13.1c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M3.5 17c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M8 9.6l3-3 3.5 2.1 3.2-3.5"/><circle class="icon-primary" cx="8" cy="9.6" r="1.6"/><circle class="icon-primary" cx="11" cy="6.6" r="1.6"/><circle class="icon-primary" cx="14.5" cy="8.7" r="1.6"/><circle class="icon-primary" cx="17.7" cy="5.2" r="1.6"/>`,
    bell: `<path class="icon-secondary" d="M6.8 16.5h10.4l-1.2-1.9v-3.8a4 4 0 0 0-8 0v3.8l-1.2 1.9Z"/><path class="icon-stroke" d="M6.8 16.5h10.4l-1.2-1.9v-3.8a4 4 0 0 0-8 0v3.8l-1.2 1.9Z"/><path class="icon-primary" d="M10 18.1c.5 1 1.1 1.5 2 1.5s1.5-.5 2-1.5h-4Z"/>`,
    "file-text": `<path class="icon-secondary" d="M6.5 3.8h7.2l4.8 4.8v11.6h-12V3.8Z"/><path class="icon-stroke" d="M6.5 3.8h7.2l4.8 4.8v11.6h-12V3.8ZM13.6 3.8v5h4.9"/><path class="icon-primary" d="M9.2 12.4h5.6v1.5H9.2zM9.2 15.4h5.1v1.5H9.2z"/>`,
    star: `<path class="icon-secondary" d="m12 4.2 2.2 4.7 5.1.7-3.7 3.7.9 5.1L12 16l-4.5 2.4.9-5.1-3.7-3.7 5.1-.7L12 4.2Z"/><path class="icon-stroke" d="m12 4.2 2.2 4.7 5.1.7-3.7 3.7.9 5.1L12 16l-4.5 2.4.9-5.1-3.7-3.7 5.1-.7L12 4.2Z"/>`,
    "sliders-horizontal": `<path class="icon-secondary" d="M11.2 5.2h4v4h-4zM8.8 14.8h4v4h-4z"/><path class="icon-stroke" d="M4 7.2h7.2M15.3 7.2H20M4 16.8h4.7M12.8 16.8H20"/><circle class="icon-primary" cx="13.2" cy="7.2" r="2"/><circle class="icon-primary" cx="10.8" cy="16.8" r="2"/>`
  };

  const filledIcons = {
    sparkles: `<path class="icon-primary" d="M12 3.2 13.7 9l5.1 1.5-5.1 1.5L12 17.8l-1.7-5.8-5.1-1.5 5.1-1.5L12 3.2Z"/><path class="icon-primary" d="m18.4 15 .8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8.8-2.4Z"/>`,
    home: `<path class="icon-primary" d="m3.5 10.4 8.5-7 8.5 7v9.1h-5.7v-5.4H9.2v5.4H3.5v-9.1Z"/><path class="icon-cutout" d="M10.7 19.5v-3.9h2.6v3.9"/>`,
    store: `<path class="icon-primary" d="M4.3 9.2 5.7 4h12.6l1.4 5.2c-.2 1.6-1.4 2.6-3 2.6-1 0-1.9-.4-2.5-1.1-.6.7-1.4 1.1-2.4 1.1s-1.8-.4-2.4-1.1c-.6.7-1.5 1.1-2.5 1.1-1.5 0-2.4-1-2.6-2.6ZM5.8 12.5h12.4v7.2H5.8v-7.2Z"/><path class="icon-cutout" d="M9.5 15h5v4.7h-5z"/>`,
    hexagon: `<path class="icon-primary" d="m12 2.8 8.2 4.7v9.4L12 21.6l-8.2-4.7V7.5L12 2.8Z"/><path class="icon-cutout" d="m8.4 12 2.3 2.4 5-5.2"/>`,
    "user-round": `<circle class="icon-primary" cx="12" cy="8.1" r="4.2"/><path class="icon-primary" d="M4.3 20.2c.8-4.2 3.4-6.4 7.7-6.4s6.9 2.2 7.7 6.4H4.3Z"/>`
  };

  function icon(name, size = 19, options = {}) {
    const config = typeof options === "string" ? { variant: options } : options;
    const variant = config.variant || "outline";
    const body = variant === "filled"
      ? (filledIcons[name] || outlineIcons[name])
      : variant === "duotone"
        ? (duotoneIcons[name] || outlineIcons[name])
        : outlineIcons[name];
    const isMissing = !body;
    const safeBody = body || outlineIcons.circle;
    const className = `pro-svg pro-icon pro-icon--${variant}${config.className ? ` ${config.className}` : ""}`;
    const styleAttr = config.style ? ` style="${config.style}"` : "";
    return `<svg class="${className}" data-icon="${name}"${isMissing ? ` data-icon-missing="true"` : ""}${styleAttr} width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${safeBody}</svg>`;
  }

  const pcIcons = {
    policy: `<path class="pc-main" d="M6.2 3.6h8.1l4.5 4.5v11.3a1.6 1.6 0 0 1-1.6 1.6H6.2a1.6 1.6 0 0 1-1.6-1.6V5.2a1.6 1.6 0 0 1 1.6-1.6Z"/><path class="pc-soft" d="M14.3 3.9v4.2h4.3Z"/><path class="pc-line" d="M7.6 10.4h5.4M7.6 13.4h3.4"/><circle class="pc-accent" cx="16.9" cy="16.9" r="3.5"/><path d="m15.4 16.9 1.1 1.1 2-2.1" stroke="#FFFFFF" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    project: `<path class="pc-accent" d="M5.4 10.2C8.7 9.7 12.3 8 15.2 5.4" fill="none" stroke-width="1.9"/><path class="pc-accent" d="m12.7 4.8 3.7-.4-.4 3.7" fill="none" stroke-width="1.9"/><rect class="pc-main" x="4.2" y="13.4" width="3.4" height="6.6" rx="1.3"/><rect class="pc-main" x="10.3" y="10.4" width="3.4" height="9.6" rx="1.3"/><rect class="pc-main" x="16.4" y="12.2" width="3.4" height="7.8" rx="1.3"/>`,
    ai: `<path class="pc-stroke" d="M8.9 10.7 6.8 8.6M13.9 11l2.2-2.4M13.4 14.3l2.4 1.9"/><circle class="pc-soft" cx="5.7" cy="7.2" r="2.3"/><circle class="pc-accent" cx="17.5" cy="7" r="2"/><circle class="pc-main" cx="17" cy="17.3" r="2.6"/><circle class="pc-main" cx="11.4" cy="12.4" r="3.6"/>`,
    system: `<path class="pc-main" d="M12 3.4c-3.1 0-5.2 2.3-5.2 5.4v3.5l-1.5 2.6c-.3.6.1 1.3.8 1.3h11.8c.7 0 1.1-.7.8-1.3l-1.5-2.6V8.8c0-3.1-2.1-5.4-5.2-5.4Z"/><path class="pc-main" d="M9.8 18.3a2.3 2.3 0 0 0 4.4 0Z"/><circle class="pc-accent" cx="17.7" cy="5.8" r="2.3"/>`,
    radar: `<circle class="pc-line" cx="12" cy="12" r="8.6" stroke-dasharray="3.2 2.8"/><circle class="pc-line" cx="12" cy="12" r="4.9"/><path class="pc-main" d="M12 12V4.2a7.8 7.8 0 0 1 6.5 3.5Z" opacity="0.92"/><circle class="pc-main" cx="12" cy="12" r="1.9"/><circle class="pc-accent" cx="16.6" cy="7.4" r="1.5"/>`,
    gem: `<path class="pc-main" d="M6 3.8h8l4.4 4.4v10.2a1.7 1.7 0 0 1-1.7 1.7H6a1.7 1.7 0 0 1-1.7-1.7V5.5A1.7 1.7 0 0 1 6 3.8Z"/><path class="pc-soft" d="M14 4.1v4.1h4.2Z"/><path class="pc-line" d="M8 10.6h6.2M8 13.6h3.8"/><circle class="pc-accent" cx="16.9" cy="16.9" r="3.6"/><path fill="#FFFFFF" d="m16.9 14.8 2 2.1-2 2.2-2-2.2 2-2.1Z"/>`,
    subsidy: `<path class="pc-main" d="M6 3.8h8l4.4 4.4v10.2a1.7 1.7 0 0 1-1.7 1.7H6a1.7 1.7 0 0 1-1.7-1.7V5.5A1.7 1.7 0 0 1 6 3.8Z"/><path class="pc-soft" d="M14 4.1v4.1h4.2Z"/><path class="pc-line" d="M8 10.6h6.2M8 13.6h3.8"/><circle class="pc-accent" cx="16.9" cy="16.9" r="3.6"/><path d="M15.6 15.2l1.3 1.6 1.3-1.6M16.9 16.8v2.5M15.9 17.9h2" stroke="#FFFFFF" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    report: `<path class="pc-main" d="M6 3.8h8l4.4 4.4v10.2a1.7 1.7 0 0 1-1.7 1.7H6a1.7 1.7 0 0 1-1.7-1.7V5.5A1.7 1.7 0 0 1 6 3.8Z"/><path class="pc-soft" d="M14 4.1v4.1h4.2Z"/><path class="pc-line" d="M8 10.6h6.2M8 13.6h3.8"/><circle class="pc-accent" cx="16.9" cy="16.9" r="3.6"/><path fill="#FFFFFF" d="m16.9 14.6.8 1.7 1.8.6-1.8.7-.8 1.7-.8-1.7-1.8-.7 1.8-.6.8-1.7Z"/>`,
    dTech: `<path class="pc-main" d="M8.6 4.4H6.9a1.8 1.8 0 0 0-1.8 1.8v11.6a1.8 1.8 0 0 0 1.8 1.8h10.2a1.8 1.8 0 0 0 1.8-1.8V6.2a1.8 1.8 0 0 0-1.8-1.8h-1.7"/><rect class="pc-soft" x="8.5" y="2.8" width="7" height="3.1" rx="1.3"/><path class="pc-line" d="M8.3 10.6h7.4M8.3 13.8h4.9"/><circle class="pc-accent" cx="16.6" cy="16.9" r="1.6"/>`,
    dRecruit: `<rect class="pc-main" x="3.8" y="7.8" width="16.4" height="11.6" rx="2"/><path class="pc-soft" d="M9.1 7.8V6a1.9 1.9 0 0 1 1.9-1.9h2A1.9 1.9 0 0 1 14.9 6v1.8h-2.1V6.1h-1.6v1.7Z"/><path class="pc-line" d="M3.8 12.4h16.4" opacity="0.6"/><circle class="pc-accent" cx="18.3" cy="5.5" r="1.7"/>`,
    dIndustry: `<path class="pc-main" d="m12 4.4 9.2 4.5-9.2 4.5-9.2-4.5Z"/><path class="pc-soft" d="M6.3 11.6v3.9c0 1.6 2.6 2.9 5.7 2.9s5.7-1.3 5.7-2.9v-3.9L12 14.3Z"/><path class="pc-line" d="M20.4 9.7v4.8"/><circle class="pc-accent" cx="20.4" cy="16.4" r="1.4"/>`,
    dTalent: `<circle class="pc-main" cx="11.6" cy="7.9" r="3.9"/><path class="pc-main" d="M4.7 19.2a6.9 6.9 0 0 1 13.8 0 .9.9 0 0 1-.9.9H5.6a.9.9 0 0 1-.9-.9Z"/><circle class="pc-accent" cx="18.5" cy="5.4" r="1.7"/>`,
    dAchievement: `<path class="pc-main" d="M9.7 3.5h4.6v5.2l4.4 8.7a2 2 0 0 1-1.8 2.9H7.1a2 2 0 0 1-1.8-2.9l4.4-8.7Z"/><path class="pc-soft" d="M7.4 14h9.2l1.5 3a1.4 1.4 0 0 1-1.3 2H7.2a1.4 1.4 0 0 1-1.3-2Z"/><circle class="pc-accent" cx="10.4" cy="16.3" r="1.2"/><circle class="pc-accent" cx="13.9" cy="17.4" r=".9"/>`,
    dEquipment: `<path class="pc-main" d="M12 3.1l8.3 4.5v8.8L12 20.9l-8.3-4.5V7.6Z"/><path class="pc-soft" d="M12 3.1 3.7 7.6 12 12.1l8.3-4.5Z"/><path class="pc-line" d="M12 12.1v8.8" opacity="0.6"/><circle class="pc-accent" cx="18.9" cy="5.2" r="1.7"/>`,
    dFunds: `<circle class="pc-main" cx="12" cy="12.2" r="8.6"/><path class="pc-line" d="m9.3 8.2 2.7 3.4 2.7-3.4M12 11.6v4.8M10 13.1h4M10 15h4"/><circle class="pc-accent" cx="19" cy="5" r="1.7"/>`,
    dMarket: `<path class="pc-line" d="M4.6 17.6l5.6-6.3 3.3 2.9 5.8-6.7" style="stroke-width:2"/><path class="pc-line" d="m15.5 7.2 4-.3-.3 4" style="stroke-width:2"/><rect class="pc-main" x="4.4" y="18.6" width="15.2" height="2.5" rx="1.25"/><circle class="pc-accent" cx="19.6" cy="5.4" r="1.5"/>`
  };

  function pcIcon(name, size = 22) {
    return `<svg class="pc-svg" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${pcIcons[name] || pcIcons.system}</svg>`;
  }

  function refIcon(image, size, label) {
    const base = `${getRoot()}assets/img/icons-ref/ic-${image}`;
    return `<img class="ref-icon" src="${base}.png" srcset="${base}.png 1x, ${base}@2x.png 2x, ${base}@3x.png 3x" width="${size}" height="${size}" alt="" aria-hidden="true" data-icon="${label || image}" draggable="false">`;
  }

  function kingkongIcon(image, iconName) {
    const base = `${getRoot()}assets/img/kingkong/${image}`;
    return `<img class="scenario-item__img" src="${base}.png" srcset="${base}.png 1x, ${base}@2x.png 2x, ${base}@3x.png 3x" width="54" height="54" alt="" aria-hidden="true" data-icon="${iconName}" draggable="false">`;
  }

  function activeIndustry() {
    const state = safeReadState();
    if (!state) return null;
    const industry = store.getParam("industry") || state.selectedIndustry;
    return data.industries.find((item) => item.name === industry) || data.industries[0];
  }

  function section(title, subtitle, body, action = "", headClass = "") {
    return `
      <section class="section">
        <div class="section-head${headClass ? ` ${headClass}` : ""}">
          <div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ""}</div>
          ${action}
        </div>
        ${body}
      </section>
    `;
  }

  function heroBrand(title = "科创智链", subtitle = "福建省科技资源研判平台", action = "") {
    return `
      <div class="hero-head home-hero">
        <div class="home-hero__row">
          <div class="home-hero__avatar">
            <img class="brand-logo" src="${getRoot()}assets/img/logo.png" alt="" aria-hidden="true">
          </div>
          <div class="home-hero__copy">
            <h1>${title}${action}</h1>
            <p>${subtitle}</p>
          </div>
        </div>
      </div>
    `;
  }

  function pageHead(title, subtitle, backRoute = "home", action = "", extra = "", headClass = "") {
    const fallback = routes[backRoute] ? href(backRoute) : href("home");
    return `
      <div class="hero-head compact${headClass ? ` ${headClass}` : ""}">
        <div class="page-title">
          <a class="back-btn" href="${fallback}" data-action="go-back" aria-label="返回上一页">${icon("chevron-left", 21)}</a>
          <div><h1>${title}</h1><p>${subtitle}</p></div>
          ${action || ""}
        </div>
        ${extra || ""}
      </div>
    `;
  }

  const TAB_PAGE_TITLES = {
    newHome: "企业服务首页 · 科创智链AI",
    home: "首页总览 · 科创智链AI",
    market: "找服务 · 科创智链AI",
    agent: "AI智能体 · 科创智链AI",
    mine: "我的工作台 · 科创智链AI"
  };

  const TAB_SLOT_INDEX = { newHome: 0, home: 0, market: 1, agent: 2, mine: 3 };

  function resolveTabItems(active) {
    let homeMode = "new";
    try {
      homeMode = window.localStorage.getItem("kz-home-mode") || (active === "home" ? "classic" : "new");
    } catch (_) {
      homeMode = active === "home" ? "classic" : "new";
    }
    const isClassic = homeMode === "classic";
    const homeRoute = isClassic ? "home" : "newHome";
    const isHomeActive = active === "home" || active === "newHome";
    return [
      [homeRoute, isClassic ? "产业总览" : "首页", "home", "homeSlot", isHomeActive],
      ["market", "供需市场", "store", "market", active === "market"],
      ["agent", isClassic ? "AI研判" : "AI智能体", "hexagon", "agent", active === "agent"],
      ["mine", "我的工作台", "user-round", "mine", active === "mine"]
    ];
  }

  function bottomTabs(active) {
    const tabs = resolveTabItems(active);
    return `
      <nav class="bottom-tabs" aria-label="主导航">
        ${tabs.map(([route, label, iconName, , isActive], idx) => `
          <a class="tab ${isActive ? "active" : ""}" href="${href(route)}" data-action="switch-tab" data-tab-page="${route}" data-tab-index="${idx}" aria-current="${isActive ? "page" : "false"}">
            <span class="tab-icon">${icon(iconName, 26, "filled")}</span><span class="tab-label" style="font-size:11px;">${label}</span>
          </a>
        `).join("")}
      </nav>
    `;
  }

  function taskCard(route, title, desc, iconName, warning = false, image = "") {
    const isAction = route === "expertSearchAction";
    const hrefAttr = isAction ? "#" : href(route);
    const actionAttr = isAction ? `data-action="nav-expert-search"` : "";

    return `
      <a class="task-card ${warning ? "warning" : ""}" href="${hrefAttr}" ${actionAttr}>
        <span class="task-icon${image ? " task-icon--bmp" : ""}">${image ? refIcon(image, 44) : icon(iconName, 25, "duotone")}</span>
        <b>${title}</b>
        <span>${desc}</span>
      </a>
    `;
  }

  function sectionLink(label, route, params = {}) {
    return `<a class="section-link" href="${href(route, params)}">${label}${icon("chevron-right", 15)}</a>`;
  }

  function row({ iconText = "", iconName = "", iconVariant = "outline", iconSize = 16, iconTone = "", avatarUrl = "", avatarAlt = "", rowClass = "", tone = "", title, meta = "", desc = "", route = "", routeParams = {}, action = "", status = "", statusTone = "", badge = "", btnText = "", entityId = "", tagsHtml = "" }) {
    const rowClasses = `row${rowClass ? ` ${rowClass}` : ""}`;
    const start = route ? `<a class="${rowClasses}" href="${href(route, routeParams)}">` : (action ? `<button class="${rowClasses}" type="button" ${action} ${entityId ? `data-entity-id="${entityId}"` : ""}>` : `<div class="${rowClasses}" style="cursor: default; pointer-events: none;">`);
    const end = route ? "</a>" : (action ? "</button>" : "</div>");
    const rightContent = btnText ? `<span class="ghost-btn row-btn" style="pointer-events: none;">${btnText}</span>` : (status ? `<span class="status ${statusTone || tone}">${status}</span>` : (route || action ? icon("chevron-right", 18) : ""));
    const middle = tagsHtml
      ? `<span class="row-tags">${tagsHtml}</span>`
      : (meta ? `<span>${meta}</span>` : "");
    const fallbackIcon = iconName ? icon(iconName, iconSize, iconVariant) : iconText;
    const iconSlot = avatarUrl
      ? `<span class="row-icon row-icon-avatar ${iconTone || tone}" style="overflow:hidden; padding:0;"><img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(avatarAlt || title)}" loading="lazy" style="width:100%; height:100%; object-fit:cover; object-position:center 16%; display:block;" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='inline-flex';"><span style="display:none; width:100%; height:100%; align-items:center; justify-content:center;">${fallbackIcon}</span></span>`
      : `<span class="row-icon ${iconTone || tone}">${fallbackIcon}</span>`;
    return `
      ${start}
        ${iconSlot}
        <span class="row-copy"><b><span class="row-title-text">${title}</span>${badge ? `<span class="status ${tone}">${badge}</span>` : ""}</b>${middle}${desc ? `<small>${desc}</small>` : ""}</span>
        ${rightContent}
      ${end}
    `;
  }

  function rows(items) {
    return `<div class="list">${items.join("")}</div>`;
  }

  function chips(items, active, action = "switch-industry") {
    return `<div class="chip-row">${items.map((item) => `
      <button class="chip ${item === active ? "active" : ""}" type="button" data-action="${action}" data-value="${item}">${item}</button>
    `).join("")}</div>`;
  }

  function industryGrid(active) {
    return `<div class="industry-grid">${data.industries.map((item) => `
      <button class="industry-item ${item.name === active ? "active" : ""}" type="button" data-action="switch-industry" data-value="${item.name}">
        <span class="industry-glyph">${refIcon(industryIcon(item.name).replace("industry-", "ind-"), 44)}</span><span>${item.name}</span>
      </button>
    `).join("")}</div>`;
  }

  function industryIcon(name) {
    const map = {
      "电子信息": "industry-electronics",
      "先进装备制造": "industry-equipment",
      "石油化工": "industry-petrochemical",
      "现代纺织服装": "industry-textile",
      "食品加工": "industry-food",
      "新能源": "industry-energy",
      "新材料": "industry-materials",
      "生物医药": "industry-biomedical",
      "海洋高新": "industry-marine"
    };
    return map[name] || "circle";
  }

  function notificationVisual(notice) {
    const visuals = {
      "政策提醒": { iconName: "notice-policy", iconTone: "notice-policy" },
      "项目动态": { iconName: "notice-project", iconTone: "notice-project" },
      "AI 任务": { iconName: "notice-ai", iconTone: "notice-ai" },
      "系统通知": { iconName: "notice-system", iconTone: "notice-system" }
    };
    return visuals[notice.type] || visuals["系统通知"];
  }

  function bentoMetrics(items) {
    return `<div class="bento-metrics">
      ${items.map((item, i) => `
        <div class="bento-cell ${i === 0 ? 'primary' : 'sub'}">
          ${i === 0 ? '<div class="bento-glow"></div>' : ''}
          <div style="display:flex; justify-content:space-between; align-items:flex-end;">
            <span class="bento-label">${item.label}</span>
            <small class="bento-detail">${item.detail}</small>
          </div>
          <b class="bento-value">${item.value}</b>
        </div>
      `).join("")}
    </div>`;
  }

  function homeMetrics(items) {
    return `<div class="hm-grid">
      ${items.map((item) => `
        <div class="hm-card">
          <span class="hm-card__label">${escapeHtml(item.label)}</span>
          <b class="hm-card__value">${escapeHtml(item.value)}</b>
          <span class="hm-card__foot">
            <small class="hm-card__detail">${escapeHtml(item.detail)}</small>
            <span class="hm-card__art" aria-hidden="true">${refIcon(item.image, 44)}</span>
          </span>
        </div>
      `).join("")}
    </div>`;
  }

  function portalGrid(items) {
    return `<div class="portal-grid">${items.map((item) => {
      return `
      <a class="portal-item ${item.highlight ? "highlight" : ""}" href="${href(item.route)}">
        <div class="portal-icon">
          ${refIcon(item.iconName, 44)}
        </div>
        <span>${item.title}</span>
      </a>
      `;
    }).join("")}</div>`;
  }

  function achievementRadarChart(achievement) {
    // 通用雷达图 SVG 生成函数
    function generateRadarChartSVG(dimensionsWithValues) {
      const size = 280;
      const center = size / 2;
      const maxRadius = 100;
      const levels = 5;
      const angleStep = (Math.PI * 2) / dimensionsWithValues.length;

      function getPoint(index, value, radius) {
        const angle = angleStep * index - Math.PI / 2;
        const r = (value / 100) * radius;
        return {
          x: center + r * Math.cos(angle),
          y: center + r * Math.sin(angle)
        };
      }

      let gridPaths = '';
      for (let i = 1; i <= levels; i++) {
        const r = (maxRadius / levels) * i;
        const points = dimensionsWithValues.map((_, idx) => {
          const p = getPoint(idx, 100, r);
          return `${p.x},${p.y}`;
        }).join(' ');
        gridPaths += `<polygon points="${points}" fill="none" stroke="#E5E8EF" stroke-width="1"/>`;
      }

      let axisLines = '';
      dimensionsWithValues.forEach((_, idx) => {
        const p = getPoint(idx, 100, maxRadius);
        axisLines += `<line x1="${center}" y1="${center}" x2="${p.x}" y2="${p.y}" stroke="#E5E8EF" stroke-width="1"/>`;
      });

      const dataPoints = dimensionsWithValues.map((dim, idx) => {
        const p = getPoint(idx, dim.value, maxRadius);
        return `${p.x},${p.y}`;
      }).join(' ');

      let labels = '';
      dimensionsWithValues.forEach((dim, idx) => {
        const p = getPoint(idx, 100, maxRadius + 25);
        labels += `
          <text x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="middle" fill="#4E5969" font-size="12" font-weight="500">
            ${dim.label}
          </text>
          <text x="${p.x}" y="${p.y + 14}" text-anchor="middle" dominant-baseline="middle" fill="#4A8DFF" font-size="14" font-weight="700">
            ${dim.value}
          </text>
        `;
      });

      return `
        <div class="work-panel" style="padding: 20px; display: flex; flex-direction: column; align-items: center;">
          <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="max-width: 100%;">
            ${gridPaths}
            ${axisLines}
            <polygon points="${dataPoints}" fill="rgba(14, 165, 233, 0.2)" stroke="#4A8DFF" stroke-width="2"/>
            ${dimensionsWithValues.map((dim, idx) => {
              const p = getPoint(idx, dim.value, maxRadius);
              return `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#4A8DFF"/>`;
            }).join('')}
            ${labels}
          </svg>
        </div>
      `;
    }

    // 如果是 data.projects 或 data.achievements，直接使用 radar 数据
    const rawProject = achievement._rawProject;
    const rawAchievement = achievement._rawAchievement;

    // 优先使用原始数据的 radar（五维匹配分析）
    if (rawProject && rawProject.radar && rawProject.radar.length === 5) {
      return generateRadarChartSVG(
        [
          { label: "技术领域匹配度", key: "tech", value: rawProject.radar[0] },
          { label: "产业链契合度", key: "chain", value: rawProject.radar[1] },
          { label: "成果成熟度", key: "maturity", value: rawProject.radar[2] },
          { label: "团队实力", key: "team", value: rawProject.radar[3] },
          { label: "政策导向匹配", key: "policy", value: rawProject.radar[4] }
        ]
      );
    }

    if (rawAchievement && rawAchievement.radar && rawAchievement.radar.length === 5) {
      return generateRadarChartSVG(
        [
          { label: "技术领域匹配度", key: "tech", value: rawAchievement.radar[0] },
          { label: "产业链契合度", key: "chain", value: rawAchievement.radar[1] },
          { label: "成果成熟度", key: "maturity", value: rawAchievement.radar[2] },
          { label: "团队实力", key: "team", value: rawAchievement.radar[3] },
          { label: "政策导向匹配", key: "policy", value: rawAchievement.radar[4] }
        ]
      );
    }

    // 基于成果数据计算评估维度分数
    const dimensions = [
      { label: "技术成熟度", key: "maturity", max: 100 },
      { label: "创新程度", key: "innovation", max: 100 },
      { label: "应用价值", key: "application", max: 100 },
      { label: "市场潜力", key: "market", max: 100 },
      { label: "转化可行性", key: "feasibility", max: 100 }
    ];

    // 计算评分（基于成果完整度和字段内容）
    function calculateScore(achievement) {
      const scores = {};

      // 技术成熟度：基于成果类型和完成情况
      let maturity = 60;
      if (achievement.fields?.achievementType?.value) maturity += 15;
      if (achievement.fields?.completionDate?.value) maturity += 15;
      if (achievement.summary && achievement.summary.length > 100) maturity += 10;
      scores.maturity = Math.min(maturity, 100);

      // 创新程度：基于获奖情况和专利数量
      let innovation = 65;
      if (achievement.fields?.awards?.values?.length > 0) innovation += 20;
      if (achievement.fields?.patents?.values?.length > 0) innovation += 15;
      scores.innovation = Math.min(innovation, 100);

      // 应用价值：基于应用领域和实际案例
      let application = 70;
      if (achievement.fields?.applicationFields?.values?.length > 0) application += 15;
      if (achievement.fields?.applications?.value) application += 15;
      scores.application = Math.min(application, 100);

      // 市场潜力：基于合作单位和推广情况
      let market = 65;
      if (achievement.fields?.cooperationUnits?.values?.length > 0) market += 20;
      if (achievement.fields?.promotionApplication?.value) market += 15;
      scores.market = Math.min(market, 100);

      // 转化可行性：基于成果水平和技术就绪度
      let feasibility = 70;
      if (achievement.fields?.achievementLevel?.value) feasibility += 15;
      if (achievement.fields?.technologyReadinessLevel?.value) feasibility += 15;
      scores.feasibility = Math.min(feasibility, 100);

      return scores;
    }

    const scores = calculateScore(achievement);

    // 生成 SVG 雷达图
    const size = 280;
    const center = size / 2;
    const maxRadius = 100;
    const levels = 5;
    const angleStep = (Math.PI * 2) / dimensions.length;

    // 计算多边形点
    function getPoint(index, value, radius) {
      const angle = angleStep * index - Math.PI / 2;
      const r = (value / 100) * radius;
      return {
        x: center + r * Math.cos(angle),
        y: center + r * Math.sin(angle)
      };
    }

    // 生成背景网格
    let gridPaths = '';
    for (let i = 1; i <= levels; i++) {
      const r = (maxRadius / levels) * i;
      const points = dimensions.map((_, idx) => {
        const p = getPoint(idx, 100, r);
        return `${p.x},${p.y}`;
      }).join(' ');
      gridPaths += `<polygon points="${points}" fill="none" stroke="#E5E8EF" stroke-width="1"/>`;
    }

    // 生成轴线
    let axisLines = '';
    dimensions.forEach((_, idx) => {
      const p = getPoint(idx, 100, maxRadius);
      axisLines += `<line x1="${center}" y1="${center}" x2="${p.x}" y2="${p.y}" stroke="#E5E8EF" stroke-width="1"/>`;
    });

    // 生成数据多边形
    const dataPoints = dimensions.map((dim, idx) => {
      const p = getPoint(idx, scores[dim.key], maxRadius);
      return `${p.x},${p.y}`;
    }).join(' ');

    // 生成标签
    let labels = '';
    dimensions.forEach((dim, idx) => {
      const p = getPoint(idx, 100, maxRadius + 25);
      const score = scores[dim.key];
      labels += `
        <text x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="middle" fill="#4E5969" font-size="12" font-weight="500">
          ${dim.label}
        </text>
        <text x="${p.x}" y="${p.y + 14}" text-anchor="middle" dominant-baseline="middle" fill="#4A8DFF" font-size="14" font-weight="700">
          ${score}
        </text>
      `;
    });

    return `
      <div class="work-panel" style="padding: 20px; display: flex; flex-direction: column; align-items: center;">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="max-width: 100%;">
          ${gridPaths}
          ${axisLines}
          <polygon points="${dataPoints}" fill="rgba(14, 165, 233, 0.2)" stroke="#4A8DFF" stroke-width="2"/>
          ${dimensions.map((dim, idx) => {
            const p = getPoint(idx, scores[dim.key], maxRadius);
            return `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#4A8DFF"/>`;
          }).join('')}
          ${labels}
        </svg>
        <div style="margin-top: 20px; width: 100%; display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; max-width: 300px;">
          ${dimensions.map(dim => `
            <div style="display: flex; align-items: center; gap: 8px;">
              <div style="width: 8px; height: 8px; background: #4A8DFF; border-radius: 2px;"></div>
              <span style="font-size: 11px; color: #86909C;">${dim.label}: <strong style="color: #4A8DFF;">${scores[dim.key]}</strong></span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function metrics(items) {
    return `<div class="metric-grid">${items.map((item) => `
      <div class="metric"><span>${item.label}</span><b>${item.value}</b><small>${item.detail}</small></div>
    `).join("")}</div>`;
  }

  function miniChart(values) {
    const labels = ["企业", "项目", "成果", "人才", "机构", "政策"];
    return `
      <div class="mini-chart" role="img" aria-label="结构与规模柱状图">
        <div class="chart-axis"><span>100</span><span>50</span><span>0</span></div>
        <div class="chart-bars">
          ${values.map((value, index) => `
            <span class="mini-bar series-${index + 1}" style="--value:${value};height:${value}%">
              <i>${value}</i><em>${labels[index] || "指标"}</em>
            </span>
          `).join("")}
        </div>
      </div>
    `;
  }

  function bars(items) {
    return `<div class="bars">${items.map((item) => `
      <div class="bar-row" style="--value:${item.value}">
        <span>${item.name}</span>
        <div class="progress-line"><i style="width:${item.value}%"></i></div>
        <b>${item.value}</b>
      </div>
    `).join("")}</div>`;
  }

  function spiderChart(dimensions) {
    const size = 300;
    const cx = 150, cy = 150;
    const r = 95;
    const n = dimensions.length;
    const step = (2 * Math.PI) / n;
    function pt(i, ratio) {
      const a = -Math.PI / 2 + i * step;
      return [cx + r * ratio * Math.cos(a), cy + r * ratio * Math.sin(a)];
    }
    function poly(ratio, cls) {
      return `<polygon points="${dimensions.map((_, i) => pt(i, ratio).map(v => v.toFixed(1)).join(",")).join(" ")}" class="${cls}"/>`;
    }
    const levels = [0.2, 0.4, 0.6, 0.8, 1.0];
    const grid = levels.map(l => poly(l, "spider-grid")).join("");
    const axes = dimensions.map((_, i) => {
      const [x, y] = pt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="spider-axis"/>`;
    }).join("");
    const dataPts = dimensions.map((d, i) => pt(i, d.value / 100).map(v => v.toFixed(1)).join(",")).join(" ");
    const dots = dimensions.map((d, i) => {
      const [x, y] = pt(i, d.value / 100);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="var(--brand-primary)" stroke="#fff" stroke-width="2"/>`;
    }).join("");
    const labels = dimensions.map((d, i) => {
      const [x, y] = pt(i, 1.26);
      const anchor = Math.abs(x - cx) < 10 ? "middle" : x < cx ? "end" : "start";
      const dy = y < cy - r * 0.5 ? -8 : y > cy + r * 0.5 ? 14 : 2;
      return `<text x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" dominant-baseline="central" class="spider-label">${d.name}</text>
              <text x="${x.toFixed(1)}" y="${(y + dy + 15).toFixed(1)}" text-anchor="${anchor}" dominant-baseline="central" class="spider-value">${d.value}</text>`;
    }).join("");
    return `<div class="spider-chart-wrap"><svg viewBox="-40 -6 ${size + 80} ${size + 32}" class="spider-chart">${grid}${axes}<polygon points="${dataPts}" class="spider-data"/>${dots}${labels}</svg></div>`;
  }

  // 采集流水线为教师和成果生成了同一套 industry 标签（derived[].taxonomy === "industry"）。
  // 九宫格分区直接复用它，而不是自造关键词表：这样每格都有真实数量，且与
  // data/collected/indexes.json 的 entitiesByIndustryTag 保持一致。
  // 产业标签取自采集流水线的 derived.taxonomy === "industry"，是数据里真实存在的
  // 唯一分区口径（共 10 个）。固定顺序，保证找成果与找专家两页口径一致。
  const INDUSTRY_TAGS = [
    "电子信息", "环境生态", "经济管理", "化学化工", "生物医药",
    "新材料", "土木建筑", "农业食品", "先进制造", "新能源"
  ];

  function industryTagsOf(record) {
    if (!record || !Array.isArray(record.derived)) return [];
    return record.derived
      .filter((item) => item && item.taxonomy === "industry" && item.value)
      .map((item) => item.value);
  }

  function hasIndustryTag(record, tag) {
    if (!tag) return true;
    return industryTagsOf(record).indexOf(tag) !== -1;
  }

  // 产出下拉选项：首项为「全部」，其余按固定顺序并带该标签下的真实数量。
  // 数量为 0 的标签不列出，避免选了没结果。
  function industryTagOptions(records, allLabel) {
    const list = Array.isArray(records) ? records : [];
    const options = [{ key: "", label: allLabel, count: list.length }];
    INDUSTRY_TAGS.forEach((tag) => {
      const count = list.filter((record) => hasIndustryTag(record, tag)).length;
      if (count > 0) options.push({ key: tag, label: tag, count });
    });
    return options;
  }

  // 筛选菜单保留隐藏的 select 同步现有状态逻辑，视觉层使用自定义菜单控制间距和边界。
  function filterSelect(id, caption, actionName, options, activeValue) {
    const optionList = Array.isArray(options) ? options : [];
    const activeOption = optionList.find((option) => option.key === activeValue) || optionList[0] || { key: "", label: "" };
    const optionText = (option) => `${escapeHtml(option.label)}${Number.isFinite(option.count) ? `（${option.count}）` : ""}`;

    return `
      <div class="filter-select" data-filter-select>
        <select id="${escapeHtml(id)}" data-action="${escapeHtml(actionName)}" aria-label="${escapeHtml(caption)}" tabindex="-1" aria-hidden="true">
          ${optionList.map((option) => `<option value="${escapeHtml(option.key)}"${option.key === activeOption.key ? " selected" : ""}>${optionText(option)}</option>`).join("")}
        </select>
        <button class="filter-select-trigger" type="button" data-filter-select-toggle="${escapeHtml(id)}" aria-haspopup="listbox" aria-expanded="false" aria-controls="${escapeHtml(id)}Menu" aria-label="${escapeHtml(caption)}筛选">
          <span class="filter-select-value">${optionText(activeOption)}</span>
          <span class="filter-select-arrow" aria-hidden="true"></span>
        </button>
        <div class="filter-select-menu" id="${escapeHtml(id)}Menu" role="listbox" aria-label="${escapeHtml(caption)}">
          ${optionList.map((option) => `<button class="filter-select-option${option.key === activeOption.key ? " is-selected" : ""}" type="button" role="option" aria-selected="${option.key === activeOption.key}" data-filter-select-option data-filter-select-id="${escapeHtml(id)}" data-filter-value="${escapeHtml(option.key)}" title="${optionText(option)}"><span>${optionText(option)}</span></button>`).join("")}
        </div>
      </div>
    `;
  }

  function heatMap() {
    return `<div class="heat-grid">${data.regions.map((item) => {
      let statusClass = "low";
      if (item.value >= 80) statusClass = "high";
      else if (item.value >= 60) statusClass = "stable";
      return `
      <button class="heat ${statusClass}" type="button" style="--heat:${item.value / 100}" data-action="apply-region" data-value="${item.name}">
        <span class="heat-head"><b>${item.name}</b><em>${item.value >= 80 ? "高" : item.value >= 60 ? "稳" : "低"}</em></span>
        <strong>${item.value}</strong>
        <small>${item.parks} 个园区</small>
        <i class="heat-meter"><span style="width:${item.value}%"></span></i>
      </button>
      `;
    }).join("")}</div>`;
  }

  function dashboardSummary(industry) {
    return `
      <div class="dashboard-summary">
        <div class="summary-left">
          <span class="lbl">${industry.name}健康度</span>
          <div class="score-val">
            <b>${Math.min(96, Math.round(74 + industry.resources / 34))}</b>
            <span class="trend">${icon("trending-up", 12)} 7.2%</span>
          </div>
        </div>
        <div class="summary-vert-divider"></div>
        <div class="summary-right">
          <div class="metric-item">
            <span class="val">${industry.companies.toLocaleString()}</span>
            <span class="lbl">核心企业</span>
          </div>
          <div class="metric-item">
            <span class="val">${industry.resources}</span>
            <span class="lbl">科研资源</span>
          </div>
          <div class="metric-item span-2">
            <span class="lbl">涉及节点</span>
            <span class="val" style="font-size:13px;">F001-F005</span>
          </div>
        </div>
      </div>
    `;
  }

  function flow() {
    const flows = [
      ["基础材料", "核心部件", "整机制造"],
      ["高校成果", "中试平台", "福建企业"],
      ["政策资金", "服务机构", "产业化项目"]
    ];
    return `<div class="flow">${flows.map((line) => `
      <div class="flow-row">${line.map((item, index) => `
        <button type="button" class="${index === 1 ? "active" : ""}" data-action="toast" data-message="${item}已高亮，核心节点列表已联动。">
          <i></i><span>${item}</span>
        </button>
      `).join("")}</div>
    `).join("")}</div>`;
  }

  function aiCases() {
    return Array.isArray(data.aiCases) ? data.aiCases : [];
  }

  function selectedAiCase() {
    const cases = aiCases();
    const params = new URLSearchParams(window.location.search);
    const caseId = params.get("case");
    const hasCase = params.has("case");

    // 如果URL中有case参数（即使为空），则查找对应案例
    // 如果没有case参数，返回null（显示默认示例输入）
    if (!hasCase) return null;

    // 有case参数但为空，或找不到对应案例，则返回第一个案例
    const foundCase = caseId ? cases.find((item) => item.id === caseId) : null;
    return foundCase || cases[0] || null;
  }

  function aiCaseRoute(kind) {
    return kind === "expert" ? "expertSearch" : kind === "policy" ? "policyMatch" : "achievementMatch";
  }

  function aiCaseShortName(item) {
    const raw = (item && item.enterprise && item.enterprise.name) || "";
    return raw
      .replace(/^(福建省|福建|福州市|福州|厦门市|厦门|漳州市|漳州|泉州市|泉州|宁德市|宁德)/, "")
      .replace(/(新能源科技股份有限公司|工业集团股份有限公司|控股集团有限公司|用品集团有限公司|集团股份有限公司|建设发展有限公司|光电股份有限公司|微电子股份有限公司|药业股份有限公司|科技股份有限公司|股份有限公司|集团有限公司|有限公司)$/, "") || raw;
  }

  function aiCaseSwitch(kind, currentCase) {
    if (kind !== "achievement" && kind !== "expert" && kind !== "policy") return "";
    const cases = aiCases();
    if (!cases.length) return "";
    const customLabel = kind === "policy" ? "自定义画像" : "自定义检索";
    return section("企业案例选择", "", `
      <div class="chip-row" style="gap:8px; flex-wrap:wrap;">
        <a class="chip ${!currentCase ? "active" : ""}" href="${href(aiCaseRoute(kind))}" data-action="switch-ai-case" style="text-decoration:none;">
          ${customLabel}
        </a>
        ${cases.map((item) => `
          <a class="chip ${currentCase && item.id === currentCase.id ? "active" : ""}" href="${href(aiCaseRoute(kind), { case: item.id })}" data-action="switch-ai-case" style="text-decoration:none;">
            ${escapeHtml(aiCaseShortName(item))}
          </a>
        `).join("")}
      </div>
    `);
  }

  function needMatchCases(mode = "provider") {
    const cases = Array.isArray(data.needMatchCases) ? data.needMatchCases : [];
    return cases.filter((item) => item.mode === mode);
  }

  function selectedNeedMatchCase() {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode") === "requester" ? "requester" : "provider";
    const cases = needMatchCases(mode);
    const caseId = params.get("case");
    return cases.find((item) => item.id === caseId) || cases[0] || null;
  }

  function needMatchModeLabel(mode) {
    return mode === "requester" ? "需求找企业" : "企业找需求";
  }

  function needMatchControls(currentCase) {
    const mode = currentCase ? currentCase.mode : "provider";
    const cases = needMatchCases(mode);
    return section("匹配方向与案例", needMatchModeLabel(mode), `
      <nav class="need-match-mode-switch" aria-label="需求匹配方向">
        <a class="${mode === "provider" ? "active" : ""}" href="${href("needMatch", { mode: "provider" })}" data-action="switch-need-case">企业找需求</a>
        <a class="${mode === "requester" ? "active" : ""}" href="${href("needMatch", { mode: "requester" })}" data-action="switch-need-case">需求找企业</a>
      </nav>
      <div class="chip-row need-match-case-switch">
        ${cases.map((item) => `
          <a class="chip ${currentCase && item.id === currentCase.id ? "active" : ""}" href="${href("needMatch", { mode, case: item.id })}" data-action="switch-need-case">
            ${escapeHtml(item.shortName)}
          </a>
        `).join("")}
      </div>
    `);
  }

  function computeNeedMatchMetrics(caseItem, item, index = 0) {
    const seedStr = `${caseItem && caseItem.id || ""}-${item && item.id || ""}-${item && item.name || ""}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i += 1) {
      hash = ((hash << 5) - hash + seedStr.charCodeAt(i)) >>> 0;
    }
    const baseDrop = Math.min(index * 2, 8);
    const tech = Number.isFinite(item && item.techScore)
      ? item.techScore
      : Math.max(82, Math.min(98, 96 - baseDrop - (hash % 3)));
    const coop = Number.isFinite(item && item.coopScore)
      ? item.coopScore
      : Math.max(80, Math.min(96, 93 - baseDrop - ((hash >> 3) % 4)));
    const sameProvince = /福建|福州|厦门|宁德|泉州|莆田|漳州|龙岩|三明|南平/.test(
      `${caseItem && caseItem.input && caseItem.input.region || ""} ${item && item.requester || ""} ${item && item.provider || ""}`
    );
    const region = Number.isFinite(item && item.regionScore)
      ? item.regionScore
      : Math.max(78, Math.min(97, (sameProvince ? 94 : 86) - Math.min(index, 4) - ((hash >> 6) % 3)));
    const score = Number.isFinite(item && item.fit)
      ? item.fit
      : Math.round(tech * 0.45 + coop * 0.35 + region * 0.2);
    return { score, tech, coop, region };
  }

  function sortedNeedMatchEntries(caseItem) {
    if (!caseItem || !Array.isArray(caseItem.results)) return [];
    return caseItem.results
      .map((item, origIndex) => ({
        item,
        origIndex,
        metrics: computeNeedMatchMetrics(caseItem, item, origIndex)
      }))
      .sort((a, b) => {
        if (b.metrics.score !== a.metrics.score) return b.metrics.score - a.metrics.score;
        if (b.metrics.tech !== a.metrics.tech) return b.metrics.tech - a.metrics.tech;
        return a.origIndex - b.origIndex;
      });
  }

  function needMatchResultCard(caseItem, item, index = 0, rank = 0, precomputedMetrics = null) {
    const relationLabel = caseItem.mode === "requester" ? "承接方企业" : "需求方企业";
    const relationValue = caseItem.mode === "requester" ? item.provider : item.requester;
    const summaryLabel = caseItem.mode === "requester" ? "承接关系" : "匹配依据";
    const summary = caseItem.mode === "requester"
      ? `${item.provider}可承接该项需求。`
      : item.reason;
    const metrics = precomputedMetrics || computeNeedMatchMetrics(caseItem, item, index);
    const priorityTag = rank === 0 ? "TOP 1 · 优先推荐" : `优先级 #${rank + 1}`;
    // 整卡是 <a>，HTML 不允许嵌套锚点，故此处电话为纯文本；详情页提供可点击的 tel: 链接。
    const relationPhone = caseItem.mode === "requester"
      ? (item.providerPhone || "")
      : (item.requesterPhone || "");
    return `
      <a class="result-preview need-match-result-card" href="${href("needMatchDetail", {
        mode: caseItem.mode,
        case: caseItem.id,
        result: item.id
      })}" aria-label="查看${escapeHtml(item.name)}详情">
        <div class="result-top" style="align-items:flex-start; gap:10px;">
          <div class="need-match-result-heading" style="flex:1; min-width:0;">
            <span class="need-match-result-icon">${icon("clipboard-list", 18)}</span>
            <div style="min-width:0;">
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
                <span style="padding:1px 6px; border-radius:4px; font-size:10.5px; font-weight:700; background:${rank === 0 ? "#2E6BEA" : "#EDF4FF"}; color:${rank === 0 ? "#ffffff" : "#2E6BEA"};">${priorityTag}</span>
                <span style="font-size:11px; color:var(--text-tertiary);">${escapeHtml(item.field)}</span>
              </div>
              <h3>${escapeHtml(item.name)}</h3>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0;">
            <div class="score" style="display:flex; flex-direction:column; align-items:flex-end; gap:1px;">
              <span style="font-size:11px; color:var(--text-secondary);">匹配度</span>
              <div style="display:flex; align-items:baseline; gap:2px;"><b style="font-size:24px; line-height:1; color:var(--brand-primary);">${metrics.score}</b><span style="font-size:11px; font-weight:700; color:var(--brand-primary);">分</span></div>
            </div>
            <span class="need-match-view-link">查看详情${icon("chevron-right", 14)}</span>
          </div>
        </div>
        <div class="result-body need-match-result-body">
          <div class="dim-section" style="margin-bottom:4px;">
            <div class="section-sub">匹配度评估维度</div>
            <div class="match-bars">${bars([
              { name: "技术适配性", value: metrics.tech },
              { name: "合作可行性", value: metrics.coop },
              { name: "地域匹配度", value: metrics.region }
            ])}</div>
          </div>
          <div>
            <div class="section-sub">${summaryLabel}</div>
            <p>${escapeHtml(summary)}</p>
          </div>
          <div>
            <div class="section-sub">${relationLabel}</div>
            <strong>${escapeHtml(relationValue)}</strong>
            ${relationPhone ? `<span class="need-match-result-phone">${icon("phone", 13)} ${escapeHtml(relationPhone)}</span>` : ""}
          </div>
        </div>
      </a>
    `;
  }

  function needMatchResultList(caseItem) {
    const entries = sortedNeedMatchEntries(caseItem);
    if (!entries.length) {
      return `<div class="empty-state">${icon("info", 24)}<b>暂无匹配结果</b></div>`;
    }
    return `<div class="need-match-result-list">${entries.map((entry, rank) => needMatchResultCard(caseItem, entry.item, entry.origIndex, rank, entry.metrics)).join("")}</div>`;
  }

  function splitListText(value, limit = 5) {
    return String(value || "")
      .split(/[;；、,，]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, limit);
  }

  function policyAnnotationMeta(policyId) {
    const map = {
      "fujian-transfer": {
        policyType: "成果转化 / 资金扶持",
        deadlineStatus: "当前申报中 · 截止 07-15",
        deadlineTone: "blue",
        urgent: false,
        materialsBrief: "合同登记表 · 资金到账凭证 · 绩效评价报告",
        currentNodeTip: "当前处于「线上申报与地市初审」窗口，建议尽快完成技术合同认定登记并提交资金到账凭证。",
        interpretBrief: "按实际到账技术交易额的 10% 给予后补助（单家年度最高 200 万）；重大中试熟化平台最高补助 1000 万元，要求在闽实现落地转化。",
        nodes: [
          {
            step: "01",
            name: "合同备案",
            date: "已开放",
            status: "done",
            window: "申报前 30 天内完成",
            owner: "全国技术合同认定登记系统",
            materials: ["技术转让/许可合同原件", "双方盖章备案申请表"],
            note: "须先完成技术合同认定登记，未经备案的技术交易额不计入后补助基数。"
          },
          {
            step: "02",
            name: "线上申报",
            date: "07-15止",
            status: "active",
            window: "截止 2026-07-15 17:30",
            owner: "福建省科技厅 / 设区市科技局初审",
            materials: ["科技成果转化合同登记表", "资金到账凭证及税务发票", "2年期绩效评价目标书"],
            note: "当前申报窗口开放中，由所在设区市科技局线上核验主体属地性与资金流水一致性。"
          },
          {
            step: "03",
            name: "专家评审",
            date: "08月上旬",
            status: "upcoming",
            window: "预计 2026-08 上旬",
            owner: "省科技厅组织专家现场核查",
            materials: ["中试场地与设备清单", "产业化应用佐证材料"],
            note: "重点核查技术转化真实性、中试条件完备度及新增营收测算合理性。"
          },
          {
            step: "04",
            name: "公示拨付",
            date: "09月中旬",
            status: "upcoming",
            window: "预计 2026-09 中旬",
            owner: "福建省科技厅 / 省财政厅直达拨付",
            materials: ["企业对公收款账户确认函", "立项任务书签章件"],
            note: "公示 5 个工作日无异议后，由省财政厅按核定金额直接拨付至企业对公账户。"
          }
        ]
      },
      "national-rd": {
        policyType: "重点研发 / 专项资助",
        deadlineStatus: "预申报窗口 · 截止 08-20",
        deadlineTone: "orange",
        urgent: false,
        materialsBrief: "预申报书 · 联合申报协议 · 自筹资金承诺函",
        currentNodeTip: "当前处于「国家科管平台预申报」节点，需提前完成 1-2 家高校联合申报协议盖章与负责人限项查重。",
        interpretBrief: "中央财政重点专项资助（1500万-5000万元），要求行业骨干企业牵头联合高校组建创新联合体，自筹资金配套 ≥ 2:1。",
        nodes: [
          {
            step: "01",
            name: "联合组队",
            date: "已就绪",
            status: "done",
            window: "2026-07 中旬前完成",
            owner: "牵头企业与合作高校院所",
            materials: ["联合申报协议（含知产归属）", "项目负责人限项自查表"],
            note: "须联合 1-2 家优势高校院所组建创新联合体，确认负责人同期在研不超 2 项。"
          },
          {
            step: "02",
            name: "预申报书",
            date: "08-20止",
            status: "active",
            window: "截止 2026-08-20 16:00",
            owner: "国家科管信息系统 / 省科技厅推荐",
            materials: ["国家重点研发计划预申报书", "自筹资金承诺函（≥2:1）", "近三年审计报告"],
            note: "当前处于预申报提报期，经福建省科技厅形式推荐后报送科技部专业机构。"
          },
          {
            step: "03",
            name: "答辩评审",
            date: "09-10月",
            status: "upcoming",
            window: "预计 2026-09 至 10 月",
            owner: "科技部专业机构网评与视频答辩",
            materials: ["正式申报书与预算明细表", "技术指标对标汇报 PPT"],
            note: "重点质询技术路线先进性（TRL 4-7）、第三方检测指标及预算合规性。"
          },
          {
            step: "04",
            name: "立项拨付",
            date: "11月",
            status: "upcoming",
            window: "预计 2026-11 月",
            owner: "科技部批复 / 财政部下达专项经费",
            materials: ["项目任务书签章件", "专项经费独立核算账户备案"],
            note: "完成预算评估并签订正式任务书后，按年度节点分批拨付中央财政专项资金。"
          }
        ]
      },
      "xiamen-semi": {
        policyType: "产业扶持 / 设备补助",
        deadlineStatus: "临近截止 · 06-30 止",
        deadlineTone: "red",
        urgent: true,
        materialsBrief: "固投专项审计报告 · 设备合同与报关单 · 入库核准",
        currentNodeTip: "当前「i厦门惠企平台申报」即将截止，须抓紧出具设备固定资产投资专项审计报告并核验在厦纳统主体资格。",
        interpretBrief: "按关键设备不含税购置款的 20% 补助（单家年度最高 500 万元），国产化首台套验证可上浮至 25%，要求设备全新且在厦监管满 3 年。",
        nodes: [
          {
            step: "01",
            name: "培育审计",
            date: "已完成",
            status: "done",
            window: "2026-06 上旬前",
            owner: "厦门市工信局培育库 / 第三方会所",
            materials: ["第三代半导体培育库入库证明", "固定资产投资专项审计报告"],
            note: "须提前纳入厦门市重点企业培育库，并由资质会计师事务所完成设备投资审计。"
          },
          {
            step: "02",
            name: "线上申报",
            date: "06-30止",
            status: "active",
            window: "截止 2026-06-30 18:00（临近截止）",
            owner: "“i厦门”惠企平台 / 市工信局",
            materials: ["设备采购合同与增值税发票", "付款水单与海关报关单", "固投备案回执"],
            note: "申报即将截止！须确保设备已完成到厂安装调试，且不含税实际支付额 ≥ 500 万元。"
          },
          {
            step: "03",
            name: "现场盘点",
            date: "07月中旬",
            status: "upcoming",
            window: "预计 2026-07 中旬",
            owner: "厦门市工信局联合专家现场核查",
            materials: ["固定资产台账原件", "设备铭牌与开机运行记录"],
            note: "现场逐台核对设备序列号、全新购置属性及国产化替代工艺验证情况。"
          },
          {
            step: "04",
            name: "联审拨付",
            date: "08月下旬",
            status: "upcoming",
            window: "预计 2026-08 下旬",
            owner: "厦门市工信局 / 市财政局",
            materials: ["设备 3 年不迁离承诺书", "企业对公拨款确认单"],
            note: "联审公示无异议后一次性拨付补助资金，受补助设备须接受 3 年属地监管。"
          }
        ]
      }
    };
    if (map[policyId]) return map[policyId];

    const p = (data.policies || []).find((x) => x.id === policyId);
    if (!p) return map["fujian-transfer"];

    const mmdd = String(p.deadline || "2026-08-31").slice(5);
    const monthNum = Number(mmdd.split("-")[0]) || 8;
    const isUrgent = monthNum <= 7;
    const nextMonth = String(Math.min(12, monthNum + 1)).padStart(2, "0");
    const payMonth = String(Math.min(12, monthNum + 2)).padStart(2, "0");
    const mats = Array.isArray(p.materials) && p.materials.length ? p.materials : ["项目申报书", "专项审计报告", "企业资质证明"];

    return {
      policyType: p.policyType || `${p.level}专项扶持`,
      deadlineStatus: isUrgent ? `临近截止 · ${mmdd} 止` : `当前申报中 · 截止 ${mmdd}`,
      deadlineTone: isUrgent ? "red" : "blue",
      urgent: isUrgent,
      materialsBrief: mats.slice(0, 3).map((m) => m.slice(0, 12)).join(" · "),
      currentNodeTip: `当前处于「${p.department}线上受理」阶段，请对照《${p.docNo || p.title}》核验${(p.tags || []).slice(0, 2).join("、")}指标并备齐核心佐证。`,
      interpretBrief: `${p.supportMode || p.subsidy}。${p.condition}`,
      nodes: [
        {
          step: "01",
          name: "资格备案",
          date: "已开放",
          status: "done",
          window: "申报窗口开启前完成",
          owner: `${p.region || p.level}企业库 / 研发台账归集`,
          materials: mats.slice(0, 2),
          note: `对照${p.docNo || "申报指南"}完成主体属地纳统、研发辅助账或项目备案前置核验。`
        },
        {
          step: "02",
          name: "线上申报",
          date: `${mmdd}止`,
          status: "active",
          window: `截止 ${p.deadline} 17:30${isUrgent ? "（临近截止）" : ""}`,
          owner: p.department,
          materials: mats.slice(0, 3),
          note: `登录主管机关政务平台提交完整电子盖章件，确保财务审计数据与税务申报表口径一致。`
        },
        {
          step: "03",
          name: "评审核查",
          date: `${nextMonth}月中旬`,
          status: "upcoming",
          window: `预计 2026-${nextMonth} 中旬`,
          owner: `${p.department}专家组 / 属地复核`,
          materials: mats.slice(-2),
          note: "开展专家评审、专项审计复核或现场设备/合同真实性抽查。"
        },
        {
          step: "04",
          name: "公示兑付",
          date: `${payMonth}月下旬`,
          status: "upcoming",
          window: `预计 2026-${payMonth} 下旬`,
          owner: `${p.department} / 同级财政部门`,
          materials: ["立项公示无异议回执", "企业对公基本户拨款确认单"],
          note: `公示期满后按《${p.title}》标准下达奖补资金或落实税前扣除优惠。`
        }
      ]
    };
  }

  function renderPolicyNodeStepper(policyId, interactive = false) {
    const meta = policyAnnotationMeta(policyId);
    const activeIndex = Math.max(0, meta.nodes.findIndex((n) => n.status === "active"));
    const statusLabel = (s) => (s === "done" ? "已完成" : s === "active" ? "当前申报节点" : "后续环节");
    const toneOf = (s) => (s === "done" ? "done" : s === "active" ? (meta.urgent ? "urgent" : "active") : "upcoming");
    return `
      <div class="pn-box" data-policy-stepper="${escapeHtml(policyId)}">
        <div class="pn-head">
          <span class="pn-title">${icon("clock-3", 14)}当前第 ${activeIndex + 1}/${meta.nodes.length} 步</span>${interactive ? `<span class="pn-hint">点击环节查看要素</span>` : ""}
          <span class="pn-status tone-${escapeHtml(meta.deadlineTone)}">${escapeHtml(meta.deadlineStatus)}</span>
        </div>
        <div class="pn-track" role="tablist" aria-label="申报环节">
          ${meta.nodes.map((n, idx) => `
            <div class="pn-item is-${toneOf(n.status)}${interactive ? " is-clickable" : ""}${interactive && idx === activeIndex ? " is-selected" : ""}"${interactive ? ` role="tab" tabindex="0" aria-selected="${idx === activeIndex}" data-action="select-policy-node" data-node-index="${idx}"` : ""}>
              <span class="pn-dot">${n.status === "done" ? "✓" : n.status === "active" ? "●" : escapeHtml(n.step.replace(/^0/, ""))}</span>
              <span class="pn-name">${escapeHtml(n.name)}</span>
              <span class="pn-date">${escapeHtml(n.date)}</span>
            </div>
          `).join("")}
        </div>
        ${interactive ? meta.nodes.map((n, idx) => `
          <div class="pn-panel${idx === activeIndex ? "" : " hidden"}" data-node-panel="${idx}" role="tabpanel">
            <div class="pn-panel-head">
              <strong>环节 ${escapeHtml(n.step)} · ${escapeHtml(n.name)}</strong>
              <span class="pn-tag is-${toneOf(n.status)}">${statusLabel(n.status)}</span>
            </div>
            <dl class="pn-facts">
              <div><dt>时间节点</dt><dd class="pn-window${toneOf(n.status) === "urgent" ? " is-urgent" : ""}">${escapeHtml(n.window)}</dd></div>
              <div><dt>受理 / 主体</dt><dd>${escapeHtml(n.owner)}</dd></div>
            </dl>
            <div class="pn-materials-label">本环节核心材料要求</div>
            <div class="pn-materials">${(n.materials || []).map((mat) => `<span class="pn-material">${escapeHtml(mat)}</span>`).join("")}</div>
            <p class="pn-note">${escapeHtml(n.note)}</p>
          </div>
        `).join("") : ""}
      </div>
    `;
  }

  function resultPreviewList(kind, items) {
    const list = Array.isArray(items) ? items : [];
    if (!list.length) {
      return `<div class="empty-state">${icon("info", 24)}<b>暂无匹配结果</b></div>`;
    }
    if (kind === "policy") {
      const levelCounts = list.reduce((acc, item) => {
        const lvl = item.level || item.category || "省级";
        acc[lvl] = (acc[lvl] || 0) + 1;
        return acc;
      }, {});
      const levelSummaryHtml = Object.entries(levelCounts)
        .map(([lvl, cnt]) => `<span class="policy-level-pill">${escapeHtml(lvl)} ${cnt} 项</span>`)
        .join("");
      const urgentCount = list.filter((item) => policyAnnotationMeta(item.id).urgent).length;
      return `
        <div class="policy-list-summary">
          <div class="policy-list-summary-levels">${levelSummaryHtml}</div>
          <span style="font-size:11px; color:${urgentCount > 0 ? "#dc2626" : "#2E6BEA"}; font-weight:600; white-space:nowrap;">${urgentCount > 0 ? `${urgentCount} 项临近截止` : "申报窗口开放中"}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">${list.map((item, index) => resultPreview(kind, item, index)).join("")}</div>
      `;
    }
    // 如果是专家类型，将已转化专家排在前面
    if (kind === "expert") {
      const converted = list.filter(item => item.converted === true);
      const notConverted = list.filter(item => item.converted !== true);
      const sortedList = [...converted, ...notConverted];
      return `<div style="display:flex; flex-direction:column; gap:12px;">${sortedList.map((item, index) => resultPreview(kind, item, index)).join("")}</div>`;
    }
    return `<div style="display:flex; flex-direction:column; gap:12px;">${list.map((item, index) => resultPreview(kind, item, index)).join("")}</div>`;
  }

  function aiResultDetailId(kind, item, index = 0) {
    const seed = `${kind}-${index}-${item && item.name || ""}-${item && item.source || ""}`;
    let hash = 0;
    for (let index = 0; index < seed.length; index += 1) {
      hash = ((hash << 5) - hash + seed.charCodeAt(index)) >>> 0;
    }
    return `ai-result-detail-${kind}-${hash.toString(36)}`;
  }

  function aiResultTitle(kind, item, iconName, title, detailId) {
    if (kind === "achievement" && item && item.id) {
      return `<a class="achievement-title-link" href="${href("achievementDetail", { id: item.id })}">${icon(iconName, 18)} <span>${escapeHtml(title)}</span></a>`;
    }
    if (kind === "expert" && item && item.id) {
      return `<a class="talent-title-link" href="${href("talentDetail", { id: item.id })}">${icon(iconName, 18)} <span>${escapeHtml(title)}</span></a>`;
    }
    if (kind === "achievement" && item && item.id) {
      return `<a class="talent-title-link" href="${href("achievementDetail", { id: item.id })}">${icon(iconName, 18)} <span>${escapeHtml(title)}</span></a>`;
    }
    if (kind === "achievement" || kind === "expert") {
      return `<button class="result-title-button" type="button" data-action="open-ai-result-detail" data-detail-id="${escapeHtml(detailId)}" aria-controls="${escapeHtml(detailId)}" aria-expanded="false" style="display:flex; align-items:center; gap:6px; padding:0; border:none; background:transparent; color:inherit; text-align:left; font:inherit; cursor:pointer;">${icon(iconName, 18)} <span>${escapeHtml(title)}</span>${icon("chevron-right", 15)}</button>`;
    }
    return `${icon(iconName, 18)} ${escapeHtml(title)}`;
  }

  function aiResultDetailPanel(kind, item, detailId) {
    if (!item || (kind !== "achievement" && kind !== "expert")) return "";
    const facts = kind === "achievement"
      ? [
        ["成果名称", item.成果名称 || item.name],
        ["技术领域", item.技术领域 || item.field],
        ["成果水平", item.成果水平 || item.level || ""],
        ["成果类型", item.成果类型 || item.type],
        ["来源单位", item.来源单位 || item.source],
        ["关键词", item.关键词 || item.keywords],
        ["转化可行性", item.转化可行性 || item.feasibility],
        ["成果简介", item.成果简介 || item.summary]
      ]
      : [
        ["姓名", item.姓名 || item.name],
        ["来源单位", item.来源单位 || item.source],
        ["研究方向", item.研究方向 || item.direction || ""],
        ["邮箱", item.邮箱 || item.email || ""],
        ["官方主页", item.homepageUrl || ""],
        ["个人简介", item.个人简介 || item.profile || (item.qrUrl ? "个人简介以来源页面二维码形式提供。" : "暂无个人简介。")]
      ];
    return `
      <div id="${escapeHtml(detailId)}" class="ai-result-detail hidden" style="margin:0 16px 16px; padding:12px; background:var(--bg-subtle); border:1px solid var(--divider); border-radius:8px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
          <div class="section-sub" style="margin:0;">${kind === "achievement" ? "成果详情" : "专家详情"}</div>
          <button class="ghost-btn" type="button" data-action="open-ai-result-detail" data-detail-id="${escapeHtml(detailId)}" aria-controls="${escapeHtml(detailId)}" aria-expanded="true" style="height:24px; padding:0 8px; font-size:10px;">收起</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${facts.map(([label, value]) => `
            <div style="font-size:12px; line-height:1.55; color:var(--text-primary);">
              <strong style="color:var(--text-secondary); font-weight:600;">${escapeHtml(label)}：</strong>${escapeHtml(value || "")}
            </div>
          `).join("")}
          ${kind === "expert" && item.qrUrl ? `<a href="${escapeHtml(item.qrUrl)}" target="_blank" rel="noopener" style="font-size:12px; color:var(--brand-primary); text-decoration:none;">${icon("box", 12)} 打开专家二维码链接</a>` : ""}
        </div>
      </div>
    `;
  }

  function resultPreview(kind = "need", item = null, index = 0) {
    const isNeed = kind === "need";
    const isAchievement = kind === "achievement";
    const isPolicy = kind === "policy";
    const isExpert = kind === "expert";

    // 支持中文和英文字段名
    const title = item ? (item.成果名称 || item.姓名 || item.name) : "高速低功耗存储芯片封装解决方案";
    const score = item && Number.isFinite(item.fit) ? item.fit : (isAchievement ? null : 92);
    const reason = item ? (isAchievement ? (item.成果简介 || item.summary) : isExpert ? (item.个人简介 || item.profile || (item.qrUrl ? "个人简介以来源页面二维码形式提供。" : "暂无个人简介。")) : item.reason) : "技术参数匹配度高：关键指标符合率 89%";
    const registrationId = isAchievement && item ? item.registrationId : "";
    const isConverted = isExpert && item && item.converted === true;

    let tags = [];
    let objTitle = "匹配对象";
    let objects = [];
    let iconName = "zap";

    if (isNeed) {
      tags = ["技术匹配", "场景命中", "成熟度高"];
      objects = [item && item.source ? item.source : "清华大学", "国家技术转移东部中心"];
      iconName = "sparkles";
    } else if (isAchievement) {
      tags = item ? splitListText(item.关键词 || item.keywords, 4) : [];
      objects = item ? [
        `技术领域：${item.技术领域 || item.field || ""}`,
        `成果水平：${item.成果水平 || item.level || ""}`,
        `成果类型：${item.成果类型 || item.type || ""}`,
        `来源单位：${item.来源单位 || item.source || ""}`,
        `转化可行性：${item.转化可行性 || item.feasibility || ""}`
      ] : [];
      objTitle = "成果字段";
      iconName = "building-2";
    } else if (isExpert) {
      tags = item ? splitListText(item.研究方向 || item.direction, 4) : ["领域契合", "经验丰富", "成果显著"];
      objects = item ? [
        `来源单位：${item.来源单位 || item.source || ""}`,
        `邮箱：${item.邮箱 || item.email || ""}`,
        `研究方向：${item.研究方向 || item.direction || ""}`
      ] : ["知名高校", "国家重点实验室"];
      objTitle = "专家字段";
      iconName = "user-round";
    } else {
      tags = Array.isArray(item && item.tags) && item.tags.length ? item.tags.slice(0, 3) : ["政策支持", "资金扶持", "条件吻合"];
      objTitle = "发文层级";
      objects = [
        item && (item.level || item.category) ? `${item.level || item.category}政策` : "省级政策",
        item && item.department ? item.department : "福建省科学技术厅",
        ...(item && item.subsidy ? [item.subsidy] : [])
      ];
      iconName = "file-check-2";
    }
    const detailId = aiResultDetailId(kind, item, index);
    const expertDetailHref = isExpert && item && item.id ? href("talentDetail", { id: item.id }) : "";
    const resultCardAttrs = [
      isAchievement && item && item.id ? `data-achievement-id="${escapeHtml(item.id)}"` : "",
      isAchievement && item ? `data-result-detail-id="${escapeHtml(detailId)}"` : "",
      isExpert && item && expertDetailHref ? `data-result-href="${escapeHtml(expertDetailHref)}" aria-label="查看${escapeHtml(title)}专家主页"` : "",
      isExpert && item && !expertDetailHref ? `data-result-detail-id="${escapeHtml(detailId)}"` : "",
      (isAchievement || isExpert) && item ? `style="cursor:pointer;"` : ""
    ].filter(Boolean).join(" ");
    const resultTitle = isAchievement && item && item.id
      ? `<a class="achievement-title-link" href="${href("achievementDetail", { id: item.id })}">${icon(iconName, 18)} <span>${escapeHtml(title)}</span></a>`
      : isExpert && item && item.id
        ? `<a class="talent-title-link" href="${expertDetailHref}">${icon(iconName, 18)} <span>${escapeHtml(title)}</span>${icon("chevron-right", 15)}</a>`
        : isPolicy && item && item.id
          ? `<a class="achievement-title-link" href="${href("policyDetail", { id: item.id })}">${icon(iconName, 18)} <span>${escapeHtml(title)}</span></a>`
          : aiResultTitle(kind, item, iconName, title, detailId);
    const policyMeta = isPolicy && item ? policyAnnotationMeta(item.id) : null;

    if (isPolicy && item) {
      const activeNode = (policyMeta.nodes || []).find((n) => n.status === "active") || { name: "线上申报", date: item.deadline || "" };
      const levelText = item.level || item.category || "省级";
      const policyTypeText = policyMeta.policyType || (Array.isArray(item.tags) && item.tags.length ? item.tags.slice(0, 2).join(" / ") : "专项扶持");
      const deptText = item.department || "福建省科学技术厅";
      const subsidyText = item.subsidy || "";
      const dotColor = policyMeta.urgent ? "#dc2626" : policyMeta.deadlineTone === "orange" ? "#ea580c" : "#2E6BEA";
      const stripBg = policyMeta.urgent ? "#fef2f2" : policyMeta.deadlineTone === "orange" ? "#fff7ed" : "#F2F7FF";
      const stripBorder = policyMeta.urgent ? "#fecaca" : policyMeta.deadlineTone === "orange" ? "#fed7aa" : "#E5E8EF";
      return `
        <div class="result-preview" style="padding:0; overflow:hidden;">
          <div style="padding:12px 14px 10px; display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px; margin-bottom:5px;">
                <span style="padding:1px 6px; border-radius:4px; background:#2E6BEA; color:#fff; font-size:10.5px; font-weight:600; line-height:1.4;">${escapeHtml(levelText)}</span>
                <span style="padding:1px 6px; border-radius:4px; background:#EDF4FF; color:#2E6BEA; border:1px solid #D8E7FF; font-size:10.5px; font-weight:500; line-height:1.4;">${escapeHtml(policyTypeText)}</span>
              </div>
              <a href="${href("policyDetail", { id: item.id })}" style="text-decoration:none; color:var(--text-primary); display:block;">
                <strong style="font-size:14.5px; line-height:1.4; color:var(--text-primary); font-weight:700;">${escapeHtml(title)}</strong>
              </a>
              <div style="margin-top:5px; display:flex; align-items:center; flex-wrap:wrap; gap:6px; font-size:11.5px; color:var(--text-tertiary);">
                <span style="display:inline-flex; align-items:center; gap:3px;">${icon("landmark", 12)} ${escapeHtml(deptText)}</span>
                ${subsidyText ? `<span style="color:#E5E8EF;">·</span><span style="color:#2E6BEA; font-weight:600;">${escapeHtml(subsidyText)}</span>` : ""}
              </div>
            </div>
            <div style="flex-shrink:0; text-align:right;">
              <span style="display:block; font-size:10px; color:var(--text-tertiary);">匹配度</span>
              <div style="display:flex; align-items:baseline; justify-content:flex-end; gap:1px;"><b style="font-size:21px; line-height:1.1; color:var(--brand-primary);">${score}</b><span style="font-size:11px; font-weight:700; color:var(--brand-primary);">分</span></div>
            </div>
          </div>

          <div style="margin:0 14px 9px; padding:7px 10px; border-radius:8px; background:${stripBg}; border:1px solid ${stripBorder}; display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <span style="display:inline-flex; align-items:center; gap:6px; font-size:11.5px; font-weight:600; color:var(--text-primary); min-width:0;">
                <i style="width:7px; height:7px; border-radius:50%; background:${dotColor}; flex-shrink:0; box-shadow:0 0 0 3px ${policyMeta.urgent ? "rgba(220,38,38,0.16)" : "rgba(22,93,255,0.15)"};"></i>
                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">申报节点：${escapeHtml(activeNode.name)}</span>
              </span>
              <span class="policy-node-status tone-${policyMeta.deadlineTone}">${escapeHtml(policyMeta.deadlineStatus)}</span>
            </div>
            <div style="font-size:11px; color:#4E5969; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
              <span style="color:#86909C; font-weight:600;">核心材料：</span>${escapeHtml(policyMeta.materialsBrief || (item.materials || []).join(" · "))}
            </div>
          </div>

          <div style="padding:0 14px 10px;">
            <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.5; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
              <strong style="color:var(--text-secondary); font-weight:600;">匹配理由：</strong>${escapeHtml(reason)}
            </p>
          </div>

          <div class="result-actions" style="display:flex; gap:8px; padding:9px 14px 11px; border-top:1px solid var(--divider); background:#F7FAFF;">
            <a class="ghost-btn" data-policy-interpret="true" data-policy-id="${escapeHtml(item.id)}" href="${href("policyInterpret", item.enterprise ? { id: item.id, enterprise: item.enterprise } : { id: item.id })}" style="flex:1.2; height:32px; padding:0; font-size:12px; justify-content:center; white-space:nowrap;">${icon("file-text", 13)} 政策解读</a>
            <button class="ghost-btn" type="button" data-action="add-report" data-title="${escapeHtml(title)}匹配结果" style="flex:1; height:32px; padding:0; font-size:12px; justify-content:center; white-space:nowrap;">${icon("save", 13)} 保存</button>
            <button class="action-btn orange" type="button" data-action="add-reminder" style="flex:1; height:32px; padding:0; font-size:12px; justify-content:center; white-space:nowrap;">${icon("bell", 13)} 提醒</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="result-preview"${resultCardAttrs ? ` ${resultCardAttrs}` : ""}>
        <div class="result-top">
          <div style="flex: 1; min-width:0;">
            <h3 style="color:var(--text-primary); font-size:15.5px; margin:0 0 8px 0; display:flex; align-items:center; gap:6px; line-height:1.4;">
              ${resultTitle}
              ${isConverted ? `
                <span style="
                  display: inline-flex;
                  align-items: center;
                  gap: 3px;
                  padding: 2px 6px;
                  background: linear-gradient(135deg, #E4FBF2 0%, #C4F5E2 100%);
                  border: 1px solid #35E2C3;
                  border-radius: 4px;
                  font-size: 11px;
                  font-weight: 600;
                  color: #087560;
                  line-height: 1.2;
                ">
                  ${icon("check-circle-2", 12)}
                  已转化
                </span>
              ` : ""}
            </h3>
            ${registrationId ? `<div class="achievement-registration">登记编号：${escapeHtml(registrationId)}</div>` : ""}
            <div class="chip-row" style="margin-top:0">
              ${isPolicy && item && (item.level || item.category) ? `<span class="chip" style="height:22px; padding:0 8px; font-size:11px; background:#2E6BEA; color:#fff; border:none; border-radius:4px; font-weight:600;">${escapeHtml(item.level || item.category)}</span>` : ""}
              ${tags.map(t => `<span class="chip" style="height:22px; padding:0 9px; font-size:11px; background:rgba(22,93,255,0.06); color:var(--brand-primary); border:none; border-radius:4px;">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
          ${score == null ? "" : `<div class="score" style="display:flex; flex-direction:column; align-items:flex-end; gap:2px; flex-shrink:0;"><span style="font-size:11px; color:var(--text-secondary);">匹配度</span><div style="display:flex; align-items:baseline; gap:2px;"><b style="font-size:26px; line-height:1; color:var(--brand-primary);">${score}</b><span style="font-size:12px; font-weight:bold; color:var(--brand-primary);">分</span></div></div>`}
        </div>
        ${isPolicy && item ? `<div style="padding: 10px 14px 0;">${renderPolicyNodeStepper(item.id, false)}</div>` : ""}
        <div class="result-body"${isPolicy ? ` style="grid-template-columns:1fr; gap:12px; padding:12px 14px;"` : ""}>
          <div class="reason-section">
            <div class="section-sub">${isAchievement ? "核心内容解析" : isExpert ? "个人简介" : "匹配理由"}</div>
            <div class="reason-list">
              <span>${escapeHtml(reason)}</span>
            </div>
          </div>
          ${isPolicy && policyMeta ? `
          <div class="policy-interpret-preview">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px;">
              <span style="font-size:11.5px; font-weight:700; color:#2E6BEA; display:inline-flex; align-items:center; gap:4px;">${icon("sparkles", 12)} 政策解读要点</span>
              <span style="font-size:10.5px; color:#86909C;">点击下方查看完整解读</span>
            </div>
            <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55;">${escapeHtml(policyMeta.interpretBrief)}</p>
          </div>` : ""}
          <div class="dim-section">
            <div class="section-sub">${isAchievement ? "匹配标签" : isExpert ? "研究方向标签" : "匹配维度"}</div>
            <div class="match-bars">${isAchievement || isExpert ? (tags.length ? tags.map((tag) => `<span class="chip ai">${escapeHtml(tag)}</span>`).join("") : `<span class="chip ai">暂无标签</span>`) : bars([{ name: "技术/领域匹配", value: score }, { name: "需求/条件契合", value: Math.max(0, score - 2) }, { name: "产业/属地关联", value: Math.max(0, score - 4) }])}</div>
          </div>
        </div>
        <div style="padding: 0 14px 14px 14px; border-bottom: 1px solid var(--divider);">
          <div class="section-sub" style="margin-bottom:8px;">${objTitle}</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${objects.map(obj => `
            <div style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; background:var(--bg-subtle); border-radius:4px; border:1px solid rgba(0,0,0,0.05); font-size:11px; color:var(--text-primary);">
              <div style="color:var(--brand-primary); display:flex;">${icon(isPolicy ? "landmark" : "box", 12)}</div>
              ${escapeHtml(obj)}
            </div>
            `).join('')}
            ${isExpert && item && item.homepageUrl ? `<a href="${escapeHtml(item.homepageUrl)}" target="_blank" rel="noopener" style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; background:var(--bg-subtle); border-radius:4px; border:1px solid rgba(0,0,0,0.05); font-size:11px; color:var(--brand-primary); text-decoration:none;">${icon("home", 12)} 官方主页</a>` : ""}
            ${isExpert && item && item.qrUrl ? `<a href="${escapeHtml(item.qrUrl)}" target="_blank" rel="noopener" style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; background:var(--bg-subtle); border-radius:4px; border:1px solid rgba(0,0,0,0.05); font-size:11px; color:var(--brand-primary); text-decoration:none;">${icon("box", 12)} 二维码链接</a>` : ""}
            ${item && item.phone ? `<a href="tel:${escapeHtml(String(item.phone).replace(/\s/g, ""))}" style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; background:var(--bg-subtle); border-radius:4px; border:1px solid rgba(0,0,0,0.05); font-size:11px; color:var(--brand-primary); text-decoration:none;">${icon("phone", 12)} ${escapeHtml(item.phone)}</a>` : ""}
            ${isNeed && item && item.requesterPhone ? `<a href="tel:${escapeHtml(String(item.requesterPhone).replace(/\s/g, ""))}" style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; background:var(--bg-subtle); border-radius:4px; border:1px solid rgba(0,0,0,0.05); font-size:11px; color:var(--brand-primary); text-decoration:none;">${icon("phone", 12)} 需求方 ${escapeHtml(item.requesterPhone)}</a>` : ""}
            ${isNeed && item && item.providerPhone ? `<a href="tel:${escapeHtml(String(item.providerPhone).replace(/\s/g, ""))}" style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; background:var(--bg-subtle); border-radius:4px; border:1px solid rgba(0,0,0,0.05); font-size:11px; color:var(--brand-primary); text-decoration:none;">${icon("phone", 12)} 承接方 ${escapeHtml(item.providerPhone)}</a>` : ""}
          </div>
        </div>
        ${aiResultDetailPanel(kind, item, detailId)}
        <div class="result-actions" style="display:flex; gap:8px; border-top: none;">
          ${isPolicy
            ? `<a class="ghost-btn" data-policy-interpret="true" data-policy-id="${escapeHtml(item && item.id ? item.id : "")}" href="${href("policyInterpret", { id: item && item.id ? item.id : "" })}" style="flex:1; padding:0; justify-content:center; white-space:nowrap;">${icon("file-text", 14)} 政策解读</a>`
            : `<a class="ghost-btn" href="${href("reports")}" style="flex:1; padding:0; justify-content:center; white-space:nowrap;">${icon("file-text", 14)} 报告</a>`}
          <button class="ghost-btn" type="button" data-action="add-report" data-title="${escapeHtml(title)}匹配结果" style="flex:1; padding:0; justify-content:center; white-space:nowrap;">${icon("save", 14)} 保存</button>
          <button class="action-btn orange" type="button" data-action="add-reminder" style="flex:1; padding:0; justify-content:center; white-space:nowrap;">${icon("bell", 14)} 提醒</button>
        </div>
      </div>
    `;
  }

  function recentReportRows(limit = 6) {
    const state = safeReadState();
    const storedReports = state && Array.isArray(state.reports) ? state.reports : [];
    const storedIds = new Set(storedReports.map((report) => report.id));
    const reports = storedReports.concat((data.reports || []).filter((report) => !storedIds.has(report.id))).slice(0, limit);
    return rows(reports.map((report) => {
      const isWorking = report.status === "生成中";
      const iconMarkup = isWorking ? `<span class="progress-ring">65%</span>` : "";
      const isDone = report.status === "已完成";
      let btnText = isDone ? "查看报告" : (isWorking ? "查看进度" : "取消任务");
      return row({
        iconText: iconMarkup,
        iconName: isWorking ? "" : (isDone ? "check" : "clock-3"),
        tone: isWorking ? "progress" : (isDone ? "" : "warn"),
        title: report.title,
        badge: report.status,
        meta: `${report.type} / ${report.time}`,
        route: isDone ? "reportView" : "",
        routeParams: isDone ? { id: report.id } : {},
        btnText: btnText
      });
    }));
  }

  function warningTask(industry) {
    return `
      <div class="agent-warning">
        <div class="warning-head">
          <b>${icon("bell", 17)} 行业预警推荐任务<span class="warning-tag">新能源</span></b>
          <a class="section-link" href="${href("dashboard", { industry: "新能源" })}">预警详情${icon("chevron-right", 15)}</a>
        </div>
        <div class="warning-body">
          <p>光伏组件回收利用技术需求上升，建议开展需求匹配研判</p>
          <a class="action-btn orange" href="${href("needMatch", { industry: "新能源" })}">立即研判</a>
        </div>
      </div>
    `;
  }

  function warningBanner(industry) {
    const signalText = {
      "电子信息": "第三代半导体封装材料需求热度连续上升，建议开展供需匹配研判。",
      "先进装备制造": "高端数控装备国产控制系统需求上升，建议核查省内供给能力。",
      "石油化工": "高性能聚合物改性需求集中释放，建议联动高校成果库研判。",
      "现代纺织服装": "再生纤维低碳工艺需求增长，建议匹配绿色制造技术成果。",
      "食品加工": "功能食品活性成分提取需求上升，建议开展成果转化对接。",
      "新能源": "光伏组件回收利用技术需求上升，建议立即开展供需匹配研判。",
      "新材料": "固态电解质中试需求增长，建议核查全国团队与福建企业匹配度。",
      "生物医药": "高端医疗器械临床转化需求上升，建议开展机构资源匹配。",
      "海洋高新": "海洋生物活性物质产业化需求增长，建议联动成果库研判。"
    };
    return `
      <a class="warning-banner" href="${href("needMatch", { industry: industry.name })}">
        <div class="banner-icon-wrap">
          <div class="pulse-ring"></div>
          ${icon("zap", 16)}
        </div>
        <div class="banner-content">
          <div class="banner-header">
            <span class="banner-tag">${industry.name}高优先任务</span>
            <span class="banner-time">刚刚</span>
          </div>
          <span class="banner-text">${signalText[industry.name] || signalText["电子信息"]}</span>
        </div>
        <div class="banner-action">
          <span>处理</span>
          ${icon("chevron-right", 14)}
        </div>
      </a>
    `;
  }

  function staticIndustryMap(industry) {
    const profiles = {
      "电子信息": ["材料、芯片设计", "电子元件、核心部件", "终端设备、仪器", "通信、数字应用"],
      "先进装备制造": ["特种材料、控制系统", "精密部件、工业机器人", "数控装备、专用设备", "汽车、能源装备"],
      "石油化工": ["原油、基础原料", "炼化、基础化工", "高分子、精细化工", "涂料、纤维、消费品"],
      "现代纺织服装": ["纤维、染料、助剂", "纺纱、织造", "印染、成衣制造", "品牌、工业纺织品"],
      "食品加工": ["农产、水产原料", "食品精深加工", "包装、冷链物流", "商超、餐饮渠道"],
      "新能源": ["硅料、锂矿、正负极", "光伏组件、动力电池", "储能系统、核心设备", "新能源车、电力应用"],
      "新材料": ["矿物、化工原料", "先进功能材料", "高性能合金、复材", "电子、装备应用"],
      "生物医药": ["生物材料、试剂", "创新药、原料药", "医疗器械、诊断产品", "临床、健康服务"],
      "海洋高新": ["海洋资源、传感器", "海洋生物技术", "海工装备、智能系统", "医药、材料、环保"]
    };
    const labels = profiles[industry.name] || profiles["电子信息"];
    const companyCount = (ratio) => Math.max(1, Math.round(industry.companies * ratio)).toLocaleString("zh-CN");
    const mapNode = (title, count, badge) => `
      <div class="map-node">
        <div class="node-title">${title}</div>
        <div class="node-desc">${count} 家企业</div>
        <div class="node-badge">${badge}</div>
      </div>
    `;
    return `
      <div class="static-industry-map">
        <div class="map-root">${industry.name}</div>
        <div class="map-branches">
          <div class="map-branch">
            <div class="branch-label">上游</div>
            <div class="branch-nodes">
              ${mapNode(labels[0], companyCount(0.28), 3)}
            </div>
          </div>
          <div class="map-branch multi-node">
            <div class="branch-label">中游</div>
            <div class="branch-nodes">
              ${mapNode(labels[1], companyCount(0.34), 3)}
              ${mapNode(labels[2], companyCount(0.22), 2)}
            </div>
          </div>
          <div class="map-branch">
            <div class="branch-label">下游</div>
            <div class="branch-nodes">
              ${mapNode(labels[3], companyCount(0.42), 4)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function homePage() {
    const industry = activeIndustry();
    const toggleBtn = `<button id="toggle-home-mode" class="home-hero__switch" type="button" title="切换企业端" aria-label="切换企业端">切换企业端</button>`;
    return `
      ${heroBrand("科创智链", "福建省科技资源研判平台", toggleBtn)}
      <div class="app-workbench">
        <div class="banner-wrapper">
          ${warningBanner(industry)}
        </div>
        ${section("五链一体化", "", portalGrid([
          { route: "dashboard", title: "产业链", iconName: "chain-industry" },
          { route: "innovation", title: "创新链", iconName: "chain-innovation" },
          { route: "talentRadar", title: "人才链", iconName: "chain-talent" },
          { route: "capital", title: "资金链", iconName: "chain-capital" },
          { route: "policyChain", title: "政策链", iconName: "chain-policy" }
        ]))}
        ${section("重点产业链", "重点产业", industryGrid(industry.name) + staticIndustryMap(industry))}
        ${section("核心指标", "", homeMetrics([
          { label: "企业总量", value: industry.companies.toLocaleString(), detail: "重点企业库", image: "metric-enterprise" },
          { label: "创新资源", value: `${industry.resources}项`, detail: "全国可对接", image: "metric-innovation" },
          { label: "高校团队", value: "286个", detail: "全国资源池", image: "metric-team" },
          { label: "政策适配", value: "74条", detail: "四级政策", image: "metric-policy" }
        ]))}
      </div>
    `;
  }

  function dashboardPage() {
    const state = safeReadState();
    const filters = (state && state.filters) || {};
    const industry = activeIndustry();
    const chartMap = {
      "新能源": [68, 76, 54, 72, 66, 94],
      "电子信息": [54, 62, 43, 58, 48, 82],
      "海洋高新": [42, 49, 38, 52, 46, 68],
      "生物医药": [58, 64, 51, 69, 61, 86]
    };
    const trendMap = {
      "新能源": [{ name: "2022", value: 64 }, { name: "2023", value: 78 }, { name: "2024", value: 89 }, { name: "2025", value: 96 }],
      "电子信息": [{ name: "2022", value: 58 }, { name: "2023", value: 72 }, { name: "2024", value: 83 }, { name: "2025", value: 91 }],
      "海洋高新": [{ name: "2022", value: 41 }, { name: "2023", value: 53 }, { name: "2024", value: 62 }, { name: "2025", value: 74 }],
      "生物医药": [{ name: "2022", value: 52 }, { name: "2023", value: 66 }, { name: "2024", value: 77 }, { name: "2025", value: 88 }]
    };
    const activeBars = chartMap[industry.name] || chartMap["电子信息"];
    const activeTrend = trendMap[industry.name] || trendMap["电子信息"];
    return `
      ${pageHead("产业链驾驶舱", `${industry.name} / F001-F005`, "home")}
      <div class="app-workbench">
      ${dashboardSummary(industry)}
      ${section("筛选口径", "已应用到图表与节点列表", `<div class="filter-summary dashboard-filter">
        ${[
          { label: filters.region || "福建省", color: "blue" },
          { label: industry.name, color: "purple" },
          { label: filters.time || "近一年", color: "orange" },
          { label: filters.enterpriseType || "高新技术企业", color: "green" }
        ].map((item) => `<span class="filter-token token-${item.color}">${escapeHtml(item.label)}</span>`).join("")}
      </div>`, sectionLink("调整", "filter"))}
      ${section("结构与规模", "企业、资源、政策按当前口径聚合", `<div class="work-panel chart-panel">${miniChart(activeBars)}</div>`)}
      ${section("区域热力", "点击区域写入筛选条件", heatMap())}
      ${section("发展趋势", "企业数量和产业规模趋势", `<div class="work-panel trend-panel">${bars(activeTrend)}</div>`)}
      ${section("上下游关系", "关系链", `<div class="work-panel flow-panel">${flow()}</div>`)}
      ${section("核心节点钻取", "点击节点进入", rows(data.chainNodes.map((node) => row({
        iconName: "network",
        tone: node.health < 78 ? "warn" : "progress",
        title: node.name,
        meta: `${node.industry} / ${node.companies} 家企业 / ${node.resources} 项资源`,
        desc: node.risk,
        route: "node",
        routeParams: { id: node.id },
        status: `${node.health}%`
      }))))}
      <div class="sticky-action split">
        <a class="ghost-btn" href="${href("nodeCompare")}">对比查看</a>
        <button class="action-btn" type="button" data-action="run-node-report" data-title="${industry.name}核心节点简报">生成节点简报</button>
      </div>
      </div>
    `;
  }

  function nodeComparePage() {
    const nodes = data.chainNodes.slice(0, 3);
    return `
      ${pageHead("核心节点对比", "跨节点多维指标横向对比分析", "dashboard")}
      <div class="app-workbench">
        <div class="work-panel" style="padding: 0;">
          <div style="display: flex; background: var(--bg-subtle); border-bottom: 1px solid var(--divider); padding: 12px 16px;">
            <div style="flex: 1; font-weight: bold; color: var(--text-primary); font-size: 13px;">对比维度</div>
            ${nodes.map(n => `<div style="flex: 1; text-align: center; font-weight: bold; color: var(--brand-primary); font-size: 13px;">${n.name}</div>`).join("")}
          </div>
          
          <div style="display: flex; border-bottom: 1px dashed var(--divider); padding: 12px 16px;">
            <div style="flex: 1; color: var(--text-secondary); font-size: 12px;">节点健康度</div>
            ${nodes.map(n => `<div style="flex: 1; text-align: center; font-size: 14px; font-weight: bold; color: ${n.health < 78 ? 'var(--color-danger)' : 'var(--color-success)'};">${n.health} 分</div>`).join("")}
          </div>
          
          <div style="display: flex; border-bottom: 1px dashed var(--divider); padding: 12px 16px;">
            <div style="flex: 1; color: var(--text-secondary); font-size: 12px;">关联企业</div>
            ${nodes.map(n => `<div style="flex: 1; text-align: center; font-size: 12px; color: var(--text-primary);">${n.companies} 家</div>`).join("")}
          </div>
          
          <div style="display: flex; border-bottom: 1px dashed var(--divider); padding: 12px 16px;">
            <div style="flex: 1; color: var(--text-secondary); font-size: 12px;">资源聚集度</div>
            ${nodes.map(n => `<div style="flex: 1; text-align: center; font-size: 12px; color: var(--text-primary);">${n.resources} 项</div>`).join("")}
          </div>
          
          <div style="display: flex; padding: 12px 16px;">
            <div style="flex: 1; color: var(--text-secondary); font-size: 12px;">主要瓶颈</div>
            ${nodes.map(n => `<div style="flex: 1; font-size: 11px; color: var(--text-secondary); line-height: 1.4; padding-left: 8px;">${n.risk}</div>`).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function nodeReportGeneratingPage() {
    const title = store.read().pendingReportTitle || "核心节点研判简报";
    return `
      ${pageHead("AI 简报生成", "多智能体协同研判中...", "dashboard")}
      <div class="app-workbench expert-search-flow">
        <div class="work-panel timeline" id="node-report-processing">
          <div class="timeline-item active" id="node-report-step1">
            <b>1. 汇总产业链核心数据</b>
            <div class="input-box" style="margin-top: 8px;">
              <div style="margin-top: 8px; font-size: 10px; color: var(--brand-primary);">${icon("check-circle-2", 12)} 数据获取完成：关联企业、依赖资源、核心瓶颈等结构化数据已提取。</div>
            </div>
          </div>
          
          <div class="timeline-item hidden" id="node-report-step2">
            <b>2. AI 深度诊断与关联分析</b>
            <div class="ai-processing-box" style="margin-top: 8px; padding: 12px; border-radius: 6px; background: var(--bg-subtle); border: 1px solid var(--divider-strong);">
              <div style="display:flex; justify-content:space-between; font-size: 11px; margin-bottom: 6px;">
                <span>大语言模型多维推演中...</span>
                <span style="color:var(--brand-primary); font-weight:bold;">分析中</span>
              </div>
              <div class="progress-bar" style="height:4px; background:var(--bg-subtle); border-radius:2px; overflow:hidden;">
                <div style="height:100%; width:100%; background:var(--brand-primary);"></div>
              </div>
            </div>
          </div>
          
          <div class="timeline-item hidden" id="node-report-step3">
            <b>3. 生成《${title}》</b>
            <div style="margin-top: 8px; font-size: 10px; color: var(--text-secondary);">
              排版渲染完成，正在将报告保存到您的研究库...
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function filterPage() {
    const state = safeReadState();
    return `
      ${pageHead("多维筛选", "组合筛选与方案复用", "dashboard", `<button class="icon-btn" type="button" data-action="save-filter" aria-label="保存当前筛选方案">${icon("save", 19)}</button>`)}
      ${section("产业类型", "驾驶舱默认单选", chips(data.industries.map((item) => item.name), state.selectedIndustry))}
      ${section("行政区域", "福建省、地市、园区", chips(data.regions.map((item) => item.name), state.filters.region || "福州", "apply-region"))}
      ${section("时间周期", "点击切换统计周期并同步至驾驶舱", chips(["近30天", "近半年", "近一年", "近三年"], state.filters.time || "近一年", "apply-time"))}
      ${section("企业类型", "点击切换目标企业口径", chips(["高新技术企业", "专精特新", "规上企业", "新型研发机构"], state.filters.enterpriseType || "高新技术企业", "apply-enterprise-type"))}
      ${section("常用方案", "应用后返回驾驶舱并刷新数据", rows(state.savedFilters.map((item) => row({
        iconName: "sliders-horizontal",
        title: item.title,
        meta: "可一键应用到驾驶舱或供需市场",
        action: `data-action="apply-filter" data-filter-id="${item.id}"`,
        status: "应用"
      }))))}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="reset-filter">重置</button>
        <button class="action-btn" type="button" data-action="confirm-filter">确认筛选</button>
      </div>
    `;
  }

  function nodePage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const node = data.chainNodes.find((item) => item.id === id) || data.chainNodes[0];
    return `
      ${pageHead("核心节点钻取", `首页 / 产业链驾驶舱 / ${node.industry}`, "dashboard")}
      ${section(node.name, node.risk, metrics([
        { label: "企业数", value: `${node.companies}家`, detail: "节点关联企业" },
        { label: "创新资源", value: `${node.resources}项`, detail: "全国可挂链资源" },
        { label: "技术热度", value: node.techHeat, detail: "AI 热点指数" },
        { label: "政策覆盖", value: `${node.policyCoverage}%`, detail: "四级政策覆盖" }
      ]))}
      ${section("上下游关系图", "点击节点切换上游、当前、下游", `<div class="work-panel">${flow()}</div>`)}
      ${section("关联资源", "企业、成果、全国高校团队、政策、服务机构", rows(data.teams.slice(0, 3).map((team) => row({
        iconName: "graduation-cap",
        title: team.name,
        meta: `${team.school} / ${team.location}`,
        desc: team.fitForFujian,
        route: "talentDetail", routeParams: { id: team.id || "lu" },
        status: `${team.fit}%`
      }))))}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${node.id}" data-title="${node.name}" data-type="核心节点">关注节点</button>
        <button class="action-btn" type="button" data-action="add-report" data-title="${node.name}节点研判简报">生成节点简报</button>
      </div>
    `;
  }

  function innovationPage() {
    if (!repositoryReady()) {
      return `${pageHead("创新链管理", "全国创新资源挂接福建产业链", "home")}<div class="app-workbench">${repositoryError()}</div>`;
    }
    const state = safeReadState();
    const activeRegion = (state && state.innovationRegion) || "全部";
    const regionKeywords = {
      "福建": ["福州", "福建", "厦门", "泉州", "华侨大学"],
      "浙江": ["浙江", "杭州", "宁波"],
      "北京": ["北京", "清华", "北大", "中科院"],
      "上海": ["上海", "复旦", "交大", "同济"],
      "江苏": ["江苏", "南京", "苏州", "江南大学", "无锡"],
      "广东": ["广东", "广州", "深圳", "中山大学", "华南理工"]
    };
    const filteredAchievements = repository.achievements.filter((achievement) => {
      if (activeRegion === "全部") return true;
      const keywords = regionKeywords[activeRegion] || [activeRegion];
      const text = [
        achievement.collectionUniversity,
        achievement.title,
        repositoryModel.fieldValue((achievement.fields || {}).completionUnits)
      ].filter(Boolean).join(" ");
      return keywords.some((kw) => text.includes(kw));
    });
    const sortedFiltered = filteredAchievements.slice().sort((a, b) => achievementYearValue(b) - achievementYearValue(a));
    const achievementRows = sortedFiltered.map((achievement) => {
      const item = repositoryModel.achievementListItem(achievement);
      const yr = achievementYearValue(achievement);
      const statusText = yr && yr < 2018 ? `${yr} · 归档` : item.status;
      return row({
        iconName: "lightbulb",
        title: escapeHtml(item.title),
        meta: escapeHtml(item.meta),
        desc: escapeHtml(item.description),
        route: "achievementDetail",
        routeParams: { id: item.id },
        status: escapeHtml(statusText)
      });
    });
    const regions = ["全部", "福建", "浙江", "北京", "上海", "江苏", "广东"];
    return `
      ${pageHead("创新链管理", "全国创新资源挂接福建产业链", "home")}
      <div class="app-workbench">
      ${section("创新资源总览", "全国资源用于服务福建产业链匹配", metrics([
        { label: "创新平台", value: "318个", detail: "全国重点平台" },
        { label: "高校院所", value: "642家", detail: "覆盖重点省市" },
        { label: "科技成果", value: `${repository.achievements.length}项`, detail: "真实成果库" },
        { label: "当前筛选", value: `${filteredAchievements.length}项`, detail: `${activeRegion}挂链资源` }
      ]))}
      ${section("全国资源分布", "点击省市按区域筛选挂链科技成果", `<div class="chip-row">${regions.map((city) => `<button type="button" class="chip ${city === activeRegion ? "active" : ""}" data-action="filter-innovation-region" data-value="${city}">${city}</button>`).join("")}</div>`)}
      ${section(`产业挂链视图${activeRegion !== "全部" ? ` · ${activeRegion}` : ""}`, `共 ${filteredAchievements.length} 项成果，点击进入详情或发起匹配`, achievementRows.length ? rows(achievementRows) : `<div class="empty-state">${icon("lightbulb", 24)}<b>${escapeHtml(activeRegion)}暂无挂链成果</b><span>当前采集库主要覆盖福建（福州大学）与浙江（浙江大学）成果。</span></div>`)}
      </div>
    `;
  }

  function talentRadarPage() {
    if (!repositoryReady()) {
      return `${pageHead("人才库管理", "高资质专家与多维科研档案", "home")}<div class="app-workbench">${repositoryError()}</div>`;
    }
    const sortedTeachers = [...repository.teachers].sort((a, b) => {
      const pa = teacherCompletenessProfile(a);
      const pb = teacherCompletenessProfile(b);
      return pb.score - pa.score;
    });
    const teacherRows = sortedTeachers.map((teacher) => {
      const item = repositoryModel.teacherListItem(teacher);
      const prof = teacherCompletenessProfile(teacher);
      const facetTags = [];
      if (prof.hasAchievements || prof.hasPatent) facetTags.push("专利成果");
      if (prof.hasProjects) facetTags.push("项目经验");
      if (prof.hasCollab) facetTags.push("合作历史");
      const metaSuffix = facetTags.length ? ` · ${facetTags.join(" / ")}` : "";
      return row({
        iconName: "user-round",
        avatarUrl: teacherPhotoUrl(teacher),
        avatarAlt: `${teacher.name}头像`,
        title: escapeHtml(item.title),
        badge: prof.isComplete ? "完整档案" : "",
        tone: prof.isComplete ? "blue" : "",
        meta: `${escapeHtml(item.meta)}${metaSuffix}`,
        desc: escapeHtml(prof.bio || item.description),
        rowClass: "talent-resource-row",
        route: "talentDetail",
        routeParams: { id: item.id },
        status: "画像"
      });
    });
    return `
      ${pageHead("人才库管理", "高资质专家多维档案库（未匹配浏览视图）", "home")}
      <div class="app-workbench">
      ${section("高资质人才资源池", "优先展示含研究领域、专利成果、项目经验与合作历史的专家档案", rows(teacherRows))}
      <div class="sticky-action">
        <a class="action-btn" href="${href("expertSearch")}">进入 AI 人才匹配</a>
      </div>
      </div>
    `;
  }

  const teacherCompletenessCache = new Map();

  function cleanTeacherBioText(rawText, teacherName = "") {
    let text = String(rawText || "")
      .replace(/Click below for English version:?\s*https?:\/\/\S+/gi, "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/更新时间\s*[：:]\s*[\d\-\/.:\s]+/g, "")
      .replace(/[\r\n\t]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!text) return "";
    // 过滤纯导航/目录噪音开头
    text = text.replace(/^(个人简介|简介|基本信息|正文|主要经历|【主要经历】)\s*[：:]?\s*/, "").trim();
    if (teacherName && text.startsWith("为")) {
      text = `${teacherName}${text}`;
    }
    return text;
  }

  function teacherCompletenessProfile(teacher) {
    if (!teacher) {
      return {
        bio: "",
        hasBio: false,
        hasPatent: false,
        hasAchievements: false,
        hasProjects: false,
        hasCollab: false,
        hasPhoto: false,
        isComplete: false,
        score: 0,
        linkedAchievements: [],
        patentItems: [],
        projectItems: [],
        collabItems: []
      };
    }
    const cacheKey = teacher.id || teacher.name || "";
    if (cacheKey && teacherCompletenessCache.has(cacheKey)) {
      return teacherCompletenessCache.get(cacheKey);
    }

    const fullTeacher = (teacher.id && collectedTeacherById(teacher.id)) || teacher;
    const sections = Array.isArray(fullTeacher.sections) ? fullTeacher.sections : [];
    const overviewText = (fullTeacher.homepageOverview && fullTeacher.homepageOverview.contentText) || "";
    const allText = `${overviewText}\n${sections.map((s) => `${s.sourceTitle || ""}\n${s.contentText || ""}`).join("\n")}\n${teacher.bio || ""}`;

    // 提取真实个人简介（优先个人简介/正文栏目，其次 homepageOverview）
    const teacherName = String(fullTeacher.name || teacher.name || "").trim();
    const introSection = sections.find((s) => /^(个人简介|简介|个人概况|基本情况|正文)$/.test(String(s.sourceTitle || "").trim()) && String(s.contentText || "").trim().length >= 25)
      || sections.find((s) => /简介|正文|经历/.test(String(s.sourceTitle || "")) && String(s.contentText || "").trim().length >= 25);
    let bio = cleanTeacherBioText(introSection ? introSection.contentText : "", teacherName);
    if (bio.length < 28) {
      const ovBio = cleanTeacherBioText(overviewText, teacherName);
      if (ovBio.length > bio.length) bio = ovBio;
    }
    if (bio.length < 24 && teacher.bio) {
      bio = cleanTeacherBioText(teacher.bio, teacherName);
    }
    if (!bio) {
      const uni = fullTeacher.collectionUniversity || teacher.unit || "高校科研院所";
      const title = (fullTeacher.titles && fullTeacher.titles[0]) || teacher.title || "专家学者";
      const dirs = Array.isArray(fullTeacher.researchDirections) && fullTeacher.researchDirections.length
        ? fullTeacher.researchDirections.slice(0, 4).join("、")
        : (teacher.field || "重点产业关键技术");
      bio = `${teacherName}，${uni}${title}，长期深耕${dirs}方向研究与产学研协同创新。`;
    }
    if (bio.length > 130) {
      bio = `${bio.slice(0, 128)}…`;
    }

    const hasBio = allText.replace(/\s+/g, "").length >= 80;
    const hasPhoto = (fullTeacher.media || []).some((m) => m
      && m.profilePhotoCandidate
      && m.status === "downloaded"
      && m.reviewStatus === "approved"
      && m.localPath);

    // 1. 匹配真实成果库中以该专家为完成人的成果
    const linkedAchievements = (repositoryReady() && Array.isArray(repository.achievements) && teacherName)
      ? repository.achievements.filter((a) => {
          const achievers = (a.fields && a.fields.achievers && a.fields.achievers.values) || [];
          return achievers.includes(teacherName);
        })
      : [];

    // 2. 提取专利成果、项目经验与合作历史条目
    const patentItems = [];
    const seenPatents = new Set();
    const projectItems = [];
    const seenProjects = new Set();
    const collabItems = [];
    const seenCollabs = new Set();

    sections.forEach((sec) => {
      const title = String(sec.sourceTitle || "");
      const body = String(sec.contentText || "");
      const lines = body.replace(/\r/g, "").split(/\n+/).map((l) => l.trim()).filter(Boolean);

      const isPatentSec = /专利|知识产权/.test(title);
      if (isPatentSec || /发明专利|授权专利|专利号|ZL\s*\d|CN\d{6,}/.test(body)) {
        lines.forEach((line) => {
          if (patentItems.length >= 4) return;
          const clean = line.replace(/^\d+[\.、）)]\s*/, "").trim();
          if (clean.length < 8 || clean.length > 140) return;
          if (!isPatentSec && !/专利|ZL\s*\d|CN\d{6,}/.test(clean)) return;
          if (/^部分已授权发明专利|^发明专利|^专利情况|^授权专利|^专利成果$/.test(clean)) return;
          const key = clean.slice(0, 36);
          if (!seenPatents.has(key)) {
            seenPatents.add(key);
            patentItems.push(clean);
          }
        });
      }

      const isProjectSec = /项目|课题|科研/.test(title) && !/论文|论著|专利|教学|课程/.test(title);
      if (isProjectSec || /国家自然科学基金|重点研发计划|863|973|科技重大专项|省自然科学基金|横向项目/.test(body)) {
        lines.forEach((line) => {
          if (projectItems.length >= 4) return;
          const clean = line.replace(/^\d+[\.、）)]\s*/, "").trim();
          if (clean.length < 10 || clean.length > 140) return;
          if (!isProjectSec && !/基金|项目|课题|专项|研发计划/.test(clean)) return;
          if (/^(在研|已结题|纵向|横向|主要|科学)?(科研)?项目(情况)?$/.test(clean)) return;
          const key = clean.slice(0, 32);
          if (!seenProjects.has(key)) {
            seenProjects.add(key);
            projectItems.push(clean);
          }
        });
      }

      const isCollabSec = /横向|合作|转化|交流|兼职|服务/.test(title);
      if (isCollabSec || /企业委托|横向|产学研|联合研发|科技成果转化|专利转让|高访|访问学者|公司/.test(body)) {
        lines.forEach((line) => {
          if (collabItems.length >= 3) return;
          const clean = line.replace(/^\d+[\.、）)]\s*/, "").trim();
          if (clean.length < 10 || clean.length > 140) return;
          if (!isCollabSec && !/横向|委托|产学研|联合|转让|高访|公司|企业|研究院|重点实验室/.test(clean)) return;
          if (/^(横向项目|学术兼职|社会兼职|学术服务|合作交流)$/.test(clean)) return;
          const key = clean.slice(0, 32);
          if (!seenCollabs.has(key)) {
            seenCollabs.add(key);
            collabItems.push(clean);
          }
        });
      }
    });

    // 融合已转化专家记录到合作历史
    (data.talents || []).forEach((talent) => {
      if (Array.isArray(talent.transformedExperts)) {
        const hit = talent.transformedExperts.find((e) => e.name === teacherName);
        if (hit && hit.achievement && !seenCollabs.has(hit.achievement.slice(0, 32))) {
          seenCollabs.add(hit.achievement.slice(0, 32));
          collabItems.unshift(`产学研转化记录：${hit.achievement}`);
        }
      }
    });

    const hasPatent = patentItems.length > 0 || /发明专利|授权专利|专利号|ZL\s*\d|专利/.test(allText);
    const hasAchievements = linkedAchievements.length > 0;
    const hasProjects = projectItems.length > 0 || /国家自然科学基金|重点研发|项目|课题/.test(allText);
    const hasCollab = collabItems.length > 0 || /横向|产学研|合作|联合|转让/.test(allText);
    const hasRichSections = sections.length >= 3;
    const isComplete = hasBio && (hasPatent || hasAchievements) && hasProjects;
    const score = (hasBio ? 2 : 0)
      + (hasPatent ? 4 : 0)
      + (hasAchievements ? 5 : 0)
      + (hasProjects ? 3 : 0)
      + (hasCollab ? 2 : 0)
      + (hasRichSections ? 2 : 0)
      + (hasPhoto ? 1 : 0);

    const result = {
      bio,
      hasBio,
      hasPatent,
      hasAchievements,
      hasProjects,
      hasCollab,
      hasPhoto,
      isComplete,
      score,
      linkedAchievements,
      patentItems,
      projectItems,
      collabItems
    };
    if (cacheKey) teacherCompletenessCache.set(cacheKey, result);
    return result;
  }

  function computeTalentMatchMetrics(teacher, opts = {}) {
    const query = String(opts.query || "").trim();
    const desc = String(opts.desc || "").trim();
    const tag = String(opts.tag || "").trim();
    const category = String(opts.category || "").trim();
    const completeness = teacherCompletenessProfile(teacher);
    const fullTeacher = (teacher.id && collectedTeacherById(teacher.id)) || teacher;
    const name = String(fullTeacher.name || teacher.name || "");
    const uni = String(fullTeacher.collectionUniversity || teacher.unit || "高校院所");
    const dirs = Array.isArray(fullTeacher.researchDirections) && fullTeacher.researchDirections.length
      ? fullTeacher.researchDirections
      : (Array.isArray(teacher.tags) ? teacher.tags : []);
    const industries = Array.from(new Set((fullTeacher.derived || teacher.derived || []).map((d) => d && d.value).filter(Boolean)));
    const fullText = [name, uni, dirs.join(" "), industries.join(" "), completeness.bio, completeness.patentItems.join(" "), completeness.projectItems.join(" ")].join(" ").toLowerCase();

    // 确定性哈希，保证不同专家拥有差异化且稳定的五维雷达分布
    const seedStr = `${teacher.id || name}|${query}|${desc}|${tag}|${category}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i += 1) {
      hash = ((hash << 5) - hash + seedStr.charCodeAt(i)) >>> 0;
    }

    const searchTerms = [];
    if (query) searchTerms.push(query.toLowerCase());
    if (tag && tag !== "全部") searchTerms.push(tag.toLowerCase());
    if (category) searchTerms.push(category.toLowerCase());
    if (desc) {
      desc.toLowerCase().split(/[\s,，、。；;：:\/（）()]+/).filter((t) => t.length >= 2).forEach((t) => searchTerms.push(t));
    }
    const uniqueTerms = Array.from(new Set(searchTerms));
    const hitTerms = uniqueTerms.filter((t) => fullText.includes(t));

    // 提取真实档案各维证据，拉开发散度与区分度
    const sections = Array.isArray(fullTeacher.sections) ? fullTeacher.sections : [];
    const sectionText = sections.map((s) => `${s.sourceTitle || ""} ${s.contentText || ""}`).join(" ");
    const dirText = dirs.join(" ").toLowerCase();
    const bioCoreText = String(completeness.bio || "").replace(/计算机与大数据学院/g, "").toLowerCase();
    const achOnlyText = [
      completeness.linkedAchievements.map((a) => a.title).join(" "),
      completeness.patentItems.join(" ")
    ].join(" ").toLowerCase();
    const projCollabText = [
      completeness.projectItems.join(" "),
      completeness.collabItems.join(" ")
    ].join(" ").toLowerCase();
    const achProjText = `${achOnlyText} ${projCollabText}`;

    const dirHits = uniqueTerms.filter((t) => dirText.includes(t)).length;
    const bioHits = uniqueTerms.filter((t) => bioCoreText.includes(t)).length;
    const achHits = uniqueTerms.filter((t) => achOnlyText.includes(t)).length;
    const projHits = uniqueTerms.filter((t) => projCollabText.includes(t)).length;

    const evidencePool = `${dirText} ${bioCoreText} ${achProjText}`;
    let termFreq = 0;
    uniqueTerms.forEach((t) => {
      if (!t) return;
      let idx = evidencePool.indexOf(t);
      let occ = 0;
      while (idx !== -1 && occ < 4) {
        occ += 1;
        idx = evidencePool.indexOf(t, idx + t.length);
      }
      termFreq += occ;
    });

    const clamp = (val, min, max) => Math.min(max, Math.max(min, Math.round(val)));

    // 五维评分：领域相似度、成果关联度、经验匹配度、科研影响度、技术前沿度
    const domainBase = uniqueTerms.length > 0 ? 48 : 56;
    const domainSim = clamp(
      domainBase
        + Math.min(22, dirHits * 14)
        + Math.min(11, bioHits * 6)
        + Math.min(8, (achHits + projHits) * 4)
        + Math.min(6, Math.max(0, termFreq - 1) * 2)
        + (category && industries.includes(category) ? 6 : 0)
        + (dirs.length >= 3 ? 3 : dirs.length > 0 ? 1 : -3)
        + ((hash % 9) - 4),
      46,
      93
    );

    const achRel = clamp(
      42
        + (completeness.linkedAchievements.length > 0 ? Math.min(26, 8 + completeness.linkedAchievements.length * 6) : 0)
        + (completeness.patentItems.length > 0 ? Math.min(14, completeness.patentItems.length * 4) : (completeness.hasPatent ? 5 : 0))
        + Math.min(10, achHits * 6)
        + (/SCI|论文|论著|获奖|科技进步奖/.test(sectionText) ? 5 : 0)
        + (((hash >> 3) % 11) - 5),
      38,
      92
    );

    const expFit = clamp(
      44
        + (completeness.projectItems.length > 0 ? Math.min(18, completeness.projectItems.length * 5) : (completeness.hasProjects ? 5 : 0))
        + (completeness.collabItems.length > 0 ? Math.min(14, completeness.collabItems.length * 6) : (completeness.hasCollab ? 4 : 0))
        + (/国家自然科学基金|重点研发|科技重大专项|成果转化|横向/.test(`${projCollabText} ${sectionText}`) ? 6 : 0)
        + Math.min(8, projHits * 5)
        + (((hash >> 6) % 11) - 5),
      40,
      91
    );

    const titleRoleText = (fullTeacher.titles || []).concat(fullTeacher.roles || []).join(" ") + " " + (completeness.bio || "");
    const rankBase = /院士|杰青|长江学者|万人计划|百千万人才|国家级.*人才|国家有突出贡献|国务院政府特殊津贴/.test(titleRoleText)
      ? 75
      : (/院长|副院长|主任|教授|研究员|博士生导师|博导/.test(titleRoleText)
        ? 63
        : (/副教授|副研究员|高级工程师|硕士生导师/.test(titleRoleText) ? 52 : 45));
    const sciImpact = clamp(
      rankBase
        + Math.min(8, completeness.linkedAchievements.length * 3)
        + (sections.length >= 4 ? 4 : sections.length >= 2 ? 2 : 0)
        + (((hash >> 9) % 9) - 4),
      42,
      92
    );

    const frontierPool = `${dirText} ${completeness.bio} ${sectionText}`;
    const frontierCount = (frontierPool.match(/人工智能|大模型|Nature|Science|IEEE|SCI|前沿|量子|光子|纳米|基因|免疫|固态|石墨烯|智能/gi) || []).length;
    const hasRecentYear = /202[3-6]/.test(`${sectionText} ${completeness.linkedAchievements.map((a) => a.title).join(" ")}`);
    const techFrontier = clamp(
      47
        + Math.min(18, frontierCount * 3)
        + (hasRecentYear ? 7 : 0)
        + Math.min(8, completeness.patentItems.length * 2)
        + (dirHits > 0 ? 6 : 0)
        + (((hash >> 12) % 11) - 5),
      44,
      92
    );

    const overall = Math.round(domainSim * 0.34 + achRel * 0.24 + expFit * 0.18 + sciImpact * 0.12 + techFrontier * 0.12);

    const matchedDirPreview = dirs.slice(0, 3).join("、") || industries.slice(0, 2).join("、") || "核心科研方向";
    const basisParts = [];
    if (hitTerms.length) {
      basisParts.push(`精准命中「${hitTerms.slice(0, 3).join("、")}」相关语义特征`);
    } else if (category) {
      basisParts.push(`归属「${category}」核心产业专家梯队`);
    } else {
      basisParts.push(`研究方向聚焦「${matchedDirPreview}」`);
    }
    if (completeness.hasAchievements) {
      basisParts.push(`关联 ${completeness.linkedAchievements.length} 项登记科技成果`);
    } else if (completeness.hasPatent) {
      basisParts.push("具备已授权/公开专利成果储备");
    }
    if (completeness.hasProjects || completeness.hasCollab) {
      basisParts.push("拥有多项科研项目与产学研协作经验");
    }

    const matchPoints = [
      {
        dim: "领域相似度",
        score: domainSim,
        detail: `${uni}核心学者，聚焦「${matchedDirPreview}」${hitTerms.length ? `，与检索目标「${hitTerms.slice(0, 2).join(" / ")}」高度重合` : "，与福建省重点产业链技术诉求高度契合"}。`
      },
      {
        dim: "成果关联度",
        score: achRel,
        detail: completeness.hasAchievements
          ? `名下关联「${completeness.linkedAchievements[0].title}」等 ${completeness.linkedAchievements.length} 项登记成果${completeness.patentItems.length ? `及 ${completeness.patentItems.length} 项专利` : ""}，转化基础扎实。`
          : (completeness.patentItems.length
            ? `档案收录「${completeness.patentItems[0].slice(0, 32)}」等专利成果，具备知识产权转化条件。`
            : `在「${matchedDirPreview}」方向持续产出高水平论文与技术方案，学术积累深厚。`)
      },
      {
        dim: "经验匹配度",
        score: expFit,
        detail: completeness.projectItems.length
          ? `曾主持或参与「${completeness.projectItems[0].slice(0, 34)}」等科研项目${completeness.collabItems.length ? "，且具备企业横向/产学研合作实绩" : ""}。`
          : `长期承担高校及省部级科研课题，具备完善的项目研发与团队协作交付经验。`
      }
    ];

    return {
      score: overall,
      domainSim,
      achRel,
      expFit,
      sciImpact,
      techFrontier,
      radarDimensions: [
        { name: "领域相似度", value: domainSim },
        { name: "成果关联度", value: achRel },
        { name: "经验匹配度", value: expFit },
        { name: "科研影响度", value: sciImpact },
        { name: "技术前沿度", value: techFrontier }
      ],
      basis: basisParts.join("，") + "。",
      matchPoints
    };
  }

  function talentGraph(talent) {
    const relations = talent.relations || [
      { type: "合作学者", items: ["李院士 (清华大学)", "王研究员 (中科院)"] },
      { type: "关联机构", items: ["宁德时代创新实验室", "福州大学材料学院"] },
      { type: "专利与成果", items: ["固态电池电解质专利", "国家科技进步二等奖"] }
    ];

    const branchTone = (type) => {
      if (String(type).includes("机构")) return "branch-org";
      if (String(type).includes("成果") || String(type).includes("专利")) return "branch-output";
      return "branch-peer";
    };

    const centerPhoto = teacherPhotoUrl(talent);
    const centerInitial = escapeHtml(String(talent.name || "").slice(0, 1));
    const centerAvatarInner = centerPhoto
      ? `<img src="${escapeHtml(centerPhoto)}" alt="${escapeHtml(talent.name)}头像" loading="lazy" style="width:100%; height:100%; object-fit:cover; object-position:center 16%; border-radius:inherit; display:block;" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='grid';"><span style="display:none; width:100%; height:100%; place-items:center;">${centerInitial}</span>`
      : centerInitial;

    return `<div class="talent-graph">
      <div class="graph-center">
        <div class="center-avatar" style="overflow:hidden;">${centerAvatarInner}</div>
        <div class="center-info">
          <b>${escapeHtml(talent.name)}</b>
          <span>核心人才节点 · ${relations.reduce((sum, r) => sum + (r.items ? r.items.length : 0), 0)} 项关联</span>
        </div>
      </div>
      <div class="graph-branches">
        ${relations.map((rel) => `
          <div class="graph-branch ${branchTone(rel.type)}">
            <div class="branch-line"></div>
            <div class="branch-content">
              <span class="branch-label">${escapeHtml(rel.type)}</span>
              ${(rel.items || []).map((item) => {
                if (item && typeof item === "object" && item.href) {
                  return `<a class="chip" href="${item.href}" style="color:var(--brand-primary); border-color:#bfdbfe; text-decoration:none;">${escapeHtml(item.label)}</a>`;
                }
                return `<span class="chip">${escapeHtml(typeof item === "object" ? item.label : item)}</span>`;
              }).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </div>`;
  }

  function repositoryTalentDetailPage(teacher) {
    const titles = (teacher.titles || []).filter(Boolean);
    const industries = Array.from(new Set((teacher.derived || []).map((item) => item.value).filter(Boolean)));
    const researchDirections = (teacher.researchDirections || []).filter(Boolean);
    const roles = (teacher.roles || []).filter(Boolean);
    const facts = [
      detailFact("graduation-cap", "所属大学", teacher.collectionUniversity),
      detailFact("badge-check", "职称", titles.join("、")),
      detailFact("microscope", "研究方向", researchDirections.join("、")),
      detailFact("briefcase", "职务", roles.join("、"))
    ].join("");
    return `
      ${pageHead("人才画像", "科研主页与产业关联", "talentRadar")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: var(--brand-primary); padding: 20px 16px 16px; height: auto; min-height: 104px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 20px; line-height: 1.35; color: #ffffff; margin: 0 0 8px 0;">${escapeHtml(teacher.name)}</h2>
          ${teacher.collectionUniversity ? `<p style="margin:0 0 10px; color:rgba(255,255,255,0.82); font-size:12px;">${escapeHtml(teacher.collectionUniversity)}</p>` : ""}
          ${titles.length ? `<div class="chip-row" style="align-items:center;">${titles.map((title) => `<span class="chip" style="background:rgba(255,255,255,0.2); color:#ffffff; font-weight:600; border:none;">${escapeHtml(title)}</span>`).join("")}</div>` : ""}
        </div>
        <div class="rpc-main" style="padding-top:16px;">
          ${industries.length ? `<div class="chip-row" style="margin-bottom:16px;">${industries.map((industry) => `<span class="chip ai">${escapeHtml(industry)}</span>`).join("")}</div>` : ""}
          ${facts ? `<div class="rpc-details-grid">${facts}</div>` : ""}
        </div>
      </div>`)}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${escapeHtml(teacher.id)}" data-title="${escapeHtml(teacher.name)}" data-type="科创人才">收藏/关注</button>
        <a class="action-btn" href="${href("needMatch")}">产业化需求匹配</a>
      </div>
    `;
  }

  function collectedSectionHtml(section) {
    const source = section && (section.safeHtml || section.rawHtml);
    if (!source) {
      return section && section.contentText
        ? `<p>${escapeHtml(section.contentText).replace(/\n/g, "<br>")}</p>`
        : "";
    }

    if (typeof DOMParser === "undefined") {
      return `<p>${escapeHtml(section.contentText || "")}</p>`;
    }

    const parsed = new DOMParser().parseFromString(source, "text/html");
    parsed.querySelectorAll("script,style,iframe,object,embed,form,input,button,img").forEach((element) => element.remove());
    parsed.querySelectorAll("*").forEach((element) => {
      const hasMeaningfulText = String(element.textContent || "").replace(/\u00a0/g, " ").trim();
      const hasRenderableChild = element.querySelector("br,table,ul,ol,li,a");
      if (!hasMeaningfulText && !hasRenderableChild) element.remove();
    });
    parsed.querySelectorAll("a").forEach((link) => {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
    return parsed.body.innerHTML || (section.contentText ? `<p>${escapeHtml(section.contentText).replace(/\n/g, "<br>")}</p>` : "");
  }

  function collectedSectionText(section) {
    return String(section && (section.contentText || section.safeHtml || section.rawHtml) || "")
      .replace(/\u00a0/g, " ")
      .trim();
  }

  function collectedSectionSourceTitle(section) {
    return String((section && section.sourceTitle) || "").replace(/\s*[-—_]{3,}\s*$/g, "").trim();
  }

  function isUnnamedCollectedTitle(title) {
    const normalized = String(title || "").replace(/\s+/g, "").toLowerCase();
    return !normalized || /^(未命名栏目|未命名|无标题|untitled|undefined|null|nan)$/.test(normalized);
  }

  function inferCollectedSectionTitle(section) {
    const text = collectedSectionText(section);
    if (!text) return "";

    const firstLine = text.split(/\n+/).map((line) => line.trim()).find(Boolean) || "";
    const lower = text.toLowerCase();
    const compact = normalizeCollectedText(text);
    const matches = (...patterns) => patterns.some((pattern) => pattern.test(text) || pattern.test(lower) || pattern.test(compact) || pattern.test(firstLine));

    if (/^论文集$/.test(firstLine)) return "论文集";
    if (matches(/post-?doctoral|post-?doc|open until filled|application deadline|seeking post-doctoral|博士后|访问学者|岗位|招收|招聘/i)) return "招生招聘";
    if (matches(/group members|phd students|ms student|team members|团队成员|团队介绍|学生|成员/i)) return "团队成员";
    if (matches(/本科课程教学|研究生课程教学|讲授课程|教学课程|课程教学|课程|教学/i)) return "教学课程";
    if (matches(/professional activities|editorial board|reviewers?|spc\/pc|学术服务|学术兼职|审稿专家|编委|委员/i)) {
      if (matches(/research subjects|research direction|研究方向|研究领域|research directions/i)) return "研究方向与学术服务";
      return "学术服务";
    }
    if (matches(/research subjects|research direction|research directions|研究方向|研究领域|研究内容|本团队围绕|主要包括以下几方面|面向[^。；\n]{0,28}(?:光通信|光互连|机器学习|大模型|通信|智能)/i)) return "研究方向";
    if (matches(/invited talks|学术报告|keynote|大会报告|报告/i)) return "学术报告";
    if (matches(/news[:：]|news：|课题组新闻|研究团队荣获|研究团队成功|研究团队首次|科研动态|成果以|发表于《|成功研制|首次提出|实现了/i)) return "科研动态";
    if (matches(/book chapter|著作|教材|isbn|出版社|book/i) && matches(/journal papers|publication|publications|papers?|论文|发表学术论文|近年期刊论文|invited review articles/i)) return "论文与著作";
    if (matches(/invited review articles|journal papers|publication|publications|papers?|论文|发表学术论文|近年期刊论文/i)) return "论文成果";
    if (matches(/book chapter|著作|教材|isbn|出版社|book/i)) return "著作";
    if (matches(/project|科研项目|国家自然科学基金|国家重点研发计划|基金项目|主持重要科研项目|项目简介|课题/i)) return "科研项目";
    if (matches(/patent|专利|发明专利/i)) return "专利成果";
    if (matches(/award|荣誉|获奖|高被引学者|fellow|奖项|奖励/i)) return "荣誉奖项";
    if (matches(/论文集|paper collection/i)) return "论文集";

    const cleaned = firstLine.replace(/^[\d\.\-、（）()\s]+/, "").replace(/\s+/g, " ").trim();
    if (!cleaned) return "";
    return cleaned.length > 28 ? `${cleaned.slice(0, 28)}…` : cleaned;
  }

  function collectedSectionBaseTitle(section) {
    const explicitTitle = collectedSectionSourceTitle(section);
    if (!isUnnamedCollectedTitle(explicitTitle)) return explicitTitle;
    return inferCollectedSectionTitle(section);
  }

  function collectedSectionTitle(section) {
    const displayTitle = String(section && section.displayTitle || "").trim();
    if (displayTitle) return displayTitle;
    return collectedSectionBaseTitle(section);
  }

  function isGenericCollectedSection(section) {
    return /^(正文|文章|详情|内容)$/i.test(collectedSectionSourceTitle(section));
  }

  function normalizeCollectedText(value) {
    return String(value || "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[\s*_`#>-]+/g, "")
      .toLowerCase();
  }

  function collectedSectionsForDisplay(teacher) {
    const currentSections = (teacher.sections || []).filter((section) => String(section && (section.contentText || section.safeHtml || section.rawHtml) || "").trim());
    const legacySections = (teacher.legacySections || [])
      .filter((section) => String(section && section.rawMarkdown || "").trim())
      .map((section) => ({
        sourceTitle: section.sourceTitle,
        category: section.category,
        contentText: section.rawMarkdown
      }));

    if (!currentSections.length) return legacySections;

    // The current official snapshot is the richest safe HTML representation.
    // Add only legacy sections whose text is demonstrably absent, avoiding a
    // duplicate Markdown copy while retaining older captured-only material.
    const visibleCurrentSections = currentSections.map((section) => isGenericCollectedSection(section)
      ? { ...section, sourceTitle: "主页正文" }
      : section);
    const currentText = normalizeCollectedText(visibleCurrentSections.map((section) => section.contentText || "").join("\n"));
    const supplements = legacySections.filter((section) => {
      const title = collectedSectionTitle(section);
      if (!title || isGenericCollectedSection(section) || title === teacher.name) return false;
      const legacyText = normalizeCollectedText(section.contentText);
      return legacyText.length > 40 && !currentText.includes(legacyText.slice(0, 80));
    });
    return visibleCurrentSections.concat(supplements);
  }

  function collectedSectionBlock(section, index) {
    const title = collectedSectionTitle(section) || "人才主页栏目";
    const content = collectedSectionHtml(section);
    const plainText = String(section && (section.contentText || section.safeHtml || section.rawHtml) || "").trim();
    if (!content || !plainText) return "";
    const lineCount = plainText.split(/\n+/).filter(Boolean).length;
    const isLong = plainText.length > 160 || lineCount > 4;
    return `<article class="collected-data-section" data-section-index="${index}">
      <header class="collected-data-section-head"><h3>${escapeHtml(title)}</h3></header>
      <div class="collected-data-section-body${isLong ? " is-collapsible is-collapsed" : ""}">${content}</div>
      ${isLong ? `<button class="collected-section-toggle" type="button" data-action="toggle-collected-section" aria-expanded="false"><span>展开全部内容</span> ▾</button>` : ""}
    </article>`;
  }

  function collectedHeroFact(label, value) {
    if (!value) return "";
    const text = String(value).trim();
    const isLong = text.length > 44;
    return `<div class="collected-profile-fact"><span>${escapeHtml(label)}</span><div><strong class="collected-profile-fact-val${isLong ? " is-clamped" : ""}">${escapeHtml(text)}</strong>${isLong ? `<button type="button" class="collected-fact-expand-btn" data-action="toggle-hero-fact">展开全部 ▾</button>` : ""}</div></div>`;
  }

  function collectedBasicInfoFacts(module) {
    const labels = ["学历", "职称", "职务", "院系", "单位", "研究方向", "邮箱", "电子邮件", "联系电话", "电话", "办公室", "地址"];
    const moduleTitle = collectedSectionTitle(module);
    if (labels.includes(moduleTitle) && String(module && module.contentText || "").trim()) {
      return [[moduleTitle, String(module.contentText).trim()]];
    }
    const labelPattern = labels.join("|");
    const facts = [];
    let pendingLabel = "";
    String(module && module.contentText || "").replace(/\r/g, "").split(/\n+/).map((line) => line.trim()).filter(Boolean).forEach((line) => {
      const inline = line.match(new RegExp(`^(${labelPattern})\\s*[:：]\\s*(.+)$`));
      if (inline) {
        facts.push([inline[1], inline[2].trim()]);
        pendingLabel = "";
        return;
      }
      if (labels.includes(line.replace(/[：:]$/, ""))) {
        pendingLabel = line.replace(/[：:]$/, "");
        return;
      }
      if (pendingLabel) {
        facts.push([pendingLabel, line]);
        pendingLabel = "";
      }
    });
    return facts.filter(([, value]) => value);
  }

  function collectedTextModuleParts(section, teacherName) {
    const text = String(section && section.contentText || "").replace(/\r/g, "").trim();
    if (!text) return [];
    const headingMatchers = [
      /^基本信息$/,
      /^(?:个人)?(?:简介|概况)$/,
      /^研究方向$/,
      /^联系方式?$/,
      /^(?:学习|教育|工作|任职)经历$/,
      /^(?:主讲|讲授|教学)课程$/,
      /^(?:学历|职称|职务|院系|单位|邮箱|电子邮件|联系电话|电话|办公室|地址)$/,
      /项目(?:[（(][^）)]*[）)])?$/,
      /(?:论著|论文)$/,
      /(?:专利)$/,
      /(?:奖项|荣誉)$/,
      /^招生(?:要求)?$/,
      /^(?:学术)?(?:服务|兼职)$/
    ];
    const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    const sections = [];
    let current = null;
    const preamble = [];
    lines.forEach((line) => {
      const matcher = headingMatchers.find((candidate) => candidate.test(line) && line.length <= 80);
      if (matcher) {
        if (current) sections.push(current);
        current = { sourceTitle: line.replace(/\s*[:：]\s*$/, ""), category: section.category, contentText: "" };
      } else if (current) {
        current.contentText = `${current.contentText}${current.contentText ? "\n" : ""}${line}`;
      } else {
        preamble.push(line);
      }
    });
    if (current) sections.push(current);
    if (!sections.length) return [];
    const preambleText = preamble.join("\n").trim();
    if (preambleText && preambleText !== String(teacherName || "").trim()) {
      sections.unshift({
        sourceTitle: "个人简介",
        category: "profile",
        contentText: preambleText
      });
    }
    return sections.filter((item) => item.contentText.trim());
  }

  function collectedProfileModules(sections, teacherName) {
    const modules = [];
    (sections || []).forEach((section) => {
      const title = collectedSectionTitle(section);
      const isGeneric = isGenericCollectedSection(section) || title === "主页正文";
      const split = isGeneric ? collectedTextModuleParts(section, teacherName) : [];
      if (split.length > 1) {
        modules.push(...split);
      } else if (String(section && (section.contentText || section.safeHtml || section.rawHtml) || "").trim()) {
        modules.push(section);
      }
    });
    const seen = new Set();
    const visibleModules = modules.filter((module) => {
      const key = `${collectedSectionBaseTitle(module)}::${normalizeCollectedText(module.contentText).slice(0, 120)}`;
      if (!module.contentText || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const titleCounts = new Map();
    return visibleModules.map((module) => {
      const baseTitle = collectedSectionBaseTitle(module) || "人才主页栏目";
      const count = (titleCounts.get(baseTitle) || 0) + 1;
      titleCounts.set(baseTitle, count);
      return count === 1
        ? { ...module, displayTitle: baseTitle }
        : { ...module, displayTitle: `${baseTitle} ${count}` };
    });
  }

  function isCollectedBasicFieldTitle(title) {
    return ["基本信息", "学历", "职称", "职务", "院系", "单位", "邮箱", "电子邮件", "联系电话", "电话", "办公室", "地址"].includes(title);
  }

  function collectedProfileModuleTabs(modules) {
    if (!modules.length) return "";
    const tabs = modules.length > 1
      ? `<div class="collected-profile-module-tabs" role="tablist" aria-label="人才主页栏目">${modules.map((module, index) => `<button class="collected-profile-module-tab${index === 0 ? " is-active" : ""}" type="button" role="tab" data-collected-module-tab="true" data-action="select-collected-module" data-module-index="${index}" aria-selected="${index === 0}" aria-controls="collected-profile-module-panel-${index}">${escapeHtml(collectedSectionTitle(module) || "人才主页栏目")}</button>`).join("")}</div>`
      : "";
    const panels = modules.map((module, index) => `<div id="collected-profile-module-panel-${index}" class="collected-profile-module-panel${index === 0 ? "" : " hidden"}" data-collected-module-panel="${index}" role="tabpanel">${collectedSectionBlock(module, index)}</div>`).join("");
    return `<div class="collected-profile-modules">${tabs}<div class="collected-profile-module-panels">${panels}</div></div>`;
  }

  function teacherPhotoUrl(teacherOrItem) {
    if (!teacherOrItem || typeof teacherOrItem !== "object") return "";
    if (typeof teacherOrItem.photoUrl === "string" && teacherOrItem.photoUrl) {
      return teacherOrItem.photoUrl;
    }
    if (teacherOrItem.photo && typeof teacherOrItem.photo.localPath === "string" && teacherOrItem.photo.localPath) {
      return `${getRoot()}data/collected/${teacherOrItem.photo.localPath}`;
    }
    const checkMedia = (list) => (Array.isArray(list) ? list : []).find((item) => item
      && item.profilePhotoCandidate !== false
      && item.status === "downloaded"
      && item.reviewStatus === "approved"
      && item.localPath);
    let media = checkMedia(teacherOrItem.media);
    if (!media && teacherOrItem.id) {
      const colTeacher = collectedTeacherById(teacherOrItem.id);
      if (colTeacher) media = checkMedia(colTeacher.media);
      if (!media && repositoryReady() && Array.isArray(repository.teachers)) {
        const repoTeacher = repository.teachers.find((t) => t.id === teacherOrItem.id);
        if (repoTeacher && repoTeacher.photo && repoTeacher.photo.localPath) {
          return `${getRoot()}data/collected/${repoTeacher.photo.localPath}`;
        }
      }
    }
    return media ? `${getRoot()}data/collected/${media.localPath}` : "";
  }

  function expertAvatarHtml(teacherOrItem, opts = {}) {
    const size = opts.size || 42;
    const radius = opts.radius || "10px";
    const fontSize = opts.fontSize || 16;
    const bg = opts.bg || "linear-gradient(135deg, #2E6BEA, #3B80F5)";
    const color = opts.color || "#ffffff";
    const border = opts.border || "1px solid #D8E7FF";
    const shadow = opts.shadow || "0 2px 6px rgba(15, 23, 42, 0.08)";
    const name = String((teacherOrItem && teacherOrItem.name) || "").trim();
    const initial = escapeHtml(name.slice(0, 1) || "专");
    const photoUrl = teacherPhotoUrl(teacherOrItem);
    if (photoUrl) {
      return `<div class="expert-card-avatar has-photo" style="width:${size}px; height:${size}px; border-radius:${radius}; overflow:hidden; flex-shrink:0; background:#F2F7FF; border:${border};${shadow ? ` box-shadow:${shadow};` : ""}"><img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(name)}头像" loading="lazy" style="width:100%; height:100%; object-fit:cover; object-position:center 16%; display:block;" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';"><span style="display:none; width:100%; height:100%; align-items:center; justify-content:center; background:${bg}; color:${color}; font-size:${fontSize}px; font-weight:700;">${initial}</span></div>`;
    }
    return `<div class="expert-card-avatar" style="width:${size}px; height:${size}px; border-radius:${radius}; background:${bg}; color:${color}; display:flex; align-items:center; justify-content:center; font-size:${fontSize}px; font-weight:700; flex-shrink:0;${shadow ? ` box-shadow:${shadow};` : ""}">${initial}</div>`;
  }

  function collectedProfilePhoto(teacher) {
    const photoUrl = teacherPhotoUrl(teacher);
    const initial = escapeHtml(String(teacher.name || "").slice(0, 1));
    if (!photoUrl) return `<div class="collected-profile-avatar" aria-hidden="true">${initial}</div>`;
    return `<img class="collected-profile-photo" src="${escapeHtml(photoUrl)}" alt="${escapeHtml(teacher.name)}人才照片" style="object-position:center 16%;" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='grid';"><div class="collected-profile-avatar" aria-hidden="true" style="display:none;">${initial}</div>`;
  }

  function collectedTalentDetailPage(teacher) {
    const titles = Array.from(new Set((teacher.titles || []).filter(Boolean)));
    const degrees = Array.from(new Set((teacher.degrees || []).filter(Boolean)));
    const industries = Array.from(new Set((teacher.derived || []).map((item) => item && item.value).filter(Boolean)));
    const researchDirections = Array.from(new Set((teacher.researchDirections || []).filter(Boolean)));
    const roles = Array.from(new Set((teacher.roles || []).filter(Boolean)));
    const affiliations = Array.from(new Set((teacher.affiliations || []).filter(Boolean)));
    const contacts = teacher.contacts || {};

    // 查找该专家的转化成果信息
    let transformedInfo = null;
    (data.talents || []).forEach(talent => {
      if (Array.isArray(talent.transformedExperts)) {
        const found = talent.transformedExperts.find(expert => expert.name === teacher.name);
        if (found) {
          transformedInfo = found;
        }
      }
    });
    const normalizedFactValues = [
      ["学历", degrees.join("、")],
      ["职称", titles.join("、")],
      ["院系/单位", affiliations.join("、")],
      ["研究方向", researchDirections.join("、")],
      ["职务", roles.join("、")],
      ["邮箱", (contacts.emails || []).filter(Boolean).join("、")],
      ["电话", (contacts.phones || []).filter(Boolean).join("、")],
      ["地址", (contacts.addresses || []).filter(Boolean).join("、")]
    ].filter(([, value]) => value);
    const displaySections = collectedSectionsForDisplay(teacher);
    const overview = teacher.homepageOverview && String(teacher.homepageOverview.contentText || teacher.homepageOverview.safeHtml || "").trim()
      ? { sourceTitle: "主页概览", category: "homepageOverview", safeHtml: teacher.homepageOverview.safeHtml, contentText: teacher.homepageOverview.contentText }
      : null;
    const modules = collectedProfileModules((overview ? [overview] : []).concat(displaySections), teacher.name);
    const basicInfoFacts = modules
      .filter((module) => isCollectedBasicFieldTitle(collectedSectionTitle(module)))
      .flatMap(collectedBasicInfoFacts);
    const mergedFactValues = normalizedFactValues.map(([label, value]) => [label, value]);
    basicInfoFacts.forEach(([rawLabel, rawValue]) => {
      const label = rawLabel === "电子邮件" ? "邮箱" : rawLabel === "联系电话" ? "电话" : (rawLabel === "院系" || rawLabel === "单位") ? "院系/单位" : rawLabel;
      const index = mergedFactValues.findIndex((item) => item[0] === label);
      if (index === -1) {
        mergedFactValues.push([label, rawValue]);
        return;
      }
      const existingValues = mergedFactValues[index][1].split("、");
      if (!existingValues.includes(rawValue)) mergedFactValues[index][1] = `${mergedFactValues[index][1]}、${rawValue}`;
    });
    const facts = mergedFactValues
      .map(([label, value]) => collectedHeroFact(label, value))
      .join("");
    const visibleModules = modules.filter((module) => !isCollectedBasicFieldTitle(collectedSectionTitle(module)));
    const introIndex = visibleModules.findIndex((module) => /^(个人简介|主页概览|简介)$/.test(collectedSectionTitle(module)));
    if (introIndex > 0) visibleModules.unshift(visibleModules.splice(introIndex, 1)[0]);
    const aliases = Array.from(new Set((teacher.aliases || []).filter(Boolean)));

    const urlParams = new URLSearchParams(window.location.search);
    const isMatchedView = urlParams.get("matched") === "1";
    const matchOpts = {
      query: urlParams.get("q") || "",
      desc: urlParams.get("desc") || "",
      category: urlParams.get("cat") || "",
      tag: urlParams.get("tag") || ""
    };
    const matchMetrics = isMatchedView ? computeTalentMatchMetrics(teacher, matchOpts) : null;

    const completeness = teacherCompletenessProfile(teacher);
    const linkedAchievements = completeness.linkedAchievements || [];
    const patentItems = completeness.patentItems || [];
    const projectItems = completeness.projectItems || [];
    const collabItems = completeness.collabItems || [];

    let graphRelations = [];
    const orgs = Array.from(new Set([teacher.collectionUniversity, ...(teacher.affiliations || [])])).filter(Boolean).slice(0, 2);
    if (orgs.length) graphRelations.push({ type: "关联机构", items: orgs });

    const outputNodes = [];
    linkedAchievements.slice(0, 2).forEach((ach) => {
      outputNodes.push({
        label: ach.title.length > 20 ? `${ach.title.slice(0, 20)}…` : ach.title,
        href: href("achievementDetail", { id: ach.id })
      });
    });
    if (outputNodes.length < 3 && patentItems.length) {
      patentItems.slice(0, 3 - outputNodes.length).forEach((p) => {
        outputNodes.push(p.length > 22 ? `${p.slice(0, 22)}…` : p);
      });
    }
    if (!outputNodes.length) {
      const directions = (teacher.researchDirections || []).slice(0, 3);
      if (directions.length) outputNodes.push(...directions);
      else outputNodes.push("学术论文", "发明专利");
    }
    graphRelations.push({ type: "专利与成果", items: outputNodes });

    let collaborators = [];
    if (repositoryReady() && repository.teachers) {
      collaborators = repository.teachers
        .filter(t => t.id !== teacher.id && t.collectionUniversity && t.collectionUniversity === teacher.collectionUniversity)
        .map(t => `${t.name} (${t.collectionUniversity})`)
        .slice(0, 3);
    }
    if (!collaborators.length) {
      collaborators = ["李院士 (清华大学)", "王研究员 (中科院)"];
    }
    if (collaborators.length) {
      graphRelations.unshift({ type: "合作学者", items: collaborators });
    }

    const totalGraphNodes = graphRelations.reduce((sum, r) => sum + (r.items ? r.items.length : 0), 0);
    const outputCount = linkedAchievements.length + patentItems.length;

    const patentAndAchievementCards = [];
    linkedAchievements.forEach((ach) => {
      const uiAch = repositoryModel.achievementListItem(ach);
      patentAndAchievementCards.push(`
        <a href="${href("achievementDetail", { id: ach.id })}" style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px; padding:12px; background:#F2F7FF; border:1px solid #D8E7FF; border-radius:10px; text-decoration:none; color:inherit;">
          <div style="flex:1; min-width:0;">
            <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
              <span style="padding:1px 7px; border-radius:4px; background:#D8E7FF; color:#2E6BEA; font-size:10.5px; font-weight:600;">登记科技成果</span>
              ${uiAch.status ? `<span style="font-size:11px; color:#86909C;">${escapeHtml(uiAch.status)}</span>` : ""}
            </div>
            <div style="font-size:13.5px; font-weight:600; color:var(--text-primary); line-height:1.45;">${escapeHtml(ach.title)}</div>
            ${uiAch.meta ? `<div style="font-size:11.5px; color:var(--text-tertiary); margin-top:4px;">${escapeHtml(uiAch.meta)}</div>` : ""}
          </div>
          <span style="color:var(--brand-primary); flex-shrink:0; padding-top:4px;">${icon("chevron-right", 16)}</span>
        </a>
      `);
    });
    patentItems.slice(0, 4).forEach((pText) => {
      patentAndAchievementCards.push(`
        <div style="padding:11px 12px; background:#ffffff; border:1px solid var(--divider); border-left:3px solid #087560; border-radius:10px;">
          <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
            <span style="padding:1px 7px; border-radius:4px; background:#E4FBF2; color:#087560; font-size:10.5px; font-weight:600;">专利 / 知识产权</span>
          </div>
          <div style="font-size:12.5px; color:#4E5969; line-height:1.55;">${escapeHtml(pText)}</div>
        </div>
      `);
    });

    const multiDimCards = `
      <div class="work-panel" style="padding:14px; display:flex; flex-direction:column; gap:12px;">
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
            <strong style="font-size:13px; color:var(--text-primary); display:inline-flex; align-items:center; gap:5px;">${icon("microscope", 14)} 研究领域</strong>
            <span style="font-size:11px; color:var(--text-tertiary);">${industries.slice(0, 2).join(" · ") || "重点科研领域"}</span>
          </div>
          <div class="chip-row" style="margin:0; gap:6px;">
            ${(researchDirections.length ? researchDirections : (industries.length ? industries : ["关键核心技术研究"])).slice(0, 6).map((d) => `<span class="chip" style="height:24px; padding:0 9px; font-size:11.5px; background:#EDF4FF; color:#2E6BEA; border-color:#D8E7FF;">${escapeHtml(d)}</span>`).join("")}
          </div>
        </div>

        <div style="padding-top:10px; border-top:1px solid var(--divider);">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
            <strong style="font-size:13px; color:var(--text-primary); display:inline-flex; align-items:center; gap:5px;">${icon("briefcase", 14)} 项目经验</strong>
            <span style="font-size:11px; color:var(--text-tertiary);">${projectItems.length ? `${projectItems.length} 项代表课题` : "高校科研项目"}</span>
          </div>
          ${projectItems.length
            ? `<ul style="margin:0; padding-left:16px; font-size:12.5px; color:#4E5969; line-height:1.65;">${projectItems.slice(0, 3).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>`
            : `<p style="margin:0; font-size:12.5px; color:#86909C; line-height:1.6;">长期承担${escapeHtml(teacher.collectionUniversity || "高校")}国家级及省部级科研攻关项目，详情可查阅下方主页栏目。</p>`}
        </div>

        <div style="padding-top:10px; border-top:1px solid var(--divider);">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
            <strong style="font-size:13px; color:var(--text-primary); display:inline-flex; align-items:center; gap:5px;">${icon("users", 14)} 合作历史</strong>
            <span style="font-size:11px; color:var(--text-tertiary);">${collabItems.length ? `${collabItems.length} 条协作记录` : "产学研协同"}</span>
          </div>
          ${collabItems.length
            ? `<ul style="margin:0; padding-left:16px; font-size:12.5px; color:#4E5969; line-height:1.65;">${collabItems.slice(0, 3).map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>`
            : `<p style="margin:0; font-size:12.5px; color:#86909C; line-height:1.6;">依托${escapeHtml(teacher.collectionUniversity || "所在高校")}与省内外龙头企业及科研院所保持持续产学研交流合作。</p>`}
        </div>
      </div>
    `;

    const matchedRadarSection = isMatchedView && matchMetrics ? section(
      "AI 五维匹配度分析",
      `综合匹配度 ${matchMetrics.score} 分 · 动态展示该人才与当前需求的匹配关联点`,
      `
        <div class="work-panel" style="padding:14px; display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:10px; background:linear-gradient(135deg, #EDF4FF 0%, #F2F7FF 100%); border:1px solid #D8E7FF;">
            <div style="flex:1; min-width:0;">
              <div style="font-size:11.5px; font-weight:600; color:#2E6BEA; margin-bottom:3px;">AI 匹配依据</div>
              <p style="margin:0; font-size:12.5px; color:#4E5969; line-height:1.55;">${escapeHtml(matchMetrics.basis)}</p>
            </div>
            <div style="flex-shrink:0; text-align:right; padding-left:8px; border-left:1px solid #D8E7FF;">
              <span style="display:block; font-size:10.5px; color:#86909C;">综合匹配度</span>
              <b style="font-size:22px; line-height:1.15; color:var(--brand-primary);">${matchMetrics.score}<small style="font-size:11px; font-weight:600;">分</small></b>
            </div>
          </div>

          ${spiderChart(matchMetrics.radarDimensions)}

          <div style="display:flex; flex-direction:column; gap:8px;">
            <div style="font-size:12px; font-weight:700; color:var(--text-primary);">核心匹配关联点</div>
            ${matchMetrics.matchPoints.map((pt, idx) => `
              <div style="padding:9px 11px; border-radius:8px; background:#F2F7FF; border-left:3px solid ${idx === 0 ? "#2E6BEA" : idx === 1 ? "#087560" : "#4A8DFF"};">
                <div style="display:flex; align-items:center; justify-content:space-between; font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:3px;">
                  <span>${escapeHtml(pt.dim)}</span>
                  <span style="color:${idx === 0 ? "#2E6BEA" : idx === 1 ? "#087560" : "#2E6BEA"};">${pt.score}分</span>
                </div>
                <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55;">${escapeHtml(pt.detail)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      `
    ) : "";

    // 精简顶部徽章标签（去重低级职称，避免与下方信息重复占行）
    const primaryTitles = titles
      .filter((t) => !(t === "副教授" && titles.includes("教授")) && !(t === "硕士生导师" && titles.includes("博士生导师")))
      .slice(0, 2);
    const heroFactsFiltered = mergedFactValues.filter(([label]) => !(label === "职称" && primaryTitles.length));
    const compactFacts = heroFactsFiltered
      .map(([label, value]) => collectedHeroFact(label, value))
      .join("");

    return `
      ${pageHead(isMatchedView ? "人才匹配画像" : "人才画像", isMatchedView ? "五维匹配度 · 个人简介 · 专利成果 · 关系图谱" : "人才库档案 · 个人简介 · 专利成果 · 关系图谱", "talentRadar")}
      <div class="app-workbench collected-profile-workbench">
        <section class="collected-profile-hero" aria-labelledby="collected-teacher-name">
          <div class="collected-profile-hero-main">
            ${collectedProfilePhoto(teacher)}
            <div class="collected-profile-identity">
              <div class="collected-profile-kicker-row">
                <h2 id="collected-teacher-name">${escapeHtml(teacher.name)}</h2>
                ${isMatchedView && matchMetrics
                  ? `<span class="collected-profile-badge">${icon("sparkles", 11)} 匹配度 ${matchMetrics.score}分</span>`
                  : (completeness.isComplete ? `<span class="collected-profile-badge">${icon("badge-check", 11)} 高资质档案</span>` : "")}
              </div>
              ${teacher.collectionUniversity ? `<p class="collected-profile-university">${escapeHtml(teacher.collectionUniversity)}</p>` : ""}
            </div>
          </div>
          ${(primaryTitles.length || industries.length) ? `<div class="chip-row collected-profile-tags">${primaryTitles.map((title) => `<span class="chip collected-profile-title-chip">${escapeHtml(title)}</span>`).join("")}${industries.slice(0, 2).map((industry) => `<span class="chip ai">${escapeHtml(industry)}</span>`).join("")}</div>` : ""}
          ${compactFacts ? `<div class="collected-profile-facts">${compactFacts}</div>` : ""}
          <div class="collected-profile-kpi-strip">
            <div class="collected-profile-kpi">
              <b>${visibleModules.length || 1} 项</b>
              <span>档案栏目</span>
            </div>
            <div class="collected-profile-kpi">
              <b>${outputCount > 0 ? `${outputCount} 项` : (completeness.hasPatent ? "已收录" : "学术论文")}</b>
              <span>专利与成果</span>
            </div>
            <div class="collected-profile-kpi">
              <b>${totalGraphNodes} 个</b>
              <span>图谱节点</span>
            </div>
          </div>
          ${aliases.length ? `<div class="collected-profile-aliases"><strong>别名</strong><span>${aliases.map(escapeHtml).join("、")}</span></div>` : ""}
          ${transformedInfo ? `
            <div class="collected-transform-banner">
              ${icon("award", 14, "#8F5500")}
              <strong style="flex-shrink:0;">成果转化：</strong>
              <span style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(transformedInfo.achievement)}</span>
            </div>
          ` : ""}
        </section>
        ${matchedRadarSection}
        ${section("多维资质档案", "研究领域、项目经验与合作历史", multiDimCards)}
        ${visibleModules.length ? section("人才主页内容", "个人简介与学术履历栏目", collectedProfileModuleTabs(visibleModules)) : ""}
        ${patentAndAchievementCards.length ? section("专利成果与代表性产出", `收录 ${patentAndAchievementCards.length} 项关联专利与科技成果`, `<div style="display:flex; flex-direction:column; gap:8px;">${patentAndAchievementCards.join("")}</div>`) : ""}
        ${section("关系图谱", "合作学者、关联机构与专利成果网络", `<div class="work-panel" style="padding:14px;">${talentGraph({
          name: teacher.name,
          relations: graphRelations
        })}</div>`)}
        <div class="sticky-action split">
          <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${escapeHtml(teacher.id)}" data-title="${escapeHtml(teacher.name)}" data-type="科创人才">${icon("star", 14)} 收藏</button>
          <button class="ghost-btn" type="button" data-action="open-booking" data-target-type="专家学者" data-target-id="${escapeHtml(teacher.id)}" data-target-title="${escapeHtml(teacher.name)}" data-target-route="talentDetail">${icon("calendar-check", 14)} 预约对接</button>
          <a class="action-btn" href="${href("needMatch", { fromType: "专家", fromId: teacher.id, fromTitle: teacher.name, fromDesc: (teacher.researchDirections || []).join("、") })}">需求匹配</a>
        </div>
      </div>
    `;
  }

  function talentProfilePage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const collectedTeacher = collectedTeacherById(id);
    let teacher = collectedTeacher || (repositoryReady() ? repositoryModel.findTeacher(repository, id) : null);

    if (!teacher && id) {
      const team = (data.teams || []).find((item) => item.id === id);
      if (team) {
        const leadName = Array.isArray(team.members) ? team.members[0] : "";
        const matchedTalent = leadName ? (data.talents || []).find((t) => t.name === leadName) : null;
        if (matchedTalent) {
          teacher = {
            id: matchedTalent.id,
            name: matchedTalent.name,
            titles: [matchedTalent.title],
            degrees: [matchedTalent.degree],
            affiliations: [matchedTalent.unit],
            collectionUniversity: matchedTalent.unit,
            researchDirections: matchedTalent.field ? matchedTalent.field.split("、") : [],
            contacts: { emails: [matchedTalent.email], addresses: [matchedTalent.address || matchedTalent.location] },
            homepageOverview: { safeHtml: matchedTalent.bio, contentText: matchedTalent.bio },
            derived: (matchedTalent.tags || []).map((t) => ({ value: t }))
          };
        } else {
          const membersText = Array.isArray(team.members) && team.members.length ? `核心成员：${team.members.join("、")}。` : "";
          const bio = `${team.name}依托${team.school}，聚焦${team.field}方向。${membersText}${team.fitForFujian || ""}`;
          teacher = {
            id: team.id,
            name: team.name,
            titles: [`${team.level || 5}级匹配科研团队`],
            degrees: [],
            affiliations: [team.school],
            collectionUniversity: team.school,
            researchDirections: team.field ? team.field.split("/").map((s) => s.trim()).filter(Boolean) : [],
            contacts: { emails: [], addresses: [team.location] },
            homepageOverview: { safeHtml: bio, contentText: bio },
            derived: [team.school, team.location].filter(Boolean).map((v) => ({ value: v }))
          };
        }
      }
    }

    if (!teacher) {
      const talent = data.talents.find(t => t.id === id) || data.talents[0];
      teacher = {
        id: talent.id,
        name: talent.name,
        titles: [talent.title],
        degrees: [talent.degree],
        affiliations: [talent.unit],
        collectionUniversity: talent.unit,
        researchDirections: talent.field ? talent.field.split("、") : [],
        contacts: { emails: [talent.email], addresses: [talent.address || talent.location] },
        homepageOverview: { safeHtml: talent.bio, contentText: talent.bio },
        derived: (talent.tags || []).map(t => ({ value: t }))
      };
    }
    return collectedTalentDetailPage(teacher);
  }

  function capitalPage() {
    const state = safeReadState();
    const query = (state.capitalQuery || "").toLowerCase();
    const category = state.capitalCategory || "全部";

    let filteredOrgs = data.serviceOrgs.slice(0, 1).filter(item => fuzzyMatch(query, item.name) || fuzzyMatch(query, item.region) || fuzzyMatch(query, item.area));
    let filteredFinance = data.finance.filter(item => fuzzyMatch(query, item.product) || fuzzyMatch(query, item.org) || fuzzyMatch(query, item.industry));

    if (category === "创投机构") {
      filteredFinance = filteredFinance.filter(item => {
        const orgText = (item.org || "").toLowerCase();
        const productText = (item.product || "").toLowerCase();
        return orgText.includes("创投") || orgText.includes("风投") || orgText.includes("投资") ||
               productText.includes("基金") || productText.includes("直投") || productText.includes("股权");
      });
    } else if (category === "科技信贷") {
      filteredFinance = filteredFinance.filter(item => {
        const orgText = (item.org || "").toLowerCase();
        const productText = (item.product || "").toLowerCase();
        return orgText.includes("银行") || orgText.includes("租赁") ||
               productText.includes("贷") || productText.includes("信贷") ||
               productText.includes("融资租赁") || productText.includes("质押");
      });
    } else if (category === "政府引导基金") {
      filteredFinance = filteredFinance.filter(item => {
        const orgText = (item.org || "").toLowerCase();
        const productText = (item.product || "").toLowerCase();
        return orgText.includes("政府") || orgText.includes("引导") ||
               orgText.includes("产业基金") || orgText.includes("产业投资") ||
               orgText.includes("省") && orgText.includes("基金") ||
               orgText.includes("市") && orgText.includes("基金") ||
               orgText.includes("科技厅") || orgText.includes("工信厅") || orgText.includes("发改委") ||
               productText.includes("专项") || productText.includes("子基金");
      });
    }

    const capitalCategoryOptions = [
      { key: "创投机构", label: "创投机构" },
      { key: "科技信贷", label: "科技信贷" },
      { key: "政府引导基金", label: "政府引导基金" }
    ];

    return `
      ${pageHead("资金链", "金融服务与引导基金", "market")}
      <div class="app-workbench">
        <div class="search-filter-toolbar">
          <div class="search-control">
            <span class="search-icon">${icon("search", 18)}</span>
            <input type="text" id="capitalSearchInput" aria-label="搜索资金链机构与金融产品" placeholder="输入机构、金融产品、产业..." value="${escapeHtml(state.capitalQuery || "")}" />
          </div>
          <div class="filter-bar">${filterSelect("capitalCategorySelect", "类型", "filter-capital-cat", capitalCategoryOptions, category)}</div>
        </div>
        ${section("引导基金与产投机构", "重点招引产业落地基金", rows(filteredOrgs.map((item) => row({
          iconName: "building-2",
          title: item.name,
          meta: `${item.region} / ${item.area}`,
          desc: "政府出资设立，引导社会资本投向福建省重点产业的科创企业。",
          route: "orgDetail",
          routeParams: { id: item.id },
          status: "对接"
        }))))}
      ${section("金融产品列表", "", rows(filteredFinance.map((item) => row({
        iconName: "circle-dollar-sign",
        title: item.product,
        meta: `${item.org} / ${item.stage}`,
        desc: `适配产业：${item.industry}`,
        route: "financeDetail",
        routeParams: { id: item.id },
        status: `${item.coverage}%`
      }))))}
      <div class="sticky-action">
        <button class="action-btn" type="button" data-action="add-report" data-title="资金链支持缺口简报">生成资金链简报</button>
      </div>
      </div>
    `;
  }

  function financeDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    let item = data.finance.find(f => f.id === id);

    if (!item) {
      item = data.finance[0];
    }

    // 为没有详细信息的产品生成默认数据
    const detail = {
      amount: item.amount || "具体额度面议",
      rate: item.rate || "利率/费率根据项目评估确定",
      period: item.period || "期限灵活,可协商",
      contact: item.contact || "0591-8888 8888",
      address: item.address || "福建省福州市",
      description: item.description || `${item.product}是${item.org}推出的专业金融服务产品,专注于${item.industry}领域的${item.stage}企业,为科技创新提供有力的资金支持。`,
      conditions: item.conditions || [
        "符合国家产业政策导向",
        "具有一定的技术创新能力",
        "企业经营状况良好",
        "符合准入条件和风控要求"
      ],
      advantages: item.advantages || [
        "专业的行业理解",
        "灵活的产品设计",
        "高效的审批流程",
        "完善的增值服务"
      ],
      process: item.process || [
        "咨询了解产品详情",
        "提交申请材料",
        "机构审核评估",
        "签署相关协议",
        "资金到账使用"
      ],
      cases: item.cases || [
        `某${item.industry.split('/')[0].trim()}企业成功获得支持`,
        `某${item.stage}项目顺利完成融资`,
        `多家企业通过该产品实现快速发展`
      ]
    };

    return `
      ${pageHead("金融产品详情", item.product, "capital")}
      <div class="app-workbench">
        ${section("基本信息", "", `
          <div class="work-panel">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
              <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #6FA4FF 0%, #3B80F5 100%); border-radius: 12px; display: grid; place-items: center;">
                ${icon("circle-dollar-sign", 24, "#ffffff")}
              </div>
              <div style="flex: 1;">
                <h2 style="margin: 0; font-size: 18px; color: var(--text-primary);">${escapeHtml(item.product)}</h2>
                <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">${escapeHtml(item.org)}</div>
              </div>
            </div>

            <div class="info-grid" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
              <div class="info-item" style="background: var(--bg-subtle); padding: 12px; border-radius: 8px;">
                <div style="font-size: 11px; color: var(--text-tertiary); margin-bottom: 4px;">支持阶段</div>
                <div style="font-size: 14px; font-weight: 600; color: var(--text-primary);">${escapeHtml(item.stage)}</div>
              </div>
              <div class="info-item" style="background: var(--bg-subtle); padding: 12px; border-radius: 8px;">
                <div style="font-size: 11px; color: var(--text-tertiary); margin-bottom: 4px;">适配产业</div>
                <div style="font-size: 14px; font-weight: 600; color: var(--text-primary);">${escapeHtml(item.industry)}</div>
              </div>
              <div class="info-item" style="background: var(--bg-subtle); padding: 12px; border-radius: 8px;">
                <div style="font-size: 11px; color: var(--text-tertiary); margin-bottom: 4px;">支持额度</div>
                <div style="font-size: 14px; font-weight: 600; color: var(--brand-primary);">${escapeHtml(detail.amount)}</div>
              </div>
              <div class="info-item" style="background: var(--bg-subtle); padding: 12px; border-radius: 8px;">
                <div style="font-size: 11px; color: var(--text-tertiary); margin-bottom: 4px;">成本/费率</div>
                <div style="font-size: 14px; font-weight: 600; color: var(--brand-primary);">${escapeHtml(detail.rate)}</div>
              </div>
            </div>
          </div>
        `)}

        ${section("产品介绍", "", `
          <div class="work-panel">
            <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.6;">
              ${escapeHtml(detail.description)}
            </div>
          </div>
        `)}

        ${section("申请条件", "", `
          <div class="work-panel">
            <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: var(--text-secondary); line-height: 1.8;">
              ${detail.conditions.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
        `)}

        ${section("产品优势", "", `
          <div class="work-panel">
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
              ${detail.advantages.map(a => `
                <div style="background: var(--bg-subtle); padding: 8px 12px; border-radius: 6px; font-size: 12px; color: var(--text-secondary); display: flex; align-items: center; gap: 6px;">
                  ${icon("check", 14, "var(--brand-primary)")}
                  <span>${escapeHtml(a)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `)}

        ${section("办理流程", "", `
          <div class="work-panel">
            <div style="display: flex; flex-direction: column; gap: 16px;">
              ${detail.process.map((step, idx) => `
                <div style="display: flex; gap: 12px; align-items: flex-start;">
                  <div style="width: 24px; height: 24px; background: var(--brand-primary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; flex-shrink: 0;">${idx + 1}</div>
                  <div style="flex: 1; font-size: 14px; color: var(--text-primary); line-height: 1.6; padding-top: 2px;">${escapeHtml(step)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `)}

        ${section("服务案例", "", `
          <div class="work-panel">
            <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: var(--text-secondary); line-height: 1.8;">
              ${detail.cases.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
        `)}

        ${section("联系方式", "", `
          <div class="work-panel">
            <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 6px;">
              <strong>咨询电话：</strong>${escapeHtml(detail.contact)}
            </div>
            <div style="font-size: 13px; color: var(--text-secondary);">
              <strong>机构地址：</strong>${escapeHtml(detail.address)}
            </div>
          </div>
        `)}

        <div class="sticky-action split">
          <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${escapeHtml(item.id)}" data-title="${escapeHtml(item.product)}" data-type="金融产品">收藏产品</button>
          <button class="action-btn" type="button" data-action="open-booking" data-target-type="金融产品" data-target-id="${escapeHtml(item.id)}" data-target-title="${escapeHtml(item.product)}" data-target-route="financeDetail">预约咨询</button>
        </div>
      </div>
    `;
  }


  function expertHistoryPage() {
    const history = store.read().expertHistory || [];
    return `
      ${pageHead("查询记录回溯", "结构化持久存储与二次筛选", "expertSearch")}
      <div class="app-workbench">
        <div class="history-toolbar">
          <span>${icon("search", 16)}</span>
          <input type="text" id="expert-history-filter" aria-label="筛选查询记录" placeholder="筛选查询记录" data-action="filter-expert-history">
        </div>
        <div class="work-panel history-list">
          ${history.length === 0 ? `<div class="empty-state">${icon("search", 24)}<b>暂无查询记录</b><a class="action-btn" href="${href("expertSearch")}">开始人才匹配</a></div>` : 
            history.map(item => `
              <div class="history-item" data-query="${item.query}" style="border-bottom:1px solid var(--divider); padding:12px 0;">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <b style="font-size:14px; color:var(--text-primary);">${item.query}</b>
                  <span style="font-size:10px; color:var(--text-tertiary);">${item.time}</span>
                </div>
                <div style="font-size:11px; color:var(--text-secondary);">
                  匹配到专家：<span style="color:var(--brand-primary);">${item.results.join("、")}</span>
                </div>
              </div>
            `).join("")
          }
        </div>
      </div>
    `;
  }

  function policyFlow(activeLevel = "") {
    const levels = [
      { level: "国家", items: ["宏观战略指引", "国家重点研发计划", "重大科技专项"] },
      { level: "省级", items: ["促进成果转化", "高新技术企业扶持", "省级研发平台"] },
      { level: "市级", items: ["第三代半导体扶持", "专精特新奖励", "重点实验室配套"] },
      { level: "区级", items: ["租金减免配套", "人才落户补贴", "研发投入奖励"] }
    ];
    return `<div class="policy-flow-chart">
      ${levels.map((lvl) => `
        <div class="policy-flow-row">
          <div class="policy-flow-level">${lvl.level}</div>
          <div class="policy-flow-items">
            ${lvl.items.map((item) => `
              <button type="button" class="policy-flow-item ${activeLevel === lvl.level ? "active" : ""}" data-action="filter-policy-level" data-level="${lvl.level}" data-label="${item}">${item}</button>
            `).join("")}
          </div>
        </div>
      `).join("")}
    </div>`;
  }

  function policyChainPage() {
    const state = safeReadState();
    const query = (state.policyQuery || "").toLowerCase();
    const activeLevel = state.policyLevelFilter || "";
    const filteredPolicies = data.policies.filter((p) => {
      if (activeLevel && !(p.level || "").includes(activeLevel)) return false;
      return fuzzyMatch(query, p.title) || fuzzyMatch(query, p.level) || fuzzyMatch(query, p.condition);
    });

    return `
      ${pageHead("政策链管理", "政策图谱与执行跟踪", "home")}
      <div class="app-workbench">
        <div class="search-filter-toolbar">
          <div class="search-control">
            <span class="search-icon">${icon("search", 18)}</span>
            <input type="text" id="policySearchInput" aria-label="搜索政策" placeholder="输入政策标题、层级、条件..." value="${escapeHtml(state.policyQuery || "")}" />
          </div>
        </div>
      ${section("政策图谱", activeLevel ? `当前已筛选：${activeLevel}政策（再次点击取消）` : "点击任意层级节点筛选下方政策列表", `<div class="work-panel">${policyFlow(activeLevel)}</div>`)}
      ${section("产业覆盖矩阵", "", `<div class="work-panel">${bars([{ name: "新能源", value: 86 }, { name: "电子信息", value: 82 }, { name: "海洋高新", value: 64 }, { name: "生物医药", value: 79 }])}</div>`)}
      ${section(activeLevel ? `政策列表 · ${activeLevel}` : "政策列表", `共 ${filteredPolicies.length} 条政策`, filteredPolicies.length ? rows(filteredPolicies.map((policy) => row({
        iconName: "landmark",
        title: policy.title,
        meta: `${policy.level} / 截止 ${policy.deadline}`,
        desc: policy.condition,
        route: "policyDetail",
        routeParams: { id: policy.id },
        status: `${policy.fit}% 匹配`
      }))) : `<div class="empty-state">${icon("landmark", 24)}<b>当前层级暂无匹配政策</b></div>`)}
      <div class="sticky-action split">
        <a class="ghost-btn" href="${href("policyMatch")}">发起政策匹配</a>
        <button class="action-btn" type="button" data-action="add-reminder">设置政策提醒</button>
      </div>
    `;
  }

  function getAllDemands() {
    const state = safeReadState();
    const custom = (state && Array.isArray(state.customDemands)) ? state.customDemands : [];
    return custom.concat(data.demands || []);
  }

  function marketPage() {
    const state = safeReadState();
    const query = (state.marketQuery || "").toLowerCase();
    const filteredProjects = data.projects.filter(p => fuzzyMatch(query, p.title) || fuzzyMatch(query, p.unit) || fuzzyMatch(query, p.summary));
    const activePanel = state.marketPanel === "demand" ? "demand" : "supply";

    return `
      <div class="hero-head sv-hero">
        <div class="sv-hero__row">
          <div class="sv-hero__copy">
            <h1>供需市场</h1>
            <p>全国供给与福建需求</p>
          </div>
        </div>
        <div class="sv-search-row">
          <label class="sv-search">
            <span class="sv-search__icon" aria-hidden="true">${icon("search", 19)}</span>
            <input type="text" id="marketSearchInput" placeholder="输入项目、需求或政策关键词..." value="${escapeHtml(state.marketQuery || "")}" autocomplete="off" />
          </label>
          <a class="sv-hero__icon" href="${href("filter")}" aria-label="多维筛选">${icon("sliders-horizontal", 20)}</a>
        </div>
      </div>
      <div class="app-workbench sv-workbench">
        <div class="sv-toolbar">
          <div class="segment sv-tabs">
            <button class="${activePanel === "supply" ? "active" : ""}" type="button" data-action="show-panel" data-target="supply">供给广场</button>
            <button class="${activePanel === "demand" ? "active" : ""}" type="button" data-action="show-panel" data-target="demand">需求广场</button>
          </div>
        </div>
        <div id="supply" data-panel class="${activePanel === "supply" ? "" : "hidden"}">
          <section class="section sv-category-section"><div class="task-grid four">
            ${taskCard("projects", "项目雷达", "项目动态", "network", false, "radar")}
            ${taskCard("achievements", "科创成果", "成熟度", "flask-conical", false, "trophy")}
            ${taskCard("talentRadar", "人才库", "多维档案", "users", false, "graduate")}
            ${taskCard("orgs", "找机构", "企业与机构", "building-2", false, "org")}
          </div></section>
          ${section("今日高价值项目", "", rows(filteredProjects.map((project) => row({
            iconText: pcIcon("gem", 24),
            rowClass: "hv-row",
            title: project.title,
            tagsHtml: `<span class="hv-tag hv-tag--school">${icon("building-2", 11)}${escapeHtml(project.unit)}</span><span class="hv-tag hv-tag--city">${icon("map-pin", 11)}${escapeHtml(project.location)}</span>`,
            desc: project.summary,
            route: "projectDetail",
            routeParams: { id: project.id },
            status: "高价值"
          }))))}
        </div>
        <div id="demand" data-panel class="${activePanel === "demand" ? "" : "hidden"}">
          ${demandList("需求广场", query, false, true)}</div>
      </div>
    `;
  }

  function getDemandTypeOptions() {
    // 需求类型选项：首项为「全部需求」，其余带真实条数。
    const allDemands = getAllDemands();
    const demandTypes = [
      "技术需求", "人才需求", "成果需求", "设备需求",
      "资金需求", "市场需求", "政策咨询", "招聘", "产学研"
    ];
    const options = [{ key: "", label: "全部需求", count: allDemands.length }];
    demandTypes.forEach((type) => {
      const count = allDemands.filter((demand) => demand.demandType === type).length;
      if (count > 0) options.push({ key: type, label: type, count });
    });
    return options;
  }

  function demandList(title = "科创需求", query = "", includeFilter = true, filterInHead = false) {
    const q = query.toLowerCase();
    const state = safeReadState();
    const activeType = state.demandType || "";
    const demandTypeOptions = getDemandTypeOptions();
    const allDemands = getAllDemands();

    const filtered = allDemands.filter((demand) => {
      if (activeType && demand.demandType !== activeType) return false;
      return fuzzyMatch(q, demand.title)
        || fuzzyMatch(q, demand.company)
        || fuzzyMatch(q, demand.field)
        || fuzzyMatch(q, demand.demandType);
    });

    const filterBar = `<div class="sv-demand-filter"><div class="filter-bar">${filterSelect("demandTypeFilter", "需求类型", "filter-demand-type", demandTypeOptions, activeType)}</div></div>`;

    return `
      ${includeFilter && !filterInHead ? filterBar : ""}
      ${section(
        `${title}${activeType ? " · " + activeType : ""}`,
        `福建企业/产业需求 · 共 ${filtered.length} 条`,
        filtered.length
          ? rows(filtered.map((demand) => {
            const PC_DEMAND_GLYPH = {
              "技术需求": "dTech",
              "招聘": "dRecruit",
              "产学研": "dIndustry",
              "人才需求": "dTalent",
              "成果需求": "dAchievement",
              "设备需求": "dEquipment",
              "资金需求": "dFunds",
              "市场需求": "dMarket",
              "政策咨询": "policy"
            };
            const URGENCY_TONE = {
              "极高": "urg-extreme",
              "高": "urg-high",
              "中高": "urg-midhigh",
              "中": "urg-mid",
              "低": "urg-low"
            };

            return row({
              iconText: pcIcon(PC_DEMAND_GLYPH[demand.demandType] || "dTech", 24),
              title: demand.title,
              badge: demand.demandType,
              meta: `${demand.company} / ${demand.field}`,
              desc: demand.difficulty,
              route: "demandDetail",
              routeParams: { id: demand.id },
              status: demand.urgency,
              statusTone: URGENCY_TONE[demand.urgency] || "urg-mid"
            });
          }))
          : `<div class="empty-state">${icon("info", 24)}<b>该类型暂无需求</b></div>`,
        filterInHead ? filterBar : ""
      )}
    `;
  }

  function policyList(title = "政策通知", query = "") {
    const q = query.toLowerCase();
    const filtered = data.policies.filter(policy => fuzzyMatch(q, policy.title) || fuzzyMatch(q, policy.level) || fuzzyMatch(q, policy.condition));
    return section(title, "国家/省/市/区四级政策", rows(filtered.map((policy) => row({
      iconName: "file-text",
      title: policy.title,
      meta: `${policy.level} / 截止 ${policy.deadline}`,
      desc: policy.condition,
      route: "policyDetail",
      routeParams: { id: policy.id },
      status: `${policy.fit}%`
    }))));
  }

  function projectsPage() {
    return `
      ${pageHead("项目雷达列表", "全国高校与科研院所项目", "market")}
      ${section("技术领域筛选", "", chips(["新能源", "电子信息", "海洋高新", "生物医药", "新材料"], "新能源", "toast"))}
      ${section("项目卡片", "根据所选技术领域智能推荐", rows(data.projects.map((project) => row({
        iconName: "network",
        title: project.title,
        meta: `${project.unit} / ${project.location}`,
        desc: project.progress,
        route: "projectDetail",
        routeParams: { id: project.id },
        status: project.tags.includes("高价值") ? "高价值" : "查看"
      }))))}
    `;
  }

  function achievementIconName(achievement) {
    const field = (achievement.fields || {}).achievementType;
    const type = typeof field === "string" ? field : (field && field.value) || "";
    if (type === "基础理论") return "atom";
    if (type === "应用技术") return "microchip";
    if (type === "软科学") return "file-text";
    if (achievement.entityType === "project") return "network";
    if (achievement.entityType === "aiCase") return "sparkles";
    return "flask-conical";
  }

  function achievementsPage() {
    if (!repositoryReady()) {
      return `${pageHead("找成果", "全国科技成果专题导航", "market")}<div class="app-workbench">${repositoryError()}</div>`;
    }
    const state = safeReadState();
    const query = (state.achievementQuery || "").toLowerCase();
    const activeCat = state.achievementCategory || "";

    // 合并数据源：repository.achievements（按年份倒序） + data.projects + aiCases.achievements
    const sortedRepoAchievements = repository.achievements.slice().sort((a, b) => achievementYearValue(b) - achievementYearValue(a));
    const allAchievements = [
      ...sortedRepoAchievements,
      ...(data.projects || []).map(p => ({
        id: p.id,
        entityType: 'project',
        title: p.title,
        collectionUniversity: p.unit,
        summary: p.summary || p.moat || '',
        fields: { tags: p.tags || [] },
        derived: []
      })),
      ...(data.aiCases || []).flatMap(c => (c.achievements || []).map(a => ({
        id: a.id,
        entityType: 'aiCase',
        title: a.name,
        collectionUniversity: a.source,
        summary: a.summary || '',
        fields: {
          tags: [a.field],
          achievementLevel: a.level,
          achievementType: a.type
        },
        derived: a.keywords ? a.keywords.split('；').map(k => ({ value: k })) : []
      })))
    ];

    // 分区取自采集流水线的 industry 标签，保证每格都有真实成果。
    const achievementCategories = industryTagOptions(allAchievements, "全部成果");

    const filteredAchievements = allAchievements.filter(ach => {
      // 分区按流水线的 industry 标签精确匹配。标签不在正文里，不能用文本包含。
      if (activeCat && !hasIndustryTag(ach, activeCat)) return false;
      if (!query) return true;
      const item = repositoryModel.achievementListItem(ach);
      return fuzzyMatch(query, item.title) || fuzzyMatch(query, item.meta) || fuzzyMatch(query, item.description);
    });

    const achievementRows = filteredAchievements.map((achievement) => {
      const item = repositoryModel.achievementListItem(achievement);
      return row({
        iconName: achievementIconName(achievement),
        title: escapeHtml(item.title),
        meta: escapeHtml(item.meta),
        desc: escapeHtml(item.description),
        route: "achievementDetail",
        routeParams: { id: item.id },
        status: escapeHtml(item.status)
      });
    });
    return `
      ${pageHead("找成果", "全国科技成果专题导航", "market")}
      <div class="app-workbench">
        <div class="search-filter-toolbar">
          <div class="search-control">
            <span class="search-icon">${icon("search", 18)}</span>
            <input type="text" id="achievementSearchInput" aria-label="搜索科技成果" placeholder="输入成果名称、领域、关键词..." value="${escapeHtml(state.achievementQuery || "")}" />
          </div>
          <div class="filter-bar">${filterSelect("achievementCatSelect", "产业领域", "filter-achievement-cat", achievementCategories, activeCat)}</div>
        </div>
        ${section("", `共 ${filteredAchievements.length} 项成果`, rows(achievementRows))}
      </div>
    `;
  }

  function orgsPage() {
    const state = safeReadState();
    const query = (state.orgQuery || "").toLowerCase();
    const activeRegion = state.orgRegion || "全部";

    // 统计数据
    const totalOrgs = data.serviceOrgs.length;
    const totalExperts = data.serviceOrgs.reduce((sum, org) => sum + org.experts, 0);
    const totalCases = data.serviceOrgs.reduce((sum, org) => sum + org.cases, 0);

    // 筛选机构
    let filteredOrgs = data.serviceOrgs.filter(item =>
      fuzzyMatch(query, item.name) ||
      fuzzyMatch(query, item.area) ||
      fuzzyMatch(query, item.location)
    );

    // 按区域筛选
    if (activeRegion !== "全部") {
      filteredOrgs = filteredOrgs.filter(org => org.region === activeRegion);
    }

    // 区域选项
    const regions = ["全部", "华东", "华中", "华南", "华北", "西南", "西北", "东北"];

    // 统计每个区域的机构数量
    const regionCounts = {};
    regions.forEach(region => {
      if (region === "全部") {
        regionCounts[region] = data.serviceOrgs.length;
      } else {
        regionCounts[region] = data.serviceOrgs.filter(org => org.region === region).length;
      }
    });

    // 构建下拉选项
    const regionOptions = regions.map(region => ({
      key: region,
      label: region,
      count: regionCounts[region]
    }));

    const orgRows = filteredOrgs.map((item) => row({
      iconName: "building-2",
      title: item.name,
      meta: `${item.region} · ${item.location} · ${item.level}`,
      desc: `${item.area} · 服务案例 ${item.cases} 项 · 专家团队 ${item.experts} 人`,
      route: "orgDetail",
      routeParams: { id: item.id },
      status: `${item.fit}% 匹配`
    }));

    return `
      ${pageHead("找机构", "企业与服务机构资源库", "market")}
      <div class="app-workbench">
        <div class="search-filter-toolbar">
          <div class="search-control">
            <span class="search-icon">${icon("search", 18)}</span>
            <input type="text" id="orgSearchInput" aria-label="搜索服务机构" placeholder="输入机构名称、核心业务..." value="${escapeHtml(state.orgQuery || "")}" />
          </div>

          <div class="filter-bar">
            ${filterSelect("orgRegionSelect", "区域", "filter-org-region", regionOptions, activeRegion)}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; padding: 0 4px;">
          <div style="background: linear-gradient(135deg, #4A8DFF 0%, #3B80F5 100%); border-radius: 12px; padding: 16px; color: white;">
            <div style="font-size: 28px; font-weight: 700; margin-bottom: 4px;">${totalOrgs}</div>
            <div style="font-size: 13px; opacity: 0.9;">服务机构总数</div>
          </div>
          <div style="background: linear-gradient(135deg, #6FA4FF 0%, #2B72E8 100%); border-radius: 12px; padding: 16px; color: white;">
            <div style="font-size: 28px; font-weight: 700; margin-bottom: 4px;">${totalExperts}</div>
            <div style="font-size: 13px; opacity: 0.9;">专家总人数</div>
          </div>
          <div style="background: linear-gradient(135deg, #35E2C3 0%, #11DDB0 100%); border-radius: 12px; padding: 16px; color: white;">
            <div style="font-size: 28px; font-weight: 700; margin-bottom: 4px;">${totalCases}</div>
            <div style="font-size: 13px; opacity: 0.9;">服务案例总数</div>
          </div>
        </div>

        ${section(
          "",
          `共 ${filteredOrgs.length} 家机构`,
          rows(orgRows)
        )}
      </div>
    `;
  }

  function projectDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const project = data.projects.find(p => p.id === id) || data.projects[0];

    // 生成项目匹配雷达图
    const projectRadarChart = project.radar && project.radar.length === 5 ? `
      <div class="work-panel" style="padding: 20px; display: flex; flex-direction: column; align-items: center;">
        <svg width="280" height="280" viewBox="0 0 280 280" style="max-width: 100%;">
          ${(() => {
            const size = 280;
            const center = size / 2;
            const maxRadius = 100;
            const levels = 5;
            const dimensions = [
              { label: "技术领域匹配度", value: project.radar[0] },
              { label: "产业链契合度", value: project.radar[1] },
              { label: "成果成熟度", value: project.radar[2] },
              { label: "团队实力", value: project.radar[3] },
              { label: "政策导向匹配", value: project.radar[4] }
            ];
            const angleStep = (Math.PI * 2) / dimensions.length;

            function getPoint(index, value, radius) {
              const angle = angleStep * index - Math.PI / 2;
              const r = (value / 100) * radius;
              return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) };
            }

            let gridPaths = '';
            for (let i = 1; i <= levels; i++) {
              const r = (maxRadius / levels) * i;
              const points = dimensions.map((_, idx) => {
                const p = getPoint(idx, 100, r);
                return `${p.x},${p.y}`;
              }).join(' ');
              gridPaths += `<polygon points="${points}" fill="none" stroke="#E5E8EF" stroke-width="1"/>`;
            }

            let axisLines = '';
            dimensions.forEach((_, idx) => {
              const p = getPoint(idx, 100, maxRadius);
              axisLines += `<line x1="${center}" y1="${center}" x2="${p.x}" y2="${p.y}" stroke="#E5E8EF" stroke-width="1"/>`;
            });

            const dataPoints = dimensions.map((dim, idx) => {
              const p = getPoint(idx, dim.value, maxRadius);
              return `${p.x},${p.y}`;
            }).join(' ');

            let labels = '';
            dimensions.forEach((dim, idx) => {
              const p = getPoint(idx, 100, maxRadius + 25);
              labels += `
                <text x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="middle" fill="#4E5969" font-size="12" font-weight="500">
                  ${dim.label}
                </text>
                <text x="${p.x}" y="${p.y + 14}" text-anchor="middle" dominant-baseline="middle" fill="#4A8DFF" font-size="14" font-weight="700">
                  ${dim.value}
                </text>
              `;
            });

            return gridPaths + axisLines +
                   `<polygon points="${dataPoints}" fill="rgba(14, 165, 233, 0.2)" stroke="#4A8DFF" stroke-width="2"/>` +
                   dimensions.map((dim, idx) => {
                     const p = getPoint(idx, dim.value, maxRadius);
                     return `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#4A8DFF"/>`;
                   }).join('') + labels;
          })()}
        </svg>
      </div>
    ` : '';

    return `
      ${pageHead("项目详情", "摘要、资讯、人员、时间线", "projects")}
      ${section(project.title, `${project.unit} / ${project.location}`, `<div class="work-panel"><p>${project.summary}</p><div class="chip-row">${project.tags.map((tag) => `<span class="chip ai">${tag}</span>`).join("")}</div></div>`)}
      ${projectRadarChart ? section("项目匹配分析", "AI 生成的五维匹配度评估", projectRadarChart) : ''}
      ${section("最新动态/新闻资讯", "", rows([row({ iconName: "newspaper", title: "中试验证取得新进展", meta: "全国科技情报动态 / 06-21", desc: project.progress, action: `data-action="expand"`, status: "展开" })]))}
      ${section("核心科研人员", "", rows(data.teams[0].members.map((name) => {
        let teacher = null;
        if (repositoryReady()) teacher = repositoryModel.searchTeachers(repository, name, 1)[0];
        if (!teacher) teacher = collectedTeacherSearch(name, 1)[0];
        const talent = data.talents.find(t => t.name === name);

        let iconName = "user-round", title = name, meta = "科研专家", desc = "专家信息暂未完善。", route = "talentDetail", routeParams = { id: "lu" };

        if (teacher) {
          meta = `${teacher.titles?.[0] || "专家学者"} · ${teacher.collectionUniversity || teacher.affiliations?.[0] || "高校院所"}`;
          desc = `
            <div style="display:flex; flex-direction:column; gap:4px; margin-top:4px;">
              <div style="display:flex; align-items:center; gap:4px;"><small>${icon("map-pin", 12)}</small>${teacher.collectionUniversity || "暂无"}</div>
              <div style="display:flex; align-items:center; gap:4px;"><small>${icon("mail", 12)}</small>${teacher.email || "暂无"}</div>
              <div style="color:var(--text-secondary); font-size:11px;">${(teacher.researchDirections ? teacher.researchDirections.join("、") : "").substring(0, 50)}...</div>
            </div>
          `;
          routeParams = { id: teacher.id };
        } else if (talent) {
          meta = `${talent.title} · ${talent.unit}`;
          desc = `
            <div style="display:flex; flex-direction:column; gap:4px; margin-top:4px;">
              <div style="display:flex; align-items:center; gap:4px;"><small>${icon("map-pin", 12)}</small>${talent.address}</div>
              <div style="display:flex; align-items:center; gap:4px;"><small>${icon("mail", 12)}</small>${talent.email}</div>
              <div style="color:var(--text-secondary); font-size:11px;">${talent.field.substring(0, 50)}...</div>
            </div>
          `;
          routeParams = { id: talent.id };
        }
        return row({ iconName, title, meta, desc, route, routeParams });
      })))}
      ${section("项目时间线", "节点可展开技术护城河、成果和脉络", `<div class="work-panel timeline">
        <div class="timeline-item">技术护城河：${project.moat}</div>
        <div class="timeline-item">支撑成果：3 项发明专利，2 条中试验证记录。</div>
        <div class="timeline-item">发展脉络：实验室配方 → 百 Ah 电芯 → 企业联合验证。</div>
      </div>`)}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${project.id}" data-title="${project.title}" data-type="项目">关注动态</button>
        <a class="action-btn" href="${href("achievementMatch", { fromType: "项目", fromId: project.id, fromTitle: project.title, fromDesc: project.summary || project.progress || "" })}">匹配福建企业</a>
      </div>
    `;
  }

  function renderAchievementCoreAnalysis(item, summary, tags, type, level) {
    const raw = String(summary || "").replace(/\u3000+/g, " ").replace(/\s+/g, " ").trim();
    if (!raw) return "";
    const sentences = raw
      .split(/[。！？；]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 8);
    const clip = (text, max = 92) => {
      const clean = String(text || "").trim();
      return clean.length > max ? `${clean.slice(0, max)}…` : clean;
    };

    // 1. 核心痛点与技术定位
    const problemSentence = sentences.find((s) => /瓶颈|难题|挑战|难以|不足|局限|尚无|痛点|矛盾/.test(s)) || sentences[0] || "";
    const problemText = clip(problemSentence, 105);

    // 2. 核心技术突破（优先提取 1）2）3） 等条列式成果贡献）
    const numberedMatches = [];
    const contribSectionMatch = raw.match(/(?:主要学术成果贡献如下|创新点|主要成果|核心突破)[：:]\s*([\s\S]+?)(?=本项目在|社会经济效益|$)/);
    const contribScope = contribSectionMatch ? contribSectionMatch[1] : raw;
    const numRegex = /(?:^|[\s。；])[1-3][）)．.、]\s*([^。]{12,140})/g;
    let m;
    while ((m = numRegex.exec(contribScope)) !== null && numberedMatches.length < 3) {
      const candidate = m[1].trim();
      if (!/常规.*采用了.*理论比容量低|下一代.*易产生/.test(candidate)) {
        numberedMatches.push(clip(candidate, 84));
      }
    }
    const breakthroughs = numberedMatches.length
      ? numberedMatches
      : sentences
          .filter((s) => /首次|原创|突破|提出|构筑|建立|揭示|研制|开发|设计|协同/.test(s))
          .slice(0, 3)
          .map((s) => clip(s, 84));
    if (!breakthroughs.length && sentences.length > 1) {
      breakthroughs.push(clip(sentences[1], 88));
    }

    // 3. 产业化与学术转化佐证
    const evidenceParts = [];
    const transferHit = sentences.find((s) => /转让|上市企业|合作|应用场景|产学研|产业化|经济效益|落地|推广|临床/.test(s));
    if (transferHit) evidenceParts.push(clip(transferHit, 90));
    const impactHit = sentences.find((s) => /论文|引用|ESI|专利|获奖|领军人才|优青|专家共识|标准/.test(s));
    if (impactHit && impactHit !== transferHit) evidenceParts.push(clip(impactHit, 86));
    if (!evidenceParts.length) {
      evidenceParts.push(`依托${item.collectionUniversity || "高校院所"}研发积累，成果类型为「${type || "应用技术"}」，评价水平达「${level || "国内领先"}」。`);
    }

    // 4. 适配产业与匹配目标企业画像
    const haystack = `${item.title || ""} ${tags.join(" ")} ${raw}`;
    let matchAdvice = "";
    if (/锂|电池|储能|电解质|负极|正极|光伏/.test(haystack)) {
      matchAdvice = "精准适配动力电池、电化学储能系统集成、高端电解液及锂电正负极材料生产企业，可开展专利许可转让、联合中试放大及下一代高比能电池联合开发。";
    } else if (/芯片|半导体|集成电路|光电|传感器|算法|人工智能|视觉/.test(haystack)) {
      matchAdvice = "精准适配集成电路设计、先进封测、智能终端及工业视觉设备制造企业，适合通过 IP 授权、定制化算法移植及产线示范验证实现转化落地。";
    } else if (/药|临床|细胞|基因|肿瘤|治疗|医疗|诊断|疾病/.test(haystack)) {
      matchAdvice = "精准适配创新药研发企业、CDMO/CRO 机构、体外诊断及高端医疗器械企业，适合联合推进临床前研究、临床试验转化及注册申报。";
    } else if (/材料|化工|高分子|催化|膜|涂层|合金|纤维/.test(haystack)) {
      matchAdvice = "精准适配先进化工新材料、特种复合材料及高端装备配套制造企业，适合围绕配方优化、工艺放大及首批次应用开展产学研对接。";
    } else if (/海洋|水产|生态|环保|污水|碳/.test(haystack)) {
      matchAdvice = "精准适配海洋生物资源开发、节能环保工程及绿色低碳制造企业，适合通过技术托管、示范工程共建及成果转化后补助政策联动落地。";
    } else {
      const topTags = tags.slice(0, 3).join("、") || "相关细分领域";
      matchAdvice = `精准适配聚焦「${topTags}」方向的福建省重点产业链骨干企业与专精特新企业，建议结合企业中试需求开展联合研发或成果受让对接。`;
    }

    return `
      <div class="core-analysis-box" style="margin-top:12px; padding:14px; border-radius:12px; background:linear-gradient(180deg, #F2F7FF 0%, #f0f7ff 100%); border:1px solid #D8E7FF;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #D8E7FF;">
          <div style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:700; color:#1D2129;">
            <span style="color:#2E6BEA; display:inline-flex;">${icon("sparkles", 15)}</span>
            <span>核心内容解析</span>
          </div>
          <span style="padding:2px 8px; border-radius:999px; background:#D8E7FF; color:#2E6BEA; font-size:11px; font-weight:600;">AI 匹配解析</span>
        </div>

        <div style="display:flex; flex-direction:column; gap:10px; font-size:12.5px; line-height:1.6; color:#4E5969;">
          <div>
            <div style="font-size:11.5px; font-weight:600; color:#2E6BEA; margin-bottom:3px;">一、核心痛点与攻关方向</div>
            <p style="margin:0;">${escapeHtml(problemText)}</p>
          </div>

          ${breakthroughs.length ? `
          <div>
            <div style="font-size:11.5px; font-weight:600; color:#2E6BEA; margin-bottom:3px;">二、关键技术突破要点</div>
            <ul style="margin:0; padding-left:16px; display:flex; flex-direction:column; gap:4px;">
              ${breakthroughs.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
            </ul>
          </div>` : ""}

          <div>
            <div style="font-size:11.5px; font-weight:600; color:#2E6BEA; margin-bottom:3px;">三、产业化与成果背书</div>
            <p style="margin:0;">${escapeHtml(evidenceParts.join(" "))}</p>
          </div>

          <div style="padding:8px 10px; background:#ffffff; border-radius:8px; border:1px solid #E5E8EF;">
            <div style="font-size:11.5px; font-weight:600; color:#087560; margin-bottom:2px;">四、目标企业匹配解析</div>
            <p style="margin:0; color:#4E5969;">${escapeHtml(matchAdvice)}</p>
          </div>
        </div>

        <details style="margin-top:10px; padding-top:8px; border-top:1px dashed #E5E8EF;">
          <summary style="font-size:11.5px; color:#2E6BEA; font-weight:500; cursor:pointer; user-select:none;">展开查看原始成果简介</summary>
          <p style="margin:8px 0 0; font-size:12px; color:#86909C; line-height:1.65;">${escapeHtml(raw)}</p>
        </details>
      </div>
    `;
  }

  function achievementDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!repositoryReady()) {
      return `${pageHead("科创成果详情", "参数展示、应用匹配", "achievements")}${repositoryError()}`;
    }

    // 多数据源查找：repository.achievements -> data.projects -> data.aiCases.achievements
    let item = repositoryModel.findAchievement(repository, id);

    // 如果在 repository 中找不到，尝试从 data.projects 查找
    if (!item && data.projects) {
      const project = data.projects.find(p => p.id === id);
      if (project) {
        // 将 project 转换为 achievement 格式，保留所有字段
        item = {
          id: project.id,
          entityType: 'project',
          title: project.title,
          collectionUniversity: project.unit,
          summary: { rawValue: project.analysis || project.summary || project.moat || '' },
          fields: {
            tags: project.tags || [],
            completionUnits: [project.unit],
            achievementType: project.maturity || '应用技术',
            achievementLevel: project.field || '国际先进',
            keywords: project.tags || [],
            achievers: project.authors ? [project.authors] : []
          },
          derived: (project.tags || []).map(tag => ({ value: tag })),
          sourceUrls: [],
          // 保留原始 project 数据，用于特殊显示
          _rawProject: project
        };
      }
    }

    // 如果还找不到，尝试从 data.aiCases.achievements 查找
    if (!item && data.aiCases) {
      for (const caseItem of data.aiCases) {
        const achievement = (caseItem.achievements || []).find(a => a.id === id);
        if (achievement) {
          item = {
            id: achievement.id,
            entityType: 'aiCase',
            title: achievement.name,
            collectionUniversity: achievement.source,
            summary: { rawValue: achievement.summary || '' },
            fields: {
              tags: [achievement.field],
              completionUnits: [achievement.source],
              achievementType: achievement.type || '基础理论',
              achievementLevel: achievement.level || '国内领先',
              keywords: achievement.keywords ? achievement.keywords.split('；') : []
            },
            derived: achievement.keywords ? achievement.keywords.split('；').map(k => ({ value: k })) : [],
            sourceUrls: [],
            // 保留原始 achievement 数据
            _rawAchievement: achievement
          };
          break;
        }
      }
    }

    if (!item) {
      return `${pageHead("科创成果详情", "参数展示、应用匹配", "achievements")}${repositoryError("未找到对应科技成果")}`;
    }

    const fields = item.fields || {};
    const value = repositoryModel.fieldValue;
    const values = repositoryModel.fieldValues;

    // 如果是从 data.projects 转换的，使用原始数据
    const rawProject = item._rawProject;
    const type = rawProject ? rawProject.maturity : value(fields.achievementType);
    const level = rawProject ? `匹配度 ${rawProject.fit}分` : value(fields.achievementLevel);
    const year = value(fields.registrationYear);
    const evaluation = value(fields.evaluationForm);
    const summary = rawProject ? rawProject.analysis : (item.summary && item.summary.rawValue || "");
    const headerTags = [type, level, rawProject ? rawProject.field : null].filter(Boolean);

    // 使用 rawProject.stats 或构建默认 stats
    let stats = [];
    if (rawProject && rawProject.stats) {
      stats = rawProject.stats;
    } else {
      stats = [
        { label: "登记年份", value: year },
        { label: "成果类型", value: type },
        { label: "评价形式", value: evaluation },
        { label: "成果水平", value: level }
      ].filter((fact) => fact.value);
    }
    const tags = Array.from(new Set(
      values(fields.keywords).concat((item.derived || []).map((entry) => entry.value).filter(Boolean))
    ));
    const related = repositoryModel.relatedAchievements(repository, item, 3);
    const sourceUrl = (item.sourceUrls || [])[0] || "";
    const details = [
      detailFact("graduation-cap", "所属大学", item.collectionUniversity),
      detailFact("building-2", "完成单位", values(fields.completionUnits).join("、")),
      detailFact("users", "完成人员", values(fields.achievers).join("、")),
      detailFact("landmark", "登记单位", value(fields.registrationAuthority)),
      detailFact("file-text", "成果类型", type, false),
      detailFact("clock-3", "登记年份", year, false),
      detailFact("clock", "研究时间", value(fields.researchPeriod)),
      detailFact("clock-3", "登记日期", value(fields.registrationDate), false),
      detailFact("badge-check", "评价形式", evaluation, false),
      detailFact("file-text", "登记编号", value(fields.registrationId)),
      detailFact("badge-check", "成果水平", level, false),
      detailFact("building-2", "合作单位", values(fields.collaborationUnits).join("、"))
    ].join("");
    return `
      ${pageHead("科创成果详情", "参数展示、应用匹配", "achievements")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: var(--brand-primary); padding: 20px 16px 16px; height: auto; min-height: 90px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 19px; line-height: 1.4; color: #ffffff; margin: 0 0 12px 0;">${escapeHtml(item.title)}</h2>
          ${headerTags.length ? `<div class="chip-row" style="align-items: center;">${headerTags.map((tag) => `<span class="chip" style="background: rgba(255,255,255,0.2); color: #ffffff; font-weight: 600; border: none;">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
        </div>
        <div class="rpc-main" style="padding-top: 16px;">
          ${stats.length ? `<div class="rpc-stats-bar">
            ${stats.map((fact) => `
              <div class="rpc-stat-box">
                <span class="rpc-stat-val" style="color: #4A8DFF;">${escapeHtml(fact.value)}</span>
                <span class="rpc-stat-lbl">${escapeHtml(fact.label)}</span>
              </div>
            `).join("")}
          </div>` : ""}
          ${summary ? renderAchievementCoreAnalysis(item, summary, tags, type, level) : ""}
          ${details ? `<div class="rpc-details-grid" style="margin-top: 16px;">${details}</div>` : ""}
        </div>
      </div>`)}
      ${tags.length ? section("匹配标签", "关键词与产业标签", `<div class="chip-row">${tags.map((tag) => `<span class="chip ai" style="background: #E4FBF2; color: #087560; border-color: #C4F5E2;">${icon("check", 12)} ${escapeHtml(tag)}</span>`).join("")}</div>`) : ""}
      ${rawProject && rawProject.authors ? section("核心科研人员", "项目主要完成人与研究方向", `<div class="work-panel" style="padding: 16px;"><p style="color: #4E5969; line-height: 1.8; margin: 0;">${escapeHtml(rawProject.authors)}</p></div>`) : ""}
      ${rawProject && rawProject.transferTalent ? section("成果转化人才", "负责成果产业化对接的专家", `<div class="work-panel" style="padding: 16px;">
        <a href="${href("talentDetail", { id: rawProject.transferTalent.id })}" style="text-decoration: none; color: inherit; display: flex; align-items: center; gap: 12px;">
          ${icon("user-round", 20)}
          <div style="flex: 1;">
            <div style="font-weight: 600; color: #1D2129; margin-bottom: 4px;">${escapeHtml(rawProject.transferTalent.name)} · ${escapeHtml(rawProject.transferTalent.title)}</div>
            <div style="font-size: 13px; color: #86909C;">${escapeHtml(rawProject.transferTalent.unit)}</div>
            <div style="font-size: 12px; color: #4A8DFF; margin-top: 4px;">${icon("arrow-right", 12)} 查看专家详情</div>
          </div>
        </a>
      </div>`) : ""}
      ${rawProject && rawProject.progress ? section("最新动态", "成果转化进展与重要事项", `<div class="work-panel" style="padding: 16px; background: #FFF8F2; border-left: 3px solid #FF9A2E;"><p style="color: #4E5969; line-height: 1.8; margin: 0;">${icon("bell", 16)} ${escapeHtml(rawProject.progress)}</p></div>`) : ""}
      ${section("成果多维评估雷达", "基于成果数据的智能评估", achievementRadarChart(item))}
      ${sourceUrl ? section("数据来源", "原始链接", `<div class="work-panel"><a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">查看成果来源</a></div>`) : ""}
      ${related.length ? section("相似/相关成果推荐", "按真实成果类型或产业标签筛选", rows(related.map((achievement) => {
        const relatedItem = repositoryModel.achievementListItem(achievement);
        return row({
          iconName: "flask-conical",
          title: escapeHtml(relatedItem.title),
          meta: escapeHtml(relatedItem.meta),
          desc: escapeHtml(relatedItem.description),
          route: "achievementDetail",
          routeParams: { id: relatedItem.id },
          status: escapeHtml(relatedItem.status)
        });
      }))) : ""}
      ${achievementRelatedExperts(item.id)}
      ${achievementRelatedEnterprise(item.id)}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${escapeHtml(item.id)}" data-title="${escapeHtml(item.title)}" data-type="科技成果">关注</button>
        <button class="ghost-btn" type="button" data-action="open-booking" data-target-type="科技成果" data-target-id="${escapeHtml(item.id)}" data-target-title="${escapeHtml(item.title)}" data-target-route="achievementDetail">预约对接</button>
        <a class="action-btn" href="${href("achievementMatch", { fromType: "成果", fromId: item.id, fromTitle: item.title, fromDesc: (item.summary && item.summary.rawValue) || "" })}">产业化匹配</a>
      </div>
    `;
  }

  function achievementRelatedExperts(achievementId) {
    const caseData = findCaseByAchievementId(achievementId);
    if (!caseData || !caseData.experts || !caseData.experts.length) return "";
    const experts = caseData.experts.slice(0, 5);
    return section("关联专家团队", "基于真实匹配算法的相关专家", rows(experts.map(expert => row({
      iconName: "user-round",
      title: expert.name || expert.姓名,
      badge: `匹配度 ${expert.fit}%`,
      tone: expert.fit >= 95 ? "success" : (expert.fit >= 90 ? "blue" : ""),
      meta: expert.source || expert.来源单位,
      desc: expert.direction || expert.研究方向,
      route: "talentDetail",
      routeParams: { id: expert.id },
      btnText: "查看画像"
    }))));
  }

  function achievementRelatedEnterprise(achievementId) {
    const caseData = findCaseByAchievementId(achievementId);
    if (!caseData || !caseData.enterprise) return "";
    const enterprise = caseData.enterprise;
    const matchReason = `该企业关注：${enterprise.inputText.substring(0, 80)}...`;
    return section("关联企业需求", "真实对接该成果的企业与需求场景", `
      <div class="work-panel" style="padding: 16px; background: #F2F7FF; border-left: 3px solid #4A8DFF;">
        <h4 style="margin: 0 0 8px 0; font-size: 15px; color: #1D2129;">${icon("building-2", 18)} ${escapeHtml(enterprise.name)}</h4>
        <p style="margin: 0 0 12px 0; font-size: 13px; color: #86909C; line-height: 1.5;">${icon("briefcase", 14)} ${escapeHtml(enterprise.industry)}</p>
        <p style="margin: 0; font-size: 13px; color: #4E5969; line-height: 1.6;">${icon("target", 14)} ${escapeHtml(matchReason)}</p>
      </div>
    `);
  }

  function findCaseByAchievementId(achievementId) {
    if (!data.aiCases || !data.aiCases.length) return null;
    for (const caseItem of data.aiCases) {
      if (caseItem.achievements && caseItem.achievements.find(a => a.id === achievementId)) {
        return caseItem;
      }
    }
    return null;
  }

  

  
  function orgDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const item = data.serviceOrgs.find(o => o.id === id) || data.serviceOrgs[0];
    return `
      ${pageHead("企业/机构详情", "企业资质与服务案例", "orgs")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: var(--brand-primary); padding: 20px 16px 16px; height: auto; min-height: 90px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 19px; line-height: 1.4; color: #ffffff; margin: 0 0 12px 0;">${item.name}</h2>
          <div class="chip-row">
            <span class="rpc-badge-degree" style="background: rgba(255,255,255,0.2); color: #ffffff; font-weight: 600; border: none;">${item.level}</span>
            <span class="chip" style="background: rgba(255,255,255,0.15); color: #ffffff; border: none;">${item.region}</span>
          </div>
        </div>
        <div class="rpc-main" style="padding-top: 16px;">

          <div class="rpc-stats-bar">
            ${item.stats.map(s => `
              <div class="rpc-stat-box">
                <span class="rpc-stat-val" style="color: #8F5500;">${s.value}</span>
                <span class="rpc-stat-lbl">${s.label}</span>
              </div>
            `).join("")}
          </div>

          <div class="rpc-bio-box" style="border-left-color: #FF9A2E; background: #FFF8F2;"><p style="color: #4E5969; line-height: 1.6;">${item.summary}</p></div>

          <div class="rpc-details-grid" style="margin-top: 16px;">
            <div class="rpc-detail-item full-width">${icon("map-pin", 14)} <span><strong style="color:#86909C; font-weight:normal;">所在地区:</strong> ${item.location}</span></div>
            <div class="rpc-detail-item full-width">${icon("briefcase", 14)} <span><strong style="color:#86909C; font-weight:normal;">核心业务:</strong> ${item.area}</span></div>
            <div class="rpc-detail-item">${icon("phone", 14)} <span style="color:#86909C;">${item.contact}</span></div>
            <div class="rpc-detail-item">${icon("users", 14)} <span style="color:#86909C;">专家 ${item.experts} 人</span></div>
            <div class="rpc-detail-item">${icon("briefcase-business", 14)} <span style="color:#86909C;">案例 ${item.cases} 项</span></div>
            <div class="rpc-detail-item">${icon("target", 14)} <span style="color:#86909C;">匹配度 ${item.fit}%</span></div>
          </div>
        </div>
      </div>`)}

      ${section("机构标签", "", `<div class="chip-row">${item.tags.map((tag) => `<span class="chip ai" style="background: #FFF8F2; color: #8F5500; border-color: #FDE68A;">${tag}</span>`).join("")}</div>`)}

      ${section("同区域机构推荐", "", rows(data.serviceOrgs.filter(o => o.id !== item.id && o.region === item.region).slice(0, 3).map((o) => row({
        iconName: "building-2",
        title: o.name,
        meta: `${o.level} · ${o.location}`,
        desc: `${o.area} · 专家 ${o.experts} 人 · 案例 ${o.cases} 项`,
        route: "orgDetail",
        routeParams: { id: o.id },
        status: `${o.fit}%`
      }))))}

      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${item.id}" data-title="${item.name}" data-type="机构">关注机构</button>
        <a class="action-btn" href="${href("needMatch", { fromType: "机构", fromId: item.id, fromTitle: item.name, fromDesc: item.area || item.summary || "" })}">委托找成果/需求</a>
      </div>
    `;
  }

  function demandDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const allDemands = getAllDemands();
    const item = allDemands.find(d => d.id === id) || allDemands[0];

    // 根据需求类型确定详情页样式
    const typeConfig = {
      "招聘": { color: "#4A8DFF", bgColor: "#F2F7FF", borderColor: "#94BDFF", icon: "briefcase" },
      "产学研": { color: "#8b5cf6", bgColor: "#f5f3ff", borderColor: "#ddd6fe", icon: "graduation-cap" },
      "人才需求": { color: "#FF9A2E", bgColor: "#FFF8F2", borderColor: "#fcd34d", icon: "user-round" },
      "技术需求": { color: "#8b5cf6", bgColor: "#f5f3ff", borderColor: "#ddd6fe", icon: "clipboard-list" },
      "成果需求": { color: "#087560", bgColor: "#E4FBF2", borderColor: "#C4F5E2", icon: "flask-conical" },
      "设备需求": { color: "#6366f1", bgColor: "#eef2ff", borderColor: "#c7d2fe", icon: "cog" },
      "资金需求": { color: "#ef4444", bgColor: "#fef2f2", borderColor: "#fca5a5", icon: "circle-dollar-sign" },
      "市场需求": { color: "#14b8a6", bgColor: "#f0fdfa", borderColor: "#5eead4", icon: "trending-up" },
      "政策咨询": { color: "#8F5500", bgColor: "#FFF8F2", borderColor: "#FDE68A", icon: "file-text" }
    };

    const config = typeConfig[item.demandType] || typeConfig["技术需求"];

    // 显示requirements和benefits (如果有)
    const requirementsHtml = item.requirements ? `
      ${section("申请条件 / 任职要求", "", `
        <div class="work-panel">
          <ul style="margin:0; padding-left:20px; font-size:13px; color:#4E5969; line-height:1.8;">
            ${item.requirements.map(req => `<li>${escapeHtml(req)}</li>`).join("")}
          </ul>
        </div>
      `)}
    ` : '';

    const benefitsHtml = item.benefits ? `
      ${section("待遇 / 合作权益", "", `
        <div class="work-panel">
          <ul style="margin:0; padding-left:20px; font-size:13px; color:#4E5969; line-height:1.8;">
            ${item.benefits.map(ben => `<li>${escapeHtml(ben)}</li>`).join("")}
          </ul>
        </div>
      `)}
    ` : '';

    // 底部按钮文案
    let actionText = "揭榜接单 / 智能匹配专家";
    if (item.demandType === "招聘") actionText = "在线投递简历";
    else if (item.demandType === "产学研") actionText = "申请合作";
    else if (item.demandType === "人才需求") actionText = "推荐人才";
    else if (item.demandType === "资金需求") actionText = "对接资方";

    return `
      ${pageHead("需求详情", item.demandType || "企业需求", "market")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: ${config.color}; padding: 20px 16px 16px; height: auto; min-height: 90px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 19px; line-height: 1.4; color: #ffffff; margin: 0 0 12px 0;">${escapeHtml(item.title)}</h2>
          <div class="chip-row">
            <span class="rpc-badge-degree" style="background: rgba(255,255,255,0.2); color: #ffffff; font-weight: 600; border: none;">${escapeHtml(item.urgency)}${item.demandType === "招聘" ? "" : "急需"}</span>
            <span class="chip ai" style="border: none; background: rgba(255,255,255,0.1); color: #ffffff;">${escapeHtml(item.field)}</span>
            ${item.demandType ? `<span class="chip ai" style="border: none; background: rgba(255,255,255,0.15); color: #ffffff;">${escapeHtml(item.demandType)}</span>` : ''}
          </div>
        </div>
        <div class="rpc-main" style="padding-top: 16px;">

          <div class="rpc-bio-box" style="border-left-color: ${config.color}; background: ${config.bgColor};"><p style="color: #4E5969; line-height: 1.6;">${escapeHtml(item.summary || item.difficulty || "暂无详细简介")}</p></div>

          <div class="rpc-details-grid" style="margin-top: 16px;">
            <div class="rpc-detail-item full-width">${icon("building-2", 14)} <span><strong style="color:#86909C; font-weight:normal;">${item.demandType === "招聘" ? "招聘单位" : "需求方"}:</strong> ${escapeHtml(item.company)}</span></div>
            <div class="rpc-detail-item full-width">${icon("banknote", 14)} <span><strong style="color:#86909C; font-weight:normal;">${item.demandType === "招聘" ? "薪资待遇" : "研发预算"}:</strong> <span style="color:${config.color}; font-weight:600;">${escapeHtml(item.budget || "面议")}</span></span></div>
            <div class="rpc-detail-item">${icon("user", 14)} <span style="color:#86909C;">${escapeHtml(item.contact || "平台技术经理人转接")}</span></div>
            <div class="rpc-detail-item">${icon("clock", 14)} <span style="color:#86909C;">截止: ${escapeHtml(item.deadline || "长期有效")}</span></div>
          </div>
        </div>
      </div>`)}

      ${section(item.demandType === "招聘" || item.demandType === "产学研" ? "标签" : "需求标签与难点", "", `
        <div class="chip-row">${(Array.isArray(item.tags) && item.tags.length ? item.tags : [item.demandType || "技术需求", item.field || "重点产业"]).map((tag) => `<span class="chip ai" style="background: ${config.bgColor}; color: ${config.color}; border-color: ${config.borderColor};">${escapeHtml(tag)}</span>`).join("")}</div>
        ${item.difficulty ? `<div class="work-panel"><p style="font-size:13px; color:#4E5969;">${escapeHtml(item.difficulty)}</p></div>` : ''}
      `)}

      ${requirementsHtml}
      ${benefitsHtml}

      ${section("相似需求推荐", "", rows(data.demands.filter(d => d.id !== item.id && (d.demandType === item.demandType || d.field === item.field)).slice(0, 3).map((d) => {
        let dConfig = typeConfig[d.demandType] || typeConfig["技术需求"];
        return row({
          iconName: dConfig.icon,
          title: d.title,
          meta: `${d.company} / ${d.field}`,
          badge: d.demandType,
          route: "demandDetail",
          routeParams: { id: d.id },
          status: "查看"
        });
      })))}

      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${escapeHtml(item.id)}" data-title="${escapeHtml(item.title)}" data-type="需求">收藏需求</button>
        <a class="action-btn" href="${href("needMatch", { fromType: "需求", fromId: item.id, fromTitle: item.title, fromDesc: `${item.company} · ${item.field} · ${item.difficulty || ""}` })}">${actionText}</a>
      </div>
    `;
  }

  const PD_NAV = [
    { id: "pd-sec-info", label: "发布信息" },
    { id: "pd-sec-nodes", label: "申报节点" },
    { id: "pd-sec-read", label: "解读要点" },
    { id: "pd-sec-calc", label: "资格测算" },
    { id: "pd-sec-materials", label: "材料清单" },
    { id: "pd-sec-related", label: "相似政策" }
  ];

  const POLICY_CALC_DEFAULT_PROFILE = Object.freeze({
    name: "福建智链微电子科技有限公司",
    qualification: "高新技术企业 / 专精特新",
    rdRatio: "6.5%",
    region: "福州市"
  });

  function pdSection(id, title, subtitle, body) {
    return `
      <section class="section" id="${id}">
        <div class="section-head">
          <div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ""}</div>
        </div>
        ${body}
      </section>
    `;
  }

  function policyDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const item = data.policies.find(p => p.id === id) || data.policies[0];
    const meta = policyAnnotationMeta(item.id);

    const PENDING = '<span class="pd-pending">待补充</span>';
    const fill = (value) => (value && String(value).trim() ? escapeHtml(value) : PENDING);
    const text = (value) => escapeHtml(value || "");
    const fact = (iconName, label, value, extra = "") => `
      <div class="pd-fact${extra ? ` ${extra}` : ""}">
        <span class="pd-fact-icon">${icon(iconName, 18)}</span>
        <span class="pd-fact-copy"><span class="pd-fact-label">${label}</span><span class="pd-fact-value">${value}</span></span>
      </div>`;
    const sourceUrl = String(item.sourceUrl || "").trim();
    const sourceLink = sourceUrl
      ? `<a class="pd-link" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">查看原文</a>`
      : PENDING;
    const related = data.policies.filter(p => p.id !== item.id).slice(0, 3);

    const fit = Number(item.fit) || 0;
    const dimensions = [
      { name: "技术/领域匹配", value: fit },
      { name: "需求/条件契合", value: Math.max(0, fit - 2) },
      { name: "产业/属地关联", value: Math.max(0, fit - 4) }
    ];
    const bar = (d) => `
      <div class="pi-bar">
        <span class="pi-bar-name">${text(d.name)}</span>
        <svg class="pi-bar-track" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect class="is-bg" width="100" height="6" rx="3"/><rect class="is-fg" width="${d.value}" height="6" rx="3"/></svg>
        <b class="pi-bar-value">${d.value}</b>
      </div>`;

    const st = safeReadState();
    const prof = (st && st.enterpriseProfile) || POLICY_CALC_DEFAULT_PROFILE;
    const qualification = String(prof.qualification || "");
    const hasHighTech = qualification.includes("高新") || qualification.includes("专精");
    const calcSteps = [
      { key: "calc-in-fujian", label: `注册地位于福建省内（${text(prof.region || "福建省")}）`, checked: true },
      { key: "calc-high-tech", label: "具备高企 / 专精特新资质", checked: hasHighTech },
      { key: "calc-rd-ratio", label: `近一年研发投入占比 ≥ 5%（当前 ${text(prof.rdRatio || "6.5%")}）`, checked: true }
    ];

    return `
      ${pageHead(
        "政策指南详情",
        "发文层级 · 政策解读 · 申报节点标注",
        "policyChain",
        "",
        `<nav class="pd-nav" aria-label="页内导航">${PD_NAV.map((n) => `<a href="#${n.id}" data-pd-nav="${n.id}">${n.label}</a>`).join("")}</nav>`,
        "pd-head"
      )}

      ${section("", "", `<div class="pd-hero" data-policy-title="${text(item.title)}">
        <div class="pd-hero-meta"><span class="pd-level">${text(item.level)}</span><span class="status blue">匹配度 ${text(item.fit)}%</span></div>
        <h2 class="pd-title">${text(item.title)}</h2>
        <div class="chip-row">${item.tags.map((tag) => `<span class="chip">${text(tag)}</span>`).join("")}</div>
      </div>`)}

      ${pdSection("pd-sec-info", "发布信息", "", `<div class="pd-facts">
        ${fact("landmark", "发文机关", fill(item.department))}
        ${fact("building-2", "政策层级", fill(item.level))}
        ${fact("layers", "政策类型", fill(meta.policyType))}
        ${fact("clock-3", "发布日期", fill(item.publishDate))}
        ${fact("file-text", "发文字号", fill(item.docNo))}
        ${fact("clock", "申报截止", fill(item.deadline), "is-deadline")}
        ${fact("coins", "扶持额度", fill(item.subsidy))}
        ${fact("file-check-2", "政策原文", sourceLink)}
      </div>`)}

      ${pdSection("pd-sec-nodes", "申报节点标注", "当前申报阶段与关键截止提醒", renderPolicyNodeStepper(item.id, true))}

      ${pdSection("pd-sec-read", "匹配理由与政策解读要点", "核心适用条件与补贴政策精读", `<div class="pi-panel">
        <div class="chip-row">${item.tags.map((tag) => `<span class="chip ai">${text(tag)}</span>`).join("")}</div>
        <div class="pi-block">
          <div class="pi-block-title">匹配理由与政策依据</div>
          <p>命中标签：${text(item.tags.join("、"))}。${text(item.condition)}</p>
        </div>
        <div class="pi-block">
          <div class="pi-block-title">三维匹配维度评估</div>
          <div class="pi-bars">${dimensions.map(bar).join("")}</div>
        </div>
        <div class="pi-summary">
          <div class="pi-summary-title">${icon("sparkles", 14)}政策解读摘要</div>
          <p>${text(meta.interpretBrief)}</p>
          <p class="pi-summary-sub">${text(item.summary)}</p>
          <p class="pd-pending-note">政策全文待补充</p>
        </div>
        <a class="ghost-btn" href="${href("policyInterpret", { id: item.id })}" style="width:100%; justify-content:center; margin-top: 4px;">${icon("file-text", 14)} 查看完整政策解读与核验清单</a>
      </div>`)}

      ${pdSection("pd-sec-calc", "3步资格快速测算", `已同步企业档案：${text(prof.name)}`, `<div class="pc-box" id="policy-calc-box" data-policy-subsidy="${text(item.subsidy)}" data-policy-title="${text(item.title)}">
        <div class="pc-steps">
          ${calcSteps.map((s, i) => `<label class="pc-step"><span class="pc-step-label"><b>${i + 1}</b>${s.label}</span><input type="checkbox" id="${s.key}"${s.checked ? " checked" : ""} aria-label="${text(s.label)}"></label>`).join("")}
        </div>
        <button type="button" class="action-btn pc-run" data-action="calc-policy-fit">${icon("calculator", 16)}立即测算申报资格</button>
        <div id="policy-calc-result" class="pc-result hidden" role="status" aria-live="polite"></div>
      </div>`)}

      ${pdSection("pd-sec-materials", "申报材料清单", "", `<ul class="pd-materials">${item.materials.map((m) => `<li>${icon("check-circle-2", 14)}<span>${text(m)}</span></li>`).join("")}</ul>`)}

      ${related.length ? pdSection("pd-sec-related", "相似政策推荐", "", rows(related.map((p) => row({
        iconName: "file-check-2",
        title: p.title,
        meta: `${p.level} / ${p.department}`,
        route: "policyDetail",
        routeParams: { id: p.id },
        status: `${p.fit}%`
      })))) : ""}

      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${text(item.id)}" data-title="${text(item.title)}" data-type="政策">关注政策</button>
        <a class="action-btn" href="${href("policyMatch", { fromType: "政策", fromId: item.id, fromTitle: item.title, fromDesc: item.condition || item.summary || "" })}">发起企业智能匹配</a>
      </div>
    `;
  }

  function policyInterpretPage() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const item = data.policies.find((p) => p.id === id) || data.policies[0];
    const st = safeReadState();
    const prof = (st && st.enterpriseProfile) || {
      name: "宁德时代新能源科技股份有限公司",
      industry: "新能源",
      qualification: "高新技术企业",
      rdRatio: "6.5%",
      region: "福州市"
    };
    const enterpriseName = params.get("enterprise") || prof.name || "宁德时代新能源科技股份有限公司";
    const enterpriseRegion = prof.region || "福州市";
    const enterpriseQualification = prof.qualification || "高新技术企业";
    const enterpriseRdRatio = prof.rdRatio || "6.5%";

    const profiles = {
      "fujian-transfer": {
        docNo: "闽科成果〔2025〕18号",
        effectiveDate: "2026-01-01 起施行",
        estimatedRange: "120万 - 1000万元",
        supportMode: "后补助（技术交易额10%）/ 中试平台建设最高1000万",
        successRate: "高（预计通过率 86%）",
        coreBasis: [
          {
            title: "属地注册与纳税主体吻合",
            weight: "权重 25%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `主体「${enterpriseName}」注册及实际经营位于福建省（${enterpriseRegion}），信用记录良好`,
            policyClause: "对应条款：第4条“在闽依法注册并实现职务科技成果本地产业化转化的独立法人企业”"
          },
          {
            title: "产学研成果转化路径高度契合",
            weight: "权重 30%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `主营领域契合福建省重点产业链方向，具备承接高校院所专利受让及中试熟化的落地场景`,
            policyClause: "对应条款：第9条“支持省内企业受让高校院所职务科技成果并建设行业中试熟化平台”"
          },
          {
            title: "研发投入强度与资质条件达标",
            weight: "权重 25%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `具备「${enterpriseQualification}」资质，近一年研发投入占比约 ${enterpriseRdRatio}（高于5%参考线）`,
            policyClause: "对应条款：第11条“优先支持高新技术企业、科技领军企业牵头开展成果工程化放大”"
          },
          {
            title: "技术合同认定登记与资金流水核验",
            weight: "权重 20%",
            status: "需核验",
            tone: "amber",
            enterpriseFact: "需确认近12个月技术转让/许可合同已在全国技术合同认定登记系统完成备案，且银行回单与发票一致",
            policyClause: "对应条款：第14条“补助基数以经认定登记并实际到账的技术交易额为准”"
          }
        ],
        requirements: [
          {
            label: "主体资格硬门槛",
            tag: "必备",
            detail: "在福建省内注册满 1 年以上的独立法人企业，近 3 年无科研失信、重大环保或安全生产违法记录；申报重大中试平台建设的，实缴注册资本不低于 1000 万元，专职中试工程技术人员不少于 15 人。"
          },
          {
            label: "交易金额与补助比例",
            tag: "核心指标",
            detail: "单笔或年度累计受让高校院所科技成果并实际支付到账金额 ≥ 100 万元，按实际到账技术交易额的 10% 给予后补助（单家企业年度最高 200 万元）；重大中试熟化平台按新增仪器设备投资额 30% 补助，最高 1000 万元。"
          },
          {
            label: "成果权属与转化时限",
            tag: "合规红线",
            detail: "受让成果须为近 3 年内有效发明专利、集成电路布图设计或核心专有技术，且须在福建省内实施中试或产业化；关联方交易、未实际履约合同及已获同类省级财政资助的项目不得重复计入。"
          },
          {
            label: "绩效目标与验收考核",
            tag: "监管要求",
            detail: "立项后须签订 2 年期绩效任务书，明确新增主营业务收入不低于补助金额的 5 倍、新增核心发明专利申请 ≥ 2 件，并配合省科技厅及财政部门开展年度绩效评价与专项审计。"
          }
        ],
        timeline: [
          { step: "01", name: "技术合同登记备案", time: "申报前 30 天内完成", note: "登录福建省科技厅政务服务平台完成技术合同认定登记" },
          { step: "02", name: "线上材料提报与地市初审", time: `截止 ${item.deadline}`, note: "由所在设区市科技局对真实性、属地性进行形式审查" },
          { step: "03", name: "专家评审与现场核查", time: "2026-08 上旬", note: "重点核查中试场地、设备发票及产业化应用佐证" },
          { step: "04", name: "公示立项与经费拨付", time: "2026-09 中旬", note: "公示 5 个工作日无异议后由省财政厅直达企业账户" }
        ],
        risks: [
          "技术合同未在规定期限内完成全国技术合同认定登记，将直接丧失后补助核算资格。",
          "付款凭证抬头、开票内容与合同标的须完全一致，通过第三方代付或现金支付的金额不予认可。",
          "同一年度内同一转化项目不得同时申报省工信厅技改补助与省科技厅中试平台补助。"
        ]
      },
      "national-rd": {
        docNo: "国科发资〔2026〕6号",
        effectiveDate: "2026 年度重点专项批次",
        estimatedRange: "1500万 - 5000万元",
        supportMode: "中央财政专项资助（企业配套自筹 ≥ 2:1）",
        successRate: "中高（预计通过率 74%）",
        coreBasis: [
          {
            title: "行业骨干企业牵头定位契合",
            weight: "权重 30%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `主体「${enterpriseName}」具备产业链龙头/骨干研发基础，符合应用示范类专项牵头导向`,
            policyClause: "对应指南：2026年度申报要求“聚焦产业关键共性技术，鼓励行业骨干企业牵头揭榜”"
          },
          {
            title: "“企业+双一流高校”创新联合体优势",
            weight: "权重 25%",
            status: "已满足",
            tone: "green",
            enterpriseFact: "具备与顶尖高校院所联合攻关合作基础，可快速组建覆盖基础研究到工程示范的联合申报团队",
            policyClause: "对应指南：第2.3节“须联合 1-2 家优势高校院所组建产学研创新联合体”"
          },
          {
            title: "技术就绪度（TRL 4-7）与场景闭环",
            weight: "权重 25%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `研发投入占比 ${enterpriseRdRatio}，具备中试产线与下游应用验证条件，满足产业化考核要求`,
            policyClause: "对应指南：第3.1节“项目验收须形成第三方权威检测报告与示范产线应用验证”"
          },
          {
            title: "自筹配套资金与项目负责人限项查重",
            weight: "权重 20%",
            status: "需核验",
            tone: "amber",
            enterpriseFact: "需财务出具 ≥ 2 倍国拨经费的自筹承诺函，并在科技部国家科技管理信息系统核查负责人限项",
            policyClause: "对应指南：第4.2节“严格执行联合限项规定，项目负责人同期在研总数不得超过 2 项”"
          }
        ],
        requirements: [
          {
            label: "牵头企业资质与财务指标",
            tag: "必备",
            detail: "中国大陆境内注册满 3 年的独立法人企业，科研诚信记录良好；近 3 年研发经费占营业收入比重原则上 ≥ 4%，资产负债率一般不超过 70%，近 3 年审计报告无保留意见。"
          },
          {
            label: "项目负责人年龄与限项红线",
            tag: "核心指标",
            detail: "项目（课题）负责人须具有高级职称或博士学位，1966 年 1 月 1 日以后出生，每年投入本项目时间不少于 6 个月；主持在研国家重点研发计划、科技创新 2030 重大项目总数不得超过 2 项。"
          },
          {
            label: "联合体规模与知识产权约定",
            tag: "合规红线",
            detail: "参与单位总数原则上不超过 10 家，下设课题不超过 5 个；预申报阶段须签署正式联合申报协议，明确各方任务分工、经费分配比例及项目产生专利的权属与优先转化机制。"
          },
          {
            label: "配套自筹与里程碑考核",
            tag: "监管要求",
            detail: "企业牵头的应用示范类项目，自筹资金与国拨专项经费比例不低于 2:1；实施期内须通过中期评估，结题时须提供 CNAS/CMA 第三方检测报告及示范应用经济效益证明。"
          }
        ],
        timeline: [
          { step: "01", name: "创新联合体组建与限项自查", time: "2026-07 中旬前", note: "确定牵头人及合作高校，完成联合申报协议盖章" },
          { step: "02", name: "国家科管平台预申报书提交", time: `截止 ${item.deadline}`, note: "经福建省科技厅推荐审核后报送专业机构" },
          { step: "03", name: "首轮网评与正式申报书答辩", time: "2026-09 至 10 月", note: "视频/现场答辩，重点质询技术指标先进性与预算合理性" },
          { step: "04", name: "预算评估与任务书签订", time: "2026-11 月", note: "立项批复并拨付首期中央财政专项经费" }
        ],
        risks: [
          "项目负责人或课题负责人触发科技部联合限项规则，将导致整个项目形式审查直接不通过。",
          "自筹经费预算缺少银行授信、账面货币资金或董事会决议支撑，易在预算评审阶段被核减。",
          "绩效考核指标若未明确对标国际先进水平及第三方测试标准，专家网评得分将明显偏低。"
        ]
      },
      "xiamen-semi": {
        docNo: "厦工信电子〔2025〕92号",
        effectiveDate: "有效期至 2027-12-31",
        estimatedRange: "100万 - 500万元",
        supportMode: "关键设备购置额 20% 补助（国产首台套上浮至 25%）",
        successRate: "高（在厦主体预计通过率 84%）",
        coreBasis: [
          {
            title: "第三代半导体细分赛道精准命中",
            weight: "权重 30%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `主体「${enterpriseName}」技术及业务方向关联碳化硅/氮化镓材料、芯片工艺或高端封测装备环节`,
            policyClause: "对应条款：第3条“重点扶持 SiC/GaN 衬底外延、芯片制造、先进封测及关键装备研发企业”"
          },
          {
            title: "关键设备重资产投入结构吻合",
            weight: "权重 25%",
            status: "已满足",
            tone: "green",
            enterpriseFact: "具备 MOCVD、高能离子注入机、高温退火炉、晶圆量检测等高端研发/产线设备采购扩产需求",
            policyClause: "对应条款：第6条“对列入指导目录的关键研发及生产设备按实际购置额 20% 给予补助”"
          },
          {
            title: "国产化装备验证可享比例上浮",
            weight: "权重 25%",
            status: "已满足",
            tone: "green",
            enterpriseFact: "若同步开展国产装备产线工艺验证，补助比例可由 20% 上浮至 25%，优先纳入市级示范名单",
            policyClause: "对应条款：第8条“采购本土首台套装备并完成验证的，额外上浮 5 个百分点补助”"
          },
          {
            title: "在厦工商税务注册及入库纳统核验",
            weight: "权重 20%",
            status: "需重点核验",
            tone: "amber",
            enterpriseFact: `当前档案显示主体位于「${enterpriseRegion}」，须确保以厦门市辖区内独立法人主体或厦门子公司名义申报`,
            policyClause: "对应条款：第2条“申报企业须在厦门市依法注册、纳税纳统并纳入重点企业培育库”"
          }
        ],
        requirements: [
          {
            label: "属地注册与重点培育库准入",
            tag: "必备",
            detail: "工商注册地、税务征管关系及统计关系均须在厦门市辖区内；须提前纳入厦门市工信局第三代半导体重点企业培育库，扩产项目须取得发改或工信部门固定资产投资备案回执。"
          },
          {
            label: "设备购置金额与单价门槛",
            tag: "核心指标",
            detail: "申报年度内新购置并完成安装调试的研发/生产关键设备不含税实际支付总额 ≥ 500 万元，单台（套）设备原值 ≥ 50 万元；按设备不含税购置款的 20% 给予补助，单家企业年度最高 500 万元。"
          },
          {
            label: "全新设备权属与 3 年监管期",
            tag: "合规红线",
            detail: "受补助设备须为全新购置（不含二手翻新、融资租赁未过户及关联企业倒手设备）；自补助资金拨付之日起 3 年内，设备不得擅自转让、变卖或迁离厦门市，违者须全额退回补助款。"
          },
          {
            label: "专项审计与“就高不重复”原则",
            tag: "监管要求",
            detail: "须由具备资质的会计师事务所出具固定资产投资专项审计报告，进口设备须附齐海关报关单、免税/缴税凭证及付汇水单；同一设备已获市级技改或研发补助的，按“就高不重复”执行。"
          }
        ],
        timeline: [
          { step: "01", name: "重点企业培育库备案与审计", time: "2026-06 上旬前", note: "委托第三方会计师事务所完成设备投资专项审计" },
          { step: "02", name: "“i厦门”惠企平台线上申报", time: `截止 ${item.deadline}`, note: "上传设备合同、增值税发票、付款凭证及报关单" },
          { step: "03", name: "市工信局现场设备盘点核验", time: "2026-07 中旬", note: "核对设备铭牌序列号、开机运行状态及固定资产台账" },
          { step: "04", name: "联审公示与补助资金拨付", time: "2026-08 下旬", note: "经市财政局复核公示后一次性拨付至企业对公账户" }
        ],
        risks: [
          "非厦门注册主体直接提交申报将无法通过属地初审，须通过厦门独立法人子公司落地承接。",
          "仅签订采购合同或支付预付款、但设备尚未到厂安装调试完毕的，不计入本年度补助基数。",
          "设备增值税发票开具日期须在政策申报通知规定的有效投资周期内，跨期发票易被剔除。"
        ]
      }
    };

    function buildDynamicPolicyProfile(pol) {
      const polRegion = pol.region || (pol.level === "国家级" ? "全国" : "福建省");
      const regionMatched = polRegion === "全国" || polRegion === "福建省"
        || enterpriseRegion.includes(polRegion.replace(/[市省区县]/g, "").slice(0, 2))
        || enterpriseName.includes(polRegion.replace(/[市省区县]/g, "").slice(0, 2));
      const mmdd = String(pol.deadline || "2026-08-31").slice(5);
      const monthNum = Number(mmdd.split("-")[0]) || 8;
      const nextMonth = String(Math.min(12, monthNum + 1)).padStart(2, "0");
      const payMonth = String(Math.min(12, monthNum + 2)).padStart(2, "0");
      const mats = Array.isArray(pol.materials) && pol.materials.length ? pol.materials : ["项目申报书", "财务专项审计报告"];
      return {
        docNo: pol.docNo || `${pol.level}科创扶持专项`,
        effectiveDate: pol.effectiveDate || "2025 - 2027 年度有效",
        estimatedRange: pol.estimatedRange || pol.subsidy || "100万 - 1000万元",
        supportMode: pol.supportMode || pol.subsidy || "财政专项资金扶持",
        successRate: regionMatched ? "高（预计通过率 82%）" : "中（需核验属地主体，预计 68%）",
        coreBasis: [
          {
            title: "政策层级与属地管辖匹配核验",
            weight: "权重 25%",
            status: regionMatched ? "已满足" : "需重点核验",
            tone: regionMatched ? "green" : "amber",
            enterpriseFact: regionMatched
              ? `主体「${enterpriseName}」（${enterpriseRegion}）符合「${polRegion}」政策覆盖范围与独立纳税要求`
              : `当前档案属地为「${enterpriseRegion}」，本政策面向「${polRegion}」，需以当地注册法人或全资子公司申报`,
            policyClause: `对应文件：《${pol.title}》（${pol.docNo || pol.department}）属地准入条款`
          },
          {
            title: "重点扶持赛道与技术标签契合",
            weight: "权重 30%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `企业技术及业务方向命中「${(pol.tags || []).slice(0, 4).join("、")}」等政策优先支持领域`,
            policyClause: `对应条件：${pol.condition}`
          },
          {
            title: "企业创新资质与研发投入强度",
            weight: "权重 25%",
            status: "已满足",
            tone: "green",
            enterpriseFact: `具备「${enterpriseQualification}」资质，近一年研发投入强度约 ${enterpriseRdRatio}，符合科技型企业重点倾斜导向`,
            policyClause: `支持方式：${pol.supportMode || pol.subsidy}`
          },
          {
            title: "专项审计与申报佐证完整性核验",
            weight: "权重 20%",
            status: "需核验",
            tone: "amber",
            enterpriseFact: `需在 ${pol.deadline} 前备齐：${mats.slice(0, 2).join("、")}`,
            policyClause: `受理机关：${pol.department}进行形式审查与专项复核`
          }
        ],
        requirements: [
          { label: "申报主体与属地要求", tag: "必备", detail: `${pol.condition}（管辖范围：${polRegion}，近3年无重大失信及安全环保违法记录）。` },
          { label: "扶持标准与资助额度", tag: "核心指标", detail: `${pol.summary}` },
          { label: "必备要件与审计规范", tag: "合规红线", detail: `须按时提交：${mats.join("；")}。涉及研发费用或设备投资的，须确保发票、合同、银行水单及税务申报表三流合一。` },
          { label: "政策叠加与绩效监管", tag: "监管要求", detail: `遵循同级财政同一项目“就高不重复”原则，立项或兑付后须配合${pol.department}开展绩效跟踪与资金专账核算。` }
        ],
        timeline: [
          { step: "01", name: "前置备案与专项审计准备", time: "申报截止前 20 天", note: `准备${mats[0] || "核心申报材料"}并核对税务/统计年报数据` },
          { step: "02", name: "主管平台线上正式提报", time: `截止 ${pol.deadline}`, note: `向${pol.department}指定政务平台上传加盖公章PDF要件` },
          { step: "03", name: "专家评审与部门联审核查", time: `2026-${nextMonth} 中旬`, note: "开展技术指标评审、税务研发数据比对或现场设备核验" },
          { step: "04", name: "立项公示与扶持资金拨付", time: `2026-${payMonth} 下旬`, note: "公示无异议后由财政部门拨付资金或落实税收减免" }
        ],
        risks: [
          `若注册纳税属地不在「${polRegion}」管辖范围内（国家/省级普惠除外），直接以异地母公司申报将被形式退回。`,
          "研发费用辅助账、企业所得税汇算清缴加计扣除表与专项审计报告数据存在口径差异的，将影响奖补基数认定。",
          `务必在 ${pol.deadline} 系统关闭前完成线上提交与属地初审推荐，逾期系统自动锁死不予补报。`
        ]
      };
    }

    const baseProfile = profiles[item.id] || buildDynamicPolicyProfile(item);
    const profile = item.docNo ? { ...baseProfile, docNo: item.docNo } : baseProfile;
    const metCount = profile.coreBasis.filter((b) => b.status === "已满足").length;

    return `
      ${pageHead("政策解读", "核心匹配依据与关键适用要求", "policyMatch")}
      <div class="app-workbench">
        ${section("", "", `
          <div class="rpc-container">
            <div class="rpc-banner" style="background: linear-gradient(135deg, #4A8DFF 0%, #2E6BEA 100%); padding: 18px 16px 16px; height: auto; min-height: 100px; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span style="display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:999px; background:rgba(255,255,255,0.18); color:#fff; font-size:11px; font-weight:600;">${escapeHtml(item.level)}政策 · ${escapeHtml(profile.docNo)}</span>
                <span style="display:inline-flex; align-items:center; gap:3px; padding:3px 8px; border-radius:999px; background:#FFF8F2; color:#8F5500; font-size:11px; font-weight:700;">匹配度 ${item.fit}分</span>
              </div>
              <h2 style="font-size: 18px; line-height: 1.4; color: #ffffff; margin: 0;">${escapeHtml(item.title)}</h2>
              <div style="font-size:12px; color:rgba(255,255,255,0.88); display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span>匹配主体：<strong>${escapeHtml(enterpriseName)}</strong></span>
                <span>·</span>
                <span>${escapeHtml(profile.effectiveDate)}</span>
              </div>
            </div>
            <div class="rpc-main" style="padding: 14px 16px 16px;">
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
                <div style="padding:10px 12px; background:#EDF4FF; border:1px solid #D8E7FF; border-radius:10px;">
                  <div style="font-size:11px; color:#86909C; margin-bottom:4px;">预计可申报额度</div>
                  <div style="font-size:15px; font-weight:700; color:#2E6BEA;">${escapeHtml(profile.estimatedRange)}</div>
                </div>
                <div style="padding:10px 12px; background:#E4FBF2; border:1px solid #E4FBF2; border-radius:10px;">
                  <div style="font-size:11px; color:#86909C; margin-bottom:4px;">AI 适配评估</div>
                  <div style="font-size:14px; font-weight:700; color:#087560;">${escapeHtml(profile.successRate)}</div>
                </div>
              </div>
              <div class="rpc-details-grid" style="margin-top: 8px;">
                <div class="rpc-detail-item full-width">${icon("building-2", 14)} <span><strong style="color:#86909C; font-weight:normal;">主管部门：</strong>${escapeHtml(item.department)}</span></div>
                <div class="rpc-detail-item full-width">${icon("sparkles", 14)} <span><strong style="color:#86909C; font-weight:normal;">支持方式：</strong>${escapeHtml(profile.supportMode)}</span></div>
                <div class="rpc-detail-item full-width">${icon("clock-3", 14)} <span style="color:#dc2626; font-weight:600;">申报截止：${escapeHtml(item.deadline)}</span></div>
              </div>
            </div>
          </div>
        `)}

        ${section("企业匹配核心依据", `共 ${profile.coreBasis.length} 项维度（${metCount} 项已满足，点击单项查看条款对照）`, `
          <div class="policy-basis-accordion" data-basis-accordion>
            <div class="policy-basis-summary">
              <span>已满足 <strong style="color:#087560;">${metCount}</strong> 项 · 需核验 <strong style="color:#8F5500;">${profile.coreBasis.length - metCount}</strong> 项</span>
              <button type="button" data-action="toggle-all-basis" style="border:0; background:transparent; color:var(--brand-primary); font-size:11.5px; font-weight:600; cursor:pointer; padding:0;">展开全部</button>
            </div>
            ${profile.coreBasis.map((b, idx) => {
              const defaultOpen = b.tone !== "green" || (metCount === profile.coreBasis.length && idx === 0);
              return `
                <div class="policy-basis-item${defaultOpen ? " is-open" : ""}" data-basis-item>
                  <button type="button" class="policy-basis-trigger" data-action="toggle-basis-item" aria-expanded="${defaultOpen}">
                    <div style="display:flex; align-items:center; gap:7px; flex:1; min-width:0;">
                      <span style="flex-shrink:0; display:inline-flex; align-items:center; justify-content:center; width:18px; height:18px; border-radius:50%; background:${b.tone === "green" ? "#E4FBF2" : "#FFF8F2"}; color:${b.tone === "green" ? "#087560" : "#8F5500"}; font-size:10.5px; font-weight:700;">${idx + 1}</span>
                      <span style="font-size:13px; font-weight:600; color:var(--text-primary); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(b.title)}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                      <span style="font-size:10.5px; color:var(--text-tertiary);">${escapeHtml(b.weight.replace("权重 ", ""))}</span>
                      <span style="padding:1px 7px; border-radius:999px; font-size:10.5px; font-weight:600; background:${b.tone === "green" ? "#E4FBF2" : "#FFF8F2"}; color:${b.tone === "green" ? "#087560" : "#8F5500"};">${escapeHtml(b.status)}</span>
                      <span class="policy-basis-chevron">▾</span>
                    </div>
                  </button>
                  <div class="policy-basis-body">
                    <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55;">${escapeHtml(b.enterpriseFact)}</p>
                    <div style="font-size:11px; color:#86909C; background:#F2F7FF; padding:5px 8px; border-radius:6px; border:1px solid #E5E8EF; line-height:1.45;">
                      ${icon("file-check-2", 11)} ${escapeHtml(b.policyClause)}
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `)}

        ${section("关键适用要求", "硬性准入条件、量化指标与合规红线", `
          <div class="work-panel" style="padding:14px; display:flex; flex-direction:column; gap:12px;">
            ${profile.requirements.map((req) => `
              <div style="padding-bottom:12px; border-bottom:1px solid var(--divider);">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
                  <strong style="font-size:13.5px; color:var(--text-primary); display:inline-flex; align-items:center; gap:6px;">${icon("check-circle-2", 14)} ${escapeHtml(req.label)}</strong>
                  <span style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:600; background:${req.tag === "合规红线" ? "#fef2f2" : req.tag === "核心指标" ? "#EDF4FF" : "#F2F7FF"}; color:${req.tag === "合规红线" ? "#dc2626" : req.tag === "核心指标" ? "#2E6BEA" : "#4E5969"};">${escapeHtml(req.tag)}</span>
                </div>
                <p style="margin:0; font-size:12.5px; color:#4E5969; line-height:1.65;">${escapeHtml(req.detail)}</p>
              </div>
            `).join("")}
            <div style="font-size:12px; color:#4E5969; background:#F2F7FF; padding:10px 12px; border-radius:8px;">
              <strong style="color:var(--text-primary); display:block; margin-bottom:6px;">必备申报材料清单</strong>
              <ul style="margin:0; padding-left:18px; line-height:1.7;">
                ${(item.materials || []).map((m) => `<li>${escapeHtml(m)}</li>`).join("")}
              </ul>
            </div>
          </div>
        `)}

        ${section("申报节点标注与环节要素", "点击各节点查看对应时间窗口、核心材料要求与核验要点", renderPolicyNodeStepper(item.id, true))}

        ${section("申报避坑与合规提示", "", `
          <div class="work-panel" style="padding:12px 14px; background:#FFF8F2; border:1px solid #FDE68A;">
            <ul style="margin:0; padding-left:18px; font-size:12.5px; color:#8F5500; line-height:1.7;">
              ${profile.risks.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
            </ul>
          </div>
        `)}

        <div class="sticky-action split">
          <a class="ghost-btn" href="${href("policyDetail", { id: item.id })}">查看政策详情</a>
          <button class="action-btn" type="button" data-action="add-report" data-title="${escapeHtml(item.title)}政策解读报告">生成解读报告</button>
        </div>
      </div>
    `;
  }

  function renderCollapsedThinkingHtml(lines = [], durationLabel = "2.1 秒") {
    if (!Array.isArray(lines) || !lines.length) return "";
    return `
      <div class="ai-thinking-box is-done is-collapsed" data-thinking-box>
        <button type="button" class="ai-thinking-head" data-action="toggle-thinking" aria-expanded="false">
          <span class="ai-thinking-head-left">
            <span class="ai-thinking-dot"></span>
            <span>已完成深度思考（用时 ${escapeHtml(durationLabel)}）</span>
          </span>
          <span class="ai-thinking-toggle" data-thinking-toggle-text>查看推理过程 ▾</span>
        </button>
        <div class="ai-thinking-body">
          <div class="ai-thinking-lines">
            ${lines.map((line) => `<div class="ai-thinking-line">${escapeHtml(line)}</div>`).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function computeAgentComboData(rawQuery = "") {
    const query = String(rawQuery || "").trim();
    const state = safeReadState() || {};
    const profile = state.enterpriseProfile || {};
    const allTeachers = unifiedTeachers();
    const allAchievements = unifiedAchievements();
    const allPolicies = data.policies || [];
    if (!query) {
      return {
        query: "",
        domainLabels: [],
        experts: [],
        achievements: [],
        policies: [],
        teacherTotal: allTeachers.length,
        achievementTotal: allAchievements.length,
        policyTotal: allPolicies.length,
        profile
      };
    }
    const lower = query.toLowerCase();
    let terms = [lower];
    const hitDomains = [];
    Object.keys(semanticMap).forEach((key) => {
      if (query.includes(key)) {
        hitDomains.push(key);
        terms = terms.concat(semanticMap[key]);
      }
    });
    const extraTokens = query.split(/[\s,，。、；;及和与的用找求想]+/).map((s) => s.trim()).filter((s) => s.length >= 2);
    const domainVocab = [
      "碳化硅", "氮化镓", "晶圆", "半导体", "芯片", "集成电路", "超精密", "磨削", "抛光", "光刻",
      "固态电池", "锂电池", "燃料电池", "氢能", "钙钛矿", "光伏", "储能", "电驱",
      "大模型", "人工智能", "机器学习", "计算机视觉", "机器人", "工业互联网",
      "桥梁", "组合结构", "超高性能混凝土", "抗震", "健康监测",
      "海洋食品", "预制", "水产", "益生菌", "育种", "水稻", "甘蔗", "茶园",
      "疫苗", "肿瘤", "创新药", "体外诊断", "手性", "催化", "多孔配位", "陶瓷纤维", "阻燃", "稀土",
      "碳捕集", "黑臭水体", "水污染", "海洋碳汇", "设备补贴", "设备补助", "研发奖补", "专精特新", "小巨人", "成果转化", "中试"
    ];
    const segmented = domainVocab.filter((kw) => query.includes(kw));
    terms = Array.from(new Set(terms.concat(extraTokens, segmented).map((s) => s.toLowerCase())));

    const scoreText = (text) => {
      const hay = String(text || "").toLowerCase();
      let score = 0;
      terms.forEach((t) => {
        if (t && hay.includes(t)) score += t.length >= 3 ? 3 : 2;
      });
      return score;
    };

    const experts = allTeachers
      .map((t) => ({ item: t, score: scoreText(`${t.name} ${t.unit} ${t.field} ${t.bio} ${(t.tags || []).join(" ")}`) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const achievements = allAchievements
      .map((a) => ({ item: a, score: scoreText(`${a.name} ${a.unit} ${a.summary} ${(a.tags || []).join(" ")}`) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const policies = allPolicies
      .map((p) => ({ item: p, score: scoreText(`${p.title} ${p.level} ${p.condition} ${p.summary} ${(p.tags || []).join(" ")}`) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    const domainLabels = hitDomains.length ? hitDomains : extraTokens.slice(0, 3);
    return {
      query,
      domainLabels,
      experts,
      achievements,
      policies,
      teacherTotal: allTeachers.length,
      achievementTotal: allAchievements.length,
      policyTotal: allPolicies.length,
      profile
    };
  }

  const AGENT_COMBO_PROMPTS = [
    "固态电池界面改性，找高校教授及研发补贴",
    "第三代半导体碳化硅晶圆工艺专家与扶持政策",
    "绿色建筑超高性能混凝土找高校成果转化",
    "海洋生物多糖与速冻食品锁鲜找专家成果"
  ];

  function buildAgentComboThinkingLines(comboOrQuery = "") {
    const combo = typeof comboOrQuery === "string"
      ? computeAgentComboData(comboOrQuery)
      : comboOrQuery;
    if (!combo || !combo.query) return [];
    const domainText = combo.domainLabels.length ? combo.domainLabels.join(" / ") : combo.query.slice(0, 14);
    const enterpriseName = (combo.profile && combo.profile.name) || "当前企业主体";
    return [
      `正在解析用户意图「${combo.query}」及企业画像（${enterpriseName}）…`,
      `提取核心技术语义：${domainText}，自动扩展同义技术图谱…`,
      `并发检索高校专家库（${combo.teacherTotal} 位）与科技成果库（${combo.achievementTotal} 项），初筛命中 ${combo.experts.length} 位高契合专家、${combo.achievements.length} 项相关成果…`,
      `结合福建省四级政策库（${combo.policyTotal} 项）交叉校验申报门槛，正在生成四链组合对接方案。`
    ];
  }

  function renderAgentComboResultBodyHtml(rawQuery = "", activeTab = "all") {
    const combo = computeAgentComboData(rawQuery);
    if (!combo.query) {
      return `
        <div class="card">
          ${emptyState("输入技术难题或选择上方示例", "支持一句话联合匹配高校专家、科技成果与扶持政策")}
          <div style="margin-top: 12px;">
            <a class="action-btn" href="${href("agent")}">返回 AI 智链工作台</a>
          </div>
        </div>
      `;
    }
    const { query, domainLabels, experts, achievements, policies } = combo;
    const totalCount = experts.length + achievements.length + policies.length;
    const validTab = ["all", "experts", "achievements", "policies"].includes(activeTab) ? activeTab : "all";
    const tabs = [
      { id: "all", label: `全部 (${totalCount})` },
      { id: "experts", label: `高校专家 (${experts.length})` },
      { id: "achievements", label: `可转化成果 (${achievements.length})` },
      { id: "policies", label: `扶持政策 (${policies.length})` }
    ];
    const showExperts = validTab === "all" || validTab === "experts";
    const showAchievements = validTab === "all" || validTab === "achievements";
    const showPolicies = validTab === "all" || validTab === "policies";

    return `
      <div class="card ag-result-intent-card">
        <div class="ag-result-intent-head">
          <strong>${icon("sparkles", 15)} AI 意图拆解与四链组合</strong>
          <span class="status blue">命中 ${totalCount} 项</span>
        </div>
        <p class="ag-result-intent-desc">已围绕「${escapeHtml(query)}」拆解核心关键词：</p>
        <div class="ag-result-tag-row">
          ${(domainLabels.length ? domainLabels : ["综合科创资源"]).map((d) => `<span class="ag-result-tag">${escapeHtml(d)}</span>`).join("")}
        </div>
        <div class="ag-result-tabs" role="tablist" aria-label="匹配结果分类">
          ${tabs.map((t) => `<button type="button" class="ag-result-tab chip ${validTab === t.id ? "active" : ""}" role="tab" aria-selected="${validTab === t.id ? "true" : "false"}" data-action="filter-agent-combo-tab" data-tab="${t.id}">${escapeHtml(t.label)}</button>`).join("")}
        </div>
      </div>

      ${showExperts ? section(
        `推荐高校专家 (${experts.length})`,
        "真实学者画像 · 点击查看详情",
        experts.length
          ? rows(experts.map(({ item, score }) => row({
              iconName: "user-round",
              avatarUrl: item.photoUrl || teacherPhotoUrl(item),
              avatarAlt: `${item.name}头像`,
              title: item.name,
              badge: `契合 ${Math.min(99, 84 + score * 2)}%`,
              tone: "blue",
              meta: `${item.title} · ${item.unit}`,
              desc: item.field,
              route: "talentDetail",
              routeParams: { id: item.id },
              status: "画像"
            })))
          : emptyState("暂未命中该方向专家", "可精简关键词或切换示例条件重新解析")
      ) : ""}

      ${showAchievements ? section(
        `相关可转化成果 (${achievements.length})`,
        "高校院所科研成果与转化项目",
        achievements.length
          ? rows(achievements.map(({ item }) => row({
              iconName: "flask-conical",
              title: item.name,
              meta: `${item.unit} · ${item.maturity}`,
              desc: item.summary,
              route: "achievementDetail",
              routeParams: { id: item.id },
              status: item.year ? `${item.year}` : "详情"
            })))
          : emptyState("暂未命中对应高校成果", "可切换「全部」查看专家与政策匹配")
      ) : ""}

      ${showPolicies ? section(
        `适配扶持政策 (${policies.length})`,
        "四级涉企扶持与申报契合度评估",
        policies.length
          ? rows(policies.map(({ item }) => row({
              iconName: "landmark",
              title: item.title,
              meta: `${item.level} · ${item.subsidy || item.deadline}`,
              desc: item.condition,
              route: "policyDetail",
              routeParams: { id: item.id },
              status: `${item.fit}%`
            })))
          : emptyState("暂未命中适配政策", "可补充补贴类型或产业方向关键词")
      ) : ""}

      <div class="sticky-action split">
        <a class="ghost-btn" href="${href("recentAnalysis")}">最近研判</a>
        <button type="button" class="action-btn" data-action="add-report" data-title="${escapeHtml(query.slice(0, 18))}组合对接研判报告">沉淀为组合研判报告</button>
      </div>
    `;
  }

  function renderAgentComboResultHtml(rawQuery = "", options = {}) {
    const combo = computeAgentComboData(rawQuery);
    if (!combo.query) return "";
    const { query, domainLabels, experts, achievements, policies } = combo;
    const totalCount = experts.length + achievements.length + policies.length;
    const thinkingHtml = options.thinkingLines
      ? renderCollapsedThinkingHtml(options.thinkingLines, options.durationLabel || "2.1 秒")
      : "";

    return `
      ${thinkingHtml}
      <div class="ag-combo-result-panel">
        <div class="ag-combo-result-head">
          <strong>${icon("sparkles", 16)} AI 意图拆解与组合方案</strong>
          <span class="status blue">命中 ${totalCount} 项</span>
        </div>
        <div class="ag-combo-intent">
          已围绕「${escapeHtml(query)}」拆解关键词：${domainLabels.map((d) => `<span class="ag-combo-tag">${escapeHtml(d)}</span>`).join("") || "综合科创资源"}
        </div>
        ${experts.length ? `<div class="ag-combo-group"><div class="ag-combo-group-title">1. 推荐高校专家 (${experts.length})</div>${rows(experts.map(({ item, score }) => row({
          iconName: "user-round",
          avatarUrl: item.photoUrl || teacherPhotoUrl(item),
          avatarAlt: `${item.name}头像`,
          title: item.name,
          badge: `契合 ${Math.min(99, 84 + score * 2)}%`,
          tone: "blue",
          meta: `${item.title} · ${item.unit}`,
          desc: item.field,
          route: "talentDetail",
          routeParams: { id: item.id },
          status: "画像"
        })))}</div>` : ""}
        ${achievements.length ? `<div class="ag-combo-group"><div class="ag-combo-group-title">2. 相关可转化成果 (${achievements.length})</div>${rows(achievements.map(({ item }) => row({
          iconName: "flask-conical",
          title: item.name,
          meta: `${item.unit} · ${item.maturity}`,
          desc: item.summary,
          route: "achievementDetail",
          routeParams: { id: item.id },
          status: item.year ? `${item.year}` : "详情"
        })))}</div>` : ""}
        ${policies.length ? `<div class="ag-combo-group"><div class="ag-combo-group-title">3. 适配扶持政策 (${policies.length})</div>${rows(policies.map(({ item }) => row({
          iconName: "landmark",
          title: item.title,
          meta: `${item.level} · ${item.subsidy || item.deadline}`,
          desc: item.condition,
          route: "policyDetail",
          routeParams: { id: item.id },
          status: `${item.fit}%`
        })))}</div>` : ""}
        <button type="button" class="action-btn ag-combo-save" data-action="add-report" data-title="${escapeHtml(query.slice(0, 18))}组合对接研判报告">沉淀为组合研判报告</button>
      </div>
    `;
  }

  function computeDynamicAchievementMatches(query = "", desc = "") {
    const raw = `${query || ""} ${desc || ""}`.trim();
    const all = unifiedAchievements();
    const extraVocab = [
      "固态电池", "锂电池", "钠离子", "燃料电池", "储能", "钙钛矿", "半导体", "碳化硅", "氮化镓", "晶圆",
      "光刻", "磨削", "芯片", "人工智能", "大模型", "视觉", "高分子", "复合材料", "陶瓷", "玻璃", "催化",
      "碳捕集", "生物医药", "肿瘤", "中药", "抗体", "混凝土", "桥梁", "结构健康", "预制菜", "多糖", "冷链"
    ];
    let terms = raw.split(/[\s,，。、；;/]+/).map((s) => s.trim().toLowerCase()).filter((s) => s.length >= 2);
    extraVocab.forEach((v) => {
      if (raw.includes(v)) terms.push(v.toLowerCase());
    });
    Object.keys(semanticMap).forEach((key) => {
      if (raw.includes(key)) {
        terms.push(key.toLowerCase());
        terms = terms.concat(semanticMap[key].map((s) => s.toLowerCase()));
      }
    });
    terms = Array.from(new Set(terms));
    const scored = all.map((a) => {
      const hay = `${a.name} ${a.unit} ${a.summary} ${(a.tags || []).join(" ")}`.toLowerCase();
      let hits = [];
      terms.forEach((t) => {
        if (hay.includes(t)) hits.push(t);
      });
      return { item: a, hits: Array.from(new Set(hits)), score: hits.length };
    });
    const matched = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score || (b.item.year || 0) - (a.item.year || 0));
    const top = (matched.length ? matched : scored.slice(0, 5)).slice(0, 5);
    return { total: all.length, matchedCount: matched.length, top, terms };
  }

  function renderDynamicAchievementResultsHtml(query = "", desc = "") {
    const res = computeDynamicAchievementMatches(query, desc);
    const cardsHtml = res.top.map(({ item, hits, score }, idx) => {
      const matchPct = Math.min(98, 84 + score * 3);
      const rawSummary = String(item.summary || "").replace(/\s+/g, " ").trim();
      const firstSentence = rawSummary.split(/[。！？]/).find((s) => s.trim().length >= 12) || rawSummary;
      const coreBrief = firstSentence.length > 78 ? `${firstSentence.slice(0, 76)}…` : firstSentence;
      const matchLabels = Array.from(new Set([
        ...(hits || []).slice(0, 3),
        ...(Array.isArray(item.tags) ? item.tags : []).slice(0, 2)
      ])).filter(Boolean).slice(0, 4);

      return `
        <a class="result-preview" href="${href("achievementDetail", { id: item.id })}" style="display:block; text-decoration:none; color:inherit; padding:0; overflow:hidden;">
          <div style="padding:12px 14px 10px; display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px; margin-bottom:5px;">
                <span style="padding:1px 6px; border-radius:4px; background:${idx === 0 ? "#2E6BEA" : "#EDF4FF"}; color:${idx === 0 ? "#fff" : "#2E6BEA"}; font-size:10.5px; font-weight:600;">${idx === 0 ? "高适配成果" : `推荐 #${idx + 1}`}</span>
                ${item.maturity ? `<span style="padding:1px 6px; border-radius:4px; background:#E4FBF2; color:#087560; border:1px solid #C4F5E2; font-size:10.5px; font-weight:500;">${escapeHtml(item.maturity)}</span>` : ""}
                ${item.year ? `<span style="padding:1px 6px; border-radius:4px; background:#F2F7FF; color:#86909C; border:1px solid #E5E8EF; font-size:10.5px;">${escapeHtml(item.year)}年</span>` : ""}
              </div>
              <strong style="font-size:14.5px; line-height:1.4; color:var(--text-primary); display:block;">${escapeHtml(item.name)}</strong>
              <div style="margin-top:4px; font-size:11.5px; color:var(--text-tertiary);">${escapeHtml(item.unit)}</div>
            </div>
            <div style="flex-shrink:0; text-align:right;">
              <span style="display:block; font-size:10px; color:var(--text-tertiary);">匹配度</span>
              <div style="display:flex; align-items:baseline; justify-content:flex-end; gap:1px;"><b style="font-size:21px; line-height:1.1; color:var(--brand-primary);">${matchPct}</b><span style="font-size:11px; font-weight:700; color:var(--brand-primary);">%</span></div>
            </div>
          </div>

          <div style="margin:0 14px 10px; padding:8px 10px; border-radius:8px; background:#F2F7FF; border:1px solid #D8E7FF; border-left:3px solid #2E6BEA;">
            <div style="font-size:11px; font-weight:700; color:#2E6BEA; margin-bottom:3px; display:flex; align-items:center; gap:4px;">${icon("sparkles", 11)} 核心内容解析</div>
            <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.5;">${escapeHtml(coreBrief || "依托高校优势研发团队，具备明确产业化转化路径与核心技术优势。")}</p>
          </div>

          <div style="padding:0 14px 11px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px; flex:1; min-width:0;">
              <span style="font-size:11px; color:var(--text-tertiary); font-weight:600;">匹配标识：</span>
              ${(matchLabels.length ? matchLabels : ["科技成果"]).map((tag) => `<span style="padding:1px 7px; border-radius:4px; background:#EDF4FF; color:#2E6BEA; font-size:10.5px; font-weight:500;">${escapeHtml(tag)}</span>`).join("")}
            </div>
            <span style="font-size:11.5px; color:var(--brand-primary); font-weight:600; white-space:nowrap; display:inline-flex; align-items:center;">详情解析${icon("chevron-right", 13)}</span>
          </div>
        </a>
      `;
    }).join("");

    return section(
      `匹配成果清单 (${res.top.length})`,
      `基于真实高校成果库（${res.total} 项）智能匹配 · 含核心内容解析与匹配标识`,
      `<div style="display:flex; flex-direction:column; gap:12px;">${cardsHtml}</div><div style="margin-top:12px;"><button type="button" class="action-btn" data-action="add-report" data-title="${escapeHtml((query || "科技成果").slice(0, 16))}成果匹配简报" style="width:100%;">生成成果匹配简报</button></div>`
    );
  }

  function computeDynamicPolicyMatches(enterpriseName = "", profileText = "") {
    const raw = `${enterpriseName || ""} ${profileText || ""}`.trim();
    const lower = raw.toLowerCase();
    const allPolicies = Array.isArray(data.policies) ? data.policies : [];

    // 识别企业所在城市/园区，避免把甲市专属政策错配给乙市企业
    const cityMatchers = [
      { key: "厦门", tokens: ["厦门", "火炬", "三安", "科华", "安井", "万泰", "特宝", "狄耐克"] },
      { key: "福州", tokens: ["福州", "瑞芯微", "星网锐捷", "福耀", "恒申", "海西新药", "网龙", "星云电子"] },
      { key: "泉州", tokens: ["泉州", "晋江", "南安", "石狮", "安踏", "九牧", "火炬电子"] },
      { key: "宁德", tokens: ["宁德", "东侨", "宁德时代", "广生堂"] },
      { key: "漳州", tokens: ["漳州", "古雷", "片仔癀"] }
    ];
    const detectedCities = cityMatchers
      .filter((cm) => cm.tokens.some((tok) => raw.includes(tok)))
      .map((cm) => cm.key);

    let terms = raw.split(/[\s,，。、；;｜|/]+/).map((s) => s.trim().toLowerCase()).filter((s) => s.length >= 2);
    Object.keys(semanticMap).forEach((key) => {
      if (raw.includes(key)) {
        terms = terms.concat(semanticMap[key].map((s) => s.toLowerCase()));
      }
    });
    terms = Array.from(new Set(terms));

    const scored = allPolicies.map((policy, idx) => {
      const polRegion = String(policy.region || "");
      const isLocalCityPolicy = policy.level === "市级" || policy.level === "区级";
      let regionCompat = true;
      let regionBonus = 0;

      if (isLocalCityPolicy && detectedCities.length > 0) {
        const matchCity = detectedCities.some((c) => polRegion.includes(c) || (c === "泉州" && polRegion.includes("晋江")));
        if (!matchCity) {
          regionCompat = false;
        } else {
          regionBonus = policy.level === "区级" ? 12 : 10;
        }
      } else if (!isLocalCityPolicy) {
        regionBonus = policy.level === "省级" ? 7 : 5;
      }

      const tagList = Array.isArray(policy.tags) ? policy.tags : [];
      const tagHits = tagList.filter((t) => lower.includes(t.toLowerCase()) || terms.some((tm) => t.toLowerCase().includes(tm) || tm.includes(t.toLowerCase())));
      const textHay = `${policy.title} ${policy.condition} ${policy.summary} ${tagList.join(" ")}`.toLowerCase();
      const termHits = terms.filter((t) => t.length >= 2 && textHay.includes(t));

      const hasHighTechHint = /高新|专精特新|小巨人|研发|科技/.test(raw);
      const universalBonus = (hasHighTechHint && /研发|高新技术企业|专精特新|成果转化/.test(policy.title + tagList.join(" "))) ? 8 : 0;

      const seed = `${enterpriseName}|${policy.id}`;
      let hash = 0;
      for (let i = 0; i < seed.length; i += 1) hash = ((hash << 5) - hash + seed.charCodeAt(i)) >>> 0;

      const rawScore = 60
        + regionBonus
        + Math.min(18, tagHits.length * 6)
        + Math.min(10, termHits.length * 2)
        + universalBonus
        + ((hash % 5) - 2);
      const fitScore = Math.max(64, Math.min(95, Math.round(rawScore)));

      const hitLabels = Array.from(new Set([...tagHits, ...tagList.slice(0, 2)])).slice(0, 3);
      const regionPrefix = isLocalCityPolicy && detectedCities.length ? `属地精准匹配（${polRegion}）· ` : "";

      return {
        policy,
        regionCompat,
        relevance: tagHits.length * 4 + termHits.length + regionBonus + universalBonus,
        fitScore,
        mapped: {
          id: policy.id,
          category: policy.level,
          level: policy.level,
          department: policy.department,
          subsidy: policy.subsidy,
          deadline: policy.deadline,
          summary: policy.summary,
          tags: policy.tags,
          name: policy.title,
          source: policy.department,
          location: polRegion || "福建",
          fit: fitScore,
          enterprise: enterpriseName || "",
          reason: `${regionPrefix}命中标签：${hitLabels.join("、")}。${policy.condition}`
        },
        idx
      };
    });

    const compatible = scored
      .filter((x) => x.regionCompat)
      .sort((a, b) => b.fitScore - a.fitScore || b.relevance - a.relevance || a.idx - b.idx);

    // 保障国家/省/市/区多层级代表性展示（取前10项高契合政策）
    const selected = compatible.slice(0, 10).map((x) => x.mapped);
    return selected;
  }

  function renderDynamicPolicyResultsHtml(enterpriseName = "", profileText = "") {
    const matched = computeDynamicPolicyMatches(enterpriseName, profileText);
    return section(
      "匹配政策清单",
      `基于国家/省/市/区四级真实政策库（共 ${(data.policies || []).length} 项）智能筛选出 ${matched.length} 项高适配政策`,
      resultPreviewList("policy", matched)
    );
  }

  const AGENT_TASKS = [
    { route: "policyMatch", title: "政策匹配", desc: "四级政策智能适配", iconName: "file-check-2", image: "policy-match", tone: "tone-sky", isNew: true },
    { route: "needMatch", title: "需求匹配", desc: "企业需求精准对接", iconName: "target", image: "need-match", tone: "tone-blue" },
    { route: "achievementMatch", title: "成果匹配", desc: "成果匹配目标企业", iconName: "layers", image: "result-match", tone: "tone-teal" },
    { route: "expertSearchAction", title: "人才匹配", desc: "多维关联精准找专家", iconName: "brain-circuit", image: "expert-search", tone: "tone-violet" }
  ];

  // 区块标题里的火焰标记：图标库没有 flame，用内联 SVG 保持与参考图一致。
  function flameIcon() {
    return `<svg class="ag-flame" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF6B2C" d="M12.4 2.2c.5 3.3 4.9 5.6 4.9 10.6a5.3 5.3 0 0 1-10.6 0c0-2.4 1.3-3.9 2.4-5.2.5 1.6 1.2 2.4 2.1 2.7.3-2.9-.1-5.6 1.2-8.1Z"/><path fill="#FFB02E" d="M12 12.6c1.5 1.2 2.3 2.3 2.3 3.6a2.3 2.3 0 0 1-4.6 0c0-1.4 1-2.4 2.3-3.6Z"/></svg>`;
  }

  function agentHero() {
    return `
      <div class="hero-head ag-hero">
        <span class="ag-hero__glow ag-hero__glow--a" aria-hidden="true"></span>
        <span class="ag-hero__glow ag-hero__glow--b" aria-hidden="true"></span>
        <div class="ag-hero__row">
          <div class="ag-hero__copy">
            <h1>AI智能体</h1>
            <p>一句话意图解析与四链组合匹配</p>
          </div>
        </div>
      </div>
    `;
  }

  function agentTaskGrid(tasks) {
    return `
      <div class="ag-tasks">
        ${tasks.map((task) => {
          const isAction = task.route === "expertSearchAction";
          return `
            <a class="ag-task" href="${isAction ? href("expertSearch") : href(task.route)}"${isAction ? ` data-action="nav-expert-search"` : ""}>
              <span class="ag-task__head">
                <b>${escapeHtml(task.title)}</b>
                ${task.isNew ? `<i class="ag-task__new">NEW</i>` : ""}
              </span>
              <span class="ag-task__desc">${escapeHtml(task.desc)}</span>
              <span class="ag-task__foot">
                <span class="ag-task__go" aria-hidden="true">${icon("chevron-right", 14)}</span>
                <span class="ag-task__art ${task.tone}" aria-hidden="true">${refIcon(task.image, 56, task.iconName)}</span>
              </span>
            </a>
          `;
        }).join("")}
      </div>
    `;
  }

  function agentBanner(industry) {
    const industryName = (industry && industry.name) || "新能源";
    const warningText = (industry && industry.warning) || "光伏组件回收利用技术需求上升，建议开展需求匹配研判";
    return `
      <div class="ag-banner">
        <span class="ag-banner__deco ag-banner__deco--a" aria-hidden="true"></span>
        <span class="ag-banner__deco ag-banner__deco--b" aria-hidden="true"></span>
        <div class="ag-banner__copy">
          <b>行业预警推荐任务<i class="ag-banner__tag">${escapeHtml(industryName)}</i></b>
          <p>${escapeHtml(warningText)}</p>
          <div class="ag-banner__actions">
            <a class="ag-banner__cta" href="${href("needMatch", { industry: industryName })}">立即研判${icon("chevron-right", 13)}</a>
            <a class="ag-banner__link" href="${href("dashboard", { industry: industryName })}">预警详情</a>
          </div>
        </div>
        <span class="ag-banner__art" aria-hidden="true">${icon("bell", 32)}</span>
      </div>
    `;
  }

  function agentReportCard(report) {
    const isWorking = report.status === "生成中";
    const isDone = report.status === "已完成";
    const btnText = isDone ? "查看报告" : (isWorking ? "查看进度" : "取消任务");
    const progress = Math.max(0, Math.min(100, typeof report.progress === "number" ? report.progress : (isWorking ? 65 : isDone ? 100 : 0)));
    const action = isWorking
      ? `<span class="ag-ring" data-report-progress="${escapeHtml(report.id)}" data-progress="${progress}" style="--p:${progress}"><b>${progress}%</b></span>`
      : `<span class="ag-report__btn ${isDone ? "is-view" : "is-pending"}">${icon(isDone ? "eye" : "clock-3", 18)}</span>`;
    const inner = `
      <span class="ag-report__main">
        <b>${escapeHtml(report.title)}</b>
        <span class="ag-report__pills">
          <i class="ag-report__status ${isWorking ? "is-working" : (isDone ? "is-done" : "")}">${escapeHtml(report.status)}</i>
          <i>${escapeHtml(report.type)}</i>
          <i>${escapeHtml(report.time)}</i>
        </span>
      </span>
      ${action}
      <span class="ag-report__sr">${btnText}</span>
    `;
    return isDone
      ? `<a class="ag-report" href="${href("reportView", { id: report.id })}">${inner}</a>`
      : `<div class="ag-report is-static">${inner}</div>`;
  }

  function agentComboMascotSvg() {
    return `<img class="ag-combo-mascot-img" src="${getRoot()}assets/img/logo.png" alt="" aria-hidden="true">`;
  }

  function agentComboBoard(prompts = AGENT_COMBO_PROMPTS) {
    return `
      <div class="ag-combo-panel" role="region" aria-label="一句话 AI 智能助手">
        <div class="ag-combo-mascot">${agentComboMascotSvg()}</div>
        <div class="ag-combo-header">
          <h3 class="ag-combo-hello">你好，我是 AI 智链助手～</h3>
          <p class="ag-combo-sub">一句话同时匹配真实专家、高校成果与扶持政策</p>
        </div>
        <div class="ag-combo-prompts">
          ${prompts.map((p) => `<button type="button" class="ag-combo-chip" data-action="pick-agent-prompt" data-prompt="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("")}
        </div>
        <div class="ag-combo-inputbar">
          <input id="agentComboInput" type="text" value="" placeholder="一句话描述技术难题、想找的专家或政策..." autocomplete="off" />
          <button type="button" class="ag-combo-send" data-action="run-agent-combo" aria-label="解析">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14"/><path d="m12 6 6 6-6 6"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function agentPage() {
    const state = safeReadState();
    const storedReports = state && Array.isArray(state.reports) ? state.reports : [];
    const storedIds = new Set(storedReports.map((report) => report.id));
    const reports = storedReports
      .concat((data.reports || []).filter((report) => !storedIds.has(report.id)))
      .slice(0, 7);

    return `
      ${agentHero()}
      <div class="app-workbench ag-workbench">
        ${section("专项 AI 研判工作流", "", agentTaskGrid(AGENT_TASKS), sectionLink("需求预测", "prediction"), "ag-workflow-head")}
        ${agentComboBoard(AGENT_COMBO_PROMPTS)}
        ${agentBanner(activeIndustry())}
        <section class="section ag-report-section">
          <div class="section-head">
            <div><h2>最近研判${flameIcon()}</h2></div>
            <a class="ag-more" href="${href("recentAnalysis")}">更多${icon("chevron-right", 14)}</a>
          </div>
          ${reports.length
            ? `<div class="ag-reports">${reports.map((report) => agentReportCard(report)).join("")}</div>`
            : `<div class="ag-empty"><span class="ag-empty__icon">${icon("file-text", 24)}</span><b>暂无研判报告</b><p>发起研判任务后，报告会出现在这里</p></div>`}
        </section>
      </div>
    `;
  }

  function recentAnalysisPage() {
    return `
      ${pageHead("最近研判", "AI 研判任务记录与报告进度", "agent")}
      <div class="app-workbench">
        ${section("最近研判", "", recentReportRows(20), sectionLink("全部报告", "reports"))}
      </div>
    `;
  }

  function aiFlowPage(kind) {
    const isNeed = kind === "need";
    const isAchievement = kind === "achievement";
    const isExpert = kind === "expert";
    const isPolicy = kind === "policy";
    const title = isNeed ? "需求匹配" : isAchievement ? "成果匹配" : isExpert ? "人才匹配" : "政策匹配";
    const subtitle = isNeed ? "企业需求精准对接" : isAchievement ? "成果匹配目标企业" : isExpert ? "多维关联精准找专家" : "四级政策智能适配";
    const caseItem = isNeed ? selectedNeedMatchCase() : (isAchievement || isExpert || isPolicy) ? selectedAiCase() : null;
    const stProfile = safeReadState()?.enterpriseProfile || {};
    const urlParams = new URLSearchParams(window.location.search);
    const fromType = urlParams.get("fromType") || "";
    const fromTitle = urlParams.get("fromTitle") || "";
    const fromDesc = urlParams.get("fromDesc") || "";
    const hasContext = Boolean(fromTitle);

    // 根据不同任务类型设置不同的默认示例
    const inputTitle = hasContext ? fromTitle
      : isNeed && caseItem ? caseItem.input.name
      : caseItem ? caseItem.enterprise.name
      : isAchievement ? "高比能固态电池电解质"
      : isExpert ? "锂电池材料与界面工程"
      : (stProfile.name || "宁德时代新能源科技股份有限公司");

    const inputText = hasContext && fromDesc ? fromDesc
      : isNeed && caseItem ? caseItem.input.profile
      : caseItem ? `${caseItem.enterprise.industry}｜${caseItem.enterprise.inputText}`
      : isAchievement ? "面向动力电池应用的固态电解质材料开发，需具备高离子电导率、宽电化学窗口、与锂金属负极良好兼容性。关注产业化中试技术与规模化制备工艺。"
      : isExpert ? "需要在锂离子电池正负极材料、固态电解质、电池界面稳定性方向有深入研究的专家，能够指导动力电池材料选型与界面工程优化，最好有产业化经验。"
      : `${stProfile.industry || "电子信息"}、${stProfile.qualification || "高新技术企业 / 专精特新"}、研发占比${stProfile.rdRatio || "6.5%"}、${stProfile.region || "福州市"}`;

    const results = isNeed ? (caseItem ? caseItem.results : []) : isAchievement
      ? (caseItem ? caseItem.achievements : [])
      : isExpert ? (caseItem ? caseItem.experts : [])
      : computeDynamicPolicyMatches(inputTitle, inputText);

    const inputMeta = hasContext
      ? `已自动带入「${fromType || "关联对象"}」上下文，可直接发起智能匹配`
      : isNeed && caseItem ? `${caseItem.input.region} · ${caseItem.input.industry}` : "填写您要搜索的关键信息";

    const inputSectionTitle = isNeed && caseItem
      ? (caseItem.mode === "requester" ? "需求方企业输入" : "承接方企业输入")
      : isAchievement ? "成果搜索条件"
      : isExpert ? "专家搜索条件"
      : "企业画像信息";

    const inputFirstLabel = isNeed || isPolicy ? "企业名称"
      : isAchievement ? "成果名称/关键词"
      : "研究方向/专业领域";

    const inputFirstPlaceholder = isNeed || isPolicy ? "请输入企业名称"
      : isAchievement ? "例如：固态电池、碳纤维复合材料、AI芯片"
      : "例如：人工智能、量子计算、生物医药";

    const inputSecondLabel = isNeed && caseItem ? caseItem.input.profileLabel
      : isAchievement ? "技术领域/应用场景"
      : isExpert ? "具体研究内容/技术需求"
      : "画像标签";

    const inputSecondPlaceholder = isAchievement ? "描述技术特点、应用领域、产业化阶段等"
      : isExpert ? "描述您需要的专家研究背景、技术方向、合作需求等"
      : "新能源、动力电池、专利密集、产业化扩产";

    const resultSubtitle = isNeed && caseItem
      ? `${needMatchModeLabel(caseItem.mode)} · ${results.length}条结果`
      : caseItem ? `${caseItem.enterprise.name} · ${caseItem.enterprise.industry}` : "点击加入报告会沉淀到我的报告";
    const showResults = (isNeed && new URLSearchParams(window.location.search).get("view") === "results")
      || ((isAchievement || isExpert || isPolicy) && caseItem);
    const runButtonLabel = isNeed && caseItem && caseItem.mode === "requester" ? "匹配承接企业"
      : isNeed ? "匹配可承接需求"
      : isAchievement ? "搜索匹配成果"
      : isExpert ? "智能找专家"
      : "开始政策匹配";

    const hasNeedResults = isNeed && showResults && Array.isArray(results) && results.length > 0;
    const headAction = isNeed
      ? `<button id="need-match-export-btn" type="button" class="hero-action${hasNeedResults ? "" : " hidden"}" data-action="export-need-match-pdf" aria-label="导出PDF" title="导出匹配资源清单PDF" style="width:auto; padding:0 11px; height:32px; border-radius:16px; display:inline-flex; align-items:center; gap:4px; font-size:12px; font-weight:600; color:var(--brand-primary); background:#EDF4FF; border:1px solid #bfdbfe; cursor:pointer; white-space:nowrap;">${icon("download", 14)}<span>导出</span></button>`
      : "";
    return `
      ${pageHead(title, subtitle, "agent", headAction)}
      ${isNeed ? needMatchControls(caseItem) : aiCaseSwitch(kind, caseItem)}

      <div id="ai-initial" class="${showResults ? "hidden" : ""}">
        ${section(inputSectionTitle, inputMeta, `<div class="work-panel form-grid">
          <label class="field"><span>${inputFirstLabel}</span><input value="${escapeHtml(inputTitle)}" id="ai-input-val" placeholder="${inputFirstPlaceholder}" ${isNeed && !hasContext ? "readonly" : ""}></label>
          <label class="field"><span>${escapeHtml(inputSecondLabel)}</span><textarea id="ai-textarea-val" placeholder="${inputSecondPlaceholder}" ${isNeed && !hasContext ? "readonly" : ""}>${escapeHtml(inputText)}</textarea></label>
        </div>`)}
        <div id="ai-input-actions" class="sticky-action">
          <button class="action-btn" type="button" data-action="run-ai" id="run-ai-btn">${runButtonLabel}</button>
        </div>
      </div>

      <div id="ai-processing" class="${showResults ? "" : "hidden"}">
        <div id="ai-thinking-slot" style="padding: 0 16px;">
          ${showResults ? renderCollapsedThinkingHtml([
            `解析目标主体「${inputTitle}」的技术特征与核心业务诉求…`,
            `关联福建省重点产业链知识图谱，提取多维语义特征向量…`,
            `并发检索全国高校资源池与四级政策供需库，交叉校验适配条件…`,
            `完成契合度加权评分，已按优先级生成 ${results.length} 条推荐方案。`
          ], "2.0 秒") : ""}
        </div>
      </div>

      <div id="ai-result" class="${showResults ? "" : "hidden"}">
        ${section(isNeed ? "匹配资源清单" : isPolicy ? "匹配政策清单" : "匹配结果", isPolicy ? `已匹配 ${results.length} 项四级政策 · 含匹配理由、政策解读与申报节点标注` : resultSubtitle, isNeed ? needMatchResultList(caseItem) : resultPreviewList(kind, results))}
      </div>
    `;
  }

  function needMatchDetailExtras(caseItem, result, metrics) {
    const field = String(result.field || "");
    const isSameProvince = /福建|福州|厦门|宁德|泉州|莆田|漳州|龙岩|三明|南平/.test(
      `${caseItem.input.region || ""} ${result.requester || ""} ${result.provider || ""}`
    );
    const regionNote = isSameProvince
      ? `供需双方位于福建省内核心产业带（${caseItem.input.region || "福建省"}），同省供应链半径短、现场工程联调与高频沟通成本低。`
      : `围绕${caseItem.input.region || "福建省"}核心产业枢纽开展跨区域产学研协同，可通过驻场联合研发与标准化交付接口保障响应效率。`;

    if (field.includes("电池")) {
      return {
        coopMode: "联合攻关 + 模组定制开发与量产导入",
        stage: "TRL 7（中试验证至车规级量产导入）",
        cycle: "8 - 12 个月（含电芯测试与PACK热失控验证）",
        budget: "800万 - 2000万元（按里程碑验收结算）",
        specs: [
          "单体/模组能量密度目标 ≥ 320 Wh/kg，循环寿命 ≥ 1500 次（80% SOH）",
          "满足 GB 38031 热扩散无明火安全标准，支持 2C 以上快充温控管理",
          "同步交付 BMS 均衡采样接口协议与整包结构件轻量化设计方案"
        ],
        techNote: `承接方「${result.provider}」在正极材料、电芯结构与模组 PACK 环节具备全栈自研沉淀，可直接匹配「${result.name}」的核心指标要求。`,
        coopNote: "双方均处于动力电池上下游成熟合作生态，研发测试标准统一，具备快速签订技术开发合同并推进样件验证的落地条件。",
        regionNote
      };
    }
    if (field.includes("储能")) {
      return {
        coopMode: "系统集成总包 + EMS 联合调度运维",
        stage: "TRL 8（示范工程并网验收阶段）",
        cycle: "6 - 10 个月（含并网测试与涉网认证）",
        budget: "1500万 - 5000万元（按工程节点分期支付）",
        specs: [
          "支持百兆瓦级构网型储能接入，系统综合转换效率 ≥ 88%",
          "EMS 支持毫秒级调频响应、削峰填谷策略优化及云边协同监控",
          "配套液冷温控与电芯级早期热失控预警，设计寿命 ≥ 15 年"
        ],
        techNote: `承接方「${result.provider}」拥有大规模储能电芯、液冷集成及 EMS 能量管理全栈交付案例，技术指标与电站并网要求高度契合。`,
        coopNote: "具备成熟的电力电网准入资质与大型共享储能项目履约记录，商务与运维体系完善，合作推进风险可控。",
        regionNote
      };
    }
    if (field.includes("医药") || field.includes("生物")) {
      return {
        coopMode: "临床前联合研发 + 临床试验与 GMP 转化",
        stage: "IND 申报准备 / I-II 期临床推进",
        cycle: "12 - 24 个月（分阶段达成注册里程碑）",
        budget: "600万 - 1800万元（首付款 + 里程碑分成）",
        specs: [
          "完成候选化合物药效学、药代动力学（PK/PD）及毒理安全性评价",
          "满足国家药监局（NMPA）临床试验申报资料与 GMP 生产质控规范",
          "明晰联合研发形成的化合物专利及适应症扩展权益归属机制"
        ],
        techNote: `承接方「${result.provider}」在靶向创新药管线、临床研究及 GMP 放大生产方面积累深厚，与目标课题研发路径高度互补。`,
        coopNote: "双方具备明确的临床与产业化分工，可复用现有临床中心与注册申报团队，大幅缩短从实验室到临床的转化周期。",
        regionNote
      };
    }
    if (field.includes("芯片") || field.includes("电路") || field.includes("半导体")) {
      return {
        coopMode: "定制芯片联合定义 + IP 授权与流片协同",
        stage: "TRL 6-7（架构验证至工程样片流片）",
        cycle: "9 - 15 个月（含流片、封装测试与 SDK 适配）",
        budget: "500万 - 1500万元（NRE 研发费 + 量产阶梯价）",
        specs: [
          "满足端侧低功耗 AI 推理算力与能效比约束，支持典型视觉算法部署",
          "提供完整硬件参考设计、驱动固件及工具链 SDK，缩短终端导入周期",
          "通过工业级/车规级可靠性验证（ESD/高低温老化测试）"
        ],
        techNote: `承接方「${result.provider}」现役低功耗 SoC 与 AI 加速 IP 体系成熟，可基于现有平台快速定制并降低一次流片风险。`,
        coopNote: "研发接口与量产供应链清晰，具备稳定晶圆代工与封测渠道保障，可平滑衔接后续批量供货。",
        regionNote
      };
    }
    if (field.includes("玻璃") || field.includes("光电") || field.includes("陶瓷")) {
      return {
        coopMode: "车规/建筑级功能材料联合开发 + 产线镀膜热压导入验证",
        stage: "TRL 7（工程样件定型至批量产线导入）",
        cycle: "6 - 12 个月（含双85耐候老化与车规光学测试）",
        budget: "500万 - 1400万元（NRE开发费 + 量产供货协议）",
        specs: [
          "满足可见光透过率、隔热率及车规/建筑抗冲击耐候可靠性标准",
          "兼容现有大尺寸连续镀膜、热弯钢化或夹层热压成型工艺窗口",
          "完成台架光学/电学一致性抽检并交付成套质量控制SOP"
        ],
        techNote: `承接方「${result.provider}」在功能镀膜玻璃、光电材料及精密成型工艺上拥有领先产线，可高效实现「${result.name}」量产转化。`,
        coopNote: "省内上下游配套距离近，大尺寸样件试制、装车/上墙联调与售后迭代效率优势显著。",
        regionNote
      };
    }
    if (field.includes("环保") || field.includes("碳捕集") || field.includes("环境")) {
      return {
        coopMode: "工艺包定制设计 + 核心装备EPC总包与中试示范运维",
        stage: "TRL 7-8（工业侧线中试至示范工程连续运行）",
        cycle: "8 - 14 个月（含工程设计、安装调试与168小时性能考核）",
        budget: "1000万 - 3500万元（按设计、到货、调试验收分期）",
        specs: [
          "满足国家及福建省超低排放限值，碳捕集/VOCs净化效率 ≥ 95%",
          "适应非稳态烟气波动工况，关键吸附剂/催化剂抗中毒寿命 ≥ 16000 小时",
          "系统再生能耗与运行压降较传统工艺降低 20% 以上，接入DCS自动监控"
        ],
        techNote: `承接方「${result.provider}」深耕工业烟气超净治理与减污降碳装备，拥有大型冶金石化现场工程数据库与成套交付业绩。`,
        coopNote: "具备甲级环保工程设计与总承包资质，现场工程实施与长期备品备件运维保障能力强。",
        regionNote
      };
    }
    if (field.includes("纺织") || field.includes("高分子") || field.includes("化学") || field.includes("弹性体")) {
      return {
        coopMode: "定制牌号联合配方研发 + 吨级中试纺丝/注塑应用验证",
        stage: "TRL 6-8（改性配方定型至批量订单导入）",
        cycle: "5 - 10 个月（含小试改性、中试纺丝发泡与终端物性测试）",
        budget: "400万 - 1200万元（联合研发经费 + 年度框架集采）",
        specs: [
          "力学强度、阻燃等级（UL94 V-0）或回弹率等核心物性达到进口标杆牌号水平",
          "通过GRS再生环保、RoHS/REACH或电子级ppt金属杂质洁净度权威认证",
          "批次间熔融指数与分子量分布CV值控制在 ±3% 以内，确保高速加工不断纤"
        ],
        techNote: `承接方「${result.provider}」具备从单体聚合到功能母粒改性的完整高分子工程能力，可按终端场景快速迭代专用料配方。`,
        coopNote: "同处福建化工新材料与现代纺织鞋服核心产业带，原料直供与打样反馈周期可缩短50%以上。",
        regionNote
      };
    }
    if (field.includes("网络") || field.includes("工业互联网") || field.includes("信创") || field.includes("智能制造") || field.includes("机器人")) {
      return {
        coopMode: "软硬件一体化定制集成 + 示范产线/集群驻场联调交付",
        stage: "TRL 8（示范产线/智算集群商业化部署）",
        cycle: "4 - 9 个月（含方案仿真、样机部署与无故障试运行）",
        budget: "350万 - 1200万元（按上线验收里程碑结算）",
        specs: [
          "满足高并发低时延确定性通信（漫游切换<15ms）或三维视觉力控加工精度要求",
          "无缝对接既有MES/ERP或国产信创操作系统生态，通过信息安全等级保护测评",
          "提供7×24小时本地化技术响应、操作人员实训及不少于2年质保升级服务"
        ],
        techNote: `承接方「${result.provider}」在高速算力网络、工业无线及智能机器人成套装备方面拥有大量标杆灯塔工厂落地经验。`,
        coopNote: "标准化软硬件模块成熟度高，驻场实施团队齐备，可在不影响现有主产线排产的前提下平滑切换升级。",
        regionNote
      };
    }
    return {
      stage: "TRL 6-7（中试验证至产业化落地）",
      cycle: "6 - 12 个月（按阶段成果交付验收）",
      budget: "300万 - 1000万元（分阶段里程碑结算）",
      specs: [
        `围绕「${result.name}」制定可量化的核心性能指标与第三方检测标准`,
        "完成工程样机/中试工艺验证并输出成套技术文档与知识产权清单",
        "建立联合项目组及月度里程碑评审机制，确保按期落地转化"
      ],
      techNote: `承接方「${result.provider}」在${field || "相关"}领域具备扎实的技术储备与工程化能力，能够精准承接核心研发任务。`,
      coopNote: "双方业务互补性强、合作边界清晰，具备良好的技术承接与产线协同基础。",
      regionNote
    };
  }

  function needMatchDetailPage() {
    const params = new URLSearchParams(window.location.search);
    const caseId = params.get("case");
    const resultId = params.get("result");
    const cases = Array.isArray(data.needMatchCases) ? data.needMatchCases : [];
    const caseItem = cases.find((item) => item.id === caseId) || null;
    const resultIndex = caseItem && Array.isArray(caseItem.results)
      ? caseItem.results.findIndex((item) => item.id === resultId)
      : -1;
    const result = resultIndex >= 0 ? caseItem.results[resultIndex] : null;
    const backParams = caseItem ? { mode: caseItem.mode, case: caseItem.id, view: "results" } : {};

    if (!caseItem || !result) {
      return `
        ${pageHead("匹配结果详情", "未找到对应结果", "needMatch")}
        ${section("结果不可用", "案例或结果参数无效", `<div class="empty-state">${icon("info", 24)}<b>未找到对应匹配结果</b></div>`)}
        <div class="sticky-action"><a class="action-btn" href="${href("needMatch")}">返回需求匹配</a></div>
      `;
    }

    const metrics = computeNeedMatchMetrics(caseItem, result, resultIndex);
    const extras = needMatchDetailExtras(caseItem, result, metrics);
    const relationSummary = caseItem.mode === "requester"
      ? `${result.provider}可承接${caseItem.input.name}提出的该项需求。`
      : result.reason;
    const requesterPhone = result.requesterPhone || "";
    const providerPhone = result.providerPhone || "";
    const inputPhone = caseItem.input.phone || "";

    return `
      ${pageHead("匹配结果详情", needMatchModeLabel(caseItem.mode), "needMatch")}
      <div class="app-workbench need-match-detail-page">
        ${section("匹配结果详情", `${caseItem.input.region} · ${caseItem.input.industry}`, `
          <div class="work-panel need-match-enterprise-detail" style="display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px; padding-bottom:12px; border-bottom:1px solid var(--divider);">
              <div style="flex:1; min-width:0;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
                  <span class="status blue">${escapeHtml(result.field)}</span>
                  <span class="chip" style="height:22px; padding:0 8px; font-size:11px; background:#F2F7FF; color:#4E5969; border:none;">${escapeHtml(needMatchModeLabel(caseItem.mode))}</span>
                </div>
                <h2 style="margin:0; font-size:16px; line-height:1.45; color:var(--text-primary);">${escapeHtml(result.name)}</h2>
              </div>
              <div style="flex-shrink:0; padding:8px 12px; background:#EDF4FF; border:1px solid #D8E7FF; border-radius:10px; text-align:right;">
                <div style="font-size:11px; color:var(--text-secondary);">综合匹配度</div>
                <div style="display:flex; align-items:baseline; justify-content:flex-end; gap:2px; margin-top:2px;">
                  <b style="font-size:24px; line-height:1; color:var(--brand-primary);">${metrics.score}</b>
                  <span style="font-size:11px; font-weight:700; color:var(--brand-primary);">分</span>
                </div>
              </div>
            </div>

            <div>
              <div class="section-sub" style="margin-bottom:8px;">匹配度评估维度（技术45% · 合作35% · 地域20%）</div>
              <div class="match-bars">${bars([
                { name: "技术适配性", value: metrics.tech },
                { name: "合作可行性", value: metrics.coop },
                { name: "地域匹配度", value: metrics.region }
              ])}</div>
            </div>

            <div style="padding-top:10px; border-top:1px solid var(--divider);">
              <div class="section-sub" style="margin-bottom:6px;">企业主体</div>
              <div class="need-match-detail-title">${icon(caseItem.mode === "requester" ? "building-2" : "factory", 18)}<strong>${escapeHtml(caseItem.input.name)}</strong></div>
              <div style="margin-top:6px;"><span style="font-size:11px; color:var(--text-tertiary);">${escapeHtml(caseItem.input.profileLabel)}</span><p style="margin:4px 0 0; font-size:13px; color:var(--text-secondary); line-height:1.55;">${escapeHtml(caseItem.input.profile)}</p></div>
              ${inputPhone ? `<div style="display:flex; align-items:center; gap:6px; margin-top:10px; padding:9px 12px; background:var(--bg-subtle); border-radius:8px; border:1px solid var(--divider);">${icon("phone", 15)} <a href="tel:${escapeHtml(inputPhone.replace(/\s/g, ""))}" style="color:var(--brand-primary); font-weight:600; font-size:13.5px;">${escapeHtml(inputPhone)}</a><span style="font-size:11px; color:var(--text-tertiary); margin-left:4px;">企业固话</span></div>` : ""}
            </div>
          </div>
        `)}

        ${section("需求详情", `${result.field} · 标准化技术与合作参数`, `
          <div class="work-panel need-match-demand-detail">
            <dl>
              <div><dt>需求方企业</dt><dd>${escapeHtml(result.requester)}${requesterPhone ? ` <a href="tel:${escapeHtml(requesterPhone.replace(/\s/g, ""))}" style="color:var(--brand-primary); font-size:12px; margin-left:8px;">${icon("phone", 13)} ${escapeHtml(requesterPhone)}</a>` : ""}</dd></div>
              <div><dt>承接方企业</dt><dd>${escapeHtml(result.provider)}${providerPhone ? ` <a href="tel:${escapeHtml(providerPhone.replace(/\s/g, ""))}" style="color:var(--brand-primary); font-size:12px; margin-left:8px;">${icon("phone", 13)} ${escapeHtml(providerPhone)}</a>` : ""}</dd></div>
              <div><dt>所属细分领域</dt><dd>${escapeHtml(result.field)}</dd></div>
              <div><dt>建议合作模式</dt><dd>${escapeHtml(extras.coopMode)}</dd></div>
              <div><dt>目标成熟度阶段</dt><dd>${escapeHtml(extras.stage)}</dd></div>
              <div><dt>预计合作周期</dt><dd>${escapeHtml(extras.cycle)}</dd></div>
              <div><dt>预算投入区间</dt><dd>${escapeHtml(extras.budget)}</dd></div>
            </dl>
            <div style="margin-top:12px; padding:10px 12px; background:#F2F7FF; border-radius:8px; border:1px solid #E5E8EF;">
              <div style="font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:6px;">关键技术与验收指标</div>
              <ul style="margin:0; padding-left:18px; font-size:12.5px; color:#4E5969; line-height:1.7;">
                ${extras.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
              </ul>
            </div>
          </div>
        `)}

        ${section(caseItem.mode === "requester" ? "承接关系" : "匹配依据", "核心能力", `
          <div class="work-panel" style="padding:14px; display:flex; flex-direction:column; gap:10px;">
            <div class="need-match-reason-detail" style="padding:0; border:none; box-shadow:none; background:transparent;">${icon("check-circle-2", 18)}<p style="margin:0;">${escapeHtml(relationSummary)}</p></div>
            <div style="display:flex; flex-direction:column; gap:8px; padding-top:10px; border-top:1px solid var(--divider);">
              <div style="padding:9px 11px; background:#F2F7FF; border-radius:8px; border-left:3px solid #2E6BEA;">
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:3px;"><span>技术适配性依据</span><span style="color:var(--brand-primary);">${metrics.tech}%</span></div>
                <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55;">${escapeHtml(extras.techNote)}</p>
              </div>
              <div style="padding:9px 11px; background:#F2F7FF; border-radius:8px; border-left:3px solid #4A8DFF;">
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:3px;"><span>合作可行性依据</span><span style="color:#2E6BEA;">${metrics.coop}%</span></div>
                <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55;">${escapeHtml(extras.coopNote)}</p>
              </div>
              <div style="padding:9px 11px; background:#F2F7FF; border-radius:8px; border-left:3px solid #087560;">
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:3px;"><span>地域匹配度依据</span><span style="color:#087560;">${metrics.region}%</span></div>
                <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55;">${escapeHtml(extras.regionNote)}</p>
              </div>
            </div>
          </div>
        `)}

        <div class="sticky-action split">
          <a class="ghost-btn" href="${href("needMatch", backParams)}">返回匹配清单</a>
          <button class="action-btn" type="button" data-action="add-report" data-title="${escapeHtml(result.name)}匹配分析报告">生成对接报告</button>
        </div>
      </div>
    `;
  }

  function predictionPage() {
    const profile = safeReadState()?.enterpriseProfile || {};
    const defaultEnterprise = profile.name || "宁德时代新能源科技股份有限公司";
    return `
      ${pageHead("企业需求预测", "输入、预测、团队、报告", "agent")}
      
      <div id="predict-initial">
        ${section("企业输入处理", "已自动带入企业档案，可随时修改预测目标", `<div class="work-panel form-grid">
          <label class="field"><span>企业名称</span><input id="enterpriseInput" value="${escapeHtml(defaultEnterprise)}"></label>
          <div class="profile-card"><div><b>当前企业画像</b><p>${escapeHtml(profile.region || "福州市")} / ${escapeHtml(profile.industry || "电子信息")} / ${escapeHtml(profile.qualification || "高新技术企业")}</p></div><span class="status blue">已同步</span></div>
        </div>`)}
        <div class="sticky-action" id="predict-input-actions">
          <button class="action-btn" type="button" data-action="predict-enterprise" id="predict-btn">确认企业并预测</button>
        </div>
      </div>

      <div id="predict-processing" class="hidden">
        <div id="predict-thinking-slot" style="padding: 0 16px;"></div>
      </div>

      <div id="predict-result" class="hidden">
        ${section("预测技术需求", `目标企业：<span id="predict-enterprise-label">${escapeHtml(defaultEnterprise)}</span> · 选择需求后可匹配全国高校团队`, rows(data.predictionNeeds.map((item) => row({
          iconName: "sparkles",
          title: item.title,
          meta: `优先级 ${item.priority}`,
          desc: item.basis,
          action: `data-action="show-teams" data-need="${item.id}"`,
          status: "匹配团队"
        }))))}
      </div>
      <div id="team-result" class="hidden">
        ${section("地区范围", "", `<div class="segment"><button class="active" data-action="toast" data-message="已切换为全国范围。">全国</button><button data-action="toast" data-message="已切换为华东范围。">华东</button><button data-action="toast" data-message="已切换为福建周边。">福建周边</button></div>`)}
        ${section("高校院所团队匹配", "5 级匹配度", rows(data.teams.slice(0, 4).map((team) => row({
          iconName: "graduation-cap",
          title: team.name,
          meta: `${team.school} / ${team.location}`,
          desc: team.fitForFujian,
          route: "talentDetail", routeParams: { id: team.id },
          status: `${team.level}级`
        }))))}
      </div>
      <div id="report-choice" class="hidden">
        ${section("报告版本选择", "技术预测报告 / 深度预测报告", `<div class="task-grid">
          <button class="task-card" type="button" data-action="generate-prediction-report" data-report-suffix="技术预测报告" data-title="${escapeHtml(defaultEnterprise)}技术预测报告">${icon("file-text", 24)}<b>技术预测报告</b><span>快速研判，适合移动端汇报</span></button>
          <button class="task-card warning" type="button" data-action="generate-prediction-report" data-report-suffix="深度预测报告" data-title="${escapeHtml(defaultEnterprise)}深度预测报告">${icon("clipboard-list", 24)}<b>深度预测报告</b><span>行业动态、竞争格局、技术演进、合作建议</span></button>
        </div>`)}
      </div>
      <div id="prediction-sticky" class="sticky-action hidden">
        <button class="action-btn" type="button" data-action="show-report-choice">生成预测报告</button>
      </div>
    `;
  }

  const MC_TOOLS = [
    { route: "messages", label: "消息", image: "mc-message", badge: "unread" },
    { route: "reports", label: "报告", image: "mc-report" },
    { route: "watchlist", label: "关注", image: "mc-star" },
    { route: "savedFilters", label: "筛选", image: "mc-filter" }
  ];

  const MC_NOTICE_TONES = {
    "政策提醒": { iconName: "pc:policy", tone: "blue" },
    "项目动态": { iconName: "pc:project", tone: "teal" },
    "AI 任务": { iconName: "pc:ai", tone: "violet" },
    "系统通知": { iconName: "pc:system", tone: "slate" }
  };

  function mcHeader() {
    return `
      <div class="hero-head mc-head">
        <span class="mc-head__watermark" aria-hidden="true">AI</span>
        <div class="mc-head__copy">
          <h1>我的工作台</h1>
          <p>企业档案、预约与数据资产</p>
        </div>
        <a class="mc-head__btn" href="${href("settings")}" aria-label="设置">${icon("settings", 18)}</a>
      </div>
    `;
  }

  function mcIdentityCard() {
    const state = safeReadState();
    const profile = (state && state.enterpriseProfile) || {
      name: "福建智链微电子科技有限公司",
      industry: "电子信息",
      region: "福州市",
      qualification: "高新技术企业 / 专精特新",
      rdRatio: "6.5%",
      contactName: "张明",
      role: "研发中心负责人",
      phone: "138-0000-8888"
    };
    return `
      <section class="identity-card" aria-label="人物与企业身份卡">
        <span class="identity-card__deco" aria-hidden="true"></span>
        <div class="identity-card__panel">
          <div class="identity-card__head">
            <div class="identity-card__intro">
              <div class="identity-card__name-row">
                <b class="identity-card__name">${escapeHtml(profile.contactName || "张明")}</b>
                <i class="identity-card__tag">${escapeHtml(profile.role || "研发中心负责人")}</i>
              </div>
              <p class="identity-card__line"><span class="identity-card__line-ico">${icon("building-2", 15)}</span><b>${escapeHtml(profile.name)}</b></p>
              <p class="identity-card__line"><span class="identity-card__line-ico">${icon("badge-check", 15)}</span><b>${escapeHtml(profile.qualification || "高新技术企业")}</b></p>
            </div>
            <span class="avatar" aria-hidden="true"><img src="${getRoot()}assets/img/avatar-zhangming.png" alt="" /></span>
          </div>
          <div class="identity-card__meta">
            <p><span class="identity-card__meta-ico">${icon("map-pin", 13)}</span>${escapeHtml(profile.region || "福州市")} · ${escapeHtml(profile.industry || "电子信息")}</p>
            <p><span class="identity-card__meta-ico">${icon("trending-up", 13)}</span>研发占比 ${escapeHtml(profile.rdRatio || "6.5%")}</p>
          </div>
        </div>
        <div class="identity-card__footer">
          <span class="identity-card__phone">${icon("phone", 17)}<b>${escapeHtml(profile.phone || "138-0000-8888")}</b></span>
          <button type="button" class="identity-card__edit" data-action="open-enterprise-profile">${icon("edit-3", 12)} 编辑企业档案</button>
        </div>
      </section>
    `;
  }

  function mcToolRow(state) {
    const unread = (state.notifications || []).filter((item) => item.status === "未读").length;
    return `
      <section class="mc-tools" aria-label="常用工具">
        ${MC_TOOLS.map((tool) => `
          <a class="mc-tool" href="${href(tool.route)}">
            <span class="mc-tool__ico">
              ${refIcon(tool.image, 40)}
              ${tool.badge === "unread" && unread ? `<i class="mc-tool__badge">${unread}</i>` : ""}
            </span>
            <span class="mc-tool__label">${escapeHtml(tool.label)}</span>
          </a>
        `).join("")}
      </section>
    `;
  }

  function mcMenuItem({ iconName, tone = "blue", title, desc = "", meta = "", route, routeParams = {}, tag = "", tagTone = "" }) {
    return `
      <a class="mc-item" href="${href(route, routeParams)}">
        <span class="mc-item__icon mc-ico mc-ico--${tone}" aria-hidden="true">${iconName.startsWith("pc:") ? pcIcon(iconName.slice(3), 18) : icon(iconName, 14, "duotone")}</span>
        <span class="mc-item__copy">
          <span class="mc-item__title">${escapeHtml(title)}</span>
          ${desc ? `<span class="mc-item__desc">${escapeHtml(desc)}</span>` : ""}
        </span>
        ${tag ? `<i class="mc-item__tag mc-tag--${tagTone}">${escapeHtml(tag)}</i>` : ""}
        ${meta ? `<span class="mc-item__meta">${escapeHtml(meta)}</span>` : ""}
        <span class="mc-item__arrow" aria-hidden="true">${icon("chevron-right", 14)}</span>
      </a>
    `;
  }

  function mcMenu(title, moreRoute, moreLabel, items) {
    return `
      <section class="mc-block">
        <div class="mc-block__head">
          <h2>${escapeHtml(title)}</h2>
          ${moreRoute && moreLabel ? `<a class="mc-block__more" href="${href(moreRoute)}">${escapeHtml(moreLabel)}${icon("chevron-right", 12)}</a>` : (moreLabel ? `<span class="mc-block__more" style="pointer-events:none;">${escapeHtml(moreLabel)}</span>` : "")}
        </div>
        <nav class="mc-menu">
          ${items.join("")}
        </nav>
      </section>
    `;
  }

  function minePage() {
    const state = safeReadState();
    if (!state) {
      return `<div class="empty-state">${icon("alert-circle", 24)}<b>状态管理未初始化</b><p>请刷新页面</p></div>`;
    }

    const notices = (state.notifications || []).slice(0, 3);
    const todayItems = notices.length
      ? notices.map((notice) => {
          const visual = MC_NOTICE_TONES[notice.type] || MC_NOTICE_TONES["系统通知"];
          const isUnread = notice.status === "未读";
          return mcMenuItem({
            iconName: visual.iconName,
            tone: visual.tone,
            title: notice.type,
            desc: notice.text,
            meta: notice.time,
            route: "messageDetail",
            routeParams: { id: notice.id },
            tag: notice.status,
            tagTone: isUnread ? "danger" : "muted"
          });
        })
      : [`<p class="mc-menu__empty">暂无待看消息</p>`];

    const appointments = Array.isArray(state.appointments) ? state.appointments : [];
    const appointmentItems = appointments.slice(0, 3).map((appt) => mcMenuItem({
      iconName: "calendar-check",
      tone: "teal",
      title: appt.targetTitle,
      desc: `${appt.targetType} / ${appt.time} · 联系人：${appt.contactName}（${appt.phone}）${appt.note ? ` · ${appt.note}` : ""}`,
      route: appt.targetRoute || "mine",
      routeParams: appt.targetId ? { id: appt.targetId } : {},
      tag: appt.status || "已提交",
      tagTone: "success"
    }));

    const reports = (state.reports || []).slice(0, 3);
    const reportItems = reports.length
      ? reports.map((report) => mcMenuItem({
          iconName: "pc:report",
          tone: "violet",
          title: report.title,
          desc: `${report.type} / ${report.time}`,
          route: "reportView",
          routeParams: { id: report.id },
          tag: report.status,
          tagTone: report.status === "已完成" ? "success" : "info"
        }))
      : [`<p class="mc-menu__empty">暂无研判报告</p>`];

    return `
      ${mcHeader()}
      <div class="app-workbench mc-workbench">
        ${mcIdentityCard()}
        ${mcToolRow(state)}
        ${mcMenu("今日待看", "messages", "全部消息", todayItems)}
        ${appointments.length ? mcMenu("我的对接预约", "", `共 ${appointments.length} 条记录`, appointmentItems) : ""}
        ${mcMenu("我的报告", "reports", "全部报告", reportItems)}
      </div>
    `;
  }

  function messagesPage() {
    if (!store || !store.read) {
      return `<div class="empty-state">${icon("alert-circle", 24)}<b>状态管理未初始化</b><p>请刷新页面</p></div>`;
    }
    const state = safeReadState();
    return `
      ${pageHead("消息中心", "政策、项目、AI任务、系统通知", "mine")}
      ${section("全部消息", "点击消息后标记已读并跳转对象详情", rows(state.notifications.map((notice) => {
        const visual = notificationVisual(notice);
        return row({
          ...visual,
          iconVariant: "duotone",
          iconSize: 32,
          rowClass: "notification-row",
          title: notice.type,
          meta: notice.time,
          desc: notice.text,
          route: "messageDetail",
          routeParams: { id: notice.id },
          status: notice.status
        });
      })))}
    `;
  }

  function messageDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id && store && typeof store.markNotificationRead === "function") {
      store.markNotificationRead(id);
    }
    const state = safeReadState();
    const notifications = state && Array.isArray(state.notifications) ? state.notifications : [];
    const notice = notifications.find((item) => item.id === id) || notifications[0];

    if (!notice) {
      return `${pageHead("消息详情", "消息中心", "messages")}${section("消息不可用", "当前没有可查看的消息", `<div class="empty-state">${icon("bell", 24)}<b>未找到消息内容</b></div>`)}`;
    }

    const visual = notificationVisual(notice);
    const isUnread = notice.status === "未读";
    let targetRoute = notice.targetRoute || "";
    let targetParams = notice.targetId ? { id: notice.targetId } : {};
    let targetLabel = "查看关联对象";
    if (!targetRoute) {
      if (notice.type === "政策提醒") {
        targetRoute = "policyChain";
        targetLabel = "前往政策链查看";
      } else if (notice.type === "项目动态") {
        targetRoute = "projects";
        targetLabel = "前往项目雷达";
      } else if (notice.type === "AI 任务") {
        targetRoute = "reports";
        targetLabel = "查看我的报告";
      } else if (notice.type === "对接预约") {
        targetRoute = "mine";
        targetLabel = "查看工作台预约";
      }
    }
    return `
      ${pageHead("消息详情", "消息中心", "messages")}
      ${section("", "", `
        <article class="message-detail-card">
          <div class="message-detail-card__head">
            <span class="message-detail-card__icon ${visual.iconTone}">${icon(visual.iconName, 30, "duotone")}</span>
            <div>
              <h2>${escapeHtml(notice.type)}</h2>
              <p>${escapeHtml(notice.time)} · ${isUnread ? "未读" : "已读"}</p>
            </div>
          </div>
          <div class="message-detail-card__body">${escapeHtml(notice.text)}</div>
        </article>
      `)}
      ${section("消息信息", "来源与处理状态", `
        <div class="message-detail-facts">
          <div><span>消息类型</span><b>${escapeHtml(notice.type)}</b></div>
          <div><span>接收时间</span><b>${escapeHtml(notice.time)}</b></div>
          <div><span>当前状态</span><b class="${isUnread ? "is-unread" : "is-read"}">${isUnread ? "未读" : "已读"}</b></div>
        </div>
      `)}
      <div class="sticky-action ${targetRoute ? "split" : ""}">
        <a class="${targetRoute ? "ghost-btn" : "action-btn"}" href="${href("messages")}">返回消息中心</a>
        ${targetRoute ? `<a class="action-btn" href="${href(targetRoute, targetParams)}">${targetLabel}</a>` : ""}
      </div>
    `;
  }

  function reportViewPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const state = safeReadState();
    const report = state.reports.find(r => r.id === id) || (data.reports || []).find(r => r.id === id) || { id: id || "report-default", title: "研判简报", type: "AI 研判报告", time: "刚刚", status: "已完成" };
    const reportType = report.type || "AI 研判报告";
    const isPrediction = reportType.includes("预测");
    const isNode = reportType.includes("节点") || reportType.includes("预警");
    const isMatch = reportType.includes("匹配");
    const summaryText = isPrediction
      ? `围绕《${report.title}》，模型结合企业历史专利布局、研发投入趋势与产业链上下游演进路径，识别出未来 12-18 个月的核心技术突破点与潜在产学研合作团队。`
      : isNode
        ? `围绕《${report.title}》，本简报基于产业链知识图谱对目标环节的企业聚集度、关键资源供给与“卡脖子”风险进行了量化诊断，并输出强链补链建议。`
        : isMatch
          ? `围绕《${report.title}》，系统已完成供需双方技术指标、产业化阶段及区域适配度的多维交叉匹配，筛选出高契合度的优先对接清单。`
          : `本报告基于跨领域产业链知识图谱，对《${report.title}》涉及的核心专利、研发方向与福建省战略性新兴产业政策导向进行了综合研判。`;
    const metricsList = isPrediction
      ? [
          { label: "需求置信度", value: "93.2%", detail: "专利与研发双验证" },
          { label: "推荐高校团队", value: "4 个", detail: "5级契合优先对接" },
          { label: "技术演进周期", value: "12-18月", detail: "中试转化窗口" },
          { label: "政策适配项", value: "3 项", detail: "省市联动扶持" }
        ]
      : isNode
        ? [
            { label: "节点健康度", value: "81 分", detail: "较上季 +2.4 分" },
            { label: "关联企业数", value: "126 家", detail: "规上高企占比 64%" },
            { label: "省内配套率", value: "58%", detail: "中试环节待补齐" },
            { label: "政策覆盖度", value: "82%", detail: "四级政策已覆盖" }
          ]
        : [
            { label: "匹配契合度", value: "94.5%", detail: "较上期 +1.2%" },
            { label: "关联节点数", value: "12 个", detail: "覆盖上下游关键环节" },
            { label: "资源聚集度", value: "高", detail: "高校院所储备充足" },
            { label: "技术成熟度", value: "TRL 6", detail: "具备中试验证基础" }
          ];

    return `
      ${pageHead(report.title, `${report.type} · ${report.time}`, "reports")}
      <div class="app-workbench">
        ${section("核心摘要", "AI 综合生成结论", `<div class="work-panel" style="font-size: 13px; line-height: 1.6; color: var(--text-primary);">
          ${escapeHtml(summaryText)}
        </div>`)}
        
        ${section("关键特征指标", "多维度量化分析", `<div class="work-panel">
          ${bentoMetrics(metricsList)}
        </div>`)}
        
        ${section("深度研判详情", "事理逻辑与关联推演", `<div class="work-panel timeline">
          <div class="timeline-item active">
            <b>核心优势与技术壁垒</b>
            <div style="margin-top: 4px; font-size: 12px; color: var(--text-secondary);">《${escapeHtml(report.title)}》对应方向在细分产业链关键环节具备较高知识产权密度，产业转化基础良好。</div>
          </div>
          <div class="timeline-item active">
            <b>短板识别与风险提示</b>
            <div style="margin-top: 4px; font-size: 12px; color: var(--text-secondary);">中试验证平台与省内上下游配套集中度仍有提升空间，建议结合园区载体会同高校团队联合攻关。</div>
          </div>
          <div class="timeline-item active">
            <b>协同创新建议</b>
            <div style="margin-top: 4px; font-size: 12px; color: var(--text-secondary);">已识别出多个高契合度的科研团队与产业化载体，可直接从对应详情页发起对接预约。</div>
          </div>
        </div>`)}
        
        <div class="sticky-action split">
          <button class="ghost-btn" type="button" data-action="regenerate-report" data-report-id="${escapeHtml(report.id)}">重新生成</button>
          <button class="danger-btn" type="button" data-action="delete-report" data-report-id="${escapeHtml(report.id)}">删除报告</button>
        </div>
      </div>
    `;
  }

  function reportsPage() {
    if (!store || !store.read) {
      return `<div class="empty-state">${icon("alert-circle", 24)}<b>状态管理未初始化</b><p>请刷新页面</p></div>`;
    }
    const state = safeReadState();
    const query = (state.reportQuery || "").toLowerCase();
    const filteredReports = state.reports.filter(r => fuzzyMatch(query, r.title) || fuzzyMatch(query, r.type));

    return `
      ${pageHead("研判报告", "预测报告、节点简报、匹配简报", "mine")}
      <div class="app-workbench">
        <div class="search-filter-toolbar">
          <div class="search-control">
            <span class="search-icon">${icon("search", 18)}</span>
            <input type="text" id="reportSearchInput" aria-label="搜索研判报告" placeholder="输入报告标题、类型..." value="${escapeHtml(state.reportQuery || "")}" />
          </div>
        </div>
      ${section("报告记录", "查看、收藏、删除本地记录、重新生成", rows(filteredReports.map((report) => row({
        iconName: report.status === "生成中" ? "loader-circle" : "file-text",
        tone: report.status === "生成中" ? "progress" : "",
        title: report.title,
        meta: `${report.type} / ${report.time}`,
        desc: "支持查看、收藏、导出和重新生成。",
        route: "reportView",
        routeParams: { id: report.id },
        status: report.status
      }))))}
      </div>
    `;
  }

  function favoriteRouteFor(type) {
    if (type === "政策") return "policyDetail";
    if (type === "项目") return "projectDetail";
    if (type === "需求") return "demandDetail";
    if (type === "机构") return "orgDetail";
    if (type === "金融产品") return "financeDetail";
    if (type === "核心节点") return "node";
    if (type === "科创人才" || type === "全国高校团队" || type === "专家") return "talentDetail";
    return "achievementDetail";
  }

  function watchlistPage() {
    if (!store || !store.read) {
      return `<div class="empty-state">${icon("alert-circle", 24)}<b>状态管理未初始化</b><p>请刷新页面</p></div>`;
    }
    const state = safeReadState();
    const fallback = data.teams.slice(0, 2).map((team) => row({
      iconName: "graduation-cap",
      title: team.name,
      meta: `${team.school} / ${team.location}`,
      desc: team.fitForFujian,
      route: "talentDetail",
      routeParams: { id: team.id },
      status: "查看"
    }));
    const favoriteItems = state.favorites.map((favorite) => {
      const targetUrl = href(favoriteRouteFor(favorite.type), { id: favorite.id });
      return `
        <div class="work-panel" style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; margin-bottom: 8px;">
          <a href="${targetUrl}" style="flex: 1; min-width: 0; text-decoration: none; color: inherit; display: flex; align-items: flex-start; gap: 10px;">
            <span style="color: var(--brand-primary); flex-shrink: 0; margin-top: 2px;">${icon("star", 18)}</span>
            <span style="min-width: 0;">
              <strong style="display: block; font-size: 14px; color: var(--text-primary);">${escapeHtml(favorite.title)}</strong>
              <span style="display: block; font-size: 12px; color: var(--text-secondary); margin-top: 2px;">${escapeHtml(favorite.type)} · 更新后进入消息中心</span>
            </span>
          </a>
          <button type="button" class="ghost-btn" data-action="unfavorite" data-entity-id="${escapeHtml(favorite.id)}" style="padding: 6px 10px; font-size: 12px; height: auto; flex-shrink: 0;">取消关注</button>
        </div>
      `;
    }).join("");
    return `
      ${pageHead("我的关注", "产业链、节点、企业、团队、成果、政策", "mine")}
      ${section("关注对象", `共 ${state.favorites.length} 项 · 点击条目查看详情或右侧取消关注`, state.favorites.length ? favoriteItems : `<div class="empty-state"><b>暂无关注</b><span>从详情页收藏或关注对象后会出现在这里。</span></div>`)}
      ${section("推荐关注", "根据产业偏好与近期研判推荐", rows(fallback))}
    `;
  }

  function savedFiltersPage() {
    if (!store || !store.read) {
      return `<div class="empty-state">${icon("alert-circle", 24)}<b>状态管理未初始化</b><p>请刷新页面</p></div>`;
    }
    const state = safeReadState();
    const filterCards = state.savedFilters.map((filter) => `
      <div class="work-panel" style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px; margin-bottom: 8px;">
        <div style="flex: 1; min-width: 0;">
          <strong style="display: block; font-size: 13px; color: var(--text-primary);">${escapeHtml(filter.title)}</strong>
          <span style="display: block; font-size: 11px; color: var(--text-secondary); margin-top: 3px;">一键回填到驾驶舱筛选口径</span>
        </div>
        <div style="display: flex; gap: 6px; flex-shrink: 0;">
          <button type="button" class="ghost-btn" data-action="apply-filter" data-filter-id="${escapeHtml(filter.id)}" style="padding: 5px 10px; font-size: 12px; height: auto;">应用</button>
          <button type="button" class="danger-btn" data-action="delete-filter" data-filter-id="${escapeHtml(filter.id)}" style="padding: 5px 10px; font-size: 12px; height: auto;">删除</button>
        </div>
      </div>
    `).join("");
    return `
      ${pageHead("常用筛选与订阅", "筛选复用和提醒管理", "mine")}
      ${section("常用筛选", "点击应用立即同步筛选口径", state.savedFilters.length ? filterCards : `<div class="empty-state"><b>暂无常用筛选方案</b><span>可在筛选页或下方保存当前方案。</span></div>`)}
      ${section("订阅管理", "关闭订阅不删除历史消息", rows(state.subscriptions.map((sub) => row({
        iconName: sub.on ? "bell" : "bell-off",
        title: sub.title,
        meta: sub.on ? "已开启提醒" : "已关闭提醒",
        desc: "更新后进入消息中心。",
        action: `data-action="toggle-subscription" data-sub-id="${sub.id}"`,
        status: sub.on ? "开" : "关"
      }))))}
      <div class="sticky-action">
        <button class="action-btn" type="button" data-action="save-filter">保存当前方案</button>
      </div>
    `;
  }
  function componentsPage() {
    return `
      ${pageHead("组件库", "UI 组件与风格展示", "mine")}
      <div class="app-workbench">
        <div style="padding: 16px; text-align: center; color: var(--text-secondary);">
          组件库展示页
        </div>
      </div>
    `;
  }


  function settingsPage() {
    const state = safeReadState();
    const subs = (state && Array.isArray(state.subscriptions)) ? state.subscriptions : [];
    return `
      ${pageHead("设置", "账号、通知、数据说明、版本", "mine", `<span></span>`)}
      ${section("账号信息", "", rows([row({ iconName: "badge-check", title: "张明 / 研发中心", meta: "企业全景视图", desc: "企业统一身份认证平台", status: "已登录" })]))}
      ${section("通知设置", "点击切换实时保存，与订阅中心同步", rows(subs.map((sub) => row({
        iconName: sub.on ? "bell" : "bell-off",
        title: sub.title,
        meta: sub.on ? "已开启" : "已关闭",
        desc: "相关动态与申报节点更新后会推送至消息中心。",
        action: `data-action="toggle-subscription" data-sub-id="${sub.id}"`,
        status: sub.on ? "开" : "关"
      }))))}
      ${section("版本信息", "", rows([row({ iconName: "info", title: "科创智链移动端", meta: "版本 1.8.2", desc: "数据版本：2026-07-30", status: "最新" })]))}
    `;
  }

  const semanticMap = {
    "电池": ["电池", "锂", "固态电池", "储能", "电解质", "电化学", "卤化物", "杨勇", "陆盈盈", "董全峰"],
    "锂电池": ["电池", "锂", "固态电池", "储能", "电解质", "电化学", "杨勇", "陆盈盈"],
    "固态电池": ["固态电池", "电解质", "卤化物", "硫化物", "锂金属", "界面", "杨勇", "陆盈盈"],
    "氢能": ["氢燃料电池", "燃料电池", "电催化", "电解水", "制氢", "孙世刚", "王亚雄"],
    "燃料电池": ["氢燃料电池", "燃料电池", "水热协同", "电催化", "王亚雄", "孙世刚"],
    "光伏": ["钙钛矿", "有机光伏", "光电转换", "太阳电池", "张金宝", "黄飞"],
    "碳化硅": ["碳化硅", "第三代半导体", "晶圆", "超精密磨削", "化学机械抛光", "徐西鹏", "雒建斌", "汪凤翔"],
    "晶圆": ["晶圆", "碳化硅", "半导体", "超精密磨削", "化学机械抛光", "徐西鹏", "雒建斌"],
    "半导体": ["半导体", "碳化硅", "芯片", "晶圆", "化学机械抛光", "超精密磨削", "光子", "徐西鹏", "雒建斌", "戴道锌", "解荣军"],
    "芯片": ["半导体", "芯片", "集成电路", "EDA", "大模型轻量化", "端侧", "纪荣嵘", "刘耿耿", "戴道锌"],
    "人工智能": ["人工智能", "大模型", "机器学习", "深度学习", "计算机视觉", "轻量化", "纪荣嵘", "陈华钧"],
    "大模型": ["大模型", "多模态", "人工智能", "轻量化", "算力", "纪荣嵘"],
    "材料": ["新材料", "高分子", "陶瓷纤维", "稀土发光", "多孔配位", "阻燃", "石墨烯", "解荣军", "戴李宗", "李思维", "曹荣", "郑强"],
    "高分子": ["高分子", "流变", "聚合物", "复合材料", "阻燃", "光电高分子", "郑强", "戴李宗", "黄飞"],
    "石墨烯": ["石墨烯", "纳米", "储能", "高超"],
    "化工": ["化学化工", "催化", "多孔配位", "不对称催化", "有机合成", "拉曼", "曹荣", "叶龙武", "任斌"],
    "生物": ["生物医药", "疫苗", "肿瘤代谢", "体外诊断", "细胞", "免疫", "药物合成", "夏宁邵", "吴乔"],
    "医药": ["生物医药", "创新药", "肿瘤", "疫苗", "手性药物", "临床", "夏宁邵", "吴乔", "叶龙武"],
    "制造": ["先进制造", "超精密", "机器人", "机器视觉", "数控", "磨削", "电驱", "徐西鹏", "丁汉", "雒建斌", "何炳蔚", "汪凤翔"],
    "机器人": ["机器人", "机器视觉", "柔顺磨抛", "智能制造", "丁汉", "何炳蔚"],
    "土木": ["土木建筑", "桥梁", "组合结构", "超高性能混凝土", "抗震", "健康监测", "陈宝春", "赖志超", "刘阳", "孙利民"],
    "桥梁": ["桥梁", "钢管混凝土", "组合结构", "抗震", "健康监测", "陈宝春", "卓卫东", "孙利民", "刘玉擎"],
    "农业": ["农业食品", "水稻", "遗传育种", "生态茶园", "甘蔗", "植物营养", "谢华安", "廖红", "李毅", "张积森"],
    "食品": ["农业食品", "海洋食品", "预制", "益生菌", "阿洛酮糖", "淀粉", "水产", "张怡", "郑宝东", "陈卫", "江波", "何建国"],
    "海洋": ["海洋食品", "海水健康养殖", "海洋碳汇", "赤潮", "跨海桥梁", "张怡", "何建国", "黄邦钦"],
    "环保": ["环境生态", "黑臭水体", "水污染", "碳捕集", "海洋碳汇", "生态修复", "苑宝玲", "黄邦钦", "曹荣"]
  };

  function renderExpertLoadingHtml(query = "") {
    return `
      <div class="work-panel" style="padding: 28px 16px; text-align: center; background: #fff; border-radius: 12px; margin-top: 12px; border: 1px solid #E5E8EF;">
        <div style="display: flex; justify-content: center; align-items: center; gap: 8px; margin-bottom: 12px; color: var(--brand-primary);">
          ${icon("loader-circle", 24)}
          <span style="font-size: 14px; font-weight: 600;">AI 智能体正在解析语义特征...</span>
        </div>
        <div style="font-size: 12px; color: #86909C; margin-bottom: 14px;">
          检索领域：<strong style="color: #1D2129;">${escapeHtml(query || "全领域专家知识图谱")}</strong> | 对齐全国 5,000+ 高校学者履历库
        </div>
        <div class="progress-bar" style="height: 4px; background: #F2F7FF; border-radius: 2px; overflow: hidden; width: 80%; margin: 0 auto;">
          <div style="height: 100%; width: 75%; background: linear-gradient(90deg, #3B80F5, #2E6BEA); border-radius: 2px; animation: pulse 1.2s infinite ease-in-out;"></div>
        </div>
      </div>
    `;
  }

  function unifiedTeachers() {
    if (repositoryReady() && repository.teachers && repository.teachers.length > 0) {
      return repository.teachers.map((t) => {
        const prof = teacherCompletenessProfile(t);
        const collectedTeacher = collectedTeacherById(t.id);
        const dirs = Array.isArray(t.researchDirections) && t.researchDirections.length
          ? t.researchDirections
          : (collectedTeacher && Array.isArray(collectedTeacher.researchDirections) ? collectedTeacher.researchDirections : []);
        return {
          id: t.id,
          name: t.name,
          unit: t.collectionUniversity || (t.affiliations && t.affiliations[0]) || "高校院所",
          title: (t.titles && t.titles[0]) || "专家学者",
          field: dirs.length ? dirs.join("、") : ((t.derived || []).map((d) => d && d.value).filter(Boolean).join("、") || "科学研究"),
          bio: prof.bio || t.description || "",
          tags: dirs,
          derived: Array.isArray(t.derived) ? t.derived : [],
          photoUrl: teacherPhotoUrl(t)
        };
      });
    }
    return (data.talents || []).map((t) => ({
      id: t.id,
      name: t.name,
      unit: t.unit || "高校院所",
      title: t.title || "专家学者",
      field: t.field || "科学研究",
      bio: t.bio || "",
      tags: Array.isArray(t.tags) ? t.tags : [],
      derived: Array.isArray(t.derived) ? t.derived : []
    }));
  }

  function achievementYearValue(a) {
    if (!a || typeof a !== "object") return 0;
    const fields = a.fields || {};
    const candidates = [
      repositoryModel && repositoryModel.fieldValue(fields.registrationYear),
      repositoryModel && repositoryModel.fieldValue(fields.completionDate),
      repositoryModel && repositoryModel.fieldValue(fields.evaluationDate),
      a.year,
      a.status
    ];
    for (const raw of candidates) {
      const m = String(raw || "").match(/(19|20)\d{2}/);
      if (m) return Number(m[0]);
    }
    return 0;
  }

  function unifiedAchievements() {
    if (repositoryReady() && repository.achievements && repository.achievements.length > 0) {
      return repository.achievements
        .slice()
        .sort((a, b) => achievementYearValue(b) - achievementYearValue(a))
        .map((a) => {
          const uiItem = repositoryModel.achievementListItem(a);
          const tags = (a.derived || []).map((t) => t.value).filter(Boolean).slice(0, 3);
          return {
            id: a.id,
            name: a.title,
            unit: repositoryModel.fieldValue((a.fields || {}).completionUnits) || "高校科研团队",
            maturity: repositoryModel.fieldValue((a.fields || {}).evaluationForm) || "实验室阶段",
            year: achievementYearValue(a),
            fit: 90,
            summary: a.summary && a.summary.rawValue ? a.summary.rawValue : uiItem.description,
            tags: tags.length ? tags : ["科技成果"]
          };
        });
    }
    if (Array.isArray(data.achievements) && data.achievements.length) {
      return data.achievements;
    }
    return [
      { id: "ach-default-1", name: "高性能锂电池电解液关键材料", unit: "福建省化学研究所", maturity: "中试阶段", fit: 92, summary: "新型锂电池电解液添加剂，可提升电池循环寿命30%以上，适用于动力电池与储能领域。", tags: ["新能源", "新材料", "产业化"] },
      { id: "ach-default-2", name: "智能制造MES系统及工业互联网平台", unit: "厦门大学信息学院", maturity: "产品化阶段", fit: 88, summary: "面向离散制造的MES系统，支持多工厂协同、设备实时监控与质量追溯，已在3家企业试点应用。", tags: ["先进制造", "工业互联网"] }
    ];
  }

  const EXPERT_DIRECTION_CANDIDATES = {
    "": ["人工智能", "大数据", "机器学习", "催化", "固态电池", "高分子", "桥梁", "海洋食品"],
    "电子信息": ["人工智能", "大数据", "大模型", "机器学习", "计算机视觉", "深度学习", "信息安全", "物联网"],
    "环境生态": ["海洋碳汇", "催化材料", "水污染", "黑臭水体", "生态修复", "光学检测", "植物营养", "激光雷达"],
    "经济管理": ["科技金融", "公司治理", "金融", "经济学", "大数据", "人工智能", "知识图谱"],
    "化学化工": ["催化", "有机合成", "电化学", "拉曼光谱", "高分子", "多孔配位", "石墨烯", "生物制药"],
    "生物医药": ["抗肿瘤", "疫苗", "体外诊断", "免疫", "医学人工智能", "组织工程", "手性药物", "分子医学"],
    "新材料": ["高分子", "稀土发光", "陶瓷纤维", "固态电解质", "多孔配位", "阻燃", "石墨烯", "光子集成"],
    "土木建筑": ["桥梁", "组合结构", "抗震", "健康监测", "超高性能混凝土", "智能交通"],
    "农业食品": ["海洋食品", "遗传育种", "农产品", "益生菌", "海水健康养殖", "植物营养", "智慧农业"],
    "先进制造": ["超精密", "工业机器人", "机器视觉", "智能制造", "电机", "化学机械抛光", "光刻"],
    "新能源": ["固态电池", "锂电池", "氢燃料电池", "电驱系统", "钙钛矿", "有机光伏", "电力能源"]
  };

  const EXPERT_DIRECTION_STOPWORDS = new Set([
    "for", "and", "the", "with", "from", "into", "that", "this", "博士后", "青年教师", "优秀人才", "百人计划", "科学研究", "应用研究"
  ]);

  function expertSearchableText(item) {
    const industryLabels = industryTagsOf(item);
    return [item.name, item.unit, item.title, item.field, item.bio, ...(item.tags || []), ...industryLabels].join(" ").toLowerCase();
  }

  function expertDirectionTags(category = "", teachers = null) {
    const rawList = Array.isArray(teachers) ? teachers : unifiedTeachers();
    const scopedList = category
      ? rawList.filter((item) => hasIndustryTag(item, category))
      : rawList;
    const searchableTexts = scopedList.map(expertSearchableText);
    const candidates = EXPERT_DIRECTION_CANDIDATES[category] || EXPERT_DIRECTION_CANDIDATES[""] || [];

    const validTags = [];
    const seen = new Set();
    const tryAdd = (rawTag) => {
      const clean = String(rawTag || "").trim();
      if (!clean || clean === "全部" || clean === category || seen.has(clean)) return;
      if (category && category.includes(clean)) return;
      if (EXPERT_DIRECTION_STOPWORDS.has(clean.toLowerCase())) return;
      const lower = clean.toLowerCase();
      const count = searchableTexts.filter((txt) => txt.includes(lower)).length;
      if (count > 0) {
        seen.add(clean);
        validTags.push({ tag: clean, count });
      }
    };

    candidates.forEach(tryAdd);

    if (validTags.length < 4 && scopedList.length > 0) {
      const tokenCounts = new Map();
      scopedList.forEach((item) => {
        const rawTokens = [...(item.tags || [])].flatMap((entry) =>
          String(entry || "").split(/[、，,；;。\/（）()【】\[\]\s]+/)
        );
        const itemSeen = new Set();
        rawTokens.forEach((tok) => {
          const clean = tok.trim().replace(/^(以及|包括|面向)|等$/g, "");
          if (clean.length < 2 || clean.length > 8) return;
          if (!/^[\u4e00-\u9fa5a-zA-Z0-9\+\-]+$/.test(clean)) return;
          if (/^[a-zA-Z0-9\+\-]+$/.test(clean) && clean.length < 3) return;
          if (EXPERT_DIRECTION_STOPWORDS.has(clean.toLowerCase())) return;
          if (clean === "全部" || clean === category || (category && category.includes(clean))) return;
          if (itemSeen.has(clean)) return;
          itemSeen.add(clean);
          tokenCounts.set(clean, (tokenCounts.get(clean) || 0) + 1);
        });
      });
      Array.from(tokenCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .forEach(([tok]) => {
          if (validTags.length < 6) tryAdd(tok);
        });
    }

    return [{ tag: "全部", count: scopedList.length }, ...validTags.slice(0, 6)];
  }

  function renderExpertDirectionTagsHtml(category = "", activeTag = "全部", teachers = null) {
    const tagItems = expertDirectionTags(category, teachers);
    const resolvedActive = tagItems.some((item) => item.tag === activeTag) ? activeTag : "全部";
    return tagItems
      .map((item) => `<button class="chip${item.tag === resolvedActive ? " active" : ""}" type="button" data-action="filter-expert-tag" data-tag="${escapeHtml(item.tag)}">${escapeHtml(item.tag)}</button>`)
      .join("");
  }

  function renderExpertListHtml(query = "", tag = "全部", category = "", desc = "", isMatched = false) {
    const rawList = unifiedTeachers();
    const combinedText = `${query || ""} ${desc || ""}`.trim();
    const splitTerms = combinedText
      ? combinedText.toLowerCase().split(/[\s,，、。；;：:\/（）()【】\[\]]+/).filter((t) => t.length >= 2)
      : [];
    let queryTerms = [String(query || "").trim().toLowerCase(), ...splitTerms].filter(Boolean);

    // 扩展同义词语义库（同时覆盖关键词与需求描述）
    Object.keys(semanticMap).forEach((key) => {
      if (combinedText && (combinedText.includes(key) || (query && key.includes(query)))) {
        queryTerms = queryTerms.concat(semanticMap[key]);
      }
    });
    // 从需求描述中提取高频技术词片段
    const descClean = String(desc || "").trim();
    if (descClean) {
      const domainHints = ["电池", "固态", "电解质", "锂", "储能", "半导体", "芯片", "集成电路", "人工智能", "视觉", "高分子", "复合材料", "石墨烯", "光子", "医药", "肿瘤", "催化", "化工", "海洋", "生物", "环保", "碳纤维", "新能源", "新材料", "先进制造"];
      domainHints.forEach((hint) => {
        if (descClean.includes(hint)) queryTerms.push(hint.toLowerCase());
      });
    }
    queryTerms = Array.from(new Set(queryTerms));

    const scopedList = category
      ? rawList.filter((item) => hasIndustryTag(item, category))
      : rawList;

    let matchedList = scopedList.map((item) => {
      const fullText = expertSearchableText(item);

      let matchCount = 0;
      if (tag && tag !== "全部") {
        if (fullText.includes(tag.toLowerCase())) matchCount += 2;
      }

      if (queryTerms.length > 0) {
        queryTerms.forEach((term) => {
          if (fullText.includes(term)) matchCount += 1;
        });
      } else if (!tag || tag === "全部") {
        matchCount = 1; // 默认均可展示
      }

      const completeness = teacherCompletenessProfile(item);
      const metrics = computeTalentMatchMetrics(item, { query, desc: descClean, tag, category });
      return { item, matchCount, fitScore: metrics.score, metrics, completeness };
    }).filter((res) => (queryTerms.length === 0 && (tag === "全部" || !tag)) ? true : res.matchCount > 0);

    // 未匹配推荐列表按档案完整度降序；AI 匹配结果严格按匹配度降序（同分按档案完整度降序），避免分数倒挂
    matchedList.sort((a, b) => {
      if (isMatched) {
        if (b.fitScore !== a.fitScore) return b.fitScore - a.fitScore;
        if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
        return b.completeness.score - a.completeness.score;
      }
      if (b.completeness.score !== a.completeness.score) return b.completeness.score - a.completeness.score;
      return b.fitScore - a.fitScore;
    });

    if (matchedList.length === 0) {
      return `
        <div class="empty-state" style="padding: 30px 16px; text-align: center; background: #fff; border-radius: 12px; margin-top: 12px;">
          <b>未检索到高度契合的专家团队</b>
          <span style="font-size: 12px; color: #86909C; margin-top: 4px; display: block;">尝试切换研究领域筛选项或调整关键词与需求描述</span>
        </div>
      `;
    }

    const scopeSuffix = category ? ` · ${category}` : "";

    if (!isMatched) {
      const recCardsHtml = matchedList.map(({ item, completeness }) => {
        const detailHref = href("talentDetail", { id: item.id });
        const facetBadges = [];
        if (completeness.hasAchievements) facetBadges.push(`${completeness.linkedAchievements.length}项成果`);
        if (completeness.hasPatent) facetBadges.push("专利成果");
        if (completeness.hasProjects) facetBadges.push("项目经验");
        if (completeness.hasCollab) facetBadges.push("合作历史");
        const bioText = completeness.bio || item.bio || `研究方向：${item.field}`;

        return `
          <a class="result-preview expert-recommend-card" href="${detailHref}" style="display:block; text-decoration:none; color:inherit;">
            <div class="result-top" style="align-items:flex-start; gap:10px;">
              <div style="display:flex; align-items:flex-start; gap:10px; flex:1; min-width:0;">
                ${expertAvatarHtml(item, { size: 44, radius: "10px", fontSize: 16 })}
                <div style="flex:1; min-width:0;">
                  <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <strong class="row-title-text" data-expert-name="${escapeHtml(item.name)}" style="font-size:15px; color:var(--text-primary);">${escapeHtml(item.name)}</strong>
                    <span style="font-size:11.5px; color:var(--text-secondary);">${escapeHtml(item.title)}</span>
                  </div>
                  <div style="font-size:12px; color:var(--text-tertiary); margin-top:2px;">${escapeHtml(item.unit)}</div>
                  ${facetBadges.length ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:6px;">${facetBadges.slice(0, 4).map((b) => `<span style="padding:1px 6px; border-radius:4px; background:#EDF4FF; color:#2E6BEA; font-size:10.5px; font-weight:500;">${escapeHtml(b)}</span>`).join("")}</div>` : ""}
                </div>
              </div>
              <span style="font-size:11.5px; color:var(--brand-primary); font-weight:500; display:inline-flex; align-items:center; flex-shrink:0; padding-top:4px;">查看画像${icon("chevron-right", 14)}</span>
            </div>
            <div class="result-body" style="padding:10px 14px 12px; gap:8px; grid-template-columns:1fr;">
              <div>
                <div class="section-sub" style="margin-bottom:4px;">个人简介</div>
                <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(bioText)}</p>
              </div>
              <div style="font-size:11.5px; color:var(--text-tertiary); line-height:1.45;">
                <span style="color:var(--text-secondary); font-weight:600;">研究方向：</span>${escapeHtml(item.field)}
              </div>
            </div>
          </a>
        `;
      }).join("");

      return `
        <div class="expert-list-block">
          <div class="expert-list-head">
            <div class="expert-list-head-main">
              <span class="expert-list-head-title">推荐人才${escapeHtml(scopeSuffix)}</span>
              <span class="expert-list-head-count">共 ${matchedList.length} 位</span>
            </div>
            <span class="expert-list-head-sub">高资质档案优先</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">${recCardsHtml}</div>
        </div>
      `;
    }

    const cardsHtml = matchedList.map(({ item, fitScore, metrics, completeness }) => {
      const detailHref = href("talentDetail", {
        id: item.id,
        matched: "1",
        ...(query ? { q: query } : {}),
        ...(descClean ? { desc: descClean.slice(0, 60) } : {}),
        ...(category ? { cat: category } : {}),
        ...(tag && tag !== "全部" ? { tag } : {})
      });
      const facetBadges = [];
      if (completeness.hasAchievements) facetBadges.push(`${completeness.linkedAchievements.length}项成果`);
      if (completeness.hasPatent) facetBadges.push("专利成果");
      if (completeness.hasProjects) facetBadges.push("项目经验");
      if (completeness.hasCollab) facetBadges.push("合作历史");
      const bioText = completeness.bio || item.bio || `研究方向：${item.field}`;

      return `
        <a class="result-preview expert-match-card" href="${detailHref}" style="display:block; text-decoration:none; color:inherit;">
          <div class="result-top" style="align-items:flex-start; gap:10px;">
            <div style="display:flex; align-items:flex-start; gap:10px; flex:1; min-width:0;">
              ${expertAvatarHtml(item, { size: 44, radius: "10px", fontSize: 16 })}
              <div style="flex:1; min-width:0;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <strong class="row-title-text" data-expert-name="${escapeHtml(item.name)}" style="font-size:15px; color:var(--text-primary);">${escapeHtml(item.name)}</strong>
                  <span style="font-size:11.5px; color:var(--text-secondary);">${escapeHtml(item.title)}</span>
                </div>
                <div style="font-size:12px; color:var(--text-tertiary); margin-top:2px;">${escapeHtml(item.unit)}</div>
                ${facetBadges.length ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:6px;">${facetBadges.slice(0, 4).map((b) => `<span style="padding:1px 6px; border-radius:4px; background:#EDF4FF; color:#2E6BEA; font-size:10.5px; font-weight:500;">${escapeHtml(b)}</span>`).join("")}</div>` : ""}
              </div>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:3px; flex-shrink:0;">
              <span style="font-size:10.5px; color:var(--text-tertiary);">匹配度</span>
              <div style="display:flex; align-items:baseline; gap:1px;"><b style="font-size:22px; line-height:1; color:var(--brand-primary);">${fitScore}</b><span style="font-size:11px; font-weight:700; color:var(--brand-primary);">分</span></div>
              <span style="font-size:11px; color:var(--brand-primary); display:inline-flex; align-items:center;">五维画像${icon("chevron-right", 13)}</span>
            </div>
          </div>
          <div class="result-body" style="padding:10px 14px 12px; gap:10px; grid-template-columns:1fr;">
            <div>
              <div class="section-sub" style="margin-bottom:4px;">个人简介</div>
              <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.55; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(bioText)}</p>
            </div>
            <div style="padding:8px 10px; border-radius:8px; background:#F2F7FF; border:1px solid #e0ecff;">
              <div class="section-sub" style="margin-bottom:3px; color:#2E6BEA;">匹配依据</div>
              <p style="margin:0; font-size:12px; color:#4E5969; line-height:1.5;">${escapeHtml(metrics.basis)}</p>
            </div>
            <div>
              <div class="section-sub" style="margin-bottom:5px;">核心匹配维度</div>
              <div class="match-bars">${bars([
                { name: "领域相似度", value: metrics.domainSim },
                { name: "成果关联度", value: metrics.achRel },
                { name: "经验匹配度", value: metrics.expFit }
              ])}</div>
            </div>
          </div>
        </a>
      `;
    }).join("");

    return `
      <div class="expert-list-block">
        <div class="expert-list-head">
          <div class="expert-list-head-main">
            <span class="expert-list-head-title">匹配结果${escapeHtml(scopeSuffix)}</span>
            <span class="expert-list-head-count">共 ${matchedList.length} 位</span>
          </div>
          <span class="expert-list-head-sub">${descClean ? "已融合需求 · " : ""}按匹配度降序</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">${cardsHtml}</div>
      </div>
    `;
  }

  function renderTalentPoolListHtml(category = "", query = "") {
    const rawList = unifiedTeachers();
    const q = String(query || "").trim().toLowerCase();
    const filtered = rawList.filter((item) => {
      if (category && !hasIndustryTag(item, category)) return false;
      if (!q) return true;
      return `${item.name} ${item.unit} ${item.title} ${item.field} ${item.bio}`.toLowerCase().includes(q);
    });
    const sorted = filtered
      .map((item) => ({ item, prof: teacherCompletenessProfile(item) }))
      .sort((a, b) => b.prof.score - a.prof.score);

    if (!sorted.length) {
      return `<div class="empty-state" style="padding:30px 16px; background:#fff; border-radius:12px;"><b>暂无符合条件的人才档案</b></div>`;
    }

    const cards = sorted.map(({ item, prof }) => {
      const dims = [];
      if (item.field) dims.push("研究领域");
      if (prof.hasAchievements || prof.hasPatent) dims.push("专利成果");
      if (prof.hasProjects) dims.push("项目经验");
      if (prof.hasCollab) dims.push("合作历史");
      return row({
        iconName: "user-round",
        avatarUrl: item.photoUrl || teacherPhotoUrl(item),
        avatarAlt: `${item.name}头像`,
        title: item.name,
        badge: prof.isComplete ? "高资质完整档案" : "",
        tone: prof.isComplete ? "blue" : "",
        meta: `${item.title} · ${item.unit}${dims.length ? ` · ${dims.join(" / ")}` : ""}`,
        desc: prof.bio || `研究方向：${item.field}`,
        route: "talentDetail",
        routeParams: { id: item.id },
        btnText: "查看档案"
      });
    });

    return section(
      `科创人才库${category ? ` · ${category}` : ""} (共 ${sorted.length} 位专家)`,
      "高资质多维档案优先展示（未匹配浏览视图，不含五维匹配度雷达）",
      rows(cards)
    );
  }

  function expertDemandPlaceholder(category = "", tag = "全部") {
    const parts = [];
    const cat = String(category || "").trim();
    const t = String(tag || "全部").trim();
    if (cat) parts.push(cat);
    if (t && t !== "全部") parts.push(t);
    return parts.length ? parts.join("+") : "描述专家研究背景、技术方向、关键词";
  }

  function buildExpertThinkingLines({ query = "", category = "", tag = "全部", desc = "" } = {}) {
    const q = String(query || "").trim();
    const cat = String(category || "").trim();
    const t = String(tag || "全部").trim() || "全部";
    const d = String(desc || "").trim();
    const targetLabel = q || (t !== "全部" ? t : "") || cat || "全库高匹配专家";
    return [
      `解析人才匹配目标「${targetLabel}」${cat ? `（研究领域：${cat}）` : ""}，提取核心技术与学科特征…`,
      d
        ? `深度拆解需求描述「${d.slice(0, 26)}${d.length > 26 ? "…" : ""}」，结合语义同义词库扩展关联研究方向…`
        : `联动福建省重点产业链知识图谱，扩展「${targetLabel}」相关学科与技术同义词…`,
      `并发检索高校教授与科研团队数据库，交叉评估研究方向、学术成果与产学研转化契合度…`,
      `完成多维匹配度加权评分，按优先级生成对口专家与团队推荐清单。`
    ];
  }

  function expertSearchPage() {
    const state = safeReadState() || {};
    const urlParams = new URLSearchParams(window.location.search);
    const activeTab = urlParams.get("tab") || state.talentMatchTab || "match";
    const allTeachers = unifiedTeachers();
    const expertCategories = industryTagOptions(allTeachers, "全部专家");
    const activeCat = state.expertSearchCategory || "";
    const directionTags = expertDirectionTags(activeCat, allTeachers);
    const activeTag = directionTags.some((item) => item.tag === state.expertSearchTag) ? state.expertSearchTag : "全部";
    const savedQuery = state.expertSearchQuery || "";
    const savedDesc = state.expertSearchDesc || "";

    return `
      ${pageHead("人才匹配", "科创人才库与 AI 多维精准匹配", "agent", `<a class="icon-btn" href="${href("expertHistory")}" aria-label="匹配历史">${icon("clock", 20)}</a>`)}
      
      <div class="app-workbench">
        <div class="segment" style="margin-bottom: 12px;">
          <button class="${activeTab === "match" ? "active" : ""}" type="button" data-action="switch-talent-tab" data-tab="match">AI 智能匹配</button>
          <button class="${activeTab === "pool" ? "active" : ""}" type="button" data-action="switch-talent-tab" data-tab="pool">人才库管理</button>
        </div>

        <div id="talent-tab-match" class="${activeTab === "match" ? "" : "hidden"}">
          <div class="expert-search-card">
            <div class="expert-search-card-head">
              <span class="expert-search-card-title">${icon("sparkles", 14)} 人才匹配条件</span>
              <span class="expert-search-card-sub">关键词 · 领域 · 方向 · 需求</span>
            </div>

            <div class="expert-search-top">
              <div class="expert-search-input-box">
                ${icon("search", 15)}
                <input id="expertSearchInput" type="text" placeholder="姓名、高校或研究方向..." value="${escapeHtml(savedQuery)}" />
              </div>
              <div class="expert-search-filter">
                ${filterSelect("expertSearchCatFilter", "研究领域", "filter-expert-search-cat", expertCategories, activeCat)}
              </div>
            </div>

            <div class="expert-search-tags">
              <span class="expert-search-tags-label">研究方向</span>
              <div class="chip-row" id="expertSearchTagRow">
                ${renderExpertDirectionTagsHtml(activeCat, activeTag, allTeachers)}
              </div>
            </div>

            <div class="expert-search-desc-wrap">
              <div class="expert-search-desc-head">
                <span class="expert-search-desc-label">${icon("file-text", 12)} 需求描述</span>
                <span class="expert-search-desc-hint">选填 · 辅助 AI 精准匹配</span>
              </div>
              <textarea id="expertDemandDesc" class="expert-search-textarea" placeholder="${escapeHtml(expertDemandPlaceholder(activeCat, activeTag))}">${escapeHtml(savedDesc)}</textarea>
            </div>

            <div class="expert-search-actions">
              <button class="action-btn" type="button" data-action="do-expert-search">
                ${icon("search", 14)} 开始人才匹配
              </button>
              <button class="ghost-btn" type="button" data-action="save-expert-search">
                ${icon("save", 13)} 保存检索
              </button>
            </div>
          </div>

          <div id="expert-results-container">
            ${renderExpertListHtml("", "全部", "", "", false)}
          </div>
        </div>

        <div id="talent-tab-pool" class="${activeTab === "pool" ? "" : "hidden"}">
          <div class="expert-search-card" style="padding:10px 12px;">
            <div class="expert-search-top">
              <div class="expert-search-input-box">
                ${icon("search", 15)}
                <input id="talentPoolSearchInput" type="text" placeholder="筛选人才库姓名、高校、领域..." value="" />
              </div>
              <div class="expert-search-filter">
                ${filterSelect("talentPoolCatFilter", "研究领域", "filter-talent-pool-cat", expertCategories, "")}
              </div>
            </div>
          </div>
          <div id="talent-pool-container">
            ${renderTalentPoolListHtml("", "")}
          </div>
        </div>
      </div>
    `;
  }

  function expertMatchResultPage() {
    const state = safeReadState() || {};
    const urlParams = new URLSearchParams(window.location.search);
    const hasUrlCriteria = urlParams.has("q") || urlParams.has("cat") || urlParams.has("tag") || urlParams.has("desc") || urlParams.has("descRef");
    const query = (hasUrlCriteria ? (urlParams.get("q") || "") : (state.expertSearchQuery || "")).trim();
    const category = (hasUrlCriteria ? (urlParams.get("cat") || "") : (state.expertSearchCategory || "")).trim();
    const rawTag = (hasUrlCriteria ? (urlParams.get("tag") || "全部") : (state.expertSearchTag || "全部")).trim() || "全部";
    const desc = (
      urlParams.has("desc")
        ? (urlParams.get("desc") || "")
        : (urlParams.get("descRef") === "1" || !hasUrlCriteria ? (state.expertSearchDesc || "") : "")
    ).trim();
    const shouldAnimate = urlParams.get("run") === "1";

    const allTeachers = unifiedTeachers();
    const expertCategories = industryTagOptions(allTeachers, "全部专家");
    const directionTags = expertDirectionTags(category, allTeachers);
    const activeTag = directionTags.some((item) => item.tag === rawTag) ? rawTag : "全部";
    const effectiveTag = rawTag || "全部";
    const thinkingLines = buildExpertThinkingLines({ query, category, tag: effectiveTag, desc });

    return `
      ${pageHead("人才匹配结果", "AI 多维语义匹配 · 支持直接调整条件", "expertSearch", `<a class="icon-btn" href="${href("expertHistory")}" aria-label="匹配历史">${icon("clock", 20)}</a>`)}
      <div class="app-workbench">
        <div class="expert-search-card expert-result-card" id="expert-match-result-meta" data-query="${escapeHtml(query)}" data-cat="${escapeHtml(category)}" data-tag="${escapeHtml(effectiveTag)}" data-desc="${escapeHtml(desc)}">
          <div class="expert-search-card-head">
            <span class="expert-search-card-title">${icon("sparkles", 14)} 匹配条件</span>
            <span class="expert-search-card-sub">调整后实时生效 · 可重新匹配</span>
          </div>

          <div class="expert-search-top">
            <div class="expert-search-input-box">
              ${icon("search", 15)}
              <input id="expertSearchInput" type="text" placeholder="姓名、高校或研究方向..." value="${escapeHtml(query)}" />
            </div>
            <div class="expert-search-filter">
              ${filterSelect("expertSearchCatFilter", "研究领域", "filter-expert-search-cat", expertCategories, category)}
            </div>
          </div>

          <div class="expert-search-tags">
            <span class="expert-search-tags-label">研究方向</span>
            <div class="chip-row" id="expertSearchTagRow">
              ${renderExpertDirectionTagsHtml(category, activeTag, allTeachers)}
            </div>
          </div>

          <div class="expert-search-desc-wrap">
            <div class="expert-search-desc-head">
              <span class="expert-search-desc-label">${icon("file-text", 12)} 需求描述</span>
              <span class="expert-search-desc-hint">选填 · 辅助 AI 精准匹配</span>
            </div>
            <textarea id="expertDemandDesc" class="expert-search-textarea" placeholder="${escapeHtml(expertDemandPlaceholder(category, activeTag))}">${escapeHtml(desc)}</textarea>
          </div>

          <div class="expert-search-actions">
            <button class="action-btn" type="button" data-action="do-expert-search">
              ${icon("search", 14)} 重新匹配
            </button>
            <button class="ghost-btn" type="button" data-action="save-expert-search">
              ${icon("save", 13)} 保存检索
            </button>
          </div>
        </div>

        <div id="expert-result-thinking-slot" data-run-thinking="${shouldAnimate ? "1" : "0"}" style="margin-bottom: 12px;">
          ${shouldAnimate ? "" : renderCollapsedThinkingHtml(thinkingLines, "1.8 秒")}
        </div>

        <div id="expert-results-container"${shouldAnimate ? ` class="hidden"` : ""}>
          ${shouldAnimate ? "" : renderExpertListHtml(query, effectiveTag, category, desc, true)}
        </div>
      </div>
    `;
  }

  function newHomeServiceCarousel() {
    const slides = [
      {
        route: "policyMatch",
        title: "政策匹配",
        description: "四级政策智能适配",
        image: "assets/img/banners/policy-match.png"
      },
      {
        route: "needMatch",
        title: "需求匹配",
        description: "企业需求精准对接",
        image: "assets/img/banners/need-match.png"
      },
      {
        route: "achievementMatch",
        title: "成果匹配",
        description: "成果匹配目标企业",
        image: "assets/img/banners/achievement-match.png"
      },
      {
        route: "expertSearch",
        title: "人才匹配",
        description: "科创人才库与 AI 精准匹配",
        image: "assets/img/banners/expert-search.png"
      }
    ];

    return `
      <section class="ai-service-carousel" data-ai-carousel aria-label="AI智能体业务入口">
        <div class="ai-service-carousel__viewport">
          <div class="ai-service-carousel__track" data-carousel-track>
            ${slides.map((slide, index) => `
              <a
                class="ai-service-slide ${index === 0 ? "is-active" : ""}"
                data-carousel-slide="${index}"
                href="${href(slide.route)}"
                aria-label="进入${slide.title}"
                aria-hidden="${index === 0 ? "false" : "true"}"
                ${index === 0 ? "" : "tabindex=\"-1\""}
              >
                <img
                  src="${getRoot()}${slide.image}"
                  alt="${slide.title}：${slide.description}"
                  ${index === 0 ? "fetchpriority=\"high\"" : "loading=\"lazy\""}
                  decoding="async"
                >
              </a>
            `).join("")}
          </div>
          <div class="ai-service-carousel__dots" role="tablist" aria-label="选择 AI 业务 banner">
            ${slides.map((slide, index) => `
              <button
                class="ai-service-carousel__dot ${index === 0 ? "is-active" : ""}"
                type="button"
                role="tab"
                data-carousel-dot="${index}"
                aria-label="${slide.title}"
                aria-selected="${index === 0 ? "true" : "false"}"
                ${index === 0 ? "" : "tabindex=\"-1\""}
              ></button>
            `).join("")}
          </div>
        </div>
        <span class="sr-only" data-carousel-status aria-live="polite">当前：${slides[0].title}</span>
      </section>
    `;
  }

  const NOTICE_TONE = {
    "政策提醒": { glyph: "policy", tone: "policy" },
    "项目动态": { glyph: "project", tone: "project" },
    "AI 任务": { glyph: "ai", tone: "ai" },
    "系统通知": { glyph: "system", tone: "system" }
  };

  function homeNotificationRow(notice) {
    const isUnread = notice.status === "未读";
    const conf = NOTICE_TONE[notice.type] || NOTICE_TONE["系统通知"];
    return `
      <a class="home-message-item ${isUnread ? "is-unread" : "is-read"}" href="${href("messageDetail", { id: notice.id })}" role="listitem" aria-label="${escapeHtml(`${notice.type}，${notice.text}`)}">
        <span class="home-message-item__icon tone-${conf.tone}">${pcIcon(conf.glyph, 24)}</span>
        <span class="home-message-item__body">
          <span class="home-message-item__topline"><b>${escapeHtml(notice.type)}</b><time>${escapeHtml(notice.time)}</time></span>
          <span class="home-message-item__text">${escapeHtml(notice.text)}</span>
        </span>
        <span class="home-message-item__status" aria-label="${isUnread ? "未读" : "已读"}" title="${isUnread ? "未读" : "已读"}"></span>
      </a>
    `;
  }

  function homeMessageCenter(state) {
    const notifications = [];
    let hasAiTask = false;
    for (const notice of (state && Array.isArray(state.notifications) ? state.notifications : [])) {
      if (notice.type === "AI 任务") {
        if (hasAiTask) continue;
        hasAiTask = true;
      }
      notifications.push(notice);
      if (notifications.length === 3) break;
    }
    const messageRows = notifications.map(homeNotificationRow);

    return section(
      "消息中心",
      "政策提醒、项目动态、AI 任务",
      messageRows.length
        ? `<div class="home-message-feed" role="list">${messageRows.join("")}</div>`
        : `<div class="empty-state">${icon("bell", 24)}<b>暂无消息</b></div>`,
      sectionLink("全部消息", "messages")
    );
  }

  function homeProjectRadar() {
    const projects = Array.isArray(data.projects) ? data.projects : [];
    if (!projects.length) {
      return section(
        "项目雷达",
        "全国高校与科研院所项目",
        `<div class="empty-state">${icon("network", 24)}<b>暂无项目动态</b></div>`,
        sectionLink("全部项目", "projects")
      );
    }

    const loopItems = projects.length > 3 ? projects.concat(projects.slice(0, 3)) : projects;
    const radarRows = loopItems.map((project) => {
      const isHighValue = Boolean(project.tags && project.tags.includes("高价值"));
      const school = project.unit || "";
      const city = project.location || "";
      return `
        <a class="row home-project-radar__row${isHighValue ? " is-high-value" : ""}" href="${href("projectDetail", { id: project.id })}">
          <span class="row-icon">${pcIcon("radar", 24)}</span>
          <span class="row-copy">
            <b class="home-project-radar__title"><span class="row-title-text">${escapeHtml(project.title)}</span></b>
            <span class="home-project-radar__tags">
              ${school ? `<span class="radar-tag radar-tag--school">${icon("graduation-cap", 11)}<span class="radar-tag__text">${escapeHtml(school)}</span></span>` : ""}
              ${city ? `<span class="radar-tag radar-tag--city">${icon("map-pin", 11)}<span class="radar-tag__text">${escapeHtml(city)}</span></span>` : ""}
              ${isHighValue ? `<span class="radar-tag radar-tag--high">${icon("zap", 11)}<span class="radar-tag__text">高价值</span></span>` : ""}
            </span>
            <small>${escapeHtml(project.progress)}</small>
          </span>
        </a>
      `;
    }).join("");

    return section(
      "项目雷达",
      "全国高校与科研院所项目动态",
      `<div class="home-project-radar" data-project-radar data-project-count="${projects.length}">
        <div class="home-project-radar__viewport">
          <div class="home-project-radar__track" data-project-radar-track>
            ${radarRows}
          </div>
        </div>
      </div>`,
      sectionLink("全部项目", "projects")
    );
  }

  function homeFeedCard({ iconName = "", tone = "", title = "", pill = "", desc = "", route = "", routeParams = {}, btnText = "" }) {
    const glyph = iconName.startsWith("pc:") ? pcIcon(iconName.slice(3), 24) : icon(iconName, 20);
    return `
      <a class="home-feed-card" href="${href(route, routeParams)}">
        <span class="home-feed-card__head">
          <span class="home-feed-card__icon ${tone}">${glyph}</span>
          <b class="home-feed-card__title">${escapeHtml(title)}</b>
        </span>
        ${pill ? `<span class="home-feed-card__pill">${escapeHtml(pill)}</span>` : ""}
        ${desc ? `<span class="home-feed-card__desc">${escapeHtml(desc)}</span>` : ""}
        ${btnText ? `<span class="home-feed-card__foot"><span class="home-feed-card__btn">${escapeHtml(btnText)}</span></span>` : ""}
      </a>
    `;
  }

  function newHomePage() {
    const state = safeReadState();
    const allAchievements = unifiedAchievements();
    const achievement = allAchievements[0];
    const recentAchievements = allAchievements.slice(1, 5);
    const searchQuery = ((state && state.newHomeQuery) || "").trim();
    const searchLower = searchQuery.toLowerCase();

    let searchResultHtml = "";
    if (searchQuery) {
      const matchedAchievements = allAchievements
        .filter((item) => fuzzyMatch(searchLower, item.name) || fuzzyMatch(searchLower, item.unit) || fuzzyMatch(searchLower, item.summary))
        .slice(0, 4)
        .map((item) => row({
          iconName: "sparkles",
          title: item.name,
          badge: "科技成果",
          meta: `${item.unit} · ${item.maturity}`,
          desc: item.summary,
          route: "achievementDetail",
          routeParams: { id: item.id },
          status: "查看"
        }));

      const teacherPool = unifiedTeachers().map((t) => ({
        id: t.id,
        name: t.name,
        photoUrl: t.photoUrl || teacherPhotoUrl(t),
        meta: `${t.title} · ${t.unit}`,
        desc: t.field || t.bio || ""
      }));
      const matchedExperts = teacherPool
        .filter((t) => fuzzyMatch(searchLower, t.name) || fuzzyMatch(searchLower, t.meta) || fuzzyMatch(searchLower, t.desc))
        .slice(0, 4)
        .map((t) => row({
          iconName: "user-round",
          avatarUrl: t.photoUrl,
          avatarAlt: `${t.name}头像`,
          title: t.name,
          badge: "专家人才",
          meta: t.meta,
          desc: t.desc,
          route: "talentDetail",
          routeParams: { id: t.id },
          status: "画像"
        }));

      const matchedPolicies = (data.policies || [])
        .filter((p) => fuzzyMatch(searchLower, p.title) || fuzzyMatch(searchLower, p.level) || fuzzyMatch(searchLower, p.condition || p.summary))
        .slice(0, 3)
        .map((p) => row({
          iconName: "file-text",
          title: p.title,
          badge: "科技政策",
          meta: `${p.level} · ${p.subsidy || p.deadline || ""}`,
          desc: p.summary || p.condition || "",
          route: "policyDetail",
          routeParams: { id: p.id },
          status: "详情"
        }));

      const matchedDemands = getAllDemands()
        .filter((d) => fuzzyMatch(searchLower, d.title) || fuzzyMatch(searchLower, d.company) || fuzzyMatch(searchLower, d.field))
        .slice(0, 3)
        .map((d) => row({
          iconName: "clipboard-list",
          title: d.title,
          badge: d.demandType || "企业需求",
          meta: `${d.company} / ${d.field}`,
          desc: d.difficulty || "",
          route: "demandDetail",
          routeParams: { id: d.id },
          status: d.urgency || "查看"
        }));

      const combinedRows = [...matchedExperts, ...matchedAchievements, ...matchedPolicies, ...matchedDemands];
      const clearBtn = `<button type="button" class="section-link" data-action="clear-new-home-search" style="background:none;border:none;cursor:pointer;">清空搜索</button>`;
      searchResultHtml = section(
        `全局搜索结果 (${combinedRows.length})`,
        `关键词：“${escapeHtml(searchQuery)}” · 覆盖专家、成果、政策与需求`,
        combinedRows.length
          ? rows(combinedRows)
          : `<div class="empty-state">${icon("search", 24)}<b>未找到与“${escapeHtml(searchQuery)}”相关的资源</b><span>可尝试搜索：电池、半导体、福州大学、高新技术、固态</span></div>`,
        clearBtn
      );
    }

    const scenarioEntries = [
      ["policyChain", "chain-policy", "找政策", "tone-blue", "kk-policy"],
      ["achievements", "flask-conical", "找成果", "tone-teal", "kk-achievement"],
      ["expertList", "chain-talent", "找专家", "tone-violet", "kk-expert"],
      ["orgs", "building-2", "找机构", "tone-sky", "kk-org"],
      ["market", "package", "供需对接", "tone-green", "kk-market"],
      ["capital", "chain-capital", "找资金", "tone-amber", "kk-capital"],
      ["agent", "brain-circuit", "AI 匹配", "tone-indigo", "kk-ai"],
      ["reports", "layers", "研判报告", "tone-cyan", "kk-report"]
    ];

    return `
      <div class="hero-head home-hero">
        <span class="home-hero__glow home-hero__glow--a" aria-hidden="true"></span>
        <span class="home-hero__glow home-hero__glow--b" aria-hidden="true"></span>
        <div class="home-hero__row">
          <div class="home-hero__avatar">
            <img class="brand-logo" src="${getRoot()}assets/img/logo.png" alt="" aria-hidden="true">
          </div>
          <div class="home-hero__copy">
            <h1>科创智链<button id="toggle-home-mode" class="home-hero__switch" type="button" title="切换产业端" aria-label="切换产业端">切换产业端</button></h1>
            <p>企业科技创新与成果转化工作台</p>
          </div>
        </div>
        <label class="home-search" for="newHomeSearchInput">
          <span class="home-search__icon">${icon("search", 19)}</span>
          <input type="text" id="newHomeSearchInput" placeholder="搜索专家、成果、政策、需求..." value="${escapeHtml((state && state.newHomeQuery) || "")}" autocomplete="off" />
        </label>
      </div>

      ${searchResultHtml}

      ${newHomeServiceCarousel()}

      <div class="home-scenario-box">
        <div class="scenario-grid">
          ${scenarioEntries.map(([route, iconName, label, tone, image]) => `
            <a href="${href(route)}" class="scenario-item">
              <span class="scenario-item__icon ${tone}">${kingkongIcon(image, iconName)}</span>
              <span class="scenario-item__label">${label}</span>
            </a>
          `).join("")}
        </div>
      </div>

      ${homeMessageCenter(state)}

      ${homeProjectRadar()}

      ${section("最新高校成果与转化大厅", "福建重点高校及院所高价值专利转化", `<div class="home-feed">${recentAchievements.map(item => homeFeedCard({
        iconName: "pc:gem",
        tone: "tone-violet",
        title: item.name,
        pill: `${item.unit} · ${item.maturity}`,
        desc: item.summary,
        route: "achievementDetail",
        routeParams: { id: item.id },
        btnText: "预约对接"
      })).join("")}</div>`)}

      ${section("热门科技扶持政策", "适合高企与专精特新项目申报", `<div class="home-feed">${data.policies.map(item => homeFeedCard({
        iconName: "pc:subsidy",
        tone: "tone-blue",
        title: item.title,
        pill: `${item.level} · ${item.subsidy}`,
        desc: item.summary,
        route: "policyDetail",
        routeParams: { id: item.id },
        btnText: "申报测算"
      })).join("")}</div>`)}

      ${section("智能精准推荐", "基于企业行业方向精准匹配", `
        <div class="card home-recommend-card">
          <div class="home-recommend-card__top">
            <span class="home-recommend-card__fit">匹配度 ${achievement.fit}%</span>
            <span class="home-recommend-card__stage">${escapeHtml(achievement.maturity)}</span>
          </div>
          <h3>${escapeHtml(achievement.name)}</h3>
          <p>${escapeHtml(achievement.summary)}</p>
          <div class="home-recommend-card__tags">
            ${(achievement.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('')}
          </div>
          <a class="primary-btn home-recommend-card__cta" href="${href("achievementDetail", { id: achievement.id })}">预约对接该成果</a>
        </div>
      `)}
    `;
  }

  function expertListPage() {
    const state = safeReadState();
    const query = state.expertListQuery || "";
    const activeCat = state.expertListCategory || "";

    // 分区取自采集流水线的 industry 标签，与找成果页同一套口径。

    const hasCollectedTeachers = Boolean(collected && Array.isArray(collected.teachers) && collected.teachers.length);
    const hasRepositoryTeachers = Boolean(repositoryModel && repository && Array.isArray(repository.teachers) && repository.teachers.length);
    
    let allTeachers = [];
    if (hasCollectedTeachers) {
      allTeachers = allTeachers.concat(collected.teachers.map(t => ({ teacher: t, source: 'collected' })));
    }
    if (hasRepositoryTeachers) {
      const collectedIds = new Set(allTeachers.map(x => x.teacher.id));
      const repoTeachers = repository.teachers.filter(t => !collectedIds.has(t.id)).map(t => ({ teacher: t, source: 'repository' }));
      allTeachers = allTeachers.concat(repoTeachers);
    }
    
    // 下拉选项与计数直接来自 derived 产业标签，保证每项都有真实专家。
    const expertCategories = industryTagOptions(
      allTeachers.map((entry) => entry.teacher),
      "全部专家"
    );

    // 构建已转化专家名单集合
    const convertedExpertNames = new Set();
    (data.talents || []).forEach(talent => {
      if (Array.isArray(talent.transformedExperts)) {
        talent.transformedExperts.forEach(expert => {
          if (expert.name) {
            convertedExpertNames.add(expert.name);
          }
        });
      }
    });

    const matches = allTeachers.filter(({ teacher, source }) => {
      // 按结构化产业标签筛选，而非正文文本匹配。
      if (activeCat && industryTagsOf(teacher).indexOf(activeCat) === -1) return false;
      const item = source === 'collected' ? collectedTeacherListItem(teacher) : repositoryModel.teacherListItem(teacher);
      return fuzzyMatch(query, item.title) || fuzzyMatch(query, item.meta) || fuzzyMatch(query, item.description);
    });

    // 排序：已转化专家优先，其次按「个人简介 + 专利成果 + 关系图谱」档案完整度优先
    const sorted = matches.sort((a, b) => {
      const aConverted = convertedExpertNames.has(a.teacher.name);
      const bConverted = convertedExpertNames.has(b.teacher.name);
      if (aConverted && !bConverted) return -1;
      if (!aConverted && bConverted) return 1;
      const aScore = teacherCompletenessProfile(a.teacher).score;
      const bScore = teacherCompletenessProfile(b.teacher).score;
      return bScore - aScore;
    });

    const teachers = sorted.slice(0, 10).map(x => x.teacher);

    const teacherCards = teachers.map((teacher) => {
      const collectedTeacher = collectedTeacherById(teacher.id);
      const item = collectedTeacher ? collectedTeacherListItem(collectedTeacher) : repositoryModel.teacherListItem(teacher);
      const initials = String(teacher.name || "").slice(0, 1);

      // 检查是否是已转化专家
      const isConverted = convertedExpertNames.has(teacher.name);

      // 解析职位信息
      const metaParts = (item.meta || "").split(" / ").filter(Boolean);
      const institution = metaParts[0] || "";
      const titles = metaParts.slice(1).join("·") || "";

      // 研究方向 - 只取前3个
      const researchAreas = (item.description || "").split(/[、,，]/g).filter(Boolean).slice(0, 3).join("、");

      return `
        <a href="${href("talentDetail", { id: item.id })}" style="
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px 16px;
          text-decoration: none;
          color: inherit;
          background: #fff;
          border-bottom: 1px solid #F2F7FF;
          transition: background 0.15s;
        " onmouseover="this.style.background='#F2F7FF'" onmouseout="this.style.background='#fff'">

          <!-- 头像 -->
          ${expertAvatarHtml(collectedTeacher || teacher, {
            size: 42,
            radius: "50%",
            fontSize: 16,
            bg: isConverted ? "linear-gradient(135deg, #6FA4FF 0%, #3B80F5 100%)" : "#F2F7FF",
            color: isConverted ? "#fff" : "#86909C",
            border: isConverted ? "1.5px solid #94BDFF" : "1px solid #E5E8EF",
            shadow: isConverted ? "0 2px 6px rgba(74, 141, 255, 0.22)" : ""
          })}

          <!-- 信息区 -->
          <div style="flex: 1; min-width: 0; padding-top: 2px;">
            <!-- 姓名和已转化标签 -->
            <div style="
              display: flex;
              align-items: center;
              gap: 6px;
              margin-bottom: 4px;
            ">
              <span style="
                font-weight: 600;
                font-size: 16px;
                color: #1D2129;
                line-height: 1.3;
              ">${escapeHtml(item.title)}</span>
              ${isConverted ? `
                <span style="
                  display: inline-flex;
                  align-items: center;
                  gap: 3px;
                  padding: 2px 6px;
                  background: linear-gradient(135deg, #E4FBF2 0%, #C4F5E2 100%);
                  border: 1px solid #35E2C3;
                  border-radius: 4px;
                  font-size: 11px;
                  font-weight: 600;
                  color: #087560;
                  line-height: 1.2;
                ">
                  ${icon("check-circle-2", 12)}
                  已转化
                </span>
              ` : ""}
            </div>

            <!-- 职称 -->
            ${titles ? `
              <div style="
                font-size: 13px;
                color: #86909C;
                margin-bottom: 4px;
                line-height: 1.3;
              ">${escapeHtml(titles)}</div>
            ` : ""}

            <!-- 机构 -->
            ${institution ? `
              <div style="
                font-size: 13px;
                color: #86909C;
                margin-bottom: ${researchAreas ? '6px' : '0'};
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                line-height: 1.3;
              ">${escapeHtml(institution)}</div>
            ` : ""}

            <!-- 研究方向 -->
            ${researchAreas ? `
              <div style="
                font-size: 12px;
                color: #86909C;
                line-height: 1.4;
              ">${escapeHtml(researchAreas)}</div>
            ` : ""}
          </div>

          <!-- 右侧箭头 -->
          <div style="
            color: #E5E8EF;
            flex-shrink: 0;
            padding-top: 12px;
          ">${icon("chevron-right", 18)}</div>
        </a>
      `;
    }).join("");


    return `
      ${pageHead("找专家", "按产业分类浏览全省及高校专家库", "newHome")}
      <div class="app-workbench">
        <div class="search-filter-toolbar">
          <div class="search-control">
            <span class="search-icon">${icon("search", 18)}</span>
            <input type="text" id="expertListSearchInput" aria-label="搜索专家" placeholder="输入专家姓名、研究方向、机构..." value="${escapeHtml(query)}" />
          </div>
          <div class="filter-bar">${filterSelect("expertCatFilter", "研究领域", "filter-expert-cat", expertCategories, activeCat)}</div>
        </div>
        ${section(
          `专家库${activeCat ? " · " + activeCat : ""}`,
          matches.length > teachers.length ? `共 ${matches.length} 位专家，展示前 ${teachers.length} 位` : `共 ${matches.length} 位专家`,
          teacherCards ? teacherCards : `<div class="empty-state">${icon("search", 24)}<b>未找到相关专家</b></div>`
        )}
      </div>
    `;
  }

  function agentComboResultPage() {
    const state = safeReadState() || {};
    const urlParams = new URLSearchParams(window.location.search);
    const hasUrlQuery = urlParams.has("q");
    const query = (hasUrlQuery ? (urlParams.get("q") || "") : (state.agentQuery || AGENT_COMBO_PROMPTS[0] || "")).trim();
    const rawTab = (urlParams.get("tab") || "all").trim();
    const activeTab = ["all", "experts", "achievements", "policies"].includes(rawTab) ? rawTab : "all";
    const shouldAnimate = urlParams.get("run") === "1" && Boolean(query);
    const combo = computeAgentComboData(query);
    const thinkingLines = buildAgentComboThinkingLines(combo);

    return `
      ${pageHead("AI 智链联合匹配", "一句语义同时对接专家、成果与政策", "agent", `<a class="icon-btn" href="${href("recentAnalysis")}" aria-label="最近研判">${icon("clock", 20)}</a>`)}
      <div class="app-workbench">
        <div class="expert-search-card ag-result-query-card" id="agent-combo-result-meta" data-query="${escapeHtml(query)}" data-tab="${escapeHtml(activeTab)}">
          <div class="expert-search-card-head">
            <span class="expert-search-card-title">${icon("sparkles", 14)} 对话式联合检索</span>
            <span class="expert-search-card-sub">支持追问调整条件 · 结果实时刷新</span>
          </div>
          <div class="ag-result-input-row">
            <div class="expert-search-input-box">
              ${icon("search", 15)}
              <input id="agentResultInput" type="text" value="${escapeHtml(query)}" placeholder="输入技术难题、专家方向或政策需求..." autocomplete="off" />
            </div>
            <button type="button" class="action-btn" data-action="rerun-agent-combo">
              ${icon("sparkles", 14)} 解析
            </button>
          </div>
          <div class="ag-result-prompt-scroll" aria-label="快捷示例切换">
            ${AGENT_COMBO_PROMPTS.map((p) => `<button type="button" class="ag-combo-chip ${p === query ? "active" : ""}" data-action="switch-agent-combo-prompt" data-prompt="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("")}
          </div>
        </div>

        <div id="agent-result-thinking-slot" data-run-thinking="${shouldAnimate ? "1" : "0"}" style="margin-bottom: 12px;">
          ${shouldAnimate || !query ? "" : renderCollapsedThinkingHtml(thinkingLines, "2.1 秒")}
        </div>

        <div id="agent-combo-results-container"${shouldAnimate ? ` class="hidden"` : ""}>
          ${shouldAnimate ? "" : renderAgentComboResultBodyHtml(query, activeTab)}
        </div>
      </div>
    `;
  }

  const pageRenderers = {
    expertList: [expertListPage, "newHome"],
    newHome: [newHomePage, "newHome"],
    home: [homePage, "home"],
    dashboard: [dashboardPage, "home"],
    filter: [filterPage, "home"],
    node: [nodePage, "home"],
    innovation: [innovationPage, "home"],
    talentRadar: [talentRadarPage, "home"],
    talentProfile: [talentProfilePage, "market"],
    talentDetail: [talentProfilePage, "market"],
    capital: [capitalPage, "home"],
    financeDetail: [financeDetailPage, "home"],
    policyChain: [policyChainPage, "home"],
    market: [marketPage, "market"],
    projects: [projectsPage, "market"],
    achievements: [achievementsPage, "market"],
    orgs: [orgsPage, "market"],
    projectDetail: [projectDetailPage, "market"],
    achievementDetail: [achievementDetailPage, "market"],
    
    orgDetail: [orgDetailPage, "market"],
    demandDetail: [demandDetailPage, "market"],
    policyDetail: [policyDetailPage, "market"],
    agent: [agentPage, "agent"],
    recentAnalysis: [recentAnalysisPage, "agent"],
    needMatch: [() => aiFlowPage("need"), "agent"],
    needMatchDetail: [needMatchDetailPage, "agent"],
    achievementMatch: [() => aiFlowPage("achievement"), "agent"],
    prediction: [predictionPage, "agent"],
    policyMatch: [() => aiFlowPage("policy"), "agent"],
    policyInterpret: [policyInterpretPage, "agent"],
    expertSearch: [expertSearchPage, "agent"],
    expertSearchAction: [expertSearchPage, "agent"],
    expertMatchResult: [expertMatchResultPage, "agent"],
    agentComboResult: [agentComboResultPage, "agent"],
    expertHistory: [expertHistoryPage, "agent"],
    nodeCompare: [nodeComparePage, "home"],
    nodeReportGenerating: [nodeReportGeneratingPage, "home"],
    components: [componentsPage, "home"],
    mine: [minePage, "mine"],
    messages: [messagesPage, "mine"],
    messageDetail: [messageDetailPage, "mine"],
    reports: [reportsPage, "mine"],
    reportView: [reportViewPage, "mine"],
    watchlist: [watchlistPage, "mine"],
    savedFilters: [savedFiltersPage, "mine"],
    settings: [settingsPage, "mine"]
  };

  function getCurrentTime() {
    const now = new Date();
    return now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
  }

  const TAB_PAGES = new Set(["newHome", "home", "market", "agent", "mine"]);

  function render() {
    const page = document.body.dataset.page || "home";
    const [renderer, tab] = pageRenderers[page] || pageRenderers.home;
    const app = document.getElementById("app");
    const showTabs = TAB_PAGES.has(page);

    try {
      // Generate raw HTML
      const rawHtml = renderer();
      const temp = document.createElement("div");
      temp.innerHTML = rawHtml;

      // Extract the header so it sits outside the scroll container
      const heroHead = temp.querySelector(".hero-head");
      const headerHtml = heroHead ? heroHead.outerHTML : "";
      if (heroHead) {
        heroHead.remove();
      }
      const bodyHtml = temp.innerHTML;

    app.innerHTML = `
          <div class="phone-stage">
        <div class="phone-shell${showTabs ? "" : " no-tabs"}">
          <div class="status-bar" style="align-items: center;">
            <span id="sys-time" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 0; padding-left: 6px;">${getCurrentTime()}</span>
            <span class="dynamic-island" aria-hidden="true"></span>
            <div style="display: flex; align-items: center; gap: 5px; padding-right: 4px;">
              <svg width="17" height="11" viewBox="0 0 17 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect y="7" width="3" height="4" rx="1" fill="#fff"/>
                <rect x="4.5" y="4.5" width="3" height="6.5" rx="1" fill="#fff"/>
                <rect x="9" y="2" width="3" height="9" rx="1" fill="#fff"/>
                <rect x="13.5" y="0" width="3" height="11" rx="1" fill="#fff"/>
              </svg>
              <span style="font-size: 11px; font-weight: 800; font-family: -apple-system, BlinkMacSystemFont, sans-serif; margin: 0 1px;">5G</span>
              <svg width="25" height="12" viewBox="0 0 25 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="#fff" stroke-width="1" opacity="0.4"/>
                <path d="M23 4C23.5523 4 24 4.44772 24 5V7C24 7.55228 23.5523 8 23 8V4Z" fill="#fff" opacity="0.4"/>
                <rect x="2" y="2" width="18" height="8" rx="2" fill="#fff"/>
              </svg>
            </div>
          </div>
          <div class="app-nav-layer">
            ${headerHtml}
            <main class="app-screen">
              <div class="screen-pad">${bodyHtml}</div>
            </main>
            ${showTabs ? bottomTabs(tab) : ""}
          </div>
          <div id="toast" class="toast hidden" role="status" aria-live="polite" aria-atomic="true"></div>
        </div>
      </div>
    `;
    } catch(e) {
      console.error('渲染错误:', e);
      app.innerHTML = `
        <div style="padding: 20px; color: red; font-family: monospace; white-space: pre-wrap;">
          <h2>页面渲染错误</h2>
          <p><strong>页面:</strong> ${page}</p>
          <p><strong>错误:</strong> ${e.message}</p>
          <p><strong>堆栈:</strong></p>
          <pre>${e.stack}</pre>
        </div>
      `;
    }
  }

  function switchTab(targetPage, options = {}) {
    if (!TAB_PAGES.has(targetPage)) {
      render();
      return false;
    }
    const shell = document.querySelector(".phone-shell");
    const navLayer = shell?.querySelector(".app-nav-layer");
    const appScreen = navLayer?.querySelector("main.app-screen");
    const screenPad = appScreen?.querySelector(".screen-pad");
    const navTabs = navLayer?.querySelector("nav.bottom-tabs");
    if (!shell || !navLayer || !appScreen || !screenPad || !navTabs || shell.classList.contains("no-tabs")) {
      document.body.dataset.page = targetPage;
      document.body.classList.toggle("gg-inner", targetPage === "home");
      document.body.classList.remove("gg-drill");
      document.title = TAB_PAGE_TITLES[targetPage] || document.title;
      render();
      return false;
    }

    const fromPage = options.fromPage || document.body.dataset.page || "";
    try {
      document.body.dataset.page = targetPage;
      document.body.classList.toggle("gg-inner", targetPage === "home");
      document.body.classList.remove("gg-drill");
      document.title = TAB_PAGE_TITLES[targetPage] || document.title;

      const [renderer, tab] = pageRenderers[targetPage] || pageRenderers.home;
      const rawHtml = renderer();
      const temp = document.createElement("div");
      temp.innerHTML = rawHtml;
      const newHero = temp.querySelector(".hero-head");
      if (newHero) newHero.remove();
      const bodyHtml = temp.innerHTML;

      const oldHero = navLayer.querySelector(":scope > .hero-head");
      if (newHero) {
        if (oldHero) oldHero.replaceWith(newHero);
        else navLayer.insertBefore(newHero, appScreen);
      } else if (oldHero) {
        oldHero.remove();
      }
      screenPad.innerHTML = bodyHtml;

      const items = resolveTabItems(tab);
      const anchors = Array.from(navTabs.querySelectorAll("a.tab"));
      anchors.forEach((a, idx) => {
        const spec = items[idx];
        if (!spec) return;
        const [route, label, , , isActive] = spec;
        a.setAttribute("href", href(route));
        a.dataset.tabPage = route;
        a.dataset.tabIndex = String(idx);
        a.classList.toggle("active", isActive);
        a.setAttribute("aria-current", isActive ? "page" : "false");
        const labelEl = a.querySelector(".tab-label");
        if (labelEl) labelEl.textContent = label;
        if (isActive) {
          a.classList.remove("is-tapping");
          void a.offsetWidth;
          a.classList.add("is-tapping");
          window.clearTimeout(a.__kzTapTimer);
          a.__kzTapTimer = window.setTimeout(() => a.classList.remove("is-tapping"), 260);
        }
      });

      const prevIdx = TAB_SLOT_INDEX[fromPage];
      const nextIdx = TAB_SLOT_INDEX[targetPage];
      const animClass = (typeof prevIdx === "number" && typeof nextIdx === "number")
        ? (nextIdx > prevIdx ? "tab-enter-right" : (nextIdx < prevIdx ? "tab-enter-left" : "tab-enter-fade"))
        : "tab-enter-fade";
      const targets = newHero ? [newHero, screenPad] : [screenPad];
      targets.forEach((el) => {
        el.classList.remove("tab-enter-right", "tab-enter-left", "tab-enter-fade");
      });
      void screenPad.offsetWidth;
      targets.forEach((el) => el.classList.add(animClass));
      window.clearTimeout(window.__kzTabAnimTimer);
      window.__kzTabAnimTimer = window.setTimeout(() => {
        targets.forEach((el) => el.classList.remove("tab-enter-right", "tab-enter-left", "tab-enter-fade"));
      }, 220);
      return true;
    } catch (e) {
      console.error("Tab 切换渲染错误:", e);
      render();
      return false;
    }
  }

  setInterval(() => {
    const el = document.getElementById("sys-time");
    if (el) el.innerText = getCurrentTime();
  }, 10000);

  function getNeedMatchExportPayload() {
    const caseItem = selectedNeedMatchCase();
    if (!caseItem) return null;
    const entries = sortedNeedMatchEntries(caseItem);
    return {
      mode: caseItem.mode,
      modeLabel: needMatchModeLabel(caseItem.mode),
      input: caseItem.input || {},
      items: entries.map(({ item, metrics }) => ({
        ...item,
        metrics
      }))
    };
  }

  window.KZAdapter = { unifiedTeachers, unifiedAchievements };
  window.KZUI = {
    render,
    switchTab,
    href,
    icon,
    expertDemandPlaceholder,
    buildExpertThinkingLines,
    expertDirectionTags,
    renderExpertDirectionTagsHtml,
    renderExpertListHtml,
    renderTalentPoolListHtml,
    renderExpertLoadingHtml,
    computeAgentComboData,
    buildAgentComboThinkingLines,
    renderAgentComboResultBodyHtml,
    renderAgentComboResultHtml,
    computeDynamicAchievementMatches,
    renderDynamicAchievementResultsHtml,
    computeDynamicPolicyMatches,
    renderDynamicPolicyResultsHtml,
    renderCollapsedThinkingHtml,
    getNeedMatchExportPayload
  };
})();
