# Calculator

A phone-style calculator built with React, TypeScript, Tailwind CSS v4 and Vite.

![The calculator showing 20 as the result of 2 + 3 × 4, with the last expression, 5 × 4 =, above it](docs/screenshot.png)

- Operations: `+`, `−`, `×`, `÷`, executed immediately (`2 + 3 × 4 =` gives 20).
- Decimals, negative numbers, Clear and Backspace.
- Division by zero shows `Error`; the next digit clears it.
- Results are rounded to 12 significant digits (`0.1 + 0.2` shows `0.3`).
- A line above the result shows the last expression (`2 + 6 =`).

## Keyboard

| Key | Action |
| --- | --- |
| `0`–`9` | Digit |
| `.` or `,` | Decimal point |
| `+` `-` `*` `/` | Operators |
| `Enter` or `=` | Equals |
| `Backspace` | Delete last digit |
| `Escape` | Clear |

## Scripts

```powershell
npm run dev        # start the dev server
npm test           # run the tests once
npm run typecheck  # type-check the app and Vite config
npm run build      # type-check and build for production
```

## How AI was used

The calculator was built with Claude Code (Claude Sonnet 5.5) in the Claude desktop app. The full prompts and responses are in `transcript.txt`, which is submitted with the project.

- **Approval-gated steps.** Work followed five steps the developer set out: scaffold, UI shell, input handling, operators, keyboard support. The AI stopped after each step, and the developer approved it or asked for changes before the next began. Before step 1 the AI listed its questions and assumptions, and the developer answered them.
- **Design.** The visual design came from the `frontend-design` skill. The developer reviewed it in the browser and checked the mobile layout.
- **Code and tests.** The AI wrote the logic in `src/lib/` with unit tests, then the UI in `src/components/`. Test libraries beyond the pre-approved stack (`jsdom`, Testing Library) were installed only when the first UI test needed them.
- **Developer-directed changes.** The developer asked for the last-expression history line and for typing a negative number with `−`, and had the AI split the first work into separate commits.
- **Verification.** Each step was checked with `npm test`, the type check and the dev server, and the behaviour was exercised in a real browser.
- **AI code review.** A review pass of the finished code reported 7 findings. Six were fixed, including `2 × −3` giving the wrong result. One, the dependency on Google Fonts, was left alone because fixing it needs a new package or font files.

## Structure

- `src/lib/` holds the calculator logic as pure functions, with no React: the reducer (`calculator.ts`), number formatting (`format.ts`) and keyboard mapping (`keyboard.ts`).
- `src/components/` holds the UI, which dispatches actions to the reducer.
