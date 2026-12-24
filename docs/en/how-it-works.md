# How it works

[Português](../como-funciona.md) · **English**

## Why the official app doesn't run on a 2017 TV

Saimo TV for Samsung is a packaged web app (`.wgt`): HTML, CSS and a `saimo-tv.js` file with all
the code, compiled to ES5 JavaScript. It runs on the TV's own browser engine:

| TV year | Tizen | Engine |
|---|---|---|
| 2017 | 3.0 | Chromium 47 |
| 2018 | 4.0 | Chromium 56 |
| 2019 | 5.0 | Chromium 63 |
| 2020 | 5.5 | Chromium 69 |

The official package's `config.xml` asks for `required_version="5.5"`, and the TV refuses to
install an app that asks for a newer Tizen than its own. Lowering that number solves the
installation, but Chromium 47 is from 2015 and lacks several features that Saimo TV 3.6.1 uses:

| Feature | Available since | In Saimo TV 3.6.1, without it |
|---|---|---|
| CSS custom properties (`var(--color)`) | Chrome 49 | declarations with `var()` are ignored: colors, sizes and themes don't apply |
| flexbox `gap` | Chrome 84 | ignored: items end up stuck together wherever the app doesn't add margins instead (see below) |
| `inset` | Chrome 87 | ignored: a `position: fixed; inset: 0` layer doesn't cover the screen |
| `KeyboardEvent.key` | Chrome 51 | `e.key` is `undefined`, and the code that reads it doesn't recognize the key |
| `forEach` and `[...list]` on DOM lists (`NodeList`) | Chrome 51 | error (`TypeError`): the method doesn't exist and the list isn't iterable |
| `Object.getOwnPropertyDescriptors` | Chrome 54 | error (`TypeError`) when copying objects with `{...object}` |
| `AbortController` tied to `fetch` | Chrome 66 | request time limits don't work: a server that doesn't answer keeps the screen waiting forever |
| `play()` returning a Promise | Chrome 50 | `video.play().catch(...)` throws, because `play()` returns `undefined` |

The app itself already ships some fallbacks for older TVs, in `tv-native/src/core/polyfills.ts`
in the Saimo TV code: `isConnected`, `Object.entries`, `padStart`, `Promise.finally` and others.
It also adds margins in place of `gap` for many of its components (`sem-gap.css`), but not for
`gap` set from JavaScript or in the `style` attribute. The other items in the table have no
fallback in the app.

The compatibility layer also provides features that 3.6.1 doesn't use, or only uses when they
exist (`ResizeObserver`, `URLSearchParams`, `crypto.randomUUID`, `IntersectionObserver` and
others). They are there as a precaution, for newer versions of the app.

## The build (`scripts/construir.mjs`)

1. Gets `SaimoTV-Samsung.wgt`: downloads the requested version (3.6.1 by default) from the
   official releases page and keeps it in `build/cache`, or uses the file given with `--wgt`.
2. Reads the `.wgt` (a ZIP file) with its own dependency-free reader, which checks the CRC of
   every file and rejects paths that would land outside the destination folder.
3. Reads the version from `config.xml` and loads `patches/saimo-tv-<version>.mjs`. Checks the hash
   of the original `saimo-tv.js`: if it isn't the expected one, it stops (unless `--forcar`,
   "force", is given).
4. Prepares everything in memory and only then writes `build/app`:
   - `config.xml`: `required_version` becomes `3.0`;
   - `index.html`: gets `<script src="./polyfills.js"></script>` right before `saimo-tv.js`;
   - `polyfills.js`: a copy of [`src/polyfills.js`](../../src/polyfills.js);
   - `saimo-tv.js`: with the fixes applied ([patches.md](patches.md));
   - the original package's signatures are left out: Tizen Studio creates new ones.
5. Compares the hash of the final `saimo-tv.js` with the one of the version tested on the TV.

`scripts/instalar.ps1` does the rest: `tizen package` (packages and signs), `sdb connect` and
`tizen install`.

## The compatibility layer (`src/polyfills.js`)

