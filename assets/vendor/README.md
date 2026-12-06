# Vendored packages for the live examples

These MIT-licensed files power this website's live examples (`src/hero-word.js`,
`src/showcase.js` and `src/playground.js`). They are copied from the published npm
packages, so the site needs no build step or package installation.

| Package | Upstream file | Local file | SHA-256 |
| --- | --- | --- | --- |
| `@uyghurcommunity/intl@0.1.1` | [src/index.js](https://github.com/UyghurCommunity/uyghur-intl/blob/main/src/index.js) | `intl/index.js` | `0fe919d4691366a251a83d092352978642d5786c03c20d11a01f21023f1b6475` |
| `@uyghurcommunity/intl@0.1.1` | [src/message.js](https://github.com/UyghurCommunity/uyghur-intl/blob/main/src/message.js) (import path changed, see below) | `intl/message.js` | `2178f21b8c13f46974deadd12adf03ea8e62bfd10ba7ef861cb060ad17343447` |
| `@uyghurcommunity/intl@0.1.1` | [src/list.js](https://github.com/UyghurCommunity/uyghur-intl/blob/main/src/list.js) | `intl/list.js` | `f1411e5418f354475076bfd7e72fa85dc8071f97d9471e0509d79e09eb0113bb` |
| `@uyghurcommunity/intl@0.1.1` | [src/inflect-value.js](https://github.com/UyghurCommunity/uyghur-intl/blob/main/src/inflect-value.js) (import path changed, see below) | `intl/inflect-value.js` | `bde5bb0f95a5f612cff2c93d5aede61e407794052a1675365823d87670020d16` |
| `@uyghurcommunity/intl@0.1.1` | [src/numbers.js](https://github.com/UyghurCommunity/uyghur-intl/blob/main/src/numbers.js) | `intl/numbers.js` | `68314e1a45eaae86d2e90adaf32243472b1b790421fb07cbba4d8403b0a22a94` |
| `@uyghurcommunity/intl@0.1.1` | [LICENSE](https://github.com/UyghurCommunity/uyghur-intl/blob/main/LICENSE) | `intl/LICENSE` | `7192118f864a49b9561cac4a0eada5a757baa81514b61a908bc337a58964e667` |
| `@uyghurcommunity/grammar@0.1.0` | [src/index.js](https://github.com/UyghurCommunity/uyghur-grammar/blob/main/src/index.js) | `grammar/index.js` | `d73b74f01d8e46a3417f0c5c27ada502797ac4513764670ccbb7b2ea42a1673f` |
| `@uyghurcommunity/grammar@0.1.0` | [src/noun.js](https://github.com/UyghurCommunity/uyghur-grammar/blob/main/src/noun.js) | `grammar/noun.js` | `91314b809dea5573cebf66b161ae27d372e3c797baa6a0e3c796c3eac130121b` |
| `@uyghurcommunity/grammar@0.1.0` | [src/harmony.js](https://github.com/UyghurCommunity/uyghur-grammar/blob/main/src/harmony.js) | `grammar/harmony.js` | `6940e6047bf3c538bf6b0c3608f1588384b7f3b990094195ffed90bb4651e31d` |
| `@uyghurcommunity/grammar@0.1.0` | [src/data.js](https://github.com/UyghurCommunity/uyghur-grammar/blob/main/src/data.js) | `grammar/data.js` | `3324292a3f1dbc2db0b7ebf179d98ab5f87ef683f6b33bc33ac10d8213ad1dce` |
| `@uyghurcommunity/grammar@0.1.0` | [LICENSE](https://github.com/UyghurCommunity/uyghur-grammar/blob/main/LICENSE) | `grammar/LICENSE` | `7192118f864a49b9561cac4a0eada5a757baa81514b61a908bc337a58964e667` |

Source versions: `@uyghurcommunity/intl` 0.1.1 and `@uyghurcommunity/grammar` 0.1.0,
copied from the npm tarballs on 2026-12-05. Every file is byte-identical to npm except
for one line. In `intl/inflect-value.js` and `intl/message.js`, the first line imports
`'../grammar/index.js'` instead of `'@uyghurcommunity/grammar'`, so the page works
in the browser without a bundler or import map. Each package's MIT notice is kept in
its local `LICENSE`.

To update: copy the new release's `src/*.js` and `LICENSE`, repeat the one-line
import change, record the new hashes here, and rerun `npm test`.

## Uyghur UI icons

`ui-icons/` holds the icon set from `@uyghurcommunity/ui@0.4.0`, copied unchanged from
the npm tarball: the 111 outline icons (`*.svg`), the 63 colour cultural icons
(`color/*.svg`), `icon-catalog.json` with their Uyghur and English names, and the
package's `LICENSE` and `THIRD_PARTY_NOTICES.md`. Two lines of the notices were later
edited to match Uyghur UI's own notices: the map is cited by its feature ID `CHN-1756` and
the UNESCO link uses its short URL. The site uses them instead of
emoji and arrow characters, and shows every colour icon in the icon band.

| Files | Combined SHA-256 |
| --- | --- |
| 176 | `d6cca093a10c2bf12396fd7defb8fa4dd6446a5861ff5b0277634e5f5a4ee699` |

The combined hash is `sha256sum` over the sorted list of each file's
`sha256sum` (`cd ui-icons && find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum`).
