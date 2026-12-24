#!/usr/bin/env node
/*
 * Abre o Saimo TV na TV em modo de depuração e prepara o acesso pelo Chrome DevTools Protocol.
 *
 * ATENÇÃO: fecha e reabre o app na TV (interrompe o que estiver passando).
 *
 * Uso:
 *   node ferramentas/depuracao/depurar.mjs --tv 192.168.0.50
 *
 * Opções:
 *   --tv <ip[:porta]>   IP da TV (porta 26101 se omitida). Também pode vir da variável TV.
 *   --sdb <caminho>     sdb do Tizen Studio (padrão: C:\tizen-studio\tools\sdb.exe no Windows,
 *                       ~/tizen-studio/tools/sdb nos outros sistemas, ou a variável SDB)
 *   --app <id>          id do app (padrão: SaimoTV001.SaimoTV)
 *
 * No fim grava o endereço WebSocket em ferramentas/depuracao/ws.txt, que os outros scripts
 * desta pasta usam. O modo de depuração dura até o app ser fechado.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ARQUIVO_WS } from './cdp.mjs';

function lerArgs(argv) {
  const o = {
    tv: process.env.TV || '',
    sdb: process.env.SDB || (process.platform === 'win32'
      ? 'C:\\tizen-studio\\tools\\sdb.exe'
      : path.join(os.homedir(), 'tizen-studio', 'tools', 'sdb')),
    app: 'SaimoTV001.SaimoTV',
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--tv') o.tv = argv[++i];
    else if (a === '--sdb') o.sdb = argv[++i];
    else if (a === '--app') o.app = argv[++i];
    else if (a === '--ajuda' || a === '-h') {
      const t = fs.readFileSync(new URL(import.meta.url), 'utf8');
      console.log(t.slice(t.indexOf('/*') + 2, t.indexOf('*/')).replace(/^ \* ?/gm, '').trim());
      process.exit(0);
    } else throw new Error(`Opção desconhecida: ${a}`);
  }
  if (!o.tv) throw new Error('Informe o IP da TV: --tv <ip>');
  if (!/:\d+$/.test(o.tv)) o.tv += ':26101';
  if (!fs.existsSync(o.sdb)) throw new Error(`Não achei o sdb em ${o.sdb} (use --sdb).`);
  return o;
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function sdb(o, args) {
  try {
    return execFileSync(o.sdb, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000 });
  } catch (e) {
    return `${e.stdout || ''}${e.stderr || ''}${e.message}`;
  }
}

async function main() {
  const o = lerArgs(process.argv.slice(2));

  let r = '';
  for (let i = 0; i < 6; i++) {
    r = sdb(o, ['connect', o.tv]);
    if (/connected to|already connected/.test(r)) break;
    await esperar(3000);
  }
  if (!/connected to|already connected/.test(r)) throw new Error(`A TV não respondeu: ${r.trim()}`);
  console.log(`Conectado: ${o.tv}`);

  // Fecha o app (se estiver aberto) e reabre em modo de depuração.
  sdb(o, ['-s', o.tv, 'shell', '0', 'kill', o.app.split('.')[0]]);
  await esperar(2000);
  let porta = null;
  for (let i = 0; i < 4 && !porta; i++) {
    r = sdb(o, ['-s', o.tv, 'shell', '0', 'debug', o.app, '300']);
    porta = (/port:\s*(\d+)/.exec(r) || [])[1];
    if (!porta) await esperar(2000);
  }
  if (!porta) throw new Error(`O app não abriu em modo de depuração: ${r.trim()}`);
  sdb(o, ['-s', o.tv, 'forward', `tcp:${porta}`, `tcp:${porta}`]);

  let ws = null;
  for (let i = 0; i < 8 && !ws; i++) {
    try {
      const resp = await fetch(`http://127.0.0.1:${porta}/json`, { signal: AbortSignal.timeout(3000) });
      const paginas = await resp.json();
      ws = paginas.map((p) => p.webSocketDebuggerUrl).find(Boolean) || null;
    } catch { /* a página ainda está abrindo */ }
    if (!ws) await esperar(1000);
  }
  if (!ws) throw new Error(`Não obtive o endereço de depuração em http://127.0.0.1:${porta}/json`);
  fs.writeFileSync(ARQUIVO_WS, `${ws}\n`);
  console.log(`Depuração pronta na porta ${porta}`);
  console.log(`  ${ws}`);
  console.log(`  (gravado em ${path.relative(process.cwd(), ARQUIVO_WS)})`);
}

main().catch((e) => {
  console.error(`Erro: ${e.message}`);
  process.exit(1);
});
