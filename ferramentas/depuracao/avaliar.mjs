#!/usr/bin/env node
// Avalia JavaScript no app aberto na TV (em modo de depuração) e mostra o resultado.
//
// Uso:
//   node ferramentas/depuracao/avaliar.mjs "navigator.userAgent"
//   node ferramentas/depuracao/avaliar.mjs --arquivo teste.js
//
// Exemplos úteis:
//   "JSON.stringify(window.__compatInfo)"    o que a camada de compatibilidade detectou
//   "JSON.stringify(window.__compatErros)"   erros não tratados desde que o app abriu
import fs from 'node:fs';
import { conectar } from './cdp.mjs';

const args = process.argv.slice(2);
let codigo;
if (args[0] === '--arquivo' && args[1]) codigo = fs.readFileSync(args[1], 'utf8');
else if (args.length) codigo = args.join(' ');
else {
  console.error('Uso: node avaliar.mjs "<expressão>"  ou  node avaliar.mjs --arquivo <arquivo.js>');
  process.exit(1);
}

let c;
try {
  c = conectar();
  await c.pronto;
  await c.enviar('Runtime.enable');
  const r = await c.avaliar(codigo, true);
  console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
  if (c.registro.length) console.log(c.registro.join('\n'));
} catch (e) {
  console.error(`Erro: ${e.message}`);
  process.exitCode = 1;
} finally {
  if (c) c.fechar();
}
