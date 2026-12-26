# Skyblock Client website: editing guide

How the website works, where every part lives, and how to change the common things yourself, no coding experience needed.
For putting it online, see **SETUP.md**.

---

## How the site works

A static website: plain HTML and CSS with one small script. No build step, no frameworks, nothing to install. You edit a file, upload it, and it's live.

### The pages
- **`index.html`** is the home page: the two Download buttons and the islands (`.hero`), the tour of the app (`.tour`), the gradient maker (`.grad`) and the questions (`#faq`).
- **`mods.html`** is Mods for Minecraft: one `<article class="mod">` for each mod. Its file and pictures are in `assets/mods/`. For a new version, add the new `.jar`, then change the link, the version and the size. Atomic Chat UI is one file for many Minecraft versions: the drop-down (`<select id="mc">`) lists them, and each `value` is the oldest Fabric Loader that version needs.
- **`versions.html`** is the list of versions. The rows are made by `script.js`.
- **`guide.html`** (setup guide), **`privacy.html`** and **`404.html`** ("not found") are text pages.
- **Every page has the same top bar and footer, written out in each file.** When you change a menu link or the footer, change it in all six pages.

### After changing `style.css` or `script.js`
Browsers keep both files for a while. Every page asks for them as `style.css?v=4` and `script.js?v=4`: raise that number in all six pages when you change either file. Otherwise people who visited before can get the new page with the old look.

### The look
- **Two styles: Smooth and Fast.** Smooth is the normal one and looks like skyblock.net, with its own colours. Fast is ours: pixel headings and green buttons. The switch in the top bar changes `data-look` on `<html>` and remembers it (`localStorage`, key `look`).
- **Each style has a light and a dark version,** so there are four sets of colours at the top of `style.css`: `:root` (Fast, dark), `:root[data-theme="light"]` (Fast, light), and the same two with `data-look="smooth"`.
- **What isn't only a colour** (cards, centred title, round buttons) is in the last part of `style.css`, under "Smooth".
- **To make Fast the normal one:** in the line with `<script>` at the top of every page, change `k||"smooth"` to `k||"fast"`.
- **Flat on purpose:** solid colours only, no gradients and no blur.
- **Three fonts:** Monocraft and Open Sans (Fast), Montserrat (Smooth headings). They are in `assets/fonts/`, so nothing is loaded from another site.
- **The islands on the home page** are one drawing (an SVG inside `index.html`). By day it has the sun, at night the moon and stars. Tapping one makes the player hop there (`script.js`, "the islands").

| Variable | What it colours |
|---|---|
| `--bg` | the page and the top bar |
| `--band` | every second section, and the code words |
| `--line` | every line between things |
| `--text`, `--muted` | normal text, and the softer text under headings |
| `--link` | links and the keyboard focus ring |
| `--btn`, `--btn-edge`, `--btn-over` | the buttons, their edge, and the colour under the mouse |
| `--nav`, `--on-nav` | the top bar and its text |
| `--card`, `--foot` | Smooth only: the cards and the footer |
| `--sky`, `--far`, `--cloud` | the first screen: the sky, the far islands, the clouds |
| `--shade` | how bright the islands are (dimmed at night) |
| `--lamp` | the sun and moon in the day / night button |
| `--frame` | the edge around the phone screenshots |

### The day / night button
1. **Before the page shows,** one line in every page's `<head>` sets `data-theme` on `<html>`: the choice saved in the browser (`localStorage`, key `theme`), or else the device's light / dark setting. That's why there is no flash of the wrong colours.
2. **The colours follow** because every colour in `style.css` is a variable that changes with `data-theme`.
3. **The button's picture follows too.** It is one small SVG with three parts: a sun disc, eight rays, and a "bite" circle hidden in a mask. In light mode it is a sun. In dark mode the disc grows (`scale(1.75)`), the bite circle slides across it so it becomes a crescent, and the rays shrink away and fade. These are CSS transitions of about half a second, switched off for people whose device asks for less motion.
4. **When you press it,** `script.js` flips `data-theme`, saves the choice, changes the button's label ("Switch to light mode" / "Switch to dark mode"), and changes the phone's address-bar colour (`theme-color`).
5. **Without JavaScript** the page stays dark and the button does nothing.

