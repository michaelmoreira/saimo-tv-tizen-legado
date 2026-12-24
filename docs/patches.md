# Correções no `saimo-tv.js`

**Português** · [English](en/patches.md)

As correções estão em [`patches/saimo-tv-3.6.1.mjs`](../patches/saimo-tv-3.6.1.mjs) e são
aplicadas pelo `construir.mjs`.

| Correção | O que corrige | Testada na TV | Também nas TVs novas? |
|---|---|---|---|
| `nav-historico-foco` | base: lembra os últimos itens focados | sim | — |
| `nav-recuperar` | base: função que devolve o foco a um item que existe | sim | — |
| `nav-ok-elemento-removido` | OK não fazia nada depois de a tela ser redesenhada | sim | sim (#9) |
| `nav-foco-apos-ok` | o foco sumia quando o OK redesenhava a tela | sim | sim (#9) |
| `nav-setas-elemento-removido` | setas mandavam o foco para o menu do topo depois de um redesenho | sim | sim (#9) |
| `nav-vigia-foco` | rede de segurança: recupera o foco perdido depois de cada tecla | sim | sim (#9) |
| `nav-mesmo-eixo` | setas pulavam na diagonal, ou para o menu do topo, em vez de ir para o vizinho direto | sim | depende da tela |
| `sinopse-camada` | a sinopse inteira não cobria a tela (`inset`) | sim | TVs até 2022 (#11) |
| `nav-ignorar-com-sinopse` | com a sinopse aberta, setas e OK mexiam no que estava por trás | sim | sim (#11) |
| `voltar-janelas-proprias` | VOLTAR fechava a janela **e** mudava de tela | em parte | sim (#10) |
| `voltar-caixa-codigo` | VOLTAR na caixa de código ou senha ia para o Início | sim | sim (#10) |
| `multi-tela-um-decodificador` | Multi tela escondida onde não pode funcionar | sim | não (só Tizen 2 e 3) |
| `catalogo-404-com-parametro` | alguns servidores recusam (404) os pedidos com `?t=…`: o catálogo vinha vazio; e um servidor mudo deixava a tela à espera | sim | sim |
| `ondemand-mensagem-falha` | On Demand dizia "Nenhum catálogo disponível" quando o endereço não abria; agora diz qual é, e tenta de novo a cada 30 s | em parte | sim |
| `ondemand-filtro-sem-acervo` | com o acervo fora do ar, o filtro culpava os filtros escolhidos | **não** | sim |
| `ondemand-novelinhas` | Novelinhas não abria com um filtro ativo ou sem o catálogo de filmes | em parte | sim |
| `ondemand-escolha-escondida` | um filtro lento abria escondido noutra tela e prendia as setas | só no computador | sim |
| `detalhes-falha-passageira` | uma falha passageira nos detalhes durava até reiniciar o app | só no computador | sim |
| `kids-novelinhas-e-addons` | no perfil Kids, Novelinhas e o filtro Origem ignoravam o limite de idade | **não** | sim |
| `titulos-numero-e-acento` | títulos que começam por número, símbolo ou letra com acento não achavam fontes | em parte | sim |
| `ficha-sinopse-com-setas` | não dava para chegar à sinopse com as setas | sim | sim |
| `ficha-sem-sinopse` | sem sinopse, "Carregando…" ficava para sempre | só no computador | sim |
| `ficha-capa-certa` | a ficha mostrava a capa do título anterior | só no computador | sim |
| `ficha-parecidos` | "Títulos Parecidos" só aparecia depois de abrir a Busca | sim | sim |
| `ator-foco` | na tela do ator, o OK agia na ficha escondida | só no computador | sim |
| `novelinha-erro` | um episódio que não abre deixava a tela preta, sem aviso | só no computador | sim |
| `voltar-do-filme` | VOLTAR durante um filme ia para o Início em vez da ficha | sim | sim |
| `voltar-da-ficha` | VOLTAR na ficha não fazia nada ou andava em círculos com a tela do ator | sim | sim |
| `voltar-lista-de-fontes` | VOLTAR com as Fontes abertas também saía da tela | sim | sim |
| `player-saida-ao-carregar` | sair enquanto a fonte carregava deixava o filme tocar por trás | sim | sim |
| `player-fim-do-filme` | no fim do filme, o app ficava parado no player | sim (com um episódio) | sim |
| `episodio-visto-certo` | com falhas na numeração da lista, marcava o episódio errado como visto | em parte | sim |
| `menu-relogio` | o relógio ficava por cima do botão dos Ajustes | sim | não (só sem `gap`) |
| `conta-centrada` | os campos de e-mail e senha da Conta Saimo ficavam desalinhados | só no computador | não (só sem `gap`) |
| `nav-ok-elemento-escondido` | no Ao vivo em tela cheia, o OK acionava um botão escondido: saltava para outro canal ou mexia nos favoritos | sim | sim |
| `proximo-episodio-cancelar` | Cancelar, VOLTAR e o ajuste "Não" não impediam o próximo episódio de começar | em parte | sim |
| `continuar-proximo-episodio` | parar no fim de um episódio tirava a série de "Continuar assistindo"; agora aponta para o seguinte | sim | sim |
| `canal-tentar-de-novo` | um canal que falhou não podia ser escolhido de novo, e o aviso sumia | só no computador | sim |
| `listas-proprias-sem-servidor` | com o servidor principal de canais fora do ar, as listas próprias também sumiam | só no computador | sim |
| `canal-transmissao-acabou` | quando a transmissão caía, a imagem ficava parada; agora reconecta | só no computador | sim |
| `ultimo-canal` | abrir em "Último Canal" mostrava a lista, mas não tocava nada | sim | sim |
| `ao-vivo-vazio` | sem canais, o painel ficava vazio, sem explicação | sim | sim |
| `inicio-listas-proprias` | só com listas próprias, "Ao vivo agora" no Início ficava vazio | só no computador | sim |
| `aviso-versao-hora-certa` | o aviso de versão nova abria por cima de um canal, e as teclas agiam nos dois | só no computador | sim |
| `aviso-versao-endereco` | o aviso mandava instalar o pacote oficial, que esta TV recusa | **não** | não |
| `radio-fora-do-ar` | uma rádio que não abria continuava a dizer "AO VIVO" | só no computador | sim |
| `radio-voltar` | VOLTAR de uma rádio ia para a primeira, e não para a escolhida | sim | sim |
| `radio-vazia` | sem rádios, aparecia o texto do On Demand | só no computador | sim |
| `guia-canal-atual` | o guia abria sempre no primeiro canal | sim | sim |
| `eventos-vazio` | sem internet, dizia que não havia jogos (só muda o texto) | **não** | sim |
| `perfis-foco` | o foco saltava depois de mudar uma opção | em parte | sim |
| `listas-foco` | depois de "Atualizar", o foco saltava para "Salvar endereços", e outro OK reiniciava o app | só no computador | sim |
| `historico-limpo` | "Limpar Histórico" não mostrava que tinha limpado | só no computador | sim |
| `conta-muda-endereco` | um endereço de filmes mudado noutro aparelho só valia depois de reiniciar o app | **não** | sim |

"Testada na TV": a correção foi exercitada na TV de 2017 ([testes](testes.md)). "Só no computador"
quer dizer testada num Chromium 47 ou no Edge atual, no computador, com listas inventadas e um player simulado. As marcadas "não" vêm da
análise do código. A do aviso de versão nova (parte da `voltar-janelas-proprias`) também não foi
testada na TV.

"Também nas TVs novas" vem da análise do código atual do Saimo TV (dezembro de 2026): "sim"
quer dizer que a causa não depende do navegador. Só a TV de 2017 foi testada, mas os defeitos
de foco e da sinopse também foram reproduzidos no Edge atual, com o `SpatialNav.ts` e a
sinopse do código-fonte do Saimo TV, sem alterações. Esses casos foram reportados ao Saimo TV
em 17 de dezembro de 2026: #9 (foco), #10 (VOLTAR) e #11 (sinopse).


O repositório do código-fonte do Saimo TV (`SaimoTV/Saimo-Site`) deixou de ser público até 24 de
dezembro de 2026, e com ele as issues #9, #10 e #11 citadas nesta página. Os caminhos em "código
original" referem-se a esse repositório. Em
[saimo-downloads](https://github.com/SaimoTV/saimo-downloads/releases) só resta o pacote da versão
atual (3.12.0); a 3.6.1 foi retirada.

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
Reportado em #9.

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
vale o mais próximo, como antes. Para os lados, as setas também já não saltam de um item da tela
para o menu do topo.

Esta não foi reportada ao Saimo TV: é um ajuste de comportamento, e o efeito depende da
disposição de cada tela.

## Sinopse inteira

**Correções:** `sinopse-camada` e `nav-ignorar-com-sinopse`.
**Código original:** `tv-native/src/screens/FichaScreen.ts` (`abrirSinopseInteira`) e
`SpatialNav.ts` (`handleKeyDown`).

**Sintoma** (visto num navegador, antes da correção). Pelo código,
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

Reportado em #11.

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
`stopImmediatePropagation()` delas impede o global de rodar. Reportado em #10.

**Correção.**

- `voltar-janelas-proprias`: com uma dessas janelas aberta, o tratamento global não faz nada e
  deixa a janela tratar a tecla.
- `voltar-caixa-codigo`: VOLTAR com a caixa de código aberta aperta o botão Cancelar dela; o
  foco volta ao ajuste de onde ela foi aberta.

## On Demand: catálogo vazio

**Correções:** `catalogo-404-com-parametro`, `ondemand-mensagem-falha` e as outras `ondemand-…`.

**Sintoma.** Com um endereço de filmes válido, o On Demand mostrava "Nenhum catálogo disponível".

**Causa.** O app acrescenta `?t=<hora>` a alguns pedidos (as fileiras, as fichas e as fontes) para
não receber uma cópia antiga. Há servidores que respondem 404 a qualquer pedido com parâmetros,
embora o mesmo arquivo exista sem eles. O app tratava isso como catálogo vazio.

**Correção.** Se a resposta é 404 e o pedido tinha parâmetros, o app pede o mesmo arquivo sem eles.
Só vale para os endereços configurados em Ajustes, Listas e fontes. Se mesmo assim o catálogo não
abrir, a tela diz qual é o endereço e tenta de novo a cada 30 segundos.

## Filmes e séries: VOLTAR e player

**Correções:** `voltar-do-filme`, `voltar-da-ficha`, `voltar-lista-de-fontes`,
`player-saida-ao-carregar` e `player-fim-do-filme`.

**Causa.** Durante um filme, o player tratava o VOLTAR e abria a ficha, mas não impedia o tratamento
global de rodar a seguir: ele já via a ficha como tela atual e saltava para o Início. A ficha, por
sua vez, voltava à "tela anterior", que podia ser ela mesma ou a do ator. E o player continuava a
abrir a fonte depois de o usuário sair.

**Correção.** O player e a lista de fontes consomem a tecla. A ficha lembra a tela de onde foi aberta
(On Demand, Busca, Início, Favoritos) e volta para lá. O player confere se ainda está na tela antes
de começar a tocar.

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
- uma troca cujo texto novo já está no arquivo, sem o antigo, conta como aplicada, então montar
  duas vezes não estraga nada. Por isso o texto novo não pode ser um pedaço do trecho procurado;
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
