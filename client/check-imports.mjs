import fs from "fs";
import path from "path";

// is every part of this path spelled with the exact capitals on disk?
const exactExists = (full) => {
  const parts = path.resolve(full).split(path.sep);
  let current = parts[0] + path.sep;
  for (const part of parts.slice(1)) {
    if (!fs.readdirSync(current).includes(part)) return false;
    current = path.join(current, part);
  }
  return true;
};

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });

const importPattern = /(?:from\s+|import\s+)["'](\.[^"']+)["']/g;
const problems = [];

for (const file of walk("src").filter((f) => /\.(js|jsx)$/.test(f))) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(importPattern)) {
    const spec = match[1].split("?")[0];
    const base = path.resolve(path.dirname(file), spec);
    const candidates = [
      base,
      `${base}.js`,
      `${base}.jsx`,
      `${base}.json`,
      `${base}.css`,
      path.join(base, "index.js"),
      path.join(base, "index.jsx"),
    ];

    let found = false;
    let mismatch = null;
    for (const c of candidates) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) {
        if (exactExists(c)) {
          found = true;
          break;
        }
        mismatch = c;
      }
    }
    if (!found && mismatch) {
      problems.push(
        `${file}\n   imports "${spec}"\n   but the real file is ${path.relative(".", mismatch)}`
      );
    }
  }
}

console.log(problems.length ? problems.join("\n\n") : "No capital-letter problems found.");