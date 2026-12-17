// Cliente mínimo do Chrome DevTools Protocol (CDP) para falar com o app aberto na TV.
// Usa o WebSocket nativo do Node.js (Node 22 ou mais recente).
//
// O endereço vem do ws.txt que o depurar.mjs grava nesta pasta, ou do argumento de connect().
// Os registros (exceções, consola, rede) mostram só o domínio dos endereços, nunca o caminho:
// endereços de listas IPTV costumam levar usuário e senha.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PASTA = path.dirname(fileURLToPath(import.meta.url));
export const ARQUIVO_WS = path.join(PASTA, 'ws.txt');

// Códigos das teclas do controle remoto da Samsung (keyCode).
export const TECLAS = {
  CIMA: 38, BAIXO: 40, ESQUERDA: 37, DIREITA: 39, OK: 13, VOLTAR: 10009,
  VERMELHO: 403, VERDE: 404, AMARELO: 405, AZUL: 406,
  PLAY: 415, PAUSA: 19, PLAYPAUSA: 10252, STOP: 413, RETROCEDER: 412, AVANCAR: 417,
  'CANAL+': 427, 'CANAL-': 428, INFO: 457, SAIR: 10182,
};

export const soDominio = (texto) => String(texto).replace(/(https?:\/\/[^/\s"'<>]+)[^\s"'<>]*/g, '$1/…');

export function conectar(url) {
  if (!url) {
    if (!fs.existsSync(ARQUIVO_WS)) throw new Error('Sem ws.txt: rode antes "node ferramentas/depuracao/depurar.mjs --tv <IP>".');
    url = fs.readFileSync(ARQUIVO_WS, 'utf8').trim();
  }
  if (typeof WebSocket === 'undefined') throw new Error('Este Node.js não tem WebSocket nativo: use o Node 22 ou mais recente.');
  const ws = new WebSocket(url);
  const pendentes = new Map();
  const ouvintes = [];
  const pedidos = {};
  let id = 0;

  const api = {
    registro: [],
    enviar(metodo, params = {}) {
      return new Promise((resolve) => {
        const i = ++id;
        pendentes.set(i, resolve);
        ws.send(JSON.stringify({ id: i, method: metodo, params }));
      });
    },
    aoReceber(fn) { ouvintes.push(fn); },
    // Avalia uma expressão na página e devolve o valor (ou {erro}/{excecao}).
    async avaliar(expressao, esperarPromise = false) {
      const r = await api.enviar('Runtime.evaluate', { expression: expressao, returnByValue: true, awaitPromise: esperarPromise });
      if (r.error) return { erro: r.error.message };
      if (r.result && r.result.wasThrown) return { excecao: r.result.result && (r.result.result.description || r.result.result.value) };
      return r.result && r.result.result ? r.result.result.value : undefined;
    },
    esperar: (ms) => new Promise((r) => setTimeout(r, ms)),
    // Envia uma tecla como se viesse do controle remoto. "segurar" mantém premida (ms).
    async tecla(nomeOuCodigo, { segurar = 0, pausa = 600 } = {}) {
      const codigo = typeof nomeOuCodigo === 'number' ? nomeOuCodigo : TECLAS[String(nomeOuCodigo).toUpperCase()] || Number(nomeOuCodigo);
      if (!codigo) throw new Error(`Tecla desconhecida: ${nomeOuCodigo}`);
      const base = { windowsVirtualKeyCode: codigo, nativeVirtualKeyCode: codigo };
      await api.enviar('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base });
      if (segurar) await api.esperar(segurar);
      await api.enviar('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
      await api.esperar(pausa);
    },
    fechar() { try { ws.close(); } catch { /* já fechado */ } },
  };

  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pendentes.has(m.id)) { const r = pendentes.get(m.id); pendentes.delete(m.id); r(m); return; }
    const p = m.params || {};
    if (m.method === 'Runtime.exceptionThrown') {
      const d = p.exceptionDetails;
      const msg = ((d.exception && d.exception.description) || d.text || '').split('\n')[0];
      api.registro.push(`EXCEÇÃO: ${soDominio(msg).slice(0, 300)} @${d.lineNumber}:${d.columnNumber}`);
    }
    if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(p.type)) {
      api.registro.push(`CONSOLE.${p.type}: ${soDominio(p.args.map((a) => a.value ?? a.description).join(' ')).slice(0, 300)}`);
    }
    if (m.method === 'Network.requestWillBeSent') pedidos[p.requestId] = soDominio(p.request.url);
    if (m.method === 'Network.loadingFailed') api.registro.push(`REDE: ${p.errorText} ${pedidos[p.requestId] || ''}`);
    if (m.method === 'Network.responseReceived' && p.response.status >= 400) api.registro.push(`HTTP ${p.response.status} ${soDominio(p.response.url)}`);
    for (const fn of ouvintes) fn(m);
  };
  // Conexão perdida (app fechado, TV desligada): os pedidos pendentes terminam com erro.
  ws.onclose = () => {
    for (const r of pendentes.values()) r({ error: { message: 'conexão com a TV fechada' } });
    pendentes.clear();
  };
  api.pronto = new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = () => reject(new Error(`Não consegui conectar em ${url}. O app ainda está em modo de depuração? Rode o depurar.mjs de novo.`));
  });
  return api;
}

// Liga a pausa em exceções e junta as que acontecerem (com o passo em que ocorreram).
// Exceções tratadas pelo próprio app também aparecem; RUIDO filtra as conhecidas e inofensivas.
const RUIDO = /VTTCue|Network request failed|Generator is already running/;
export async function coletarExcecoes(c) {
  const scripts = {};
  const excecoes = new Map();
  let passo = '';
  c.aoReceber((m) => {
    if (m.method === 'Debugger.scriptParsed') scripts[m.params.scriptId] = m.params.url;
    if (m.method === 'Debugger.paused') {
      const f = m.params.callFrames[0];
      const d = m.params.data || {};
      const msg = String(d.description || d.value || '').split('\n')[0].slice(0, 160);
      if (!RUIDO.test(msg)) {
        const onde = `${(scripts[f.location.scriptId] || '').split('/').pop()}:${f.location.lineNumber}:${f.location.columnNumber}`;
        const chave = `[${passo}] ${soDominio(msg)} @${onde} fn=${f.functionName}`;
        excecoes.set(chave, (excecoes.get(chave) || 0) + 1);
      }
      c.enviar('Debugger.resume');
    }
  });
  await c.enviar('Runtime.enable');
  await c.enviar('Network.enable');
  await c.enviar('Debugger.enable');
  await c.enviar('Debugger.setPauseOnExceptions', { state: 'all' });
  return {
    set passo(p) { passo = p; },
    async terminar() {
      await c.enviar('Debugger.setPauseOnExceptions', { state: 'none' });
      return [...excecoes].map(([k, n]) => `${n}x ${k}`);
    },
  };
}

// Descreve o elemento com o foco da navegação do app (classe .nav-focused).
export const FOCO = `(function(){var f=document.querySelector(".nav-focused");if(!f)return "nenhum";var r=f.getBoundingClientRect();return (f.id||String(f.className).replace(/nav-focusable|nav-focused/g,"").trim().split(" ")[0])+" '"+(f.innerText||f.value||f.getAttribute("aria-label")||"").replace(/\\s+/g," ").trim().slice(0,45)+"' @"+Math.round(r.left)+","+Math.round(r.top)+" "+Math.round(r.width)+"x"+Math.round(r.height)})()`;
