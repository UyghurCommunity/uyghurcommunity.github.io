# UyghurCommunity · ئۇيغۇرچە ئىجاد ئۈچۈن ئوچۇق قوراللار

The bilingual developer home for [UyghurCommunity](https://github.com/UyghurCommunity).

**Website:** <https://uyghurcommunity.github.io/>

A buildless, dependency-free catalog connecting ten public projects: Doppa, Doppa Kit, Uyghur Keyboard, Lughet API, Uyghur RTL Lab, Uyghur AI Eval, Uyghur UI, Doppa Studio, Uyghur Text, and Uyghur Starters. Seven projects offer eight versioned package artifacts, including the optional Uyghur UI React adapter; the studio is a local visual editor rather than an installable library.

## ئۇيغۇرچە

بۇ بەت ئۇيغۇرچە ئوچۇق مەنبەلىك تۈرلەرنىڭ ئورتاق باش بېتى. تۈرلەرنى ئىزدەش، تۈر بويىچە سۈزۈش، ئۇيغۇرچە/ئىنگلىزچە ئالماشتۇرۇش، يورۇق/قاراڭغۇ كۆرۈنۈش ۋە قاچىلاش بۇيرۇقىنى كۆچۈرۈشنى قوللايدۇ.

لۇغەت كۆزنىكى ھەقىقىي HTTP API غا ئۇلىنىدۇ. ئۇلىنىش بولمىسا ئوچۇق خاتالىق ئۇچۇرى چىقىدۇ؛ ياسالما جاۋاب كۆرسەتمەيدۇ. لۇغەت ۋە AI باھالاش سانلىق مەلۇماتلىرىنىڭ لايىھە ھالىتى بەتتە ئېنىق بەلگىلەنگەن.

[ئۇيغۇرچە UI تەجرىبىخانىسى](https://uyghurcommunity.github.io/uyghur-ui/lab.html)دا يېزىش رامكىسى، 4 مەدەنىيەت رەڭ قۇرغۇچى، 6 قاچىلىغىلى بولىدىغان بۆلەك ۋە 2 قوللىنىش قۇرۇلمىسى بار. [ئۇيغۇرچە](https://uyghurcommunity.github.io/uyghur-ui/guide/introduction.html) ۋە [English](https://uyghurcommunity.github.io/uyghur-ui/guide/en/introduction.html) جەمئىي 22 قوللانمىنى كۆرۈڭ.

[ئۇيغۇرچە UI نىڭ 6 ئەسلى جانلىق مىسالى](https://uyghurcommunity.github.io/uyghur-ui/interactions.html)نى كۇنۇپكا تاختىسى ۋە چەكمە ئېكران بىلەن سىناڭ. ھەر بىر مىسالنى CSS ۋە JavaScript قوشۇلغان مۇستەقىل HTML ھۆججىتى سۈپىتىدە چۈشۈرەلەيسىز. [قاچىلاش ۋە ئىشلىتىش قوللانمىسى](https://uyghurcommunity.github.io/uyghur-ui/guide/introduction.html)مۇ بار.

## What's on the page

- **Hero:** a live word gains one suffix at a time (كىتاب → كىتابلار → كىتابلىرىمىز → كىتابلىرىمىزغا). `@uyghurcommunity/grammar` computes each step in the browser. A pause button stops it, and it stays still under reduced motion.
- **Uyghur icons:** a band shows all 63 colour cultural icons from `@uyghurcommunity/ui` (doppa, dutar, atlas, nan, pomegranate…), labelled in the page language and linked to the Uyghur UI gallery. The whole site uses these icons instead of emoji or arrow characters: outline icons are CSS masks (`assets/icons.css`) that take the text colour, and each project card has its own icon. A test fails if an emoji or arrow character comes back.
- **01 / npm:** all 12 packages, filterable by area. Each detail panel shows version, environment, dependencies, license, what the package does, a copyable install command, a highlighted example and that example's real output, plus npm, source and docs links. Every package has a shareable link, for example `#pkg-grammar`.
- **02 / Playground:** type a Uyghur noun to see its full table of forms (8 cases × 5 number/possessor columns), or edit an ICU message and watch `@uyghurcommunity/intl` format it. Everything runs locally; nothing is sent to a server.
- **03 / Projects, 04 / Dictionary API, 05 / Contribute:** as before.

## Run locally

No package installation or build is required. From this directory:

```bash
python3 -m http.server 4173
```

Open <http://localhost:4173/>. Serve over HTTP, since the page loads ES modules and `projects.json`.

## Content and configuration

[`packages.json`](packages.json) holds the npm section: bilingual titles, summaries and three features per package, the install command (with an `install` override where a package needs companions, such as React for `ui-react`), and one example with its output. **Every example was run against the version on npm** (`verification` records how: `executed`, `executed-in-chromium` or `checked-against-source`). Update the example, output and version together when a package is released. In feature text, wrap code in backticks so it renders as isolated left-to-right `<code>`. `npm run check` validates the file, and a test checks that it lists exactly the packages in `projects.json`.

The live examples use copies of `@uyghurcommunity/grammar` and `@uyghurcommunity/intl` in [`assets/vendor/`](assets/vendor/README.md), whose README records versions and SHA-256 hashes. A test fails if a copy no longer matches.

[`projects.json`](projects.json) is the catalog and deployment configuration.

- `projects`: bilingual descriptions, categories, package names, source/demo/docs/release URLs, and pinned GitHub archive URLs. Optional `docsEnglish` switches the Docs link to English documentation when the interface is English.
- `additionalPackages`: extra installation artifacts belonging to existing project repositories, currently `@uyghurcommunity/ui-react` in `uyghur-ui`. Each needs a unique ID, repository slug, bilingual title, scoped package name, and matching pinned archive. `installablePackages(catalog)` combines these with project packages without adding project cards.
- `categories`: Uyghur and English filter labels.
- `dictionaryApiBase`: the live Lughet API origin. The widget appends `/v1/search?q=...&limit=5`.
- `registryStatus`: currently `published`. Every package is on npm under `@uyghurcommunity` (published with provenance and verified by a test install), so installation commands are plain `npm install @uyghurcommunity/<name>`. Under `pending`, the site instead shows the pinned GitHub archive in each entry's `archive` field and a notice that npm publication is pending.

The default API origin is `https://uyghurcommunity-lughet-api.vercel.app`. Change it only after verifying a replacement deployment, including CORS access from this website. A failed or unavailable API produces an honest error with a link to the offline dictionary demo. The widget never substitutes fixture data for live results.

The `archive` fields are kept as the fallback for `pending` mode and record the release each package was first distributed from. With `published`, they are optional and not shown.

[Uyghur UI Lab](https://uyghurcommunity.github.io/uyghur-ui/lab.html) combines a Uyghur writing field, keyboard and explicit reversible Unicode cleanup, a builder with **4 cultural themes**, **6 installable components**, and **2 composed application blocks** for a dashboard and article editor. The UI 0.4.0 core offers **110 SVG icons (63 cultural)**, the East Turkistan flag and sourced map assets. **22 guides** are available: [ئۇيغۇرچە](https://uyghurcommunity.github.io/uyghur-ui/guide/introduction.html) and [English](https://uyghurcommunity.github.io/uyghur-ui/guide/en/introduction.html). The optional `@uyghurcommunity/ui-react` 0.4.0 adapter is an eighth installation choice from the same UI repository, with its own release archive.

Its [Interactions gallery](https://uyghurcommunity.github.io/uyghur-ui/interactions.html) presents **6 original website demos**: embroidery spotlight, Doppa depth card, Atlas selection, envelope send, map comparison, and ornament ripple. Native buttons and ranges support keyboard and touch, respect reduced motion, and provide static feedback. Each demo offers a complete standalone HTML download with its CSS and JavaScript. Search for interactions, interactivity, motion, ئۆزئارا تەسىر, or جانلاندۇرۇش to find Uyghur UI; its hub Demo link opens the Lab, with the Interactions gallery available from the UI navigation. Core and React package archives are pinned to v0.4.0.

## Features

- Original animated digital loom with flowing threadwork, a moving shuttle, and project glyphs. A bilingual motion button pauses the decoration; reduced-motion settings, page visibility, and viewport visibility are respected. Project cards have scroll entrances and pointer highlights. All content remains available when motion or JavaScript is disabled; no animation library or external component code is bundled.

- Uyghur-first layout with a complete English interface toggle.
- Responsive design, original embroidery-inspired vector artwork, and dark/light appearance.
- Project search across both languages, tags, and package names, combined with category filters for culture, input, language, frontend, evaluation, creative tools, and starters. Project and package facts are derived from the catalog after loading.
- Source, demonstration, documentation, and release links for every project.
- Eight pinned GitHub archive or release-package installation commands and clipboard copy with a fallback.
- A real dictionary API playground with timeout, loading, empty, error, provenance, and draft-data states.
- Contribution links to real project issue trackers and the [Lughet entry proposal tool](https://uyghurcommunity.github.io/lughet-api/docs/contribute.html).
- Keyboard focus indicators, semantic controls, skip link, reduced-motion support, and polite status messages.

Uyghur text uses **ALKATIP Basma** Regular and Bold through the shared [Uyghur Fonts](https://uyghurcommunity.github.io/uyghur-fonts/) stylesheets, which use an installed copy or the files at `db.onlinewebfonts.com`. The open-license Noto Naskh Arabic from the same project is the next fallback, before system fonts. English text keeps system typography and code remains monospace. The `.alkatip-basma` helper applies RTL direction, embedded bidi handling, and a 2.2 line height. No font binaries are redistributed. Language and appearance preferences are the only data written to local storage. Project search is local. Dictionary queries are sent to the configured public API only when the visitor presses Search. There are no analytics or third-party scripts.

## Verify

Node.js 18 or newer is required only for development checks:

```bash
npm test
npm run check
```

The checks validate all ten project routes, eight package commands (including the same-repository React release asset), catalog structure, package archive safety, search/filter behavior, API query encoding, local assets, fragment links, DOM references, and CSS block balance. They do not replace a visual browser review.

## Publish

Use GitHub Pages from the `main` branch and repository root. This organization repository must be named `uyghurcommunity.github.io` to serve the root organization Pages address. `.nojekyll` is included; there is no build command.

## Contribute

Open an [issue](https://github.com/UyghurCommunity/uyghurcommunity.github.io/issues) for corrections, new ideas, or accessibility problems. A new project listing needs bilingual text, a working source URL, a working demonstration, and accurate status labels. Preserve draft-data and pending-registry notices until those statuses actually change.

## License

[MIT](LICENSE). The artwork in `assets/mark.svg` and the inline hero illustration are original project assets.
