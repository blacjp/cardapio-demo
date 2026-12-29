// Ilustrações provisórias das embalagens (até a loja mandar as fotos). Formato por tipo, cor por marca/sabor.
import { FOTOS, DEITADA, COMBOS } from './fotos.js?v=202612291614';
const CORES = [
  [/heineken|sprite|mineiro|guaran|lim[aã]o|kiwi|ma[cç][aã] verde|uva verde|hortel|menta|invictus tradicional/i, '#15803d'], [/stella|crystal|corona|coronita/i, '#e8e4d8'], [/budweiser|brahma|coca-cola(?!.*zero)|red label|campari|dreher|morango|cereja|melancia|frutas vermelhas|red mix|kit kat|doritos|snickers|bacon/i, '#c81e2b'],
  [/skol|cheetos|fandangos|banan|maracuj|frutas amarelas|abacaxi|mel\b|gold|yellow|velho/i, '#eab308'], [/antarctica|petra|pepsi|red bull|ruffles|lays|azul|blueberry|zap|absolut|smirnoff|orloff|askov/i, '#1d4ed8'],
  [/zero|black|jack|preto|spaten|caracu|monster|power|meio amargo|old parr/i, '#1f2937'], [/uva|a[cç]a[ií]|roxas|senses/i, '#6d28d9'], [/amstel|laranja|fanta|aperol|p[êe]ssego|gatorade|manga|torcida|goiaba|tropical/i, '#ea580c'], [/imp[ée]rio|kaiser|original|eisenbahn|michelob|cacha|presidente|domus|whisky|licor|chocolate|caramelo|bis|sonho|baton|suflair|pa[cç]oquinha|toddynho|nikito|doce|amendoim/i, '#92500f'],
  [/pink|beijo|dentadura|tutti|fruit mix|halls|trident/i, '#db2777'], [/coco|leite|branco|laka|g[aá]s|t[ôo]nica|tradicional/i, '#5b8fb9'],
];
const cor = (n) => (CORES.find(([r]) => r.test(n)) || [0, '#475569'])[1];
const forma = (p) => {
  const n = p.nome, r = p.vars[0].rotulo;
  if (p.sec === 'combos') return 'combo';
  if (p.sec === 'lata' || p.sec === 'latao' || /\blata\b/i.test(n) || (p.sec === 'ultra' && !/long|shot/i.test(n)) || (p.sec === 'energ' && !/2L/.test(r)) || /ice (51|cabar)/i.test(n)) return p.sec === 'latao' || (p.sec === 'energ' && /473/.test(r)) ? 'latao' : 'lata';
  if (['long', 'litrinho', 'ultra', 'zero', 'ice'].includes(p.sec)) return 'long';
  if (p.sec === 'refri' || p.sec === 'agua' || p.sec === 'energ' || (p.sec === 'suco' && /prat/i.test(n))) return 'pet';
  if (p.sec === 'suco' || /leite$|toddynho/i.test(n)) return 'caixa';
  if (p.sec === 'vinho') return 'vinho';
  if (['whisky', 'vodka', 'gin', 'dest'].includes(p.sec)) return 'garrafa';
  if (/sabor/i.test(n) && p.sec === 'gelo') return 'copogelo';
  if (p.sec === 'gelo') return 'gelo';
  if (/copo|cup/i.test(n)) return 'copo';
  if (p.sec === 'carvao') return 'saco';
  if (p.sec === 'salg' || /skid|tang|bolacha|m&m|fini|amendoim|sal com/i.test(n)) return 'pacote';
  return 'barra';
};
const curto = (n) => {
  const t = n.replace(/^(Combo|Whisky|Suco|Del Valle|Barra Chocolate|Doce de?|Cachaça|Licor|Batata|Bolacha|Gelo sabor|Skol Beats|Água)\s+/i, '').split(' ');
  return (t[0].length < 4 && t[1] ? `${t[0]} ${t[1]}` : t[0]).toUpperCase().slice(0, 11);
};
const escuro = (c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 150; };
const F = {
  lata: ['M40 27q0-6 6-7h28q6 1 6 7v66q0 6-6 7H46q-6-1-6-7z', 40, 80, 62, 38],
  latao: ['M42 15q0-5 5-6h26q5 1 5 6v83q0 6-5 7H47q-5-1-5-7z', 42, 78, 58, 34],
  long: ['M53 10h14v20q0 9 5 15 5 6 5 14v41q0 6-6 6H49q-6 0-6-6V59q0-8 5-14 5-6 5-15z', 43, 77, 76, 32],
  pet: ['M53 10h14v9q0 6 6 12 6 7 6 15v53q0 7-7 7H48q-7 0-7-7V46q0-8 6-15 6-6 6-12z', 41, 79, 63, 36],
  garrafa: ['M54 8h12v25q0 5 7 8 8 4 8 12v47q0 6-6 6H45q-6 0-6-6V53q0-8 8-12 7-3 7-8z', 39, 81, 75, 40],
  vinho: ['M54 6h12v30q0 6 5 10 6 5 6 13v42q0 6-5 6H48q-5 0-5-6V59q0-8 6-13 5-4 5-10z', 43, 77, 78, 32],
  caixa: ['M40 24h40v80H40z', 40, 80, 64, 36],
  saco: ['M38 22q22-8 44 0l5 76q0 8-8 8H41q-8 0-8-8z', 34, 86, 66, 46],
  pacote: ['M35 16l5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4v88l-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4z', 35, 85, 60, 44],
  barra: ['M20 42q0-4 4-4h72q4 0 4 4v36q0 4-4 4H24q-4 0-4-4z', 20, 100, 60, 66],
  copo: ['M38 26h44l-6 76q0 4-4 4H48q-4 0-4-4z', 40, 80, 64, 32],
};
function peca(f, c, rotulo) {
  if (f === 'gelo' || f === 'copogelo') {
    const base = f === 'gelo' ? '#7cc4e8' : c, q = (x, y, r) => `<rect x="${x}" y="${y}" width="24" height="24" rx="6" fill="#fff" fill-opacity=".72" stroke="#fff" transform="rotate(${r} ${x + 12} ${y + 12})"/>`;
    const d = f === 'gelo' ? F.saco[0] : F.copo[0];
    return `<path d="${d}" fill="${base}"/>${q(43, 34, -12)}${q(58, 42, 14)}${q(46, 58, 8)}${q(60, 68, -10)}<path d="${d}" fill="url(#a-cil)"/>`;
  }
  const [d, x1, x2, y, larg] = F[f];
  const tinta = escuro(c) ? '#fff' : '#1a1a1a';
  const tam = Math.min(11, (larg / rotulo.length) * 1.36).toFixed(1);
  const faixa = f === 'barra' ? '' : `<rect x="${x1}" y="${y - 13}" width="${x2 - x1}" height="20" fill="${escuro(c) ? '#fff' : '#000'}" fill-opacity=".13"/>`;
  const extra = { lata: '<ellipse cx="60" cy="20.500" rx="15" ry="2.600" fill="#dfe3e8"/><rect x="45" y="98" width="30" height="3" rx="1.500" fill="#aab2bd"/>', latao: '<ellipse cx="60" cy="9.500" rx="14" ry="2.400" fill="#dfe3e8"/><rect x="46" y="103" width="28" height="3" rx="1.500" fill="#aab2bd"/>',
    long: '<rect x="51.500" y="7" width="17" height="6" rx="1.500" fill="#d8b45a"/>', pet: '<rect x="51.500" y="6" width="17" height="8" rx="2" fill="#fff" stroke="#cbd5e1"/>', garrafa: '<rect x="52" y="5" width="16" height="10" rx="2" fill="#111827"/>', vinho: '<rect x="52.500" y="4" width="15" height="18" rx="2" fill="#7f1d1d"/>',
    caixa: '<path d="M40 24l8-10h24l8 10z" fill="#fff" fill-opacity=".85"/><rect x="66" y="6" width="3" height="12" fill="#94a3b8"/>' }[f] || '';
  return `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#a-cil)"/>${faixa}${extra}<text x="60" y="${y}" text-anchor="middle" font-size="${tam}" font-weight="800" fill="${tinta}" letter-spacing="-.2">${rotulo.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
}
const comFoto = new Map(), semFoto = new Set();
// Se a foto não carregar, o desenho volta para o lugar.
if (typeof document !== 'undefined') document.addEventListener('error', (e) => { const id = e.target?.dataset?.foto; if (id && comFoto.has(id)) { semFoto.add(id); e.target.closest('svg').outerHTML = arte(comFoto.get(id)); } }, true);
// Fotos dos cards só baixam perto da tela; as já pedidas entram direto.
const pedidas = new Set();
const mostrar = (i) => { const s = i.dataset.src; pedidas.add(s); i.removeAttribute('data-src'); i.setAttribute('href', s); };
if (typeof document !== 'undefined') {
  const perto = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { perto.unobserve(e.target); e.target.querySelectorAll('image[data-src]').forEach(mostrar); } }, { rootMargin: '700px 0px' });
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) for (const i of n.querySelectorAll('image[data-src]')) { const c = i.closest('.card'); if (c) perto.observe(c); else mostrar(i); } }).observe(document.documentElement, { childList: true, subtree: true });
}
const imagem = (p, id, x, y, w, h, alinha) => { comFoto.set(p.id, p); return `<image data-foto="${p.id}" ${pedidas.has(`./fotos/${id}.webp`) ? 'href' : 'data-src'}="./fotos/${id}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${alinha}"/>`; };
export function arte(p) {
  const sombra = '<ellipse cx="60" cy="108" rx="26" ry="3.500" fill="#0f172a" fill-opacity=".16"/>';
  if (COMBOS[p.id] && !semFoto.has(p.id)) return `<svg class="arte" viewBox="0 0 120 116" aria-hidden="true">${sombra}<g transform="translate(38 42) scale(.62)">${peca('gelo', '#7cc4e8', '')}</g>${imagem(p, COMBOS[p.id], 10, 4, 74, 105, 'xMidYMax meet')}</svg>`;
  if (FOTOS.has(p.id) && !semFoto.has(p.id)) return `<svg class="arte" viewBox="0 0 120 116" aria-hidden="true">${DEITADA.has(p.id) ? sombra + imagem(p, p.id, 6, 16, 108, 92, 'xMidYMax meet') : sombra + (p.sec === 'lata' ? imagem(p, p.id, 8, 21, 104, 88, 'xMidYMax meet') : imagem(p, p.id, 8, 4, 104, 105, 'xMidYMax meet'))}</svg>`;
  const c = cor(p.nome), f = forma(p), r = curto(p.nome);
  const dentro = f === 'combo'
    ? `<g transform="translate(-20 0)">${peca('garrafa', c, r)}</g><g transform="translate(46 32) scale(.68)">${peca('pet', '#1f2937', 'ENERG.')}</g><g transform="translate(16 60) scale(.42)">${peca('gelo', c, '')}</g>`
    : peca(f, c, r);
  return `<svg class="arte" viewBox="0 0 120 116" aria-hidden="true" style="--tom:${c}"><ellipse cx="60" cy="107" rx="30" ry="4" fill="#0f172a" fill-opacity=".14"/>${dentro}</svg>`;
}
export const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="a-cil"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".2" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient></defs></svg>';
