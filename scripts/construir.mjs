#!/usr/bin/env node
/*
 * Monta o Saimo TV adaptado para TVs Samsung antigas (Tizen 3.0, Chromium 47).
 *
 * Pega o pacote oficial (SaimoTV-Samsung.wgt), extrai em build/app e aplica:
 *   1. config.xml: required_version 5.5 -> 3.0 (sem isto a TV recusa a instalação);
 *   2. index.html: carrega o polyfills.js antes do saimo-tv.js;
 *   3. polyfills.js: a camada de compatibilidade (src/polyfills.js);
 *   4. saimo-tv.js: as correções de patches/saimo-tv-<versão>.mjs.
 *
 * Uso:
 *   node scripts/construir.mjs                   baixa o .wgt oficial (versão 3.6.1) do GitHub do Saimo TV,
 *                                                se ele ainda estiver publicado lá
 *   node scripts/construir.mjs --wgt arquivo.wgt usa um .wgt que você já tem
 *
 * Opções:
 *   --wgt <arquivo>    .wgt oficial (SaimoTV-Samsung.wgt) já baixado
 *   --versao <x.y.z>   versão a baixar (padrão: 3.6.1, a versão testada)
 *   --saida <pasta>    pasta de saída (padrão: build/app)
 *   --forcar           monta mesmo com uma versão não testada: as correções do saimo-tv.js
 *                      que não se encaixarem são puladas, com aviso
 *   --verificar        falha se o saimo-tv.js final não for idêntico ao testado na TV (usado na CI)
 *   --ajuda            mostra esta ajuda
 *
 * Requer Node.js 18 ou mais recente. Não usa dependências externas.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lerZip } from './lib/zip.mjs';
import {
  ajustarConfig, aplicarPatches, compararVersoes, incluirPolyfills, versaoDoConfig, VERSAO_MINIMA_TIZEN,
} from './lib/montagem.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERSAO_TESTADA = '3.6.1';
const URL_WGT = (v) => `https://github.com/SaimoTV/saimo-downloads/releases/download/v${v}/SaimoTV-Samsung.wgt`;
// Assinaturas do pacote original: o Tizen Studio gera outras ao empacotar.
const NAO_COPIAR = /^(author-signature\.xml|signature\d*\.xml|\.manifest\.tmp)$/;

const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const curto = (h) => h.slice(0, 12);
const ok = (m) => console.log(`  [ok] ${m}`);
const aviso = (m) => console.log(`  [aviso] ${m}`);

function ajuda() {
  const texto = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  const bloco = texto.slice(texto.indexOf('/*') + 2, texto.indexOf('*/'));
  console.log(bloco.split('\n').map((l) => l.replace(/^ \* ?/, '')).join('\n').trim());
}

function lerArgs(argv) {
  const o = { wgt: null, versao: null, saida: path.join(RAIZ, 'build', 'app'), forcar: false, verificar: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const valor = () => {
      if (i + 1 >= argv.length) throw new Error(`Falta o valor de ${a}.`);
      return argv[++i];
    };
    if (a === '--wgt') o.wgt = path.resolve(valor());
    else if (a === '--versao') o.versao = valor().replace(/^v/i, '');
    else if (a === '--saida') o.saida = path.resolve(valor());
    else if (a === '--forcar') o.forcar = true;
    else if (a === '--verificar') o.verificar = true;
    else if (a === '--ajuda' || a === '-h' || a === '--help') { ajuda(); process.exit(0); }
    else throw new Error(`Opção desconhecida: ${a} (veja --ajuda)`);
  }
  if (o.versao && !/^\d+(\.\d+)*$/.test(o.versao)) throw new Error(`Versão inválida: ${o.versao}`);
  return o;
}

async function obterWgt(o) {
  if (o.wgt) return { buf: fs.readFileSync(o.wgt), origem: o.wgt };
  const versao = o.versao || VERSAO_TESTADA;
  const cache = path.join(RAIZ, 'build', 'cache', `SaimoTV-Samsung-${versao}.wgt`);
  if (fs.existsSync(cache)) return { buf: fs.readFileSync(cache), origem: path.relative(RAIZ, cache) };
  const url = URL_WGT(versao);
  console.log(`Baixando ${url}`);
  const r = await fetch(url);
  if (r.status === 404) {
    throw new Error(
      `O Saimo TV já não publica o pacote ${versao} (HTTP 404).\n` +
      'Se você guardou o SaimoTV-Samsung.wgt dessa versão, use --wgt <arquivo>.\n' +
      'Veja docs/problemas-conhecidos.md.'
    );
  }
  if (!r.ok) throw new Error(`Não foi possível baixar o .wgt (HTTP ${r.status}). Baixe-o à mão e use --wgt.`);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  fs.writeFileSync(cache, buf);
  return { buf, origem: url };
}

async function carregarPatches(versao, forcar) {
  const pasta = path.join(RAIZ, 'patches');
  const disponiveis = fs.readdirSync(pasta)
    .map((f) => /^saimo-tv-(\d+(?:\.\d+)*)\.mjs$/.exec(f))
    .filter(Boolean)
    .map((m) => m[1])
    .sort(compararVersoes);
  let escolhida = disponiveis.includes(versao) ? versao : null;
  if (!escolhida) {
    if (!forcar) {
      throw new Error(
        `Não há correções preparadas para o Saimo TV ${versao} (disponíveis: ${disponiveis.join(', ')}).\n` +
        `Use --versao ${VERSAO_TESTADA} para montar a versão testada, ou --forcar para tentar mesmo assim\n` +
        '(as correções que não se encaixarem serão puladas; veja docs/patches.md).'
      );
    }
    escolhida = disponiveis[disponiveis.length - 1];
    aviso(`sem correções para a versão ${versao}: tentando as da ${escolhida}`);
  }
  return import(pathToFileURL(path.join(pasta, `saimo-tv-${escolhida}.mjs`)).href);
}

