# Step-by-step installation

[Português](../instalacao.md) · **English**

This guide is for **Windows 10 or 11**, where everything was tested. The build
(`construir.mjs`) also runs on Linux and macOS; to install from those, see
[Linux and macOS](#linux-and-macos).

You will need:

- a 2017 Samsung TV (Tizen 3.0) and a computer **on the same network**;
- [Node.js](https://nodejs.org) 18 or newer;
- about 1 GB of free space for the Tizen Studio CLI, the JDK 8 and the installer;
- about 30 minutes the first time. After that, an update takes 2 minutes.

The IP addresses below (`192.168.0.10` for the computer, `192.168.0.50` for the TV) are examples:
use your own.

The scripts print their messages in Portuguese; this guide explains what they mean.

## 1. Find the IP addresses

- **Computer:** in PowerShell, run `ipconfig` and note the "IPv4 Address" of the network adapter
  connected to the same network as the TV.
- **TV:** **Settings → General → Network → Network Status → IP Settings**. The names may vary a
  little depending on the language and the firmware.

It's worth giving the TV a fixed IP address (a DHCP reservation on the router). If it changes,
just use the new address in step 6.

## 2. Turn on Developer Mode on the TV

1. Open **Apps** with the Home button.
2. With the Apps screen open, type **1 2 3 4 5** on the remote. If your remote has no number
   keys, use the **123** button to bring up the on-screen keypad.
3. In the **Developer Mode** window, set it to **On**, enter the **computer's IP address** in
   **Host PC IP** and confirm.
4. **Restart the TV properly:** unplug it for 30 seconds and plug it back in. Turning it off with
   the remote isn't enough, because the TV only goes into standby.

After the restart, the Apps screen shows "Developer Mode" at the top.

## 3. Install Tizen Studio (CLI) and a JDK 8

Tizen Studio is the official tool that packages and signs the app and sends it to the TV. The
command-line version is enough.

1. Download the **Tizen Studio 6.1 CLI for Windows** installer:
   [web-cli_Tizen_Studio_6.1_windows-64.exe](https://download.tizen.org/sdk/Installer/tizen-studio_6.1/web-cli_Tizen_Studio_6.1_windows-64.exe)
   (or the latest version at [developer.tizen.org](https://developer.tizen.org/development/tizen-studio/download)).
2. Install it in `C:\tizen-studio`. In PowerShell, in the folder where the installer is:

   ```powershell
   $env:__COMPAT_LAYER = 'RunAsInvoker'   # avoids the administrator prompt
   Start-Process .\web-cli_Tizen_Studio_6.1_windows-64.exe -ArgumentList '--accept-license','C:\tizen-studio' -Wait
   ```

   The installer downloads its packages from the internet; its data goes to
   `C:\tizen-studio-data`.
3. Download a **JDK 8**: [Eclipse Temurin 8](https://adoptium.net/temurin/releases/?version=8)
   for Windows x64, as a `.zip`. Extract it and rename the folder to `C:\tizen-jdk8`, so that
   `C:\tizen-jdk8\bin\java.exe` exists.

   The JDK 8 is needed because the Tizen CLI uses JAXB, which doesn't exist in Java 11 or newer.
   If you already have a newer Java installed, you can keep it: the commands below and
   `instalar.ps1` use the JDK 8 only for Tizen.

For the Tizen commands to work in a PowerShell window, run this first:

```powershell
$env:JAVA_HOME = 'C:\tizen-jdk8'
$env:PATH = "C:\tizen-jdk8\bin;C:\tizen-studio\tools\ide\bin;C:\tizen-studio\tools;$env:PATH"
```

## 4. Create the certificate and the signing profile

The TV only installs signed apps. Create an **author certificate** and a **profile** that uses it
(in the same PowerShell window as the previous step; change the password and the name, and use
your two-letter country code in `-c`):

```powershell
tizen certificate -a saimo -p YOUR_PASSWORD -c US -n "Your Name" -f saimo
tizen security-profiles add -n SaimoProfile -a C:\tizen-studio-data\keystore\author\saimo.p12 -p YOUR_PASSWORD
tizen security-profiles list
```

The profile stores the password, so you don't need to type it again. The distributor certificate
is the Tizen default: on the 2017 TV that was tested, it was enough, without a Samsung
certificate. Newer TVs may need a Samsung certificate (Tizen Studio's Certificate Manager, with
the TV's DUID); that wasn't tested here.

> **Keep a copy of `C:\tizen-studio-data\keystore\author\saimo.p12` and of the password.** Every
> update must be signed with the same certificate. With a different certificate, the TV only
> accepts the app after you uninstall the old one, and that erases the playlists, favorites and
> settings stored in the app.

## 5. Build the app

```powershell
git clone https://github.com/michaelmoreira/saimo-tv-tizen-legado.git
cd saimo-tv-tizen-legado
node scripts/construir.mjs
```

> **Note:** on 24 December 2026 Saimo TV no longer published 3.6.1, and the download fails with
> error 404. Use a 3.6.1 `.wgt` you already have, with `--wgt` (below).
> [Details](known-issues.md#o-saimo-tv-já-não-publica-o-pacote-361-saimo-tv-no-longer-publishes-package-361).

The script downloads `SaimoTV-Samsung.wgt` 3.6.1 from
[Saimo TV's official GitHub](https://github.com/SaimoTV/saimo-downloads/releases), checks its
hash and builds the patched app in `build\app`. The expected output:

```
  [ok] pacote idêntico ao oficial 3.6.1 testado (sha256 1796a5c96857…)
  [ok] config.xml: required_version 5.5 -> 3.0
  [ok] index.html: polyfills.js carregado antes do saimo-tv.js
  [ok] polyfills.js copiado (camada de compatibilidade)
  [ok] saimo-tv.js: 34 de 34 correções aplicadas
  [ok] saimo-tv.js idêntico ao testado na TV (sha256 4fba74c1dac1…)
```

In order, the lines say that the package is identical to the official 3.6.1 that was tested, the
minimum Tizen version went from 5.5 to 3.0, `polyfills.js` is loaded before `saimo-tv.js` and was
copied, all 34 fixes were applied, and the final `saimo-tv.js` is identical to the one tested on
the TV.

If you already have the `.wgt`, use `node scripts/construir.mjs --wgt path\SaimoTV-Samsung.wgt`.
All options: `node scripts/construir.mjs --ajuda`.

## 6. Install it on the TV

With the TV on:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1 -Tv 192.168.0.50 -Abrir
```

The script:

1. checks the signing profile and packages `build\app` into a signed `.wgt`, in
   `build\pacote`;
2. connects to the TV (it tries several times, because the TV may be slow to respond right after
   it's turned on);
3. installs the app and, with `-Abrir` ("open"), launches it.

Useful options:

| Option | What it's for |
|---|---|
| `-Perfil Name` | a different signing profile (default: `SaimoProfile`) |
| `-SoEmpacotar` | only creates the signed `.wgt`, without installing |
| `-TizenStudio folder` | Tizen Studio in another folder (default: `C:\tizen-studio`) |
| `-Jdk folder` | JDK 8 in another folder (default: `C:\tizen-jdk8`, or `JAVA_HOME`) |

Full help: `Get-Help .\scripts\instalar.ps1 -Detailed`.

## 7. First use

Saimo TV is a player: channels and movies show up after you add your playlists under
**Ajustes → Listas e fontes** (Settings → Lists and sources), or after you sign in to your Saimo
account (QR code under **Ajustes → Conta**, Settings → Account). The app's interface is in
Portuguese.

Useful remote keys:

| Key | Where | What it does |
|---|---|---|
| OK (hold) | Ao vivo (Live) | channel options: brightness, favorite, guide, channel list |
| Red | channel list | marks or unmarks a favorite |
| Green | channel list | program guide |
| BACK | anywhere | closes the open window or goes back to the previous screen |

## Updating

- **This project:** `git pull`, then steps 5 and 6. Your playlists and settings stay, as long as
  you use the same certificate.
- **A new Saimo TV version:** the app shows a notice when one comes out. The official package
  doesn't install on this TV, and the fixes depend on the exact code of each version. Update when
  this project has fixes for the new version (the `patches/` folder). To try before that on your
  own, see [Porting to a new version](patches.md#porting-to-a-new-version).

## Uninstalling

On the TV: **Apps → Settings** (gear icon) → select Saimo TV → **Delete**. The app's data
(playlists, favorites, settings) is erased.

To turn Developer Mode off, repeat step 2 and choose **Off**.

## Linux and macOS

`construir.mjs` works the same way. `instalar.ps1` is Windows-only, but the Tizen CLI commands
are the same (install the Tizen Studio CLI and a JDK 8 for your system). This wasn't tested:

```sh
node scripts/construir.mjs
tizen package -t wgt -s SaimoProfile -o build/pacote -- "$PWD/build/app"
rm -f build/app/author-signature.xml build/app/signature1.xml build/app/.manifest.tmp
sdb connect 192.168.0.50:26101
tizen install -n "build/pacote/Saimo TV.wgt" -s 192.168.0.50:26101
```

Check that the generated `.wgt` contains `author-signature.xml` and `signature1.xml`: with a
profile that doesn't exist, `tizen package` produces an unsigned package, and the TV refuses it.
