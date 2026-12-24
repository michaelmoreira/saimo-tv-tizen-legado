# Testing

[Português](../testes.md) · **English**

## On the TV

**Device:** Samsung UE55MU6105 (2017), Tizen 3.0, Chromium 47 engine.
**App:** Saimo TV 3.6.1 built with this project:

| File | sha256 |
|---|---|
| official `SaimoTV-Samsung.wgt` | `1796a5c96857207de4003ca8a986f65d4ea86287d1a3f05db03fc3014b5b11db` |
| patched `saimo-tv.js` | `7fe7d6ac4105909f870461f3d235198256cc7fc808804c15dacfcac98e6ef339` |
| `polyfills.js` | `dcc86187b3a3d6cb25c0b4dae7dc2b67a6d728392b935bbdb7aa3b52813302f3` |

**Dates:** December 16 (version 1.0) and December 24, 2026 (versions 1.1.0 and 1.2.0).

**Method:** the app running on the TV in debug mode. The remote keys were sent over the network
and the result was checked on the page itself (focused element, topmost window, computed styles),
with pause on exceptions turned on. The tools are described in [debugging.md](debugging.md).

### Results for version 1.2.0

Date: December 24, 2026, on the same TV. The tested version is the one in the hash table above.

| Area | What was done | Result |
|---|---|---|
| Installation | `instalar.ps1` over 1.1 | installs; settings and playlists kept; no errors or exceptions |
| Ao vivo (live) | open a channel from the home screen, change channel with DOWN, press OK | shows the info bar and stays on the same channel |
| Ao vivo | hold OK, Favoritar (favorite), then a normal OK | the favorite doesn't change again |
| Ao vivo | open on "Último Canal" (last channel), with no saved channels | the last channel plays |
| Guide | green button during a channel | opens on the channel being watched |
| Rádios (radio) | OK on the third station, BACK | it plays; the focus returns to the third |
| Perfis (profiles) | OK twice on "Ao abrir" (on opening) | the focus stays on the option |
| Series | BACK on the next-episode box | it closes and doesn't open again |
| Series | leave at the end of episode 1 | the detail page says "Continuar (T1E2)" (continue) |
| Series | let an episode reach the end | returns to the detail page, which offers the next one; both are marked as watched |
| Failures | movie and channel addresses that don't exist | On Demand and Ao vivo say what to check |

### Results for version 1.1.0

Not all of these tests were repeated on 1.2.0.

Date: December 24, 2026, on the same TV and with the same method, with a movie catalog configured. The
tested `saimo-tv.js` had sha256 `4fba74c1dac1…`.

| Area | What was done | Result |
|---|---|---|
| Installation | `instalar.ps1` over 1.0 | installs; settings and playlists kept |
| Tabs | open all ten and move through them with the arrows (before the fixes) | no app exceptions |
| Ajustes (settings) | RIGHT and LEFT on a group | the focus no longer jumps to the top menu |
| On Demand | open it with a server that rejects parameters | 690 cards in 29 rows; empty before |
| On Demand | Novelinhas (short soaps), with no filter on | shows the list |
| Detail page | up arrow, OK, arrows, OK and BACK on the synopsis | it covers the screen; the focus behind it doesn't move; OK and BACK close only the synopsis |
| Detail page | open Fontes (sources) and press BACK | closes only the list, and the focus returns to the page |
| Detail page | open an actor and press BACK twice | detail page, then On Demand |
| Detail page | Títulos Parecidos (similar titles), without opening Search first | they appear |
| Player | play two movies and press BACK | they play (2 and 12 seconds to start, depending on the source); BACK opens the detail page |
| Player | BACK right after Assistir (watch), on a series | nothing keeps playing |
| Title starting with a digit | open the detail page | finds the sources |
| Ao vivo (live) | open the tab | the channel plays |

### Results for version 1.0

Not all of these tests were repeated on 1.1.0.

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

- **New-version notice**: the BACK fix comes from code analysis.
- **The fixes marked "no" or "computer only"** in [patches.md](patches.md): the Kids profile,
  the account form and a channel that drops midway, among others.
- **Whole movies and episodes**: only the first and last seconds were played.
- **Leaving the app with the Home button and coming back** during playback.
- **Other models** and other TV years.
- **Long use** (memory, hours in a row).

## In this repository

Tested on December 17 and 24, 2026, without touching the TV:

| What | How | Result |
|---|---|---|
| Build | `node scripts/construir.mjs` from the `.wgt` downloaded from the official GitHub | `build/app` identical, file by file, to the app tested on the TV |
| ES5 | `npm run verificar-es5` | `saimo-tv.js` and `polyfills.js` are valid ES5 |
| Untested version | `--versao 3.6.0 --forcar` | 42 of 54 fixes applied; the others skipped, with the reason |
| Automated tests | `npm test` | 23 tests: ZIP reader, transformations, patch rules, end-to-end build with a fake package, unsafe paths |
| Installer | `instalar.ps1 -SoEmpacotar` | creates the signed `.wgt`, with the same contents as the one installed on the TV; rejects a profile that doesn't exist |
| Simulation | the patched app in Edge, with made-up keys, lists and player | the 1.2.0 cases marked "computer only" work, with no exceptions |
| Debugging | `avaliar.mjs`, `explorar.mjs` and `auditar.mjs` against a local Chromium (headless Edge) and a test page | keys, focus, long key press, exceptions and masked URLs work |

`instalar.ps1` and `depurar.mjs` were used against the TV in the 1.1.0 tests.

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
