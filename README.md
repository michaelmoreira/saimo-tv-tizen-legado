# Saimo TV para TVs Samsung antigas (Tizen 3.0)

[![verificar](https://github.com/michaelmoreira/saimo-tv-tizen-legado/actions/workflows/verificar.yml/badge.svg)](https://github.com/michaelmoreira/saimo-tv-tizen-legado/actions/workflows/verificar.yml)

**Português** · [English](README.en.md)

Faz o [Saimo TV](https://github.com/SaimoTV) 3.6.1 funcionar em TVs Samsung de 2017 (Tizen 3.0),
que o pacote oficial não suporta.

> **Projeto independente.** Não é do Saimo TV nem da Samsung, e não inclui o app: o pacote
> oficial é baixado da fonte oficial e corrigido no seu computador. Também não inclui listas,
> canais ou endereços de conteúdo. Veja o [aviso legal](#aviso-legal).

> **Situação em 24 de dezembro de 2026:** o Saimo TV retirou do GitHub os pacotes antigos, incluindo
> o 3.6.1, o único com correções prontas. Para montar o app você precisa de já ter o
> `SaimoTV-Samsung.wgt` 3.6.1 ([detalhes](docs/problemas-conhecidos.md#o-saimo-tv-já-não-publica-o-pacote-361)).

## O problema

O Saimo TV para Samsung exige o Tizen 5.5, ou seja, TVs de 2020 em diante. Numa TV de 2017:

1. **A TV recusa a instalação**, porque o pacote pede uma versão do Tizen mais nova.
2. **O app não funciona** mesmo que seja instalado: o navegador da TV é um Chromium 47 (de 2015)
   e não tem recursos que o app usa, como variáveis CSS, `gap` no flexbox, `KeyboardEvent.key`
   e `forEach` em listas do DOM.
3. **A navegação com o controle remoto falha** em vários menus: o foco some depois de mudar um
   ajuste, e o VOLTAR em algumas janelas leva para o Início. Estes defeitos também existem no
   app oficial, em qualquer TV, e foram reportados ao Saimo TV
   em dezembro de 2026.
4. **A TV só toca um vídeo de cada vez**, então a "Multi tela" não tem como funcionar.

## O que este projeto faz

Pega o pacote oficial (`SaimoTV-Samsung.wgt`) e, no seu computador:

- baixa a versão mínima do Tizen para 3.0;
- acrescenta uma **camada de compatibilidade** ([`src/polyfills.js`](src/polyfills.js)) que
  emula o que falta no Chromium 47, só quando falta;
- aplica **54 correções** no `saimo-tv.js` ([lista e explicação](docs/patches.md)): foco que não
  se perde, setas que preferem a mesma linha, VOLTAR que fecha a janela certa, On
  Demand que carrega com mais servidores, Multi tela escondida;
- empacota, assina e instala na TV com o Tizen Studio.

```
SaimoTV-Samsung.wgt oficial (GitHub do Saimo TV)
        │
        │  node scripts/construir.mjs
        ▼
build/app/   config.xml (Tizen 3.0) + polyfills.js + saimo-tv.js corrigido
        │
        │  scripts/instalar.ps1  (Tizen Studio: empacota, assina e instala)
        ▼
TV Samsung em Modo de Programador
```

## Compatibilidade

| TV Samsung | Ano | Tizen | Navegador | Situação |
|---|---|---|---|---|
| Série **M** (ex.: UE55MU6105, UN55MU6100) | 2017 | 3.0 | Chromium 47 | **Testado: funciona** |
| Série **N** (ex.: UN50NU7100) | 2018 | 4.0 | Chromium 56 | Não testado |
| Série **R** (ex.: UN55RU7100) | 2019 | 5.0 | Chromium 63 | Não testado |
| Séries **T**, **A**, **B**, **C**… | 2020+ | 5.5+ | Chromium 69+ | Use o app oficial |
| Séries **J** e **K** | 2015–2016 | 2.x | motor mais antigo | Não suportado (não testado) |

A letra logo depois do tamanho, no modelo, indica o ano: UE55**M**U6105 é de 2017. Só a
versão **3.6.1** do Saimo TV tem correções prontas
([outras versões](docs/patches.md#portar-para-uma-versão-nova)). Se testar noutra TV,
[conte como foi](CONTRIBUTING.md).

## Início rápido

Precisa de: Windows 10 ou 11, [Node.js](https://nodejs.org) 18 ou mais recente, o Tizen Studio
(CLI) com um JDK 8 e um certificado de assinatura, e a TV em Modo de Programador. O
[passo a passo completo](docs/instalacao.md) explica cada item.

```powershell
git clone https://github.com/michaelmoreira/saimo-tv-tizen-legado.git
cd saimo-tv-tizen-legado

# 1. Baixa o pacote oficial 3.6.1 e monta o app corrigido em build\app
node scripts/construir.mjs

# 2. Empacota, assina e instala na TV (use o IP da sua TV)
powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1 -Tv 192.168.0.50 -Abrir
```

Depois, no app, adicione as suas listas em **Ajustes → Listas e fontes**: o Saimo TV é um
reprodutor e não vem com conteúdo.

## Documentação

| Documento | Conteúdo |
|---|---|
| [Instalação](docs/instalacao.md) | Passo a passo: Modo de Programador, Tizen Studio, certificado, montagem, instalação, atualização e remoção |
| [Como funciona](docs/como-funciona.md) | A montagem e a camada de compatibilidade (JavaScript e CSS) em detalhe |
| [Correções](docs/patches.md) | Cada correção do `saimo-tv.js`: sintoma, causa e solução; como portar para uma versão nova |
| [Testes](docs/testes.md) | O que foi testado na TV e os resultados |
| [Problemas conhecidos](docs/problemas-conhecidos.md) | Perguntas frequentes e soluções |
| [Depuração](docs/depuracao.md) | Como inspecionar o app rodando na TV, pela rede |

## Estrutura

```
scripts/
  construir.mjs          monta o app a partir do pacote oficial (Node.js, sem dependências)
  instalar.ps1           empacota, assina e instala na TV (Windows)
  lib/                   leitor de ZIP e transformações (testáveis)
src/polyfills.js         camada de compatibilidade (ES5, carregada antes do app)
patches/                 correções do saimo-tv.js, uma lista por versão do Saimo TV
ferramentas/depuracao/   inspeção do app na TV pelo Chrome DevTools Protocol
test/                    testes (não usam o código do Saimo TV)
docs/                    documentação (em inglês: docs/en)
```

## Desenvolvimento

```sh
npm test                                  # testes
node scripts/construir.mjs --verificar    # monta e confere que o resultado é o testado na TV
npm run verificar-es5                     # confere que o resultado é JavaScript ES5
```

A CI roda os testes no Node 18 e 24. Também monta a 3.6.1 e confere o resultado, mas só quando o
pacote está publicado no GitHub oficial; hoje não está, e a CI avisa que saltou essa parte. Veja [como contribuir](CONTRIBUTING.md).

## Aviso legal

- Projeto **não oficial**, sem ligação com o Saimo TV ou com a Samsung. Os nomes pertencem aos
  seus donos.
- Este repositório **não distribui o Saimo TV**: o pacote é baixado da página oficial de
  lançamentos e modificado na máquina de quem usa. Só há aqui pequenos trechos do código usados
  como referência nas correções; o código do app de TV do Saimo TV é MIT
  (veja [TERCEIROS.md](TERCEIROS.md)).
- O Saimo TV é um reprodutor: não inclui conteúdo, e este projeto também não. Use apenas listas
  e conteúdos a que você tem direito.
- Instalar apps pelo Modo de Programador é por sua conta e risco. O software é fornecido "como
  está", sem garantias (veja a [licença](LICENSE)).

## Licença

[MIT](LICENSE). O Saimo TV tem a licença dele ([TERCEIROS.md](TERCEIROS.md)).
