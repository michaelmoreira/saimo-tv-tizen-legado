// Cria um ZIP em memória (para os testes não dependerem do pacote real do Saimo TV).
import zlib from 'node:zlib';
import { crc32 } from '../scripts/lib/zip.mjs';

/**
 * @param {{nome: string, dados?: string|Buffer, metodo?: 0|8, flags?: number, crcErrado?: boolean}[]} entradas
 *   nome terminado em "/" é uma pasta; metodo 8 (deflate) por padrão.
 */
export function criarZip(entradas) {
  const partes = [];
  const central = [];
  let pos = 0;
  for (const e of entradas) {
    const nome = Buffer.from(e.nome, 'utf8');
    const dados = e.nome.endsWith('/') ? Buffer.alloc(0) : Buffer.from(e.dados ?? '');
    const metodo = e.metodo ?? 8;
    const corpo = metodo === 8 ? zlib.deflateRawSync(dados) : dados;
    const crc = e.crcErrado ? (crc32(dados) ^ 1) >>> 0 : crc32(dados);
    const flags = 0x800 | (e.flags || 0); // 0x800: nome em UTF-8

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(metodo, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(corpo.length, 18);
    local.writeUInt32LE(dados.length, 22);
    local.writeUInt16LE(nome.length, 26);

    const cab = Buffer.alloc(46);
    cab.writeUInt32LE(0x02014b50, 0);
    cab.writeUInt16LE(20, 4);
    cab.writeUInt16LE(20, 6);
    cab.writeUInt16LE(flags, 8);
    cab.writeUInt16LE(metodo, 10);
    cab.writeUInt32LE(crc, 16);
    cab.writeUInt32LE(corpo.length, 20);
    cab.writeUInt32LE(dados.length, 24);
    cab.writeUInt16LE(nome.length, 28);
    cab.writeUInt32LE(pos, 42);

    partes.push(local, nome, corpo);
    central.push(cab, nome);
    pos += local.length + nome.length + corpo.length;
  }
  const dir = Buffer.concat(central);
  const fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0);
  fim.writeUInt16LE(entradas.length, 8);
  fim.writeUInt16LE(entradas.length, 10);
  fim.writeUInt32LE(dir.length, 12);
  fim.writeUInt32LE(pos, 16);
  return Buffer.concat([...partes, dir, fim]);
}
