// Correções aplicadas ao saimo-tv.js do Saimo TV 3.6.1 (pacote SaimoTV-Samsung.wgt oficial).
//
// O saimo-tv.js é um bundle minificado: os nomes curtos (B, L, Se, Nn, _a23, _s208...) mudam a
// cada versão. Por isso cada troca procura um trecho EXATO, que tem de aparecer uma única vez.
// Em outra versão do Saimo TV estes trechos podem não existir; veja docs/patches.md
// ("Portar para uma versão nova").
//
// Os trechos procurados são pequenos excertos do código do Saimo TV (licença MIT,
// Copyright (c) 2025-2026 Saimo TV); veja TERCEIROS.md.
//
// "fonte" indica onde fica o código equivalente no repositório oficial (SaimoTV/Saimo-Site).
// "requer": trechos que têm de existir para a troca fazer sentido (ex.: a variável usada na troca
// é mesmo a esperada). "depende": correções que precisam ter sido aplicadas antes.

export const versao = '3.6.1';

export const hashes = {
  // SaimoTV-Samsung.wgt publicado em github.com/SaimoTV/saimo-downloads/releases/tag/v3.6.1
  wgt: '1796a5c96857207de4003ca8a986f65d4ea86287d1a3f05db03fc3014b5b11db',
  // saimo-tv.js de dentro do .wgt, sem alterações
  original: 'eef21a9cf712a243feaafc4344111674adb74fc5e885fb131ede87eb0a926674',
  // saimo-tv.js com todas as correções abaixo (é o que foi testado na TV)
  corrigido: 'd7031b2662930f3333ac332d09e3db7e2a57875353bb89c2003bee2fc869aef0',
};

