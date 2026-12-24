# Testes

**Português** · [English](en/testing.md)

## Na TV

**Aparelho:** Samsung UE55MU6105 (2017), Tizen 3.0, motor Chromium 47.
**App:** Saimo TV 3.6.1 montado com este projeto:

| Arquivo | sha256 |
|---|---|
| `SaimoTV-Samsung.wgt` oficial | `1796a5c96857207de4003ca8a986f65d4ea86287d1a3f05db03fc3014b5b11db` |
| `saimo-tv.js` corrigido | `7fe7d6ac4105909f870461f3d235198256cc7fc808804c15dacfcac98e6ef339` |
| `polyfills.js` | `dcc86187b3a3d6cb25c0b4dae7dc2b67a6d728392b935bbdb7aa3b52813302f3` |

**Datas:** 16 de dezembro (versão 1.0) e 24 de dezembro de 2026 (versões 1.1.0 e 1.2.0).

**Método:** o app rodando na TV em modo de depuração. As teclas do controle foram enviadas pela
rede e o resultado conferido na própria página (elemento com foco, janela no topo, estilos
calculados), com a pausa em exceções ligada. As ferramentas estão em
[depuracao.md](depuracao.md).

### Resultados da versão 1.2.0

Data: 24 de dezembro de 2026, na mesma TV. A versão testada é a da tabela de hashes acima.

| Área | O que foi feito | Resultado |
|---|---|---|
| Instalação | `instalar.ps1` por cima da 1.1 | instala; ajustes e listas mantidos; sem erros nem exceções |
| Ao vivo | abrir um canal pelo Início, mudar de canal com BAIXO, OK | mostra a barra e fica no mesmo canal |
| Ao vivo | segurar OK, Favoritar, OK normal | o favorito não volta a mudar |
| Ao vivo | "Abrir em: Último Canal", sem canais guardados | o último canal toca |
| Guia | botão verde durante um canal | abre no canal que está passando |
| Rádios | OK na terceira, VOLTAR | toca; o foco volta à terceira |
| Perfis | OK duas vezes em "Ao abrir" | o foco fica na opção |
| Séries | VOLTAR na caixa do próximo episódio | fecha e não volta a abrir |
| Séries | sair no fim do episódio 1 | a ficha diz "Continuar (T1E2)" |
| Séries | deixar um episódio chegar ao fim | volta à ficha, que oferece o seguinte; os dois ficam marcados como vistos |
| Falhas | endereços de filmes e de canais que não existem | On Demand e Ao vivo dizem o que conferir |

### Resultados da versão 1.1.0

Estes testes não foram todos repetidos na 1.2.0.

Data: 24 de dezembro de 2026, na mesma TV e com o mesmo método, com um catálogo de filmes configurado.
O `saimo-tv.js` testado tinha o sha256 `4fba74c1dac1…`.

| Área | O que foi feito | Resultado |
|---|---|---|
| Instalação | `instalar.ps1` por cima da 1.0 | instala; ajustes e listas mantidos |
| Abas | abrir as dez e percorrer com as setas (antes das correções) | sem exceções do app |
| Ajustes | DIREITA e ESQUERDA num grupo | o foco já não salta para o menu do topo |
| On Demand | abrir com um servidor que recusa parâmetros | 690 cartões em 29 fileiras; antes, vazio |
| On Demand | Novelinhas, sem filtro ativo | mostra a lista |
| Ficha | seta para cima, OK, setas, OK e VOLTAR na sinopse | cobre a tela; o foco por trás não mexe; OK e VOLTAR fecham só a sinopse |
| Ficha | abrir as Fontes e VOLTAR | fecha só a lista e o foco volta à ficha |
| Ficha | abrir um ator e VOLTAR duas vezes | ficha e depois On Demand |
| Ficha | Títulos Parecidos, sem abrir a Busca antes | aparecem |
| Player | tocar dois filmes e VOLTAR | tocam (2 e 12 segundos até começar, conforme a fonte); VOLTAR abre a ficha |
| Player | VOLTAR logo depois de Assistir, numa série | nada fica tocando |
| Título que começa por número | abrir a ficha | acha as fontes |
| Ao vivo | abrir a aba | o canal toca |

### Resultados da versão 1.0

Estes testes não foram todos repetidos na 1.1.0.

