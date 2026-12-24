# Como funciona

**Português** · [English](en/how-it-works.md)

## Por que o app oficial não roda numa TV de 2017

O Saimo TV para Samsung é um app web empacotado (`.wgt`): HTML, CSS e um `saimo-tv.js` com todo
o código, compilado para JavaScript ES5. Quem o executa é o motor de navegador da própria TV:

| Ano da TV | Tizen | Motor |
|---|---|---|
| 2017 | 3.0 | Chromium 47 |
| 2018 | 4.0 | Chromium 56 |
| 2019 | 5.0 | Chromium 63 |
| 2020 | 5.5 | Chromium 69 |

O `config.xml` do pacote oficial pede `required_version="5.5"`, e a TV recusa instalar um app
que peça um Tizen mais novo que o dela. Baixar esse número resolve a instalação, mas o
Chromium 47 é de 2015 e não tem vários recursos que o Saimo TV 3.6.1 usa:

| Recurso | Disponível a partir do | No Saimo TV 3.6.1, sem ele |
|---|---|---|
| Variáveis CSS (`var(--cor)`) | Chrome 49 | as declarações com `var()` são ignoradas: cores, tamanhos e temas não se aplicam |
| `gap` no flexbox | Chrome 84 | ignorado: os itens ficam colados uns nos outros onde o app não põe margens no lugar (veja abaixo) |
| `inset` | Chrome 87 | ignorado: uma camada `position: fixed; inset: 0` não cobre a tela |
| `KeyboardEvent.key` | Chrome 51 | `e.key` é `undefined`, e o código que o lê não reconhece a tecla |
| `forEach` e `[...lista]` em listas do DOM (`NodeList`) | Chrome 51 | erro (`TypeError`): o método não existe e a lista não é iterável |
| `Object.getOwnPropertyDescriptors` | Chrome 54 | erro (`TypeError`) ao copiar objetos com `{...objeto}` |
| `AbortController` ligado ao `fetch` | Chrome 66 | o limite de tempo dos pedidos não funciona: um servidor que não responde deixa a tela à espera para sempre |
| `play()` devolvendo uma Promise | Chrome 50 | `video.play().catch(...)` dá erro, porque `play()` devolve `undefined` |

O próprio app já traz alguns complementos para TVs antigas, em
`tv-native/src/core/polyfills.ts` no código do Saimo TV: `isConnected`, `Object.entries`,
`padStart`, `Promise.finally` e outros. Também põe margens no lugar do `gap` em boa parte dos
componentes (`sem-gap.css`), mas não no `gap` definido por JavaScript nem no atributo `style`.
Os outros itens da tabela não têm complemento no app.

A camada de compatibilidade também traz recursos que a 3.6.1 não usa, ou usa só quando
existem (`ResizeObserver`, `URLSearchParams`, `crypto.randomUUID`, `IntersectionObserver` e
outros). Ficam por precaução, para versões novas do app.

## A montagem (`scripts/construir.mjs`)

1. Obtém o `SaimoTV-Samsung.wgt`: baixa a versão pedida (padrão 3.6.1) da página de lançamentos
   oficial e guarda em `build/cache`, ou usa o arquivo dado com `--wgt`.
2. Lê o `.wgt` (um ZIP) com um leitor próprio, sem dependências, que confere o CRC de cada
   arquivo e recusa caminhos que saiam da pasta de destino.
3. Lê a versão no `config.xml` e carrega `patches/saimo-tv-<versão>.mjs`. Confere o hash do
   `saimo-tv.js` original: se não for o esperado, para (a não ser com `--forcar`).
4. Prepara tudo em memória e só depois escreve `build/app`:
   - `config.xml`: `required_version` passa a `3.0`;
   - `index.html`: ganha `<script src="./polyfills.js"></script>` logo antes do `saimo-tv.js`;
   - `polyfills.js`: cópia de [`src/polyfills.js`](../src/polyfills.js);
   - `saimo-tv.js`: com as correções aplicadas ([patches.md](patches.md));
   - as assinaturas do pacote original ficam de fora: o Tizen Studio gera novas.
