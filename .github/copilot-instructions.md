# Copilot Instructions: File Size and Abstraction

Keep the codebase easy for Copilot to understand by favoring small files, clear boundaries, and predictable patterns.

## File Size Guidelines

- Aim for fewer than 200–300 lines of code per file.
- Treat 500 lines as a hard upper limit.
- Keep files below 20 KB where practical.
- Split a file when its size makes the primary behavior difficult to locate or understand.

Smaller files keep the most relevant logic in Copilot's active context, especially when the file currently being edited is large.

## Abstraction Guidelines

Use cohesive, recognizable abstractions. Prefer standard architectural patterns over novel structures when both solve the problem equally well.

### Single Responsibility

Each file should have one primary purpose.

- Keep React or frontend components in separate files.
- Separate UI rendering from data-fetching and persistence logic.
- Put complex mathematical or domain logic in pure utility functions.

### Predictable Directory Layouts

Use conventional directories such as:

- `/components` for reusable UI components
- `/hooks` for reusable React hooks
- `/services` for API and data-access logic
- `/utils` for small, reusable utility functions

Keep related files together and use descriptive, consistent names, for example:

- `user.service.ts`
- `user.test.ts`
- `user.types.ts`

### Explicit Types and Interfaces

- Define TypeScript interfaces, types, or data schemas explicitly.
- Keep shared types in dedicated files when they are used by multiple modules.
- Avoid generic `any` types and loosely shaped objects unless there is a documented reason.

Explicit contracts make generated code more accurate and make data flow easier to verify.

### Small, Testable Functions

- Prefer functions of fewer than 20–30 lines when practical.
- Reduce deeply nested loops and conditionals by extracting named helpers.
- Prefer pure functions for transformations and calculations.
- Keep side effects at clear application boundaries.

Pure, focused functions are easier to review, test, and extend.

## Context and Documentation

- Keep the files relevant to the current task open when working in VS Code.
- Begin substantial files with a brief comment or docstring describing their purpose.
- Use comments to explain intent, constraints, or non-obvious decisions, not obvious statements of what the code does.
- Use `.copilotignore` to exclude large logs, generated files, build output, and other noisy artifacts from Copilot's context.

## Before Adding New Code

1. Check whether an existing component, hook, service, type, or utility already covers the need.
2. Place new code in the directory that owns its responsibility.
3. Keep the public interface narrow and explicitly typed.
4. Add or update focused tests for non-trivial behavior.
