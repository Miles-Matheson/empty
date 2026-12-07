const ROLE_MARKER = /(?:党委常委|(?:副)?校长|(?:副)?院长|(?:副)?主任|(?:副)?所长|(?:副)?馆长|(?:副)?理事长|党委书记|党支部书记|书记|学科带头人|博士点负责人|团队负责人|负责人)$/;

function unique(values) {
  return values.filter((value, index, list) => value && list.indexOf(value) === index);
}

function stripMarkdown(value) {
  return String(value || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#\\]/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanRole(value) {
  return stripMarkdown(value)
    .replace(/^(?:现为|现任|担任|兼任|任)\s*/, "")
    .replace(/[。；;，,、\s]+$/g, "")
    .replace(/等$/, "")
    .trim();
}

function splitRoleValues(value) {
  return String(value || "").split(/[|，,；;]/).map(cleanRole).filter(Boolean);
}

function labeledRoles(rawText) {
  const lines = String(rawText || "").split(/\r?\n/);
  const roles = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = stripMarkdown(lines[index].replace(/^\s*-\s*/, ""));
    const inline = line.match(/^职务\s*[：:]\s*(.+)$/);
    if (inline) roles.push(...splitRoleValues(inline[1]));
    if (line !== "职务") continue;

    for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
      const candidate = stripMarkdown(lines[cursor]);
      if (!candidate) continue;
      roles.push(...splitRoleValues(candidate));
      break;
    }
  }

  return roles.filter((role) => ROLE_MARKER.test(role));
}

function proseRoles(rawText) {
  const text = stripMarkdown(rawText);
  const roles = [];

  for (const match of text.matchAll(/现(?:为|任)\s*([^。]{1,800})(?:。|$)/g)) {
    const clauses = match[1].split(/[，,；;]/).map(cleanRole).filter(Boolean);
    roles.push(...clauses.filter((role) => {
      return !/^(?:曾任|历任|原任)/.test(role) && ROLE_MARKER.test(role);
    }));
  }

  return roles;
}

function extractExplicitRoles(rawText, structuredRoles) {
  return unique([
    ...(structuredRoles || []).map(cleanRole).filter(Boolean),
    ...labeledRoles(rawText),
    ...proseRoles(rawText)
  ]);
}

module.exports = {
  extractExplicitRoles
};
