# Known issues and FAQ

[Português](../problemas-conhecidos.md) · **English**

## Installation

### The TV refuses the installation

- **Did you use the official package without going through `construir.mjs`?** It asks for Tizen
  5.5, and the TV refuses it. Install the package in `build\pacote`, created by `instalar.ps1`.
- **Is there already a Saimo TV on the TV, signed with a different certificate?** The TV only
  accepts an update signed with the same certificate. Uninstall the app on the TV (this erases its
  playlists and settings) and install it again. To avoid this next time, keep your `.p12` and its
  password ([installation, step 4](installation.md#4-create-the-certificate-and-the-signing-profile)).
- **Is Developer Mode on?** See the next item.

### "A TV não respondeu" (the TV didn't respond) / `sdb connect` fails

1. The TV must be **on** (not in standby) and on the **same network** as the computer.
2. **Developer Mode** must be on, with **this computer's IP address** in "Host PC IP". If the
   computer's IP address changed, enter the new one.
3. After turning the mode on, the TV must be **properly restarted**: unplug it for 30 seconds.
4. Right after it's turned on, the TV may refuse a few attempts. `instalar.ps1` already tries 6
   times; if it fails, wait a minute and run it again.
5. Check that a firewall isn't blocking `sdb.exe` (port 26101 on the TV).

### JAXB error (`javax/xml/bind`) when creating the certificate or packaging

The Tizen CLI needs Java 8: JAXB was removed in Java 11. Install a JDK 8
([installation, step 3](installation.md#3-install-tizen-studio-cli-and-a-jdk-8)) and, if it isn't
in `C:\tizen-jdk8`, pass `-Jdk <folder>` to `instalar.ps1`.

### The Tizen Studio installer asks for administrator permission

Run it with `$env:__COMPAT_LAYER = 'RunAsInvoker'`, as in
[step 3](installation.md#3-install-tizen-studio-cli-and-a-jdk-8). `instalar.ps1` already does
this for the tools it uses.

### "o perfil de assinatura não existe" / "o pacote saiu sem assinatura" (the signing profile doesn't exist / the package came out unsigned)

The profile given in `-Perfil` (default `SaimoProfile`) doesn't exist. List the profiles with
`tizen security-profiles list` and create one in
[step 4](installation.md#4-create-the-certificate-and-the-signing-profile). Without a valid
profile, `tizen package` produces an unsigned package with only a warning; `instalar.ps1` detects
this and stops.

### "O Saimo TV já não publica o pacote 3.6.1" (Saimo TV no longer publishes package 3.6.1)

On 24 December 2026 Saimo TV's releases page only had 3.12.0 for Samsung: the old packages were
removed. This project's fixes match the exact code of 3.6.1, so they don't work on 3.12.0 yet.

- If you already have `SaimoTV-Samsung.wgt` 3.6.1 (for example in `build/cache`, from an earlier
  build), keep it and use `node scripts/construir.mjs --wgt <file>`. The script checks its hash.
- If you don't, this project can't provide it: it doesn't redistribute the app
  ([why](#why-isnt-the-ready-made-package-available-for-download)). The way forward is
  [porting the fixes](patches.md#porting-to-a-new-version) to the current version.

### "Não há correções preparadas para o Saimo TV x.y.z" (no fixes prepared for Saimo TV x.y.z)

Only version 3.6.1 has ready-made fixes, and it is the one `construir.mjs` looks for by default; this error
shows up when you use `--versao` or `--wgt` with another version. See
[Porting to a new version](patches.md#porting-to-a-new-version).

## In the app

### The channels or On Demand are empty

Saimo TV is a player: the content comes from the playlists you set up under
**Ajustes → Listas e fontes** (Settings → Lists and sources), or from your Saimo account. If a
section stays empty, check the playlist URL with whoever provides it: if it doesn't open, there is
nothing to show. This project doesn't include or recommend playlists.

In On Demand, the message shows the address that didn't open: check it letter by letter. If the
address is right and your version is older than 1.1.0, update: the app didn't load the catalog from
servers that reject requests with parameters ([patches.md](patches.md#on-demand-empty-catalog)).

### The picture freezes after leaving the app and coming back

It may happen if the TV's Home button is pressed during a channel or a movie (seen only in the code,
not on the TV yet). Change the channel or open the title again.

### "Áudio Inteligente" (smart audio) and "Modo Zero Delay" do nothing

That's how the official 3.6.1 app works: both settings are saved, but no part of the player reads them.

### Multi tela doesn't show up

It was hidden on purpose: this TV can only play one video at a time, and Multi tela needs two.
See [patches.md](patches.md#multi-tela).

### The screen went black

The app's **Brilho** (brightness) is probably at 0%. Press any key to bring it back to 100%.

### A new-version notice appeared

The notice comes from Saimo TV. The official version doesn't install on this TV, and this
project's fixes depend on the exact code of each version. In the notice, choose **Não avisar
desta versão** ("don't remind me about this version"): it only comes back when another version is
released. Follow this repository: when there are fixes for the new version, just update
([Updating](installation.md#updating)).

### Some channel logos or covers don't show up

The images come from third-party servers, given in the playlists themselves. When a server
doesn't respond, the image doesn't show up. It isn't a problem with the app or the TV.

### The remote stopped responding in a menu

This was an app bug that the fixes solve (the focus got lost when the screen was redrawn). The bug
also exists in the official app and was reported to Saimo TV. If it still happens:

1. press BACK and open the menu again;
2. if you can, record what happened with the [debugging tools](debugging.md) and
   [open an issue](https://github.com/michaelmoreira/saimo-tv-tizen-legado/issues) with the menu
   and the steps. Don't paste playlist URLs or passwords.

## Other questions

### Does it work on my 2018 or 2019 TV?

It hasn't been tested. 2018 (Tizen 4.0) and 2019 (Tizen 5.0) TVs have newer browser engines than
the 2017 ones, and the compatibility layer only acts when something is missing, so there's a good
chance. A Samsung certificate may be needed instead of the regular Tizen certificate. If you try
it, [tell us how it went](../../CONTRIBUTING.md#english).

### Does it work on 2015 or 2016 TVs?

Probably not. They run Tizen 2, with a browser engine even older than Chromium 47, and they
weren't tested.

### Can I install it without a computer?

This project only covers the official route: apps from outside Samsung's store go in through
Developer Mode, with the Tizen Studio tools, which run on a computer.

### Why isn't the ready-made package available for download?

The code of the Saimo TV app for TVs is MIT-licensed, but the package also contains third-party
libraries with their own licenses, and Saimo TV releases new versions often. Downloading the
package from the official source and patching it on your computer avoids redistributing the app
and makes sure you start from the original package, checked by its hash.
