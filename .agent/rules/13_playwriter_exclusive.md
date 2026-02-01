# Playwriter MCP Exclusivity

## 1. Mandate

**ALWAYS** use **Playwriter MCP** (`playwriter`) for any browser automation, recording, or E2E test generation tasks.

**NEVER** use or install the standard `playwright-mcp` unless explicitly instructed by the user to "bypass Playwriter".

## 2. Configuration Check

Ensure `mcp_config.json` contains _only_ the `playwriter` server config:

```json
"playwriter": {
  "command": "npx",
  "args": ["-y", "playwriter"],
  "env": {
    "PLAYWRITER_AUTO_ENABLE": "1"
  }
}
```

## 3. Rationale

- **Playwriter** provides superior recording and test code generation capabilities (TDD support).
- Standard Playwright MCP lacks these recording features.
- Mixing both causes tool conflict and confusion.
