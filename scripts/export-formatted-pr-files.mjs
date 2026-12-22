import { readFileSync } from "node:fs";

const files = [
  "src/components/analysis-data-import.tsx",
  "src/tools/cvr-drop-analysis/workspace.tsx",
  "src/tools/search-gap-analyzer/workspace.tsx",
  "tests/e2e/tool-directory-and-drop.spec.ts",
];

for (const file of files) {
  const encoded = readFileSync(file).toString("base64");
  console.log(`FORMAT_EXPORT_BEGIN:${file}`);
  for (let i = 0; i < encoded.length; i += 3000) {
    console.log(`FORMAT_EXPORT_CHUNK:${encoded.slice(i, i + 3000)}`);
  }
  console.log(`FORMAT_EXPORT_END:${file}`);
}
