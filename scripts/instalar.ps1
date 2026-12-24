<#
.SYNOPSIS
  Empacota, assina e instala na TV o Saimo TV montado por scripts/construir.mjs.

.DESCRIPTION
  1. Empacota a pasta build\app num .wgt assinado com o seu perfil de assinatura do Tizen Studio.
  2. Conecta na TV pelo sdb (Modo de Programador da TV, porta 26101).
  3. Instala o pacote e, com -Abrir, abre o app.

  Requisitos: Tizen Studio (CLI) e um JDK 8, com um certificado e um perfil de assinatura
  já criados. Passo a passo em docs/instalacao.md.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1 -Tv 192.168.0.50

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1 -Tv 192.168.0.50 -Abrir

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1 -SoEmpacotar
#>
[CmdletBinding()]
param(
  # IP da TV (na TV: Configurações > Geral > Rede > Estado da rede > Config. IP). A porta 26101 é acrescentada se faltar.
  [string]$Tv,
  # Perfil de assinatura criado com "tizen security-profiles add".
  [string]$Perfil = 'SaimoProfile',
  # Pasta gerada por "node scripts/construir.mjs" (padrão: build\app).
  [string]$Pasta,
  # Pasta de instalação do Tizen Studio.
  [string]$TizenStudio = 'C:\tizen-studio',
  # Pasta de um JDK 8 (o CLI do Tizen precisa do JAXB, que não existe no Java 11 ou mais recente).
  # Padrão: C:\tizen-jdk8 se existir; senão, o JAVA_HOME.
  [string]$Jdk,
  # Só gera o .wgt assinado (em build\pacote), sem instalar.
  [switch]$SoEmpacotar,
  # Abre o app na TV depois de instalar.
  [switch]$Abrir
)

$ErrorActionPreference = 'Stop'

function Write-Passo([string]$texto) { Write-Host "-> $texto" -ForegroundColor Cyan }
function Write-Detalhe([string[]]$linhas) { foreach ($l in $linhas) { if ("$l".Trim()) { Write-Host "   $l" } } }
function Stop-Instalacao([string]$texto) {
  Write-Host ''
  Write-Host "Erro: $texto" -ForegroundColor Red
  exit 1
}

$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not $Pasta) { $Pasta = Join-Path $raiz 'build\app' }
if (-not $SoEmpacotar -and -not $Tv) { Stop-Instalacao 'informe o IP da TV com -Tv (ou use -SoEmpacotar).' }

# --- App montado ---------------------------------------------------------------------------
$config = Join-Path $Pasta 'config.xml'
if (-not (Test-Path $config)) { Stop-Instalacao "não achei $config. Rode antes: node scripts\construir.mjs" }
$Pasta = (Resolve-Path $Pasta).Path
$xml = [IO.File]::ReadAllText($config)
$versao = [regex]::Match($xml, '<widget[^>]*\sversion="([^"]+)"').Groups[1].Value
$appId = [regex]::Match($xml, '<tizen:application[^>]*\sid="([^"]+)"').Groups[1].Value
if (-not $appId) { Stop-Instalacao "config.xml sem <tizen:application id=...>: $config" }
if ($xml -notmatch 'required_version="3\.0"') {
  Write-Warning 'config.xml não tem required_version="3.0": a TV pode recusar a instalação. Use a pasta gerada pelo construir.mjs.'
}
Write-Host "Saimo TV $versao ($appId)"

# --- Ferramentas ---------------------------------------------------------------------------
$tizen = Join-Path $TizenStudio 'tools\ide\bin\tizen.bat'
$sdb = Join-Path $TizenStudio 'tools\sdb.exe'
if (-not (Test-Path $tizen) -or -not (Test-Path $sdb)) {
  Stop-Instalacao "não achei o Tizen Studio (CLI) em $TizenStudio. Instale-o (docs/instalacao.md) ou use -TizenStudio."
}
if (-not $Jdk) {
  if (Test-Path 'C:\tizen-jdk8\bin\java.exe') { $Jdk = 'C:\tizen-jdk8' }
  elseif ($env:JAVA_HOME) { $Jdk = $env:JAVA_HOME }
}
if ($Jdk) {
  if (-not (Test-Path (Join-Path $Jdk 'bin\java.exe'))) { Stop-Instalacao "não achei bin\java.exe em $Jdk." }
  $env:JAVA_HOME = $Jdk
  $env:PATH = "$Jdk\bin;$env:PATH"
}
$env:PATH = "$TizenStudio\tools\ide\bin;$TizenStudio\tools;$env:PATH"
# Evita o pedido de elevação (UAC) que algumas ferramentas do Tizen Studio fazem.
$env:__COMPAT_LAYER = 'RunAsInvoker'

$java = (cmd /c 'java -version 2>&1') -join ' '
if ($java -notmatch 'version "1\.8') {
  Write-Warning "o Java em uso não é o 8 ($java). Se o empacotamento falhar com erros de JAXB, instale um JDK 8 e use -Jdk."
}

