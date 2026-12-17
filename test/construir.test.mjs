// Roda o scripts/construir.mjs de ponta a ponta com um .wgt de mentira.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { criarZip } from './ajudantes.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(RAIZ, 'scripts', 'construir.mjs');

function pacoteFalso(extra = []) {
  return criarZip([
    { nome: 'config.xml', dados: '<widget id="x" version="9.9.9">\n<tizen:application id="A.B" package="A" required_version="5.5"/>\n</widget>' },
    { nome: 'index.html', dados: '<html>\r\n  <script src="./saimo-tv.js"></script>\r\n</html>' },
    { nome: 'saimo-tv.js', dados: 'var app = 1;' },
    { nome: 'author-signature.xml', dados: '<assinatura/>' },
    { nome: 'css/', metodo: 0 },
    { nome: 'css/app.css', dados: 'body{}' },
    ...extra,
  ]);
}

function rodar(args) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
  return { codigo: r.status, saida: `${r.stdout}${r.stderr}` };
}

function pastaTemporaria(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'saimo-teste-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('versão sem correções preparadas: para, a não ser com --forcar', (t) => {
  const dir = pastaTemporaria(t);
  const wgt = path.join(dir, 'falso.wgt');
  fs.writeFileSync(wgt, pacoteFalso());

  const semForcar = rodar(['--wgt', wgt, '--saida', path.join(dir, 'a')]);
  assert.equal(semForcar.codigo, 1);
  assert.match(semForcar.saida, /Não há correções preparadas para o Saimo TV 9\.9\.9/);
  assert.ok(!fs.existsSync(path.join(dir, 'a')), 'não cria a pasta de saída');

  const saida = path.join(dir, 'b');
  const r = rodar(['--wgt', wgt, '--saida', saida, '--forcar']);
  assert.equal(r.codigo, 0, r.saida);
  assert.match(r.saida, /0 de \d+ correções aplicadas/);
  assert.match(fs.readFileSync(path.join(saida, 'config.xml'), 'utf8'), /required_version="3\.0"/);
  assert.equal(
    fs.readFileSync(path.join(saida, 'index.html'), 'utf8'),
    '<html>\r\n  <script src="./polyfills.js"></script>\r\n  <script src="./saimo-tv.js"></script>\r\n</html>'
  );
  assert.deepEqual(fs.readFileSync(path.join(saida, 'polyfills.js')), fs.readFileSync(path.join(RAIZ, 'src', 'polyfills.js')));
  assert.equal(fs.readFileSync(path.join(saida, 'saimo-tv.js'), 'utf8'), 'var app = 1;');
  assert.equal(fs.readFileSync(path.join(saida, 'css', 'app.css'), 'utf8'), 'body{}');
  assert.ok(!fs.existsSync(path.join(saida, 'author-signature.xml')), 'a assinatura antiga não é copiada');
});

test('--verificar falha quando o resultado não é o testado na TV', (t) => {
  const dir = pastaTemporaria(t);
  const wgt = path.join(dir, 'falso.wgt');
  fs.writeFileSync(wgt, pacoteFalso());
  const r = rodar(['--wgt', wgt, '--saida', path.join(dir, 'saida'), '--forcar', '--verificar']);
  assert.equal(r.codigo, 1);
  assert.match(r.saida, /--verificar: o saimo-tv\.js corrigido não é o testado na TV/);
});

test('recusa pacote com caminho que sai da pasta (../)', (t) => {
  const dir = pastaTemporaria(t);
  const wgt = path.join(dir, 'malicioso.wgt');
  fs.writeFileSync(wgt, pacoteFalso([{ nome: '../fora.txt', dados: 'x' }]));
  const r = rodar(['--wgt', wgt, '--saida', path.join(dir, 'saida'), '--forcar']);
  assert.equal(r.codigo, 1);
  assert.match(r.saida, /Caminho inseguro/);
  assert.ok(!fs.existsSync(path.join(dir, 'fora.txt')));
  assert.ok(!fs.existsSync(path.join(dir, 'saida')), 'nada foi extraído');
});

test('não apaga uma pasta com conteúdo fora de build/', (t) => {
  const dir = pastaTemporaria(t);
  const wgt = path.join(dir, 'falso.wgt');
  fs.writeFileSync(wgt, pacoteFalso());
  const saida = path.join(dir, 'meus-arquivos');
  fs.mkdirSync(saida);
  fs.writeFileSync(path.join(saida, 'importante.txt'), 'não apagar');
  const r = rodar(['--wgt', wgt, '--saida', saida, '--forcar']);
  assert.equal(r.codigo, 1);
  assert.match(r.saida, /já existe e não está vazia/);
  assert.equal(fs.readFileSync(path.join(saida, 'importante.txt'), 'utf8'), 'não apagar');
});

test('opções inválidas e --ajuda', () => {
  assert.match(rodar(['--ajuda']).saida, /Uso:/);
  const r = rodar(['--nada']);
  assert.equal(r.codigo, 1);
  assert.match(r.saida, /Opção desconhecida: --nada/);
  assert.match(rodar(['--versao', '../x']).saida, /Versão inválida/);
});
