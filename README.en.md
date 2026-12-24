# Saimo TV for older Samsung TVs (Tizen 3.0)

[![verificar](https://github.com/michaelmoreira/saimo-tv-tizen-legado/actions/workflows/verificar.yml/badge.svg)](https://github.com/michaelmoreira/saimo-tv-tizen-legado/actions/workflows/verificar.yml)

[Português](README.md) · **English**

Makes [Saimo TV](https://github.com/SaimoTV) 3.6.1 work on 2017 Samsung TVs (Tizen 3.0), which
the official package doesn't support.

> **Independent project.** It isn't made by Saimo TV or Samsung, and it doesn't include the app:
> the official package is downloaded from the official source and patched on your computer. It
> doesn't include playlists, channels or content URLs either. See the
> [legal notice](#legal-notice).

> **Status on 24 December 2026:** Saimo TV removed the old packages from GitHub, including 3.6.1,
> the only one with ready-made fixes. To build the app you need to already have
> `SaimoTV-Samsung.wgt` 3.6.1
> ([details](docs/en/known-issues.md#o-saimo-tv-já-não-publica-o-pacote-361-saimo-tv-no-longer-publishes-package-361)).

## The problem

Saimo TV for Samsung requires Tizen 5.5, which means TVs from 2020 onwards. On a 2017 TV:

1. **The TV refuses to install it**, because the package asks for a newer Tizen version.
2. **The app doesn't work** even if it gets installed: the TV's browser engine is Chromium 47
   (from 2015) and lacks features the app uses, such as CSS custom properties, flexbox `gap`,
   `KeyboardEvent.key` and `forEach` on DOM lists.
3. **Remote-control navigation breaks** in several menus: the focus disappears after you change a
   setting, and BACK in some windows takes you to the home screen. These bugs also exist in the
   official app, on any TV, and were reported to Saimo TV
   in December 2026.
4. **The TV can only play one video at a time**, so "Multi tela" (two channels at once) can't
   work.

## What this project does

It takes the official package (`SaimoTV-Samsung.wgt`) and, on your computer:

- lowers the minimum Tizen version to 3.0;
- adds a **compatibility layer** ([`src/polyfills.js`](src/polyfills.js)) that emulates what
  Chromium 47 lacks, only when it lacks it;
- applies **34 fixes** to `saimo-tv.js` ([list and explanation](docs/en/patches.md)): focus that
  no longer gets lost, arrows that prefer the same row, BACK that closes the right window, On
  Demand that loads from more servers, Multi tela hidden;
- packages, signs and installs the app on the TV with Tizen Studio.

```
Official SaimoTV-Samsung.wgt (Saimo TV's GitHub)
        │
        │  node scripts/construir.mjs
        ▼
build/app/   config.xml (Tizen 3.0) + polyfills.js + patched saimo-tv.js
        │
        │  scripts/instalar.ps1  (Tizen Studio: packages, signs and installs)
        ▼
Samsung TV in Developer Mode
```

## Compatibility

| Samsung TV | Year | Tizen | Browser engine | Status |
|---|---|---|---|---|
| **M** series (e.g. UE55MU6105, UN55MU6100) | 2017 | 3.0 | Chromium 47 | **Tested: works** |
| **N** series (e.g. UN50NU7100) | 2018 | 4.0 | Chromium 56 | Not tested |
| **R** series (e.g. UN55RU7100) | 2019 | 5.0 | Chromium 63 | Not tested |
| **T**, **A**, **B**, **C**… series | 2020+ | 5.5+ | Chromium 69+ | Use the official app |
| **J** and **K** series | 2015–2016 | 2.x | older engine | Not supported (not tested) |

The letter right after the screen size in the model name gives the year: UE55**M**U6105 is from
2017. Only Saimo TV **3.6.1** has ready-made fixes
([other versions](docs/en/patches.md#porting-to-a-new-version)). If you try it on another TV,
[tell us how it went](CONTRIBUTING.md#english).

## Quick start

You need Windows 10 or 11, [Node.js](https://nodejs.org) 18 or newer, Tizen Studio (CLI) with a
JDK 8 and a signing certificate, and the TV in Developer Mode. The
[full step-by-step guide](docs/en/installation.md) explains each item.

```powershell
git clone https://github.com/michaelmoreira/saimo-tv-tizen-legado.git
cd saimo-tv-tizen-legado

# 1. Download the official 3.6.1 package and build the patched app in build\app
node scripts/construir.mjs

# 2. Package, sign and install it on the TV (use your TV's IP address)
powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1 -Tv 192.168.0.50 -Abrir
```

Then, in the app, add your playlists under **Ajustes → Listas e fontes** (Settings → Lists and
sources): Saimo TV is a player and doesn't come with any content. The app's interface is in
Portuguese.

## Documentation

| Document | Contents |
|---|---|
| [Installation](docs/en/installation.md) | Step by step: Developer Mode, Tizen Studio, certificate, build, installation, updates and removal |
| [How it works](docs/en/how-it-works.md) | The build and the compatibility layer (JavaScript and CSS) in detail |
| [Fixes](docs/en/patches.md) | Each fix to `saimo-tv.js`: symptom, cause and solution; how to port the fixes to a new version |
| [Testing](docs/en/testing.md) | What was tested on the TV, and the results |
| [Known issues](docs/en/known-issues.md) | Frequently asked questions and solutions |
| [Debugging](docs/en/debugging.md) | How to inspect the app running on the TV, over the network |

The scripts print their messages in Portuguese, and the code comments are in Portuguese too. The
[changelog](CHANGELOG.md) is in Portuguese.

## Structure

```
scripts/
  construir.mjs          builds the app from the official package (Node.js, no dependencies)
  instalar.ps1           packages, signs and installs the app on the TV (Windows)
  lib/                   ZIP reader and transformations (testable)
src/polyfills.js         compatibility layer (ES5, loaded before the app)
patches/                 fixes to saimo-tv.js, one list per Saimo TV version
ferramentas/depuracao/   inspects the app on the TV through the Chrome DevTools Protocol
test/                    tests (they don't use Saimo TV code)
docs/                    documentation (Portuguese; English in docs/en)
```

## Development

```sh
npm test                                  # tests
node scripts/construir.mjs --verificar    # builds and checks that the result is the one tested on the TV
npm run verificar-es5                     # checks that the result is ES5 JavaScript
```

CI runs the tests on Node 18 and 24. It also builds 3.6.1 and checks the result, but only while
the package is published on the official GitHub; today it isn't, and CI warns that it skipped that
part. See [how to contribute](CONTRIBUTING.md#english).

## Legal notice

- **Unofficial** project, not affiliated with Saimo TV or Samsung. The names belong to their
  owners.
- This repository **does not distribute Saimo TV**: the package is downloaded from the official
  releases page and modified on the user's machine. The only Saimo TV code here is a set of small
  excerpts that the fixes use as anchors; the code of the Saimo TV app for TVs is MIT-licensed
  (see [THIRD-PARTY.md](THIRD-PARTY.md)).
- Saimo TV is a player: it doesn't include content, and neither does this project. Only use
  playlists and content you have the rights to.
- Installing apps through Developer Mode is at your own risk. The software is provided "as is",
  without warranty (see the [license](LICENSE)).

## License

[MIT](LICENSE). Saimo TV has its own license ([THIRD-PARTY.md](THIRD-PARTY.md)).
