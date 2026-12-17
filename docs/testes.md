# Testes

**Português** · [English](en/testing.md)

## Na TV

**Aparelho:** Samsung UE55MU6105 (2017), Tizen 3.0, motor Chromium 47.
**App:** Saimo TV 3.6.1 montado com este projeto:

| Arquivo | sha256 |
|---|---|
| `SaimoTV-Samsung.wgt` oficial | `1796a5c96857207de4003ca8a986f65d4ea86287d1a3f05db03fc3014b5b11db` |
| `saimo-tv.js` corrigido | `d7031b2662930f3333ac332d09e3db7e2a57875353bb89c2003bee2fc869aef0` |
| `polyfills.js` | `c1e5c574cdb6ad55ef73cc10ec19c6115d2df9d03790a485193367faf71be759` |

**Data:** 16 de dezembro de 2026.

**Método:** o app rodando na TV em modo de depuração. As teclas do controle foram enviadas pela
rede e o resultado conferido na própria página (elemento com foco, janela no topo, estilos
calculados), com a pausa em exceções ligada. As ferramentas estão em
[depuracao.md](depuracao.md).

### Resultados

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

- **Sinopse inteira** e **aviso de versão nova**: não deu para abrir a ficha de um filme (o
  catálogo configurado estava vazio) nem o aviso (a 3.6.1 era a versão mais recente). As
  correções `sinopse-camada`, `nav-ignorar-com-sinopse` e parte da `voltar-janelas-proprias`
  vêm da análise do código ([patches.md](patches.md)). Depois, os defeitos da sinopse foram
  reproduzidos num navegador com o código-fonte do Saimo TV
  ([patches.md](patches.md#sinopse-inteira)); as correções em si continuam sem teste.
- **Reprodução de filmes e séries** (On Demand), pelo mesmo motivo.
- **Outros modelos** e outros anos de TV.
- **Uso prolongado** (memória, horas seguidas).

## Neste repositório

Testado em 17 de dezembro de 2026, sem mexer na TV:

| O quê | Como | Resultado |
|---|---|---|
| Montagem | `node scripts/construir.mjs` a partir do `.wgt` baixado do GitHub oficial | `build/app` idêntico, arquivo a arquivo, ao app testado na TV |
| ES5 | `npm run verificar-es5` | `saimo-tv.js` e `polyfills.js` são ES5 válido |
| Versão não testada | `--versao 3.6.0 --forcar` | 8 de 12 correções aplicadas; as outras puladas com o motivo |
| Testes automáticos | `npm test` | 22 testes: leitor de ZIP, transformações, regras das correções, montagem de ponta a ponta com um pacote falso, caminhos inseguros |
| Instalador | `instalar.ps1 -SoEmpacotar` | gera o `.wgt` assinado, com o mesmo conteúdo do instalado na TV; recusa perfil inexistente |
| Depuração | `avaliar.mjs`, `explorar.mjs` e `auditar.mjs` contra um Chromium local (Edge sem janela) e uma página de teste | teclas, foco, tecla longa, exceções e endereços mascarados funcionam |

**Não testado nesta forma:** o passo de instalação do `instalar.ps1` (durante o
desenvolvimento, a instalação foi feita com os mesmos comandos do Tizen CLI, mas indicando a TV
pelo nome em vez do IP), o `depurar.mjs` e as outras ferramentas de depuração contra a TV. São
versões arrumadas dos scripts usados nos testes acima.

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
