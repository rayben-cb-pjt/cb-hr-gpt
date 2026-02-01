#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { stdin, argv, env, exit } from "node:process";

const DEFAULT_SYSTEM_PROMPT = [
  "You are one of two collaborating agents.",
  "Return a concise response with four sections using these exact headings:",
  "CHANGE SUMMARY, RISKS, TESTS, QUESTIONS.",
  "Use bullet points under each section.",
  "If a section has no items, write a single bullet: (none).",
].join("\n");

const ENV_KEYS = {
  anthropicKey: "ORCH_ANTHROPIC_API_KEY",
  anthropicModel: "ORCH_ANTHROPIC_MODEL",
  geminiKey: "ORCH_GEMINI_API_KEY",
  geminiModel: "ORCH_GEMINI_MODEL",
  temperature: "ORCH_TEMPERATURE",
  maxTokens: "ORCH_MAX_TOKENS",
  timeoutMs: "ORCH_TIMEOUT_MS",
};

const DEFAULTS = {
  anthropicModel: "claude-3-5-sonnet-latest",
  geminiModel: "gemini-1.5-pro",
  temperature: 0.2,
  maxTokens: 1200,
  timeoutMs: 60000,
};

function parseArgs(rawArgs) {
  const args = {
    promptParts: [],
    files: [],
    system: null,
    format: "md",
    maxTokens: null,
    temperature: null,
    timeoutMs: null,
    help: false,
  };

  for (let i = 0; i < rawArgs.length; i += 1) {
    const arg = rawArgs[i];
    if (arg === "--prompt" || arg === "-p") {
      args.promptParts.push(rawArgs[i + 1] ?? "");
      i += 1;
      continue;
    }
    if (arg === "--file" || arg === "-f") {
      args.files.push(rawArgs[i + 1]);
      i += 1;
      continue;
    }
    if (arg === "--system") {
      args.system = rawArgs[i + 1] ?? "";
      i += 1;
      continue;
    }
    if (arg === "--format") {
      args.format = (rawArgs[i + 1] ?? "md").toLowerCase();
      i += 1;
      continue;
    }
    if (arg === "--max-tokens") {
      args.maxTokens = Number(rawArgs[i + 1]);
      i += 1;
      continue;
    }
    if (arg === "--temperature") {
      args.temperature = Number(rawArgs[i + 1]);
      i += 1;
      continue;
    }
    if (arg === "--timeout-ms") {
      args.timeoutMs = Number(rawArgs[i + 1]);
      i += 1;
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      args.help = true;
      continue;
    }
    args.promptParts.push(arg);
  }

  return args;
}

function printHelp() {
  const lines = [
    "Usage:",
    "  node tools/orchestrator/orchestrate.mjs --prompt \"...\"",
    "  node tools/orchestrator/orchestrate.mjs --file path/to/prompt.md",
    "  echo \"...\" | node tools/orchestrator/orchestrate.mjs",
    "",
    "Options:",
    "  --prompt, -p       Prompt text (can be repeated).",
    "  --file, -f         File path to append to the prompt.",
    "  --system           Override system prompt.",
    "  --format           Output format: md (default) or json.",
    "  --max-tokens       Override max tokens.",
    "  --temperature      Override temperature.",
    "  --timeout-ms       Override timeout in ms.",
  ];
  console.log(lines.join("\n"));
}

function loadEnvFile(path) {
  return readFile(path, "utf8")
    .then((content) => {
      const lines = content.split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) {
          continue;
        }
        const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
        if (!match) {
          continue;
        }
        const key = match[1];
        if (env[key] !== undefined) {
          continue;
        }
        let value = match[2];
        if (
          (value.startsWith("\"") && value.endsWith("\"")) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        env[key] = value;
      }
    })
    .catch(() => {});
}

async function loadEnv() {
  await loadEnvFile(".env.local");
  await loadEnvFile(".env");
}