### The downloads
1. **`script.js` collects the versions.** It asks GitHub which files are in this repo's `assets/downloads/` folder and adds what `versions.json` in that folder says about them (date, what's new). If the app's own repo is public, the files in its releases are added too. The same version in both becomes one, with the file from the folder.
2. **The two Download buttons** (`data-download="android"` and `"ios"`) each get the newest full version for that phone. If there is none, the newest Beta or Alpha, and only then a Dev version. Pressing it downloads the file straight away, and a line under it says what to do next.
3. **`versions.html`** gets one row per version: its name, whether it is a test version, the date, its button on the right with the size, and what's new as a drop-down. The lines the Build APK workflow writes into every release by itself are left out.
4. **GitHub's answer is kept for 10 minutes** in the browser (`sessionStorage`, keys starting with `github:`), so moving between pages doesn't ask again (GitHub allows 60 questions an hour from one network).
5. **If nothing can be found,** the button opens the Versions page, and that page says what went wrong.
6. **This website's repo must be public.** The app's repo only needs to be if you want its releases listed.

### The rest of the script
- **Phone menu:** the ☰ button opens and closes the links on small screens.
- **The tour:** each button in `.tour-list` shows the screen named in its `aria-controls`.
- **The gradient maker:** colours each letter between the two colours, and copies the text as `#RRGGBB` before each letter.
- **Footer year:** fills `<span id="year">`.

### What the site never does
- **No cookies, no analytics, no trackers, no ads.**
- **The only things it keeps in the browser:** the day / night choice (`theme`), the style (`look`) and the list of versions for 10 minutes (`github:…`).
- **The only place it talks to is GitHub,** for the list of versions and the files.

---

## How to find something in a file

Everything below is pointed to by **file name + a name inside it** (e.g. `style.css › .hero`), not by line numbers, because line numbers change with every edit.

On GitHub:
1. Open the file.
2. Press **Ctrl + F** and type the name, e.g. `.hero` or `id="faq"`.
3. To edit: click the ✏️ pencil, change it, then **Commit changes**.

What the words in the files mean:

| Word | Meaning |
|---|---|
| `<div class="grad">…</div>` | a piece of the page; `class` says how it looks |
| `<a href="guide.html">` | a link |
| `id="faq"` | a name for one place on the page (so `index.html#faq` can jump to it) |
| `.grad { … }` in `style.css` | the look of everything with `class="grad"` |
| `--btn: #2f7a24;` | a colour: `#` followed by the colour's hex code |
| `var(--btn)` | "use the colour called `--btn`" |
| `/* text */` or `<!-- text -->` or `// text` | an explanation for people; the browser ignores it |

---

## Every file and what's inside

