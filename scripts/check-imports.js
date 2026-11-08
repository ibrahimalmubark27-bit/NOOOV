#!/usr/bin/env node
/**
 * Audit every module specifier in the project against the real filesystem,
 * comparing each path segment case-sensitively. Catches the class of error
 * that only appears on Vercel/Linux (case-sensitive) builds:
 *   Module not found: Can't resolve '@/components/Photo'
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src");
const EXTS = [".ts", ".tsx", ".d.ts", ".js", ".jsx", ".json", ".css", ".svg"];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** Return the real path if every segment matches exactly (case-sensitive), else null. */
function realCasePath(target) {
  const rel = path.relative(ROOT, target);
  if (rel.startsWith("..")) return null;
  let current = ROOT;
  for (const segment of rel.split(path.sep)) {
    if (!segment) continue;
    let entries;
    try {
      entries = fs.readdirSync(current);
    } catch {
      return null;
    }
    const actual = entries.find((name) => name === segment);
    if (!actual) {
      // Only a genuine letter-case difference counts; a different extension is
      // simply "this candidate does not exist".
      const near = entries.find((name) => name.toLowerCase() === segment.toLowerCase());
      if (!near) return null;
      return { mismatch: true, actual: path.join(current, near) };
    }
    current = path.join(current, actual);
  }
  return fs.existsSync(current) ? { mismatch: false, actual: current } : null;
}

function resolveSpecifier(spec, fromFile) {
  if (spec.startsWith("@/")) return path.join(SRC, spec.slice(2));
  if (spec.startsWith(".")) return path.resolve(path.dirname(fromFile), spec);
  if (spec.startsWith("/")) return path.join(ROOT, spec);
  return null; // bare package specifier
}

const files = walk(SRC).filter((file) => /\.(ts|tsx)$/.test(file));
const problems = [];
const externals = new Set();

for (const file of files) {
  const code = fs.readFileSync(file, "utf8");
  const specifiers = new Set();

  const patterns = [
    /\bimport\s+(?:type\s+)?(?:[\s\S]*?)\s*from\s*["']([^"']+)["']/g,
    /\bimport\s*["']([^"']+)["']/g,
    /\bexport\s+(?:type\s+)?(?:\*|\{[\s\S]*?\})\s*from\s*["']([^"']+)["']/g,
    /\bimport\(\s*["']([^"']+)["']\s*\)/g,
    /\brequire\(\s*["']([^"']+)["']\s*\)/g,
  ];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(code))) specifiers.add(match[1]);
  }

  for (const spec of specifiers) {
    const base = resolveSpecifier(spec, file);
    if (!base) {
      externals.add(spec.split("/")[0].startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      continue;
    }
    const candidates = [
      ...EXTS.map((ext) => base + ext),
      ...EXTS.map((ext) => path.join(base, `index${ext}`)),
      base,
    ];
    let found = null;
    let mismatch = null;
    for (const candidate of candidates) {
      const result = realCasePath(candidate);
      if (!result) continue;
      if (result.mismatch) {
        mismatch = mismatch ?? { spec, candidate, actual: result.actual };
        continue;
      }
      found = result.actual;
      break;
    }
    if (!found) {
      problems.push({
        type: mismatch ? "CASE MISMATCH" : "MODULE NOT FOUND",
        file: path.relative(ROOT, file),
        spec,
        expected: mismatch ? path.relative(ROOT, mismatch.actual) : null,
      });
    }
  }
}

/* ── Public asset references (/images/...) must match case exactly too ── */
const publicDir = path.join(ROOT, "public");
const assetProblems = [];
for (const file of files) {
  const code = fs.readFileSync(file, "utf8");
  const assetPattern = /["'`](\/[\w./-]+\.(?:jpg|jpeg|png|webp|svg|gif|ico|woff2?))["'`]/g;
  let match;
  while ((match = assetPattern.exec(code))) {
    const target = path.join(publicDir, match[1]);
    const result = realCasePath(target);
    if (!result || result.mismatch) {
      assetProblems.push({
        file: path.relative(ROOT, file),
        ref: match[1],
        actual: result?.actual ? path.relative(publicDir, result.actual) : null,
      });
    }
  }
}

/* ── Two files whose names differ only by case break Windows/macOS checkouts ── */
const collisions = [];
for (const dir of new Set(files.map((file) => path.dirname(file)))) {
  const seen = new Map();
  for (const name of fs.readdirSync(dir)) {
    const key = name.toLowerCase();
    if (seen.has(key)) collisions.push(`${path.relative(ROOT, dir)}: ${seen.get(key)} vs ${name}`);
    seen.set(key, name);
  }
}

console.log(`Scanned ${files.length} source files.`);
const missingDeps = [...externals].filter((dep) => {
  if (!dep) return false;
  if (dep.startsWith("next") || dep.startsWith("react") || dep.startsWith("node:")) return false;
  return !fs.existsSync(path.join(ROOT, "node_modules", dep));
});
console.log("External packages used:", [...externals].sort().join(", "));

if (problems.length === 0) {
  console.log("\n✅ All module specifiers resolve to files with exactly matching case.");
} else {
  console.log(`\n❌ ${problems.length} problem(s):`);
  for (const problem of problems) {
    console.log(`- [${problem.type}] ${problem.file} → "${problem.spec}"${problem.expected ? ` (real: ${problem.expected})` : ""}`);
  }
}

if (assetProblems.length === 0) {
  console.log("✅ All /public asset references match real files.");
} else {
  console.log(`\n❌ ${assetProblems.length} public asset reference(s) with wrong case or missing:`);
  for (const problem of assetProblems) {
    console.log(`- ${problem.file} → "${problem.ref}"${problem.actual ? ` (real: ${problem.actual})` : " (missing)"}`);
  }
}

if (collisions.length === 0) {
  console.log("✅ No filenames differ only by letter case.");
} else {
  console.log(`\n❌ Case-only filename collisions: ${collisions.join(" | ")}`);
}

if (missingDeps.length > 0) {
  console.log(`\n⚠️  Packages referenced but not installed: ${missingDeps.join(", ")}`);
}

const failed =
  problems.length > 0 || assetProblems.length > 0 || collisions.length > 0 || missingDeps.length > 0;
process.exit(failed ? 1 : 0);
