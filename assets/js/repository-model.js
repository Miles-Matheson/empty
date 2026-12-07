(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.KZRepositoryModel = api;
})(typeof window !== "undefined" ? window : null, function () {
  function unique(values) {
    return (values || []).filter(function (value, index, list) {
      return value && list.indexOf(value) === index;
    });
  }

  function fieldValues(field) {
    if (!field || typeof field !== "object") return [];
    if (Array.isArray(field.values)) return field.values.filter(Boolean);
    if (field.value) return [field.value];
    if (field.rawValue) return [field.rawValue];
    return [];
  }

  function fieldValue(field) {
    return fieldValues(field)[0] || "";
  }

  function withoutUniversity(value, university) {
    if (!value || !university) return value || "";
    return value.split(university).join("").replace(/^[\s/·-]+|[\s/·-]+$/g, "");
  }

  function hasUniqueIds(records) {
    if (!Array.isArray(records) || !records.length) return false;
    const ids = records.map(function (record) {
      return record && typeof record.id === "string" ? record.id : "";
    });
    return ids.every(Boolean) && unique(ids).length === ids.length;
  }

  function validateRepository(data) {
    return Boolean(
      data
      && data.schemaVersion === "1.0.0"
      && hasUniqueIds(data.teachers)
      && hasUniqueIds(data.achievements)
    );
  }

  function teacherListItem(teacher) {
    const titles = unique(teacher.titles || []).slice(0, 2);
    const affiliation = withoutUniversity(
      (teacher.affiliations || [])[0],
      teacher.collectionUniversity
    );
    const meta = titles.concat(affiliation ? [affiliation] : []).join(" / ");
    const research = unique(teacher.researchDirections || []);
    const derived = unique((teacher.derived || []).map(function (item) { return item.value; }));

    return {
      id: teacher.id,
      title: teacher.name,
      meta,
      description: (research.length ? research : derived).join("、")
    };
  }

  function achievementListItem(achievement) {
    const fields = achievement.fields || {};
    const type = fieldValue(fields.achievementType);
    const evaluation = fieldValue(fields.evaluationForm);
    const keywords = fieldValues(fields.keywords);

    return {
      id: achievement.id,
      title: achievement.title,
      meta: unique([type, evaluation]).join(" / "),
      description: keywords.join("、"),
      status: fieldValue(fields.registrationYear)
    };
  }

  function findTeacher(data, id) {
    if (!data || !Array.isArray(data.teachers) || !id) return null;
    return data.teachers.find(function (item) { return item.id === id; }) || null;
  }

  function findAchievement(data, id) {
    if (!data || !Array.isArray(data.achievements) || !id) return null;
    return data.achievements.find(function (item) { return item.id === id; }) || null;
  }

  function relatedAchievements(data, achievement, limit) {
    if (!data || !Array.isArray(data.achievements) || !achievement) return [];
    const fields = achievement.fields || {};
    const type = fieldValue(fields.achievementType);
    const tags = unique((achievement.derived || []).map(function (item) { return item.value; }));
    const maximum = Number.isInteger(limit) && limit >= 0 ? limit : 3;

    return data.achievements.filter(function (candidate) {
      if (candidate.id === achievement.id) return false;
      const candidateType = fieldValue((candidate.fields || {}).achievementType);
      const candidateTags = (candidate.derived || []).map(function (item) { return item.value; });
      return Boolean(
        (type && candidateType === type)
        || tags.some(function (tag) { return candidateTags.indexOf(tag) !== -1; })
      );
    }).slice(0, maximum);
  }

  function searchTokens(query) {
    return String(query || "")
      .toLowerCase()
      .split(/[\s,，、/;；|]+/)
      .map(function (token) { return token.trim(); })
      .filter(Boolean);
  }

  function searchRecords(records, query, limit, getValues) {
    if (!Array.isArray(records)) return [];
    var maximum = Number.isInteger(limit) && limit >= 0 ? limit : 5;
    var source = Array.from(records);
    var tokens = searchTokens(query);
    if (!tokens.length) return source.slice(0, maximum);

    return source.map(function (record, index) {
      var text = getValues(record).filter(Boolean).join(" ").toLowerCase();
      var score = tokens.reduce(function (total, token) {
        return total + (text.indexOf(token) !== -1 ? 1 : 0);
      }, 0);
      return { record: record, score: score, index: index };
    }).filter(function (item) {
      return item.score > 0;
    }).sort(function (left, right) {
      return right.score - left.score || left.index - right.index;
    }).slice(0, maximum).map(function (item) {
      return item.record;
    });
  }

  function searchTeachers(data, query, limit) {
    if (!data || !Array.isArray(data.teachers)) return [];
    return searchRecords(data.teachers, query, limit, function (teacher) {
      var derived = (teacher && teacher.derived || []).reduce(function (values, item) {
        return values.concat(item && item.value, item && item.evidence);
      }, []);
      return [].concat(
        teacher && teacher.name,
        teacher && teacher.titles || [],
        teacher && teacher.affiliations || [],
        teacher && teacher.roles || [],
        teacher && teacher.researchDirections || [],
        derived
      );
    });
  }

  function searchAchievements(data, query, limit) {
    if (!data || !Array.isArray(data.achievements)) return [];
    return searchRecords(data.achievements, query, limit, function (achievement) {
      var fields = achievement && achievement.fields || {};
      var fieldText = Object.keys(fields).reduce(function (values, key) {
        return values.concat(fieldValues(fields[key]));
      }, []);
      var derived = (achievement && achievement.derived || []).reduce(function (values, item) {
        return values.concat(item && item.value, item && item.evidence);
      }, []);
      return [].concat(
        achievement && achievement.title,
        achievement && achievement.summary && (achievement.summary.rawValue || achievement.summary.value),
        fieldText,
        derived
      );
    });
  }

  return {
    achievementListItem,
    fieldValue,
    fieldValues,
    findAchievement,
    findTeacher,
    relatedAchievements,
    searchAchievements,
    searchTeachers,
    teacherListItem,
    validateRepository
  };
});
