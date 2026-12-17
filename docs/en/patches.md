# Fixes to `saimo-tv.js`

[Português](../patches.md) · **English**

The fixes are in [`patches/saimo-tv-3.6.1.mjs`](../../patches/saimo-tv-3.6.1.mjs) and are
applied by `construir.mjs`. Their ids and titles are in Portuguese; this page explains each one.

| Fix | What it fixes | Tested on the TV | Also on newer TVs? |
|---|---|---|---|
| `nav-historico-foco` | base: remembers the last focused items | yes | — |
| `nav-recuperar` | base: a function that moves the focus back to an item that exists | yes | — |
| `nav-ok-elemento-removido` | OK did nothing after the screen was redrawn | yes | yes ([#9][i9]) |
| `nav-foco-apos-ok` | the focus disappeared when OK redrew the screen | yes | yes ([#9][i9]) |
| `nav-setas-elemento-removido` | arrows sent the focus to the top menu after a redraw | yes | yes ([#9][i9]) |
| `nav-vigia-foco` | safety net: recovers lost focus after each key | yes | yes ([#9][i9]) |
| `nav-mesmo-eixo` | arrows jumped diagonally instead of going to the direct neighbor | yes | depends on the screen |
| `sinopse-camada` | the full synopsis didn't cover the screen (`inset`) | **no** | TVs up to 2022 ([#11][i11]) |
| `nav-ignorar-com-sinopse` | with the synopsis open, arrows and OK acted on what was behind it | **no** | yes ([#11][i11]) |
| `voltar-janelas-proprias` | BACK closed the window **and** changed screens | partly | yes ([#10][i10]) |
| `voltar-caixa-codigo` | BACK in the code or password box went to the home screen | yes | yes ([#10][i10]) |
| `multi-tela-um-decodificador` | Multi tela hidden where it can't work | yes | no (Tizen 2 and 3 only) |

"Tested on the TV": the fix was exercised on the 2017 TV ([testing](testing.md)). The synopsis
and new-version notice fixes were written from code analysis: during the tests it wasn't possible
to open a movie's detail page (the configured catalog was empty) or the notice (3.6.1 was the
latest version).

"Also on newer TVs" comes from analyzing Saimo TV's current code (December 2026): "yes" means the
cause doesn't depend on the browser. Only the 2017 TV was tested, but the focus and synopsis bugs
were also reproduced in a current Edge, with `SpatialNav.ts` and the synopsis code from Saimo TV's
source, unchanged. These cases were reported to Saimo TV on December 17, 2026: [#9][i9] (focus),
[#10][i10] (BACK) and [#11][i11] (synopsis).

[i9]: https://github.com/SaimoTV/Saimo-Site/issues/9
[i10]: https://github.com/SaimoTV/Saimo-Site/issues/10
[i11]: https://github.com/SaimoTV/Saimo-Site/issues/11

## Navigation: lost focus

**Fixes:** `nav-historico-foco`, `nav-recuperar`, `nav-ok-elemento-removido`,
`nav-foco-apos-ok`, `nav-setas-elemento-removido` and `nav-vigia-foco`.
**Original code:** `tv-native/src/core/SpatialNav.ts`.

**Symptom.** After changing a setting, closing a window or any other action that redraws the
screen, the remote seemed not to respond: OK did nothing, and the arrows sent the focus to the top
menu, or didn't move it. In Ajustes (Settings), for example, after OK on **Áudio Inteligente**
(volume normalization) the value changed, but the highlight disappeared; another OK changed
nothing, and the down arrow went to the top menu.

**Cause.** The navigation keeps the focused element (`currentElement`). When the screen is
redrawn, that element leaves the document and is replaced by a new, identical one. The navigation
stays attached to the old one:

- the arrows (`move`) compute the position from it, but the rectangle of an element outside the
  document is all zeros, in the top-left corner. Down or right, the "closest" item becomes the top
  menu; up or left, there is nothing;
- OK clicks it, off screen. The old listener still runs, but with the state of the previous
  render: in Ajustes, it saves the same value again, and nothing changes.

Saimo TV's current code still doesn't check whether the focused element is still in the
document. Reported in [#9][i9].

**Fix.**

- `nav-historico-foco` keeps the ids of the last 15 focused elements.
- `nav-recuperar` creates `B.recuperar()`: it focuses the most recent element in the history that
  still exists and can take focus; otherwise, the first item on the screen outside the top menu.
- `nav-ok-elemento-removido`: OK with the focus on a removed element focuses the new element with
  the same id (or recovers), instead of clicking the old one.
- `nav-foco-apos-ok`: if OK itself redrew the screen, the focus moves to the equivalent item.
- `nav-setas-elemento-removido`: the same, before moving with the arrows.
- `nav-vigia-foco`: 150 ms after each key is released, if the focus was left on a removed
  element, it recovers. It does nothing while the navigation is paused, or on the movie and series
  player screen, which handles its own focus.

## Navigation: arrows on the same row

**Fix:** `nav-mesmo-eixo`. **Original code:** `SpatialNav.ts` (`move`).

**Symptom.** On screens with misaligned items (settings, forms), an arrow sometimes went to an
item diagonally, on another row or column, instead of the direct neighbor.

**Cause.** Among the items in the arrow's direction, `move` picks the one at the shortest distance
(`calculateDistance`). The distance already weighs the sideways offset 2.5 times, but that's only
a weight: a closer diagonal item can still beat the neighbor on the same row (left and right) or
in the same column (up and down).

**Fix.** Items that overlap on the other axis take priority. If there are none, the closest one
wins, as before.

This one wasn't reported to Saimo TV: it's a behavior tweak, and the effect depends on the layout
of each screen.

## Full synopsis

**Fixes:** `sinopse-camada` and `nav-ignorar-com-sinopse`.
**Original code:** `tv-native/src/screens/FichaScreen.ts` (`abrirSinopseInteira`) and
`SpatialNav.ts` (`handleKeyDown`).

**Symptom** (not seen on the TV: it wasn't possible to open the synopsis during the tests).
According to the code, on TVs without `inset` the full synopsis opens without covering the
screen. In a test on a current Edge, with Saimo TV's source code, the arrows also moved the focus
on the detail page behind it, and OK didn't close the synopsis: it clicked the synopsis on the
detail page, which opened a new layer while the previous one closed. An OK after an arrow
triggered the button that had the focus behind it.

**Cause.**

- The layer uses `position:fixed; inset:0`. `inset` only exists since Chrome 87: without it, the
  layer has no position or size. This also affects TVs from 2020 to 2022 (Chromium 69 to 85),
  which the official app supports.
- The synopsis handles its own keys, but its listener is registered after the navigation's. As
  both are on `window`, in the capture phase, the navigation gets the key first, in any browser.

Reported in [#11][i11].

**Fix.** The layer gets the `tv-sinopse-aberta` class and `top/right/bottom/left: 0`. While it
exists, the navigation ignores the keys.

## BACK

**Fixes:** `voltar-janelas-proprias` and `voltar-caixa-codigo`.
**Original code:** `tv-native/src/main.ts` (`handleGlobalKeyDown`).

**Symptom.**

- With the Acessibilidade (accessibility) panel open, BACK closed the panel and, at the same
  time, changed screens (to the home screen). The same happens with the new-version notice
  (according to the code) and with the synopsis (reproduced in a browser); neither could be opened
  on the TV.
- In Ajustes, with the code or password box open (the parental control PIN, for example), BACK
  went to the home screen.

**Cause.** The global BACK handler runs before each window's listener (for the same reason as in
the synopsis) and doesn't know the windows are open. In Ajustes, it only knows the Account window
(`.tv-conta`); for everything else, it goes to the home screen. On the home screen, the BACK that
closed the new-version notice also counted towards exiting the app (two BACKs within 2 seconds
close the app).

The windows created together with the screens (the channel options in Ao vivo, the On Demand
filters and the player's subtitle menu) don't have this problem: their listener is registered
before the global one, and their `stopImmediatePropagation()` keeps the global one from running.
Reported in [#10][i10].

**Fix.**

- `voltar-janelas-proprias`: while one of these windows is open, the global handler does nothing
  and lets the window handle the key.
- `voltar-caixa-codigo`: BACK with the code box open presses its Cancel button; the focus goes
  back to the setting the box was opened from.

## Multi tela

**Fix:** `multi-tela-um-decodificador`.
**Original code:** `tv-native/src/components/ChannelDrawer.ts` and
`tv-native/src/screens/LiveScreen.ts` (`abrirOpcoes`).

**Symptom.** In Multi tela (two channels at once), when the second channel starts, the first one
pauses. Resuming one pauses the other.

**Cause.** Multi tela uses the native player (AVPlay) and an HTML5 `<video>` at the same time. The
tested TV (Tizen 3.0) can only decode one video at a time.

**Fix.** Where `window.__umDecodificador` is set (the compatibility layer sets it on Tizen 3 and,
as a precaution, on Tizen 2), the "Multi tela" option doesn't appear in the channel list or in the
channel options.

## Patch file format

Each Saimo TV version has its own file, `patches/saimo-tv-<version>.mjs`:

```js
export const versao = '3.6.1';
export const hashes = {
  wgt: '…',        // sha256 of the official SaimoTV-Samsung.wgt
  original: '…',   // sha256 of the saimo-tv.js inside it
  corrigido: '…',  // sha256 of saimo-tv.js with all the fixes (the one tested on the TV)
};
export const patches = [
  {
    id: 'nav-recuperar',
    titulo: '…',            // title, in Portuguese
    fonte: 'tv-native/src/core/SpatialNav.ts (novo método)',  // where the original code is
    requer: ['…'],          // optional: excerpts that must exist in saimo-tv.js
    depende: ['…'],         // optional: fixes that must have been applied before
    trocas: [['searched excerpt', 'new text'], /* … */],     // replacements
  },
];
```

Rules enforced by `construir.mjs`:

- each searched excerpt must appear **exactly once**;
- a replacement whose new text is already in the file counts as applied, so building twice
  doesn't break anything;
- without `--forcar` ("force"), any fix that doesn't fit stops the build;
- with `--forcar`, the fix is skipped **as a whole** (never halfway), and so are the fixes that
  depend on it (`depende`) and the ones whose required excerpts aren't found (`requer`);
- the new text must be **ES5**, which is what Chromium 47 understands (CI checks this).

`saimo-tv.js` is minified: names like `B`, `L`, `Se`, `Nn`, `_a23` and `_s208` change with every
version. That's why the excerpts are exact, and why `requer` checks that the names used in the
new text are the right ones.

## Porting to a new version

1. **See what still fits** (`--versao` picks the version, `--saida` the output folder):

   ```sh
   node scripts/construir.mjs --versao 3.6.2 --forcar --saida build/teste-3.6.2
   ```

   The output lists the skipped fixes and why, and shows the full hashes of the package and of the
   original `saimo-tv.js`.
2. **Find the equivalent code** for each skipped fix in the `saimo-tv.js` in
   `build/teste-3.6.2` (a formatter helps you read it, for example `npx prettier`). Look for text
   that minification doesn't change: `"nav-focused"`, `currentElement`, `getFocusables`,
   `isBackKey`, `".tv-conta"`, `"Multi tela"`, `inset:0;z-index:300`. Saimo TV's source code (the
   `fonte` field) helps you understand what each excerpt does.
3. **Create `patches/saimo-tv-3.6.2.mjs`** from the previous version's file: update `versao`,
   `hashes.wgt`, `hashes.original`, the excerpts (`trocas`) and the `requer` entries.
4. **Build without `--forcar`** until all the fixes fit:
   `node scripts/construir.mjs --versao 3.6.2`. Then run `npm test` and `npm run verificar-es5`.
5. **Test on a TV** with the checklist in [testing.md](testing.md). Only then put the final hash,
   which `construir.mjs` prints, in `hashes.corrigido`.
6. **Open a pull request** saying which TV you tested on.

If Saimo TV fixes one of these bugs in a new version, the corresponding fix simply leaves that
version's list.
