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
  corrigido: '7fe7d6ac4105909f870461f3d235198256cc7fc808804c15dacfcac98e6ef339',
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
    titulo: 'Navegação: as setas preferem a mesma linha (ou coluna) e, para os lados, não saltam para o menu do topo',
    fonte: 'tv-native/src/core/SpatialNav.ts (move)',
    trocas: [
      ['var r=null,a=1/0;var _iterator60=', 'var r=null,a=1/0,_bR=null,_bA=1/0;var _iterator60='],
      [
        'var _c17=this.calculateDistance(i,l,e);_c17<a&&(a=_c17,r=_o12);',
        'var _c17=this.calculateDistance(i,l,e);var _bm=e==="left"||e==="right"?l.y<i.y+i.height-1&&l.y+l.height>i.y+1:l.x<i.x+i.width-1&&l.x+l.width>i.x+1;_bm&&_c17<_bA&&(_bA=_c17,_bR=_o12);_c17<a&&(a=_c17,r=_o12);',
      ],
      ['finally{_iterator60.f();}return r?(this.focus(r),!0):!1;', 'finally{_iterator60.f();}r=_bR||r;if(r&&(e==="left"||e==="right")&&r.closest("#tv-menu-global")&&!this.currentElement.closest("#tv-menu-global"))return!1;return r?(this.focus(r),!0):!1;'],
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
  {
    id: 'catalogo-404-com-parametro',
    titulo: 'Catálogos: se o servidor recusa o "?t=..." (404), pede o arquivo sem ele; e desiste ao fim de 30 s',
    fonte: 'tv-native/src (leitura das listas cifradas e simples)',
    trocas: [
      [
        'return wc(a+"c/"+yg(c,l)+d,6e4);',
        'return function(u,q){return wc(u+q,6e4).then(function(r){return r.codigo===404&&q?wc(u,6e4):r;});}(a+"c/"+yg(c,l),d);',
      ],
      [
        '_t56=window.fetch(n,t);',
        '_t56=new Promise(function(r,j){var k=setTimeout(function(){j(new Error("Tempo esgotado"));},3e4);window.fetch(n,t).then(function(v){clearTimeout(k),r(v);},function(v){clearTimeout(k),j(v);});}).then(function(r){var q=n.indexOf("?");return r.status===404&&q>0&&e.some(function(b){return!!b&&n.indexOf(b)===0;})?window.fetch(n.slice(0,q),t):r;});',
      ],
    ],
  },
  {
    id: 'ondemand-mensagem-falha',
    titulo: 'On Demand: diz que está carregando ou que o endereço não abriu, em vez de "nenhum catálogo", e tenta de novo a cada 30 s',
    fonte: 'tv-native/src/screens/OnDemandScreen.ts (enter e filterAndPopulateRails)',
    trocas: [
      [
        'this.railsContainer.innerHTML=\'<div class="tv-filtro-aviso">Nenhum catálogo disponível. Adicione uma lista de filmes ou configure Addons Stremio em Ajustes.</div>\'',
        'this.railsContainer.innerHTML=\'<div class="tv-filtro-aviso">\'+(F.enderecoSaimo("filmes")?this.__catFalhou?"O catálogo de filmes não abriu ("+((/^https?:\\/\\/([\\w.:-]+)/.exec(F.enderecoSaimo("filmes"))||[])[1]||"endereço inválido")+"). Confira a internet e o endereço em Ajustes, Listas e fontes.":"Carregando o catálogo…":"Nenhum catálogo disponível. Adicione uma lista de filmes ou configure Addons Stremio em Ajustes.")+"</div>"',
      ],
      [
        'F.fetchDestaques().then(function(t){t&&t.length>0&&_this251.filterAndPopulateRails();}).catch(function(){})',
        '(function tenta(){F.fetchDestaques().catch(function(){return[];}).then(function(t){_this251.__catFalhou=!(t&&t.length>0),(!_this251.__catFalhou||!_this251.filtrando()&&!_this251.railsContainer.querySelector(".tv-card"))&&_this251.filterAndPopulateRails(),clearTimeout(_this251.__retry),_this251.__catFalhou&&F.enderecoSaimo("filmes")&&(_this251.__retry=setTimeout(function(){_this251.element.classList.contains("hidden")||tenta();},3e4));}).catch(function(){});})()',
      ],
    ],
  },
  {
    id: 'voltar-do-filme',
    titulo: 'VOLTAR: durante um filme volta à ficha do título, em vez de saltar para o Início',
    fonte: 'tv-native/src/screens/PlayerScreen.ts (teclas)',
    trocas: [
      [
        'd&&(e.preventDefault(),L.setScreen("ficha"))',
        'd&&(e.preventDefault(),e.stopImmediatePropagation(),L.setScreen("ficha"))',
      ],
    ],
  },
  {
    id: 'voltar-da-ficha',
    titulo: 'VOLTAR: na ficha volta à tela de onde ela foi aberta (e não anda em círculos com a do ator)',
    fonte: 'tv-native/src/core/State.ts (setScreen) e tv-native/src/main.ts (handleGlobalKeyDown)',
    trocas: [
      [
        'this.previousScreen=this.currentScreen,this.currentScreen=e,',
        'this.previousScreen=this.currentScreen,this.currentScreen=e,e==="ficha"&&["player","ator","ficha"].indexOf(this.previousScreen)<0&&(this.origemDaFicha=this.previousScreen),',
      ],
      [
        'L.setScreen(L.previousScreen==="player"?"home":L.previousScreen)',
        'L.setScreen(L.origemDaFicha||"home")',
      ],
    ],
  },
  {
    id: 'voltar-lista-de-fontes',
    titulo: 'VOLTAR: com a lista de fontes aberta só fecha a lista',
    fonte: 'tv-native/src/components/SourceModal.ts (construtor)',
    depende: ['nav-recuperar'],
    requer: ['key:"isOpen",value:function isOpen(){'],
    trocas: [
      [
        'this.titleEl=this.element.querySelector("#source-modal-title"),this.listEl=this.element.querySelector("#source-modal-list");',
        'this.titleEl=this.element.querySelector("#source-modal-title"),this.listEl=this.element.querySelector("#source-modal-list");var _ml=this;window.addEventListener("keydown",function(e){_ml.isOpen()&&Se.isBackKey(e.keyCode)&&(e.preventDefault(),e.stopImmediatePropagation(),_ml.close(),L.currentScreen==="ficha"&&B.recuperar());},!0);',
      ],
    ],
  },
  {
    id: 'player-saida-ao-carregar',
    titulo: 'Player: sair enquanto a fonte carrega não deixa o filme tocar por trás de outra tela',
    fonte: 'tv-native/src/screens/PlayerScreen.ts (enter)',
    trocas: [
      [
        'case 18:if(!(d===null)){',
        'case 18:if(L.currentScreen!=="player"||L.currentVOD!==e||this.tituloAtual!==a){return _context125.a(2);}if(!(d===null)){',
      ],
      [
        'case 21:si.esconder();_T15=',
        'case 21:si.esconder();if(L.currentScreen!=="player"){return _context125.a(2);}_T15=',
      ],
    ],
  },
  {
    id: 'titulos-numero-e-acento',
    titulo: 'Filmes e séries que começam por número, símbolo ou letra com acento encontram as fontes',
    fonte: 'tv-native/src/core/DataService (filmes-#.txt e series-#.txt)',
    trocas: [
      [
        'i=e.letra||e.title.charAt(0).toUpperCase();s=/[A-Z]/.test(i)?i:"#";_context73.p=4;',
        'i=e.letra||e.title.normalize("NFD").charAt(0).toUpperCase();s=/[A-Z]/.test(i)?i:"%23";_context73.p=4;',
      ],
      [
        'i=e.letra||e.title.charAt(0).toUpperCase();s=/[A-Z]/.test(i)?i:"#";_context74.p=7;',
        'i=e.letra||e.title.normalize("NFD").charAt(0).toUpperCase();s=/[A-Z]/.test(i)?i:"%23";_context74.p=7;',
      ],
    ],
  },
  {
    id: 'player-fim-do-filme',
    titulo: 'Player: quando o filme (ou o último episódio) acaba, volta à ficha em vez de ficar parado',
    fonte: 'tv-native/src/main.ts (criação do player)',
    trocas: [
      [
        'onTracksReady:function onTracksReady(s){L.faixasAudio=s||[];}});',
        'onTracksReady:function onTracksReady(s){L.faixasAudio=s||[];},onEnded:function onEnded(){var p=e.getCurrentTime(),d=e.getDuration();L.currentScreen==="player"&&!(d>0&&p<d-30)&&L.setScreen("ficha");}});',
      ],
    ],
  },
  {
    id: 'episodio-visto-certo',
    titulo: 'Séries: marca como visto o episódio certo quando a lista tem falhas na numeração',
    fonte: 'tv-native/src/screens/PlayerScreen.ts (saveCurrentProgress)',
    trocas: [
      [
        'cm(L.currentVOD.title,_s197?L.currentSeasonIndex+1:void 0,_s197?L.currentEpisodeIndex+1:void 0,this.duration)',
        'cm(L.currentVOD.title,_s197?this.numerosDoEpisodio()[0]:void 0,_s197?this.numerosDoEpisodio()[1]:void 0,this.duration)',
      ],
    ],
  },
  {
    id: 'menu-relogio',
    titulo: 'Menu: o relógio deixa de ficar por cima do botão dos Ajustes',
    fonte: 'CSS do menu do topo',
    trocas: [
      [
        '.tv-menu-tabs{display:flex;gap:2px;flex:1}',
        '.tv-menu-tabs{display:flex;gap:2px;flex:1 0 auto}',
      ],
    ],
  },
  {
    id: 'conta-centrada',
    titulo: 'Conta Saimo: campos de e-mail e senha centrados',
    fonte: 'CSS sem-gap',
    trocas: [
      [
        '.sem-gap .tv-boasvindas .tv-conta>*+*{margin-left:36px}',
        '.sem-gap .tv-boasvindas .tv-conta>*+*{margin-left:36px}.sem-gap .tv-conta.logada>*+*{margin:22px auto 0}.sem-gap .tv-boasvindas .tv-conta.logada>*+*{margin-left:0;margin-right:0}',
      ],
    ],
  },
  {
    id: 'ondemand-filtro-sem-acervo',
    titulo: 'On Demand: com o acervo fora do ar, o filtro não culpa os filtros escolhidos',
    fonte: 'tv-native/src/screens/OnDemandScreen.ts (mostrarResultados)',
    trocas: [
      [
        '\'<div class="tv-filtro-aviso">Nenhum título com esses filtros. Tente afrouxar algum deles.</div>\'',
        '\'<div class="tv-filtro-aviso">\'+(t.length||!F.enderecoSaimo("filmes")?"Nenhum título com esses filtros. Tente afrouxar algum deles.":"Não foi possível carregar o acervo agora. Tente mais tarde.")+"</div>"',
      ],
    ],
  },
  {
    id: 'ondemand-novelinhas',
    titulo: 'On Demand: Novelinhas abre mesmo com um filtro ativo ou com o catálogo de filmes fora do ar',
    fonte: 'tv-native/src/screens/OnDemandScreen.ts (filterAndPopulateRails)',
    depende: ['ondemand-mensagem-falha'],
    trocas: [
      [
        'if(this.filtrando()){this.mostrarResultados();return;}',
        'if(this.filtrando()&&this.currentFilter!=="novelinhas"){this.mostrarResultados();return;}',
      ],
      [
        'if(e.length===0){this.railsContainer.innerHTML=\'<div class="tv-filtro-aviso">\'+',
        'if(e.length===0&&this.currentFilter!=="novelinhas"){this.railsContainer.innerHTML=\'<div class="tv-filtro-aviso">\'+',
      ],
    ],
  },
  {
    id: 'ondemand-escolha-escondida',
    titulo: 'On Demand: uma janela de filtro que demora a abrir não aparece escondida noutra tela',
    fonte: 'tv-native/src/screens/OnDemandScreen.ts (abrirEscolha)',
    trocas: [
      [
        'key:"abrirEscolha",value:function abrirEscolha(e,t,i){var _this240=this;',
        'key:"abrirEscolha",value:function abrirEscolha(e,t,i){var _this240=this;if(this.element.classList.contains("hidden"))return;',
      ],
      [
        'this.escolha.abrir("Coleção",s);',
        'this.element.classList.contains("hidden")||this.escolha.abrir("Coleção",s);',
      ],
    ],
  },
  {
    id: 'detalhes-falha-passageira',
    titulo: 'Catálogo: uma falha ao ler os detalhes não fica guardada até o app ser reiniciado',
    fonte: 'tv-native/src/core (fetchDetalhes)',
    trocas: [
      [
        'return _this9.detalhesMap=t,t;',
        'return t.size&&(_this9.detalhesMap=t),t;',
      ],
    ],
  },
  {
    id: 'kids-novelinhas-e-addons',
    titulo: 'Perfil Kids: Novelinhas e o filtro Origem respeitam o limite de idade',
    fonte: 'tv-native/src/screens/OnDemandScreen.ts',
    trocas: [
      [
        't=_yield$F$fetchNovelin.lista;',
        't=Xt()?[]:_yield$F$fetchNovelin.lista;',
      ],
      [
        'return ce.catalogoDe(i.origem.slice(6));case 5:r=_context115.v;',
        'return ce.catalogoDe(i.origem.slice(6));case 5:r=_context115.v.filter(function(h){return F.liberadoNoKids(h);});',
      ],
    ],
  },
  {
    id: 'ficha-sinopse-com-setas',
    titulo: 'Ficha: dá para chegar à sinopse com a seta para cima',
    fonte: 'tv-native/src/screens/FichaScreen.ts',
    trocas: [
      [
        'this.synopsisEl.className="tv-ficha-synopsis",',
        'this.synopsisEl.className="tv-ficha-synopsis",this.synopsisEl.id="ficha-sinopse",this.synopsisEl.setAttribute("data-nav-down","ficha-btn-play"),',
      ],
      [
        '_c124.removeAttribute("data-nav-up")',
        '_c124.setAttribute("data-nav-up","ficha-sinopse")',
      ],
    ],
  },
  {
    id: 'ficha-sem-sinopse',
    titulo: 'Ficha: sem sinopse, o aviso "Carregando…" não fica para sempre',
    fonte: 'tv-native/src/screens/FichaScreen.ts',
    trocas: [
      [
        'e.overview&&(this.synopsisEl.textContent=e.overview),this.renderBadges(e)',
        '(this.synopsisEl.textContent=e.overview||"Sinopse não disponível."),this.renderBadges(e)',
      ],
    ],
  },
  {
    id: 'ficha-capa-certa',
    titulo: 'Ficha: não mostra a capa do título anterior',
    fonte: 'tv-native/src/screens/FichaScreen.ts',
    trocas: [
      [
        'e.poster&&(this.posterEl.src=e.poster,this.backdropEl.src=e.backdrop||e.poster,this.posterEl.style.display="block",this.backdropEl.style.display="block")',
        'e.poster||(e.poster=F.capaDe(e.title)),e.poster?(this.posterEl.src=e.poster,this.backdropEl.src=e.backdrop||e.poster,this.posterEl.style.display="block",this.backdropEl.style.display="block"):(this.posterEl.style.display="none",this.backdropEl.style.display="none")',
      ],
      [
        'if(!(e.backdrop&&(this.backdropEl.src=e.backdrop),',
        'if(!(e.poster&&this.posterEl.style.display==="none"&&(this.posterEl.src=e.poster,this.posterEl.style.display="block"),e.backdrop&&(this.backdropEl.src=e.backdrop,this.backdropEl.style.display="block"),',
      ],
    ],
  },
  {
    id: 'ficha-parecidos',
    titulo: 'Ficha: "Títulos Parecidos" aparece sem ter aberto a Busca antes',
    fonte: 'tv-native/src/screens/FichaScreen.ts',
    depende: ['voltar-da-ficha'],
    trocas: [
      [
        'var t=L.vodItems.filter(function(s){var r;return s.id!==e.id',
        'var t=F.getSearchPool().filter(function(s){var r;return s.id!==e.id',
      ],
    ],
  },
  {
    id: 'ator-foco',
    titulo: 'Tela do ator: o foco não fica preso na ficha escondida',
    fonte: 'tv-native/src/screens (tela do ator)',
    trocas: [
      [
        'this.estado.textContent="Procurando no acervo…",',
        'B.limpar(),this.estado.textContent="Procurando no acervo…",',
      ],
    ],
  },
  {
    id: 'novelinha-erro',
    titulo: 'Novelinhas: se o episódio não abre, aparece um aviso em vez da tela preta',
    fonte: 'tv-native/src/screens/NovelinhaScreen.ts',
    trocas: [
      [
        'this.video.addEventListener("ended",function(){return _this236.ir(_this236.ep+1,!0);}),',
        'this.video.addEventListener("ended",function(){return _this236.ir(_this236.ep+1,!0);}),this.video.addEventListener("error",function(){_this236.video.getAttribute("src")&&(clearTimeout(_this236.esconder),_this236.episodio.textContent="Episódio "+_this236.ep+" não abriu. Tente outro episódio ou volte mais tarde.",_this236.topo.style.opacity="1");}),',
      ],
    ],
  },
  {
    id: 'nav-ok-elemento-escondido',
    titulo: 'Navegação: OK não aciona um botão escondido de outra tela (no Ao vivo, saltava para outro canal)',
    fonte: 'tv-native/src/core/SpatialNav.ts (handleKeyDown)',
    depende: ['nav-recuperar', 'nav-ok-elemento-removido'],
    trocas: [
      [
        'else if(t===13){var _a23=this.currentElement;if(_a23&&!document.documentElement.contains(_a23)){',
        'else if(t===13){var _a23=this.currentElement;if(_a23&&_a23.offsetParent===null&&document.documentElement.contains(_a23)){this.limpar();return this.recuperar(),!1;}if(_a23&&!document.documentElement.contains(_a23)){',
      ],
    ],
  },
  {
    id: 'proximo-episodio-cancelar',
    titulo: 'Séries: Cancelar, VOLTAR e o ajuste "Não" impedem mesmo o próximo episódio de começar',
    fonte: 'tv-native/src/screens (player)',
    trocas: [
      [
        '_this270.temProximoEpisodio()&&_this270.duration>0',
        'oe.getPrefs().proximoAutomatico&&_this270.naoProximo!==_this270.chaveAtual&&_this270.temProximoEpisodio()&&_this270.duration>0',
      ],
      [
        't.addEventListener("click",function(){_this278.hideNextEpisodePrompt();})',
        't.addEventListener("click",function(){_this278.naoProximo=_this278.chaveAtual,_this278.hideNextEpisodePrompt();})',
      ],
      [
        'this.subtitleModal.fechar(),this.hideNextEpisodePrompt());return;}',
        'this.subtitleModal.fechar(),this.nextEpisodeOverlay.classList.contains("hidden")||(this.naoProximo=this.chaveAtual),this.hideNextEpisodePrompt());return;}',
      ],
    ],
  },
  {
    id: 'continuar-proximo-episodio',
    titulo: 'Séries: parar no fim de um episódio guarda o seguinte em "Continuar assistindo"',
    fonte: 'tv-native/src/screens (player)',
    trocas: [
      [
        'var e=L.currentVOD,_ref101=e.isSeries?this.numerosDoEpisodio():[0,0]',
        'if(L.currentVOD.isSeries&&this.duration>0&&this.currentTime/this.duration>.95&&this.temProximoEpisodio()){var nV=L.currentVOD,nS=nV.seasons||[],nI=L.currentSeasonIndex,nE=L.currentEpisodeIndex+1;nS[nI]&&nE>=nS[nI].episodes.length&&(nI++,nE=0);var nX=nS[nI]&&nS[nI].episodes[nE];if(nX){var nP=oe.getAllProgress();nP[nV.title]=W(W(W(W({},nP[nV.title]),{title:nV.title,position:0,duration:0,percent:0,updatedAt:Date.now(),season:nS[nI].seasonNumber||nI+1,episode:nX.episodeNumber||nE+1,tipo:"s"}),nV.year?{ano:String(nV.year)}:{}),this.dadosDoAddon()),localStorage.setItem(oe.PROGRESS_KEY,JSON.stringify(nP));return;}}var e=L.currentVOD,_ref101=e.isSeries?this.numerosDoEpisodio():[0,0]',
      ],
    ],
  },
  {
    id: 'canal-tentar-de-novo',
    titulo: 'Ao vivo: um canal que falhou pode ser escolhido de novo, e o aviso não desaparece',
    fonte: 'tv-native/src/screens/LiveScreen.ts',
    trocas: [
      [
        '((s=L.currentChannel)==null?void 0:s.id)!==i.id&&_this221.tuneChannel(i)',
        '(((s=L.currentChannel)==null?void 0:s.id)!==i.id||_this221.foraDoAr)&&_this221.tuneChannel(i)',
      ],
      [
        'this.isTuning=!0;a=++this.tuneSeq;',
        'this.isTuning=!0;this.foraDoAr=!1;a=++this.tuneSeq;',
      ],
      [
        'this.zapHud.aviso(t>1?"Nenhuma fonte deste canal abriu agora. Tente de novo em alguns minutos.":"Este canal está fora do ar agora. Tente de novo em alguns minutos.");',
        'this.foraDoAr=!0;this.isTuning=!1;this.zapHud.aviso(t>1?"Nenhuma fonte deste canal abriu agora. Tente de novo em alguns minutos.":"Este canal está fora do ar agora. Tente de novo em alguns minutos.",600);',
      ],
    ],
  },
  {
    id: 'listas-proprias-sem-servidor',
    titulo: 'Ao vivo: as listas próprias aparecem mesmo com o servidor principal de canais fora do ar',
    fonte: 'tv-native/src (catálogo de canais)',
    trocas: [
      [
        'console.warn("[SaimoTV] Falha ao baixar catálogo de canais:",_t58),this.channelsCache)',
        'console.warn("[SaimoTV] Falha ao baixar catálogo de canais:",_t58),function(D){var o=oe.getCachedChannels()||[];return Ke.canais().catch(function(){return[];}).then(function(l){var c=o.concat(l);return D.canaisDeAddon(new Set(c.map(function(h){return h.name;}))).then(function(d){c=c.concat(d);c.forEach(function(h,u){h.number=u+1;});return D.channelsCache=D.soOQueATvAbre(c);});});}(this))',
      ],
      [
        'if(!(o.length>0)){_context63.n=10;break;}',
        'if(!(o.length>0)){throw new Error("catálogo vazio");}',
      ],
    ],
  },
  {
    id: 'canal-transmissao-acabou',
    titulo: 'Ao vivo: quando a transmissão cai, o app reconecta em vez de ficar com a imagem parada',
    fonte: 'tv-native/src (reprodutor)',
    depende: ['player-fim-do-filme'],
    trocas: [
      [
        'L.currentScreen==="player"&&!(d>0&&p<d-30)&&L.setScreen("ficha");}',
        'L.currentScreen==="live"?L.emit("player-erro","fim"):L.currentScreen==="player"&&!(d>0&&p<d-30)&&L.setScreen("ficha");}',
      ],
    ],
  },
  {
    id: 'ultimo-canal',
    titulo: 'Abrir em "Último Canal": o canal começa mesmo a tocar',
    fonte: 'tv-native/src/screens/LiveScreen.ts',
    trocas: [
      [
        't===0&&!L.currentChannel&&_this222.tuneDefaultChannel()',
        'L.currentChannel||_this222.tuneDefaultChannel()',
      ],
    ],
  },
  {
    id: 'ao-vivo-vazio',
    titulo: 'Ao vivo: sem canais, diz o que conferir em vez de mostrar um painel vazio',
    fonte: 'tv-native/src/components/ChannelDrawer.ts',
    trocas: [
      [
        'this.totalEl.textContent=String(this.todos.length);',
        'this.totalEl.textContent=String(this.todos.length);this.todos.length||setTimeout(function(){_this218.todos.length||(_this218.listaEl.textContent="Nenhum canal carregado. Se continuar assim, confira a internet e os endereços em Ajustes.");},0);',
      ],
    ],
  },
  {
    id: 'inicio-listas-proprias',
    titulo: 'Início: "Ao vivo agora" mostra os canais das listas próprias quando não há outros',
    fonte: 'tv-native/src/screens (Início)',
    trocas: [
      [
        's=e.filter(function(r){return t.has(r.name)||r.category.includes("Aberta")||r.category.includes("Esporte");}).slice(0,16)',
        's=function(q){return q.length?q:e;}(e.filter(function(r){return t.has(r.name)||r.category.includes("Aberta")||r.category.includes("Esporte");})).slice(0,16)',
      ],
    ],
  },
  {
    id: 'aviso-versao-hora-certa',
    titulo: 'Aviso de versão nova: não aparece por cima de um canal, de um filme ou de outra janela',
    fonte: 'tv-native/src/main.ts',
    trocas: [
      [
        'case 5:Nn||(Nn=new Fn(),',
        'case 5:if(B.pausado||B.trapContainer||["live","player","novelinha","radios","perfis"].indexOf(L.currentScreen)>=0){setTimeout(function(){su().catch(function(){});},6e5);return _context93.a(2);}Nn||(Nn=new Fn(),',
      ],
    ],
  },
  {
    id: 'aviso-versao-endereco',
    titulo: 'Aviso de versão nova: aponta para este projeto, porque o pacote oficial não instala nesta TV',
    fonte: 'tv-native/src (aviso de versão nova)',
    trocas: [
      [
        'e=Se.isTizen?"saimo-tv.com.br/samsung":"saimo-tv.com.br/lg";',
        'e=Se.isTizen?"github.com/michaelmoreira/saimo-tv-tizen-legado (quando houver lá uma versão para esta TV)":"saimo-tv.com.br/lg";',
      ],
    ],
  },
  {
    id: 'radio-fora-do-ar',
    titulo: 'Rádios: uma estação que não abre diz "FORA DO AR AGORA" em vez de "AO VIVO"',
    fonte: 'tv-native/src/screens (Rádios)',
    trocas: [
      [
        'window.addEventListener("keydown",function(t){return _this284.teclas(t);},!0);',
        'window.addEventListener("keydown",function(t){return _this284.teclas(t);},!0),L.on("player-erro",function(){if(L.currentScreen==="radios"&&!_this284.tocando.classList.contains("hidden")){var e=_this284.tocando.querySelector(".selo");e&&(e.textContent="FORA DO AR AGORA");}});',
      ],
    ],
  },
  {
    id: 'radio-voltar',
    titulo: 'Rádios: VOLTAR devolve o foco à estação escolhida',
    fonte: 'tv-native/src/screens (Rádios)',
    trocas: [
      [
        'this.fechar(),B.focus(this.fileiras.querySelector(".tv-card"))',
        'this.fechar(),B.focus(document.getElementById("card-radio_"+this.atual)||this.fileiras.querySelector(".tv-card"))',
      ],
    ],
  },
  {
    id: 'radio-vazia',
    titulo: 'Rádios: sem estações, a tela diz isso',
    fonte: 'tv-native/src/screens (Rádios)',
    trocas: [
      [
        'B.focus(this.fileiras.querySelector(".tv-card")));case 3:return _context129.a(2)',
        'B.focus(this.fileiras.querySelector(".tv-card")),this.estacoes.length||this.hero.setDefault("Rádios","Nenhuma rádio disponível agora.",""));case 3:return _context129.a(2)',
      ],
    ],
  },
  {
    id: 'guia-canal-atual',
    titulo: 'Guia: abre no canal que está passando',
    fonte: 'tv-native/src/screens (Guia)',
    trocas: [
      [
        'var e=this.channelListEl.querySelector(".tv-guide-channel-item");',
        'var e=L.currentChannel&&document.getElementById("guide-ch-"+L.currentChannel.id)||this.channelListEl.querySelector(".tv-guide-channel-item");',
      ],
    ],
  },
  {
    id: 'eventos-vazio',
    titulo: 'Eventos: o texto sem jogos já não garante que não há nenhum',
    fonte: 'tv-native/src/screens (Eventos)',
    trocas: [
      [
        'this.hero.setDefault("Eventos","Nenhum jogo agora.","")',
        'this.hero.setDefault("Eventos","Nenhum jogo encontrado agora.","Se a internet falhou, abra Eventos de novo daqui a pouco.")',
      ],
    ],
  },
  {
    id: 'perfis-foco',
    titulo: 'Perfis: o foco fica na opção que acabou de ser mudada',
    fonte: 'tv-native/src/screens (Perfis)',
    trocas: [
      [
        'window.setTimeout(function(){return B.focus(a);},30)',
        'window.setTimeout(function(){var c=B.getCurrent();c&&c.hasAttribute("data-acao")&&_this208.element.contains(c)||B.focus(a);},30)',
      ],
      [
        'window.setTimeout(function(){return B.focus(e?_this209.element.querySelector(".tv-perfil-opcao.on"):i);},30)',
        'window.setTimeout(function(){var c=B.getCurrent();c&&c.hasAttribute("data-acao")&&_this209.element.contains(c)||B.focus(e?_this209.element.querySelector(".tv-perfil-opcao.on"):i);},30)',
      ],
    ],
  },
  {
    id: 'listas-foco',
    titulo: 'Minhas listas e Addons: o foco fica no botão usado, em vez de saltar para "Salvar endereços"',
    fonte: 'tv-native/src/screens (Minhas listas, Addons)',
    trocas: [
      [
        'd.textContent=l,d.addEventListener("click",c),s.appendChild(d);};a("Editar"',
        'd.textContent=l,d.id="ml-b-"+e.id+"-"+s.querySelectorAll(".tv-btn").length,d.addEventListener("click",c),s.appendChild(d);};a("Editar"',
      ],
      [
        'd.textContent=l,d.addEventListener("click",c),i.appendChild(d);};a("Testar"',
        'd.textContent=l,d.id="ad-b-"+t.id+"-"+i.querySelectorAll(".tv-btn").length,d.addEventListener("click",c),i.appendChild(d);};a("Testar"',
      ],
    ],
  },
  {
    id: 'historico-limpo',
    titulo: 'Ajustes: "Limpar Histórico" confirma que limpou',
    fonte: 'tv-native/src/screens (Ajustes)',
    trocas: [
      [
        'o&&(o.textContent="Histórico limpo");}',
        'o&&(o.textContent="Histórico limpo");return"fica";}',
      ],
      [
        'function(){c(),_this297.renderSettings();}',
        'function(){c()!=="fica"&&_this297.renderSettings();}',
      ],
    ],
  },
  {
    id: 'conta-muda-endereco',
    titulo: 'Conta Saimo: um endereço de filmes mudado noutro aparelho vale logo, sem reiniciar o app',
    fonte: 'tv-native/src/main.ts',
    trocas: [
      [
        'F.invalidateDestaquesCache();_context137.n=16;',
        'a&&(F.destaquesCache=[],F.destaquesFetchedAt=0,F.vodCache=[],F.vodFetchedAt=0,F.fichasMap.clear(),F.basesCache=[],F.marcasCache=null,F.detalhesMap=null,F.categoriasMap=null,F.colecoesMapa=null,F.colecoesLista=[],F.novelinhasCache=null,localStorage.removeItem(oe.CACHED_DESTAQUES_KEY)),F.invalidateDestaquesCache();_context137.n=16;',
      ],
    ],
  },
];