// Só apaga a pasta de saída se ela estiver dentro de build/ ou estiver vazia.
function prepararSaida(saida) {
  const build = path.join(RAIZ, 'build') + path.sep;
  if (fs.existsSync(saida)) {
    const dentroDoBuild = (path.resolve(saida) + path.sep).startsWith(build);
    if (!dentroDoBuild && fs.readdirSync(saida).length) {
      throw new Error(`A pasta ${saida} já existe e não está vazia. Escolha outra com --saida.`);
    }
    fs.rmSync(saida, { recursive: true, force: true });
  }
  fs.mkdirSync(saida, { recursive: true });
}

// Recusa nomes que escapariam da pasta de saída (../, caminhos absolutos).
function conferirCaminhos(itens, saida) {
  const raizSaida = path.resolve(saida) + path.sep;
  for (const e of itens) {
    const destino = path.resolve(saida, e.nome);
    if (!destino.startsWith(raizSaida) && destino !== path.resolve(saida)) {
      throw new Error(`Caminho inseguro dentro do pacote: ${e.nome}`);
    }
  }
}

function extrair(itens, saida) {
  for (const e of itens) {
    const destino = path.resolve(saida, e.nome);
    if (e.pasta) { fs.mkdirSync(destino, { recursive: true }); continue; }
    if (NAO_COPIAR.test(e.nome)) continue;
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, e.dados);
  }
}

async function main() {
  const o = lerArgs(process.argv.slice(2));
  console.log('Saimo TV para TVs Samsung antigas: montagem do pacote\n');

  const { buf, origem } = await obterWgt(o);
  const itens = lerZip(buf);
  const arquivo = (nome) => itens.find((e) => e.nome === nome);
  for (const nome of ['config.xml', 'index.html', 'saimo-tv.js']) {
    if (!arquivo(nome)) throw new Error(`O pacote não tem ${nome}: não parece ser o SaimoTV-Samsung.wgt.`);
  }

  const config = arquivo('config.xml').dados.toString('utf8');
  const versao = versaoDoConfig(config) || 'desconhecida';
  console.log(`Pacote: ${origem}`);
  console.log(`Versão do Saimo TV: ${versao}\n`);
  if (o.versao && versao !== o.versao) aviso(`pediu a versão ${o.versao}, mas o pacote é ${versao}`);

  const conjunto = await carregarPatches(versao, o.forcar);
  const original = arquivo('saimo-tv.js').dados;
  const hashOriginal = sha256(original);
  const hashWgt = sha256(buf);
  // Os hashes completos nos avisos servem para preparar as correções de uma versão nova (docs/patches.md).
  if (hashWgt === conjunto.hashes.wgt) ok(`pacote idêntico ao oficial ${conjunto.versao} testado (sha256 ${curto(hashWgt)}…)`);
  else aviso(`pacote diferente do oficial ${conjunto.versao} testado (sha256 ${hashWgt})`);
  if (hashOriginal !== conjunto.hashes.original) {
    if (!o.forcar) {
      throw new Error(
        `O saimo-tv.js deste pacote (sha256 ${curto(hashOriginal)}…) não é o da versão ${conjunto.versao} testada.\n` +
        'Use --forcar para tentar mesmo assim.'
      );
    }
    aviso(`saimo-tv.js original diferente do testado (sha256 ${hashOriginal})`);
  }

  // Tudo o que pode falhar no texto é feito antes de mexer na pasta de saída.
  const cfg = ajustarConfig(config);
  const html = incluirPolyfills(arquivo('index.html').dados.toString('utf8'));
  const js = aplicarPatches(original.toString('utf8'), conjunto.patches, o.forcar);
  conferirCaminhos(itens, o.saida);

  prepararSaida(o.saida);
  extrair(itens, o.saida);

  fs.writeFileSync(path.join(o.saida, 'config.xml'), cfg.texto);
  ok(`config.xml: required_version ${cfg.antes} -> ${VERSAO_MINIMA_TIZEN}`);

  fs.writeFileSync(path.join(o.saida, 'index.html'), html);
  ok('index.html: polyfills.js carregado antes do saimo-tv.js');

  fs.copyFileSync(path.join(RAIZ, 'src', 'polyfills.js'), path.join(o.saida, 'polyfills.js'));
  ok('polyfills.js copiado (camada de compatibilidade)');

  fs.writeFileSync(path.join(o.saida, 'saimo-tv.js'), js.texto);
  ok(`saimo-tv.js: ${js.aplicadas.length} de ${conjunto.patches.length} correções aplicadas`);
  for (const p of js.pulados) aviso(`correção pulada: ${p}`);
  const hashFinal = sha256(Buffer.from(js.texto, 'utf8'));
  if (hashFinal === conjunto.hashes.corrigido) ok(`saimo-tv.js idêntico ao testado na TV (sha256 ${curto(hashFinal)}…)`);
  else aviso(`saimo-tv.js corrigido diferente do testado na TV (sha256 ${hashFinal}): teste com cuidado`);
  if (o.verificar && hashFinal !== conjunto.hashes.corrigido) {
    throw new Error('--verificar: o saimo-tv.js corrigido não é o testado na TV (veja os avisos acima).');
  }

  console.log(`\nPronto: ${path.relative(process.cwd(), o.saida) || o.saida}`);
  console.log('Próximo passo (Windows, PowerShell):');
  console.log('  powershell -ExecutionPolicy Bypass -File scripts\\instalar.ps1 -Tv <IP da TV>');
}

main().catch((e) => {
  console.error(`\nErro: ${e.message}`);
  process.exit(1);
});
