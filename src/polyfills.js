/*
 * Saimo TV - camada de compatibilidade para TVs Samsung antigas
 * (Tizen 3.0, motor Chromium ~47). Carregada antes de saimo-tv.js.
 * Tudo aqui só atua quando o recurso não existe no aparelho.
 */
(function () {
  'use strict';
  var W = window, D = document;
  var hasSymbol = typeof Symbol !== 'undefined' && !!Symbol.iterator;
  /* Tizen 2.x/3.x: um só descodificador de vídeo (AVPlay e <video> não tocam ao mesmo tempo) */
  if (/Tizen [23]\./.test(navigator.userAgent)) W.__umDecodificador = true;

  function def(obj, name, fn) {
    if (!obj || obj[name]) return;
    try { Object.defineProperty(obj, name, { value: fn, configurable: true, writable: true, enumerable: false }); }
    catch (e) { obj[name] = fn; }
  }

  W.__compatErros = [];
  W.addEventListener('error', function (ev) {
    try { W.__compatErros.push(String(ev.message) + ' @' + (ev.filename || '').split('/').pop() + ':' + ev.lineno + ':' + ev.colno); } catch (e) {}
  });

  /* ------------------------------------------------------------------ */
  /* 1. Coleções do DOM iteráveis                                        */
  /* ------------------------------------------------------------------ */
  def(Array.prototype, 'values', hasSymbol ? Array.prototype[Symbol.iterator] : undefined);
  [W.NodeList, W.HTMLCollection, W.DOMTokenList].forEach(function (C) {
    var P = C && C.prototype;
    if (!P) return;
    def(P, 'forEach', Array.prototype.forEach);
    if (hasSymbol && !P[Symbol.iterator]) P[Symbol.iterator] = Array.prototype[Symbol.iterator];
    def(P, 'entries', Array.prototype.entries);
    def(P, 'keys', Array.prototype.keys);
    def(P, 'values', Array.prototype.values);
  });

  /* ------------------------------------------------------------------ */
  /* 2. ES2017+                                                          */
  /* ------------------------------------------------------------------ */
  if (typeof globalThis === 'undefined') {
    try { Object.defineProperty(W, 'globalThis', { value: W, configurable: true, writable: true }); } catch (e) { W.globalThis = W; }
  }
  def(Object, 'getOwnPropertyDescriptors', function (o) {
    var r = {}, keys = Object.getOwnPropertyNames(o);
    if (Object.getOwnPropertySymbols) keys = keys.concat(Object.getOwnPropertySymbols(o));
    for (var i = 0; i < keys.length; i++) {
      var d = Object.getOwnPropertyDescriptor(o, keys[i]);
      if (d !== undefined) r[keys[i]] = d;
    }
    return r;
  });
  def(Object, 'hasOwn', function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  function at(n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return (n < 0 || n >= this.length) ? undefined : this[n]; }
  def(Array.prototype, 'at', at);
  def(String.prototype, 'at', at);
  def(Array.prototype, 'findLast', function (f, t) { for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return this[i]; return undefined; });
  def(Array.prototype, 'findLastIndex', function (f, t) { for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i; return -1; });
  def(Array.prototype, 'toSorted', function (c) { return this.slice().sort(c); });
  def(Array.prototype, 'toReversed', function () { return this.slice().reverse(); });
  def(Array.prototype, 'toSpliced', function () { var a = this.slice(); a.splice.apply(a, arguments); return a; });
  def(Array.prototype, 'with', function (i, v) { var a = this.slice(); if (i < 0) i += a.length; a[i] = v; return a; });
  def(String.prototype, 'matchAll', function (re) {
    var flags = re.flags !== undefined ? re.flags : (re.global ? 'g' : '') + (re.ignoreCase ? 'i' : '') + (re.multiline ? 'm' : '');
    if (flags.indexOf('g') < 0) flags += 'g';
    var r = new RegExp(re.source, flags), s = String(this), out = [], m;
    while ((m = r.exec(s)) !== null) { out.push(m); if (m[0] === '') r.lastIndex++; }
    return out[Symbol.iterator]();
  });
  def(Promise, 'any', function (ps) {
    return new Promise(function (res, rej) {
      var arr = Array.from(ps), n = arr.length, errs = [];
      if (!n) { var e0 = new Error('All promises were rejected'); e0.errors = []; rej(e0); return; }
      arr.forEach(function (p, i) {
        Promise.resolve(p).then(res, function (e) {
          errs[i] = e;
          if (--n === 0) { var er = new Error('All promises were rejected'); er.errors = errs; rej(er); }
        });
      });
    });
  });
  if (!W.structuredClone) W.structuredClone = function (v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); };
  if (W.crypto && W.crypto.getRandomValues && !W.crypto.randomUUID) {
    W.crypto.randomUUID = function () {
      var b = new Uint8Array(16); W.crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
      var h = []; for (var i = 0; i < 16; i++) h.push((b[i] + 0x100).toString(16).slice(1));
      return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' + h.slice(6, 8).join('') + '-' + h.slice(8, 10).join('') + '-' + h.slice(10).join('');
    };
  }
  if (W.Intl && !Intl.RelativeTimeFormat) {
    var RTF = function () {};
    RTF.prototype.format = function (v, unit) {
      var u = String(unit).replace(/s$/, ''), n = Math.abs(v);
      var nomes = { second: ['segundo', 'segundos'], minute: ['minuto', 'minutos'], hour: ['hora', 'horas'], day: ['dia', 'dias'], week: ['semana', 'semanas'], month: ['mês', 'meses'], year: ['ano', 'anos'] };
      var w = (nomes[u] || [u, u])[n === 1 ? 0 : 1];
      return v < 0 ? 'há ' + n + ' ' + w : 'em ' + n + ' ' + w;
    };
    Intl.RelativeTimeFormat = RTF;
  }

  /* Ordenação estável (o V8 antigo não garante a ordem dos empates) */
  (function () {
    var nativeSort = Array.prototype.sort;
    var probe = [];
    for (var i = 0; i < 30; i++) probe.push({ k: i % 3, i: i });
    nativeSort.call(probe, function (a, b) { return a.k - b.k; });
    var stable = true;
    for (var j = 1; j < probe.length; j++) if (probe[j].k === probe[j - 1].k && probe[j].i < probe[j - 1].i) { stable = false; break; }
    if (stable) return;
    Object.defineProperty(Array.prototype, 'sort', {
      configurable: true, writable: true, enumerable: false,
      value: function sort(cmp) {
        if (typeof cmp !== 'function' || this.length < 2) return nativeSort.call(this, cmp);
        var len = this.length, tmp = new Array(len), k;
        for (k = 0; k < len; k++) tmp[k] = { v: this[k], i: k };
        nativeSort.call(tmp, function (x, y) {
          var r = cmp(x.v, y.v);
          r = +r;
          return r ? r : x.i - y.i;
        });
        for (k = 0; k < len; k++) this[k] = tmp[k].v;
        return this;
      }
    });
  })();

  /* Nomes de países e línguas da ficha (Intl.DisplayNames é do Chrome 81). Um código que não está
     aqui devolve undefined, e o app usa o nome que veio do TMDB. */
  if (W.Intl && !Intl.DisplayNames) {
    var NOMES = {
      region: { US: 'Estados Unidos', GB: 'Reino Unido', BR: 'Brasil', PT: 'Portugal', FR: 'França', DE: 'Alemanha', ES: 'Espanha', IT: 'Itália', JP: 'Japão', KR: 'Coreia do Sul', CN: 'China', IN: 'Índia', CA: 'Canadá', MX: 'México', AR: 'Argentina', AU: 'Austrália', TR: 'Turquia' },
      language: { en: 'inglês', pt: 'português', es: 'espanhol', fr: 'francês', de: 'alemão', it: 'italiano', ja: 'japonês', ko: 'coreano', zh: 'chinês', hi: 'híndi', tr: 'turco', ru: 'russo' }
    };
    Intl.DisplayNames = function (l, o) { this._t = NOMES[o && o.type] || {}; };
    Intl.DisplayNames.prototype.of = function (c) { return this._t[c]; };
  }

  /* ------------------------------------------------------------------ */
  /* 2b. fetch com "signal": sem AbortController nativo, o pedido ignora  */
  /*     o limite de tempo do app e um servidor mudo deixa a tela parada. */
  /*     O pedido em si não é cancelado; só a espera termina.             */
  /* ------------------------------------------------------------------ */
  if (W.fetch && typeof W.AbortController === 'undefined') {
    var fetchNativo = W.fetch;
    W.fetch = function (u, o) {
      var s = o && o.signal;
      if (!s) return fetchNativo.call(W, u, o);
      function ate(p) {
        return new Promise(function (res, rej) {
          function parar() { var e = new Error('Aborted'); e.name = 'AbortError'; rej(e); }
          if (s.aborted) { parar(); return; }
          s.addEventListener('abort', parar);
          p.then(
            function (v) { s.removeEventListener('abort', parar); res(v); },
            function (e) { s.removeEventListener('abort', parar); rej(e); }
          );
        });
      }
      return ate(fetchNativo.call(W, u, o)).then(function (r) {
        ['text', 'json', 'arrayBuffer', 'blob'].forEach(function (m) {
          var f = r[m];
          if (f) r[m] = function () { return ate(f.apply(r, arguments)); };
        });
        return r;
      });
    };
  }

  /* ------------------------------------------------------------------ */
  /* 3. URLSearchParams                                                  */
  /* ------------------------------------------------------------------ */
  if (typeof W.URLSearchParams === 'undefined') {
    var USP = function (init) {
      this._l = [];
      var self = this;
      if (!init) return;
      if (typeof init === 'string') {
        init = init.replace(/^\?/, '');
        if (!init) return;
        init.split('&').forEach(function (kv) {
          if (!kv) return;
          var j = kv.indexOf('=');
          var k = j < 0 ? kv : kv.slice(0, j), v = j < 0 ? '' : kv.slice(j + 1);
          self._l.push([USP._d(k), USP._d(v)]);
        });
      } else if (Array.isArray(init)) {
        init.forEach(function (p) { self._l.push([String(p[0]), String(p[1])]); });
      } else if (typeof init === 'object') {
        if (init instanceof USP) { self._l = init._l.slice(); return; }
        Object.keys(init).forEach(function (k) { self._l.push([k, String(init[k])]); });
      }
    };
    USP._d = function (s) { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return s; } };
    USP._e = function (s) { return encodeURIComponent(s).replace(/%20/g, '+'); };
    USP.prototype.append = function (k, v) { this._l.push([String(k), String(v)]); };
    USP.prototype['delete'] = function (k) { this._l = this._l.filter(function (p) { return p[0] !== String(k); }); };
    USP.prototype.get = function (k) { for (var i = 0; i < this._l.length; i++) if (this._l[i][0] === String(k)) return this._l[i][1]; return null; };
    USP.prototype.getAll = function (k) { return this._l.filter(function (p) { return p[0] === String(k); }).map(function (p) { return p[1]; }); };
    USP.prototype.has = function (k) { return this.get(k) !== null; };
    USP.prototype.set = function (k, v) {
      k = String(k); var found = false;
      this._l = this._l.filter(function (p) { if (p[0] !== k) return true; if (found) return false; found = true; p[1] = String(v); return true; });
      if (!found) this._l.push([k, String(v)]);
    };
    USP.prototype.sort = function () { this._l.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; }); };
    USP.prototype.forEach = function (cb, t) { var self = this; this._l.slice().forEach(function (p) { cb.call(t, p[1], p[0], self); }); };
    USP.prototype.keys = function () { return this._l.map(function (p) { return p[0]; })[Symbol.iterator](); };
    USP.prototype.values = function () { return this._l.map(function (p) { return p[1]; })[Symbol.iterator](); };
    USP.prototype.entries = function () { return this._l.map(function (p) { return [p[0], p[1]]; })[Symbol.iterator](); };
    if (hasSymbol) USP.prototype[Symbol.iterator] = USP.prototype.entries;
    USP.prototype.toString = function () { return this._l.map(function (p) { return USP._e(p[0]) + '=' + USP._e(p[1]); }).join('&'); };
    W.URLSearchParams = USP;
    if (W.URL && W.URL.prototype && !('searchParams' in W.URL.prototype)) {
      try {
        Object.defineProperty(W.URL.prototype, 'searchParams', {
          configurable: true,
          get: function () {
            var u = this, sp = new USP(u.search);
            ['append', 'delete', 'set', 'sort'].forEach(function (m) {
              var orig = sp[m];
              sp[m] = function () { orig.apply(sp, arguments); var s = sp.toString(); u.search = s ? '?' + s : ''; };
            });
            return sp;
          }
        });
      } catch (e) {}
    }
  }

  /* ------------------------------------------------------------------ */
  /* 4. IntersectionObserver / ResizeObserver (por verificação periódica) */
  /* ------------------------------------------------------------------ */
  var observadores = [];
  var tickAgendado = false;
  function agendarTick(atraso) {
    if (tickAgendado) return;
    tickAgendado = true;
    setTimeout(function () { tickAgendado = false; tick(); }, atraso || 0);
  }
  function tick() {
    for (var i = 0; i < observadores.length; i++) {
      try { observadores[i]._check(); } catch (e) { if (W.console) console.error(e); }
    }
  }
  setInterval(function () { if (observadores.length) tick(); }, 400);
  W.addEventListener('scroll', function () { agendarTick(60); }, true);
  W.addEventListener('resize', function () { agendarTick(60); });
  W.addEventListener('keydown', function () { agendarTick(250); }, true);
  W.addEventListener('transitionend', function () { agendarTick(0); }, true);

  function lerMargem(s) {
    var p = String(s || '0px').trim().split(/\s+/);
    var t = p[0], r = p.length > 1 ? p[1] : t, b = p.length > 2 ? p[2] : t, l = p.length > 3 ? p[3] : r;
    return [t, r, b, l].map(function (v) { return { v: parseFloat(v) || 0, pct: /%$/.test(v) }; });
  }
  function noDocumento(el) { return el && (el === D.documentElement || D.documentElement.contains(el)); }

  if (typeof W.IntersectionObserver === 'undefined') {
    var IO = function (cb, opt) {
      opt = opt || {};
      this._cb = cb;
      this.root = opt.root || null;
      this.rootMargin = opt.rootMargin || '0px';
      var th = opt.threshold == null ? [0] : [].concat(opt.threshold);
      this.thresholds = th.sort(function (a, b) { return a - b; });
      this._m = lerMargem(this.rootMargin);
      this._t = [];
      observadores.push(this);
    };
    IO.prototype.observe = function (el) {
      for (var i = 0; i < this._t.length; i++) if (this._t[i].el === el) return;
      this._t.push({ el: el, prev: undefined });
      agendarTick(0);
    };
    IO.prototype.unobserve = function (el) { this._t = this._t.filter(function (x) { return x.el !== el; }); };
    IO.prototype.disconnect = function () { this._t = []; };
    IO.prototype.takeRecords = function () { return []; };
    IO.prototype._check = function () {
      if (!this._t.length) return;
      var rr;
      if (this.root && this.root.getBoundingClientRect) rr = this.root.getBoundingClientRect();
      else rr = { top: 0, left: 0, right: W.innerWidth || D.documentElement.clientWidth, bottom: W.innerHeight || D.documentElement.clientHeight };
      var h = rr.bottom - rr.top, w = rr.right - rr.left, m = this._m;
      var top = rr.top - (m[0].pct ? h * m[0].v / 100 : m[0].v);
      var right = rr.right + (m[1].pct ? w * m[1].v / 100 : m[1].v);
      var bottom = rr.bottom + (m[2].pct ? h * m[2].v / 100 : m[2].v);
      var left = rr.left - (m[3].pct ? w * m[3].v / 100 : m[3].v);
      var entries = [], now = (W.performance && performance.now) ? performance.now() : Date.now();
      for (var i = 0; i < this._t.length; i++) {
        var t = this._t[i], el = t.el;
        var r = el.getBoundingClientRect ? el.getBoundingClientRect() : { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
        var visivel = noDocumento(el) && (r.width > 0 || r.height > 0);
        var it = Math.max(top, r.top), il = Math.max(left, r.left), ib = Math.min(bottom, r.bottom), ir = Math.min(right, r.right);
        var iw = Math.max(0, ir - il), ih = Math.max(0, ib - it);
        var inter = visivel && ir >= il && ib >= it;
        var area = r.width * r.height;
        var ratio = !inter ? 0 : (area > 0 ? (iw * ih) / area : 1);
        var idx = -1;
        for (var k = 0; k < this.thresholds.length; k++) if (inter && ratio >= this.thresholds[k]) idx = k;
        var estado = inter ? idx : -2;
        if (t.prev !== estado) {
          t.prev = estado;
          entries.push({
            target: el, time: now, isIntersecting: inter && (ratio > 0 || this.thresholds[0] === 0), intersectionRatio: ratio,
            boundingClientRect: r, intersectionRect: { top: it, left: il, bottom: ib, right: ir, width: iw, height: ih },
            rootBounds: { top: top, left: left, bottom: bottom, right: right, width: right - left, height: bottom - top }
          });
        }
      }
      if (entries.length) this._cb(entries, this);
    };
    W.IntersectionObserver = IO;
    W.IntersectionObserverEntry = function () {};
    if (!('intersectionRatio' in W.IntersectionObserverEntry.prototype)) W.IntersectionObserverEntry.prototype.intersectionRatio = 0;
  }

  if (typeof W.ResizeObserver === 'undefined') {
    var RO = function (cb) { this._cb = cb; this._t = []; observadores.push(this); };
    RO.prototype.observe = function (el) {
      for (var i = 0; i < this._t.length; i++) if (this._t[i].el === el) return;
      this._t.push({ el: el, w: -1, h: -1 });
      agendarTick(0);
    };
    RO.prototype.unobserve = function (el) { this._t = this._t.filter(function (x) { return x.el !== el; }); };
    RO.prototype.disconnect = function () { this._t = []; };
    RO.prototype._check = function () {
      var entries = [];
      for (var i = 0; i < this._t.length; i++) {
        var t = this._t[i];
        var r = t.el.getBoundingClientRect ? t.el.getBoundingClientRect() : { width: 0, height: 0 };
        if (r.width !== t.w || r.height !== t.h) {
          t.w = r.width; t.h = r.height;
          var box = [{ inlineSize: r.width, blockSize: r.height }];
          entries.push({ target: t.el, contentRect: { x: 0, y: 0, top: 0, left: 0, width: r.width, height: r.height, right: r.width, bottom: r.height }, borderBoxSize: box, contentBoxSize: box, devicePixelContentBoxSize: box });
        }
      }
      if (entries.length) this._cb(entries, this);
    };
    W.ResizeObserver = RO;
  }

  /* ------------------------------------------------------------------ */
  /* 5. Teclado: KeyboardEvent.key / code (Chromium 47 só tem keyCode)   */
  /* ------------------------------------------------------------------ */
  var NKE = W.KeyboardEvent;
  if (NKE && !('key' in NKE.prototype)) {
    var KEY = {
      8: 'Backspace', 9: 'Tab', 13: 'Enter', 16: 'Shift', 17: 'Control', 18: 'Alt', 19: 'MediaPause', 20: 'CapsLock',
      27: 'Escape', 32: ' ', 33: 'PageUp', 34: 'PageDown', 35: 'End', 36: 'Home',
      37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown', 45: 'Insert', 46: 'Delete',
      186: ';', 187: '=', 188: ',', 189: '-', 190: '.', 191: '/', 192: '`', 219: '[', 220: '\\', 221: ']', 222: "'",
      403: 'ColorF0Red', 404: 'ColorF1Green', 405: 'ColorF2Yellow', 406: 'ColorF3Blue',
      412: 'MediaRewind', 413: 'MediaStop', 415: 'MediaPlay', 417: 'MediaFastForward',
      427: 'ChannelUp', 428: 'ChannelDown', 447: 'AudioVolumeUp', 448: 'AudioVolumeDown', 449: 'AudioVolumeMute',
      457: 'Info', 461: 'GoBack', 10009: 'XF86Back', 10182: 'XF86Exit', 10232: 'MediaTrackPrevious',
      10233: 'MediaTrackNext', 10252: 'MediaPlayPause', 65376: 'Enter', 65385: 'Cancel'
    };
    var KEYID = { Left: 'ArrowLeft', Right: 'ArrowRight', Up: 'ArrowUp', Down: 'ArrowDown', Enter: 'Enter', 'U+001B': 'Escape', 'U+0008': 'Backspace', 'U+007F': 'Delete', 'U+0009': 'Tab', 'U+0020': ' ' };
    var REV = {};
    Object.keys(KEY).forEach(function (k) { if (!REV[KEY[k]]) REV[KEY[k]] = +k; });
    REV.Escape = 27; REV.Enter = 13; REV.Esc = 27; REV.Left = 37; REV.Up = 38; REV.Right = 39; REV.Down = 40; REV.Backspace = 8;

    var keyDe = function (e) {
      var kc = e.keyCode || e.which || 0;
      if (e.type === 'keypress' && e.charCode) return String.fromCharCode(e.charCode);
      if (KEY[kc]) return KEY[kc];
      if (kc >= 48 && kc <= 57) return String.fromCharCode(kc);
      if (kc >= 96 && kc <= 105) return String(kc - 96);
      if (kc >= 65 && kc <= 90) { var ch = String.fromCharCode(kc); return e.shiftKey ? ch : ch.toLowerCase(); }
      if (kc >= 112 && kc <= 123) return 'F' + (kc - 111);
      var ki = e.keyIdentifier;
      if (ki) {
        if (KEYID[ki]) return KEYID[ki];
        if (/^U\+[0-9A-F]{4}$/i.test(ki)) return String.fromCharCode(parseInt(ki.slice(2), 16));
        return ki;
      }
      return kc === 229 ? 'Process' : 'Unidentified';
    };
    var codeDe = function (e) {
      var kc = e.keyCode || e.which || 0;
      if (kc >= 48 && kc <= 57) return 'Digit' + (kc - 48);
      if (kc >= 96 && kc <= 105) return 'Numpad' + (kc - 96);
      if (kc >= 65 && kc <= 90) return 'Key' + String.fromCharCode(kc);
      var k = KEY[kc];
      if (k === ' ') return 'Space';
      return k || '';
    };
    try {
      Object.defineProperty(NKE.prototype, 'key', { configurable: true, enumerable: true, get: function () { return this.__key !== undefined ? this.__key : keyDe(this); } });
      Object.defineProperty(NKE.prototype, 'code', { configurable: true, enumerable: true, get: function () { return this.__code !== undefined ? this.__code : codeDe(this); } });
    } catch (e) {}
    try {
      var KE = function KeyboardEvent(type, init) {
        var ev = new NKE(type, init);
        if (init) {
          if (init.key != null) ev.__key = String(init.key);
          if (init.code != null) ev.__code = String(init.code);
          var kc = init.keyCode || init.which || 0;
          if (!kc && init.key != null) {
            var k = String(init.key);
            kc = REV[k] || (k.length === 1 ? (/[0-9]/.test(k) ? k.charCodeAt(0) : k.toUpperCase().charCodeAt(0)) : 0);
          }
          if (kc && !ev.keyCode) {
            try {
              Object.defineProperty(ev, 'keyCode', { configurable: true, get: function () { return kc; } });
              Object.defineProperty(ev, 'which', { configurable: true, get: function () { return kc; } });
            } catch (er) {}
          }
        }
        return ev;
      };
      KE.prototype = NKE.prototype;
      ['DOM_KEY_LOCATION_STANDARD', 'DOM_KEY_LOCATION_LEFT', 'DOM_KEY_LOCATION_RIGHT', 'DOM_KEY_LOCATION_NUMPAD'].forEach(function (c) { if (c in NKE) KE[c] = NKE[c]; });
      W.KeyboardEvent = KE;
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* 6. Vídeo: play() devolve Promise (Chromium 47 devolve undefined)    */
  /* ------------------------------------------------------------------ */
  (function () {
    var MP = W.HTMLMediaElement && W.HTMLMediaElement.prototype;
    if (!MP || !MP.play || MP.play.__compat) return;
    var nativePlay = MP.play;
    var play = function () {
      var el = this, r;
      try { r = nativePlay.apply(el, arguments); }
      catch (e) { return Promise.reject(e); }
      if (r && typeof r.then === 'function') return r;
      return new Promise(function (res, rej) {
        if (el.error) { var e0 = new Error(el.error.message || 'Falha ao reproduzir'); e0.name = 'NotSupportedError'; rej(e0); return; }
        if (!el.paused) { res(); return; }
        var feito = false;
        var limpar = function () { el.removeEventListener('play', ok); el.removeEventListener('playing', ok); el.removeEventListener('error', falha); };
        var ok = function () { if (feito) return; feito = true; limpar(); res(); };
        var falha = function () { if (feito) return; feito = true; limpar(); var e1 = new Error((el.error && el.error.message) || 'Falha ao reproduzir'); e1.name = 'NotSupportedError'; rej(e1); };
        el.addEventListener('play', ok);
        el.addEventListener('playing', ok);
        el.addEventListener('error', falha);
        setTimeout(function () { if (!el.paused) ok(); }, 0);
      });
    };
    play.__compat = true;
    MP.play = play;
  })();

  if (W.HTMLImageElement && !W.HTMLImageElement.prototype.decode) {
    W.HTMLImageElement.prototype.decode = function () {
      var img = this;
      return new Promise(function (res, rej) {
        if (img.complete && img.naturalWidth) { res(); return; }
        if (img.complete) { rej(new Error('EncodingError')); return; }
        img.addEventListener('load', function () { res(); });
        img.addEventListener('error', function () { rej(new Error('EncodingError')); });
      });
    };
  }

  /* ------------------------------------------------------------------ */
  /* 7. Elementos: métodos novos                                         */
  /* ------------------------------------------------------------------ */
  var EP = W.Element && W.Element.prototype;
  if (EP) {
    def(EP, 'toggleAttribute', function (n, force) {
      var has = this.hasAttribute(n);
      if (force === undefined) force = !has;
      if (force) { if (!has) this.setAttribute(n, ''); return true; }
      this.removeAttribute(n); return false;
    });
    def(EP, 'replaceChildren', function () {
      while (this.firstChild) this.removeChild(this.firstChild);
      for (var i = 0; i < arguments.length; i++) {
        var a = arguments[i];
        this.appendChild(typeof a === 'string' ? D.createTextNode(a) : a);
      }
    });
    def(EP, 'getAttributeNames', function () { var r = []; for (var i = 0; i < this.attributes.length; i++) r.push(this.attributes[i].name); return r; });
    def(EP, 'scrollTo', function (a, b) {
      if (a && typeof a === 'object') { if (a.left !== undefined) this.scrollLeft = a.left; if (a.top !== undefined) this.scrollTop = a.top; }
      else { this.scrollLeft = a || 0; this.scrollTop = b || 0; }
    });
    def(EP, 'scrollBy', function (a, b) {
      if (a && typeof a === 'object') { this.scrollLeft += a.left || 0; this.scrollTop += a.top || 0; }
      else { this.scrollLeft += a || 0; this.scrollTop += b || 0; }
    });
    var classList = W.DOMTokenList && W.DOMTokenList.prototype;
    def(classList, 'replace', function (a, b) {
      if (!this.contains(a)) return false;
      this.remove(a); this.add(b); return true;
    });
  }
  /* getBoundingClientRect().x / .y (o ClientRect antigo só tem top/left) */
  [W.ClientRect, W.DOMRect].forEach(function (C) {
    if (!C || !C.prototype || 'x' in C.prototype) return;
    try {
      Object.defineProperty(C.prototype, 'x', { configurable: true, get: function () { return this.left; } });
      Object.defineProperty(C.prototype, 'y', { configurable: true, get: function () { return this.top; } });
    } catch (e) {}
  });

  /* ------------------------------------------------------------------ */
  /* 8. CSS: variáveis, gap em flexbox e prefixos -webkit-               */
  /* ------------------------------------------------------------------ */
  var SUPORTA_VARS = !!(W.CSS && CSS.supports && (CSS.supports('--a', '0') || CSS.supports('(--a: 0)')));
  var SUPORTA_GAP = (function () {
    try {
      var f = D.createElement('div');
      f.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
      f.appendChild(D.createElement('div'));
      f.appendChild(D.createElement('div'));
      D.documentElement.appendChild(f);
      var ok = f.scrollHeight === 1;
      f.parentNode.removeChild(f);
      return ok;
    } catch (e) { return false; }
  })();
  W.__compatInfo = { vars: SUPORTA_VARS, gap: SUPORTA_GAP };
  if (SUPORTA_VARS && SUPORTA_GAP) return;

  var CSD = W.CSSStyleDeclaration && W.CSSStyleDeclaration.prototype;
  var varsInline = {};          /* variáveis definidas em document.documentElement.style */
  var varsResolvidas = {};
  var estilosGeridos = [];      /* <style> cuja CSS original guardamos */
  var tcDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');

  function semComentarios(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ''); }

  /* troca var(--x, alternativa) pelo valor resolvido */
  function trocarVars(texto, vars, prof) {
    prof = prof || 0;
    if (prof > 10 || texto.indexOf('var(') < 0) return texto;
    var out = '', i = 0, idx;
    while ((idx = texto.indexOf('var(', i)) !== -1) {
      var antes = idx > 0 ? texto.charAt(idx - 1) : '';
      if (/[\w-]/.test(antes)) { out += texto.slice(i, idx + 4); i = idx + 4; continue; }
      out += texto.slice(i, idx);
      var j = idx + 4, nivel = 1;
      while (j < texto.length && nivel > 0) {
        var ch = texto.charAt(j);
        if (ch === '(') nivel++; else if (ch === ')') nivel--;
        j++;
      }
      var dentro = texto.slice(idx + 4, j - 1);
      var virg = dentro.indexOf(',');
      var nome = (virg < 0 ? dentro : dentro.slice(0, virg)).trim();
      var alt = virg < 0 ? null : dentro.slice(virg + 1).trim();
      var val = Object.prototype.hasOwnProperty.call(vars, nome) && vars[nome] !== '' ? vars[nome] : alt;
      if (val == null) out += texto.slice(idx, j);
      else out += trocarVars(val, vars, prof + 1);
      i = j;
    }
    return out + texto.slice(i);
  }

  /* calc() dentro de calc() não é aceite pelo motor antigo: usa parênteses */
  function aplanarCalc(s) {
    if (s.indexOf('calc(') < 0) return s;
    var out = '', pilha = [], i = 0, n = s.length;
    while (i < n) {
      if (s.charAt(i) === 'c' && s.substr(i, 5) === 'calc(' && !/[\w-]/.test(i > 0 ? s.charAt(i - 1) : '')) {
        out += pilha.indexOf('calc') >= 0 ? '(' : 'calc(';
        pilha.push('calc'); i += 5; continue;
      }
      var ch = s.charAt(i);
      if (ch === '(') pilha.push('(');
      else if (ch === ')') pilha.pop();
      else if (ch === '}' || ch === ';') pilha = [];
      out += ch; i++;
    }
    return out;
  }

  function seletorNaRaiz(sel) {
    var partes = sel.split(',');
    for (var i = 0; i < partes.length; i++) {
      var s = partes[i].trim();
      if (!s) continue;
      try { if (D.documentElement.matches ? D.documentElement.matches(s) : D.documentElement.webkitMatchesSelector(s)) return true; } catch (e) {}
    }
    return false;
  }

  function calcularVars(extra) {
    var defs = {};
    var fontes = estilosGeridos.map(function (el) { return el.__cssOriginal || ''; });
    if (extra) fontes.push(extra);
    fontes.forEach(function (css) {
      css = semComentarios(css);
      var re = /([^{}]+)\{([^{}]*)\}/g, m;
      while ((m = re.exec(css))) {
        if (m[2].indexOf('--') < 0) continue;
        var sel = m[1].trim();
        /* só seletores que podem apontar para <html> (evita passos de @keyframes como "50%") */
        if (!/(^|,)\s*(:root|html|\*|\[)/i.test(sel) || !seletorNaRaiz(sel)) continue;
        m[2].split(';').forEach(function (d) {
          var k = d.indexOf(':');
          if (k < 0) return;
          var n = d.slice(0, k).trim();
          if (n.indexOf('--') !== 0) return;
          defs[n] = d.slice(k + 1).replace(/!important\s*$/, '').trim();
        });
      }
    });
    Object.keys(varsInline).forEach(function (n) { defs[n] = varsInline[n]; });
    var res = {};
    Object.keys(defs).forEach(function (n) { res[n] = trocarVars(defs[n], defs, 0); });
    return res;
  }

  /* divide declarações respeitando parênteses e aspas */
  function dividirDecl(corpo) {
    var out = [], ini = 0, nivel = 0, q = null;
    for (var i = 0; i < corpo.length; i++) {
      var ch = corpo.charAt(i);
      if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'") q = ch;
      else if (ch === '(') nivel++;
      else if (ch === ')') nivel--;
      else if (ch === ';' && nivel === 0) { out.push(corpo.slice(ini, i)); ini = i + 1; }
    }
    out.push(corpo.slice(ini));
    return out.map(function (d) {
      var k = d.indexOf(':');
      if (k < 0) return null;
      return { nome: d.slice(0, k).trim().toLowerCase(), valor: d.slice(k + 1).trim() };
    }).filter(function (d) { return d && d.nome; });
  }

  /* percorre as regras (inclui as que estão dentro de @media/@supports) */
  function percorrer(css, cb) {
    var n = css.length, i = 0, ini = 0, pilha = [];
    while (i < n) {
      var ch = css.charAt(i);
      if (ch === '"' || ch === "'") {
        var q = ch; i++;
        while (i < n && css.charAt(i) !== q) { if (css.charAt(i) === '\\') i++; i++; }
        i++; continue;
      }
      if (ch === '{') {
        var prel = css.slice(ini, i).trim();
        if (prel.charAt(0) === '@') {
          if (/^@(media|supports|document)/i.test(prel)) { pilha.push(prel); i++; ini = i; continue; }
          var nivel = 1, j = i + 1;
          while (j < n && nivel > 0) { var c2 = css.charAt(j); if (c2 === '{') nivel++; else if (c2 === '}') nivel--; j++; }
          i = j; ini = i; continue;
        }
        var fim = i + 1, q2 = null;
        while (fim < n) {
          var c3 = css.charAt(fim);
          if (q2) { if (c3 === '\\') fim++; else if (c3 === q2) q2 = null; }
          else if (c3 === '"' || c3 === "'") q2 = c3;
          else if (c3 === '}') break;
          fim++;
        }
        cb(prel, css.slice(i + 1, fim), pilha.slice());
        i = fim + 1; ini = i; continue;
      }
      if (ch === '}') { pilha.pop(); i++; ini = i; continue; }
      if (ch === ';') { ini = i + 1; }
      i++;
    }
  }

  function embrulhar(regra, pilha) {
    for (var i = pilha.length - 1; i >= 0; i--) regra = pilha[i] + '{' + regra + '}';
    return regra;
  }

  function ultimoComposto(sel) {
    var p = sel.trim().split(/\s*[>+~]\s*|\s+/);
    return p[p.length - 1];
  }

  function regrasDeGap(css) {
    var dir = {};          /* seletor -> {col, rev, wrap} */
    percorrer(css, function (sel, corpo) {
      if (corpo.indexOf('flex-') < 0) return;
      var ds = dividirDecl(corpo);
      sel.split(',').forEach(function (s) {
        s = s.trim();
        ds.forEach(function (d) {
          var info = dir[s] || (dir[s] = {});
          if (d.nome === 'flex-direction') { info.col = /column/.test(d.valor); info.rev = /reverse/.test(d.valor); }
          if (d.nome === 'flex-wrap') info.wrap = /wrap/.test(d.valor) && !/nowrap/.test(d.valor);
          if (d.nome === 'flex-flow') {
            if (/column/.test(d.valor)) info.col = true; else if (/row/.test(d.valor)) info.col = false;
            info.rev = /reverse/.test(d.valor);
            info.wrap = /(^|\s)wrap/.test(d.valor);
          }
        });
      });
    });
    var extra = [];
    percorrer(css, function (sel, corpo, pilha) {
      if (!/(^|[;\s])(row-|column-)?gap\s*:/.test(corpo)) return;
      var ds = dividirDecl(corpo), lin = null, col = null, local = {};
      ds.forEach(function (d) {
        var v = d.valor.replace(/\s*!important\s*$/, '');
        if (d.nome === 'gap' || d.nome === 'grid-gap') { var p = v.split(/\s+(?![^(]*\))/); lin = p[0]; col = p[1] || p[0]; }
        else if (d.nome === 'row-gap' || d.nome === 'grid-row-gap') lin = v;
        else if (d.nome === 'column-gap' || d.nome === 'grid-column-gap') col = v;
        else if (d.nome === 'flex-direction') { local.col = /column/.test(d.valor); local.rev = /reverse/.test(d.valor); }
        else if (d.nome === 'flex-wrap') local.wrap = /wrap/.test(d.valor) && !/nowrap/.test(d.valor);
      });
      if (lin === null && col === null) return;
      sel.split(',').forEach(function (s) {
        s = s.trim();
        if (!s) return;
        var info = {};
        var base = dir[ultimoComposto(s)] || {}, prop = dir[s] || {};
        ['col', 'rev', 'wrap'].forEach(function (k) {
          info[k] = local[k] !== undefined ? local[k] : (prop[k] !== undefined ? prop[k] : base[k]);
        });
        var r;
        if (info.wrap) {
          r = s + '>*{' + (col !== null ? 'margin-right:' + col + ';' : '') + (lin !== null ? 'margin-bottom:' + lin : '') + '}';
        } else if (info.col) {
          if (lin === null) return;
          r = s + '>*+*{' + (info.rev ? 'margin-bottom:' : 'margin-top:') + lin + '}';
        } else {
          if (col === null) return;
          r = s + '>*+*{' + (info.rev ? 'margin-right:' : 'margin-left:') + col + '}';
        }
        extra.push(embrulhar(r, pilha));
      });
    });
    return extra.join('\n');
  }

  /* inset: a b c d  ->  top/right/bottom/left (o motor antigo não conhece "inset") */
  function insetParaLados(valor) {
    var imp = /!important\s*$/.test(valor) ? ' !important' : '';
    var p = valor.replace(/!important\s*$/, '').trim().split(/\s+/);
    var t = p[0], r = p[1] || t, b = p[2] || t, l = p[3] || r;
    return 'top:' + t + imp + ';right:' + r + imp + ';bottom:' + b + imp + ';left:' + l + imp;
  }

  function prefixar(css) {
    css = css.replace(/([{;])\s*inset\s*:([^;}]*)/g, function (m, a, v) { return a + insetParaLados(v); });
    css = css.replace(/([{;])\s*filter\s*:([^;}]*)/g, '$1-webkit-filter:$2;filter:$2');
    css = css.replace(/([{;])\s*clip-path\s*:([^;}]*)/g, '$1-webkit-clip-path:$2;clip-path:$2');
    css = css.replace(/([{;])\s*mask-image\s*:([^;}]*)/g, '$1-webkit-mask-image:$2;mask-image:$2');
    css = css.replace(/([{;])\s*appearance\s*:([^;}]*)/g, '$1-webkit-appearance:$2;appearance:$2');
    css = css.replace(/([{;])\s*font-variant-numeric\s*:\s*tabular-nums/g, '$1-webkit-font-feature-settings:"tnum";font-feature-settings:"tnum";font-variant-numeric:tabular-nums');
    css = css.replace(/([{;])\s*position\s*:\s*sticky/g, '$1position:-webkit-sticky;position:sticky');
    return css;
  }

  function regrasPlaceholder(css) {
    var extra = [];
    percorrer(css, function (sel, corpo, pilha) {
      if (sel.indexOf('::placeholder') < 0) return;
      extra.push(embrulhar(sel.replace(/::placeholder/g, '::-webkit-input-placeholder') + '{' + corpo + '}', pilha));
    });
    return extra.join('\n');
  }

  /* repete depois das regras de gap as margens automáticas (alinhamentos) */
  function regrasMargemAuto(css) {
    var extra = [];
    percorrer(css, function (sel, corpo, pilha) {
      if (!/margin(-left|-right|-top|-bottom)?\s*:[^;]*auto/.test(corpo)) return;
      var ds = dividirDecl(corpo).filter(function (d) { return /^margin(-left|-right|-top|-bottom)?$/.test(d.nome) && /auto/.test(d.valor); });
      if (!ds.length) return;
      extra.push(embrulhar(sel + '{' + ds.map(function (d) { return d.nome + ':' + d.valor; }).join(';') + '}', pilha));
    });
    return extra.join('\n');
  }

  function processarCss(original) {
    var css = semComentarios(String(original || ''));
    if (!SUPORTA_VARS) {
      varsResolvidas = calcularVars(original);
      css = aplanarCalc(trocarVars(css, varsResolvidas, 0));
    }
    css = prefixar(css);
    var depois = regrasPlaceholder(css);
    if (!SUPORTA_GAP) {
      var gap = regrasDeGap(css);
      if (gap) {
        /* gap antes (filhos com margem própria vencem), margens auto depois */
        css = '/*compat-gap*/\n' + gap + '\n/*fim-compat-gap*/\n' + css + '\n' + regrasMargemAuto(css);
      }
    }
    return css + (depois ? '\n' + depois : '');
  }

  function gerir(el) {
    if (estilosGeridos.indexOf(el) < 0) estilosGeridos.push(el);
  }

  if (tcDesc && tcDesc.set) {
    Object.defineProperty(Node.prototype, 'textContent', {
      configurable: true, enumerable: tcDesc.enumerable,
      get: tcDesc.get,
      set: function (v) {
        if (this.nodeType === 1 && this.tagName === 'STYLE' && !this.__compatIgnorar) {
          this.__cssOriginal = v == null ? '' : String(v);
          gerir(this);
          tcDesc.set.call(this, processarCss(this.__cssOriginal));
          return;
        }
        tcDesc.set.call(this, v);
      }
    });
  }

  /* <style> criados de outras formas (innerHTML, appendChild de texto) */
  function adotarEstilo(el) {
    if (el.__compatIgnorar || el.__cssOriginal !== undefined) return;
    var txt = tcDesc.get.call(el);
    if (!txt || (txt.indexOf('var(') < 0 && !/(^|[;{\s])(row-|column-)?gap\s*:/.test(txt) && txt.indexOf('filter') < 0)) return;
    el.__cssOriginal = txt;
    gerir(el);
    tcDesc.set.call(el, processarCss(txt));
  }

  var refrescoAgendado = false;
  function refrescar() {
    if (refrescoAgendado) return;
    refrescoAgendado = true;
    setTimeout(function () {
      refrescoAgendado = false;
      if (SUPORTA_VARS) return;
      var novas = calcularVars();
      if (JSON.stringify(novas) === JSON.stringify(varsResolvidas)) return;
      estilosGeridos.forEach(function (el) {
        if (el.__cssOriginal !== undefined) tcDesc.set.call(el, processarCss(el.__cssOriginal));
      });
    }, 0);
  }
  W.__compatRefrescar = refrescar;

  if (!SUPORTA_VARS && CSD) {
    var setP = CSD.setProperty, getP = CSD.getPropertyValue, remP = CSD.removeProperty;
    CSD.setProperty = function (nome, valor) {
      if (typeof nome === 'string' && nome.indexOf('--') === 0) {
        if (!this.__vars) this.__vars = {};
        this.__vars[nome] = valor == null ? '' : String(valor).trim();
        if (this === D.documentElement.style) { varsInline[nome] = this.__vars[nome]; refrescar(); }
        return;
      }
      return setP.apply(this, arguments);
    };
    CSD.getPropertyValue = function (nome) {
      if (typeof nome === 'string' && nome.indexOf('--') === 0) {
        if (this.__vars && this.__vars[nome] !== undefined) return this.__vars[nome];
        return varsResolvidas[nome] !== undefined ? ' ' + varsResolvidas[nome] : '';
      }
      return getP.apply(this, arguments);
    };
    CSD.removeProperty = function (nome) {
      if (typeof nome === 'string' && nome.indexOf('--') === 0) {
        var antigo = this.__vars ? this.__vars[nome] : undefined;
        if (this.__vars) delete this.__vars[nome];
        if (this === D.documentElement.style) { delete varsInline[nome]; refrescar(); }
        return antigo || '';
      }
      return remP.apply(this, arguments);
    };
  }

  /* gap definido por JavaScript (el.style.gap = '8px') ou no atributo style */
  var estiloGap = null;
  var classesGap = {};
  var pendentes = [];
  function regraGap(cls, regra) {
    if (!estiloGap) {
      estiloGap = D.createElement('style');
      estiloGap.__compatIgnorar = true;
      estiloGap.id = 'compat-gap-inline';
      (D.head || D.documentElement).appendChild(estiloGap);
    }
    estiloGap.__compatIgnorar = true;
    tcDesc.set.call(estiloGap, tcDesc.get.call(estiloGap) + regra + '\n');
  }
  function classeGap(col, rev, wrap, lin, colg) {
    var chave = (wrap ? 'w' : col ? 'c' : 'r') + (rev ? 'v' : '') + '-' + lin + '-' + colg;
    var cls = 'cgap-' + chave.replace(/[^a-zA-Z0-9-]/g, '_');
    if (!classesGap[cls]) {
      classesGap[cls] = true;
      var r;
      if (wrap) r = '.' + cls + '>*{margin-right:' + colg + ';margin-bottom:' + lin + '}';
      else if (col) r = '.' + cls + '>*+*{' + (rev ? 'margin-bottom:' : 'margin-top:') + lin + '}';
      else r = '.' + cls + '>*+*{' + (rev ? 'margin-right:' : 'margin-left:') + colg + '}';
      regraGap(cls, r);
    }
    return cls;
  }
  function lerGapAtributo(txt) {
    var ds = dividirDecl(txt || ''), o = { lin: null, col: null };
    ds.forEach(function (d) {
      if (d.nome === 'gap') { var p = d.valor.split(/\s+/); o.lin = p[0]; o.col = p[1] || p[0]; }
      else if (d.nome === 'row-gap') o.lin = d.valor;
      else if (d.nome === 'column-gap') o.col = d.valor;
      else if (d.nome === 'flex-direction') { o.colDir = /column/.test(d.valor); o.rev = /reverse/.test(d.valor); }
      else if (d.nome === 'flex-wrap') o.wrap = /wrap/.test(d.valor) && !/nowrap/.test(d.valor);
    });
    return o;
  }
  function corrigirGapEl(el) {
    if (!el || el.nodeType !== 1) return;
    var st = el.style, g = null;
    if (st && (st.__gap !== undefined || st.__rowGap !== undefined || st.__columnGap !== undefined)) {
      var p = String(st.__gap || '').split(/\s+/);
      g = { lin: st.__rowGap || p[0] || null, col: st.__columnGap || p[1] || p[0] || null };
      g.colDir = /column/.test(st.flexDirection || '');
      g.rev = /reverse/.test(st.flexDirection || '');
      g.wrap = /^wrap/.test(st.flexWrap || '');
    } else {
      var at = el.getAttribute('style');
      if (!at || !/(^|[;\s])(row-|column-)?gap\s*:/.test(at)) return;
      g = lerGapAtributo(at);
    }
    if (!g || (g.lin === null && g.col === null)) return;
    var cls = classeGap(!!g.colDir, !!g.rev, !!g.wrap, g.lin || '0', g.col || '0');
    if (el.__cgap && el.__cgap !== cls) el.classList.remove(el.__cgap);
    el.__cgap = cls;
    el.classList.add(cls);
  }

  if (!SUPORTA_GAP && CSD) {
    ['gap', 'rowGap', 'columnGap'].forEach(function (p) {
      if (p in CSD) return;
      Object.defineProperty(CSD, p, {
        configurable: true, enumerable: true,
        get: function () { return this['__' + p] || ''; },
        set: function (v) { this['__' + p] = v == null ? '' : String(v); pendentes.push(this); agendarVarrer(); }
      });
    });
  }

  /* el.style.cssText = "...inset:0;...gap:18px" : o motor antigo descarta estas propriedades */
  var ctDesc = CSD && Object.getOwnPropertyDescriptor(CSD, 'cssText');
  if (ctDesc && ctDesc.set && ctDesc.configurable) {
    Object.defineProperty(CSD, 'cssText', {
      configurable: true, enumerable: ctDesc.enumerable,
      get: function () { return ctDesc.get.call(this); },
      set: function (v) {
        var txt = v == null ? '' : String(v), g = null;
        if (/(^|[;\s])inset\s*:/.test(txt)) {
          txt = dividirDecl(txt).map(function (d) { return d.nome === 'inset' ? insetParaLados(d.valor) : d.nome + ':' + d.valor; }).join(';');
        }
        if (!SUPORTA_GAP && /(^|[;\s])(row-|column-)?gap\s*:/.test(txt)) g = lerGapAtributo(txt);
        ctDesc.set.call(this, txt);
        if (g && (g.lin !== null || g.col !== null)) {
          this.__gap = undefined;
          this.__rowGap = g.lin || g.col;
          this.__columnGap = g.col || g.lin;
          pendentes.push(this);
          agendarVarrer();
        }
      }
    });
  }

  var varrerAgendado = false;
  function agendarVarrer() {
    if (varrerAgendado) return;
    varrerAgendado = true;
    setTimeout(function () {
      varrerAgendado = false;
      if (!pendentes.length) return;
      var restantes = pendentes;
      pendentes = [];
      var todos = D.querySelectorAll('*');
      for (var i = 0; i < todos.length && restantes.length; i++) {
        var k = restantes.indexOf(todos[i].style);
        if (k >= 0) { corrigirGapEl(todos[i]); restantes.splice(k, 1); }
      }
    }, 600);
  }

  function varrerArvore(no) {
    if (no.nodeType !== 1) return;
    if (no.tagName === 'STYLE') { adotarEstilo(no); return; }
    if (!SUPORTA_GAP) {
      corrigirGapEl(no);
      if (no.querySelectorAll) {
        var l = no.querySelectorAll('[style*="gap"]');
        for (var i = 0; i < l.length; i++) corrigirGapEl(l[i]);
        if (pendentes.length) {
          var todos = no.getElementsByTagName('*');
          for (var j = 0; j < todos.length && pendentes.length; j++) {
            var k = pendentes.indexOf(todos[j].style);
            if (k >= 0) { corrigirGapEl(todos[j]); pendentes.splice(k, 1); }
          }
          var k0 = pendentes.indexOf(no.style);
          if (k0 >= 0) pendentes.splice(k0, 1);
        }
      }
    }
  }

  if (W.MutationObserver) {
    var mo = new MutationObserver(function (lista) {
      for (var i = 0; i < lista.length; i++) {
        var m = lista[i];
        if (m.type === 'attributes') {
          if (m.target === D.documentElement) refrescar();
          else if (m.attributeName === 'style' && !SUPORTA_GAP) corrigirGapEl(m.target);
          continue;
        }
        for (var j = 0; j < m.addedNodes.length; j++) varrerArvore(m.addedNodes[j]);
      }
    });
    mo.observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-tamanho', 'data-negrito', 'data-contraste', 'data-foco-forte', 'data-espacado', 'data-legivel', 'data-destacar', 'style'] });
  }
})();
