import { readFile, readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
const locales = ["en", "tr"];
const messages = Object.fromEntries(
  await Promise.all(
    locales.map(async (locale) => [
      locale,
      JSON.parse(
        await readFile(new URL("../src/messages/" + locale + ".json", import.meta.url), "utf8"),
      ),
    ]),
  ),
);
const flatten = (value, prefix = "") =>
  Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? prefix + "." + key : key;
    return child && typeof child === "object" && !Array.isArray(child)
      ? flatten(child, path)
      : [path];
  });
const reference = new Set(flatten(messages.en)),
  errors = [];
for (const locale of locales.slice(1)) {
  const keys = new Set(flatten(messages[locale]));
  for (const key of reference) if (!keys.has(key)) errors.push(locale + ".json is missing " + key);
  for (const key of keys)
    if (!reference.has(key)) errors.push(locale + ".json has an extra key " + key);
}
const componentRoot = fileURLToPath(new URL("../src/components", import.meta.url));
const legacyInlineDictionaryFiles = new Set([
  "text-tool-workspace.tsx",
  "pdf-advanced-workspace.tsx",
  "pdf-tool-workspace.tsx",
  "financial-calculators-workspace.tsx",
  "qr-scanner-workspace.tsx",
]);
const collectComponentFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? collectComponentFiles(path) : [path];
    }),
  );
  return nested.flat().filter((path) => /\\.tsx?$/.test(path));
};
const componentFiles = await collectComponentFiles(componentRoot);
const inlineDictionaryPattern = /\\bconst\\s+(?:words|copy|text)\\s*=\\s*\\{\\s*en\\s*:\\s*\\{/;
const legacyInlineDictionaries = [];
for (const file of componentFiles) {
  const source = await readFile(file, "utf8");
  if (!inlineDictionaryPattern.test(source)) continue;
  const path = relative(componentRoot, file).split(sep).join("/");
  if (legacyInlineDictionaryFiles.has(path)) {
    legacyInlineDictionaries.push(path);
  } else {
    errors.push("Inline locale dictionary found in " + path + "; move it to src/messages.");
  }
}
if (errors.length) {
  for (const error of errors) process.stderr.write("FAIL: " + error + "\n");
  process.exitCode = 1;
} else process.stdout.write("Translation keys are aligned across: " + locales.join(", ") + ".\n");
