# Depuração na TV

**Português** · [English](en/debugging.md)

O app roda no navegador da TV, que aceita o **Chrome DevTools Protocol** (CDP) pela rede quando
o app é aberto em modo de depuração. As ferramentas em
[`ferramentas/depuracao`](../ferramentas/depuracao) usam esse protocolo para avaliar
JavaScript, enviar teclas do controle e apanhar exceções.

São versões arrumadas dos scripts usados para testar o app na TV de 2017. Nesta forma, foram
testadas contra um Chromium local.

## Requisitos

- **Node.js 22** ou mais recente (as ferramentas usam o `WebSocket` nativo);
- o `sdb` do Tizen Studio e a TV em Modo de Programador
  ([instalação](instalacao.md), passos 2 e 3);
- o app já instalado na TV.

## 1. Abra o app em modo de depuração

> **Atenção:** isto fecha e reabre o app na TV, interrompendo o que estiver passando.

```powershell
node ferramentas/depuracao/depurar.mjs --tv 192.168.0.50
```

O script conecta na TV, reabre o app com `sdb shell 0 debug SaimoTV001.SaimoTV`, encaminha a
porta de depuração para o computador (`sdb forward`) e grava o endereço WebSocket em
`ferramentas/depuracao/ws.txt`. As outras ferramentas leem esse arquivo. A sessão dura até o
app ser fechado; para começar outra, rode o `depurar.mjs` de novo.

Opções: `--sdb <caminho>` se o `sdb` não estiver em `C:\tizen-studio\tools\sdb.exe`, e
`--app <id>` para outro app.

## 2. Ferramentas

### `avaliar.mjs`: rodar JavaScript no app

```powershell
node ferramentas/depuracao/avaliar.mjs "navigator.userAgent"
node ferramentas/depuracao/avaliar.mjs "JSON.stringify(window.__compatInfo)"
node ferramentas/depuracao/avaliar.mjs "JSON.stringify(window.__compatErros)"
node ferramentas/depuracao/avaliar.mjs --arquivo meu-teste.js
```

`__compatInfo` diz se o motor suporta variáveis CSS e `gap`; `__compatErros` lista os erros
não tratados desde que o app abriu ([como-funciona.md](como-funciona.md#diagnóstico)).

### `explorar.mjs`: uma sequência de passos

```powershell
node ferramentas/depuracao/explorar.mjs "ABA:ajustes,BAIXO,OK,ESTADO,BAIXO*3,ESTADO,VOLTAR"
```

Depois de cada passo mostra o elemento com o foco (id ou classe, texto, posição e tamanho). No
fim, lista as exceções e as falhas de rede. Passos:

| Passo | O que faz |
|---|---|
| `CIMA`, `BAIXO`, `OK`, `VOLTAR`… | envia a tecla (lista abaixo) ou um código numérico, ex.: `65376` |
| `TECLA*N` | repete a tecla N vezes, ex.: `BAIXO*3` |
| `SEGURAR:TECLA:MS` | mantém a tecla premida, ex.: `SEGURAR:OK:1500` |
| `ABA:<id>` | abre uma aba do menu: `inicio`, `buscar`, `ao_vivo`, `eventos`, `on_demand`, `favoritos`, `radios`, `apoie`, `perfil`, `ajustes` |
| `ESTADO` | descreve a janela no topo: texto e itens focáveis |
| `ESPERA:MS` | espera |
| `JS:<expressão>` | avalia JavaScript |

Se um passo tiver vírgulas, separe os passos com `~~`. A pausa depois de cada tecla é 800 ms
(mude com a variável de ambiente `ESPERA`).

### `auditar.mjs`: todas as abas de uma vez

```powershell
node ferramentas/depuracao/auditar.mjs
node ferramentas/depuracao/auditar.mjs ajustes,perfil
```

Para cada aba: itens focáveis visíveis, fora da tela, escondidos e por baixo do menu; imagens
carregadas e com falha; textos cortados à direita; e para onde vai o foco com algumas setas. No
fim, as exceções de todas as abas.

## Teclas do controle

| Nome | `keyCode` | Nome | `keyCode` |
|---|---|---|---|
| `CIMA` | 38 | `PLAY` | 415 |
| `BAIXO` | 40 | `PAUSA` | 19 |
| `ESQUERDA` | 37 | `PLAYPAUSA` | 10252 |
| `DIREITA` | 39 | `STOP` | 413 |
| `OK` | 13 | `RETROCEDER` | 412 |
| `VOLTAR` | 10009 | `AVANCAR` | 417 |
| `VERMELHO` | 403 | `CANAL+` | 427 |
| `VERDE` | 404 | `CANAL-` | 428 |
| `AMARELO` | 405 | `INFO` | 457 |
| `AZUL` | 406 | `SAIR` | 10182 |

O teclado da TV também manda `65376` ("Concluído") e `65385` ("Cancelar").

## Dicas

- **As variáveis internas do app não estão acessíveis.** O `saimo-tv.js` é minificado e fica
  dentro de uma função: nomes como `L` ou `B` não existem no console. Investigue pela página
  (`document.querySelector(".nav-focused")`, classes, atributos).
- **Captura de tela não funciona** nesta TV pelo protocolo (`Page.captureScreenshot`). Use o
  passo `ESTADO`, ou olhe para a TV.
- **Exceções tratadas também aparecem**, porque as ferramentas pausam em todas as exceções. As
  conhecidas e inofensivas (`VTTCue`, `Network request failed`, `Generator is already running`)
  são filtradas.
- **Privacidade:** os registros mostram só o domínio dos endereços, nunca o caminho, porque
  endereços de listas costumam levar usuário e senha. Mesmo assim, confira antes de colar um
  registro numa issue.
- **Outros clientes do protocolo** (como o `chrome://inspect` do Chrome atual) podem conectar no
  mesmo endereço, mas não foram testados com o motor de 2015 desta TV.
