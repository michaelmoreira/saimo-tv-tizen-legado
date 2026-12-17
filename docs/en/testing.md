# Testing

[Português](../testes.md) · **English**

## On the TV

**Device:** Samsung UE55MU6105 (2017), Tizen 3.0, Chromium 47 engine.
**App:** Saimo TV 3.6.1 built with this project:

| File | sha256 |
|---|---|
| official `SaimoTV-Samsung.wgt` | `1796a5c96857207de4003ca8a986f65d4ea86287d1a3f05db03fc3014b5b11db` |
| patched `saimo-tv.js` | `d7031b2662930f3333ac332d09e3db7e2a57875353bb89c2003bee2fc869aef0` |
| `polyfills.js` | `c1e5c574cdb6ad55ef73cc10ec19c6115d2df9d03790a485193367faf71be759` |

**Date:** December 16, 2026.

**Method:** the app running on the TV in debug mode. The remote keys were sent over the network
and the result was checked on the page itself (focused element, topmost window, computed styles),
with pause on exceptions turned on. The tools are described in [debugging.md](debugging.md).

### Results

The app's tabs and menus have Portuguese names; the English meaning is in parentheses.

| Area | What was done | Result |
|---|---|---|
| Startup | open the app | opens without errors (`__compatErros` empty) |
| Tabs | Início (Home), Buscar (Search), Ao vivo (Live), Eventos (Events), On Demand, Favoritos (Favorites), Rádios (Radio), Apoie (Support), Perfil (Profile) and Ajustes (Settings): open each one, move through it with the arrows | all of them open and can be navigated, with no app exceptions; the only failures were network ones, for logos and radio stations on third-party servers |
| Buscar | type with the on-screen keyboard | works |
| Ao vivo | channel list, sections, play a channel | works |
| Ao vivo | red button in the list | marks and unmarks the favorite |
| Ao vivo | green button in the list | opens the guide |
| Ao vivo | hold OK | opens the options (Brilho, Favoritar, Guia de programação, Lista de canais: brightness, favorite, program guide, channel list); BACK closes them |
| Ao vivo | RIGHT on a channel in the list | closes the list and goes back to full screen (the original app's behavior) |
| Multi tela | play two channels | the first one pauses when the second one starts: a TV limitation. After the fix, the option no longer appears |
| Perfis (profiles) | Adicionar perfil (add profile): move through the form and cancel | moves row by row, with scrolling; nothing is created |
| Ajustes | go through all the groups | works; the focus isn't lost when settings change |
| Ajustes | Acessibilidade (accessibility): open and press BACK | goes back to the Aparência (appearance) group, with the focus on Acessibilidade |
| Ajustes | text size Grande (large) and back to Normal | the text grows (scale 1.15) and goes back |
| Ajustes | Brilho (brightness): go through the levels | 100, 75, 50, 25, 0%; any key brings it back to 100% |
| Ajustes | theme and animations: change and revert | they apply and revert |
| Ajustes | Controle parental (parental control): PIN box, BACK | cancels, and the focus goes back to "Conteúdo adulto" (adult content), the same as Cancel |
| Ajustes | Conta (account): BACK | closes only the panel |
| Ajustes | Minhas listas (my playlists): move through and fill in the fields | every field can be reached, with scrolling; OK opens the TV keyboard; "Done" and OK move to the next field |

The settings changed during the tests were put back.

### What was not tested

- **Full synopsis** and **new-version notice**: it wasn't possible to open a movie's detail page
  (the configured catalog was empty) or the notice (3.6.1 was the latest version). The
  `sinopse-camada` and `nav-ignorar-com-sinopse` fixes and part of `voltar-janelas-proprias` come
  from code analysis ([patches.md](patches.md)). Later, the synopsis bugs were reproduced in a
  browser with Saimo TV's source code ([patches.md](patches.md#full-synopsis)); the fixes
  themselves are still untested.
- **Movie and series playback** (On Demand), for the same reason.
- **Other models** and other TV years.
- **Long use** (memory, hours in a row).

## In this repository

Tested on December 17, 2026, without touching the TV:

| What | How | Result |
|---|---|---|
| Build | `node scripts/construir.mjs` from the `.wgt` downloaded from the official GitHub | `build/app` identical, file by file, to the app tested on the TV |
| ES5 | `npm run verificar-es5` | `saimo-tv.js` and `polyfills.js` are valid ES5 |
| Untested version | `--versao 3.6.0 --forcar` | 8 of 12 fixes applied; the others skipped, with the reason |
| Automated tests | `npm test` | 22 tests: ZIP reader, transformations, patch rules, end-to-end build with a fake package, unsafe paths |
| Installer | `instalar.ps1 -SoEmpacotar` | creates the signed `.wgt`, with the same contents as the one installed on the TV; rejects a profile that doesn't exist |
| Debugging | `avaliar.mjs`, `explorar.mjs` and `auditar.mjs` against a local Chromium (headless Edge) and a test page | keys, focus, long key press, exceptions and masked URLs work |

**Not tested in this form:** the installation step of `instalar.ps1` (during development, the
installation was done with the same Tizen CLI commands, but naming the TV by its name instead of
its IP address), `depurar.mjs` and the other debugging tools against the TV. They are cleaned-up
versions of the scripts used in the tests above.

## Checklist for a new TV or version

Use it when porting the fixes to another version or when reporting another TV:

1. The app installs and opens; `node ferramentas/depuracao/avaliar.mjs "JSON.stringify(window.__compatErros)"` returns `[]`.
2. All tabs open; the arrows move through the items and the focus is always visible.
3. Ao vivo: the channel list opens, the sections change, a channel plays; red marks a favorite;
   green opens the guide; holding OK opens the options.
4. Ajustes: change a setting and keep navigating (the focus doesn't disappear); Acessibilidade
   and the PIN box close with BACK without changing screens.
5. A movie's detail page: open the full synopsis; it covers the screen; the arrows scroll the text
   without moving anything on the page; OK and BACK close only the synopsis.
6. Minhas listas: every field can be reached and typed into.
7. `node ferramentas/depuracao/auditar.mjs` shows no app exceptions.
