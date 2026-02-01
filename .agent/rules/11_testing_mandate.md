# Testing Mandate

## 1. Logic Changes = Mandatory Unit Tests

**Rule**: If you modify any business logic (functions, hooks, utilities), you **MUST** run relevant unit tests (`npm run test`).

- If tests fail, **DO NOT** proceed until they pass.
- If no tests exist for the logic, **CREATE** a new test case before finishing the task.

## 2. UI Changes = Mandatory Browser Verification

**Rule**: If you modify any React component or CSS:

1.  Launch the browser via `browser_subagent`.
2.  Navigate to the affected page.
3.  Verify the visual change matches the requirement.
4.  (Optional) Create a Screenshot artifact if the change is significant.

## 3. "Fixing" Tests

**Rule**: Never just "delete" or "comment out" a failing test to make the build pass.

- Understand _why_ it failed.
- Fix the code, or update the test if the requirements have legitimately changed.
