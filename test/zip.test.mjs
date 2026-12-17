import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32, lerZip } from '../scripts/lib/zip.mjs';
import { criarZip } from './ajudantes.mjs';

test('crc32 dá o valor de referência', () => {
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926);
  assert.equal(crc32(Buffer.alloc(0)), 0);
});

test('lê arquivos guardados, comprimidos e pastas', () => {
  const grande = 'abc'.repeat(5000);
  const zip = criarZip([
    { nome: 'config.xml', dados: '<widget/>', metodo: 0 },
    { nome: 'css/', metodo: 0 },
    { nome: 'css/app.css', dados: grande, metodo: 8 },
    { nome: 'ação.txt', dados: 'nome com acento' },
  ]);
  const itens = lerZip(zip);
  assert.deepEqual(itens.map((e) => [e.nome, e.pasta]), [
    ['config.xml', false], ['css/', true], ['css/app.css', false], ['ação.txt', false],
  ]);
  assert.equal(itens[0].dados.toString(), '<widget/>');
  assert.equal(itens[2].dados.toString(), grande);
  assert.equal(itens[3].dados.toString(), 'nome com acento');
});

test('recusa arquivo corrompido (CRC)', () => {
  const zip = criarZip([{ nome: 'a.txt', dados: 'conteúdo', crcErrado: true }]);
  assert.throws(() => lerZip(zip), /CRC inválido/);
});

test('recusa arquivo cifrado', () => {
  const zip = criarZip([{ nome: 'a.txt', dados: 'x', flags: 0x1 }]);
  assert.throws(() => lerZip(zip), /cifrado/);
});

test('recusa o que não é ZIP', () => {
  assert.throws(() => lerZip(Buffer.from('isto não é um zip, só texto qualquer com mais de 22 bytes')), /fim do diretório central/);
  assert.throws(() => lerZip(Buffer.alloc(5)), /fim do diretório central/);
});
