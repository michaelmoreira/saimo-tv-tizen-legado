# Histórico de versões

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
