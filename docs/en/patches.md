# Fixes to `saimo-tv.js`

[Português](../patches.md) · **English**

The fixes are in [`patches/saimo-tv-3.6.1.mjs`](../../patches/saimo-tv-3.6.1.mjs) and are
applied by `construir.mjs`. Their ids and titles are in Portuguese; this page explains each one.

| Fix | What it fixes | Tested on the TV | Also on newer TVs? |
|---|---|---|---|
| `nav-historico-foco` | base: remembers the last focused items | yes | — |
| `nav-recuperar` | base: a function that moves the focus back to an item that exists | yes | — |
| `nav-ok-elemento-removido` | OK did nothing after the screen was redrawn | yes | yes (#9) |
| `nav-foco-apos-ok` | the focus disappeared when OK redrew the screen | yes | yes (#9) |
| `nav-setas-elemento-removido` | arrows sent the focus to the top menu after a redraw | yes | yes (#9) |
| `nav-vigia-foco` | safety net: recovers lost focus after each key | yes | yes (#9) |
| `nav-mesmo-eixo` | arrows jumped diagonally, or to the top menu, instead of going to the direct neighbor | yes | depends on the screen |
| `sinopse-camada` | the full synopsis didn't cover the screen (`inset`) | yes | TVs up to 2022 (#11) |
| `nav-ignorar-com-sinopse` | with the synopsis open, arrows and OK acted on what was behind it | yes | yes (#11) |
| `voltar-janelas-proprias` | BACK closed the window **and** changed screens | partly | yes (#10) |
| `voltar-caixa-codigo` | BACK in the code or password box went to the home screen | yes | yes (#10) |
| `multi-tela-um-decodificador` | Multi tela hidden where it can't work | yes | no (Tizen 2 and 3 only) |
| `catalogo-404-com-parametro` | some servers reject (404) requests with `?t=…`, so the catalog came back empty; and a silent server kept the screen waiting | yes | yes |
| `ondemand-mensagem-falha` | On Demand said "no catalog available" when the address didn't open; it now names it and retries every 30 s | partly | yes |
| `ondemand-filtro-sem-acervo` | with the catalog down, filtering blamed the chosen filters | **no** | yes |
| `ondemand-novelinhas` | Novelinhas (short soaps) didn't open with a filter on or without the movie catalog | partly | yes |
| `ondemand-escolha-escondida` | a slow filter picker opened hidden on another screen and blocked the arrows | computer only | yes |
| `detalhes-falha-passageira` | a passing failure loading the details lasted until the app was restarted | computer only | yes |
| `kids-novelinhas-e-addons` | in the Kids profile, Novelinhas and the Origem (source) filter ignored the age limit | **no** | yes |
| `titulos-numero-e-acento` | titles starting with a digit, symbol or accented letter found no sources | partly | yes |
| `ficha-sinopse-com-setas` | the synopsis couldn't be reached with the arrows | yes | yes |
| `ficha-sem-sinopse` | without a synopsis, "Carregando…" (loading) stayed forever | computer only | yes |
| `ficha-capa-certa` | the detail page showed the previous title's poster | computer only | yes |
| `ficha-parecidos` | "Títulos Parecidos" (similar titles) only appeared after opening Search | yes | yes |
| `ator-foco` | on the actor screen, OK acted on the hidden detail page | computer only | yes |
| `novelinha-erro` | an episode that didn't open left a black screen, with no message | computer only | yes |
| `voltar-do-filme` | BACK during a movie went to the home screen instead of the detail page | yes | yes |
| `voltar-da-ficha` | BACK on the detail page did nothing or looped with the actor screen | yes | yes |
| `voltar-lista-de-fontes` | BACK with the sources list open also left the screen | yes | yes |
| `player-saida-ao-carregar` | leaving while the source was loading let the movie play behind another screen | yes | yes |
| `player-fim-do-filme` | at the end of a movie, the app stayed stuck in the player | yes (with an episode) | yes |
| `episodio-visto-certo` | with gaps in the list's numbering, the wrong episode was marked as watched | partly | yes |
| `menu-relogio` | the clock covered the Settings button | yes | no (only without `gap`) |
| `conta-centrada` | the Conta Saimo (account) e-mail and password fields were misaligned | computer only | no (only without `gap`) |
| `nav-ok-elemento-escondido` | in full-screen live TV, OK pressed a hidden button: it jumped to another channel or changed the favorites | yes | yes |
| `proximo-episodio-cancelar` | Cancelar (cancel), BACK and the "Não" (no) setting didn't stop the next episode from starting | partly | yes |
| `continuar-proximo-episodio` | stopping at the end of an episode removed the series from "Continuar assistindo" (continue watching); it now points to the next one | yes | yes |
| `canal-tentar-de-novo` | a channel that had failed couldn't be chosen again, and the message disappeared | computer only | yes |
| `listas-proprias-sem-servidor` | with the main channel server down, the user's own playlists disappeared too | computer only | yes |
| `canal-transmissao-acabou` | when the stream dropped, the picture froze; it now reconnects | computer only | yes |
| `ultimo-canal` | opening on "Último Canal" (last channel) showed the list but played nothing | yes | yes |
| `ao-vivo-vazio` | with no channels, the panel was empty, with no explanation | yes | yes |
| `inicio-listas-proprias` | with only the user's own playlists, "Ao vivo agora" (live now) on the home screen was empty | computer only | yes |
| `aviso-versao-hora-certa` | the new-version notice opened over a channel, and the keys acted on both | computer only | yes |
| `aviso-versao-endereco` | the notice said to install the official package, which this TV refuses | **no** | no |
| `radio-fora-do-ar` | a radio station that didn't open still said "AO VIVO" (live) | computer only | yes |
| `radio-voltar` | BACK from a radio station went to the first one, not the chosen one | yes | yes |
| `radio-vazia` | with no radio stations, the On Demand text appeared | computer only | yes |
| `guia-canal-atual` | the guide always opened on the first channel | yes | yes |
| `eventos-vazio` | without internet, it said there were no games (text change only) | **no** | yes |
| `perfis-foco` | the focus jumped after changing an option | partly | yes |
| `listas-foco` | after "Atualizar" (refresh), the focus jumped to "Salvar endereços" (save addresses), and another OK restarted the app | computer only | yes |
| `historico-limpo` | "Limpar Histórico" (clear history) didn't show that it had worked | computer only | yes |
| `conta-muda-endereco` | a movie address changed on another device only took effect after restarting the app | **no** | yes |

"Tested on the TV": the fix was exercised on the 2017 TV ([testing](testing.md)). "Computer only"
means tested in Chromium 47 or a current Edge on a computer, with made-up lists and a simulated player. The ones marked "no" come from code
analysis. The new-version notice fix (part of `voltar-janelas-proprias`) wasn't tested on the TV
either.

"Also on newer TVs" comes from analyzing Saimo TV's current code (December 2026): "yes" means the
cause doesn't depend on the browser. Only the 2017 TV was tested, but the focus and synopsis bugs
were also reproduced in a current Edge, with `SpatialNav.ts` and the synopsis code from Saimo TV's
source, unchanged. These cases were reported to Saimo TV on December 17, 2026: #9 (focus),
#10 (BACK) and #11 (synopsis).


The Saimo TV source repository (`SaimoTV/Saimo-Site`) was no longer public by December 24, 2026,
and neither are issues #9, #10 and #11 mentioned on this page. The paths under "original code" refer
to that repository. [saimo-downloads](https://github.com/SaimoTV/saimo-downloads/releases) only has
the package of the current version (3.12.0) left; 3.6.1 was removed.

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
document. Reported in #9.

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
wins, as before. Sideways arrows also no longer jump from an item on the screen to the top menu.

This one wasn't reported to Saimo TV: it's a behavior tweak, and the effect depends on the layout
of each screen.

## Full synopsis

**Fixes:** `sinopse-camada` and `nav-ignorar-com-sinopse`.
**Original code:** `tv-native/src/screens/FichaScreen.ts` (`abrirSinopseInteira`) and
`SpatialNav.ts` (`handleKeyDown`).

**Symptom** (seen in a browser, before the fix).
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

Reported in #11.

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
Reported in #10.

**Fix.**

- `voltar-janelas-proprias`: while one of these windows is open, the global handler does nothing
  and lets the window handle the key.
- `voltar-caixa-codigo`: BACK with the code box open presses its Cancel button; the focus goes
  back to the setting the box was opened from.

## On Demand: empty catalog

**Fixes:** `catalogo-404-com-parametro`, `ondemand-mensagem-falha` and the other `ondemand-…` ones.

**Symptom.** With a valid movie address, On Demand showed "Nenhum catálogo disponível" (no catalog
available).

**Cause.** The app adds `?t=<time>` to some requests (the rows, the title index and the sources) to
avoid getting an old copy. Some servers answer 404 to any request with parameters, even though the
same file exists without them. The app treated that as an empty catalog.

**Fix.** If the answer is 404 and the request had parameters, the app asks for the same file without
them. This only applies to the addresses set in Ajustes, Listas e fontes (settings, lists and
sources). If the catalog still doesn't open, the screen names the address and retries every 30
seconds.

## Movies and series: BACK and the player

**Fixes:** `voltar-do-filme`, `voltar-da-ficha`, `voltar-lista-de-fontes`,
`player-saida-ao-carregar` and `player-fim-do-filme`.

**Cause.** During a movie, the player handled BACK and opened the detail page, but didn't stop the
global handler from running next: that one already saw the detail page as the current screen and
jumped to the home screen. The detail page, in turn, went back to the "previous screen", which could
be itself or the actor screen. And the player kept opening the source after the user had left.

**Fix.** The player and the sources list consume the key. The detail page remembers the screen it was
opened from (On Demand, Search, home, Favorites) and goes back there. The player checks that it is
still on screen before it starts playing.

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
- a replacement whose new text is already in the file, without the old one, counts as applied, so
  building twice doesn't break anything. That's why the new text can't be a piece of the searched excerpt;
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