| File › part | What it is |
|---|---|
| `index.html` | the home page |
| `index.html › <head>` | the title, description, link preview (`og:`) tags, the icon, and the one line that sets light or dark before the page shows |
| `index.html › header.nav` | the top bar: logo, links, the ☰ button and the day / night button |
| `index.html › .hero` | the title, the Download button (`data-download`) with the version in it (`id="version"`), the line under it (`id="note"`) and the islands (`<svg class="scene">`) |
| `index.html › #screenshots` | the row of phone screenshots: one `<figure>` each, with a day (`d`) and a night (`n`) picture, a title and a line about it |
| `index.html › .tour` | the parts of the app: a `<button>` with a name and a sentence, and a picture for each |
| `mods.html › .mod` | one mod |
| `index.html › .shot` | the Sky Hop pictures: `d` shows by day, `n` at night |
| `index.html › #faq` | the questions: one `<details>` each |
| `index.html › footer` | the copyright line (with `id="year"`), the "not affiliated" line and the links |
| `versions.html` | the list of versions (`id="versions"`, filled by `script.js`) and the line under it (`id="status"`) |
| `guide.html` | the setup guide for players: numbered install steps, then short sections |
| `privacy.html` | what the app does and doesn't do with data |
| `404.html` | the "not found" page |
| `style.css › :root` | the dark colours; `:root[data-theme="light"]` has the light ones |
| `style.css › .nav, .links, .icon-btn` | the top bar, its links, and the round buttons; the ☰ button is hidden on wide screens |
| `style.css › .mode` | the day / night button: how the sun turns into the moon |
| `style.css › .hero, .scene` | the first screen and its islands |
| `style.css › .btn` | the buttons |
| `style.css › section, .tour, .grad, .shot, details` | the page sections, the tour, the gradient maker, the pictures and the questions |
| `style.css › .look` | the Fast / Smooth switch |
| `style.css › .versions` | the list of versions |
| `style.css › .doc` | the text pages |
| `style.css › footer` | the footer |
| `script.js › CONFIG` | this website's repo (`site`), the folder with the app files (`folder`) and the app's repo (`repo`) |
| `script.js › day / night` | the button, the saved choice, the label and the address-bar colour |
| `script.js › the versions` | reading both places (`own`, `releases`), putting them together (`merge`), the Download buttons (`setButtons`) and the list (`showList`) |
| `assets/logo.svg` | the logo and the browser-tab icon |
| `assets/downloads/` | the app files people download, and `versions.json` with their dates and what's new |
| `assets/tabs/` | the app's tab icons |
| `assets/fonts/` | the fonts and their licences |
| `assets/screenshots/` | pictures of the app |
| `assets/preview.png` | the picture for link previews |
| `robots.txt` | lets search engines in |
| `.nojekyll` | tells GitHub Pages to serve the files as they are |
| `SETUP.md` | how to put the site online |
| `EDITING.md` | this guide |

---

## Common edits (copy and adapt)

### Change the button colour
In `style.css`, change `--btn`, `--btn-edge` and `--btn-over`, once for each of the four sets of colours at the top. White text sits on it, so keep it fairly dark.

### Change the dark or light colours
In `style.css`, `:root` is dark and `:root[data-theme="light"]` is light. Each has the same variables (`--bg`, `--band`, `--line`, `--text`, `--muted`, `--link`, `--sky`…). Change them in pairs, and keep the text colours well apart from the background colours so it stays readable.

### Change the sun and moon
- **Their colour:** `--lamp` (one value for dark, one for light).
- **How fast it turns:** the `.5s` values in `style.css › .mode`.
- **Turn the animation off:** delete the three `transition:` parts in `.mode`; it still switches, just instantly.

### Change a feature, or add one
In `index.html › .tour`, copy one `<button role="tab">…</button>` and its `<div role="tabpanel">…</div>`, and give both a new name (`t-name`, `p-name`).

### Change the tabs or the questions
- **Questions:** each `<details><summary>Question</summary><p>Answer</p></details>` is one.

### Add a version
Upload the APK to `assets/downloads/`. **SETUP.md**, step 1, shows how.

### Give a version its tags
Add `"tags"` to it in `assets/downloads/versions.json`:
```json
{ "file": "SkyblockClient-v0.2.3.apk", "date": "2027-01-05", "tags": ["Full Release", "Hotfix"], "notes": "…" }
```
- **One kind:** `"Full Release"`, `"Beta"`, `"Alpha"` or `"Dev"`. Leave it out and the file's name decides: `-beta`, `-alpha` or `-dev` at the end, and nothing means Full Release.
- **`"Hotfix"` is an extra** next to any of them.
- **The buttons on top of the list** switch between the kinds. **Android**, **iOS** and **Hotfix** work together with them: Beta + Hotfix shows only beta hotfixes. Press one again to turn it off.
- **Android and iOS** aren't written anywhere: an `.apk` gives the row the Android tag, an `.ipa` the iOS tag. A link can open the page that way: `versions.html#beta`, `versions.html#ios` or `versions.html#beta+hotfix`.
- **The Download button** gets the newest Full Release. Without one: the newest that isn't Dev.
- **Their colours** are `--full`, `--beta`, `--alpha`, `--dev` and `--hotfix` in `style.css` (dark and light). **Names and bars:** `script.js › KINDS`.

