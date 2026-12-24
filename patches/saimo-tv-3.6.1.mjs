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
  corrigido: '4fba74c1dac1eaed06b564e59d3be8c3fee5162cab0f36e8acd30074c2bbd942',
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
];
