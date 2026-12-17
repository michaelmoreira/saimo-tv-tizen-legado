#!/usr/bin/env node
/*
 * Executa uma sequência de passos no app aberto na TV (em modo de depuração) e mostra, depois
 * de cada passo, qual elemento ficou com o foco. No fim lista as exceções e falhas de rede.
 *
 * Uso:
 *   node ferramentas/depuracao/explorar.mjs "ABA:ajustes,BAIXO,OK,ESTADO,BAIXO*3,ESTADO,VOLTAR"
 *
 * Passos (separados por vírgula; use ~~ como separador se algum passo tiver vírgulas):
 *   CIMA BAIXO ESQUERDA DIREITA OK VOLTAR VERMELHO VERDE AMARELO AZUL PLAY PAUSA PLAYPAUSA
 *   STOP RETROCEDER AVANCAR CANAL+ CANAL- INFO SAIR, ou um keyCode (ex.: 65376)
 *   TECLA*N           repete a tecla N vezes (ex.: BAIXO*3)
 *   SEGURAR:TECLA:MS  mantém a tecla premida MS milissegundos (ex.: SEGURAR:OK:1500)
 *   ABA:<id>          abre uma aba do menu (inicio, buscar, ao_vivo, eventos, on_demand,
 *                     favoritos, radios, apoie, perfil, ajustes)
 *   ESTADO            mostra a camada visível no topo: texto e elementos focáveis
 *   ESPERA:MS         espera MS milissegundos
 *   JS:<expressão>    avalia JavaScript e mostra o resultado
 *
 * A pausa depois de cada tecla é 800 ms (mude com a variável ESPERA).
 */
import { conectar, coletarExcecoes, FOCO, TECLAS } from './cdp.mjs';

// A camada visível no topo (janelas com z-index alto ou, sem nenhuma, a tela atual).
const ESTADO = `(function(){
  function vis(e){var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;var s=getComputedStyle(e);return s.visibility!=="hidden"&&s.display!=="none"&&+s.opacity>0.05&&r.right>0&&r.left<1920&&r.bottom>0&&r.top<1080;}
  var cands=Array.prototype.filter.call(document.querySelectorAll("body *"),function(e){var s=getComputedStyle(e);return (s.position==="fixed"||s.position==="absolute")&&+s.zIndex>=50&&vis(e)&&e.id!=="tv-menu-global"&&!e.closest("#tv-menu-global")});
  cands.sort(function(a,b){return (+getComputedStyle(b).zIndex)-(+getComputedStyle(a).zIndex)});
  var topo=cands.length?cands[0]:document.querySelector(".tv-screen:not(.hidden)");
  if(!topo)return "nada visível";
  var r=topo.getBoundingClientRect();
  var fs=Array.prototype.filter.call(topo.querySelectorAll("[data-nav], .nav-focusable, input, button"),vis).map(function(e){var q=e.getBoundingClientRect();return "["+(e.innerText||e.value||e.placeholder||e.id||"").replace(/\\s+/g," ").trim().slice(0,28)+"]@"+Math.round(q.left)+","+Math.round(q.top)});
  var cortados=Array.prototype.filter.call(topo.querySelectorAll("*"),function(e){if(!vis(e)||e.children.length)return false;var q=e.getBoundingClientRect();return (q.right>1922||q.bottom>1082)&&(e.innerText||"").trim().length>0}).length;
  return "TOPO="+(topo.id||String(topo.className).split(" ")[0])+" z="+getComputedStyle(topo).zIndex+" ["+Math.round(r.left)+","+Math.round(r.top)+" "+Math.round(r.width)+"x"+Math.round(r.height)+"]\\n   texto: "+topo.innerText.replace(/\\s+/g," ").trim().slice(0,400)+"\\n   focáveis("+fs.length+"): "+fs.slice(0,14).join(" ")+(cortados?"\\n   !! textos fora da tela: "+cortados:"");
})()`;

const entrada = process.argv[2] || '';
if (!entrada) {
  console.error('Uso: node explorar.mjs "ABA:ajustes,BAIXO,OK,ESTADO,VOLTAR"   (veja o início deste arquivo)');
  process.exit(1);
}
const passos = entrada.split(entrada.includes('~~') ? '~~' : ',').map((p) => p.trim()).filter(Boolean);
const pausa = Number(process.env.ESPERA || 800);
const ehTecla = (t) => t.toUpperCase() in TECLAS || Number(t) > 0;

// Confere todos os passos antes de mexer na TV.
for (const p of passos) {
  const valido = /^(ABA:[\w-]+|ESPERA:\d+|ESTADO|JS:.+)$/.test(p)
    || (/^SEGURAR:[^:]+:\d+$/.test(p) && ehTecla(p.split(':')[1]))
    || ehTecla((/^(.+?)\*\d+$/.exec(p) || [null, p])[1]);
  if (!valido) {
    console.error(`Passo desconhecido: ${p}   (veja a lista no início do explorar.mjs)`);
    process.exit(1);
  }
}

let c;
try {
  c = conectar();
  await c.pronto;
  const exc = await coletarExcecoes(c);

  for (const p of passos) {
    exc.passo = p;
    if (p.startsWith('ABA:')) {
      await c.avaliar(`(function(){var e=document.getElementById("menu-tab-${p.slice(4).replace(/[^\w-]/g, '')}");e&&e.click()})()`);
      await c.esperar(2500);
      console.log(`${p} -> ${await c.avaliar(FOCO)}`);
    } else if (p.startsWith('ESPERA:')) {
      await c.esperar(Number(p.slice(7)));
    } else if (p === 'ESTADO') {
      console.log(`  ${await c.avaliar(ESTADO)}`);
    } else if (p.startsWith('JS:')) {
      console.log(`  JS ${JSON.stringify(await c.avaliar(p.slice(3), true))}`);
    } else if (p.startsWith('SEGURAR:')) {
      const [, tecla, ms] = p.split(':');
      await c.tecla(tecla, { segurar: Number(ms) || 1500, pausa });
      console.log(`${p} -> ${await c.avaliar(FOCO)}`);
    } else {
      const m = /^(.+?)\*(\d+)$/.exec(p);
      const tecla = m ? m[1] : p;
      for (let i = 0; i < (m ? Number(m[2]) : 1); i++) await c.tecla(tecla, { pausa });
      console.log(`${p} -> ${await c.avaliar(FOCO)}`);
    }
  }

  for (const l of await exc.terminar()) console.log(`EXCEÇÃO ${l}`);
  const erros = await c.avaliar('JSON.stringify(window.__compatErros)');
  if (erros && erros !== '[]') console.log(`erros não tratados: ${erros}`);
  // Logotipos e capas que não carregam são comuns (servidores de terceiros): ficam de fora.
  const rede = c.registro.filter((l) => !/Network request failed|favicon|logo|\.png|\.jpg|radio/i.test(l));
  if (rede.length) console.log(rede.join('\n'));
} catch (e) {
  console.error(`Erro: ${e.message}`);
  process.exitCode = 1;
} finally {
  if (c) c.fechar();
}
