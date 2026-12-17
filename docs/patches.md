# Correções no `saimo-tv.js`

**Português** · [English](en/patches.md)

As correções estão em [`patches/saimo-tv-3.6.1.mjs`](../patches/saimo-tv-3.6.1.mjs) e são
aplicadas pelo `construir.mjs`.

| Correção | O que corrige | Testada na TV | Também nas TVs novas? |
|---|---|---|---|
| `nav-historico-foco` | base: lembra os últimos itens focados | sim | — |
| `nav-recuperar` | base: função que devolve o foco a um item que existe | sim | — |
| `nav-ok-elemento-removido` | OK não fazia nada depois de a tela ser redesenhada | sim | sim ([#9][i9]) |
| `nav-foco-apos-ok` | o foco sumia quando o OK redesenhava a tela | sim | sim ([#9][i9]) |
| `nav-setas-elemento-removido` | setas mandavam o foco para o menu do topo depois de um redesenho | sim | sim ([#9][i9]) |
| `nav-vigia-foco` | rede de segurança: recupera o foco perdido depois de cada tecla | sim | sim ([#9][i9]) |
| `nav-mesmo-eixo` | setas pulavam na diagonal em vez de ir para o vizinho direto | sim | depende da tela |
| `sinopse-camada` | a sinopse inteira não cobria a tela (`inset`) | **não** | TVs até 2022 ([#11][i11]) |
| `nav-ignorar-com-sinopse` | com a sinopse aberta, setas e OK mexiam no que estava por trás | **não** | sim ([#11][i11]) |
| `voltar-janelas-proprias` | VOLTAR fechava a janela **e** mudava de tela | em parte | sim ([#10][i10]) |
| `voltar-caixa-codigo` | VOLTAR na caixa de código ou senha ia para o Início | sim | sim ([#10][i10]) |
| `multi-tela-um-decodificador` | Multi tela escondida onde não pode funcionar | sim | não (só Tizen 2 e 3) |

"Testada na TV": a correção foi exercitada na TV de 2017 ([testes](testes.md)). As da sinopse e
do aviso de versão nova foram feitas a partir da análise do código: durante os testes não deu
para abrir a ficha de um filme (o catálogo configurado estava vazio) nem o aviso (a 3.6.1 era a
versão mais recente).

"Também nas TVs novas" vem da análise do código atual do Saimo TV (dezembro de 2026): "sim"
quer dizer que a causa não depende do navegador. Só a TV de 2017 foi testada, mas os defeitos
de foco e da sinopse também foram reproduzidos no Edge atual, com o `SpatialNav.ts` e a
sinopse do código-fonte do Saimo TV, sem alterações. Esses casos foram reportados ao Saimo TV
em 17 de dezembro de 2026: [#9][i9] (foco), [#10][i10] (VOLTAR) e [#11][i11] (sinopse).

[i9]: https://github.com/SaimoTV/Saimo-Site/issues/9
[i10]: https://github.com/SaimoTV/Saimo-Site/issues/10
[i11]: https://github.com/SaimoTV/Saimo-Site/issues/11

## Navegação: o foco que se perdia

**Correções:** `nav-historico-foco`, `nav-recuperar`, `nav-ok-elemento-removido`,
`nav-foco-apos-ok`, `nav-setas-elemento-removido` e `nav-vigia-foco`.
**Código original:** `tv-native/src/core/SpatialNav.ts`.

**Sintoma.** Depois de mudar um ajuste, fechar uma janela ou qualquer ação que redesenha a tela,
o controle parecia não responder: o OK não fazia nada, e as setas mandavam o foco para o menu do
topo, ou não o mexiam. Nos Ajustes, por exemplo, depois de OK em **Áudio Inteligente** o valor
mudava, mas o destaque sumia; outro OK não mudava mais nada, e a seta para baixo levava ao menu
do topo.

**Causa.** A navegação guarda o elemento focado (`currentElement`). Quando a tela é redesenhada,
esse elemento sai do documento e é trocado por um novo, igual. A navegação continua presa ao
antigo:

- as setas (`move`) calculam a posição a partir dele, mas o retângulo de um elemento fora do
  documento é zero, no canto de cima à esquerda. Para baixo ou para a direita o "mais próximo"
  passa a ser o menu do topo; para cima ou para a esquerda não há nada;
- o OK clica nele, fora da tela. O ouvinte antigo ainda roda, mas com o estado do desenho
  anterior: nos Ajustes, grava de novo o mesmo valor, e nada muda.

O código atual do Saimo TV ainda não verifica se o elemento focado continua no documento.
Reportado em [#9][i9].

**Correção.**

- `nav-historico-foco` guarda os ids dos últimos 15 elementos focados.
- `nav-recuperar` cria `B.recuperar()`: foca o último elemento do histórico que ainda existe e
  é focável; senão, o primeiro item da tela fora do menu do topo.
- `nav-ok-elemento-removido`: OK com o foco num elemento removido foca o elemento novo com o
  mesmo id (ou recupera), em vez de clicar no antigo.
- `nav-foco-apos-ok`: se o próprio OK redesenhou a tela, o foco passa para o item equivalente.
- `nav-setas-elemento-removido`: o mesmo, antes de mover com as setas.
- `nav-vigia-foco`: 150 ms depois de soltar cada tecla, se o foco ficou num elemento removido,
  recupera. Não age com a navegação pausada nem na tela do player de filmes e séries, que
  controla o próprio foco.

## Navegação: setas na mesma linha

**Correção:** `nav-mesmo-eixo`. **Código original:** `SpatialNav.ts` (`move`).

**Sintoma.** Em telas com itens desalinhados (ajustes, formulários), uma seta às vezes ia para
um item em diagonal, noutra linha ou coluna, em vez do vizinho direto.

**Causa.** Entre os itens na direção da seta, `move` escolhe o de menor distância
(`calculateDistance`). A distância já pesa 2,5 vezes o desvio para o lado, mas isso é só um
peso: um item em diagonal mais perto ainda pode ganhar do vizinho que está na mesma linha
(esquerda e direita) ou na mesma coluna (cima e baixo).

**Correção.** Os itens que se sobrepõem no outro eixo têm prioridade. Se não houver nenhum,
vale o mais próximo, como antes.

Esta não foi reportada ao Saimo TV: é um ajuste de comportamento, e o efeito depende da
disposição de cada tela.

## Sinopse inteira

**Correções:** `sinopse-camada` e `nav-ignorar-com-sinopse`.
**Código original:** `tv-native/src/screens/FichaScreen.ts` (`abrirSinopseInteira`) e
`SpatialNav.ts` (`handleKeyDown`).

**Sintoma** (não visto na TV: não foi possível abrir a sinopse durante os testes). Pelo código,
nas TVs sem `inset` a sinopse inteira abre sem cobrir a tela. Num teste no Edge atual, com o
código-fonte do Saimo TV, as setas também moveram o foco na ficha por trás, e o OK não fechou a
sinopse: ele clicava na sinopse da ficha, que abria uma camada nova enquanto a anterior fechava.
Um OK depois de uma seta acionava o botão focado por trás.

**Causa.**

- A camada usa `position:fixed; inset:0`. O `inset` só existe a partir do Chrome 87: sem ele, a
  camada fica sem posição nem tamanho. Isso afeta também as TVs de 2020 a 2022 (Chromium 69 a
  85), que o app oficial suporta.
- A sinopse trata as próprias teclas, mas o ouvinte dela é registrado depois do da navegação.
  Como os dois estão na `window`, na fase de captura, a navegação recebe a tecla primeiro, em
  qualquer navegador.

Reportado em [#11][i11].

**Correção.** A camada ganha a classe `tv-sinopse-aberta` e `top/right/bottom/left: 0`.
Enquanto ela existe, a navegação ignora as teclas.

## VOLTAR

**Correções:** `voltar-janelas-proprias` e `voltar-caixa-codigo`.
**Código original:** `tv-native/src/main.ts` (`handleGlobalKeyDown`).

**Sintoma.**

- Com o painel de Acessibilidade aberto, o VOLTAR fechava o painel e, ao mesmo tempo, mudava de
  tela (para o Início). O mesmo acontece com o aviso de versão nova (pelo código) e com a
  sinopse (reproduzido num navegador); nenhum dos dois pôde ser aberto na TV.
- Nos Ajustes, com a caixa de código ou senha aberta (o PIN do Controle parental, por exemplo),
  o VOLTAR ia para o Início.

**Causa.** O tratamento global do VOLTAR roda antes dos ouvintes de cada janela (pelo mesmo
motivo da sinopse) e não sabe que elas estão abertas. Nos Ajustes, ele só conhece a janela da
Conta (`.tv-conta`); para todo o resto, vai para o Início. Na tela inicial, o VOLTAR que
fechava o aviso de versão nova também contava para a saída do app (dois VOLTAR em menos de 2
segundos fecham o app).

As janelas criadas junto com as telas (as opções do canal no Ao vivo, os filtros do On Demand e
as legendas do player) não têm o problema: o ouvinte delas é registrado antes do global, e o
`stopImmediatePropagation()` delas impede o global de rodar. Reportado em [#10][i10].

**Correção.**

- `voltar-janelas-proprias`: com uma dessas janelas aberta, o tratamento global não faz nada e
  deixa a janela tratar a tecla.
- `voltar-caixa-codigo`: VOLTAR com a caixa de código aberta aperta o botão Cancelar dela; o
  foco volta ao ajuste de onde ela foi aberta.

## Multi tela

**Correção:** `multi-tela-um-decodificador`.
**Código original:** `tv-native/src/components/ChannelDrawer.ts` e
`tv-native/src/screens/LiveScreen.ts` (`abrirOpcoes`).

**Sintoma.** Na Multi tela, quando o segundo canal começa, o primeiro pausa. Retomar um pausa o
outro.

**Causa.** A Multi tela usa o reprodutor nativo (AVPlay) e um `<video>` HTML5 ao mesmo tempo. A
TV testada (Tizen 3.0) só decodifica um vídeo de cada vez.

**Correção.** Onde `window.__umDecodificador` está ligado (a camada de compatibilidade liga no
Tizen 3 e, por precaução, no Tizen 2), a opção "Multi tela" não aparece na lista de canais nem
nas opções do canal.

## Formato do arquivo de correções

Cada versão do Saimo TV tem o seu arquivo, `patches/saimo-tv-<versão>.mjs`:

```js
export const versao = '3.6.1';
export const hashes = {
  wgt: '…',        // sha256 do SaimoTV-Samsung.wgt oficial
  original: '…',   // sha256 do saimo-tv.js de dentro dele
  corrigido: '…',  // sha256 do saimo-tv.js com todas as correções (o testado na TV)
};
export const patches = [
  {
    id: 'nav-recuperar',
    titulo: '…',
    fonte: 'tv-native/src/core/SpatialNav.ts (novo método)',
    requer: ['…'],          // opcional: trechos que têm de existir no saimo-tv.js
    depende: ['…'],         // opcional: correções que têm de ter sido aplicadas antes
    trocas: [['trecho procurado', 'texto novo'], /* … */],
  },
];
```

Regras aplicadas pelo `construir.mjs`:

- cada trecho procurado tem de aparecer **exatamente uma vez**;
- uma troca cujo texto novo já está no arquivo conta como aplicada, então montar duas vezes
  não estraga nada;
- sem `--forcar`, qualquer correção que não se encaixe interrompe a montagem;
- com `--forcar`, ela é pulada **por inteiro** (nunca pela metade), assim como as que dependem
  dela (`depende`) e as que não acham os trechos exigidos (`requer`);
- o texto novo tem de ser **ES5**, que é o que o Chromium 47 entende (a CI confere).

O `saimo-tv.js` é minificado: nomes como `B`, `L`, `Se`, `Nn`, `_a23` e `_s208` mudam a cada
versão. Por isso os trechos são exatos e o `requer` confere que os nomes usados no texto novo
são os certos.

## Portar para uma versão nova

1. **Veja o que ainda se encaixa:**

   ```sh
   node scripts/construir.mjs --versao 3.6.2 --forcar --saida build/teste-3.6.2
   ```

   A saída lista as correções puladas e o motivo, e mostra os hashes completos do pacote e do
   `saimo-tv.js` original.
2. **Ache o código equivalente** para cada correção pulada, no `saimo-tv.js` de
   `build/teste-3.6.2` (um formatador ajuda a ler, por exemplo `npx prettier`). Procure por
   textos que a minificação não muda: `"nav-focused"`, `currentElement`, `getFocusables`,
   `isBackKey`, `".tv-conta"`, `"Multi tela"`, `inset:0;z-index:300`. O código-fonte do Saimo TV
   (campo `fonte`) ajuda a entender o que cada trecho faz.
3. **Crie `patches/saimo-tv-3.6.2.mjs`** a partir do arquivo da versão anterior: atualize
   `versao`, `hashes.wgt`, `hashes.original`, os trechos (`trocas`) e os `requer`.
4. **Monte sem `--forcar`** até as correções se encaixarem todas:
   `node scripts/construir.mjs --versao 3.6.2`. Depois rode `npm test` e
   `npm run verificar-es5`.
5. **Teste numa TV** com a lista de [testes.md](testes.md). Só então ponha em
   `hashes.corrigido` o hash final, que o `construir.mjs` mostra.
6. **Abra um pull request** dizendo em que TV testou.

Se o Saimo TV corrigir um destes defeitos numa versão nova, a correção correspondente
simplesmente sai da lista dessa versão.
