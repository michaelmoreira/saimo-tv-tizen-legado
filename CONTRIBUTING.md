# Como contribuir

Contribuições são bem-vindas, principalmente:

- **Relatos de outras TVs.** Abra uma issue com o modelo (ex.: UN50NU7100), o ano, a versão do
  Tizen e o que funcionou ou não. Use a lista de [docs/testes.md](docs/testes.md) como guia.
- **Correções para versões novas do Saimo TV.** O passo a passo está em
  [docs/patches.md](docs/patches.md#portar-para-uma-versão-nova).
- **Melhorias na camada de compatibilidade** (`src/polyfills.js`).

## Regras

- **Nunca envie código ou pacotes do Saimo TV** (`.wgt`, `saimo-tv.js` inteiro, a pasta `build/`).
  O projeto só guarda os trechos mínimos usados como referência nas correções.
- **Nunca envie listas, endereços de conteúdo, senhas ou certificados** (`.p12`), nem nas issues.
  As ferramentas de depuração já mostram só o domínio dos endereços; confira antes de colar.
- Tudo o que vai para a TV (`src/polyfills.js` e o texto novo das correções) tem de ser
  **JavaScript ES5**: o Chromium 47 não entende `let`, `const`, arrow functions etc. A CI
  confere isso.
- Uma correção nova só entra se tiver sido testada numa TV. Diga em qual, no pull request.
- Sem dependências externas nos scripts.
- Textos e mensagens em português do Brasil.

## Antes do pull request

```sh
npm test                                  # testes (não precisam do Saimo TV)
node scripts/construir.mjs --verificar    # monta a 3.6.1 e confere o resultado
npm run verificar-es5                     # o resultado é ES5
```
