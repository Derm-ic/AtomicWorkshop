// script.js: the site's small bits of behaviour. Edit CONFIG to point the downloads at your files.
const CONFIG = {
  // The website's own "owner/repo" on GitHub, and the folder in it where you put the app files.
  // Every .apk or .ipa in that folder is listed by itself. versions.json in it can add a date and what's new (see SETUP.md).
  site: "Derm-ic/AtomicWorkshop",
  folder: "assets/downloads/",
  // The app's "owner/repo". If it is public, the files in its releases are listed too.
  // When a version is in both places, the website's own file is the one that is downloaded.
  repo: "Derm-ic/skyblock-client",
};
// A page about another app names its own folder: <ul id="versions" data-folder="assets/downloads/mcclient/">. Only the files in that folder are listed there.
{
  const other = document.querySelector("#versions[data-folder]");
  if (other) { CONFIG.folder = other.dataset.folder; CONFIG.repo = ""; }
}

(function () {
  const root = document.documentElement;
  const $ = id => document.getElementById(id);

  // ---- day / night ----
  // The page already has data-theme when it opens (the one line in every page's <head> sets it, so there is no flash).
  // The button switches it, the choice is remembered, and the phone's address-bar colour follows.
  const themeButton = $("theme");
  const bar = document.querySelector('meta[name="theme-color"]');
  const barColour = () => { bar.content = getComputedStyle(document.querySelector(".nav")).backgroundColor; };
  const showTheme = () => {
    const light = root.dataset.theme === "light", label = "Switch to " + (light ? "dark" : "light") + " mode";
    themeButton.setAttribute("aria-label", label); themeButton.title = label;
    barColour();
  };
  showTheme();
  themeButton.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    showTheme();
  });

  // ---- phone menu ----
  const menu = $("menu"), links = document.querySelector(".links");
  const openMenu = open => { links.classList.toggle("open", open); menu.setAttribute("aria-expanded", String(open)); };
  menu.addEventListener("click", () => openMenu(!links.classList.contains("open")));
  links.addEventListener("click", () => openMenu(false));

  // ---- a guide's examples: Copy
  document.querySelectorAll(".code .copy").forEach(b => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.parentNode.querySelector("code").textContent); b.textContent = "Copied"; }
    catch { const r = document.createRange(); r.selectNodeContents(b.parentNode.querySelector("code")); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = "Press Ctrl C"; }
    setTimeout(() => { b.textContent = "Copy"; }, 1600);
  }));

  // ---- search: Ctrl K, / or the button. Each line: what it's called, where it is, and other words people may type ----
  const PLACES = [
    ["Download for Android", "client.html#android", "apk install"], ["Download for iPhone", "client.html#ios", "ios ipa apple"],
    ["Skyblock Client", "client.html", "app phone"], ["MC Client", "mcclient.html", "app phone any server java bedrock multiplayer minecraftclient"], ["Download MC Client", "mcclient.html#all", "apk android install"], ["All versions", "client.html#all", "beta dev alpha changelog what's new"], ["Atomic Chat UI", "mods.html#chat-ui", "mod fabric minecraft chat splitter tab list player list"],
    ["How to install the mods", "install.html", "fabric loader api kotlin java mod menu requirements needs libraries folder"], ["How to use the mods", "use.html", "keys commands tab search settings guide help"], ["Modules guide", "modules.html", "json plugin theme look server atomic chat ui make own"], ["Patterns for modules", "modules.html#patterns", "regex json match"], ["Atomic UI", "mods.html#ui", "mod fabric minecraft menus scoreboard"], ["Install on Android", "guide.html#android", "setup unknown apps"],
    ["Install on iPhone", "guide.html#iphone", "setup altstore sideloadly trollstore"], ["Join the game", "guide.html#join", "connect microsoft account bedrock version link islands"],
    ["Themes and plugins", "guide.html#yours", "userscripts resource packs text size fonts"], ["If something is wrong", "guide.html#help", "help disconnect background feedback bug problem"],
    ["Look around the app", "client.html#tour", "screenshots map 3d forums"], ["Gradient maker", "tools.html", "colours message rgb birdflop hex nick"], ["Questions", "client.html#faq", "free minecraft faq"], ["Privacy", "privacy.html", "data"],
  ];
  const search = $("search"), asked = $("search-text"), found = $("found");
  let at = 0;
  const results = () => {
    const words = asked.value.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = PLACES.filter(p => words.every(w => p.join(" ").toLowerCase().includes(w)));
    at = Math.max(0, Math.min(at, hits.length - 1));
    found.replaceChildren(...hits.map(([name, url], i) => {
      const li = make("li"), a = make("a", i === at ? "at" : "", name), page = url.split(".")[0];
      a.href = url; a.append(make("span", "", page === "index" ? "Home" : page === "client" ? "Skyblock Client" : page === "mcclient" ? "MC Client" : page[0].toUpperCase() + page.slice(1)));
      a.addEventListener("click", () => search.close()); li.append(a); return li;
    }));
    if (!hits.length) found.append(make("p", "", "Nothing found"));
  };
  const openSearch = () => { asked.value = ""; at = 0; results(); search.showModal(); };
  $("find").addEventListener("click", openSearch);
  asked.addEventListener("input", () => { at = 0; results(); });
  asked.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at += e.key === "ArrowDown" ? 1 : -1; results(); found.querySelector(".at")?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") found.querySelector(".at")?.click();
  });
  search.addEventListener("click", e => { if (e.target === search) search.close(); });
  addEventListener("keydown", e => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); if (!search.open) openSearch(); }
  });

  // ---- the tour: each button shows its screen on the phone (the arrow keys work too) ----
  const parts = [...document.querySelectorAll(".tour-list button")];
  const showPart = (b, focus) => {
    for (const p of parts) { const on = p === b; p.setAttribute("aria-selected", String(on)); p.tabIndex = on ? 0 : -1; $(p.getAttribute("aria-controls")).hidden = !on; }
    if (focus) b.focus();
  };
  parts.forEach((b, i) => {
    b.addEventListener("click", () => showPart(b));
    b.addEventListener("keydown", e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); showPart(parts[(i + step + parts.length) % parts.length], true); }
    });
  });

  // ---- the islands: tap one and the player hops there; fetch the gem ----
  const scene = document.querySelector(".hero .scene");
  if (scene) {
    // where you can stand on each island: from, to, and how high (in the drawing's own units)
    const LANDS = [[-4, 36, 51], [58, 110, 47], [136, 170, 41], [196, 244, 50]];
    const player = scene.querySelector('use[href="#player"]'), gem = scene.querySelector('use[href="#gem"]');
    const SIZE = 6, calm = matchMedia("(prefers-reduced-motion: reduce)");
    let x = +player.getAttribute("x"), y = +player.getAttribute("y"), gems = 0, run = 0;
    const put = (e, a, b) => { e.setAttribute("x", a); e.setAttribute("y", b); };
    // which part of the drawing can be seen (small screens cut the sides off)
    const seen = () => { const m = scene.getScreenCTM().inverse(), b = scene.getBoundingClientRect(); return [m.a * b.left + m.e + 4, m.a * b.right + m.e - 10]; };
    let at = [0, 0];
    const newGem = () => {
      const [l, r] = seen(), spots = [];
      for (const [a, b, top] of LANDS) for (let s = a; s <= b - SIZE; s += 5) if (s > l && s < r && Math.abs(s - x) > 14) spots.push([s, top - 8]);
      at = spots[Math.floor(Math.random() * spots.length)] || [121, 21]; put(gem, ...at);
    };
    scene.addEventListener("click", e => {
      const m = scene.getScreenCTM().inverse(), to = m.a * e.clientX + m.e - SIZE / 2;
      const land = LANDS.map(l => [Math.max(l[0], Math.min(l[1] - SIZE, to)), l[2] - SIZE - 1]).sort((a, b) => Math.abs(a[0] - to) - Math.abs(b[0] - to))[0];
      const x0 = x, y0 = y, high = 8 + Math.abs(land[0] - x0) / 8, time = calm.matches ? 1 : 260 + Math.abs(land[0] - x0) * 5, start = performance.now(), mine = ++run;
      const step = now => {
        if (mine !== run) return;
        const k = Math.min(1, (now - start) / time);
        x = x0 + (land[0] - x0) * k; y = y0 + (land[1] - y0) * k - high * 4 * k * (1 - k); put(player, x, y);
        if (Math.abs(x - at[0]) < 5 && Math.abs(y - at[1]) < 7) { gems++; $("score").textContent = gems + (gems === 1 ? " gem" : " gems"); newGem(); }
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    newGem();
  }

  // ---- mods.html: the Fabric Loader the picked Minecraft version needs ----
  document.querySelectorAll(".mod .for").forEach(mc => {
    const loader = () => { mc.closest(".mod").querySelector(".loader").textContent = mc.value; };
    mc.addEventListener("change", loader); loader();
  });

  // ---- install.html: everything for the picked Minecraft version, with the newest versions from Fabric's server ----
  // The page has the versions of the day it was built; if the server doesn't answer, those stay.
  const needs = $("needs-data") && JSON.parse($("needs-data").textContent);
  if (needs) {
    const M = "https://maven.fabricmc.net/net/fabricmc/", pick = $("mc-in");
    const link = (path, name, v, end) => M + path + "/" + encodeURIComponent(v) + "/" + name + "-" + encodeURIComponent(v) + end;
    const show = () => {
      const mc = pick.value, now = { mc, loader: needs.loader, installer: needs.installer, kotlin: needs.kotlin, api: needs.api[mc], java: needs.java[mc], least: needs.least[mc] };
      document.querySelectorAll("[data-v]").forEach(e => { e.textContent = now[e.dataset.v]; });
      const to = { exe: link("fabric-installer", "fabric-installer", now.installer, ".exe"), jar: link("fabric-installer", "fabric-installer", now.installer, ".jar"),
        api: link("fabric-api/fabric-api", "fabric-api", now.api, ".jar"), kotlin: link("fabric-language-kotlin", "fabric-language-kotlin", now.kotlin, ".jar") };
      document.querySelectorAll("[data-need]").forEach(e => { e.href = to[e.dataset.need]; });
    };
    pick.addEventListener("change", show); show();
    const parts = v => v.split("+")[0].match(/\d+/g).map(Number);
    const newest = list => list.filter(v => !/alpha|beta|rc|pre/.test(v)).sort((a, b) => { const x = parts(a), y = parts(b); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; }).pop();
    const all = path => fetch(M + path + "/maven-metadata.xml").then(r => (r.ok ? r.text() : "")).then(t => [...t.matchAll(/<version>([^<]+)/g)].map(m => m[1])).catch(() => []);
    for (const [k, path] of [["loader", "fabric-loader"], ["installer", "fabric-installer"], ["kotlin", "fabric-language-kotlin"]])
      all(path).then(l => { needs[k] = newest(l) || needs[k]; show(); });
    all("fabric-api/fabric-api").then(l => { for (const mc of needs.mc) needs.api[mc] = newest(l.filter(v => v.endsWith("+" + mc))) || needs.api[mc]; show(); });
  }

  // ---- mods.html: before and after, and which screen is compared ----
  document.querySelectorAll(".compare input").forEach(i => i.addEventListener("input", () => i.parentElement.style.setProperty("--at", i.value + "%")));
  document.querySelectorAll(".pick").forEach(g => g.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    for (const o of g.children) { o.setAttribute("aria-pressed", String(o === b)); $(o.dataset.show).hidden = o !== b; }
  }));

  // ---- the year in the footer ----
  $("year").textContent = new Date().getFullYear();

  // ---- the versions ----
  // One version: { tag: "v0.2.1-beta", date: "2026-12-01", notes: "…", type: "beta", hotfix: false, files: [{ name, url, size }] }
  // The kinds of version, and how many of the four bars each one fills. A version has one kind; Hotfix is an extra on top of it.
  const KINDS = { full: ["Full Release", 4], beta: ["Beta", 3], alpha: ["Alpha", 2], dev: ["Dev", 1] };
  // "tags" in versions.json, e.g. ["Beta", "Hotfix"]. Without a kind there, the file's name says it (…-beta.apk), and no ending means Full Release.
  const kindOf = (name, tags) => {
    const words = (Array.isArray(tags) ? tags : [tags || ""]).map(t => String(t).toLowerCase().replace(/ ?release$/, "").trim());
    const named = (name.match(/-(alpha|beta|dev)\b/i) || [])[1];
    return { type: words.find(w => KINDS[w]) || (named ? named.toLowerCase() : "full"), hotfix: words.includes("hotfix") || /-hotfix\b/i.test(name) };
  };
  const isFile = name => /\.(apk|ipa)$/i.test(name);
  const isApk = f => /\.apk$/i.test(f.name);
  const TAG = /v\d+(?:\.\d+)*(?:-[a-z]+)*/i;
  const numbers = tag => (tag.match(/\d+/g) || []).map(Number);
  // Android and iOS: which phones a version has a file for. The files say it themselves.
  const PHONES = { android: ["Android", isApk], ios: ["iOS", f => !isApk(f)] };
  const has = (v, phone) => v.files.some(PHONES[phone][1]);
  const isTest = v => v.type !== "full";
  const newestFirst = (a, b) => {
    const x = numbers(a.tag), y = numbers(b.tag);
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0);
    return isTest(a) - isTest(b) || (b.date || "").localeCompare(a.date || "");
  };

  // asks GitHub, and keeps the answer for 10 minutes (it allows 60 questions an hour). Something private or missing (404) is just empty.
  const ask = path => {
    const key = "github:" + path;
    try { const kept = JSON.parse(sessionStorage.getItem(key)); if (kept && Date.now() - kept.at < 600000) return Promise.resolve(kept.list); } catch (e) {}
    return fetch("https://api.github.com/repos/" + path).then(r => {
      if (r.status === 404) return [];
      if (!r.ok) throw new Error("GitHub answered " + r.status);
      return r.json();
    }).then(list => { try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), list })); } catch (e) {} return list; });
  };

  // the site's own files: everything in the folder, with the details from its versions.json: { file, date, size, notes, changes, tags, hidden }
  const own = async miss => {
    const [inFolder, listed] = await Promise.all([
      ask(CONFIG.site + "/contents/" + CONFIG.folder.replace(/\/$/, "")).catch(() => { miss(); return []; }),
      fetch(CONFIG.folder + "versions.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : [])).catch(() => []),
    ]);
    const files = new Map(inFolder.map(f => [f.name, { file: f.name, size: f.size }]));
    for (const x of listed) { const d = typeof x === "string" ? { file: x } : x; if (d && d.file) files.set(d.file, { ...files.get(d.file), ...d }); }
    return [...files.values()].filter(d => !d.hidden && isFile(d.file) && TAG.test(d.file)).map(d => ({
      tag: d.file.match(TAG)[0], date: d.date || "", notes: d.notes || "", changes: d.changes || [], ...kindOf(d.file.match(TAG)[0], d.tags),
      files: [{ name: d.file, url: CONFIG.folder + encodeURIComponent(d.file), size: d.size || 0 }],
    }));
  };

  // what the workflow writes into every release by itself is left out; what you write there is shown
  const ownWords = text => (text || "").split(/\r?\n/).filter(l => !/^\s*(⚠️|Download \*\*|Built from commit)/.test(l)).join("\n").replace(/\*\*|^#+ /gm, "").trim();

  // the files in the app's releases
  const releases = miss => !CONFIG.repo ? Promise.resolve([]) : ask(CONFIG.repo + "/releases?per_page=100").then(all => all.filter(r => !r.draft).map(r => ({
    tag: r.tag_name, date: (r.published_at || "").slice(0, 10), notes: ownWords(r.body), changes: [], ...kindOf(r.tag_name),
    files: r.assets.filter(a => isFile(a.name)).map(a => ({ name: a.name, url: a.browser_download_url, size: a.size })),
  })).filter(v => v.files.length)).catch(() => { miss(); return []; });

  // both together: the same version in both places becomes one, with the site's own file instead of GitHub's
  const merge = (mine, theirs) => {
    const all = new Map();
    for (const v of [...theirs, ...mine]) {
      const old = all.get(v.tag);
      if (!old) { all.set(v.tag, { ...v, files: [...v.files] }); continue; }
      for (const f of v.files) {
        const same = old.files.find(o => isApk(o) === isApk(f));
        if (same) old.files[old.files.indexOf(same)] = { ...f, size: f.size || (f.name === same.name ? same.size : 0) }; else old.files.push(f);
      }
      old.date = v.date || old.date; old.notes = v.notes || old.notes; old.changes = v.changes.length ? v.changes : old.changes; old.type = v.type; old.hotfix = v.hotfix || old.hotfix;
    }
    return [...all.values()].sort(newestFirst);
  };

  const size = f => (f.size ? Math.max(1, Math.round(f.size / 1048576)) + " MB" : "");
  const date = v => (v.date ? new Date(v.date + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "");
  function make(name, cls, text) { const e = document.createElement(name); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  // a link that downloads the file straight away, without opening another page
  const aim = (a, f) => { a.href = f.url; a.setAttribute("download", f.name); };

  // the Download buttons, one for each phone: the newest full version, or the newest test version if there is no full one yet.
  // Until that is known (or if nothing is found) they open the list of versions.
  const setButtons = list => {
    for (const p of Object.keys(PHONES)) {
      const mine = list.filter(v => has(v, p)), v = mine.find(x => !isTest(x)) || mine.find(x => x.type !== "dev") || mine[0];
      if (!v) continue;
      const f = v.files.find(PHONES[p][1]);
      document.querySelectorAll('[data-download="' + p + '"]').forEach(a => {
        aim(a, f);
        const about = a.querySelector("small"); if (!about) return;
        about.textContent = [v.tag.replace(/-(alpha|beta|dev|hotfix)\b/gi, ""), isTest(v) ? KINDS[v.type][0] : "", size(f)].filter(Boolean).join(", ");
        a.addEventListener("click", () => { if ($("note")) $("note").textContent = p === "ios" ? "Download started. It goes on the iPhone with AltStore or Sideloadly." : "Download started. Open the file to install it."; });
      });
    }
  };

  // a tag that looks like the ping in the app: a tinted pill, with signal bars for the kinds
  const tagOf = kind => {
    if (kind === "hotfix") return make("span", "tag hotfix", "Hotfix");
    if (PHONES[kind]) return make("span", "tag phone " + kind, PHONES[kind][0]);
    const t = make("span", "tag " + kind), bars = make("span", "bars");
    bars.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 4; i++) bars.append(make("i", i < KINDS[kind][1] ? "on" : ""));
    t.append(bars, KINDS[kind][0]);
    return t;
  };

  // client.html: the row of kinds to shift between, and Android, iOS and Hotfix, which work together with any of them.
  // What you chose is in the address (client.html#beta+hotfix, client.html#ios), so a link can open the page that way.
  const showKinds = (list, failed) => {
    const box = $("kinds");
    if (!box) return showList(list, failed);
    let now, phone, only;
    const read = () => { const asked = location.hash.slice(1).split("+"); now = asked.find(w => KINDS[w]) || "all"; phone = asked.find(w => PHONES[w]) || ""; only = asked.includes("hotfix"); };
    read();
    addEventListener("hashchange", () => { read(); show(); go(); });
    // a link to one kind or phone goes straight to the list
    const go = () => { if (location.hash.slice(1).split("+").some(w => KINDS[w] || PHONES[w] || w === "hotfix" || w === "all")) $("all").scrollIntoView(); };
    const phones = make("div", "seg"), phoneButtons = new Map();
    phones.setAttribute("role", "group"); phones.setAttribute("aria-label", "Phone");
    const group = make("div", "seg"), hot = make("button", "hot"), buttons = new Map();
    group.setAttribute("role", "group"); group.setAttribute("aria-label", "Kind of version");
    const fits = (v, k, p = phone, h = only) => (k === "all" || v.type === k) && (!p || has(v, p)) && (!h || v.hotfix);
    const count = (...choice) => list.filter(v => fits(v, ...choice)).length;
    const show = () => {
      for (const [k, b] of buttons) { b.setAttribute("aria-pressed", String(k === now)); const n = count(k); b.lastChild.textContent = n; b.classList.toggle("none", !n); }
      for (const [p, b] of phoneButtons) { b.setAttribute("aria-pressed", String(p === phone)); b.lastChild.textContent = count(now, p); }
      hot.setAttribute("aria-pressed", String(only)); hot.lastChild.textContent = count(now, phone, true);
      // with a phone chosen, only its own files are offered
      const shown = list.filter(v => fits(v, now)).map(v => (phone ? { ...v, files: v.files.filter(PHONES[phone][1]) } : v));
      const words = [only ? "hotfix" : "", now === "all" ? "" : KINDS[now][0], phone ? PHONES[phone][0] : ""].filter(Boolean).join(" ");
      showList(shown, failed, words && "There is no " + words + " version yet.");
    };
    const choose = () => {
      const words = [now === "all" ? "" : now, phone, only ? "hotfix" : ""].filter(Boolean);
      history.replaceState(null, "", words.length ? "#" + words.join("+") : location.pathname + location.search); show();
    };
    // every kind, also those with no version yet; with a single version there is nothing to choose
    for (const k of ["all", ...Object.keys(KINDS)]) {
      const b = make("button", k); b.type = "button";
      b.append(k === "all" ? "All" : KINDS[k][0], make("small"));
      b.addEventListener("click", () => { now = k; choose(); });
      buttons.set(k, b); group.append(b);
    }
    // pressing the chosen phone again shows both
    for (const p of Object.keys(PHONES)) {
      const b = make("button", "phone " + p); b.type = "button"; b.title = "Show only " + PHONES[p][0];
      b.append(PHONES[p][0], make("small"));
      b.addEventListener("click", () => { phone = phone === p ? "" : p; choose(); });
      phoneButtons.set(p, b); phones.append(b);
    }
    hot.type = "button"; hot.append("Hotfix", make("small")); hot.title = "Show only hotfixes";
    hot.addEventListener("click", () => { only = !only; choose(); });
    box.replaceChildren(...(list.length > 1 ? [group] : []), ...(Object.keys(PHONES).every(p => list.some(v => has(v, p))) ? [phones] : []), ...(list.some(v => v.hotfix) ? [hot] : [])); box.hidden = false;
    show(); go();
  };

  const opened = new Set();   // the drop-downs you opened stay open when you switch between the kinds

  // one row for each version: its tags, date and one line about it, the button on the right, and what's new as a drop-down
  const showList = (list, failed, none) => {
    const ul = $("versions"), status = $("status");
    if (!ul) return;
    ul.replaceChildren(...list.map(v => {
      const li = make("li"), files = make("div", "files");
      const head = make("div", "head");
      head.append(make("h2", "", v.tag.replace(/-(alpha|beta|dev|hotfix)\b/gi, "")), tagOf(v.type));
      if (v.hotfix) head.append(tagOf("hotfix"));
      for (const p of Object.keys(PHONES)) if (has(v, p)) head.append(tagOf(p));
      li.append(head, make("p", "meta", date(v)));
      for (const f of [...v.files].sort((a, b) => isApk(b) - isApk(a))) {
        const phone = PHONES[isApk(f) ? "android" : "ios"][0], a = make("a", "btn small", "Download");
        a.append(make("small", "", [phone, size(f)].filter(Boolean).join(", "))); a.setAttribute("aria-label", "Download " + v.tag + " for " + phone);
        aim(a, f); files.append(a);
      }
      li.append(files);
      const changes = v.changes.length ? v.changes : v.notes.split("\n").map(l => l.replace(/^\s*[-*•]\s*/, "").trim()).filter(Boolean);
      if (changes.length) {
        const more = make("details"), points = make("ul");
        points.append(...changes.map(c => make("li", "", c)));
        more.append(make("summary", "", "What's new"));
        if (v.notes && v.changes.length > 1) more.append(make("p", "notes", v.notes));
        more.append(points); more.open = opened.has(v.tag);
        more.addEventListener("toggle", () => { if (more.open) opened.add(v.tag); else opened.delete(v.tag); });
        li.append(more);
      }
      return li;
    }));
    status.textContent = failed ? (list.length ? "Some versions may be missing: GitHub couldn't be reached." : "The list couldn't be loaded. Check your connection and open this page again.")
      : list.length ? "" : none || "There is nothing to download yet.";
  };

  if (document.querySelector("[data-download]") || $("versions")) {
    let failed = false;
    const miss = () => { failed = true; };
    Promise.all([own(miss), releases(miss)]).then(([mine, theirs]) => {
      const list = merge(mine, theirs);
      setButtons(list); showKinds(list, failed);
    });
  }
})();
