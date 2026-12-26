# Regex Lab

A **live regular expression tester** in the browser: type a pattern and see every match highlighted, capture groups listed, and a replace preview — instantly.

**Live demo:** [hitesh7333.github.io/regex-lab](https://hitesh7333.github.io/regex-lab/)

---

## Features

- Live match highlighting as you type
- Match list with match text, index, positional groups (`$1`, `$2`, …) and named groups (`$<name>`)
- Clear error messages for invalid patterns
- Replace preview with `$1` and `$<name>` support
- Six ready-made examples: email, URL, date, date with named groups, hex color, IPv4
- Flags supported: `g`, `i`, `m`, `s`, `u`, `y`
- Zero dependencies — everything runs locally

## How It Works

1. `matcher.js` builds a `RegExp` from your pattern and flags and runs it in global mode.
2. Zero-length matches advance `lastIndex` by one so the loop never gets stuck.
3. `script.js` paints the matches over the test string and builds the table and replace preview.

The pure logic in `matcher.js` also works in Node:

```js
const { runMatches } = require("./matcher.js");
runMatches("\\d+", "g", "a1 b22");
```

## Run Locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Tech Stack

- HTML, CSS, vanilla JavaScript

## Project Structure

```text
index.html   # Layout: pattern row, test string, matches, replace
style.css    # Dark editor theme
matcher.js   # Pure regex helpers (match + replace)
script.js    # UI wiring, highlighting, and match table
```

## License

MIT
