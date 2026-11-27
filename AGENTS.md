# Agent development rules

- Keep descriptions brief. Write AGENTS.md and all agent-facing files in concise English.
- Use only straight quotes (`"` and `'`) and the ASCII hyphen (`-`) for quotes and dashes in authored text. Preserve exact literals and required syntax.
- Write clear, testable code. Prefer explicit inputs, injectable dependencies, and simple control flow.
- Add short Russian implementation comments where they explain a decision or constraint.
- Document public APIs with Python docstrings, JSDoc, PHPDoc, and GoDoc. Explain inputs, results, and errors where useful.
- Find the relevant files first and run focused checks. Delegate independent work when safe.
- Follow the SDK and verification workflow in [.codex/README.md](.codex/README.md).