5. Compara o hash do `saimo-tv.js` final com o da versão testada na TV.

O `scripts/instalar.ps1` faz o resto: `tizen package` (empacota e assina), `sdb connect` e
`tizen install`.

## A camada de compatibilidade (`src/polyfills.js`)

Um arquivo ES5 carregado antes do app. Cada parte só age **quando o recurso não existe** no
aparelho (detecção de recurso, não de modelo), então numa TV mais nova ela simplesmente não faz
nada. A única exceção é a marca `window.__umDecodificador`, ligada pelo `userAgent` no Tizen 2 e
3 (veja [Multi tela](#multi-tela)).

### 1. Coleções do DOM iteráveis

`NodeList`, `HTMLCollection` e `DOMTokenList` ganham `forEach`, `Symbol.iterator`, `entries`,
`keys` e `values`. O app chama `forEach` nessas listas (por exemplo, no resultado de
`querySelectorAll`) e as converte em array com `[...lista]`, o que exige `Symbol.iterator`.

### 2. JavaScript mais novo

`globalThis`, `Object.getOwnPropertyDescriptors`, `Object.hasOwn`, `Array.prototype.at`,
`findLast`, `findLastIndex`, `toSorted`, `toReversed`, `toSpliced`, `with`,
`String.prototype.at`, `matchAll`, `Promise.any`, `structuredClone` (via JSON),
`crypto.randomUUID` e um `Intl.RelativeTimeFormat` simples em português ("há 5 minutos"),
e um `Intl.DisplayNames` com os países e línguas mais comuns.

Com o `fetch` ligado ao `AbortController` do app, o limite de tempo volta a funcionar: a espera
termina, embora o pedido em si não seja cancelado.

Também troca o `Array.prototype.sort` por uma versão **estável** se o motor não for: o V8
antigo não garante a ordem dos itens que empatam na comparação, e o resultado de uma ordenação
podia mudar de uma vez para a outra.

### 3. `URLSearchParams`

Implementação completa (`append`, `delete`, `get`, `getAll`, `has`, `set`, `sort`, iteração,
`toString`) e `URL.prototype.searchParams` ligado ao `search` da URL.

### 4. `IntersectionObserver` e `ResizeObserver`

Emulados por verificação periódica: a cada 400 ms e logo depois de rolagem, redimensionamento,
tecla ou fim de transição, mede os elementos observados (`getBoundingClientRect`) e chama o
callback quando a interseção ou o tamanho mudam. Suporta `root`, `rootMargin` e `threshold`.

### 5. Teclado

O Chromium 47 só tem `keyCode`. A camada acrescenta `KeyboardEvent.prototype.key` e `code`,
calculados a partir do `keyCode`, incluindo as teclas do controle Samsung (`10009` VOLTAR,
`403`–`406` cores, `427`/`428` canal, `10252` play/pausa e outras). O construtor
`new KeyboardEvent('keydown', {key: 'Enter'})` passa a preencher também o `keyCode`.

### 6. Vídeo e imagens

`HTMLMediaElement.prototype.play()` passa a devolver uma `Promise`, que se resolve no evento
`play`/`playing` e falha no `error`. `HTMLImageElement.prototype.decode()` é emulado com
`load`/`error`.

### 7. Elementos

`toggleAttribute`, `replaceChildren`, `getAttributeNames`, `scrollTo` e `scrollBy` em
elementos, `DOMTokenList.replace`, e `x`/`y` no retângulo de `getBoundingClientRect()` (o
`ClientRect` antigo só tem `top`/`left`).

### 8. CSS

É a parte maior. O app não tem arquivos `.css`: cria elementos `<style>` e escreve a CSS
neles por `textContent`. A camada intercepta essa escrita, guarda o texto original e grava uma
versão processada:

- **Variáveis CSS.** Junta as variáveis definidas em regras que se aplicam ao `<html>` (`:root`,
  `html` e seletores de atributo do `<html>`, como `html[data-contraste]`) e as definidas por
  `document.documentElement.style.setProperty('--x', ...)`. Depois troca cada
  `var(--nome, alternativa)` pelo valor final, inclusive variáveis dentro de variáveis. Como o
  Chromium 47 não aceita `calc()` dentro de `calc()`, os `calc()` internos viram parênteses.
- **Reprocessamento.** Quando o app muda uma variável no `<html>` ou um dos atributos de tema e
  acessibilidade (`data-tamanho`, `data-contraste`, `data-negrito`, `data-espacado`,
  `data-legivel`, `data-destacar`, `data-foco-forte`), todas as folhas de estilo são
  reprocessadas com os valores novos.
- **`gap`.** Para cada regra com `gap`, `row-gap` ou `column-gap`, gera regras equivalentes com
  margens: `seletor > * + * { margin-left: X }` numa linha, `margin-top` numa coluna e
  `margin-right`/`margin-bottom` com `flex-wrap`. A direção vem da própria regra ou de outras
  regras do mesmo seletor. As regras geradas entram **antes** da CSS original (margens próprias
  dos itens continuam valendo), e as margens `auto` são repetidas **depois**, para não estragar
  alinhamentos. Onde o `sem-gap.css` do próprio app também age, a regra dele prevalece, por ser
  mais específica.
- **`gap` definido por JavaScript.** `el.style.gap = '8px'`, `style.cssText = '...gap:8px'` e o
  atributo `style` viram classes geradas (`cgap-…`) com as mesmas regras de margem.
- **`inset`** vira `top`/`right`/`bottom`/`left`, tanto na CSS como em `style.cssText`.
- **Prefixos:** `filter`, `clip-path`, `mask-image` e `appearance` ganham a versão `-webkit-`;
  `font-variant-numeric: tabular-nums` ganha `font-feature-settings: "tnum"`;
  `position: sticky` ganha `-webkit-sticky`; `::placeholder` ganha
  `::-webkit-input-placeholder`.

`<style>` criados de outras formas (por `innerHTML`, por exemplo) são apanhados por um
`MutationObserver`.

Limitações conhecidas:

- só as variáveis definidas para o `<html>` são resolvidas. Uma variável definida num
  componente (`.cartao { --x: 4px }`) usa a alternativa do `var()`, ou fica sem valor;
- margens imitam o `gap` na maioria dos casos, mas não em todos (por exemplo, itens escondidos
  com `display: none` no meio de uma linha, ou `order` invertida);
- a verificação periódica dos observadores tem algum custo de processamento, que não foi
  medido.

### Diagnóstico

A camada deixa três coisas em `window`, úteis na [depuração](depuracao.md):

| Nome | O que é |
|---|---|
| `__compatInfo` | `{vars, gap}`: se o motor suporta variáveis CSS e `gap` nativamente |
| `__compatErros` | lista dos erros não tratados desde que o app abriu (mensagem, arquivo, linha) |
| `__compatRefrescar()` | força o reprocessamento da CSS |

## Multi tela

A Multi tela toca dois canais ao mesmo tempo: um pelo reprodutor nativo da Samsung (AVPlay) e
outro por um `<video>` HTML5. As TVs com Tizen 2 e 3 têm **um único decodificador de vídeo**.
Na TV testada, quando o segundo vídeo começa, o AVPlay pausa; retomar o AVPlay pausa o
`<video>`. Não há como os dois tocarem juntos, por isso a opção é escondida nessas TVs (correção
`multi-tela-um-decodificador`, ativada por `window.__umDecodificador`).

## As correções no `saimo-tv.js`

Estão em [patches.md](patches.md): o que cada uma corrige, por que, e como portá-las para outra
versão do Saimo TV.
