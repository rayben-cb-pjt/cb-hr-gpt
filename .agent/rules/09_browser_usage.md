# Browser Usage Guidelines

## Core Rule: Use Agent Browser

**ALWAYS** use the `browser_subagent` tool for any browser-related tasks, including:

- Opening the development server (`http://localhost...`)
- Verifying UI changes
- Running browser-based tests
- Reading documentation from the web

**DO NOT** use `run_command` with `start`, `open`, or `xdg-open` to launch the system default browser unless the user _explicitly_ and _specifically_ requests the "system browser" or "chrome/edge" interaction outside of the agent context.

## Rationale

The "Antigravity default agent browser" (via `browser_subagent`) allows for:

- Direct DOM access and inspection
- Automated interaction recording
- Better verification of UI states
- Self-contained execution environment

## Implementation

When you need to verify a running server:

1. Start the server (e.g., `npm run dev`)
2. Wait for the port to be ready
3. Call `browser_subagent` with the URL
