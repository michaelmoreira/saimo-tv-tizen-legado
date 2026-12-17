# Debugging on the TV

[Português](../depuracao.md) · **English**

The app runs in the TV's browser engine, which accepts the **Chrome DevTools Protocol** (CDP) over
the network when the app is opened in debug mode. The tools in
[`ferramentas/depuracao`](../../ferramentas/depuracao) use this protocol to evaluate JavaScript,
send remote-control keys and catch exceptions.

They are cleaned-up versions of the scripts used to test the app on the 2017 TV. In this form,
they were tested against a local Chromium. Their messages are in Portuguese.

## Requirements

- **Node.js 22** or newer (the tools use the built-in `WebSocket`);
- `sdb` from Tizen Studio and the TV in Developer Mode
  ([installation](installation.md), steps 2 and 3);
- the app already installed on the TV.

## 1. Open the app in debug mode

> **Warning:** this closes and reopens the app on the TV, interrupting whatever is playing.

```powershell
node ferramentas/depuracao/depurar.mjs --tv 192.168.0.50
```

The script connects to the TV, reopens the app with `sdb shell 0 debug SaimoTV001.SaimoTV`,
forwards the debugging port to the computer (`sdb forward`) and saves the WebSocket address to
`ferramentas/depuracao/ws.txt`. The other tools read that file. The session lasts until the app is
closed; to start another one, run `depurar.mjs` again.

Options: `--sdb <path>` if `sdb` isn't at `C:\tizen-studio\tools\sdb.exe`, and `--app <id>` for
another app.

## 2. Tools

### `avaliar.mjs`: run JavaScript in the app

```powershell
node ferramentas/depuracao/avaliar.mjs "navigator.userAgent"
node ferramentas/depuracao/avaliar.mjs "JSON.stringify(window.__compatInfo)"
node ferramentas/depuracao/avaliar.mjs "JSON.stringify(window.__compatErros)"
node ferramentas/depuracao/avaliar.mjs --arquivo my-test.js
```

`__compatInfo` says whether the engine supports CSS custom properties and `gap`; `__compatErros`
lists the unhandled errors since the app opened ([how-it-works.md](how-it-works.md#diagnostics)).
`--arquivo` runs the contents of a file.

### `explorar.mjs`: a sequence of steps

```powershell
node ferramentas/depuracao/explorar.mjs "ABA:ajustes,BAIXO,OK,ESTADO,BAIXO*3,ESTADO,VOLTAR"
```

After each step it shows the focused element (id or class, text, position and size). At the end,
it lists the exceptions and network failures. The steps are written in Portuguese:

| Step | What it does |
|---|---|
| `CIMA`, `BAIXO`, `OK`, `VOLTAR`… | sends the key (list below) or a numeric code, e.g. `65376` |
| `TECLA*N` | repeats the key N times, e.g. `BAIXO*3` |
| `SEGURAR:TECLA:MS` | holds the key down, e.g. `SEGURAR:OK:1500` |
| `ABA:<id>` | opens a menu tab: `inicio`, `buscar`, `ao_vivo`, `eventos`, `on_demand`, `favoritos`, `radios`, `apoie`, `perfil`, `ajustes` |
| `ESTADO` | describes the topmost window: its text and focusable items |
| `ESPERA:MS` | waits |
| `JS:<expression>` | evaluates JavaScript |

If a step contains commas, separate the steps with `~~`. The pause after each key is 800 ms
(change it with the `ESPERA` environment variable).

### `auditar.mjs`: all tabs at once

```powershell
node ferramentas/depuracao/auditar.mjs
node ferramentas/depuracao/auditar.mjs ajustes,perfil
```

For each tab: focusable items that are visible, off screen, hidden and under the menu; images
loaded and failed; text cut off on the right; and where the focus goes after a few arrow presses.
At the end, the exceptions from all tabs.

## Remote-control keys

| Name | Key | `keyCode` | Name | Key | `keyCode` |
|---|---|---|---|---|---|
| `CIMA` | up | 38 | `PLAY` | play | 415 |
| `BAIXO` | down | 40 | `PAUSA` | pause | 19 |
| `ESQUERDA` | left | 37 | `PLAYPAUSA` | play/pause | 10252 |
| `DIREITA` | right | 39 | `STOP` | stop | 413 |
| `OK` | OK | 13 | `RETROCEDER` | rewind | 412 |
| `VOLTAR` | back | 10009 | `AVANCAR` | fast forward | 417 |
| `VERMELHO` | red | 403 | `CANAL+` | channel up | 427 |
| `VERDE` | green | 404 | `CANAL-` | channel down | 428 |
| `AMARELO` | yellow | 405 | `INFO` | info | 457 |
| `AZUL` | blue | 406 | `SAIR` | exit | 10182 |

The TV keyboard also sends `65376` ("Done") and `65385` ("Cancel").

## Tips

- **The app's internal variables aren't accessible.** `saimo-tv.js` is minified and wrapped in a
  function: names like `L` or `B` don't exist in the console. Investigate through the page
  (`document.querySelector(".nav-focused")`, classes, attributes).
- **Screenshots don't work** on this TV through the protocol (`Page.captureScreenshot`). Use the
  `ESTADO` step, or look at the TV.
- **Handled exceptions show up too**, because the tools pause on all exceptions. The known,
  harmless ones (`VTTCue`, `Network request failed`, `Generator is already running`) are filtered
  out.
- **Privacy:** the logs show only the domain of each URL, never the path, because playlist URLs
  often contain a username and password. Even so, check a log before pasting it into an issue.
- **Other protocol clients** (such as `chrome://inspect` in a current Chrome) can connect to the
  same address, but they weren't tested with this TV's 2015 engine.
