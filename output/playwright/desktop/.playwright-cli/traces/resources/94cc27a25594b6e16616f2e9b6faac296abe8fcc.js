(function () {
  const data = window.KZ_DATA;
  const store = window.KZState;
  const repository = window.KZ_REPOSITORY_DATA;
  const repositoryModel = window.KZRepositoryModel;
  const inPages = window.location.pathname.includes("/pages/");
  const root = inPages ? "../" : "";

  const routes = {
    home: "index.html",
    dashboard: "pages/dashboard.html",
    filter: "pages/filter.html",
    node: "pages/node.html",
    innovation: "pages/innovation.html",
    talentRadar: "pages/talent-radar.html",
    talentProfile: "pages/talent-profile.html",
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
    agent: "pages/agent.html",
    needMatch: "pages/need-match.html",
    achievementMatch: "pages/achievement-match.html",
    prediction: "pages/prediction.html",
    policyMatch: "pages/policy-match.html",
    expertSearch: "pages/expert-search.html",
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
    const file = route === "home" ? routes.home : routes[route];
    const query = new URLSearchParams(params).toString();
    return `${root}${file}${query ? `?${query}` : ""}`;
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

  function repositoryError(message = "真实采集数据载入失败") {
    return `<div class="empty-state">${icon("info", 24)}<b>${escapeHtml(message)}</b></div>`;
  }

  function detailFact(iconName, label, value, fullWidth = true) {
    if (!value) return "";
    return `<div class="rpc-detail-item${fullWidth ? " full-width" : ""}">${icon(iconName, 14)} <span><strong style="color:#64748b; font-weight:normal;">${escapeHtml(label)}:</strong> ${escapeHtml(value)}</span></div>`;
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
    "industry-marine": `<path class="icon-secondary" d="M3.5 13.3c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0v5.6h-18v-5.6Z"/><path class="icon-stroke" d="M3.5 13.1c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M3.5 17c1.5-1.4 3-1.4 4.5 0s3 1.4 4.5 0 3-1.4 4.5 0 3 1.4 4.5 0M8 9.6l3-3 3.5 2.1 3.2-3.5"/><circle class="icon-primary" cx="8" cy="9.6" r="1.6"/><circle class="icon-primary" cx="11" cy="6.6" r="1.6"/><circle class="icon-primary" cx="14.5" cy="8.7" r="1.6"/><circle class="icon-primary" cx="17.7" cy="5.2" r="1.6"/>`
  };

  const filledIcons = {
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
    return `<svg class="${className}" data-icon="${name}"${isMissing ? ` data-icon-missing="true"` : ""} width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${safeBody}</svg>`;
  }

  function activeIndustry() {
    const state = store.read();
    const industry = store.getParam("industry") || state.selectedIndustry;
    return data.industries.find((item) => item.name === industry) || data.industries[0];
  }

  function section(title, subtitle, body, action = "") {
    return `
      <section class="section">
        <div class="section-head">
          <div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ""}</div>
          ${action}
        </div>
        ${body}
      </section>
    `;
  }

  function heroBrand(title = "科创智链", subtitle = "福建省科技资源研判平台", action = "") {
    return `
      <div class="hero-head">
        <div class="brand-row">
          <div class="brand-cube">
            ${icon("network", 22, "duotone")}
          </div>
          <div class="brand-copy">
            <h1>${title}</h1>
            <p>${subtitle}</p>
          </div>
          ${action ? `<div class="hero-actions">${action}</div>` : ""}
        </div>
      </div>
    `;
  }

  function pageHead(title, subtitle, backRoute = "home", action = "") {
    const link = "javascript:history.back()";
    return `
      <div class="hero-head compact">
        <div class="page-title">
          <a class="back-btn" href="${link}" aria-label="返回">${icon("chevron-left", 21)}</a>
          <div><h1>${title}</h1><p>${subtitle}</p></div>
          ${action || ""}
        </div>
      </div>
    `;
  }

  function bottomTabs(active) {
    const tabs = [
      ["home", "首页", "home", "home"],
      ["market", "供需市场", "store", "market"],
      ["agent", "AI智能体", "hexagon", "agent"],
      ["mine", "我的", "user-round", "mine"]
    ];
    return `
      <nav class="bottom-tabs" aria-label="主导航">
        ${tabs.map(([route, label, iconName, key]) => `
          <a class="tab ${key === active ? "active" : ""}" href="${href(route)}">
            <span class="tab-icon">${icon(iconName, 22, key === active ? "filled" : "outline")}</span><span>${label}</span>
          </a>
        `).join("")}
      </nav>
    `;
  }

  function taskCard(route, title, desc, iconName, warning = false) {
    const isAction = route === "expertSearchAction";
    const hrefAttr = isAction ? "#" : href(route);
    const actionAttr = isAction ? `data-action="nav-expert-search"` : "";
    
    return `
      <a class="task-card ${warning ? "warning" : ""}" href="${hrefAttr}" ${actionAttr}>
        <span class="task-icon">${icon(iconName, 25, "duotone")}</span>
        <b>${title}</b>
        <span>${desc}</span>
      </a>
    `;
  }

  function sectionLink(label, route, params = {}) {
    return `<a class="section-link" href="${href(route, params)}">${label}${icon("chevron-right", 15)}</a>`;
  }

  function row({ iconText = "", iconName = "", iconVariant = "outline", iconSize = 16, iconTone = "", rowClass = "", tone = "", title, meta = "", desc = "", route = "", routeParams = {}, action = "", status = "", badge = "", btnText = "", entityId = "" }) {
    const rowClasses = `row${rowClass ? ` ${rowClass}` : ""}`;
    const start = route ? `<a class="${rowClasses}" href="${href(route, routeParams)}">` : (action ? `<button class="${rowClasses}" type="button" ${action} ${entityId ? `data-entity-id="${entityId}"` : ""}>` : `<div class="${rowClasses}" style="cursor: default; pointer-events: none;">`);
    const end = route ? "</a>" : (action ? "</button>" : "</div>");
    const rightContent = btnText ? `<button class="ghost-btn row-btn" type="button">${btnText}</button>` : (status ? `<span class="status ${tone}">${status}</span>` : (route || action ? icon("chevron-right", 18) : ""));
    return `
      ${start}
        <span class="row-icon ${iconTone || tone}">${iconName ? icon(iconName, iconSize, iconVariant) : iconText}</span>
        <span class="row-copy"><b><span class="row-title-text">${title}</span>${badge ? `<span class="status ${tone}">${badge}</span>` : ""}</b>${meta ? `<span>${meta}</span>` : ""}${desc ? `<small>${desc}</small>` : ""}</span>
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
        <span class="industry-glyph">${icon(industryIcon(item.name), 28, "duotone")}</span><span>${item.name}</span>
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

  function portalGrid(items) {
    return `<div class="portal-grid">${items.map((item) => {
      return `
      <a class="portal-item ${item.highlight ? "highlight" : ""}" href="${href(item.route)}">
        <div class="portal-icon">
          ${icon(item.iconName, 29, "duotone")}
        </div>
        <span>${item.title}</span>
      </a>
      `;
    }).join("")}</div>`;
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

  function resultPreview(kind = "need", item = null) {
    const isNeed = kind === "need";
    const isAchievement = kind === "achievement";
    const isPolicy = kind === "policy";
    
    const title = item ? item.name : "高速低功耗存储芯片封装解决方案";
    const score = item ? item.fit : 92;
    const reason = item ? item.reason : "技术参数匹配度高：关键指标符合率 89%";
    
    let tags = [];
    let objTitle = "匹配对象";
    let objects = [];
    let iconName = "zap";
    
    if (isNeed) {
      tags = ["技术匹配", "场景命中", "成熟度高"];
      objects = [item && item.source ? item.source : "清华大学", "国家技术转移东部中心"];
      iconName = "sparkles";
    } else if (isAchievement) {
      tags = ["目标企业", "产业基础", "研发需求"];
      objects = [item && item.location ? item.location : "厦门", "福建福光股份有限公司"];
      iconName = "building-2";
    } else {
      tags = ["政策支持", "资金扶持", "条件吻合"];
      objects = [item && item.source ? item.source : "政策库", "福建发改委"];
      iconName = "file-check-2";
    }

    return `
      <div class="result-preview">
        <div class="result-top">
          <div style="flex: 1;">
            <h3 style="color:var(--text-primary); font-size:16px; margin:0 0 10px 0; display:flex; align-items:center; gap:6px; line-height:1.4;">
              ${icon(iconName, 18)} ${title}
            </h3>
            <div class="chip-row" style="margin-top:0">
              ${tags.map(t => `<span class="chip" style="height:22px; padding:0 10px; font-size:11px; background:rgba(22,93,255,0.06); color:var(--brand-primary); border:none; border-radius:4px;">${t}</span>`).join('')}
            </div>
          </div>
          <div class="score" style="display:flex; flex-direction:column; align-items:flex-end; gap:2px; flex-shrink:0;">
            <span style="font-size:11px; color:var(--text-secondary);">匹配度</span>
            <div style="display:flex; align-items:baseline; gap:2px;">
              <b style="font-size:28px; line-height:1; color:var(--brand-primary);">${score}</b>
              <span style="font-size:12px; font-weight:bold; color:var(--brand-primary);">分</span>
            </div>
          </div>
        </div>
        <div class="result-body">
          <div class="reason-section">
            <div class="section-sub">匹配理由</div>
            <div class="reason-list">
              <span>${reason}</span>
            </div>
          </div>
          <div class="dim-section">
            <div class="section-sub">匹配维度</div>
            <div class="match-bars">${bars([{ name: "技术/领域匹配", value: score }, { name: "需求/条件契合", value: Math.max(0, score - 2) }, { name: "产业/属地关联", value: Math.max(0, score - 4) }])}</div>
          </div>
        </div>
        <div style="padding: 0 16px 16px 16px; border-bottom: 1px solid var(--divider);">
          <div class="section-sub" style="margin-bottom:10px;">${objTitle}</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${objects.map(obj => `
            <div style="display:inline-flex; align-items:center; gap:4px; padding:4px 8px; background:var(--bg-subtle); border-radius:4px; border:1px solid rgba(0,0,0,0.05); font-size:11px; color:var(--text-primary);">
              <div style="color:var(--brand-primary); display:flex;">${icon("box", 12)}</div>
              ${obj}
            </div>
            `).join('')}
          </div>
        </div>
        <div class="result-actions" style="display:flex; gap:8px; border-top: none;">
          <a class="ghost-btn" href="${href("reports")}" style="flex:1; padding:0; justify-content:center; white-space:nowrap;">${icon("file-text", 14)} 报告</a>
          <button class="ghost-btn" type="button" data-action="add-report" data-title="${title}匹配结果" style="flex:1; padding:0; justify-content:center; white-space:nowrap;">${icon("save", 14)} 保存</button>
          <button class="action-btn orange" type="button" data-action="add-reminder" style="flex:1; padding:0; justify-content:center; white-space:nowrap;">${icon("bell", 14)} 提醒</button>
        </div>
      </div>
    `;
  }

  function recentReportRows(limit = 3) {
    const state = store.read();
    return rows(state.reports.slice(0, limit).map((report, index) => {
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
        route: isDone ? "reports" : "",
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
    return `
      ${heroBrand()}
      <div class="app-workbench">
        <div class="banner-wrapper">
          ${warningBanner(industry)}
        </div>
        ${section("五链能力入口", "", portalGrid([
          { route: "dashboard", title: "产业链", iconName: "chain-industry" },
          { route: "innovation", title: "创新链", iconName: "chain-innovation" },
          { route: "talentRadar", title: "人才链", iconName: "chain-talent" },
          { route: "capital", title: "资金链", iconName: "chain-capital" },
          { route: "policyChain", title: "政策链", iconName: "chain-policy" }
        ]))}
        ${section("重点产业链", "重点产业", industryGrid(industry.name) + staticIndustryMap(industry))}
        ${section("核心指标", "", bentoMetrics([
          { label: "企业总量", value: industry.companies.toLocaleString(), detail: "重点企业库" },
          { label: "创新资源", value: `${industry.resources}项`, detail: "全国可对接" },
          { label: "高校团队", value: "286个", detail: "全国资源池" },
          { label: "政策适配", value: "74条", detail: "四级政策" }
        ]))}
      </div>
    `;
  }

  function dashboardPage() {
    const industry = activeIndustry();
    return `
      ${pageHead("产业链驾驶舱", `${industry.name} / F001-F005`, "home")}
      <div class="app-workbench">
      ${dashboardSummary(industry)}
      ${section("筛选口径", "已应用到图表与节点列表", `<div class="filter-summary dashboard-filter">
        ${[
          { label: "福建省", color: "blue" },
          { label: industry.name, color: "purple" },
          { label: "近一年", color: "orange" },
          { label: "高新技术企业", color: "green" }
        ].map((item) => `<span class="filter-token token-${item.color}">${item.label}</span>`).join("")}
      </div>`, sectionLink("调整", "filter"))}
      ${section("结构与规模", "企业、资源、政策按当前口径聚合", `<div class="work-panel chart-panel">${miniChart([54, 62, 43, 58, 48, 82])}</div>`)}
      ${section("区域热力", "点击区域写入筛选条件", heatMap())}
      ${section("发展趋势", "企业数量和产业规模趋势", `<div class="work-panel trend-panel">${bars([{ name: "2022", value: 58 }, { name: "2023", value: 72 }, { name: "2024", value: 83 }, { name: "2025", value: 91 }])}</div>`)}
      ${section("上下游关系", "关系链", `<div class="work-panel flow-panel">${flow()}</div>`)}
      ${section("核心节点钻取", "点击节点进入", rows(data.chainNodes.map((node) => row({
        iconName: "network",
        tone: node.health < 78 ? "warn" : "progress",
        title: node.name,
        meta: `${node.industry} / ${node.companies} 家企业 / ${node.resources} 项资源`,
        desc: node.risk,
        route: "node",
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
    const state = store.read();
    return `
      ${pageHead("多维筛选", "组合筛选与方案复用", "dashboard", `<button class="icon-btn" type="button" data-action="save-filter">${icon("save", 19)}</button>`)}
      ${section("产业类型", "驾驶舱默认单选", chips(data.industries.map((item) => item.name), state.selectedIndustry))}
      ${section("行政区域", "福建省、地市、园区", chips(data.regions.map((item) => item.name), state.filters.region || "福州", "apply-region"))}
      ${section("时间周期", "结束时间不得早于开始时间", chips(["近30天", "近半年", "近一年", "自定义"], state.filters.time || "近一年", "toast"))}
      ${section("企业类型", "", chips(["高新技术企业", "专精特新", "规上企业", "新型研发机构"], state.filters.enterpriseType || "高新技术企业", "toast"))}
      ${section("技术领域与关键词", "", `<div class="form-grid">
        <label class="field"><span>技术领域</span><input value="固态电池材料 / 集成电路 / 中试平台"></label>
        <label class="field"><span>关键词</span><input value="成果转化 政策匹配 高校团队"></label>
      </div>`)}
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
    const node = data.chainNodes[0];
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
    const achievementRows = repository.achievements.map((achievement) => {
      const item = repositoryModel.achievementListItem(achievement);
      return row({
        iconName: "lightbulb",
        title: escapeHtml(item.title),
        meta: escapeHtml(item.meta),
        desc: escapeHtml(item.description),
        route: "achievementDetail",
        routeParams: { id: item.id },
        status: escapeHtml(item.status)
      });
    });
    return `
      ${pageHead("创新链管理", "全国创新资源挂接福建产业链", "home")}
      <div class="app-workbench">
      ${section("创新资源总览", "全国资源用于服务福建产业链匹配", metrics([
        { label: "创新平台", value: "318个", detail: "全国重点平台" },
        { label: "高校院所", value: "642家", detail: "覆盖 7 个重点省市" },
        { label: "科技成果", value: `${repository.achievements.length}项`, detail: "真实采集成果" },
        { label: "创新需求", value: "1,204条", detail: "福建产业需求" }
      ]))}
      ${section("全国资源分布", "北京、上海、江苏、浙江、广东、湖北、陕西", `<div class="chip-row">${["北京", "上海", "江苏", "浙江", "广东", "湖北", "陕西", "福建"].map((city, index) => `<span class="chip ${index < 3 ? "active" : ""}">${city}</span>`).join("")}</div>`)}
      ${section("产业挂链视图", "点击成果进入详情或发起匹配", rows(achievementRows))}
      </div>
    `;
  }

  function talentRadarPage() {
    if (!repositoryReady()) {
      return `${pageHead("科创人才雷达", "发现并连接全球顶尖人才", "back")}<div class="app-workbench">${repositoryError()}</div>`;
    }
    const teacherRows = repository.teachers.map((teacher) => {
      const item = repositoryModel.teacherListItem(teacher);
      return row({
        iconName: "user-round",
        title: escapeHtml(item.title),
        meta: escapeHtml(item.meta),
        desc: escapeHtml(item.description),
        route: "talentProfile",
        routeParams: { id: item.id },
        status: "画像"
      });
    });
    return `
      ${pageHead("科创人才雷达", "发现并连接全球顶尖人才", "back")}
      <div class="app-workbench">
      ${section("福建产业人才雷达", "科研能力、转化能力、产业适配、合作强度、前沿程度", `<div class="work-panel">${bars([{ name: "科研影响", value: 86 }, { name: "成果转化", value: 94 }, { name: "产业适配", value: 88 }, { name: "合作强度", value: 79 }, { name: "技术前沿", value: 91 }])}</div>`)}
      ${section("全国人才可匹配池", "点击进入人才画像", rows(teacherRows))}
      <div class="sticky-action">
        <a class="action-btn" href="${href("needMatch")}">匹配企业需求</a>
      </div>
      </div>
    `;
  }

  function talentGraph(talent) {
    const relations = talent.relations || [
      { type: "合作学者", items: ["李院士 (清华大学)", "王研究员 (中科院)"] },
      { type: "关联机构", items: ["宁德时代创新实验室", "福州大学材料学院"] },
      { type: "核心成果", items: ["固态电池电解质专利", "国家科技进步二等奖"] }
    ];
    
    return `<div class="talent-graph">
      <div class="graph-center">
        <div class="center-avatar">${talent.name.slice(0,1)}</div>
        <div class="center-info">
          <b>${talent.name}</b>
          <span>核心人才节点</span>
        </div>
      </div>
      <div class="graph-branches">
        ${relations.map(rel => `
          <div class="graph-branch">
            <div class="branch-line"></div>
            <div class="branch-content">
              <span class="branch-label">${rel.type}</span>
              ${rel.items.map(item => `<span class="chip">${item}</span>`).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </div>`;
  }

  function talentProfilePage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const talent = data.talents.find(t => t.id === id) || data.talents[0];
    return `
      ${pageHead("人才画像", "收藏、关注、匹配需求", "back")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner"></div>
        <div class="rpc-main">
          <div class="rpc-header">
            <div class="rpc-avatar">${talent.name.slice(0, 1)}</div>
            <div class="rpc-info">
              <div class="rpc-name-row">
                <h2>${talent.name}</h2>
                <span class="rpc-badge-degree">${talent.degree || "博士"}</span>
              </div>
              <p class="rpc-title-text">${talent.title}</p>
            </div>
          </div>
          
          ${talent.stats ? `
          <div class="rpc-stats-bar">
            ${talent.stats.map(s => `
              <div class="rpc-stat-box">
                <span class="rpc-stat-val">${s.value}</span>
                <span class="rpc-stat-lbl">${s.label}</span>
              </div>
            `).join("")}
          </div>
          ` : ""}
          
          ${talent.bio ? `<div class="rpc-bio-box"><p>${talent.bio}</p></div>` : ""}
          
          <div class="rpc-details-grid">
            <div class="rpc-detail-item">${icon("building-2", 14)} <span>${talent.unit}</span></div>
            <div class="rpc-detail-item">${icon("map-pin", 14)} <span>${talent.address || talent.location}</span></div>
            <div class="rpc-detail-item">${icon("mail", 14)} <span>${talent.email || "暂无"}</span></div>
            <div class="rpc-detail-item full-width">${icon("microscope", 14)} <div class="rpc-tags">${talent.field.split("、").map(f => `<span>${f}</span>`).join("")}</div></div>
          </div>
        </div>
      </div>`)}
      ${section("研究方向与重点成果", "论文、专利、科研项目、获奖", `<div class="chip-row">${talent.tags.map((tag) => `<span class="chip ai">${tag}</span>`).join("")}</div>`)}
      ${section("能力雷达", "", `<div class="work-panel">${bars(["科研影响", "成果转化", "产业适配", "合作强度", "技术前沿"].map((name, i) => ({ name, value: talent.radar[i] })))}</div>`)}
      ${section("关系图谱", "合作人员、关联机构、重点成果", `<div class="work-panel">${talentGraph(talent)}</div>`)}
      ${section("相似/互补人才推荐", "", rows(data.talents.filter(t => t.id !== talent.id).slice(0, 3).map((t) => row({
        iconName: "user-round",
        title: t.name,
        meta: `${t.title} / ${t.unit}`,
        route: "talentDetail",
        routeParams: { id: t.id },
        status: "查看"
      }))))}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${talent.id}" data-title="${talent.name}" data-type="科创人才">收藏/关注</button>
        <a class="action-btn" href="${href("needMatch")}">产业化需求匹配</a>
      </div>
    `;
  }

  function capitalPage() {
    return `
      ${pageHead("资金链", "金融服务与引导基金", "market")}
      <div class="app-workbench">
        <div class="chip-row filter-row" style="padding: 16px 16px 0;">
          <button class="chip active">创投机构</button>
          <button class="chip">科技信贷</button>
          <button class="chip">政府引导基金</button>
        </div>
        ${section("引导基金与产投机构", "重点招引产业落地基金", rows(data.serviceOrgs.slice(0, 1).map((item) => row({
          iconName: "building-2",
          title: item.name,
          meta: `${item.region} / ${item.area}`,
          desc: "政府出资设立，引导社会资本投向福建省重点产业的科创企业。",
          route: "orgDetail",
          routeParams: { id: item.id },
          status: "对接"
        }))))}
      ${section("金融产品列表", "", rows(data.finance.map((item) => row({
        iconName: "circle-dollar-sign",
        title: item.product,
        meta: `${item.org} / ${item.stage}`,
        desc: `适配产业：${item.industry}`,
        action: `data-action="toast" data-message="暂无金融产品详情"`,
        status: `${item.coverage}`
      }))))}
      <div class="sticky-action">
        <button class="action-btn" type="button" data-action="add-report" data-title="资金链支持缺口简报">生成资金链简报</button>
      </div>
      </div>
    `;
  }



  function expertSearchPage() {
    const state = store.read();
    const isDone = state.expertSearchStatus;
    const query = state.expertQuery || "新能源 固态电池 电解质";
    
    return `
      ${pageHead("专家智寻", "AI语义解析与多维关联匹配", "agent")}
      <div class="app-workbench expert-search-flow">
        
        <div class="work-panel ${isDone ? "hidden" : ""}" id="expert-search-initial">
          <b>1. 输入检索需求</b>
          <div style="margin-top: 8px;">
            <input type="text" id="expert-query" placeholder="输入技术领域/研究方向关键词..." value="${query}" style="width:100%; border:1px solid var(--divider); background:var(--bg-subtle); padding:12px; border-radius:6px; font-size:12px; color:var(--text-primary); margin-bottom: 12px;" ${isDone ? "readonly" : ""}>
            <button class="action-btn" type="button" data-action="run-expert-search" style="width:100%;">开始智能匹配与解析</button>
          </div>
        </div>

        <div class="work-panel timeline ${isDone ? "" : "hidden"}" id="expert-search-processing">
          <div class="timeline-item active ${isDone ? "" : "hidden"}" id="expert-search-step1">
            <b>1. 检索输入处理</b>
            <div class="input-box" style="margin-top: 8px;">
              <div style="margin-top: 8px; font-size: 10px; color: var(--brand-primary);">${icon("check-circle-2", 12)} 格式校验通过，剔除无效信息，核心特征提取完毕。</div>
            </div>
          </div>
          
          <div class="timeline-item active ${isDone ? "" : "hidden"}" id="expert-search-step2">
            <b>2. 领域语义解析 & 智能匹配</b>
            <div class="ai-processing-box" style="margin-top: 8px; padding: 12px; border-radius: 6px; background: var(--bg-subtle); border: 1px solid var(--divider-strong);">
              <div style="display:flex; justify-content:space-between; font-size: 11px; margin-bottom: 6px;">
                <span>特征向量提取并匹配专家库中...</span>
                <span style="color:var(--brand-primary); font-weight:bold;">100%</span>
              </div>
              <div class="progress-bar" style="height:4px; background:var(--bg-subtle); border-radius:2px; overflow:hidden;">
                <div style="height:100%; width:100%; background:var(--brand-primary);"></div>
              </div>
              <div style="margin-top:8px; font-size:10px; color:var(--text-secondary);">已在全国专家数据库中完成精准关联匹配与初步排序。</div>
            </div>
          </div>
          
          <div class="timeline-item ${isDone ? "" : "hidden"}" id="expert-search-step3">
            <b>3. 专家列表生成 & 信息解析</b>
            <div style="margin-top: 8px; display:flex; flex-direction:column; gap:8px;">
              <!-- Expert 1 -->
              <div class="expert-card" style="border:1px solid var(--divider); border-radius:8px; padding:12px; background:var(--bg-card);">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; gap:12px; align-items:center;">
                    <div style="width:40px; height:40px; border-radius:50%; background:var(--brand-subtle); color:var(--brand-primary); display:grid; place-items:center; font-weight:bold; flex-shrink:0;">张</div>
                    <div>
                      <div style="font-size:14px; font-weight:bold; color:var(--text-primary);">张院士 <span style="font-size:10px; color:var(--text-tertiary); font-weight:normal;">清华大学</span></div>
                      <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">匹配度 98% · 固态电解质材料</div>
                    </div>
                  </div>
                  <button class="ghost-btn" data-action="analyze-expert" data-id="1" style="font-size:10px; padding:4px 8px; height:auto; flex-shrink:0;">量化分析</button>
                </div>
                <!-- Hidden Analysis -->
                <div id="expert-analysis-1" class="hidden" style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--divider);">
                  <div style="font-size:11px; color:var(--text-secondary);">
                    <b style="color:var(--brand-primary); display:block; margin-bottom:4px;">专家信息解析结果：</b>
                    该专家在“固态电池电解质”方向的核心专利数达 32 项，近期发表《Nature》相关顶刊 2 篇，研究领域特征与您的需求向量高度吻合 (关联度 0.982)。
                  </div>
                </div>
              </div>
              <!-- Expert 2 -->
              <div class="expert-card" style="border:1px solid var(--divider); border-radius:8px; padding:12px; background:var(--bg-card);">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                  <div style="display:flex; gap:12px; align-items:center;">
                    <div style="width:40px; height:40px; border-radius:50%; background:var(--brand-subtle); color:var(--brand-primary); display:grid; place-items:center; font-weight:bold; flex-shrink:0;">李</div>
                    <div>
                      <div style="font-size:14px; font-weight:bold; color:var(--text-primary);">李研究员 <span style="font-size:10px; color:var(--text-tertiary); font-weight:normal;">中科院</span></div>
                      <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">匹配度 92% · 电池安全控制</div>
                    </div>
                  </div>
                  <button class="ghost-btn" data-action="analyze-expert" data-id="2" style="font-size:10px; padding:4px 8px; height:auto; flex-shrink:0;">量化分析</button>
                </div>
                <div id="expert-analysis-2" class="hidden" style="margin-top:12px; padding-top:12px; border-top:1px dashed var(--divider);">
                  <div style="font-size:11px; color:var(--text-secondary);">
                    <b style="color:var(--brand-primary); display:block; margin-bottom:4px;">专家信息解析结果：</b>
                    主要从事锂电池热失控机理与安全防范，技术路径与您输入的新能源汽车电池需求向量强相关 (关联度 0.925)。
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="sticky-action split ${isDone ? "" : "hidden"}" id="expert-search-btn-save">
          <button class="ghost-btn" type="button" data-action="save-expert-search">存储结果</button>
          <a class="action-btn" href="${href("expertHistory")}">查看结果</a>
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
          <input type="text" id="expert-history-filter" placeholder="筛选查询记录" data-action="filter-expert-history">
        </div>
        <div class="work-panel history-list">
          ${history.length === 0 ? `<div class="empty-state">${icon("search", 24)}<b>暂无查询记录</b><a class="action-btn" href="${href("expertSearch")}">开始专家智寻</a></div>` : 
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

  function policyFlow() {
    const levels = [
      { level: "国家", items: ["宏观战略指引", "国家重点研发计划", "重大科技专项"], activeIdx: -1 },
      { level: "省级", items: ["促进成果转化", "高新技术企业扶持", "省级研发平台"], activeIdx: 0 },
      { level: "市级", items: ["第三代半导体扶持", "专精特新奖励", "重点实验室配套"], activeIdx: 0 },
      { level: "区级", items: ["租金减免配套", "人才落户补贴", "研发投入奖励"], activeIdx: -1 }
    ];
    return `<div class="policy-flow-chart">
      ${levels.map((lvl) => `
        <div class="policy-flow-row">
          <div class="policy-flow-level">${lvl.level}</div>
          <div class="policy-flow-items">
            ${lvl.items.map((item, index) => `
              <button type="button" class="policy-flow-item ${index === lvl.activeIdx ? "active" : ""}" data-action="toast" data-message="${item}已选中">${item}</button>
            `).join("")}
          </div>
        </div>
      `).join("")}
    </div>`;
  }

  function policyChainPage() {
    return `
      ${pageHead("政策链管理", "政策图谱与执行跟踪", "home")}
      <div class="app-workbench">
      ${section("政策图谱", "国家、省、市、区政策层级", `<div class="work-panel">${policyFlow()}</div>`)}
      ${section("产业覆盖矩阵", "", `<div class="work-panel">${bars([{ name: "新能源", value: 86 }, { name: "电子信息", value: 82 }, { name: "海洋高新", value: 64 }, { name: "生物医药", value: 79 }])}</div>`)}
      ${section("政策列表", "", rows(data.policies.map((policy) => row({
        iconName: "landmark",
        title: policy.title,
        meta: `${policy.level} / 截止 ${policy.deadline}`,
        desc: policy.condition,
        route: "policyDetail",
        routeParams: { id: policy.id },
        status: `${policy.fit}% 匹配`
      }))))}
      <div class="sticky-action split">
        <a class="ghost-btn" href="${href("policyMatch")}">发起政策匹配</a>
        <button class="action-btn" type="button" data-action="add-reminder">设置政策提醒</button>
      </div>
    `;
  }

  function marketPage() {
    return `
      ${heroBrand("供需市场", "全国供给与福建需求", `<a class="hero-action" href="${href("filter")}" aria-label="多维筛选">${icon("sliders-horizontal", 24)}</a>`)}
      <div class="app-workbench">
      ${section("一级分段", "供给广场、需求广场、政策通知", `<div class="segment">
        <button class="active" type="button" data-action="show-panel" data-target="supply">供给广场</button>
        <button type="button" data-action="show-panel" data-target="demand">需求广场</button>
        <button type="button" data-action="show-panel" data-target="policy">政策通知</button>
      </div>`)}
      <div id="supply" data-panel>
        ${section("供给分类", "项目、成果、人才、机构", `<div class="task-grid four">
          ${taskCard("projects", "项目雷达", "项目动态", "network")}
          ${taskCard("achievements", "科创成果", "成熟度", "flask-conical")}
          ${taskCard("talentRadar", "科创人才", "人才画像", "users")}
          ${taskCard("orgs", "服务机构", "技术转移", "building-2")}
        </div>`)}
        ${section("今日高价值项目", "", rows(data.projects.map((project) => row({
          iconName: "sparkles",
          title: project.title,
          meta: `${project.unit} / ${project.location}`,
          desc: project.summary,
          route: "projectDetail",
          routeParams: { id: project.id },
          status: "高价值"
        }))))}
      </div>
      <div id="demand" data-panel class="hidden">${demandList("需求广场")}</div>
      <div id="policy" data-panel class="hidden">${policyList("政策通知")}</div>
      </div>
    `;
  }

  function demandList(title = "科创需求") {
    return section(title, "福建企业/产业需求", rows(data.demands.map((demand) => row({
      iconName: "clipboard-list",
      title: demand.title,
      meta: `${demand.company} / ${demand.field}`,
      desc: demand.difficulty,
      route: "demandDetail",
      routeParams: { id: demand.id },
      status: demand.urgency
    }))));
  }

  function policyList(title = "政策通知") {
    return section(title, "国家/省/市/区四级政策", rows(data.policies.map((policy) => row({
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
      ${section("项目卡片", "卡片含标题、单位、所在地、AI 摘要", rows(data.projects.map((project) => row({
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

  function achievementsPage() {
    if (!repositoryReady()) {
      return `${pageHead("科创成果", "全国供给与福建需求", "market")}<div class="app-workbench">${repositoryError()}</div>`;
    }
    const achievementRows = repository.achievements.map((achievement) => {
      const item = repositoryModel.achievementListItem(achievement);
      return row({
        iconName: "flask-conical",
        title: escapeHtml(item.title),
        meta: escapeHtml(item.meta),
        desc: escapeHtml(item.description),
        route: "achievementDetail",
        routeParams: { id: item.id },
        status: escapeHtml(item.status)
      });
    });
    return `
      ${pageHead("科创成果", "全国供给与福建需求", "market")}
      <div class="app-workbench">
        ${section("成果库", "全国高价值科技成果", rows(achievementRows))}
      </div>
    `;
  }

  function orgsPage() {
    return `
      ${pageHead("服务机构", "全国供给与福建需求", "market")}
      <div class="app-workbench">
        ${section("机构库", "技术转移与科创服务机构", rows(data.serviceOrgs.map((item) => row({
          iconName: "building-2",
          title: item.name,
          meta: `${item.region} / ${item.area}`,
          route: "orgDetail",
          routeParams: { id: item.id },
          status: `${item.fit}% 匹配`
        }))))}
      </div>
    `;
  }

  function projectDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const project = data.projects.find(p => p.id === id) || data.projects[0];
    return `
      ${pageHead("项目详情", "摘要、资讯、人员、时间线", "projects")}
      ${section(project.title, `${project.unit} / ${project.location}`, `<div class="work-panel"><p>${project.summary}</p><div class="chip-row">${project.tags.map((tag) => `<span class="chip ai">${tag}</span>`).join("")}</div></div>`)}
      ${section("最新动态/新闻资讯", "", rows([row({ iconName: "newspaper", title: "中试验证取得新进展", meta: "全国科技情报动态 / 06-21", desc: project.progress, action: `data-action="expand"`, status: "展开" })]))}
      ${section("核心科研人员", "", rows(data.teams[0].members.map((name) => {
        const talent = data.talents.find(t => t.name === name);
        return row({
          iconName: "user-round",
          title: name,
          meta: talent ? `${talent.title} · ${talent.unit}` : "科研专家",
          desc: talent ? `
            <div style="display:flex; flex-direction:column; gap:4px; margin-top:4px;">
              <div style="display:flex; align-items:center; gap:4px;"><small>${icon("map-pin", 12)}</small>${talent.address}</div>
              <div style="display:flex; align-items:center; gap:4px;"><small>${icon("mail", 12)}</small>${talent.email}</div>
              <div style="color:var(--text-secondary); font-size:11px;">${talent.field.substring(0, 50)}...</div>
            </div>
          ` : "专家信息暂未完善。",
          route: "talentDetail", routeParams: { id: talent ? talent.id : "lu" }
        });
      })))}
      ${section("项目时间线", "节点可展开技术护城河、成果和脉络", `<div class="work-panel timeline">
        <div class="timeline-item">技术护城河：${project.moat}</div>
        <div class="timeline-item">支撑成果：3 项发明专利，2 条中试验证记录。</div>
        <div class="timeline-item">发展脉络：实验室配方 → 百 Ah 电芯 → 企业联合验证。</div>
      </div>`)}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${project.id}" data-title="${project.title}" data-type="项目">关注动态</button>
        <a class="action-btn" href="${href("achievementMatch")}">匹配福建企业</a>
      </div>
    `;
  }

  function achievementDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!repositoryReady()) {
      return `${pageHead("科创成果详情", "参数展示、应用匹配", "back")}${repositoryError()}`;
    }
    const item = repositoryModel.findAchievement(repository, id);
    if (!item) {
      return `${pageHead("科创成果详情", "参数展示、应用匹配", "back")}${repositoryError("未找到对应科技成果")}`;
    }

    const fields = item.fields || {};
    const value = repositoryModel.fieldValue;
    const values = repositoryModel.fieldValues;
    const type = value(fields.achievementType);
    const level = value(fields.achievementLevel);
    const year = value(fields.registrationYear);
    const evaluation = value(fields.evaluationForm);
    const summary = item.summary && item.summary.rawValue || "";
    const headerTags = [type, level].filter(Boolean);
    const stats = [
      { label: "登记年份", value: year },
      { label: "成果类型", value: type },
      { label: "评价形式", value: evaluation },
      { label: "成果水平", value: level }
    ].filter((fact) => fact.value);
    const tags = Array.from(new Set(
      values(fields.keywords).concat((item.derived || []).map((entry) => entry.value).filter(Boolean))
    ));
    const related = repositoryModel.relatedAchievements(repository, item, 3);
    const sourceUrl = (item.sourceUrls || [])[0] || "";
    const details = [
      detailFact("graduation-cap", "采集归属", item.collectionUniversity),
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
      ${pageHead("科创成果详情", "参数展示、应用匹配", "back")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: var(--brand-primary); padding: 20px 16px 16px; height: auto; min-height: 90px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 19px; line-height: 1.4; color: #ffffff; margin: 0 0 12px 0;">${escapeHtml(item.title)}</h2>
          ${headerTags.length ? `<div class="chip-row" style="align-items: center;">${headerTags.map((tag) => `<span class="chip" style="background: rgba(255,255,255,0.2); color: #ffffff; font-weight: 600; border: none;">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
        </div>
        <div class="rpc-main" style="padding-top: 16px;">
          ${stats.length ? `<div class="rpc-stats-bar">
            ${stats.map((fact) => `
              <div class="rpc-stat-box">
                <span class="rpc-stat-val" style="color: #0ea5e9;">${escapeHtml(fact.value)}</span>
                <span class="rpc-stat-lbl">${escapeHtml(fact.label)}</span>
              </div>
            `).join("")}
          </div>` : ""}
          ${summary ? `<div class="rpc-bio-box" style="border-left-color: #0ea5e9; background: #f0f9ff;"><p style="color: #334155; line-height: 1.6;">${escapeHtml(summary)}</p></div>` : ""}
          ${details ? `<div class="rpc-details-grid" style="margin-top: 16px;">${details}</div>` : ""}
        </div>
      </div>`)}
      ${tags.length ? section("技术优势与创新点", "采集关键词与保守产业标签", `<div class="chip-row">${tags.map((tag) => `<span class="chip ai" style="background: #f0fdf4; color: #16a34a; border-color: #bbf7d0;">${icon("check", 12)} ${escapeHtml(tag)}</span>`).join("")}</div>`) : ""}
      ${section("成果多维评估雷达", "当前采集范围不包含量化评分", `<div class="empty-state"><b>采集数据未提供量化评估</b></div>`)}
      ${sourceUrl ? section("数据来源", "采集记录原始链接", `<div class="work-panel"><a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">查看成果来源</a></div>`) : ""}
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
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${escapeHtml(item.id)}" data-title="${escapeHtml(item.title)}" data-type="科技成果">加入关注清单</button>
        <a class="action-btn" href="${href("achievementMatch")}">启动产业化匹配</a>
      </div>
    `;
  }

  

  
  function orgDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const item = data.serviceOrgs.find(o => o.id === id) || data.serviceOrgs[0];
    return `
      ${pageHead("服务机构详情", "机构资质与服务案例", "back")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: var(--brand-primary); padding: 20px 16px 16px; height: auto; min-height: 90px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 19px; line-height: 1.4; color: #ffffff; margin: 0 0 12px 0;">${item.name}</h2>
          <div class="chip-row">
            <span class="rpc-badge-degree" style="background: rgba(255,255,255,0.2); color: #ffffff; font-weight: 600; border: none;">${item.level}</span>
          </div>
        </div>
        <div class="rpc-main" style="padding-top: 16px;">
          
          <div class="rpc-stats-bar">
            ${item.stats.map(s => `
              <div class="rpc-stat-box">
                <span class="rpc-stat-val" style="color: #d97706;">${s.value}</span>
                <span class="rpc-stat-lbl">${s.label}</span>
              </div>
            `).join("")}
          </div>
          
          <div class="rpc-bio-box" style="border-left-color: #f59e0b; background: #fffbeb;"><p style="color: #334155; line-height: 1.6;">${item.summary}</p></div>
          
          <div class="rpc-details-grid" style="margin-top: 16px;">
            <div class="rpc-detail-item full-width">${icon("map-pin", 14)} <span><strong style="color:#64748b; font-weight:normal;">服务区域:</strong> ${item.region}</span></div>
            <div class="rpc-detail-item full-width">${icon("briefcase", 14)} <span><strong style="color:#64748b; font-weight:normal;">核心业务:</strong> ${item.area}</span></div>
            <div class="rpc-detail-item">${icon("phone", 14)} <span style="color:#64748b;">${item.contact}</span></div>
            <div class="rpc-detail-item">${icon("users", 14)} <span style="color:#64748b;">专家 ${item.experts} 人</span></div>
          </div>
        </div>
      </div>`)}
      
      ${section("机构标签", "", `<div class="chip-row">${item.tags.map((tag) => `<span class="chip ai" style="background: #fffbeb; color: #d97706; border-color: #fde68a;">${tag}</span>`).join("")}</div>`)}
      
      ${section("相似机构推荐", "", rows(data.serviceOrgs.filter(o => o.id !== item.id).slice(0, 3).map((o) => row({
        iconName: "building-2",
        title: o.name,
        meta: `${o.level} / ${o.region}`,
        route: "orgDetail",
        routeParams: { id: o.id },
        status: `${o.fit}%`
      }))))}
      
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${item.id}" data-title="${item.name}" data-type="机构">关注机构</button>
        <a class="action-btn" href="${href("needMatch")}">委托找成果/需求</a>
      </div>
    `;
  }

  function demandDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const item = data.demands.find(d => d.id === id) || data.demands[0];
    return `
      ${pageHead("企业需求详情", "技术参数与研发预算", "back")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: var(--brand-primary); padding: 20px 16px 16px; height: auto; min-height: 90px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 19px; line-height: 1.4; color: #ffffff; margin: 0 0 12px 0;">${item.title}</h2>
          <div class="chip-row">
            <span class="rpc-badge-degree" style="background: rgba(255,255,255,0.2); color: #ffffff; font-weight: 600; border: none;">${item.urgency}急需</span>
            <span class="chip ai" style="border: none; background: rgba(255,255,255,0.1); color: #ffffff;">${item.field}</span>
          </div>
        </div>
        <div class="rpc-main" style="padding-top: 16px;">
          
          <div class="rpc-bio-box" style="border-left-color: #8b5cf6; background: #f5f3ff;"><p style="color: #334155; line-height: 1.6;">${item.summary}</p></div>
          
          <div class="rpc-details-grid" style="margin-top: 16px;">
            <div class="rpc-detail-item full-width">${icon("building-2", 14)} <span><strong style="color:#64748b; font-weight:normal;">需求方:</strong> ${item.company}</span></div>
            <div class="rpc-detail-item full-width">${icon("banknote", 14)} <span><strong style="color:#64748b; font-weight:normal;">研发预算:</strong> <span style="color:#ef4444; font-weight:600;">${item.budget}</span></span></div>
            <div class="rpc-detail-item">${icon("user", 14)} <span style="color:#64748b;">${item.contact}</span></div>
            <div class="rpc-detail-item">${icon("clock", 14)} <span style="color:#64748b;">截止: ${item.deadline}</span></div>
          </div>
        </div>
      </div>`)}
      
      ${section("需求标签与难点", "", `<div class="chip-row">${item.tags.map((tag) => `<span class="chip ai" style="background: #f5f3ff; color: #6d28d9; border-color: #ddd6fe;">${tag}</span>`).join("")}</div><div class="work-panel"><p style="font-size:13px; color:#475569;">${item.difficulty}</p></div>`)}
      
      ${section("相似需求推荐", "", rows(data.demands.filter(d => d.id !== item.id).slice(0, 3).map((d) => row({
        iconName: "target",
        title: d.title,
        meta: `${d.company} / ${d.field}`,
        route: "demandDetail",
        routeParams: { id: d.id },
        status: "查看"
      }))))}
      
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${item.id}" data-title="${item.title}" data-type="需求">收藏需求</button>
        <a class="action-btn" href="${href("needMatch")}">揭榜接单 / 智能匹配专家</a>
      </div>
    `;
  }

  function policyDetailPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const item = data.policies.find(p => p.id === id) || data.policies[0];
    return `
      ${pageHead("政策指南详情", "政策解析与匹配", "back")}
      ${section("", "", `<div class="rpc-container">
        <div class="rpc-banner" style="background: var(--brand-primary); padding: 20px 16px 16px; height: auto; min-height: 90px; display: flex; flex-direction: column; justify-content: flex-end;">
          <h2 style="font-size: 19px; line-height: 1.4; color: #ffffff; margin: 0 0 12px 0;">${item.title}</h2>
          <div class="chip-row">
            <span class="rpc-badge-degree" style="background: rgba(255,255,255,0.2); color: #ffffff; font-weight: 600; border: none;">${item.level}</span>
          </div>
        </div>
        <div class="rpc-main" style="padding-top: 16px;">
          
          <div class="rpc-bio-box" style="border-left-color: #ef4444; background: #fef2f2;"><p style="color: #334155; line-height: 1.6;">${item.summary}</p></div>
          
          <div class="rpc-details-grid" style="margin-top: 16px;">
            <div class="rpc-detail-item full-width">${icon("landmark", 14)} <span><strong style="color:#64748b; font-weight:normal;">发文机关:</strong> ${item.department}</span></div>
            <div class="rpc-detail-item full-width">${icon("coins", 14)} <span><strong style="color:#64748b; font-weight:normal;">扶持额度:</strong> ${item.subsidy}</span></div>
            <div class="rpc-detail-item full-width">${icon("clock", 14)} <span style="color:#ef4444; font-weight:600;">申报截止: ${item.deadline}</span></div>
          </div>
        </div>
      </div>`)}
      
      ${section("政策标签与核心条件", "", `<div class="chip-row">${item.tags.map((tag) => `<span class="chip ai" style="background: #fef2f2; color: #ef4444; border-color: #fecaca;">${tag}</span>`).join("")}</div><div class="work-panel"><p style="font-size:13px; color:#475569;">${item.condition}</p></div>`)}
      
      ${section("申报材料清单", "", `<div class="work-panel"><ul style="margin:0; padding-left:20px; font-size:13px; color:#334155;">${item.materials.map(m => `<li>${m}</li>`).join("")}</ul></div>`)}
      
      ${section("相似政策推荐", "", rows(data.policies.filter(p => p.id !== item.id).slice(0, 3).map((p) => row({
        iconName: "file-check-2",
        title: p.title,
        meta: `${p.level} / ${p.department}`,
        route: "policyDetail",
        routeParams: { id: p.id },
        status: `${p.fit}%`
      }))))}
      
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="favorite" data-entity-id="${item.id}" data-title="${item.title}" data-type="政策">关注政策</button>
        <a class="action-btn" href="${href("policyMatch")}">发起企业智能匹配</a>
      </div>
    `;
  }

  function agentPage() {
    const industry = activeIndustry();
    return `
      ${heroBrand("AI智能体", "大模型研判与深度预测")}
      <div class="app-workbench">
        ${section("选择AI研判任务", "", `<div class="task-grid scrollable">
          ${taskCard("needMatch", "需求匹配", "需求找成果", "target")}
          ${taskCard("achievementMatch", "成果匹配", "成果找企业", "layers")}
          ${taskCard("prediction", "企业需求预测", "洞察新需求", "trending-up")}
          ${taskCard("expertSearchAction", "专家智寻", "找领域专家", "brain-circuit")}
          ${taskCard("policyMatch", "政策匹配", "匹配适用政策", "file-check-2", true)}
        </div>`, sectionLink("全部任务", "agent"))}
        ${section("最近研判", "", recentReportRows(), sectionLink("全部报告", "reports"))}
        ${section("行业预警推荐任务", "", warningTask(industry))}
      </div>
    `;
  }

  function aiFlowPage(kind) {
    const isNeed = kind === "need";
    const isAchievement = kind === "achievement";
    const title = isNeed ? "需求匹配流程" : isAchievement ? "成果匹配流程" : "政策匹配流程";
    const subtitle = isNeed ? "输入需求到三类匹配结果" : isAchievement ? "成果匹配福建目标企业" : "企业画像与四级政策";
    const results = isNeed ? data.matchResults : isAchievement
      ? [{ id: "match-san-an", category: "目标企业", name: "厦门三安光电股份有限公司", source: "高新技术企业", location: "厦门", fit: 92, reason: "产业基础、生产能力、研发需求均匹配" }, { id: "match-fuguang", category: "目标企业", name: "福建福光股份有限公司", source: "专精特新企业", location: "福州", fit: 86, reason: "具备精密制造和光学应用渠道" }]
      : data.policies.map((policy) => ({ id: policy.id, category: policy.level, name: policy.title, source: "政策库", location: "福建", fit: policy.fit, reason: `命中标签：${policy.tags.join("、")}。${policy.condition}` }));
    return `
      ${pageHead(title, subtitle, "agent")}
      
      <div id="ai-initial">
        ${section(isNeed ? "企业需求输入" : isAchievement ? "科技成果输入" : "企业画像信息", "必填校验、候选确认、生成态和结果态", `<div class="work-panel form-grid">
          <label class="field"><span>${isAchievement ? "成果名称" : "企业名称"}</span><input value="${isAchievement ? "高精密刻蚀装备工艺控制技术" : "宁德时代新能源科技股份有限公司"}" id="ai-input-val"></label>
          <label class="field"><span>${isNeed ? "需求描述" : isAchievement ? "应用领域" : "画像标签"}</span><textarea id="ai-textarea-val">${isNeed ? "高安全固态电解质材料协同研发需求。" : isAchievement ? "第三代半导体关键工艺装备，适配福建电子信息产业链。" : "新能源、动力电池、专利密集、产业化扩产、中试验证。"}</textarea></label>
        </div>`)}
        <div id="ai-input-actions" class="sticky-action">
          <button class="action-btn" type="button" data-action="run-ai" id="run-ai-btn">开始智能匹配</button>
        </div>
      </div>

      <div id="ai-processing" class="hidden">
        ${section("智能体研判进程", "AI正在深度分析关联数据", `<div class="work-panel timeline">
          <div class="timeline-item active hidden" id="ai-step1">
            <b>1. 数据特征解析</b>
            <div style="margin-top: 8px; font-size: 10px; color: var(--brand-primary);">${icon("check-circle-2", 12)} 提取行业领域关键词与技术关联完毕。</div>
          </div>
          <div class="timeline-item active hidden" id="ai-step2">
            <b>2. 多维关联检索 & 并发匹配</b>
            <div class="ai-processing-box" style="margin-top: 8px; padding: 12px; border-radius: 6px; background: var(--bg-subtle); border: 1px solid var(--divider-strong);">
              <div style="display:flex; justify-content:space-between; font-size: 11px; margin-bottom: 6px;">
                <span>全国知识库与供需池并发匹配中...</span>
                <span style="color:var(--brand-primary); font-weight:bold;">100%</span>
              </div>
              <div class="progress-bar" style="height:4px; background:var(--bg-subtle); border-radius:2px; overflow:hidden;">
                <div style="height:100%; width:100%; background:var(--brand-primary);"></div>
              </div>
            </div>
          </div>
          <div class="timeline-item hidden" id="ai-step3">
            <b>3. 生成匹配度、推荐理由与结果</b>
          </div>
        </div>`)}
      </div>

      <div id="ai-result" class="hidden">
        ${section("匹配结果", "点击加入报告会沉淀到我的报告", resultPreview(kind, results[0]))}
      </div>
    `;
  }

  function predictionPage() {
    return `
      ${pageHead("企业需求预测", "输入、预测、团队、报告", "agent")}
      
      <div id="predict-initial">
        ${section("企业输入处理", "无效输入会提示，有效企业展示候选", `<div class="work-panel form-grid">
          <label class="field"><span>企业名称</span><input id="enterpriseInput" value="宁德时代新能源科技股份有限公司"></label>
          <div class="profile-card"><div><b>模糊匹配候选企业</b><p>宁德 / 新能源产业链 / 高新技术企业 / 动力电池龙头</p></div><span class="status blue">候选</span></div>
        </div>`)}
        <div class="sticky-action" id="predict-input-actions">
          <button class="action-btn" type="button" data-action="predict-enterprise" id="predict-btn">确认企业并预测</button>
        </div>
      </div>

      <div id="predict-processing" class="hidden">
        ${section("智能体预测进程", "大模型深度预测分析", `<div class="work-panel timeline">
          <div class="timeline-item active hidden" id="predict-step1">
            <b>1. 解析企业特征与历史数据</b>
            <div style="margin-top: 8px; font-size: 10px; color: var(--brand-primary);">${icon("check-circle-2", 12)} 专利密集度、研发投入方向分析完毕。</div>
          </div>
          <div class="timeline-item active hidden" id="predict-step2">
            <b>2. 关联产业链知识图谱</b>
            <div class="ai-processing-box" style="margin-top: 8px; padding: 12px; border-radius: 6px; background: var(--bg-subtle); border: 1px solid var(--divider-strong);">
              <div style="display:flex; justify-content:space-between; font-size: 11px; margin-bottom: 6px;">
                <span>正在构建未来技术需求预测模型...</span>
                <span style="color:var(--brand-primary); font-weight:bold;">100%</span>
              </div>
              <div class="progress-bar" style="height:4px; background:var(--bg-subtle); border-radius:2px; overflow:hidden;">
                <div style="height:100%; width:100%; background:var(--brand-primary);"></div>
              </div>
            </div>
          </div>
          <div class="timeline-item hidden" id="predict-step3">
            <b>3. 生成技术需求与对接方案</b>
          </div>
        </div>`)}
      </div>

      <div id="predict-result" class="hidden">
        ${section("预测技术需求", "选择需求后可匹配全国高校团队", rows(data.predictionNeeds.map((item) => row({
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
          route: "talentDetail", routeParams: { id: "lu" },
          status: `${team.level}级`
        }))))}
      </div>
      <div id="report-choice" class="hidden">
        ${section("报告版本选择", "技术预测报告 / 深度预测报告", `<div class="task-grid">
          <button class="task-card" type="button" data-action="generate-prediction-report" data-title="宁德时代技术预测报告">${icon("file-text", 24)}<b>技术预测报告</b><span>快速研判，适合移动端汇报</span></button>
          <button class="task-card warning" type="button" data-action="generate-prediction-report" data-title="宁德时代深度预测报告">${icon("clipboard-list", 24)}<b>深度预测报告</b><span>行业动态、竞争格局、技术演进、合作建议</span></button>
        </div>`)}
      </div>
      <div id="prediction-sticky" class="sticky-action hidden">
        <button class="action-btn" type="button" data-action="show-report-choice">生成预测报告</button>
      </div>
    `;
  }

  function minePage() {
    const state = store.read();
    return `
      ${heroBrand("我的工作台", "个人中心与数据资产", `<a class="hero-action" href="${href("settings")}">${icon("settings", 24)}</a>`)}
      <div class="app-workbench">
      <section class="identity-card"><div><b>陈霁</b><span>福建省科学技术厅 · 高新技术与工业科技处</span><small>数据权限：省级决策视图 / 全国资源检索</small></div><span class="avatar">陈</span></section>
      ${section("今日待看", "政策提醒、项目动态、AI 任务", rows(state.notifications.slice(0, 3).map((notice) => {
        const visual = notificationVisual(notice);
        return row({
          ...visual,
          iconVariant: "duotone",
          iconSize: 26,
          rowClass: "notification-row",
          tone: notice.status === "未读" ? "warn" : "",
          title: notice.type,
          meta: notice.time,
          desc: notice.text,
          route: "messages",
          status: notice.status
        });
      })))}
      ${section("常用工具", "", `<div class="tool-grid">
        <a href="${href("messages")}">${icon("bell", 22)}消息</a>
        <a href="${href("reports")}">${icon("file-text", 22)}报告</a>
        <a href="${href("watchlist")}">${icon("star", 22)}关注</a>
        <a href="${href("savedFilters")}">${icon("sliders-horizontal", 22)}筛选</a>
      </div>`)}
      ${section("我的报告", "前序 AI 结果会沉淀在这里", rows(state.reports.slice(0, 3).map((report) => row({
        iconName: "file-text",
        title: report.title,
        meta: `${report.type} / ${report.time}`,
        route: "reports",
        status: report.status
      }))))}
      </div>
    `;
  }

  function messagesPage() {
    const state = store.read();
    return `
      ${pageHead("消息中心", "政策、项目、AI任务、系统通知", "mine")}
      ${section("全部消息", "点击消息后标记已读并跳转对象详情", rows(state.notifications.map((notice) => {
        const visual = notificationVisual(notice);
        return row({
          ...visual,
          iconVariant: "duotone",
          iconSize: 26,
          rowClass: "notification-row",
          title: notice.type,
          meta: notice.time,
          desc: notice.text,
          route: notice.type === "政策提醒" ? "policyDetail" : notice.type === "AI 任务" ? "reports" : "projectDetail",
          status: notice.status
        });
      })))}
    `;
  }

  function reportViewPage() {
    const id = new URLSearchParams(window.location.search).get("id");
    const state = store.read();
    const report = state.reports.find(r => r.id === id) || { title: "研判简报", type: "AI 研判报告", time: "刚刚", status: "已完成" };
    
    return `
      ${pageHead(report.title, `${report.type} · ${report.time}`, "reports")}
      <div class="app-workbench">
        ${section("核心摘要", "AI 综合生成结论", `<div class="work-panel" style="font-size: 13px; line-height: 1.6; color: var(--text-primary);">
          本报告基于跨领域的产业链知识图谱，深度分析了相关实体特征。经过 AI 多维关联引擎的计算，发现该对象在核心专利密集度、研发投入方向与全省战略性新兴产业导向高度吻合。建议优先跟进其关键技术的产业化落地。
        </div>`)}
        
        ${section("关键特征指标", "多维度量化分析", `<div class="work-panel">
          ${bentoMetrics([
            { label: "匹配契合度", value: "94.5", trend: "+", trendValue: "1.2%" },
            { label: "关联节点数", value: "12", trend: "-", trendValue: "0.5%" },
            { label: "资源聚集度", value: "极高", trend: "+", trendValue: "稳" },
            { label: "技术成熟度", value: "TRL 6", trend: "+", trendValue: "中试" }
          ])}
        </div>`)}
        
        ${section("深度研判详情", "事理逻辑与关联推演", `<div class="work-panel timeline">
          <div class="timeline-item active">
            <b>行业态势与竞争力分析</b>
            <div style="margin-top: 4px; font-size: 12px; color: var(--text-secondary);">处于细分产业链上游卡脖子环节，具备显著的技术壁垒与知识产权优势。</div>
          </div>
          <div class="timeline-item active">
            <b>风险预警与短板剖析</b>
            <div style="margin-top: 4px; font-size: 12px; color: var(--text-secondary);">上下游配套供应商在省内的集中度不足（约23%），存在一定的供应链安全风险，需加强招引培育。</div>
          </div>
          <div class="timeline-item active">
            <b>协同创新网络</b>
            <div style="margin-top: 4px; font-size: 12px; color: var(--text-secondary);">已识别出 3 家潜在的科研合作高校团队，可有效弥补中试环节的验证能力。</div>
          </div>
        </div>`)}
        
        ${section("建议与执行策略", "下一步落地跟进方案", `<div class="work-panel form-grid">
          <label class="field">
            <div style="font-size: 13px; font-weight: bold; color: var(--text-primary);">策略建议 1：精准匹配招商政策</div>
            <div style="margin-top: 6px; font-size: 12px; color: var(--text-secondary);">建议推送《关于支持专精特新企业高质量发展的若干措施》，并匹配相应的研发费用加计扣除奖励。</div>
          </label>
          <label class="field" style="border-top: 1px solid var(--divider); padding-top: 12px;">
            <div style="font-size: 13px; font-weight: bold; color: var(--text-primary);">策略建议 2：定向产业对接会</div>
            <div style="margin-top: 6px; font-size: 12px; color: var(--text-secondary);">将该对象纳入“新能源产业链秋季对接会”重点邀请名单，促进与省内龙头企业的生态合作。</div>
          </label>
        </div>`)}
        
        <div class="sticky-action split">
          <button class="ghost-btn" type="button" data-action="toast" data-message="报告已重新生成，正在更新数据...">重新生成</button>
          <button class="action-btn" type="button" data-action="toast" data-message="已分享至微信群/工作群">导出/分享</button>
        </div>
      </div>
    `;
  }

  function reportsPage() {
    const state = store.read();
    return `
      ${pageHead("我的报告", "预测报告、节点简报、匹配简报", "mine")}
      ${section("报告记录", "查看、收藏、删除本地记录、重新生成", rows(state.reports.map((report) => row({
        iconName: report.status === "生成中" ? "loader-circle" : "file-text",
        tone: report.status === "生成中" ? "progress" : "",
        title: report.title,
        meta: `${report.type} / ${report.time}`,
        desc: "支持查看、收藏、导出和重新生成。",
        route: "reportView",
        routeParams: { id: report.id },
        status: report.status
      }))))}
    `;
  }

  function watchlistPage() {
    const state = store.read();
    const fallback = data.teams.slice(0, 2).map((team) => row({
      iconName: "graduation-cap",
      title: team.name,
      meta: `${team.school} / ${team.location}`,
      desc: team.fitForFujian,
      route: "orgDetail",
      routeParams: { id: team.id },
      status: "关注"
    }));
    return `
      ${pageHead("我的关注", "产业链、节点、企业、团队、成果、政策", "mine")}
      ${section("关注对象", "查看、取消关注、设置提醒", rows(state.favorites.map((favorite) => row({
        iconName: "star",
        title: favorite.title,
        meta: favorite.type,
        desc: "对象更新后进入消息中心。",
        route: favorite.type === "政策" ? "policyDetail" : favorite.type === "项目" ? "projectDetail" : favorite.type === "需求" ? "demandDetail" : "achievementDetail",
        routeParams: { id: favorite.id },
        status: "取消"
      }))))}
      ${state.favorites.length ? "" : `<div class="empty-state"><b>暂无关注</b><span>从详情页收藏或关注对象后会出现在这里。</span></div>`}
      ${section("推荐关注", "根据产业偏好与近期研判推荐", rows(fallback))}
    `;
  }

  function savedFiltersPage() {
    const state = store.read();
    return `
      ${pageHead("常用筛选与订阅", "筛选复用和提醒管理", "mine")}
      ${section("常用筛选", "一键应用、重命名、删除", rows(state.savedFilters.map((filter) => row({
        iconName: "sliders-horizontal",
        title: filter.title,
        meta: "可一键应用到驾驶舱或供需市场",
        desc: "支持重命名、删除、订阅更新。",
        action: `data-action="apply-filter" data-filter-id="${filter.id}"`,
        status: "应用"
      }))))}
      ${section("订阅管理", "关闭订阅不删除历史消息", rows(state.subscriptions.map((sub) => row({
        iconName: sub.on ? "bell" : "bell-off",
        title: sub.title,
        meta: sub.on ? "已开启提醒" : "已关闭提醒",
        desc: "更新后进入消息中心。",
        action: `data-action="toggle-subscription" data-sub-id="${sub.id}"`,
        status: sub.on ? "开" : "关"
      }))))}
      <div class="sticky-action split">
        <button class="ghost-btn" type="button" data-action="save-filter">保存当前方案</button>
        <button class="danger-btn" type="button" data-action="delete-first-filter">删除首个方案</button>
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
    return `
      ${pageHead("设置", "账号、通知、数据说明、版本", "mine", `<span></span>`)}
      ${section("账号信息", "", rows([row({ iconName: "badge-check", title: "陈霁 / 高新技术与工业科技处", meta: "省级决策视图", desc: "福建省科学技术厅统一身份认证", status: "已登录" })]))}
      ${section("通知设置", "", rows([
        row({ iconName: "bell", title: "政策申报提醒", meta: "已开启", desc: "申报节点、材料清单、政策更新会进入消息中心。", action: `data-action="toast" data-message="政策申报提醒已切换。"` }),
        row({ iconName: "message-square", title: "全国高校项目动态", meta: "已开启", desc: "关注项目更新会自动推送。", action: `data-action="toast" data-message="全国高校项目动态提醒已切换。"` })
      ]) )}
      ${section("版本信息", "", rows([row({ iconName: "info", title: "科创智链移动端", meta: "版本 1.8.2", desc: "数据版本：2026-07-30", status: "最新" })]))}
    `;
  }

  const pageRenderers = {
    home: [homePage, "home"],
    dashboard: [dashboardPage, "home"],
    filter: [filterPage, "home"],
    node: [nodePage, "home"],
    innovation: [innovationPage, "home"],
    talentRadar: [talentRadarPage, "home"],
    talentProfile: [talentProfilePage, "market"],
    talentDetail: [talentProfilePage, "market"],
    capital: [capitalPage, "home"],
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
    needMatch: [() => aiFlowPage("need"), "agent"],
    achievementMatch: [() => aiFlowPage("achievement"), "agent"],
    prediction: [predictionPage, "agent"],
    policyMatch: [() => aiFlowPage("policy"), "agent"],
    expertSearch: [expertSearchPage, "agent"],
    expertHistory: [expertHistoryPage, "agent"],
    nodeCompare: [nodeComparePage, "home"],
    nodeReportGenerating: [nodeReportGeneratingPage, "home"],
    components: [componentsPage, "home"],
    mine: [minePage, "mine"],
    messages: [messagesPage, "mine"],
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

  function render() {
    const page = document.body.dataset.page || "home";
    const [renderer, tab] = pageRenderers[page] || pageRenderers.home;
    const app = document.getElementById("app");
    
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
        <div class="phone-shell">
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
          </div>
          ${bottomTabs(tab)}
          <div id="toast" class="toast hidden"></div>
        </div>
      </div>
    `;
  }

  setInterval(() => {
    const el = document.getElementById("sys-time");
    if (el) el.innerText = getCurrentTime();
  }, 10000);

  window.KZUI = { render, href, icon };
})();
