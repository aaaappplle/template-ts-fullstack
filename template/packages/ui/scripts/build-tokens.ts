// Turns tokens/tokens.json (W3C Design Tokens format) into src/tokens.css.
// Run with no arguments to write the file, or with --check to fail when it is out of date.
import { readFileSync, writeFileSync } from "node:fs";

const source = new URL("../tokens/tokens.json", import.meta.url);
const target = new URL("../src/tokens.css", import.meta.url);

type TokenTree = { [key: string]: unknown };

function isToken(node: unknown): node is { $value: unknown } {
  return typeof node === "object" && node !== null && "$value" in node;
}

function collect(tree: TokenTree, path: string[] = [], out = new Map<string, unknown>()) {
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith("$")) continue;
    const next = [...path, key];
    if (isToken(node)) out.set(next.join("."), node.$value);
    else if (typeof node === "object" && node !== null) collect(node as TokenTree, next, out);
  }
  return out;
}

function quoteFamily(name: string): string {
  return /^[a-z-]+$/i.test(name) ? name : `"${name}"`;
}

function toCss(value: unknown, tokens: Map<string, unknown>, path: string): string {
  if (typeof value === "string") {
    const alias = /^\{(.+)\}$/.exec(value);
    if (alias?.[1]) {
      if (!tokens.has(alias[1])) throw new Error(`${path}: unknown alias {${alias[1]}}`);
      return `var(--${alias[1].replaceAll(".", "-")})`;
    }
    return value;
  }
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map((part) => quoteFamily(String(part))).join(", ");
  if (typeof value === "object" && value !== null) {
    if ("hex" in value && typeof value.hex === "string") return value.hex;
    if ("value" in value && "unit" in value) return `${String(value.value)}${String(value.unit)}`;
  }
  throw new Error(`${path}: unsupported token value ${JSON.stringify(value)}`);
}

const tokens = collect(JSON.parse(readFileSync(source, "utf8")) as TokenTree);
const lines = [...tokens].map(
  ([path, value]) => `  --${path.replaceAll(".", "-")}: ${toCss(value, tokens, path)};`,
);
const css = `/* Generated from tokens/tokens.json by scripts/build-tokens.ts. Do not edit. */\n:root {\n${lines.join("\n")}\n}\n`;

if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== css) {
    console.error("src/tokens.css is out of date. Run: pnpm --filter @app/ui tokens:build");
    process.exit(1);
  }
} else {
  writeFileSync(target, css);
}