function resolveNumber(value, fallback) {
  if (Number.isFinite(value)) {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

async function readStdin() {
  if (stdin.isTTY) {
    return "";
  }
  return new Promise((resolve, reject) => {
    let data = "";
    stdin.setEncoding("utf8");
    stdin.on("data", (chunk) => {
      data += chunk;
    });
    stdin.on("end", () => resolve(data));
    stdin.on("error", reject);
  });
}

function ensureKeys(keys) {
  const missing = keys.filter((key) => !env[key] || env[key].trim() === "");
  if (missing.length > 0) {
    console.error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
    console.error(
      "Set them in your shell or .env.local. See tools/orchestrator/README.md."
    );
    return false;
  }
  return true;
}

function createAbortController(timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  return { controller, timeout };
}

async function callAnthropic({
  apiKey,
  model,
  system,
  prompt,
  maxTokens,
  temperature,
  timeoutMs,
}) {
  const { controller, timeout } = createAbortController(timeoutMs);
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        temperature,
        system,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error?.message || response.statusText;
      throw new Error(`Anthropic error: ${message}`);
    }
    const text = (data?.content || [])
      .map((part) => part?.text)
      .filter(Boolean)
      .join("\n");

    return {
      model,
      text: text.trim(),
      usage: data?.usage ?? null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function callGemini({
  apiKey,
  model,
  system,
  prompt,
  maxTokens,
  temperature,
  timeoutMs,
}) {
  const { controller, timeout } = createAbortController(timeoutMs);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: system
            ? { parts: [{ text: system }] }
            : undefined,
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature,
            maxOutputTokens: maxTokens,
          },
        }),
        signal: controller.signal,
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error?.message || response.statusText;
      throw new Error(`Gemini error: ${message}`);
    }

    const text = (data?.candidates?.[0]?.content?.parts || [])
      .map((part) => part?.text)
      .filter(Boolean)
      .join("\n");

    return {
      model,
      text: text.trim(),
      usage: data?.usageMetadata ?? null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

const SECTION_ALIASES = [
  { key: "CHANGE SUMMARY", labels: ["CHANGE SUMMARY", "SUMMARY", "CHANGES"] },
  { key: "RISKS", labels: ["RISKS", "RISK"] },
  { key: "TESTS", labels: ["TESTS", "TESTING", "VERIFY", "VERIFICATION"] },
  { key: "QUESTIONS", labels: ["QUESTIONS", "QUESTION", "OPEN QUESTIONS"] },
];

function detectSection(line) {
  const cleaned = line
    .trim()
    .replace(/^#+\s*/, "")
    .replace(/[:\s]+$/, "")
    .toUpperCase();
  for (const section of SECTION_ALIASES) {
    if (section.labels.includes(cleaned)) {
      return section.key;
    }
  }
  return null;
}

function extractSections(text) {
  const sections = {
    "CHANGE SUMMARY": [],
    RISKS: [],
    TESTS: [],
    QUESTIONS: [],
  };
  let current = null;
  const lines = text.split(/\r?\n/);
  let foundHeading = false;

  for (const line of lines) {
    const heading = detectSection(line);
    if (heading) {
      current = heading;
      foundHeading = true;
      continue;
    }
    if (!current) {
      continue;
    }
    const cleaned = line.replace(/^\s*[-*]\s+/, "").trim();
    if (!cleaned) {
      continue;
    }
    sections[current].push(cleaned);
  }

  if (!foundHeading) {
    const fallback = text.trim();
    if (fallback) {
      sections["CHANGE SUMMARY"].push(fallback);
    }
  }

  return sections;
}

function dedupe(items) {
  const seen = new Set();
  const result = [];
  for (const item of items) {
    const key = item.trim().toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(item);
  }
  return result;
}

function mergeSections(claude, gemini) {
  const merged = {
    "CHANGE SUMMARY": [],
    RISKS: [],
    TESTS: [],
    QUESTIONS: [],
  };
  for (const key of Object.keys(merged)) {
    const claudeItems = dedupe(claude[key] ?? []);
    const geminiItems = dedupe(gemini[key] ?? []);
    merged[key] = [
      ...claudeItems.map((item) => `Claude: ${item}`),
      ...geminiItems.map((item) => `Gemini: ${item}`),
    ];
  }
  return merged;
}

function formatMarkdown({
  meta,
  claudeText,
  geminiText,
  merged,
  errors,
}) {
  const lines = [];
  lines.push("# Orchestrator Report");
  lines.push("");
  lines.push("## Models");
  lines.push(`- Claude: ${meta.claudeModel}`);
  lines.push(`- Gemini: ${meta.geminiModel}`);
  lines.push("");

  if (errors.length > 0) {
    lines.push("## Errors");
    for (const err of errors) {
      lines.push(`- ${err}`);
    }
    lines.push("");
  }

  lines.push("## Merged");
  for (const [section, items] of Object.entries(merged)) {
    lines.push(`### ${section}`);
    if (items.length === 0) {
      lines.push("- (none)");
    } else {
      for (const item of items) {
        lines.push(`- ${item}`);
      }
    }
    lines.push("");
  }

  lines.push("## Claude");
  lines.push(claudeText ? claudeText : "(no output)");
  lines.push("");

  lines.push("## Gemini");
  lines.push(geminiText ? geminiText : "(no output)");
  lines.push("");

  return lines.join("\n");
}

async function main() {
  const args = parseArgs(argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  await loadEnv();

  const anthropicKey = env[ENV_KEYS.anthropicKey];
  const geminiKey = env[ENV_KEYS.geminiKey];
  const anthropicModel =
    env[ENV_KEYS.anthropicModel] || DEFAULTS.anthropicModel;
  const geminiModel = env[ENV_KEYS.geminiModel] || DEFAULTS.geminiModel;
  const temperature = resolveNumber(
    args.temperature ?? env[ENV_KEYS.temperature],
    DEFAULTS.temperature
  );
  const maxTokens = resolveNumber(
    args.maxTokens ?? env[ENV_KEYS.maxTokens],
    DEFAULTS.maxTokens
  );
  const timeoutMs = resolveNumber(
    args.timeoutMs ?? env[ENV_KEYS.timeoutMs],
    DEFAULTS.timeoutMs
  );

  if (!ensureKeys([ENV_KEYS.anthropicKey, ENV_KEYS.geminiKey])) {
    exit(1);
  }

  const promptParts = [];
  if (args.promptParts.length > 0) {
    promptParts.push(args.promptParts.join(" "));
  }
  for (const file of args.files) {
    if (!file) {
      continue;
    }
    const content = await readFile(file, "utf8");
    if (content.trim()) {
      promptParts.push(content.trim());
    }
  }
  if (promptParts.length === 0) {
    const stdinContent = await readStdin();
    if (stdinContent.trim()) {
      promptParts.push(stdinContent.trim());
    }
  }

  const prompt = promptParts.join("\n\n").trim();
  if (!prompt) {
    printHelp();
    exit(1);
  }

  const system = args.system ?? DEFAULT_SYSTEM_PROMPT;

  console.error("Calling Claude...");
  console.error("Calling Gemini...");

  const startedAt = Date.now();
  const [claudeResult, geminiResult] = await Promise.allSettled([
    callAnthropic({
      apiKey: anthropicKey,
      model: anthropicModel,
      system,
      prompt,
      maxTokens,
      temperature,
      timeoutMs,
    }),
    callGemini({
      apiKey: geminiKey,
      model: geminiModel,
      system,
      prompt,
      maxTokens,
      temperature,
      timeoutMs,
    }),
  ]);

  const errors = [];
  const claudeText =
    claudeResult.status === "fulfilled" ? claudeResult.value.text : "";
  const geminiText =
    geminiResult.status === "fulfilled" ? geminiResult.value.text : "";

  if (claudeResult.status === "rejected") {
    errors.push(claudeResult.reason?.message || String(claudeResult.reason));
  }
  if (geminiResult.status === "rejected") {
    errors.push(geminiResult.reason?.message || String(geminiResult.reason));
  }

  const merged = mergeSections(
    extractSections(claudeText),
    extractSections(geminiText)
  );

  const meta = {
    claudeModel: anthropicModel,
    geminiModel: geminiModel,
    durationMs: Date.now() - startedAt,
  };

  if (args.format === "json") {
    const payload = {
      meta,
      merged,
      errors,
      claude: {
        raw: claudeText,
      },
      gemini: {
        raw: geminiText,
      },
    };
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(
      formatMarkdown({
        meta,
        claudeText,
        geminiText,
        merged,
        errors,
      })
    );
  }

  if (errors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error?.message || error);
  exit(1);
});
