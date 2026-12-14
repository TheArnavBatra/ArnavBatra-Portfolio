import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DOCS_DIR = join(process.cwd(), "docs");
const GUARDRAILS = "05-guardrails.md";

const stripComments = (md) => md.replace(/<!--[\s\S]*?-->/g, "").trim();

// Guardrails first, then the rest in filename order. Built once per instance
// and never changes, so the cached prefix stays byte-identical across requests.
function buildSystemPrompt() {
  const files = readdirSync(DOCS_DIR).filter((f) => f.endsWith(".md")).sort();
  const ordered = [GUARDRAILS, ...files.filter((f) => f !== GUARDRAILS)];
  const sections = ordered.map((f) => {
    const body = stripComments(readFileSync(join(DOCS_DIR, f), "utf8"));
    return `<document name="${f}">\n${body}\n</document>`;
  });
  return sections.join("\n\n");
}

export const SYSTEM_PROMPT = buildSystemPrompt();
