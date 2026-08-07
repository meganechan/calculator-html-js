# calculator-html-js

A plain HTML + JavaScript pocket calculator. No build step, no framework, no npm
dependencies, no `eval()`. Arithmetic lives in `calc.js` with no DOM access, so
the same file runs in the browser and under node; `index.html` is only the UI on
top of it. Semantics are pocket-calculator style — sequential entry, no operator
precedence: `2 + 3 =` gives `5`, and `2 + 3 +` already shows the running `5`.

## Run

Open `index.html` in any browser. That is the whole setup.

Buttons: `0-9`, `.`, `+ - * /`, `=`, `C`, `+/-`. Keyboard works too — digits and
operators as typed, `Enter` or `=` for equals, `Escape` for clear.

## Test

```
node test.js
```

Prints one line per case and exits non-zero if any fail. Covers `+ - * /`,
divide by zero, chained operations, float noise (`0.1 + 0.2` displays `0.3`),
one decimal point per number, clear, and recovery after an error.
