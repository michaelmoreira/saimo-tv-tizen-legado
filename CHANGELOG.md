# Histórico de versões

## 1.2.0 (2026-12-24)

20 correções novas (54 no total). A lista, com o que foi testado na TV, está em
[docs/patches.md](docs/patches.md).

- **Ao vivo:** o OK em tela cheia já não salta para outro canal nem mexe nos favoritos; um canal que
  falhou pode ser escolhido de novo; se a transmissão cair, o app reconecta; "Último Canal" toca ao
  abrir; as listas próprias aparecem mesmo com o servidor principal fora do ar.
- **Séries:** Cancelar, VOLTAR e o ajuste "Não" impedem o próximo episódio de começar; parar no fim de
  um episódio guarda o seguinte em "Continuar assistindo".
- **Rádios, Guia, Perfis e Minhas listas:** o foco fica onde se espera.
- **Avisos:** mensagens quando não há canais ou rádios; o aviso de versão nova não interrompe um canal e
  já não manda instalar o pacote oficial.
- **`construir.mjs`:** recusa uma correção que pareceria já aplicada sem o estar.

## 1.1.1 (2026-12-24)

As correções do app são as mesmas da 1.1.0.

- O Saimo TV retirou do GitHub o pacote 3.6.1: o `construir.mjs` explica o erro, e a documentação diz
  o que fazer.
- A CI avisa e salta a montagem enquanto o pacote 3.6.1 não estiver publicado; os testes continuam.
- Corrigido o resultado esperado da montagem no passo a passo (34 correções).

## 1.1.0 (2026-12-24)

22 correções novas (34 no total), depois de uma revisão completa do app. A lista, com o que foi
testado na TV e o que não foi, está em [docs/patches.md](docs/patches.md).

- **On Demand:** o catálogo carrega de servidores que recusam pedidos com parâmetros; se não abrir, a
  mensagem diz qual é o endereço, e o app tenta de novo sozinho.
- **Filmes e séries:** VOLTAR durante um filme abre a ficha, e na ficha volta à tela de onde ela foi
  aberta; com as Fontes abertas só fecha a lista. Sair enquanto a fonte carrega já não deixa o filme
  tocar por trás. Títulos que começam por número ou acento acham as fontes.
- **Ficha:** a sinopse alcança-se com as setas; capa certa; Títulos Parecidos.
- **Navegação:** as setas para os lados já não saltam para o menu do topo.
- **Visual:** o relógio já não cobre o botão dos Ajustes; campos da Conta alinhados.
- **Camada de compatibilidade:** os limites de tempo dos pedidos funcionam; nomes de países e línguas
  em português.
- **`instalar.ps1` e `depurar.mjs`:** funcionam quando a TV já está conectada (antes diziam que ela
  não respondia).
- Removidas as ligações para as issues do Saimo TV: o repositório deixou de ser público.

## 1.0.1 (2026-12-17)

Só documentação: o app montado não muda.

- Documentação em inglês: `README.en.md`, `docs/en/` e `THIRD-PARTY.md`. O `CONTRIBUTING.md`
  passa a ter as duas línguas.
- Ligações para os defeitos reportados ao Saimo TV (issues #9, #10 e #11, que já não são públicas).
- Correções na documentação:
  - a navegação original já dá algum peso aos itens da mesma linha (`nav-mesmo-eixo`);
  - o app oficial já põe margens no lugar do `gap` em boa parte dos componentes;
  - o Saimo TV 3.6.1 não usa `IntersectionObserver` (o README dizia que usava);
  - o OK num item removido ainda roda o ouvinte antigo, com o estado do desenho anterior;
  - os defeitos da sinopse foram reproduzidos num navegador; as correções continuam sem teste
    na TV;
  - no aviso de versão nova, "Não avisar desta versão" evita que ele volte.

## 1.0.0 (2026-12-17)

Primeira versão pública.

- Saimo TV **3.6.1** (pacote oficial) adaptado para TVs Samsung com Tizen 3.0 (2017):
  - versão mínima do Tizen baixada de 5.5 para 3.0;
  - camada de compatibilidade `src/polyfills.js` (JavaScript, teclado, observadores, variáveis
    CSS, `gap`, `inset`, prefixos `-webkit-`);
  - 12 correções no `saimo-tv.js` (foco, setas, VOLTAR e Multi tela). Veja
    [docs/patches.md](docs/patches.md).
- `scripts/construir.mjs`: baixa o pacote oficial e monta o app corrigido, sem dependências.
- `scripts/instalar.ps1`: empacota, assina e instala na TV com o Tizen Studio (Windows).
- Ferramentas de depuração pela rede (`ferramentas/depuracao`).
- Testado numa Samsung UE55MU6105 (2017). Veja [docs/testes.md](docs/testes.md).
