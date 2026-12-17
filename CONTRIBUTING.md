# Como contribuir

**Português** · [English](#english)

Contribuições são bem-vindas, principalmente:

- **Relatos de outras TVs.** Abra uma issue com o modelo (ex.: UN50NU7100), o ano, a versão do
  Tizen e o que funcionou ou não. Use a lista de [docs/testes.md](docs/testes.md) como guia.
- **Correções para versões novas do Saimo TV.** O passo a passo está em
  [docs/patches.md](docs/patches.md#portar-para-uma-versão-nova).
- **Melhorias na camada de compatibilidade** (`src/polyfills.js`).

Issues e pull requests podem ser em português ou em inglês.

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
- Mensagens dos scripts e comentários do código em português do Brasil.
- A documentação tem duas versões: em português (`README.md` e `docs/`) e em inglês
  (`README.en.md` e `docs/en/`). Ao mudar um documento, atualize as duas; se não puder, diga no
  pull request.

## Antes do pull request

```sh
npm test                                  # testes (não precisam do Saimo TV)
node scripts/construir.mjs --verificar    # monta a 3.6.1 e confere o resultado
npm run verificar-es5                     # o resultado é ES5
```

---

## English

Contributions are welcome, especially:

- **Reports from other TVs.** Open an issue with the model (e.g. UN50NU7100), the year, the
  Tizen version and what worked and what didn't. Use the checklist in
  [docs/en/testing.md](docs/en/testing.md#checklist-for-a-new-tv-or-version) as a guide.
- **Fixes for new Saimo TV versions.** The steps are in
  [docs/en/patches.md](docs/en/patches.md#porting-to-a-new-version).
- **Improvements to the compatibility layer** (`src/polyfills.js`).

Issues and pull requests can be in English or Portuguese.

### Rules

- **Never submit Saimo TV code or packages** (`.wgt` files, the whole `saimo-tv.js`, the
  `build/` folder). The project only keeps the minimal excerpts that the fixes use as anchors.
- **Never post playlists, content URLs, passwords or certificates** (`.p12`), not even in
  issues. The debugging tools already show only the domain of each URL; check before pasting.
- Everything that runs on the TV (`src/polyfills.js` and the replacement text of the fixes) must
  be **ES5 JavaScript**: Chromium 47 doesn't understand `let`, `const`, arrow functions and so
  on. CI checks this.
- A new fix is only accepted once it has been tested on a TV. Say which one in the pull request.
- No external dependencies in the scripts.
- Script messages and code comments are in Brazilian Portuguese.
- The documentation exists in two versions: Portuguese (`README.md` and `docs/`) and English
  (`README.en.md` and `docs/en/`). When you change a document, update both; if you can't, say so
  in the pull request.

### Before opening a pull request

```sh
npm test                                  # tests (they don't need Saimo TV)
node scripts/construir.mjs --verificar    # builds 3.6.1 and checks the result
npm run verificar-es5                     # checks that the output is ES5
```
