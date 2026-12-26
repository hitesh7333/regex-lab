/*
 * matcher.js — pure regex helpers (no DOM). Works in the browser and in Node.
 */
(function (root) {
  "use strict";

  var ALLOWED_FLAGS = "gimsuy";

  // Keep only supported, unique flag letters in their original order.
  function normalizeFlags(flags) {
    var seen = {};
    var out = "";
    var input = String(flags || "");
    for (var i = 0; i < input.length; i++) {
      var ch = input.charAt(i);
      if (ALLOWED_FLAGS.indexOf(ch) !== -1 && !seen[ch]) {
        seen[ch] = true;
        out += ch;
      }
    }
    return out;
  }

  // Find every match in the text. Always runs globally; handles empty matches safely.
  function runMatches(pattern, flags, text) {
    if (!pattern) return { ok: true, matches: [], error: "" };

    var cleanFlags = normalizeFlags(flags);
    var re;
    try {
      re = new RegExp(pattern, cleanFlags.indexOf("g") === -1 ? cleanFlags + "g" : cleanFlags);
    } catch (err) {
      return { ok: false, matches: [], error: err.message };
    }

    var matches = [];
    var m;
    var guard = 0;
    while ((m = re.exec(text)) !== null) {
      matches.push({
        match: m[0],
        index: m.index,
        end: m.index + m[0].length,
        groups: m.slice(1).map(function (g) { return g === undefined ? null : g; }),
        named: m.groups ? Object.assign({}, m.groups) : {}
      });
      if (m[0] === "") re.lastIndex += 1; // avoid infinite loop on zero-length matches
      guard += 1;
      if (guard > 100000) break;
    }
    return { ok: true, matches: matches, error: "" };
  }

  // Run String.replace with the given pattern and flags.
  function runReplace(pattern, flags, text, replacement) {
    if (!pattern) return { ok: true, value: text, error: "" };
    try {
      var cleanFlags = normalizeFlags(flags).replace(/y/g, "");
      var re = new RegExp(pattern, cleanFlags);
      return { ok: true, value: text.replace(re, replacement == null ? "" : replacement), error: "" };
    } catch (err) {
      return { ok: false, value: text, error: err.message };
    }
  }

  var api = {
    normalizeFlags: normalizeFlags,
    runMatches: runMatches,
    runReplace: runReplace
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.RegexLab = api;
})(typeof self !== "undefined" ? self : this);
