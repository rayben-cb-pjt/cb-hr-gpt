# Orchestrator (Claude + Gemini)

This script sends the same prompt to Claude and Gemini, then merges their
responses into a single report.

## Setup

Add these to `.env.local` (recommended) or export in your shell:

```
ORCH_ANTHROPIC_API_KEY=your-anthropic-key
ORCH_GEMINI_API_KEY=your-gemini-key
ORCH_ANTHROPIC_MODEL=claude-3-5-sonnet-latest
ORCH_GEMINI_MODEL=gemini-1.5-pro

# Optional overrides
ORCH_TEMPERATURE=0.2
ORCH_MAX_TOKENS=1200
ORCH_TIMEOUT_MS=60000
```

## Usage

```
node tools/orchestrator/orchestrate.mjs --prompt "Describe the change request"
```

From a file:

```
node tools/orchestrator/orchestrate.mjs --file docs/request.md
```

From stdin:

```
echo "Summarize these changes" | node tools/orchestrator/orchestrate.mjs
```

JSON output:

```
node tools/orchestrator/orchestrate.mjs --prompt "..." --format json
```

## Output format

The merged report always includes:

- CHANGE SUMMARY
- RISKS
- TESTS
- QUESTIONS

Each bullet is tagged as `Claude:` or `Gemini:` so disagreements are visible.
