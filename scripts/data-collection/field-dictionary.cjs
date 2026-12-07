function field(type, description, options = {}) {
  return {
    type,
    nullable: options.nullable === true,
    description,
    ...(options.items ? { items: options.items } : {}),
    ...(options.source ? { source: options.source } : {})
  };
}

function buildFieldDictionary(generatedAt) {
  return {
    schemaVersion: "1.0.0",
    generatedAt,
    missingValuePolicy: "Missing source fields are null; arrays are empty only when the source explicitly yields no values.",
    identityPolicy: "Stable IDs derive from entity type, collection university, and source path; natural IDs never trigger merges.",
    entities: {
      TeacherRecord: {
        description: "A teacher assembled from lossless Markdown history and the latest official profile snapshot.",
        fields: {
          id: field("string", "Stable unique teacher ID."),
          entityType: field("literal:teacher", "Entity discriminator."),
          collectionUniversity: field("enum", "University owning the collection source, not an inferred affiliation."),
          name: field("string", "Teacher name from the source filename."),
          aliases: field("string[]", "Distinct source aliases.", { items: "string" }),
          degrees: field("string[]", "Degrees explicitly present in source text.", { items: "string" }),
          titles: field("string[]", "Professional and supervisor titles explicitly present in source text.", { items: "string" }),
          roles: field("string[]", "Explicit administrative or academic roles.", { items: "string" }),
          affiliations: field("string[]", "Explicit colleges, departments, institutes, or units.", { items: "string" }),
          contacts: field("object", "Public emails, phones, addresses, and website links."),
          researchDirections: field("string[]", "Research directions explicitly present in source text.", { items: "string" }),
          legacySections: field("LegacyTeacherSection[]", "Sections preserved from the original Markdown."),
          homepageOverview: field("HomepageOverview", "Current identity, contact, affiliation, research, link, update, and visit facts shown outside profile sections.", { nullable: true }),
          sections: field("TeacherSection[]", "All current official profile sections."),
          sourceUrls: field("string[]", "Links found in the historical source; external links are not crawled.", { items: "URL" }),
          media: field("MediaReference[]", "Fuzhou University media only; Zhejiang University is always empty."),
          attachments: field("MediaReference[]", "Allowed Fuzhou University attachments."),
          currentFacts: field("object", "Facts deterministically extracted from the current official snapshot.", { nullable: true }),
          derived: field("DerivedTag[]", "Deterministic tags with ruleId and source evidence; no subjective scores."),
          provenance: field("object", "Historical source path and SHA-256."),
          webSnapshot: field("object", "Official snapshot status, counts, timestamp, and relative path.", { nullable: true }),
          sourceRecordId: field("string", "Foreign key to the lossless raw source record.")
        }
      },
      TeacherSection: {
        description: "One official profile column or static section with audit and browser-safe representations.",
        fields: {
          id: field("string", "Original column ID or deterministic static/article ID."),
          sourceTitle: field("string", "Original section title."),
          category: field("enum", "Deterministic normalized category; unknown titles map to other."),
          rawHtml: field("string", "Unmodified section HTML kept only in canonical audit JSON."),
          rawHtmlSha256: field("sha256", "SHA-256 of rawHtml UTF-8 bytes."),
          snapshotRef: field("object", "Relative snapshot path, JSON pointer, and section hash."),
          safeHtml: field("string", "Sanitized HTML allowed in the browser bundle."),
          contentText: field("string", "Complete plain-text projection."),
          links: field("URL[]", "Resolved links found in the section; not recursively crawled."),
          sourceUrl: field("URL", "Official page or API URL."),
          fetchedAt: field("ISO-8601", "Time the containing homepage or API response was fetched."),
          modifiedAt: field("string", "Official API modification time when supplied.", { nullable: true }),
          apiMetadata: field("object", "Official API record metadata when supplied.", { nullable: true })
        }
      },
      HomepageOverview: {
        description: "The non-section summary shown on a Zhejiang University teacher homepage.",
        fields: {
          rawHtml: field("string", "Selected overview HTML after navigation, QR codes, scripts, and decorative noise are removed; kept only in canonical audit JSON."),
          rawHtmlSha256: field("sha256", "SHA-256 of rawHtml UTF-8 bytes."),
          snapshotRef: field("object", "Relative snapshot path, JSON pointer, and overview hash."),
          safeHtml: field("string", "Sanitized overview HTML allowed in the browser bundle."),
          contentText: field("string", "Complete plain-text projection of the overview."),
          fields: field("object", "Stable name, degrees, titles, affiliations, roles, phones, emails, addresses, researchDirections, updatedAt, and visitCount fields."),
          links: field("URL[]", "Resolved related links shown in the overview; not recursively crawled."),
          sourceUrl: field("URL", "Official teacher homepage URL."),
          fetchedAt: field("ISO-8601", "Time the containing homepage was fetched.")
        }
      },
      AchievementRecord: {
        description: "A technology achievement parsed from one lossless source Markdown without natural-key merging.",
        fields: {
          id: field("string", "Stable unique achievement ID."),
          entityType: field("literal:achievement", "Entity discriminator."),
          collectionUniversity: field("enum", "Collection ownership, separate from completion and collaboration units."),
          title: field("string", "Achievement title."),
          sourceUrls: field("URL[]", "Exact official Tech110 detail URL only when it is the first non-empty Markdown line; otherwise empty.", { items: "URL" }),
          fields: field("object", "Completion units, achievers, authority, type, year, dates, evaluation, registration ID, level, collaborators, and keywords. Each value keeps rawValue and deterministic splits; missing entries are null."),
          summary: field("object", "Complete raw achievement introduction.", { nullable: true }),
          sourceDetail: field("AchievementSourceDetail", "Official source access status and canonical snapshot audit reference."),
          officialDetail: field("OfficialAchievementDetail", "Browser-safe normalized official detail; null unless API code 200 supplies data.", { nullable: true }),
          derived: field("DerivedTag[]", "Deterministic tags with ruleId and evidence."),
          provenance: field("object", "Historical source path and SHA-256."),
          sourceRecordId: field("string", "Foreign key to the lossless raw source record.")
        }
      },
      AchievementSourceDetail: {
        description: "Access and audit metadata for an achievement's official page and API response.",
        fields: {
          sourceUrl: field("URL", "Official detail page URL; null when the Markdown has no source URL.", { nullable: true }),
          status: field("enum", "One of without-source-url, missing-snapshot, available, restricted, or unavailable."),
          code: field("integer|string", "Official API code or HTTP status.", { nullable: true }),
          contentAvailable: field("boolean", "True only for API code 200 with a data object."),
          collectedAt: field("ISO-8601", "Time the source page and API were collected.", { nullable: true }),
          snapshotPath: field("string", "Canonical audit snapshot path; excluded from the browser bundle.", { nullable: true }),
          pageResponse: field("object", "Page response URL, status, byte count, timestamp, and SHA-256; excluded from the browser bundle.", { nullable: true }),
          apiResponse: field("object", "API response URL, status, byte count, timestamp, and SHA-256; excluded from the browser bundle.", { nullable: true })
        }
      },
      OfficialAchievementDetail: {
        description: "Safe complete-text projection of every field returned by a successful official Tech110 API response.",
        fields: {
          sourceUrl: field("URL", "Official achievement page URL."),
          apiUrl: field("URL", "Same-origin API URL; excluded from the browser bundle."),
          title: field("string", "Official online title, kept separately from the archived title.", { nullable: true }),
          fields: field("object", "All returned keys, including known scalar fields, unit/completer/evaluation structures, and unrecognized fields; rich text is represented by safeHtml, contentText, and safe links."),
          safeHtml: field("string", "Sanitized concatenation of all rich-text fields."),
          contentText: field("string", "Complete plain-text projection of all returned fields."),
          links: field("URL[]", "Official links using only http, https, mailto, or tel; media and attachments are not downloaded.", { items: "URL" })
        }
      },
      RawSourceRecord: {
        description: "Lossless UTF-8 archive record for one Markdown file.",
        fields: {
          id: field("string", "Stable source/entity ID."),
          sourcePath: field("string", "Workspace-relative original path."),
          sourceBytes: field("integer", "Original byte length."),
          sha256: field("sha256", "Original file SHA-256."),
          rawMarkdown: field("string", "Byte-identical UTF-8 Markdown, including original CRLF and whitespace.")
        }
      }
    }
  };
}

module.exports = { buildFieldDictionary };
