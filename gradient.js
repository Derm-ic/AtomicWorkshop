// gradient.js: the gradient maker on tools.html. It writes the same codes as the app's gradient maker.
(function () {
  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---- change these: the formats, the ready-made colours, and the game's own colours ----
  // $1 to $6 are the colour's six digits, $f is bold, italic and so on, $c is the letter. The third part starts those codes (& or §).
  const FORMATS = [
    ["#RRGGBB (Skyblock)", "#$1$2$3$4$5$6$f$c", "&"],
    ["&#RRGGBB", "&#$1$2$3$4$5$6$f$c", "&"],
    ["&x&R&R&G&G&B&B", "&x&$1&$2&$3&$4&$5&$6$f$c", "&"],
    ["<#RRGGBB>", "<#$1$2$3$4$5$6>$f$c", "&"],
    ["§x§R§R§G§G§B§B", "§x§$1§$2§$3§$4§$5§$6$f$c", "§"],
    ["MiniMessage", "mini", "&"],
    ["Forums (BBCode)", "bbcode", "&"],
    ["JSON (/tellraw)", "json", "&"],
    ["Custom", "custom", "&"],
  ];
  const PRESETS = [
    ["Sunset", "#FF5555", "#FFAA00", "#FFFF55"], ["Ocean", "#00AAAA", "#55FFFF", "#5555FF"], ["Mint", "#55FF55", "#00AAAA"],
    ["Rainbow", "#FF5555", "#FFAA00", "#FFFF55", "#55FF55", "#55FFFF", "#5555FF", "#FF55FF"],
    ["Fire", "#AA0000", "#FF5555", "#FFAA00"], ["Ender", "#AA00AA", "#FF55FF", "#55FFFF"], ["Gold", "#FFAA00", "#FFFF55", "#FFAA00"], ["Ice", "#FFFFFF", "#55FFFF", "#5555FF"],
  ];
  const GAME = ["#000000", "#0000AA", "#00AA00", "#00AAAA", "#AA0000", "#AA00AA", "#FFAA00", "#AAAAAA", "#555555", "#5555FF", "#55FF55", "#55FFFF", "#FF5555", "#FF55FF", "#FFFF55", "#FFFFFF"];
  const STYLES = [["b", "l", "bold"], ["i", "o", "italic"], ["u", "n", "underlined"], ["s", "m", "strikethrough"]];
  const MOST = 10, LIMIT = 256;

  // ---- what is being made; kept in this browser for the next visit ----
  const even = n => Array.from({ length: n }, (_, i) => i / (n - 1));
  const START = { text: "Hello Skyblock!", stops: [["#FF5555", 0], ["#5555FF", 1]], format: 0, custom: FORMATS[0][1], every: 1, before: "", b: false, i: false, u: false, s: false };
  let now = { ...START }, picked = 0;
  try {
    const kept = JSON.parse(localStorage.getItem("gradient"));
    const fine = kept && Array.isArray(kept.stops) && kept.stops.length >= 2 && kept.stops.length <= MOST && kept.stops.every(s => /^#[0-9A-F]{6}$/.test(s[0]) && s[1] >= 0 && s[1] <= 1);
    if (fine && FORMATS[kept.format]) now = { ...START, ...kept };
  } catch (e) {}

  // ---- colours ----
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const hex = v => "#" + v.map(x => Math.round(x).toString(16).padStart(2, "0")).join("").toUpperCase();
  const toHsv = c => {
    const [r, g, b] = rgb(c).map(x => x / 255), top = Math.max(r, g, b), d = top - Math.min(r, g, b);
    const h = !d ? 0 : top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, top ? d / top : 0, top];
  };
  const fromHsv = (h, s, v) => hex([5, 3, 1].map(n => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }));
  const colourAt = t => {
    const s = now.stops, last = s.length - 1;
    if (t <= s[0][1]) return s[0][0];
    if (t >= s[last][1]) return s[last][0];
    let a = 0; while (a < last - 1 && t > s[a + 1][1]) a++;
    const p = rgb(s[a][0]), q = rgb(s[a + 1][0]), f = (t - s[a][1]) / ((s[a + 1][1] - s[a][1]) || 1);
    return hex(p.map((v, i) => Math.floor(v + (q[i] - v) * f)));
  };

  // ---- the text: pieces of [letters, colour]. Spaces have no colour of their own, which keeps the message short ----
  const pieces = () => {
    const letters = [...now.text], n = letters.filter(c => c.trim()).length, steps = Math.ceil(n / now.every);
    const out = []; let i = 0;
    for (const c of letters) {
      if (!c.trim()) { if (out.length) out[out.length - 1][0] += c; else out.push([c, null]); continue; }
      if (i % now.every) out[out.length - 1][0] += c;
      else out.push([c, colourAt(steps > 1 ? i / now.every / (steps - 1) : 0)]);
      i++;
    }
    return out;
  };
  const written = () => {
    const [, kind, own] = FORMATS[now.format], on = STYLES.filter(s => now[s[0]]), list = pieces();
    const wrap = (tags, open, close, inside) => tags.map(open).join("") + inside + [...tags].reverse().map(close).join("");
    if (kind === "mini") {
      const tag = { b: "b", i: "i", u: "u", s: "st" }, spread = even(now.stops.length).every((p, i) => Math.abs(p - now.stops[i][1]) < .005);
      const body = spread && now.every === 1 ? "<gradient:" + now.stops.map(s => s[0]).join(":") + ">" + now.text + "</gradient>" : list.map(([t, c]) => (c ? "<" + c + ">" : "") + t).join("");
      return now.before + wrap(on, s => "<" + tag[s[0]] + ">", s => "</" + tag[s[0]] + ">", body);
    }
    if (kind === "bbcode") return now.before + wrap(on, s => "[" + s[0].toUpperCase() + "]", s => "[/" + s[0].toUpperCase() + "]", list.map(([t, c]) => (c ? "[COLOR=" + c + "]" + t + "[/COLOR]" : t)).join(""));
    if (kind === "json") return now.before + JSON.stringify(["", ...list.map(([t, c]) => ({ text: t, ...(c && { color: c }), ...Object.fromEntries(on.map(s => [s[2], true])) }))]);
    const pattern = kind === "custom" ? now.custom || FORMATS[0][1] : kind, codes = on.map(s => own + s[1]).join("");
    return now.before + list.map(([t, c]) => (c ? pattern.replace(/\$([1-6fc])/g, (_, k) => (k === "f" ? codes : k === "c" ? t : c[k])) : t)).join("");
  };

  // ---- drawing it ----
  const bar = $("grad-bar"), stopsBox = $("grad-stops"), area = $("pick-area"), hueBar = $("pick-hue"), hexBox = $("pick-hex"), said = $("grad-note");
  let hsv = toHsv(now.stops[0][0]);
  const place = p => (p * 100).toFixed(1) + "%";
  const strip = stops => "linear-gradient(90deg," + stops.map(([c, p]) => c + " " + place(p)).join(",") + ")";
  const preview = () => {
    const line = [now.u && "underline", now.s && "line-through"].filter(Boolean).join(" ") || "none";
    const out = $("grad-out");
    out.style.fontStyle = now.i ? "italic" : ""; out.classList.toggle("bold", now.b);
    out.replaceChildren(...pieces().map(([t, c]) => { const s = make("span", "", t); if (c) s.style.color = c; s.style.textDecoration = line; return s; }));
    const text = written(), n = [...text].length;
    $("grad-code").textContent = text;
    const long = n > LIMIT;
    $("grad-count").textContent = n + " letters" + (long && !["bbcode", "json"].includes(FORMATS[now.format][1]) ? ". The game's chat takes " + LIMIT : "");
    $("grad-count").classList.toggle("over", long);
    said.textContent = "";
    try { localStorage.setItem("gradient", JSON.stringify(now)); } catch (e) {}
  };
  const stops = () => {
    bar.style.background = strip(now.stops);
    while (stopsBox.children.length > now.stops.length) stopsBox.lastChild.remove();
    while (stopsBox.children.length < now.stops.length) { const b = make("button"); b.type = "button"; b.setAttribute("role", "slider"); b.setAttribute("aria-valuemin", 0); b.setAttribute("aria-valuemax", 100); stopsBox.append(b); }
    [...stopsBox.children].forEach((b, i) => {
      const [c, p] = now.stops[i], at = Math.round(p * 100);
      b.style.left = place(p); b.style.background = c; b.classList.toggle("on", i === picked);
      b.setAttribute("aria-label", "Colour " + (i + 1) + ", " + c); b.setAttribute("aria-valuenow", at); b.setAttribute("aria-valuetext", at + "%");
    });
    $("grad-remove").disabled = now.stops.length <= 2;
    $("grad-add").disabled = now.stops.length >= MOST;
  };
  const picker = () => {
    const [h, s, v] = hsv, c = now.stops[picked][0];
    area.style.setProperty("--hue", fromHsv(h, 1, 1)); area.style.setProperty("--x", place(s)); area.style.setProperty("--y", place(1 - v)); area.style.setProperty("--now", c);
    hueBar.style.setProperty("--x", place(h / 360)); hueBar.style.setProperty("--now", fromHsv(h, 1, 1));
    hueBar.setAttribute("aria-valuenow", Math.round(h)); area.setAttribute("aria-valuenow", Math.round(s * 100)); area.setAttribute("aria-valuetext", c);
    if (document.activeElement !== hexBox) hexBox.value = c;
    $("pick-now").style.background = c; $("pick-name").textContent = "Colour " + (picked + 1);
    for (const b of $("pick-game").children) b.setAttribute("aria-pressed", String(b.title === c));
  };
  const all = () => { stops(); picker(); preview(); };
  const pick = i => { picked = i; hsv = toHsv(now.stops[i][0]); all(); };
  const setColour = c => { now.stops = now.stops.map((s, i) => (i === picked ? [c, s[1]] : s)); all(); };
  const setHsv = (h, s, v) => { hsv = [h, s, v]; setColour(fromHsv(h, s, v)); };
  const between = (v, a, b) => Math.max(a, Math.min(b, v));

  // held and dragged, with a finger or the mouse
  const drag = (e, box, move) => {
    if (e.button) return;
    e.preventDefault();
    const go = ev => { const r = box.getBoundingClientRect(); move(between((ev.clientX - r.left) / r.width, 0, 1), between((ev.clientY - r.top) / r.height, 0, 1)); };
    const end = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); };
    addEventListener("pointermove", go); addEventListener("pointerup", end); addEventListener("pointercancel", end);
    return go;
  };
  // a colour can't pass the one beside it
  const moveStop = (i, p) => { const s = now.stops; now.stops = s.map((x, n) => (n === i ? [x[0], between(p, i ? s[i - 1][1] : 0, i < s.length - 1 ? s[i + 1][1] : 1)] : x)); stops(); preview(); };
  const addAt = p => {
    if (now.stops.length >= MOST) return false;
    const after = now.stops.findIndex(s => s[1] > p), i = after < 0 ? now.stops.length : after, c = colourAt(p);
    now.stops = [...now.stops.slice(0, i), [c, p], ...now.stops.slice(i)]; pick(i); return true;
  };
  bar.addEventListener("pointerdown", e => {
    let i = [...stopsBox.children].indexOf(e.target);
    if (i < 0) { if (e.button) return; const r = bar.getBoundingClientRect(); if (!addAt(between((e.clientX - r.left) / r.width, 0, 1))) return; i = picked; } else pick(i);
    drag(e, bar, x => moveStop(i, x)); stopsBox.children[i].focus({ preventScroll: true });
  });
  stopsBox.addEventListener("focusin", e => { const i = [...stopsBox.children].indexOf(e.target); if (i >= 0 && i !== picked) pick(i); });
  stopsBox.addEventListener("keydown", e => {
    const step = { ArrowLeft: -.01, ArrowDown: -.01, ArrowRight: .01, ArrowUp: .01 }[e.key];
    if (step) { e.preventDefault(); moveStop(picked, now.stops[picked][1] + step); }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(); }
  });
  const remove = () => { if (now.stops.length <= 2) return; now.stops = now.stops.filter((_, i) => i !== picked); pick(Math.min(picked, now.stops.length - 1)); };
  $("grad-remove").addEventListener("click", remove);
  // a new one goes in the middle of the widest gap
  $("grad-add").addEventListener("click", () => {
    const s = now.stops; let a = 0;
    for (let i = 1; i < s.length - 1; i++) if (s[i + 1][1] - s[i][1] > s[a + 1][1] - s[a][1]) a = i;
    addAt((s[a][1] + s[a + 1][1]) / 2);
  });
  $("grad-even").addEventListener("click", () => { const p = even(now.stops.length); now.stops = now.stops.map((s, i) => [s[0], p[i]]); all(); });
  $("grad-flip").addEventListener("click", () => { now.stops = now.stops.map(([c, p]) => [c, 1 - p]).reverse(); pick(now.stops.length - 1 - picked); });
  $("grad-random").addEventListener("click", () => { now.stops = now.stops.map(s => [fromHsv(Math.random() * 360, .35 + Math.random() * .65, .8 + Math.random() * .2), s[1]]); pick(picked); });

  // ---- the colour selector ----
  area.addEventListener("pointerdown", e => { const go = drag(e, area, (x, y) => setHsv(hsv[0], x, 1 - y)); if (go) { area.focus({ preventScroll: true }); go(e); } });
  hueBar.addEventListener("pointerdown", e => { const go = drag(e, hueBar, x => setHsv(Math.min(359.9, x * 360), hsv[1], hsv[2])); if (go) { hueBar.focus({ preventScroll: true }); go(e); } });
  area.addEventListener("keydown", e => {
    const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key];
    if (d) { e.preventDefault(); setHsv(hsv[0], between(hsv[1] + d[0], 0, 1), between(hsv[2] + d[1], 0, 1)); }
  });
  hueBar.addEventListener("keydown", e => {
    const d = { ArrowLeft: -3, ArrowDown: -3, ArrowRight: 3, ArrowUp: 3 }[e.key];
    if (d) { e.preventDefault(); setHsv(between(hsv[0] + d, 0, 359.9), hsv[1], hsv[2]); }
  });
  hexBox.addEventListener("input", () => {
    let c = hexBox.value.trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(c)) c = [...c].map(x => x + x).join("");
    const fine = /^[0-9a-f]{6}$/i.test(c);
    hexBox.classList.toggle("wrong", !fine);
    if (fine) { c = "#" + c.toUpperCase(); hsv = toHsv(c); setColour(c); }
  });
  hexBox.addEventListener("blur", () => { hexBox.classList.remove("wrong"); hexBox.value = now.stops[picked][0]; });
  $("pick-game").append(...GAME.map(c => { const b = make("button"); b.type = "button"; b.title = c; b.setAttribute("aria-label", c); b.style.background = c; b.addEventListener("click", () => { hsv = toHsv(c); setColour(c); }); return b; }));
  $("grad-presets").append(...PRESETS.map(([name, ...cs]) => {
    const b = make("button"), show = make("i"), p = even(cs.length); b.type = "button"; show.style.background = strip(cs.map((c, i) => [c, p[i]])); b.append(show, name);
    b.addEventListener("click", () => { now.stops = cs.map((c, i) => [c, p[i]]); pick(0); }); return b;
  }));

  // ---- the text and how it is written ----
  const text = $("grad-text"), format = $("grad-format"), custom = $("grad-custom"), every = $("grad-every"), before = $("grad-before");
  format.append(...FORMATS.map(([name], i) => { const o = make("option", "", name); o.value = i; return o; }));
  const showCustom = () => { $("grad-own").hidden = FORMATS[now.format][1] !== "custom"; };
  text.value = now.text; format.value = now.format; custom.value = now.custom; every.value = now.every; before.value = now.before; showCustom();
  text.addEventListener("input", () => { now.text = text.value; preview(); });
  before.addEventListener("input", () => { now.before = before.value; preview(); });
  custom.addEventListener("input", () => { now.custom = custom.value; preview(); });
  format.addEventListener("change", () => { now.format = +format.value; showCustom(); preview(); });
  every.addEventListener("change", () => { now.every = between(Math.round(+every.value) || 1, 1, 20); every.value = now.every; preview(); });
  for (const b of $("grad-styles").children) {
    const k = b.dataset.style; b.setAttribute("aria-pressed", String(now[k]));
    b.addEventListener("click", () => { now[k] = !now[k]; b.setAttribute("aria-pressed", String(now[k])); preview(); });
  }
  $("grad-copy").addEventListener("click", () => {
    (navigator.clipboard ? navigator.clipboard.writeText(written()) : Promise.reject()).then(() => { said.textContent = "Copied"; }, () => { said.textContent = "Your browser didn't allow copying: select the text and copy it"; });
  });
  all();
})();
