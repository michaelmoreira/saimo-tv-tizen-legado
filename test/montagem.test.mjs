import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  ajustarConfig, aplicarPatches, compararVersoes, incluirPolyfills, validarDefinicoes, versaoDoConfig, TAG_POLYFILLS,
} from '../scripts/lib/montagem.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const CONFIG = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<widget xmlns="http://www.w3.org/ns/widgets" id="http://exemplo/app" version="3.6.1">',
  '  <tizen:application id="Exemplo001.App" package="Exemplo001" required_version="5.5"/>',
  '</widget>',
].join('\n');

test('config.xml: lê a versão do app (e não a do XML nem a required_version)', () => {
  assert.equal(versaoDoConfig(CONFIG), '3.6.1');
  assert.equal(versaoDoConfig('<widget id="x">'), null);
});

test('config.xml: required_version passa a 3.0', () => {
  const r = ajustarConfig(CONFIG);
  assert.equal(r.antes, '5.5');
  assert.match(r.texto, /required_version="3\.0"/);
  assert.doesNotMatch(r.texto, /5\.5/);
  assert.throws(() => ajustarConfig('<widget/>'), /required_version/);
  assert.throws(() => ajustarConfig('required_version="1" required_version="2"'), /required_version/);
});

test('index.html: polyfills.js entra antes do saimo-tv.js, com a mesma indentação', () => {
  const lf = '<html>\n  <body>\n    <script src="./saimo-tv.js"></script>\n  </body>\n</html>';
  const r = incluirPolyfills(lf);
  assert.equal(r, `<html>\n  <body>\n    ${TAG_POLYFILLS}\n    <script src="./saimo-tv.js"></script>\n  </body>\n</html>`);
  assert.equal(incluirPolyfills(r), r, 'não duplica');
  const crlf = lf.replace(/\n/g, '\r\n');
  const r2 = incluirPolyfills(crlf);
  assert.ok(r2.includes(`    ${TAG_POLYFILLS}\r\n    <script src="./saimo-tv.js">`), 'mantém CRLF');
  assert.ok(!/[^\r]\n/.test(r2), 'nenhuma quebra só com LF');
  assert.throws(() => incluirPolyfills('<html></html>'), /saimo-tv\.js/);
});

test('compararVersoes ordena por número', () => {
  assert.deepEqual(['3.10.0', '3.6.1', '3.6', '3.9.9'].sort(compararVersoes), ['3.6', '3.6.1', '3.9.9', '3.10.0']);
});

const BASE = 'function a(){return 1;}function b(){return 2;}function c(){return 3;}';
const P = (id, trocas, extra = {}) => ({ id, titulo: id, fonte: '-', trocas, ...extra });

test('aplica as trocas, uma vez cada', () => {
  const r = aplicarPatches(BASE, [
    P('um', [['return 1;', 'return 10;']]),
    P('dois', [['return 2;', 'return 20;'], ['return 3;', 'return 30;']]),
  ]);
  assert.equal(r.texto, 'function a(){return 10;}function b(){return 20;}function c(){return 30;}');
  assert.deepEqual(r.aplicadas, ['um', 'dois']);
  assert.deepEqual(r.pulados, []);
});

test('rodar de novo sobre o resultado não muda nada', () => {
  const lista = [P('um', [['return 1;', 'x=0;return 1;']])];
  const uma = aplicarPatches(BASE, lista).texto;
  const duas = aplicarPatches(uma, lista);
  assert.equal(duas.texto, uma);
  assert.deepEqual(duas.aplicadas, ['um']);
});

test('o texto novo entra literalmente (sem padrões $& do replace)', () => {
  const r = aplicarPatches(BASE, [P('um', [['return 1;', 'return "$&$1";']])]);
  assert.ok(r.texto.includes('return "$&$1";'));
});

test('trecho ausente ou repetido: erro, ou pulado por inteiro com forcar', () => {
  const faltando = [P('x', [['return 1;', 'return 10;'], ['nao existe', 'y']])];
  assert.throws(() => aplicarPatches(BASE, faltando), /"x" não se encaixa.*encontrado 0 vez/);
  const r = aplicarPatches(BASE, faltando, true);
  assert.equal(r.texto, BASE, 'nada da correção x foi aplicado (nem a primeira troca)');
  assert.match(r.pulados[0], /^x: /);

  assert.throws(() => aplicarPatches(BASE, [P('rep', [['function', 'fn']])]), /encontrado 3 vez/);
});

test('"depende": se a base foi pulada, as dependentes também são', () => {
  const lista = [
    P('base', [['nao existe', 'y']]),
    P('filha', [['return 2;', 'return 20;']], { depende: ['base'] }),
    P('outra', [['return 3;', 'return 30;']]),
  ];
  const r = aplicarPatches(BASE, lista, true);
  assert.deepEqual(r.aplicadas, ['outra']);
  assert.match(r.pulados[1], /^filha: depende de base/);
  assert.ok(r.texto.includes('return 2;'));
});

test('"requer": sem o trecho exigido a correção é pulada', () => {
  const lista = [P('r', [['return 1;', 'return 10;']], { requer: ['function a(){', 'function z(){'] })];
  assert.throws(() => aplicarPatches(BASE, lista), /não achei "function z\(\)\{"/);
  const r = aplicarPatches(BASE, lista, true);
  assert.equal(r.texto, BASE);
});

test('lista de correções mal definida é recusada', () => {
  assert.throws(() => validarDefinicoes([P('a', [['x', 'y']], { depende: ['b'] }), P('b', [['x', 'y']])]), /tem de vir antes/);
  assert.throws(() => validarDefinicoes([P('a', [['x', 'y']]), P('a', [['x', 'y']])]), /repetido/);
  assert.throws(() => validarDefinicoes([P('a', [])]), /sem trocas/);
});

test('texto novo que já existe no original não passa por troca aplicada', () => {
  assert.throws(
    () => aplicarPatches('x&&y&&z()', [{ id: 'a', trocas: [['x&&y&&z()', 'y&&z()']] }]),
    /já está dentro do trecho procurado/,
  );
  const r = aplicarPatches('novo; antigo', [{ id: 'a', trocas: [['antigo', 'novo']] }]);
  assert.equal(r.texto, 'novo; novo');
});

test('arquivos de patches/ estão bem formados', async () => {
  const arquivos = fs.readdirSync(path.join(RAIZ, 'patches')).filter((f) => f.endsWith('.mjs'));
  assert.ok(arquivos.length > 0);
  for (const f of arquivos) {
    const m = await import(pathToFileURL(path.join(RAIZ, 'patches', f)).href);
    assert.equal(f, `saimo-tv-${m.versao}.mjs`, `${f}: nome do arquivo e "versao" não batem`);
    for (const h of ['wgt', 'original', 'corrigido']) assert.match(m.hashes[h], /^[0-9a-f]{64}$/, `${f}: hash ${h}`);
    validarDefinicoes(m.patches);
    for (const p of m.patches) {
      assert.ok(p.titulo && p.fonte, `${p.id}: falta titulo ou fonte`);
      for (const [procurar, substituir] of p.trocas) {
        assert.ok(typeof procurar === 'string' && procurar.length >= 10, `${p.id}: trecho procurado curto demais`);
        assert.ok(typeof substituir === 'string' && substituir !== procurar, `${p.id}: troca sem efeito`);
      }
    }
  }
});
