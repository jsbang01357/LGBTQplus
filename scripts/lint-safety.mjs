import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const ignoredDirs = new Set([".git", ".next", "coverage", "dist", "node_modules"]);
const extensions = new Set([
  ".css",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
  ".yaml",
  ".yml"
]);

const forbiddenPatterns = [
  {
    label: "Korean resident registration number-like pattern",
    pattern: /\b\d{6}-[1-4]\d{6}\b/
  },
  {
    label: "Korean mobile phone number-like pattern",
    pattern: /\b01[016789]-\d{3,4}-\d{4}\b/
  },
  {
    label: "International phone number-like pattern",
    pattern: /\+\d{1,3}[-\s]\d{2,4}[-\s]\d{3,4}[-\s]\d{4}\b/
  },
  {
    label: "Patient ID-like sample",
    pattern: /\b(?:patient|pt|pid)[_-]?\d{4,}\b/i
  }
];

function hasAllowedExtension(filePath) {
  return [...extensions].some((extension) => filePath.endsWith(extension));
}

function collectFiles(directory) {
  const entries = readdirSync(directory);
  const files = [];

  for (const entry of entries) {
    const fullPath = join(directory, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      if (!ignoredDirs.has(entry)) {
        files.push(...collectFiles(fullPath));
      }
      continue;
    }

    if (stats.isFile() && hasAllowedExtension(fullPath)) {
      files.push(fullPath);
    }
  }

  return files;
}

const findings = [];

for (const filePath of collectFiles(root)) {
  const text = readFileSync(filePath, "utf8");
  const pathFromRoot = relative(root, filePath);

  for (const { label, pattern } of forbiddenPatterns) {
    if (pattern.test(text)) {
      findings.push(`${pathFromRoot}: ${label}`);
    }
  }
}

if (findings.length > 0) {
  console.error("Safety lint failed. Remove realistic personal identifier samples:");
  for (const finding of findings) {
    console.error(`- ${finding}`);
  }
  process.exit(1);
}

console.log("Safety lint passed: no realistic identifier samples found.");