# --- Empacotar e assinar -------------------------------------------------------------------
$saida = Join-Path $raiz 'build\pacote'
New-Item -ItemType Directory -Force $saida | Out-Null
Get-ChildItem $saida -Filter *.wgt | Remove-Item -Force
# O Tizen Studio grava a assinatura dentro da pasta do app; apagamos antes e depois.
$assinaturas = 'author-signature.xml', 'signature1.xml', '.manifest.tmp'
function Clear-Assinaturas { foreach ($a in $assinaturas) { Remove-Item (Join-Path $Pasta $a) -Force -ErrorAction SilentlyContinue } }

# Com um perfil que não existe, o "tizen package" gera um pacote SEM assinatura (só avisa),
# e a TV recusa. Por isso conferimos o perfil antes e a assinatura depois.
$perfis = cmd /c 'tizen.bat security-profiles list 2>&1'
if (-not ($perfis | Where-Object { $_ -match "^\s*$([regex]::Escape($Perfil))\s" })) {
  Write-Detalhe $perfis
  Stop-Instalacao "o perfil de assinatura '$Perfil' não existe. Crie-o (docs/instalacao.md, passo 4) ou use -Perfil."
}

Write-Passo "Empacotando e assinando com o perfil '$Perfil'"
Clear-Assinaturas
$log = cmd /c "tizen.bat package -t wgt -s ""$Perfil"" -o ""$saida"" -- ""$Pasta"" 2>&1"
Clear-Assinaturas
$gerado = Get-ChildItem $saida -Filter *.wgt | Select-Object -First 1
if (-not $gerado) {
  Write-Detalhe ($log | Select-Object -Last 15)
  Stop-Instalacao 'o empacotamento falhou.'
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($gerado.FullName)
$assinado = @($zip.Entries | Where-Object { $_.FullName -match '^(author-signature|signature1)\.xml$' }).Count -eq 2
$zip.Dispose()
if (-not $assinado) {
  Remove-Item $gerado.FullName -Force
  Write-Detalhe ($log | Select-Object -Last 15)
  Stop-Instalacao "o pacote saiu sem assinatura. Confira o perfil '$Perfil' (tizen security-profiles list) e a senha do certificado."
}
foreach ($l in $log) { if ("$l" -match 'Author cert\w*\s*:\s*(.+)$') { Write-Host "   certificado de autor: $($Matches[1].Trim())" } }
$wgt = Join-Path $saida "SaimoTV-$versao-tizen3.wgt"
Move-Item $gerado.FullName $wgt -Force
Write-Host "   $wgt"

if ($SoEmpacotar) {
  Write-Host ''
  Write-Host 'Pacote pronto (não instalado, por causa de -SoEmpacotar).' -ForegroundColor Green
  exit 0
}

# --- Conectar na TV ------------------------------------------------------------------------
if ($Tv -notmatch ':\d+$') { $Tv = "${Tv}:26101" }
Write-Passo "Conectando na TV ($Tv)"
$conectado = $false
for ($i = 1; $i -le 6; $i++) {
  $r = (cmd /c "sdb connect $Tv 2>&1") -join ' '
  if ($r -match 'connected to|already connected') { $conectado = $true; break }
  Start-Sleep -Seconds 3
}
if (-not $conectado) {
  Write-Detalhe $r
  Stop-Instalacao ('a TV não respondeu. Confira: TV ligada e na mesma rede; Modo de Programador ligado com o IP ' +
    'deste PC; TV reiniciada depois de ligar o modo (docs/problemas-conhecidos.md).')
}

# --- Instalar ------------------------------------------------------------------------------
Write-Passo 'Instalando'
$log = cmd /c "tizen.bat install -n ""$wgt"" -s $Tv 2>&1"
if (($log -join "`n") -notmatch 'successfully installed') {
  Write-Detalhe ($log | Select-Object -Last 15)
  if (($log -join ' ') -match 'certificate|signature|signer') {
    Write-Host ('   Dica: já existe um Saimo TV na TV assinado com outro certificado. Desinstale-o pela TV e ' +
      'rode de novo (isso apaga as listas e os ajustes salvos no app).') -ForegroundColor Yellow
  }
  Stop-Instalacao 'a instalação falhou.'
}
Write-Host '   Instalado.' -ForegroundColor Green

if ($Abrir) {
  Write-Passo 'Abrindo o app na TV'
  $log = cmd /c "tizen.bat run -p $appId -s $Tv 2>&1"
  if (($log -join "`n") -notmatch 'successfully launched') {
    Write-Detalhe ($log | Select-Object -Last 8)
    Write-Warning 'não consegui abrir o app; abra-o pela TV (APPS).'
  }
}

Write-Host ''
Write-Host 'Pronto. O Saimo TV está em APPS na TV.' -ForegroundColor Green