### Change what's new in a version
It's the **What's new** drop-down in the version's row. Both parts are in `assets/downloads/versions.json`:
- **`"notes"`:** one line about the version.
- **`"changes"`:** the list, one point per text: `"changes": ["First point.", "Second point."]`. Without it, the drop-down shows `"notes"`.

For a version that's only in the app's releases, it is the text of that release on GitHub.

### Change the menu links
They are in `<nav class="links">` in the top bar, **and the same list is in every page.** Change all five. The link for the page you're on has `class="on"`.

### Add a page
1. Copy `privacy.html` and rename it, e.g. `help.html`.
2. Change its `<title>`, the description and the text inside `<div class="wrap doc">`.
3. Add a link to it in the menu and footer of every page.

### Change the words on the setup guide or privacy page
`guide.html` and `privacy.html`. **Keep the privacy page true to what the app does:** if you add the Ad.kt drop-in or anything that talks to a new server, say so there.

### Change the logo
Replace `assets/logo.svg` (keep the name), or point the `<img>` and the `<link rel="icon">` at a new file. Don't use Mojang's or the server's logos.

### Change which GitHub repositories the site uses
`script.js › CONFIG`: `site` is this website's repo (where the app files are), `repo` is the app's (its releases).

### Add screenshots
To change one of the phone screenshots, replace its two files (`chat-day.webp` and `chat-night.webp`, 600 × 1230). The two map pictures (`map.webp`, `map-3d.webp`) have one file, because the map is dark in both. To add a phone, copy a `<figure>` in `#screenshots`; the row gets longer by itself. To add another section:
1. Put the pictures in `assets/screenshots/`.
2. In `index.html`, add a section like this one:
```html
<section><div class="wrap">
  <h2>What it looks like</h2>
  <img class="shot" src="assets/screenshots/map.png" alt="The map">
</div></section>
```

### Get a picture in link previews (Discord, social media)
The picture is `assets/preview.png`. Some sites only show it when the address is complete: set `<meta property="og:image" content="https://<your-site>/assets/preview.png">` in each page.

---

## Where every file goes

```
website/
├── index.html  versions.html  guide.html  privacy.html  404.html     the pages (each has the same top bar and footer)
├── style.css                                                         the whole look (flat colours)
├── script.js                                                         day / night, phone menu, downloads
├── robots.txt  .nojekyll
├── SETUP.md  EDITING.md                                              the guides
└── assets/
    ├── logo.svg  preview.png                                         logo and browser-tab icon; the link picture
    ├── downloads/                                                    your own app files and versions.json
    ├── fonts/  tabs/                                                 the fonts and the tab icons
    └── screenshots/                                                  pictures of the app
```
Keep the folders as they are: the pages find `style.css`, `script.js` and `assets/` by these names.

---

## Safe-editing rules

1. **Change one thing, then look.** Open `index.html` in a browser after each change, in both light and dark (press the button).
2. **Keep tags balanced.** Every `<div>` needs its `</div>`, every `"` its partner. A missing one can move half the page.
3. **Don't rename these:** the ids `theme`, `menu`, `links`, `note`, `score`, `versions`, `status`, `kinds`, `year`, everything starting with `grad-` and `moon-mask`, and the `data-download` and `data-look` attributes. `script.js` looks for them by name.
4. **Keep the one-line `<script>` in every page's `<head>`.** Without it the page flashes the wrong colours when it opens.
5. **Use the colour variables, not fixed colours** (`var(--text)`, not `#fff`), so both themes stay right. The islands are the one place with fixed colours, on purpose.
6. **No gradients.** The site is flat on purpose; use a solid colour.
7. **Keep the footer's "Not affiliated with skyblock.net, Mojang or Microsoft" line.**
8. **To undo a change:** open the file's **History** on GitHub, open the commit before, and copy the old version back.
