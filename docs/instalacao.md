# Instalação passo a passo

**Português** · [English](en/installation.md)

Este guia é para **Windows 10 ou 11**: foi onde tudo foi testado. A montagem
(`construir.mjs`) também roda em Linux e macOS; para instalar a partir deles, veja
[Linux e macOS](#linux-e-macos).

Você vai precisar de:

- uma TV Samsung de 2017 (Tizen 3.0) e um computador **na mesma rede**;
- [Node.js](https://nodejs.org) 18 ou mais recente;
- cerca de 1 GB livre para o Tizen Studio CLI, o JDK 8 e o instalador;
- uns 30 minutos na primeira vez. Depois, atualizar leva 2 minutos.

Os IPs abaixo (`192.168.0.10` para o computador, `192.168.0.50` para a TV) são exemplos: use os
seus.

## 1. Descubra os IPs

- **Computador:** no PowerShell, rode `ipconfig` e anote o "Endereço IPv4" da placa de rede
  ligada à mesma rede da TV.
- **TV:** **Configurações → Geral → Rede → Status da rede → Configurações de IP**. Os nomes
  podem variar um pouco conforme o idioma e o firmware.

Vale a pena fixar o IP da TV (reserva de DHCP no roteador). Se ele mudar, é só usar o novo IP
no passo 6.

## 2. Ligue o Modo de Programador na TV

1. Abra **APPS** (aplicativos) pelo botão Home.
2. Com a tela de APPS aberta, digite **1 2 3 4 5** no controle remoto. Se o controle não tiver
   números, use o botão **123** para abrir o teclado numérico na tela.
3. Na janela **Developer Mode**, ponha **On**, digite o **IP do computador** em
   **Host PC IP** e confirme.
4. **Reinicie a TV de verdade:** tire-a da tomada por 30 segundos e ligue de novo. Desligar
   pelo controle não basta, porque a TV só entra em modo de espera.

Depois de reiniciar, a tela de APPS mostra "Developer Mode" no topo.

## 3. Instale o Tizen Studio (CLI) e um JDK 8

O Tizen Studio é a ferramenta oficial que empacota, assina e envia o app para a TV. Basta a
versão de linha de comando.

1. Baixe o instalador **Tizen Studio 6.1 CLI para Windows**:
   [web-cli_Tizen_Studio_6.1_windows-64.exe](https://download.tizen.org/sdk/Installer/tizen-studio_6.1/web-cli_Tizen_Studio_6.1_windows-64.exe)
   (ou a versão mais recente em [developer.tizen.org](https://developer.tizen.org/development/tizen-studio/download)).
2. Instale em `C:\tizen-studio`. No PowerShell, na pasta onde está o instalador:

   ```powershell
   $env:__COMPAT_LAYER = 'RunAsInvoker'   # evita o pedido de administrador
   Start-Process .\web-cli_Tizen_Studio_6.1_windows-64.exe -ArgumentList '--accept-license','C:\tizen-studio' -Wait
   ```

   O instalador baixa os pacotes da internet; os dados ficam em `C:\tizen-studio-data`.
3. Baixe um **JDK 8**: [Eclipse Temurin 8](https://adoptium.net/temurin/releases/?version=8)
   para Windows x64, no formato `.zip`. Extraia e renomeie a pasta para `C:\tizen-jdk8`, de
   modo que exista `C:\tizen-jdk8\bin\java.exe`.

   O JDK 8 é necessário porque o Tizen CLI usa o JAXB, que não existe no Java 11 ou mais
   recente. Se você já tiver um Java mais novo instalado, pode mantê-lo: os comandos abaixo e o
   `instalar.ps1` usam o JDK 8 só para o Tizen.

Para os comandos do Tizen funcionarem numa janela do PowerShell, rode antes:

```powershell
$env:JAVA_HOME = 'C:\tizen-jdk8'
$env:PATH = "C:\tizen-jdk8\bin;C:\tizen-studio\tools\ide\bin;C:\tizen-studio\tools;$env:PATH"
```

## 4. Crie o certificado e o perfil de assinatura

A TV só instala apps assinados. Crie um **certificado de autor** e um **perfil** que o use (na
mesma janela do PowerShell do passo anterior; troque a senha e o nome):

```powershell
tizen certificate -a saimo -p SUA_SENHA -c BR -n "Seu Nome" -f saimo
tizen security-profiles add -n SaimoProfile -a C:\tizen-studio-data\keystore\author\saimo.p12 -p SUA_SENHA
tizen security-profiles list
```

O perfil guarda a senha, então não precisa digitá-la de novo. O certificado de distribuidor
usado é o padrão do Tizen: na TV de 2017 testada, ele bastou, sem certificado da Samsung. Em TVs
mais novas pode ser preciso um certificado Samsung (Certificate Manager do Tizen Studio, com o
DUID da TV); isso não foi testado aqui.

> **Guarde uma cópia de `C:\tizen-studio-data\keystore\author\saimo.p12` e da senha.** Toda
> atualização tem de ser assinada com o mesmo certificado. Com outro certificado, a TV só aceita
> o app depois de desinstalar o antigo, e isso apaga as listas, os favoritos e os ajustes
> guardados no app.

## 5. Monte o app

```powershell
git clone https://github.com/michaelmoreira/saimo-tv-tizen-legado.git
cd saimo-tv-tizen-legado
node scripts/construir.mjs
```

> **Atenção:** em 24 de dezembro de 2026 o Saimo TV já não publicava a 3.6.1, e o download dá erro 404.
> Use um `.wgt` 3.6.1 que você já tenha, com `--wgt` (abaixo).
> [Detalhes](problemas-conhecidos.md#o-saimo-tv-já-não-publica-o-pacote-361).

O script baixa o `SaimoTV-Samsung.wgt` 3.6.1 do
[GitHub oficial do Saimo TV](https://github.com/SaimoTV/saimo-downloads/releases), confere o
hash e monta o app corrigido em `build\app`. O resultado esperado:

```
  [ok] pacote idêntico ao oficial 3.6.1 testado (sha256 1796a5c96857…)
  [ok] config.xml: required_version 5.5 -> 3.0
  [ok] index.html: polyfills.js carregado antes do saimo-tv.js
  [ok] polyfills.js copiado (camada de compatibilidade)
  [ok] saimo-tv.js: 34 de 34 correções aplicadas
  [ok] saimo-tv.js idêntico ao testado na TV (sha256 4fba74c1dac1…)
```

Se já tiver o `.wgt` baixado, use `node scripts/construir.mjs --wgt caminho\SaimoTV-Samsung.wgt`.
Todas as opções: `node scripts/construir.mjs --ajuda`.

## 6. Instale na TV

Com a TV ligada:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1 -Tv 192.168.0.50 -Abrir
```

O script:

1. confere o perfil de assinatura e empacota `build\app` num `.wgt` assinado, em
   `build\pacote`;
2. conecta na TV (tenta várias vezes, porque a TV pode demorar a responder quando acabou de
   ligar);
3. instala e, com `-Abrir`, abre o app.

Opções úteis:

| Opção | Para quê |
|---|---|
| `-Perfil Nome` | outro perfil de assinatura (padrão: `SaimoProfile`) |
| `-SoEmpacotar` | só gera o `.wgt` assinado, sem instalar |
| `-TizenStudio pasta` | Tizen Studio noutra pasta (padrão: `C:\tizen-studio`) |
| `-Jdk pasta` | JDK 8 noutra pasta (padrão: `C:\tizen-jdk8`, ou o `JAVA_HOME`) |

Ajuda completa: `Get-Help .\scripts\instalar.ps1 -Detailed`.

## 7. Primeiro uso

O Saimo TV é um reprodutor: os canais e filmes aparecem depois de adicionar as suas listas em
**Ajustes → Listas e fontes**, ou de entrar na sua conta Saimo (QR code em **Ajustes → Conta**).

Teclas úteis no controle:

| Tecla | Onde | O que faz |
|---|---|---|
| OK (segurar) | Ao vivo | opções do canal: brilho, favoritar, guia, lista de canais |
| Vermelha | lista de canais | marca ou desmarca favorito |
| Verde | lista de canais | guia de programação |
| VOLTAR | qualquer lugar | fecha a janela aberta ou volta à tela anterior |

## Atualizar

- **Este projeto:** `git pull`, depois os passos 5 e 6. As listas e os ajustes continuam lá,
  desde que você use o mesmo certificado.
- **Uma versão nova do Saimo TV:** o app avisa quando sai uma. O pacote oficial não instala nesta
  TV, e as correções dependem do código exato de cada versão. Atualize quando este projeto
  tiver correções para a versão nova (pasta `patches/`). Para tentar antes por sua conta,
  veja [Portar para uma versão nova](patches.md#portar-para-uma-versão-nova).

## Desinstalar

Na TV: **APPS → Configurações** (ícone de engrenagem) → escolha o Saimo TV → **Excluir**. Os
dados do app (listas, favoritos, ajustes) são apagados.

Para desligar o Modo de Programador, repita o passo 2 e escolha **Off**.

## Linux e macOS

O `construir.mjs` funciona igual. O `instalar.ps1` é só para Windows, mas os comandos do Tizen
CLI são os mesmos (instale o Tizen Studio CLI e um JDK 8 para o seu sistema). Isto não foi
testado:

```sh
node scripts/construir.mjs
tizen package -t wgt -s SaimoProfile -o build/pacote -- "$PWD/build/app"
rm -f build/app/author-signature.xml build/app/signature1.xml build/app/.manifest.tmp
sdb connect 192.168.0.50:26101
tizen install -n "build/pacote/Saimo TV.wgt" -s 192.168.0.50:26101
```

Confira que o `.wgt` gerado contém `author-signature.xml` e `signature1.xml`: com um perfil
inexistente, o `tizen package` gera um pacote sem assinatura, e a TV recusa.
