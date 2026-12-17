# Histórico de versões

## 1.0.1 (2026-12-17)

Só documentação: o app montado não muda.

- Documentação em inglês: `README.en.md`, `docs/en/` e `THIRD-PARTY.md`. O `CONTRIBUTING.md`
  passa a ter as duas línguas.
- Ligações para os defeitos reportados ao Saimo TV:
  [#9](https://github.com/SaimoTV/Saimo-Site/issues/9),
  [#10](https://github.com/SaimoTV/Saimo-Site/issues/10) e
  [#11](https://github.com/SaimoTV/Saimo-Site/issues/11).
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
