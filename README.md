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

## Structure

- `src/lib/` holds the calculator logic as pure functions, with no React: the reducer (`calculator.ts`), number formatting (`format.ts`) and keyboard mapping (`keyboard.ts`).
- `src/components/` holds the UI, which dispatches actions to the reducer.
