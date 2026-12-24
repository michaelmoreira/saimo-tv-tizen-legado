// Transformações aplicadas aos arquivos do pacote oficial. São funções puras (texto entra,
// texto sai) para poderem ser testadas sem o código do Saimo TV: veja test/.

export const TAG_POLYFILLS = '<script src="./polyfills.js"></script>';
export const VERSAO_MINIMA_TIZEN = '3.0';

export function contar(texto, trecho) {
  let n = 0;
  for (let i = texto.indexOf(trecho); i >= 0; i = texto.indexOf(trecho, i + 1)) n++;
  return n;
}

export function compararVersoes(a, b) {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

// config.xml: o pacote oficial pede Tizen 5.5 (TVs de 2020 em diante). A TV recusa a instalação
// se a versão dela for menor, por isso baixamos para 3.0.
export function ajustarConfig(config) {
  const achados = config.match(/required_version="[^"]*"/g) || [];
  if (achados.length !== 1) throw new Error('config.xml: required_version não encontrado (ou repetido).');
  const antes = /required_version="([^"]*)"/.exec(config)[1];
  const texto = config.replace(/required_version="[^"]*"/, `required_version="${VERSAO_MINIMA_TIZEN}"`);
  return { texto, antes };
}

export function versaoDoConfig(config) {
  return (/<widget[^>]*\sversion="([^"]+)"/.exec(config) || [])[1] || null;
}

// index.html: carrega o polyfills.js logo antes do saimo-tv.js, com a mesma indentação.
// Respeita o fim de linha do arquivo (CRLF ou LF) e não duplica a tag.
export function incluirPolyfills(html) {
  if (html.includes(TAG_POLYFILLS)) return html;
  const fimDeLinha = html.includes('\r\n') ? '\r\n' : '\n';
  const linhas = html.split(fimDeLinha);
  const i = linhas.findIndex((l) => /<script[^>]*saimo-tv\.js/.test(l));
  if (i < 0) throw new Error('index.html: não achei o <script> do saimo-tv.js.');
  linhas.splice(i, 0, linhas[i].match(/^\s*/)[0] + TAG_POLYFILLS);
  return linhas.join(fimDeLinha);
}

// Confere a lista de correções: ids únicos, trocas presentes e "depende" só aponta para
// correções que vêm antes.
export function validarDefinicoes(patches) {
  const vistos = new Set();
  for (const p of patches) {
    if (!p.id || vistos.has(p.id)) throw new Error(`Lista de correções inválida: id repetido ou vazio (${p.id}).`);
    for (const d of p.depende || []) {
      if (!vistos.has(d)) throw new Error(`Lista de correções inválida: "${p.id}" depende de "${d}", que tem de vir antes.`);
    }
    if (!Array.isArray(p.trocas) || !p.trocas.length) throw new Error(`Lista de correções inválida: "${p.id}" sem trocas.`);
    for (const [procurar, substituir] of p.trocas) {
      // Senão a troca pareceria já aplicada, e seria saltada em silêncio.
      if (procurar.includes(substituir)) {
        throw new Error(`Lista de correções inválida: em "${p.id}", o texto novo já está dentro do trecho procurado.`);
      }
    }
    vistos.add(p.id);
  }
}

const resumir = (t) => JSON.stringify(t.length > 40 ? `${t.slice(0, 40)}…` : t);

// Aplica as correções ao saimo-tv.js.
//   - cada troca procura um trecho que tem de aparecer exatamente uma vez;
//   - uma troca cujo texto novo já está lá, sem o antigo, é considerada aplicada (pode rodar duas vezes);
//   - "requer": trechos que têm de existir, senão a correção é pulada;
//   - "depende": correções que têm de ter sido aplicadas antes, senão a correção é pulada.
// Sem "forcar", qualquer correção que não se encaixe é um erro. Com "forcar", ela é pulada
// por inteiro (nunca pela metade) e entra na lista "pulados".
export function aplicarPatches(texto, patches, forcar = false) {
  validarDefinicoes(patches);
  const aplicadas = new Set();
  const pulados = [];
  for (const p of patches) {
    let falhou = null;
    const semDependencia = (p.depende || []).filter((id) => !aplicadas.has(id));
    const semTrecho = (p.requer || []).filter((t) => !texto.includes(t));
    if (semDependencia.length) falhou = `depende de ${semDependencia.join(', ')}, que não foi aplicada`;
    else if (semTrecho.length) falhou = `não achei ${semTrecho.map(resumir).join(', ')}`;
    let novo = texto;
    if (!falhou) {
      for (const [procurar, substituir] of p.trocas) {
        // Já aplicada: o texto novo está lá e, fora dele, não sobra o trecho antigo.
        if (novo.includes(substituir) && !novo.split(substituir).join('\0').includes(procurar)) continue;
        const n = contar(novo, procurar);
        if (n !== 1) { falhou = `trecho ${resumir(procurar)} encontrado ${n} vez(es), esperado 1`; break; }
        novo = novo.replace(procurar, () => substituir);
      }
    }
    if (falhou) {
      if (!forcar) throw new Error(`A correção "${p.id}" não se encaixa neste saimo-tv.js: ${falhou}.`);
      pulados.push(`${p.id}: ${falhou}`);
      continue;
    }
    texto = novo;
    aplicadas.add(p.id);
  }
  return { texto, pulados, aplicadas: [...aplicadas] };
}
