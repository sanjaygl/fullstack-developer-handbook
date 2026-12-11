import { readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const roots = ["src", "packages", "tests"];
const specPattern = /\.(?:test|spec)\.(?:[cm]?js|[cm]?ts|jsx|tsx)$/i;
const ignoredSpecs = new Set(["architecture.test.mjs"]);

async function findSpecs(directory) {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }

  const matches = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      matches.push(...(await findSpecs(path)));
    } else if (
      entry.isFile() &&
      specPattern.test(entry.name) &&
      !ignoredSpecs.has(entry.name)
    ) {
      matches.push(path);
    }
  }

  return matches;
}

const specs = [];

for (const root of roots) {
  specs.push(...(await findSpecs(root)));
}

if (specs.length === 0) {
  console.log("No unit/component/integration test specs found. Skipping Vitest.");
  process.exit(0);
}

console.log(`Found ${specs.length} test spec(s). Running Vitest...`);

const result = spawnSync("pnpm", ["exec", "vitest", "run"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.error) {
  console.error("Unable to start Vitest. Add Vitest as a devDependency before adding test specs.");
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
