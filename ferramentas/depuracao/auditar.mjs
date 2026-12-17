#!/usr/bin/env node
/*
 * Auditoria por aba: abre cada aba do menu no app aberto na TV (em modo de depuração), mede a
 * tela, testa as setas e junta as exceções.
 *
 * Uso:
 *   node ferramentas/depuracao/auditar.mjs                 todas as abas
 *   node ferramentas/depuracao/auditar.mjs ajustes,perfil  só estas
 *
 * Para cada aba mostra: focáveis visíveis, fora da tela, escondidos e sob o menu; imagens
 * carregadas e com falha; textos cortados à direita; o começo do texto; e para onde o foco vai
 * com BAIXO, DIREITA, DIREITA, BAIXO, ESQUERDA.
 */
import { conectar, coletarExcecoes, FOCO } from './cdp.mjs';

const ABAS = 'inicio,buscar,ao_vivo,eventos,on_demand,favoritos,radios,apoie,perfil,ajustes';

const MEDIR = `(function(){
  var s=document.querySelector(".tv-screen:not(.hidden)"); if(!s) return "nenhuma tela visível";
  var menu=document.getElementById("tv-menu-global"), mb=menu?menu.getBoundingClientRect().bottom:0;
  var menuVis=menu&&getComputedStyle(menu).display!=="none"&&getComputedStyle(menu).opacity!=="0";
  var fs=s.querySelectorAll("[data-nav], .nav-focusable"), vis=0, fora=0, zero=0, sobMenu=0, ex=[];
  for(var i=0;i<fs.length;i++){var r=fs[i].getBoundingClientRect(); if(r.width===0&&r.height===0){zero++;continue;}
    if(r.right<0||r.left>1920||r.bottom<0||r.top>1080){fora++;continue;} vis++;
    if(menuVis&&r.top<mb-4&&r.bottom>0){sobMenu++; if(ex.length<3) ex.push(String(fs[i].className||"").split(" ")[0]+"@"+Math.round(r.top));}}
  var imgs=s.querySelectorAll("img"), imgFalha=0, imgOk=0; for(var j=0;j<imgs.length;j++){var im=imgs[j]; if(!im.getAttribute("src"))continue; if(im.complete&&im.naturalWidth===0)imgFalha++; else if(im.complete)imgOk++;}
  var txt=s.innerText.replace(/\\s+/g," ").trim();
  var largos=Array.prototype.filter.call(s.querySelectorAll("*"),function(e){var r=e.getBoundingClientRect();return r.width>0&&r.right>1925&&getComputedStyle(e).position!=="absolute"&&e.children.length===0&&(e.innerText||"").trim().length>0}).length;
  return s.id+" | focáveis visíveis="+vis+" fora="+fora+" escondidos="+zero+" sob_menu="+sobMenu+(ex.length?" ("+ex.join(",")+")":"")+" | imagens ok="+imgOk+" falha="+imgFalha+" | textos cortados à direita="+largos+" | texto: "+txt.slice(0,220);
})()`;

let c;
try {
  c = conectar();
  await c.pronto;
  const exc = await coletarExcecoes(c);
  const abas = (process.argv[2] || ABAS).split(',').map((a) => a.trim()).filter(Boolean);

  for (const aba of abas) {
    exc.passo = aba;
    await c.avaliar(`(function(){var e=document.getElementById("menu-tab-${aba.replace(/[^\w-]/g, '')}");e&&e.click()})()`);
    await c.esperar(3500);
    console.log(`\n=== ${aba} ===`);
    console.log(await c.avaliar(MEDIR));
    const caminho = [];
    for (const tecla of ['BAIXO', 'DIREITA', 'DIREITA', 'BAIXO', 'ESQUERDA']) {
      await c.tecla(tecla);
      caminho.push(`${tecla} -> ${await c.avaliar(FOCO)}`);
    }
    console.log(`  setas: ${caminho.join('\n         ')}`);
    for (let i = 0; i < 6; i++) await c.tecla('CIMA'); // volta ao menu
  }

  console.log('\n=== exceções ===');
  const lista = await exc.terminar();
  console.log(lista.length ? lista.join('\n') : 'nenhuma');
  console.log(`erros não tratados: ${await c.avaliar('JSON.stringify(window.__compatErros)')}`);
  const rede = c.registro.filter((l) => !/Network request failed/.test(l));
  if (rede.length) console.log(rede.join('\n'));
} catch (e) {
  console.error(`Erro: ${e.message}`);
  process.exitCode = 1;
} finally {
  if (c) c.fechar();
}
