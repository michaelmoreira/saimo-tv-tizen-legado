// Leitor de ZIP mínimo (um .wgt é um ZIP), sem dependências externas.
// Suporta arquivos guardados (método 0) e comprimidos com deflate (método 8), que é o que o
// Tizen Studio e as ferramentas comuns geram. Não suporta ZIP64 nem arquivos cifrados.
import zlib from 'node:zlib';

const TABELA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = TABELA_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Lê todas as entradas de um ZIP.
 * @param {Buffer} buf conteúdo do arquivo
 * @returns {{nome: string, pasta: boolean, dados?: Buffer}[]}
 */
export function lerZip(buf) {
  // Fim do diretório central: assinatura 0x06054b50, procurada de trás para a frente.
  let fim = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fim = i; break; }
  }
  if (fim < 0) throw new Error('Arquivo ZIP inválido: fim do diretório central não encontrado.');
  const total = buf.readUInt16LE(fim + 10);
  let p = buf.readUInt32LE(fim + 16);
  if (total === 0xffff || p === 0xffffffff) throw new Error('ZIP64 não é suportado.');

  const itens = [];
  for (let k = 0; k < total; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Entrada inválida no diretório central do ZIP.');
    const flags = buf.readUInt16LE(p + 8);
    const metodo = buf.readUInt16LE(p + 10);
    const crc = buf.readUInt32LE(p + 16);
    const tamComprimido = buf.readUInt32LE(p + 20);
    const tamReal = buf.readUInt32LE(p + 24);
    const nNome = buf.readUInt16LE(p + 28);
    const nExtra = buf.readUInt16LE(p + 30);
    const nComentario = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const nome = buf.toString(flags & 0x800 ? 'utf8' : 'latin1', p + 46, p + 46 + nNome);
    p += 46 + nNome + nExtra + nComentario;

    if (nome.endsWith('/')) { itens.push({ nome, pasta: true }); continue; }
    if (flags & 0x1) throw new Error(`Arquivo cifrado no ZIP: ${nome}`);
    if (buf.readUInt32LE(local) !== 0x04034b50) throw new Error(`Cabeçalho local inválido: ${nome}`);
    const inicio = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const bruto = buf.subarray(inicio, inicio + tamComprimido);

    let dados;
    if (metodo === 0) dados = Buffer.from(bruto);
    else if (metodo === 8) dados = zlib.inflateRawSync(bruto);
    else throw new Error(`Método de compressão ${metodo} não suportado (${nome}).`);
    if (dados.length !== tamReal) throw new Error(`Tamanho inesperado depois de descomprimir: ${nome}`);
    if (crc32(dados) !== crc) throw new Error(`CRC inválido (arquivo corrompido): ${nome}`);
    itens.push({ nome, pasta: false, dados });
  }
  return itens;
}
