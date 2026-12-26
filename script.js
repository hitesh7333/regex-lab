(function () {
  "use strict";

  var M = window.RegexLab;

  var PRESETS = {
    email: {
      pattern: "[\\w.+-]+@[\\w-]+\\.[\\w.-]+",
      flags: "g",
      text: "Reach us at hello@example.com or support@test.org — we reply within a day.",
      replacement: "[email]"
    },
    url: {
      pattern: "https?:\\/\\/[^\\s]+",
      flags: "g",
      text: "Docs: https://example.com/help and repo: https://github.com/hitesh7333",
      replacement: "[link]"
    },
    date: {
      pattern: "\\b\\d{4}-\\d{2}-\\d{2}\\b",
      flags: "g",
      text: "Release on 2026-12-26, review on 2026-12-28, ship before 2026-12-31.",
      replacement: "[date]"
    },
    named: {
      pattern: "(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})",
      flags: "g",
      text: "Release on 2026-12-26, review on 2026-12-28.",
      replacement: "$<year>/$<month>/$<day>"
    },
    hex: {
      pattern: "#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b",
      flags: "g",
      text: "Palette: #ff7a59, #0af, #FFFFFF and #12345 (invalid).",
      replacement: "[color]"
    },
    ipv4: {
      pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b",
      flags: "g",
      text: "Servers: 192.168.1.10 and 10.0.0.25. Version 1.2.3.4.5 is not an IP.",
      replacement: "[ip]"
    }
  };

  var presetSelect = document.getElementById("presets");
  var patternInput = document.getElementById("pattern");
  var flagsInput = document.getElementById("flags");
  var textInput = document.getElementById("text");
  var replacementInput = document.getElementById("replacement");
  var errorEl = document.getElementById("error");
  var matchCount = document.getElementById("matchCount");
  var preview = document.getElementById("preview");
  var rowsEl = document.getElementById("matchRows");
  var replacePreview = document.getElementById("replacePreview");

  function renderHighlight(container, text, matches) {
    container.textContent = "";
    var cursor = 0;
    matches.forEach(function (m) {
      if (m.end <= m.index) return; // zero-length match: nothing to mark
      if (m.index < cursor) return; // skip overlapping matches
      if (m.index > cursor) {
        container.appendChild(document.createTextNode(text.slice(cursor, m.index)));
      }
      var mark = document.createElement("mark");
      mark.textContent = text.slice(m.index, m.end);
      container.appendChild(mark);
      cursor = m.end;
    });
    if (cursor < text.length) {
      container.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  function groupText(value) {
    if (value === null || value === undefined) return "(unmatched)";
    if (value === "") return "(empty)";
    return value;
  }

  function makeGroupsCell(match) {
    var td = document.createElement("td");
    var chips = [];
    var named = match.named || {};
    Object.keys(named).forEach(function (name) {
      chips.push({ label: name, value: named[name] });
    });
    (match.groups || []).forEach(function (value, i) {
      chips.push({ label: String(i + 1), value: value });
    });

    if (!chips.length) {
      var none = document.createElement("span");
      none.className = "chip none";
      none.textContent = "—";
      td.appendChild(none);
      return td;
    }

    chips.forEach(function (chip) {
      var span = document.createElement("span");
      span.className = "chip";
      var b = document.createElement("b");
      b.textContent = chip.label + ": ";
      span.appendChild(b);
      span.appendChild(document.createTextNode(groupText(chip.value)));
      td.appendChild(span);
    });
    return td;
  }

  function renderRows(matches) {
    rowsEl.textContent = "";
    matches.forEach(function (m, i) {
      var tr = document.createElement("tr");

      var idxTd = document.createElement("td");
      idxTd.className = "idx";
      idxTd.textContent = String(i + 1);
      tr.appendChild(idxTd);

      var matchTd = document.createElement("td");
      matchTd.className = "mt";
      matchTd.textContent = m.match === "" ? "(empty)" : m.match;
      tr.appendChild(matchTd);

      var indexTd = document.createElement("td");
      indexTd.className = "idx";
      indexTd.textContent = String(m.index);
      tr.appendChild(indexTd);

      tr.appendChild(makeGroupsCell(m));
      rowsEl.appendChild(tr);
    });
  }

  function update() {
    var pattern = patternInput.value;
    var flags = flagsInput.value;
    var text = textInput.value;

    var result = M.runMatches(pattern, flags, text);

    if (!result.ok) {
      errorEl.hidden = false;
      errorEl.textContent = result.error;
      matchCount.textContent = "invalid pattern";
      matchCount.classList.add("bad");
      preview.textContent = text;
      rowsEl.textContent = "";
      replacePreview.textContent = text;
      return;
    }

    errorEl.hidden = true;
    errorEl.textContent = "";
    matchCount.classList.remove("bad");
    matchCount.textContent = result.matches.length === 1
      ? "1 match"
      : result.matches.length + " matches";

    renderHighlight(preview, text, result.matches);
    renderRows(result.matches);

    var replaced = M.runReplace(pattern, flags, text, replacementInput.value);
    replacePreview.textContent = replaced.ok ? replaced.value : "Replace error: " + replaced.error;
  }

  function applyPreset(name) {
    var preset = PRESETS[name];
    if (!preset) return;
    patternInput.value = preset.pattern;
    flagsInput.value = preset.flags;
    textInput.value = preset.text;
    replacementInput.value = preset.replacement;
    update();
  }

  patternInput.addEventListener("input", update);
  flagsInput.addEventListener("input", update);
  textInput.addEventListener("input", update);
  replacementInput.addEventListener("input", update);

  presetSelect.addEventListener("change", function () {
    if (presetSelect.value) applyPreset(presetSelect.value);
  });

  // Initialize with a working example so visitors see it in action right away.
  presetSelect.value = "email";
  applyPreset("email");
})();