export const patches = [
  {
    id: 'nav-historico-foco',
    titulo: 'Navegação: lembra os últimos elementos focados',
    fonte: 'tv-native/src/core/SpatialNav.ts (focus)',
    trocas: [[
      'this.currentElement=e,e.classList.add("nav-focused")',
      'this.currentElement=e,e.id&&(this.__h=(this.__h||[]).filter(function(x){return x!==e.id;}),this.__h.push(e.id),this.__h.length>15&&this.__h.shift()),e.classList.add("nav-focused")',
    ]],
  },
  {
    id: 'nav-recuperar',
    titulo: 'Navegação: B.recuperar() devolve o foco a um elemento que ainda existe',
    fonte: 'tv-native/src/core/SpatialNav.ts (novo método)',
    requer: ['{key:"getFocusables",value:function getFocusables(){', '{key:"focus",value:function focus(e){'],
    trocas: [[
      'S(B,"currentElement",null),',
      'B.recuperar=function(){var f=this.getFocusables(),h=this.__h||[],k,el;this.currentElement=null;for(k=h.length-1;k>=0;k--){el=document.getElementById(h[k]);if(el&&f.indexOf(el)>=0){this.focus(el);return!0;}}for(k=0;k<f.length;k++){if(!f[k].closest("#tv-menu-global")){this.focus(f[k]);return!0;}}return f.length?(this.focus(f[0]),!0):!1;},S(B,"currentElement",null),',
    ]],
  },
  {
    id: 'nav-ignorar-com-sinopse',
    titulo: 'Navegação: com a sinopse aberta, as setas e o OK não mexem no que está por trás',
    fonte: 'tv-native/src/core/SpatialNav.ts (handleKeyDown)',
    trocas: [[
      'handleKeyDown(e){if(this.pausado&&!this.noMenu()||',
      'handleKeyDown(e){if(document.querySelector(".tv-sinopse-aberta"))return!1;if(this.pausado&&!this.noMenu()||',
    ]],
  },
  {
    id: 'nav-ok-elemento-removido',
    titulo: 'Navegação: OK com o foco num elemento que já saiu da tela recupera o foco',
    fonte: 'tv-native/src/core/SpatialNav.ts (handleKeyDown)',
    depende: ['nav-recuperar'],
    trocas: [[
      'else if(t===13){var _a23=this.currentElement;if(_a23)return e.preventDefault()',
      'else if(t===13){var _a23=this.currentElement;if(_a23&&!document.documentElement.contains(_a23)){e.preventDefault(),e.stopPropagation();var _n23=_a23.id?document.getElementById(_a23.id):null;this.currentElement=null;return _n23?this.focus(_n23):this.recuperar(),!0;}if(_a23)return e.preventDefault()',
    ]],
  },
  {
    id: 'nav-foco-apos-ok',
    titulo: 'Navegação: depois do OK, se a tela foi redesenhada, o foco volta ao mesmo item',
    fonte: 'tv-native/src/core/SpatialNav.ts (handleKeyDown)',
    depende: ['nav-recuperar'],
    trocas: [[
      '_a23.click(),_a23.dispatchEvent(new CustomEvent("nav-select")),!0;',
      '_a23.click(),_a23.dispatchEvent(new CustomEvent("nav-select")),function(B0,el){setTimeout(function(){if(B0.currentElement===el&&!document.documentElement.contains(el)){var n=el.id?document.getElementById(el.id):null;B0.currentElement=null;n?B0.focus(n):B0.recuperar();}},0);}(this,_a23),!0;',
    ]],
  },
  {
    id: 'nav-setas-elemento-removido',
    titulo: 'Navegação: setas com o foco num elemento que já saiu da tela recuperam o foco',
    fonte: 'tv-native/src/core/SpatialNav.ts (move)',
    depende: ['nav-recuperar'],
    trocas: [[
      'key:"move",value:function move(e){var _this14=this;',
      'key:"move",value:function move(e){var _this14=this;if(this.currentElement&&!document.documentElement.contains(this.currentElement)){var _cid=this.currentElement.id,_cn=_cid?document.getElementById(_cid):null;this.currentElement=null;if(_cn){this.focus(_cn);return!0;}return this.recuperar();}',
    ]],
  },
  {
    id: 'nav-mesmo-eixo',
    titulo: 'Navegação: as setas preferem o item que está na mesma linha (ou coluna)',
    fonte: 'tv-native/src/core/SpatialNav.ts (move)',
    trocas: [
      ['var r=null,a=1/0;var _iterator60=', 'var r=null,a=1/0,_bR=null,_bA=1/0;var _iterator60='],
      [
        'var _c17=this.calculateDistance(i,l,e);_c17<a&&(a=_c17,r=_o12);',
        'var _c17=this.calculateDistance(i,l,e);var _bm=e==="left"||e==="right"?l.y<i.y+i.height-1&&l.y+l.height>i.y+1:l.x<i.x+i.width-1&&l.x+l.width>i.x+1;_bm&&_c17<_bA&&(_bA=_c17,_bR=_o12);_c17<a&&(a=_c17,r=_o12);',
      ],
      ['finally{_iterator60.f();}return r?(this.focus(r),!0):!1;', 'finally{_iterator60.f();}r=_bR||r;return r?(this.focus(r),!0):!1;'],
    ],
  },
  {
    id: 'nav-vigia-foco',
    titulo: 'Navegação: depois de cada tecla, se o foco sumiu num redesenho, ele é recuperado',
    fonte: 'tv-native/src/core/SpatialNav.ts (init)',
    depende: ['nav-recuperar'],
    trocas: [[
      'window.addEventListener("keydown",function(e){return _this13.handleKeyDown(e);},!0);}},{key:"noMenu"',
      'window.addEventListener("keydown",function(e){return _this13.handleKeyDown(e);},!0),window.addEventListener("keyup",function(){setTimeout(function(){var c=_this13.currentElement;!_this13.pausado&&c&&!document.documentElement.contains(c)&&!(!_this13.trapContainer&&document.querySelector("#screen-player:not(.hidden)"))&&_this13.recuperar();},150);},!0);}},{key:"noMenu"',
    ]],
  },
  {
    id: 'sinopse-camada',
    titulo: 'Sinopse inteira: camada identificável e sem "inset" (desconhecido no Chromium 47)',
    fonte: 'tv-native/src/screens/FichaScreen.ts (abrirSinopseInteira)',
    trocas: [[
      'i.style.cssText="position:fixed;inset:0;z-index:300;',
      'i.className="tv-sinopse-aberta",i.style.cssText="position:fixed;top:0;right:0;bottom:0;left:0;z-index:300;',
    ]],
  },
  {
    id: 'voltar-janelas-proprias',
    titulo: 'VOLTAR: aviso de versão nova, sinopse e Acessibilidade fecham sem trocar de tela',
    fonte: 'tv-native/src/main.ts (handleGlobalKeyDown)',
    requer: ['Nn||(Nn=new Fn(),', '{key:"aberta",value:function aberta(){'],
    trocas: [[
      'if(Se.isBackKey(e.keyCode)){e.preventDefault(),e.stopPropagation();var _s208=L.currentScreen;',
      'if(Se.isBackKey(e.keyCode)){e.preventDefault(),e.stopPropagation();if(Nn&&Nn.aberta()||document.querySelector(".tv-sinopse-aberta")||L.currentScreen==="settings"&&document.querySelector("#screen-settings .tv-acess"))return;var _s208=L.currentScreen;',
    ]],
  },
  {
    id: 'voltar-caixa-codigo',
    titulo: 'VOLTAR: na caixa de código ou senha dos Ajustes funciona como Cancelar',
    fonte: 'tv-native/src/main.ts (handleGlobalKeyDown)',
    requer: ['function handleGlobalKeyDown(e){var t,i;'],
    trocas: [[
      'else if(_s208==="settings"&&document.querySelector(".tv-conta"))',
      'else if(_s208==="settings"&&(t=document.querySelector(\'#screen-settings .tv-codigo [data-acao="cancelar"]\')))t.click();else if(_s208==="settings"&&document.querySelector(".tv-conta"))',
    ]],
  },
  {
    id: 'multi-tela-um-decodificador',
    titulo: 'Multi tela: escondida nas TVs que só tocam um vídeo de cada vez (Tizen 2 e 3)',
    fonte: 'tv-native/src/components/ChannelDrawer.ts e tv-native/src/screens/LiveScreen.ts (abrirOpcoes)',
    trocas: [
      ['this.escolhendo||this.secoes.push("Multi tela")', 'this.escolhendo||window.__umDecodificador||this.secoes.push("Multi tela")'],
      ['this.opcoes.abrir(e.name,i);', 'this.opcoes.abrir(e.name,window.__umDecodificador?i.filter(function(o){return o.rotulo!=="Multi tela";}):i);'],
    ],
  },
];
