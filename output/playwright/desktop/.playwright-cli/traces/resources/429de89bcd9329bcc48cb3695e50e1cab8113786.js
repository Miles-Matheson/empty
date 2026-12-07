(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.TeacherProfileModel = api;
})(typeof window !== "undefined" ? window : null, function () {
  var OUTCOME_DEFINITIONS = [
    { key: "patents", label: "授权专利", accent: "teal" },
    { key: "publications", label: "代表论文", accent: "blue" },
    { key: "projects", label: "科研项目", accent: "amber" },
    { key: "books", label: "教材著作", accent: "violet" },
    { key: "awards", label: "奖励荣誉", accent: "red" },
    { key: "teachingCourses", label: "教学课程", accent: "cyan" }
  ];

  var OUTCOME_KEYS = OUTCOME_DEFINITIONS.map(function (definition) {
    return definition.key;
  });

  var KNOWN_CATEGORIES = {
    patents: "patents",
    publications: "publications",
    projects: "projects",
    books: "books",
    awards: "awards",
    teachingCourses: "teachingCourses",
    profile: "profile",
    experience: "experience",
    academicService: "service",
    service: "service",
    recruitment: "recruitment",
    contact: "contact"
  };

  function cleanText(value) {
    return String(value || "").replace(/\u00a0/g, " ").trim();
  }

  function unique(values) {
    return (values || []).filter(function (value, index, list) {
      return value && list.indexOf(value) === index;
    });
  }

  function classifyProfileSection(section) {
    var title = cleanText(section && section.sourceTitle).replace(/[-—_]{3,}/g, " ");

    if (/专利/.test(title)) return "patents";
    if (/论文|论著|发表|学术成果/.test(title)) return "publications";
    if (/项目|科研/.test(title)) return "projects";
    if (/著作|教材|出版/.test(title)) return "books";
    if (/奖励|荣誉|获奖/.test(title)) return "awards";
    if (/课程|教学/.test(title)) return "teachingCourses";
    if (/简介|基本信息|整体画像|个人概况/.test(title)) return "profile";
    if (/学习经历|教育经历|工作经历|任职经历/.test(title)) return "experience";
    if (/服务|学术兼职|社会兼职/.test(title)) return "service";
    if (/招生/.test(title)) return "recruitment";
    if (/联系|邮箱|联系方式/.test(title)) return "contact";

    return KNOWN_CATEGORIES[section && section.category] || "other";
  }

  function sectionHasContent(section) {
    return cleanText(section && section.contentText).length > 0;
  }

  function selectVisibleSections(sections) {
    var grouped = {};

    (sections || []).forEach(function (section) {
      var key = classifyProfileSection(section);
      if (OUTCOME_KEYS.indexOf(key) === -1 || !sectionHasContent(section)) return;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(section);
    });

    return OUTCOME_DEFINITIONS.reduce(function (visible, definition) {
      var sourceSections = grouped[definition.key];
      if (!sourceSections || !sourceSections.length) return visible;

      visible.push({
        key: definition.key,
        label: definition.label,
        accent: definition.accent,
        sourceSections: sourceSections,
        sourceTitles: sourceSections.map(function (section) {
          return cleanText(section.sourceTitle).replace(/\s*[-—_]{3,}\s*$/g, "");
        }),
        contentText: sourceSections.map(function (section) {
          return cleanText(section.contentText);
        }).join("\n\n")
      });
      return visible;
    }, []);
  }

  function outcomeKeys(profile) {
    return ((profile && profile.outcomeSections) || []).map(function (section) {
      return section.key;
    });
  }

  function resolveActiveOutcomeKey(profile, requestedKey) {
    var keys = outcomeKeys(profile);
    if (requestedKey && keys.indexOf(requestedKey) !== -1) return requestedKey;

    var primaryKey = profile && profile.primaryOutcome ? profile.primaryOutcome.key : null;
    if (primaryKey && keys.indexOf(primaryKey) !== -1) return primaryKey;
    return keys[0] || null;
  }

  function getOutcomeKeyForCommand(profile, currentKey, command) {
    var keys = outcomeKeys(profile);
    if (!keys.length) return null;
    if (command === "Home") return keys[0];
    if (command === "End") return keys[keys.length - 1];

    var currentIndex = keys.indexOf(resolveActiveOutcomeKey(profile, currentKey));
    if (command === "ArrowLeft") return keys[(currentIndex - 1 + keys.length) % keys.length];
    if (command === "ArrowRight") return keys[(currentIndex + 1) % keys.length];
    return keys[currentIndex];
  }

  function findIntroSection(sections) {
    var candidates = (sections || []).filter(sectionHasContent);
    return candidates.find(function (section) {
      return classifyProfileSection(section) === "profile";
    }) || candidates.find(function (section) {
      return classifyProfileSection(section) === "other";
    }) || null;
  }

  function findPhoto(teacher) {
    return (teacher.media || []).find(function (media) {
      return media.profilePhotoCandidate &&
        media.status === "downloaded" &&
        media.reviewStatus === "approved" &&
        media.localPath;
    }) || null;
  }

  function findSourceUrl(teacher) {
    if (teacher.currentFacts && teacher.currentFacts.sourceUrl) return teacher.currentFacts.sourceUrl;
    var sectionWithUrl = (teacher.sections || []).find(function (section) {
      return /^https?:\/\//.test(section.sourceUrl || "");
    });
    if (sectionWithUrl) return sectionWithUrl.sourceUrl;
    return (teacher.sourceUrls || []).find(function (url) {
      return /^https?:\/\//.test(url) && !/\.(?:jpe?g|png|gif|webp)(?:\?|$)/i.test(url);
    }) || null;
  }

  function buildTeacherProfile(teacher) {
    if (!teacher || typeof teacher !== "object") {
      throw new TypeError("A normalized teacher record is required");
    }

    var sections = teacher.sections || [];
    var outcomeSections = selectVisibleSections(sections);
    var introSection = findIntroSection(sections);
    var photo = findPhoto(teacher);

    return {
      id: teacher.id,
      name: teacher.name,
      university: teacher.collectionUniversity,
      affiliations: unique(teacher.affiliations),
      titles: unique(teacher.titles),
      roles: unique(teacher.currentFacts && teacher.currentFacts.roles
        ? teacher.currentFacts.roles
        : teacher.roles),
      degrees: unique(teacher.degrees),
      researchDirections: unique(teacher.researchDirections),
      contacts: teacher.contacts || { emails: [], phones: [], addresses: [], websites: [] },
      introSection: introSection,
      outcomeSections: outcomeSections,
      primaryOutcome: outcomeSections[0] || null,
      photo: photo,
      sourceUrl: findSourceUrl(teacher),
      sourcePath: teacher.provenance ? teacher.provenance.sourcePath : null,
      updatedAt: teacher.currentFacts ? teacher.currentFacts.asOf : null
    };
  }

  return {
    OUTCOME_DEFINITIONS: OUTCOME_DEFINITIONS,
    buildTeacherProfile: buildTeacherProfile,
    classifyProfileSection: classifyProfileSection,
    getOutcomeKeyForCommand: getOutcomeKeyForCommand,
    resolveActiveOutcomeKey: resolveActiveOutcomeKey,
    selectVisibleSections: selectVisibleSections
  };
});
