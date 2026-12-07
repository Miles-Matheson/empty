(function () {
  "use strict";

  var FEATURED_TEACHER_IDS = [
    "teacher-fzu-297fe505afb7bca4",
    "teacher-fzu-b6eab953218b885a",
    "teacher-fzu-ab21a381395e3b24"
  ];

  var SECTION_CODES = {
    patents: "PAT",
    publications: "PUB",
    projects: "PRO",
    books: "BOK",
    awards: "AWD",
    teachingCourses: "TEA"
  };

  var root = document.getElementById("profile-root");
  var switcher = document.getElementById("teacher-switcher");
  var data = window.KZ_COLLECTED_DATA;
  var model = window.TeacherProfileModel;
  var profileMode = document.body.dataset.profileMode || "demo";
  var singleProfileMode = profileMode === "single";
  var mediaRoot = document.body.dataset.mediaRoot || "../../data/collected/";
  var searchParams = new URLSearchParams(window.location.search);
  var requestedId = singleProfileMode ? searchParams.get("id") : searchParams.get("teacher");

  if (!data || !model) {
    root.innerHTML = '<div class="error-state">教师数据未能载入，请检查本地数据文件。</div>';
    return;
  }

  var requestedTeacher = data.teachers.find(function (teacher) { return teacher.id === requestedId; });
  var profileTeachers = singleProfileMode ? [requestedTeacher] : FEATURED_TEACHER_IDS.map(function (id) {
    return data.teachers.find(function (teacher) { return teacher.id === id; });
  });
  var profiles = profileTeachers.filter(Boolean).map(model.buildTeacherProfile);

  if (!profiles.length) {
    root.innerHTML = '<div class="error-state">' + (singleProfileMode
      ? "未找到对应教师档案。"
      : "未找到可展示的教师档案。") + "</div>";
    return;
  }

  var currentProfile = singleProfileMode
    ? profiles[0]
    : (profiles.find(function (profile) { return profile.id === requestedId; }) || profiles[0]);
  var activeOutcomeKey = model.resolveActiveOutcomeKey(currentProfile, null);

  function outcomeTabId(profile, key) {
    return "outcome-tab-" + profile.id + "-" + key;
  }

  function outcomePanelId(profile, key) {
    return "outcome-panel-" + profile.id + "-" + key;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function safeSectionHtml(section) {
    if (!section.safeHtml) {
      return '<p>' + escapeHtml(section.contentText).replace(/\n/g, "<br>") + "</p>";
    }

    var parsed = new DOMParser().parseFromString(section.safeHtml, "text/html");
    parsed.querySelectorAll("img, style").forEach(function (element) { element.remove(); });
    parsed.querySelectorAll("a").forEach(function (link) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
    return parsed.body.innerHTML;
  }

  function renderPhoto(profile) {
    if (!profile.photo) {
      return '<div class="identity-photo-fallback" aria-hidden="true">' + escapeHtml(profile.name.slice(0, 1)) + "</div>";
    }

    var wideClass = profile.id === "teacher-fzu-b6eab953218b885a" ? " photo-wide" : "";
    return '<img class="identity-photo' + wideClass + '" src="' + escapeHtml(mediaRoot) +
      escapeHtml(profile.photo.localPath) + '" alt="' + escapeHtml(profile.name) + '教师照片">';
  }

  function renderSwitcher() {
    if (!switcher) return;
    switcher.innerHTML = profiles.map(function (profile) {
      var active = profile.id === currentProfile.id;
      var primaryLabel = profile.primaryOutcome ? profile.primaryOutcome.label : "教师档案";
      return '<button class="teacher-option' + (active ? " is-active" : "") + '" type="button" data-teacher-id="' +
        escapeHtml(profile.id) + '" aria-pressed="' + active + '">' +
        "<strong>" + escapeHtml(profile.name) + "</strong>" +
        "<small>" + escapeHtml(primaryLabel) + "优先</small>" +
        "</button>";
    }).join("");
  }

  function renderIdentity(profile) {
    var titlePriority = ["教授", "研究员", "博士生导师", "副教授", "硕士生导师"];
    var roleLine = titlePriority.filter(function (title) {
      return profile.titles.indexOf(title) !== -1;
    }).slice(0, 2);
    if (roleLine.length < 2) {
      roleLine = roleLine.concat(profile.titles.filter(function (title) {
        return roleLine.indexOf(title) === -1;
      })).slice(0, 2);
    }
    var tags = profile.degrees.slice(0, 1);
    var primaryLabel = profile.primaryOutcome ? profile.primaryOutcome.label : "基础资料";
    var identityMeta = [profile.university]
      .concat(profile.affiliations.slice(0, 1))
      .concat(roleLine)
      .filter(Boolean);

    return '<section class="profile-identity" aria-labelledby="teacher-name">' +
      '<div class="identity-photo-wrap">' + renderPhoto(profile) + "</div>" +
      '<div class="identity-copy">' +
        '<p class="identity-kicker">RESEARCH PROFILE / ' + escapeHtml(profile.id.slice(-6).toUpperCase()) + "</p>" +
        '<h1 id="teacher-name">' + escapeHtml(profile.name) + "</h1>" +
        '<p class="identity-meta">' + identityMeta.map(function (item) {
          return "<span>" + escapeHtml(item) + "</span>";
        }).join("") + "</p>" +
        (profile.roles.length ? '<p class="identity-roles"><span>主页职务</span>' +
          profile.roles.slice(0, 2).map(escapeHtml).join(" · ") + "</p>" : "") +
        (tags.length ? '<div class="identity-tags">' + tags.map(function (tag) {
          return '<span class="identity-tag">' + escapeHtml(tag) + "</span>";
        }).join("") + "</div>" : "") +
      "</div>" +
      '<div class="identity-stamp" aria-label="当前档案重点">' +
        "<span>当前档案重点</span>" +
        "<b>" + escapeHtml(primaryLabel) + "</b>" +
        "<small>" + profile.outcomeSections.length + " TYPES / VERIFIED</small>" +
      "</div>" +
    "</section>";
  }

  function renderOutline(profile) {
    return profile.outcomeSections.map(function (section) {
      var active = section.key === activeOutcomeKey;
      return '<button class="outline-button' + (active ? " is-current" : "") +
        '" id="' + escapeHtml(outcomeTabId(profile, section.key)) + '" type="button" role="tab"' +
        ' data-outcome-key="' + escapeHtml(section.key) + '" aria-selected="' + active +
        '" aria-controls="' + escapeHtml(outcomePanelId(profile, section.key)) +
        '" tabindex="' + (active ? "0" : "-1") + '">' +
        "<span>" + escapeHtml(section.label) + "</span>" +
        "<small>" + escapeHtml(SECTION_CODES[section.key]) + "</small>" +
      "</button>";
    }).join("");
  }

  function renderContact(profile) {
    var rows = [];
    if (profile.contacts.emails && profile.contacts.emails.length) {
      rows.push("<div><dt>邮箱</dt><dd>" + escapeHtml(profile.contacts.emails[0]) + "</dd></div>");
    }
    if (profile.contacts.addresses && profile.contacts.addresses.length) {
      rows.push("<div><dt>地址</dt><dd>" + escapeHtml(profile.contacts.addresses[0]) + "</dd></div>");
    }

    if (!rows.length && !profile.sourceUrl) return "";
    return '<section class="aside-section"><h2 class="aside-title">来源与联系</h2>' +
      (rows.length ? '<dl class="contact-list">' + rows.join("") + "</dl>" : "") +
      (profile.sourceUrl ? '<a class="source-link" href="' + escapeHtml(profile.sourceUrl) +
        '" target="_blank" rel="noopener noreferrer">查看官方主页 <span aria-hidden="true">↗</span></a>' : "") +
      "</section>";
  }

  function renderAside(profile) {
    var research = profile.researchDirections.length ? '<section class="aside-section"><h2 class="aside-title">研究方向</h2>' +
      '<div class="research-tags">' + profile.researchDirections.map(function (item) {
        return '<span class="research-tag">' + escapeHtml(item) + "</span>";
      }).join("") + "</div></section>" : "";
    var appointments = profile.roles.length ? '<section class="aside-section"><h2 class="aside-title">任职信息</h2>' +
      '<ul class="appointment-list">' + profile.roles.map(function (role) {
        return "<li>" + escapeHtml(role) + "</li>";
      }).join("") + "</ul></section>" : "";

    return '<aside class="profile-aside">' +
      '<section class="aside-section"><h2 class="aside-title">成果索引</h2>' +
        '<nav class="outcome-outline" role="tablist" aria-label="成果栏目">' + renderOutline(profile) + "</nav>" +
      "</section>" +
      appointments + research + renderContact(profile) +
    "</aside>";
  }

  function renderSummary(profile) {
    if (!profile.introSection || !profile.introSection.contentText) return "";
    var text = profile.introSection.contentText.trim();
    var collapsible = text.length > 260;
    return '<section class="profile-summary" aria-labelledby="summary-heading">' +
      '<div class="section-heading-row"><div><h2 id="summary-heading">人物概览</h2>' +
        '<p class="section-caption">来源栏目 · ' + escapeHtml(profile.introSection.sourceTitle.replace(/\s*[-—_]{3,}\s*$/g, "")) + "</p></div></div>" +
      '<div class="summary-copy"><p class="summary-text' + (collapsible ? " is-collapsed" : "") + '">' +
        escapeHtml(text) + "</p>" +
        (collapsible ? '<button class="text-action" type="button" data-expand-summary aria-expanded="false">展开概览</button>' : "") +
      "</div></section>";
  }

  function renderEvidence(section, groupKey, index) {
    var longContent = section.contentText && section.contentText.length > 430;
    var title = section.sourceTitle.replace(/\s*[-—_]{3,}\s*$/g, "");
    var contentId = "evidence-" + groupKey + "-" + index;
    return '<div class="evidence-block">' +
      '<h3 class="evidence-title">' + escapeHtml(title) + "</h3>" +
      '<div class="rich-content' + (longContent ? " is-collapsed" : "") + '" id="' + contentId + '">' +
        safeSectionHtml(section) +
      "</div>" +
      (longContent ? '<button class="evidence-action" type="button" data-expand-evidence="' + contentId +
        '" aria-expanded="false">展开完整栏目</button>' : "") +
    "</div>";
  }

  function renderOutcomeSection(profile, group) {
    return '<article class="archive-section" id="' + escapeHtml(outcomePanelId(profile, group.key)) +
      '" role="tabpanel" tabindex="0" aria-labelledby="' +
      escapeHtml(outcomeTabId(profile, group.key)) + '" data-accent="' +
      escapeHtml(group.accent) + '">' +
      '<header class="archive-head">' +
        '<span class="archive-code" aria-hidden="true">' + escapeHtml(SECTION_CODES[group.key]) + "</span>" +
        '<div class="archive-title"><h2>' + escapeHtml(group.label) + "</h2>" +
          '<p class="archive-origin">原始栏目 · ' + escapeHtml(group.sourceTitles.join(" / ")) + "</p></div>" +
      "</header>" +
      group.sourceSections.map(function (section, index) {
        return renderEvidence(section, group.key, index);
      }).join("") +
    "</article>";
  }

  function renderActiveOutcome(profile) {
    activeOutcomeKey = model.resolveActiveOutcomeKey(profile, activeOutcomeKey);
    var group = profile.outcomeSections.find(function (section) {
      return section.key === activeOutcomeKey;
    });
    return group ? renderOutcomeSection(profile, group) :
      '<div class="archive-empty">当前官方主页未收录可展示的成果栏目。</div>';
  }

  function revealTabHorizontally(tab) {
    var list = tab && tab.closest(".outcome-outline");
    if (!list) return;
    var left = tab.offsetLeft;
    var right = left + tab.offsetWidth;
    if (left < list.scrollLeft) list.scrollLeft = left;
    if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth;
  }

  function setActiveOutcome(nextKey, shouldFocusTab) {
    var resolvedKey = model.resolveActiveOutcomeKey(currentProfile, nextKey);
    if (!resolvedKey) return;
    activeOutcomeKey = resolvedKey;

    var activeTab = null;
    root.querySelectorAll("[data-outcome-key]").forEach(function (tab) {
      var active = tab.dataset.outcomeKey === activeOutcomeKey;
      tab.classList.toggle("is-current", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
      if (active) activeTab = tab;
    });

    var panelHost = root.querySelector("[data-outcome-panel-host]");
    if (panelHost) panelHost.innerHTML = renderActiveOutcome(currentProfile);
    revealTabHorizontally(activeTab);
    if (shouldFocusTab && activeTab) activeTab.focus();
  }

  function renderProfile(profile) {
    activeOutcomeKey = model.resolveActiveOutcomeKey(profile, activeOutcomeKey);
    renderSwitcher();
    root.innerHTML = renderIdentity(profile) +
      '<div class="profile-layout">' + renderAside(profile) +
        '<div class="profile-content">' + renderSummary(profile) +
          '<section aria-labelledby="outcomes-heading">' +
            '<header class="outcomes-head"><div class="section-heading-row"><div>' +
              '<h2 id="outcomes-heading">研究与教学成果</h2>' +
              '<p class="section-caption">' + escapeHtml(profile.university) + "官方教师主页栏目</p></div>" +
              '<span class="outcome-count">' + profile.outcomeSections.length + " 个有效类别</span>" +
            "</div></header>" +
            '<div data-outcome-panel-host>' + renderActiveOutcome(profile) + "</div>" +
          "</section>" +
        "</div>" +
      "</div>";
  }

  if (switcher) {
    switcher.addEventListener("click", function (event) {
      var button = event.target.closest("[data-teacher-id]");
      if (!button) return;
      var next = profiles.find(function (profile) { return profile.id === button.dataset.teacherId; });
      if (!next || next.id === currentProfile.id) return;
      currentProfile = next;
      activeOutcomeKey = model.resolveActiveOutcomeKey(currentProfile, null);
      var url = new URL(window.location.href);
      url.searchParams.set("teacher", next.id);
      window.history.replaceState({}, "", url);
      renderProfile(currentProfile);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  root.addEventListener("click", function (event) {
    var outcomeButton = event.target.closest("[data-outcome-key]");
    if (outcomeButton) {
      setActiveOutcome(outcomeButton.dataset.outcomeKey, false);
      return;
    }

    var summaryButton = event.target.closest("[data-expand-summary]");
    if (summaryButton) {
      var summary = root.querySelector(".summary-text");
      var isExpanded = summaryButton.getAttribute("aria-expanded") === "true";
      summary.classList.toggle("is-collapsed", isExpanded);
      summaryButton.setAttribute("aria-expanded", String(!isExpanded));
      summaryButton.textContent = isExpanded ? "展开概览" : "收起概览";
      return;
    }

    var evidenceButton = event.target.closest("[data-expand-evidence]");
    if (evidenceButton) {
      var content = document.getElementById(evidenceButton.dataset.expandEvidence);
      var expanded = evidenceButton.getAttribute("aria-expanded") === "true";
      content.classList.toggle("is-collapsed", expanded);
      evidenceButton.setAttribute("aria-expanded", String(!expanded));
      evidenceButton.textContent = expanded ? "展开完整栏目" : "收起栏目";
    }
  });

  root.addEventListener("keydown", function (event) {
    var tab = event.target.closest("[data-outcome-key]");
    var commands = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!tab || commands.indexOf(event.key) === -1) return;

    event.preventDefault();
    var nextKey = model.getOutcomeKeyForCommand(currentProfile, activeOutcomeKey, event.key);
    setActiveOutcome(nextKey, true);
  });

  renderProfile(currentProfile);
})();