An ES5 file loaded before the app. Each part only acts **when the feature is missing** on the
device (feature detection, not model detection), so on a newer TV it simply does nothing. The
only exception is the `window.__umDecodificador` flag ("single decoder"), which is set from the
`userAgent` on Tizen 2 and 3 (see [Multi tela](#multi-tela)).

### 1. Iterable DOM collections

`NodeList`, `HTMLCollection` and `DOMTokenList` get `forEach`, `Symbol.iterator`, `entries`,
`keys` and `values`. The app calls `forEach` on these lists (for example, on the result of
`querySelectorAll`) and converts them to arrays with `[...list]`, which requires
`Symbol.iterator`.

### 2. Newer JavaScript

`globalThis`, `Object.getOwnPropertyDescriptors`, `Object.hasOwn`, `Array.prototype.at`,
`findLast`, `findLastIndex`, `toSorted`, `toReversed`, `toSpliced`, `with`,
`String.prototype.at`, `matchAll`, `Promise.any`, `structuredClone` (via JSON),
`crypto.randomUUID` and a simple `Intl.RelativeTimeFormat` in Portuguese ("há 5 minutos", "5
minutes ago"),
and an `Intl.DisplayNames` with the most common countries and languages.

With `fetch` tied to the app's `AbortController`, time limits work again: the wait ends, although
the request itself isn't canceled.

It also replaces `Array.prototype.sort` with a **stable** version if the engine's isn't: the old
V8 doesn't keep the order of items that compare as equal, so the result of a sort could change
from one run to the next.

### 3. `URLSearchParams`

A complete implementation (`append`, `delete`, `get`, `getAll`, `has`, `set`, `sort`,
iteration, `toString`) and `URL.prototype.searchParams` tied to the URL's `search`.

### 4. `IntersectionObserver` and `ResizeObserver`

Emulated by periodic checks: every 400 ms, and right after scrolling, resizing, a key press or
the end of a transition, it measures the observed elements (`getBoundingClientRect`) and calls
the callback when the intersection or the size changes. Supports `root`, `rootMargin` and
`threshold`.

### 5. Keyboard

Chromium 47 only has `keyCode`. The layer adds `KeyboardEvent.prototype.key` and `code`, computed
from `keyCode`, including the Samsung remote keys (`10009` BACK, `403`–`406` colors, `427`/`428`
channel, `10252` play/pause and others). The constructor
`new KeyboardEvent('keydown', {key: 'Enter'})` also fills in `keyCode`.

### 6. Video and images

`HTMLMediaElement.prototype.play()` returns a `Promise`, which resolves on the `play`/`playing`
event and rejects on `error`. `HTMLImageElement.prototype.decode()` is emulated with
`load`/`error`.

### 7. Elements

`toggleAttribute`, `replaceChildren`, `getAttributeNames`, `scrollTo` and `scrollBy` on
elements, `DOMTokenList.replace`, and `x`/`y` on the rectangle returned by
`getBoundingClientRect()` (the old `ClientRect` only has `top`/`left`).

### 8. CSS

This is the largest part. The app has no `.css` files: it creates `<style>` elements and writes
the CSS into them through `textContent`. The layer intercepts these writes, keeps the original
text and writes a processed version:

- **CSS custom properties.** Collects the variables defined in rules that apply to `<html>`
  (`:root`, `html` and attribute selectors on `<html>`, such as `html[data-contraste]`) and the
  ones set with `document.documentElement.style.setProperty('--x', ...)`. Then it replaces each
  `var(--name, fallback)` with the final value, including variables inside variables. Since
  Chromium 47 doesn't accept `calc()` inside `calc()`, the inner `calc()`s become parentheses.
- **Reprocessing.** When the app changes a variable on `<html>`, or one of the theme and
  accessibility attributes (`data-tamanho`, `data-contraste`, `data-negrito`, `data-espacado`,
  `data-legivel`, `data-destacar`, `data-foco-forte`), all style sheets are reprocessed with the
  new values.
- **`gap`.** For each rule with `gap`, `row-gap` or `column-gap`, it creates equivalent rules with
  margins: `selector > * + * { margin-left: X }` in a row, `margin-top` in a column and
  `margin-right`/`margin-bottom` with `flex-wrap`. The direction comes from the rule itself or
  from other rules with the same selector. The generated rules go **before** the original CSS (so
  the items' own margins still apply), and `auto` margins are repeated **after** it, so that
  alignments aren't broken. Where the app's own `sem-gap.css` also applies, its rule wins,
  because it's more specific.
- **`gap` set from JavaScript.** `el.style.gap = '8px'`, `style.cssText = '...gap:8px'` and the
  `style` attribute become generated classes (`cgap-…`) with the same margin rules.
- **`inset`** becomes `top`/`right`/`bottom`/`left`, both in CSS and in `style.cssText`.
- **Prefixes:** `filter`, `clip-path`, `mask-image` and `appearance` get the `-webkit-` version;
  `font-variant-numeric: tabular-nums` gets `font-feature-settings: "tnum"`;
  `position: sticky` gets `-webkit-sticky`; `::placeholder` gets
  `::-webkit-input-placeholder`.

`<style>` elements created in other ways (through `innerHTML`, for example) are caught by a
`MutationObserver`.

Known limitations:

- only the variables defined for `<html>` are resolved. A variable defined in a component
  (`.card { --x: 4px }`) uses the `var()` fallback, or ends up with no value;
- margins imitate `gap` in most cases, but not all (for example, items hidden with
  `display: none` in the middle of a row, or a reversed `order`);
- the periodic checks of the observers have some processing cost, which wasn't measured.

### Diagnostics

The layer leaves three things on `window`, useful for [debugging](debugging.md):

| Name | What it is |
|---|---|
| `__compatInfo` | `{vars, gap}`: whether the engine supports CSS custom properties and `gap` natively |
| `__compatErros` | list of the unhandled errors since the app opened (message, file, line) |
| `__compatRefrescar()` | forces the CSS to be reprocessed |

## Multi tela

Multi tela ("multi-screen") plays two channels at the same time: one through Samsung's native
player (AVPlay) and the other through an HTML5 `<video>`. TVs with Tizen 2 and 3 have **a single
video decoder**. On the tested TV, when the second video starts, AVPlay pauses; resuming AVPlay
pauses the `<video>`. The two can't play together, so the option is hidden on these TVs (the
`multi-tela-um-decodificador` fix, turned on by `window.__umDecodificador`).

## The fixes to `saimo-tv.js`

They are described in [patches.md](patches.md): what each one fixes, why, and how to port them to
another Saimo TV version.