| Área | O que foi feito | Resultado |
|---|---|---|
| Abertura | abrir o app | abre sem erros (`__compatErros` vazio) |
| Abas | Início, Buscar, Ao vivo, Eventos, On Demand, Favoritos, Rádios, Apoie, Perfil e Ajustes: abrir cada uma, percorrer com as setas | todas abrem e navegam, sem exceções do app; as únicas falhas foram de rede, em logotipos e rádios de servidores de terceiros |
| Buscar | digitar com o teclado na tela | funciona |
| Ao vivo | lista de canais, seções, tocar um canal | funciona |
| Ao vivo | botão vermelho na lista | marca e desmarca o favorito |
| Ao vivo | botão verde na lista | abre o guia |
| Ao vivo | segurar OK | abre as opções (Brilho, Favoritar, Guia de programação, Lista de canais); VOLTAR fecha |
| Ao vivo | DIREITA num canal da lista | fecha a lista e volta à tela cheia (comportamento do app original) |
| Multi tela | tocar dois canais | o primeiro pausa quando o segundo começa: limite da TV. Depois da correção, a opção não aparece mais |
| Perfis | Adicionar perfil: percorrer o formulário e cancelar | navega linha a linha, com rolagem; nada é criado |
| Ajustes | percorrer todos os grupos | funciona; o foco não se perde ao mudar ajustes |
| Ajustes | Acessibilidade: abrir e VOLTAR | volta ao grupo Aparência, com o foco em Acessibilidade |
| Ajustes | tamanho do texto Grande e de volta a Normal | o texto aumenta (escala 1,15) e volta |
| Ajustes | Brilho: percorrer os níveis | 100, 75, 50, 25, 0 %; qualquer tecla volta a 100 % |
| Ajustes | tema e animações: mudar e voltar | aplicam e voltam |
| Ajustes | Controle parental: caixa do PIN, VOLTAR | cancela e o foco volta a "Conteúdo adulto" (igual a Cancelar) |
| Ajustes | Conta: VOLTAR | fecha só o painel |
| Ajustes | Minhas listas: percorrer e preencher campos | todos os campos alcançáveis, com rolagem; OK abre o teclado da TV; "Concluído" e OK passam ao campo seguinte |

Os ajustes mudados durante os testes foram repostos.

### O que não foi testado

- **Aviso de versão nova**: a correção do VOLTAR vem da análise do código.
- **As correções marcadas "não" ou "só no computador"** em [patches.md](patches.md): perfil Kids,
  formulário da Conta e canal que cai a meio, entre outras.
- **Filmes e séries inteiros**: só foram tocados os primeiros e os últimos segundos.
- **Sair do app com o botão Home e voltar** durante a reprodução.
- **Outros modelos** e outros anos de TV.
- **Uso prolongado** (memória, horas seguidas).

## Neste repositório

Testado em 17 e 24 de dezembro de 2026, sem mexer na TV:

| O quê | Como | Resultado |
|---|---|---|
| Montagem | `node scripts/construir.mjs` a partir do `.wgt` baixado do GitHub oficial | `build/app` idêntico, arquivo a arquivo, ao app testado na TV |
| ES5 | `npm run verificar-es5` | `saimo-tv.js` e `polyfills.js` são ES5 válido |
| Versão não testada | `--versao 3.6.0 --forcar` | 42 de 54 correções aplicadas; as outras puladas com o motivo |
| Testes automáticos | `npm test` | 23 testes: leitor de ZIP, transformações, regras das correções, montagem de ponta a ponta com um pacote falso, caminhos inseguros |
| Instalador | `instalar.ps1 -SoEmpacotar` | gera o `.wgt` assinado, com o mesmo conteúdo do instalado na TV; recusa perfil inexistente |
| Simulação | o app corrigido no Edge, com teclas, listas e um player inventados | os casos marcados "só no computador" da 1.2.0 funcionam, sem exceções |
| Depuração | `avaliar.mjs`, `explorar.mjs` e `auditar.mjs` contra um Chromium local (Edge sem janela) e uma página de teste | teclas, foco, tecla longa, exceções e endereços mascarados funcionam |

O `instalar.ps1` e o `depurar.mjs` foram usados contra a TV nos testes da 1.1.0.

## Lista para testar uma TV ou versão nova

Use-a ao portar as correções para outra versão ou ao relatar outra TV:

1. O app instala e abre; `node ferramentas/depuracao/avaliar.mjs "JSON.stringify(window.__compatErros)"` dá `[]`.
2. Todas as abas abrem; as setas percorrem os itens e o foco é sempre visível.
3. Ao vivo: a lista de canais abre, as seções mudam, um canal toca; vermelho favorita; verde
   abre o guia; segurar OK abre as opções.
4. Ajustes: mudar um ajuste e continuar navegando (o foco não some); Acessibilidade e caixa do
   PIN fecham com VOLTAR sem mudar de tela.
5. Ficha de um filme: abrir a sinopse inteira; ela cobre a tela; as setas rolam o texto sem
   mexer na ficha; OK e VOLTAR fecham só a sinopse.
6. Minhas listas: dá para chegar a todos os campos e digitar.
7. `node ferramentas/depuracao/auditar.mjs` não mostra exceções do app.
