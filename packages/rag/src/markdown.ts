import type { InquiryCategory, KnowledgeDocument, LanguageCode } from "@gac-center-ai/shared";

export type MarkdownKnowledgeDocumentOptions = {
  readonly idPrefix?: string;
  readonly sourcePath?: string;
  readonly approvedForDemo?: boolean;
};

type ParsedFrontmatter = {
  readonly [key: string]: string | readonly string[] | undefined;
};

const categoryMap: Readonly<Record<string, InquiryCategory>> = {
  access_to_care: "international_patient",
  gender_affirming_surgery: "surgery_preparation",
  hormone_therapy: "gaht_general",
  postoperative_care: "postoperative_care",
  preoperative_care: "surgery_preparation",
  preventive_care_rehabilitation: "postoperative_care"
};

export function parseMarkdownKnowledgeDocument(
  markdown: string,
  options: MarkdownKnowledgeDocumentOptions = {}
): KnowledgeDocument {
  const { frontmatter, body } = splitFrontmatter(markdown);
  const title = asString(frontmatter.title) ?? extractTitle(body) ?? "Untitled knowledge document";
  const topicId = asString(frontmatter.topic_id) ?? slugify(title);
  const language = parseLanguage(asString(frontmatter.language), body);
  const externalCategory = asString(frontmatter.category);
  const sections = parseSections(body);
  const sourceLabel = buildSourceLabel(frontmatter, options.sourcePath);

  const baseDocument: KnowledgeDocument = {
    id: [options.idPrefix, topicId].filter(Boolean).join(":"),
    language,
    title,
    category: mapExternalCategory(externalCategory),
    sections,
    approvedForDemo: options.approvedForDemo ?? false
  };
  const updatedAt = asString(frontmatter.last_verified);

  return {
    ...baseDocument,
    ...(sourceLabel === undefined ? {} : { sourceLabel }),
    ...(updatedAt === undefined ? {} : { updatedAt })
  };
}

export function mapExternalCategory(category: string | undefined): InquiryCategory {
  if (category === undefined) {
    return "unknown";
  }

  return categoryMap[category] ?? "unknown";
}

function splitFrontmatter(markdown: string): {
  readonly frontmatter: ParsedFrontmatter;
  readonly body: string;
} {
  const trimmed = markdown.trim();

  if (!trimmed.startsWith("---")) {
    return {
      frontmatter: {},
      body: trimmed
    };
  }

  const closingIndex = trimmed.indexOf("\n---", 3);
  if (closingIndex === -1) {
    return {
      frontmatter: {},
      body: trimmed
    };
  }

  const rawFrontmatter = trimmed.slice(3, closingIndex).trim();
  const body = trimmed.slice(closingIndex + 4).trim();

  return {
    frontmatter: parseSimpleYaml(rawFrontmatter),
    body
  };
}

function parseSimpleYaml(raw: string): ParsedFrontmatter {
  const values: Record<string, string | string[]> = {};
  const lines = raw.split(/\r?\n/);
  let activeListKey: string | undefined;

  for (const line of lines) {
    const listMatch = line.match(/^\s*-\s*(.+)$/);
    if (listMatch && activeListKey !== undefined) {
      const current = values[activeListKey];
      values[activeListKey] = [...(Array.isArray(current) ? current : []), unquote(listMatch[1] ?? "")];
      continue;
    }

    const keyValueMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!keyValueMatch) {
      activeListKey = undefined;
      continue;
    }

    const [, key, rawValue] = keyValueMatch;
    if (key === undefined || rawValue === undefined) {
      activeListKey = undefined;
      continue;
    }

    if (rawValue.trim().length === 0) {
      values[key] = [];
      activeListKey = key;
    } else {
      values[key] = unquote(rawValue);
      activeListKey = undefined;
    }
  }

  return values;
}

function parseSections(body: string): KnowledgeDocument["sections"] {
  const withoutTopTitle = body.replace(/^#\s+.+(?:\r?\n)+/, "").trim();
  const headingPattern = /^##\s+(.+)$/gm;
  const headings = [...withoutTopTitle.matchAll(headingPattern)];

  if (headings.length === 0) {
    return [
      {
        id: "overview",
        heading: "Overview",
        body: withoutTopTitle
      }
    ];
  }

  return headings.map((headingMatch, index) => {
    const heading = headingMatch[1]?.trim() ?? `Section ${index + 1}`;
    const bodyStart = (headingMatch.index ?? 0) + headingMatch[0].length;
    const nextHeading = headings[index + 1];
    const bodyEnd = nextHeading?.index ?? withoutTopTitle.length;
    const sectionBody = withoutTopTitle.slice(bodyStart, bodyEnd).trim();

    return {
      id: slugify(heading),
      heading,
      body: sectionBody
    };
  });
}

function buildSourceLabel(frontmatter: ParsedFrontmatter, sourcePath: string | undefined): string | undefined {
  const sources = frontmatter.sources;
  if (Array.isArray(sources) && sources.length > 0) {
    return sourcePath === undefined ? sources.join("; ") : `${sourcePath}; ${sources.join("; ")}`;
  }

  return sourcePath;
}

function parseLanguage(language: string | undefined, body: string): LanguageCode {
  if (language === "ko" || language === "en") {
    return language;
  }

  return /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(body) ? "ko" : "en";
}

function extractTitle(body: string): string | undefined {
  return body.match(/^#\s+(.+)$/m)?.[1]?.trim();
}

function asString(value: string | readonly string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function unquote(value: string): string {
  return value.trim().replace(/^["']|["']$/g, "");
}

function slugify(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9ㄱ-ㅎㅏ-ㅣ가-힣]+/gi, "-")
    .replace(/^-+|-+$/g, "");

  return slug.length > 0 ? slug : "section";
}
