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

  function validateRepository(data) {
    return Boolean(
      data
      && data.schemaVersion === "1.0.0"
      && Array.isArray(data.teachers)
      && data.teachers.length === 102
      && Array.isArray(data.achievements)
      && data.achievements.length === 219
    );
  }

  function teacherListItem(teacher) {
    const titles = unique(teacher.titles || []).slice(0, 2);
    const affiliation = (teacher.affiliations || [])[0];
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

  return {
    achievementListItem,
    fieldValue,
    fieldValues,
    findAchievement,
    findTeacher,
    relatedAchievements,
    teacherListItem,
    validateRepository
  };
});
