import { criarLoja, Recusa } from './regras.js?v=20261229183500';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const reais = (c) => `R$\u00a0${(c / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
export const hora = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
export const fone = (f) => f.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
export const norm = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export class Falha extends Error { constructor(c, http) { super(c.mensagem || 'Não deu certo.'); this.dados = c; this.http = http; } }

// ---------- Loja de mentira: as mesmas regras do sistema, sem servidor ----------
const ouvintes = [], avisar = (e) => ouvintes.forEach((o) => o[e]?.());
const pronta = (async () => {
  const d = await (await fetch('../cardapio.json')).json(), CH = 'tbt-painel-demo';
  let salvo = null; try { salvo = JSON.parse(localStorage.getItem(CH)); if (salvo?.pedidos.some((p) => p.criado < Date.now() - 12 * 3_600_000)) salvo = null; } catch { /* começa do zero */ }
  const L = criarLoja({ catalogo: d, loja: { ...d.loja, prazoPadrao: d.loja.prazo, alertaDonoMs: 60_000, esperaClienteMs: 90_000 }, kits: d.kits, falta: salvo?.falta, aberta: salvo?.aberta, numero: salvo?.numero });
  const guardar = () => { try { localStorage.setItem(CH, JSON.stringify({ pedidos: L.pedidos, ...L.estado, falta: L.publico().falta })); } catch { /* navegação privada */ } };
  const sorte = (l) => l[Math.floor(Math.random() * l.length)];
  const exemplo = () => {
    const livres = d.produtos.filter((p) => !p.gelo && !p.casco && !L.publico().falta.includes(p.id)), itens = ['lata', 'salg', 'refri'].map((s) => sorte(livres.filter((p) => p.sec === s))).map((p, n) => ({ v: sorte(p.vars), q: n ? 1 + Math.floor(Math.random() * 2) : 1 }));
    const entrega = Math.random() < 0.7, bairro = sorte(Object.keys(d.loja.bairros)), pagamento = sorte(['dinheiro', 'pix', 'credito', 'debito']), total = itens.reduce((s, x) => s + x.v.preco * x.q, 0) + (entrega ? d.loja.bairros[bairro] : 0);
    return L.criar({ chave: `exemplo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`, nome: `${sorte(['Marina', 'Rafael', 'Bia', 'Thiago', 'Carla', 'Diego'])} (exemplo)`, fone: '34900000000', tipo: entrega ? 'entrega' : 'retirada', endereco: { rua: 'Rua de Exemplo', numero: '123', bairro, referencia: 'Portão azul' }, itens: itens.map((x) => ({ v: x.v.id, q: x.q })), totalVisto: total, pagamento, troco: pagamento === 'dinheiro' ? Math.ceil((total + 1) / 5000) * 5000 : null, maior18: true }).pedido;
  };
  if (salvo) L.pedidos.push(...salvo.pedidos); else {
    const [a, b] = [exemplo(), exemplo(), exemplo()], q = 'TBT';
    for (const p of [a, b]) L.acaoLoja(p.n, { acao: 'confirmar', minutos: 45, rev: p.rev, quem: q });
    a.itens.forEach((l, n) => L.acaoLoja(a.n, { acao: 'separar', item: n, v: l.v, separado: true })); L.acaoLoja(a.n, { acao: 'despachar', rev: a.rev, quem: q });
    L.acaoLoja(b.n, { acao: 'separar', item: 0, v: b.itens[0].v, separado: true });
  }
  guardar();
  setInterval(() => { if (L.vigiar().length) { guardar(); avisar('pedido'); } }, 2000);
  // Troca sugerida: o cliente de mentira aceita depois de alguns segundos
  const responder = (p) => setTimeout(() => { if (p.troca) { L.acaoCliente(p.token, { acao: 'troca', aceita: !!p.troca.nova, rev: p.rev }); guardar(); avisar('pedido'); } }, 6000);
  return { L, guardar, exemplo, responder };
})();
export async function api(caminho, corpo) {
  const { L, guardar, exemplo, responder } = await pronta, copia = (x) => structuredClone(x);
  try {
    if (caminho === '/api/cardapio') return copia(L.publico());
    if (caminho === '/api/loja/eu' || caminho === '/api/loja/entrar') return { nome: 'TBT', papel: 'dono', exemplos: true, chaveAviso: null };
    if (caminho === '/api/loja') return copia({ pedidos: L.pedidos, aberta: L.estado.aberta, agora: Date.now() });
    if (caminho === '/api/loja/exemplo') exemplo();
    else if (caminho === '/api/loja/aberta') L.estado.aberta = corpo.aberta;
    else if (caminho === '/api/loja/falta') L.marcarFalta(corpo.id, corpo.falta);
    else if (caminho.startsWith('/api/loja/pedidos/')) { const p = L.acaoLoja(caminho.split('/').at(-1), corpo); if (corpo.acao === 'propor') responder(p); guardar(); return copia(p); }
    guardar(); setTimeout(() => avisar(caminho.endsWith('exemplo') ? 'pedido' : 'vitrine')); return { ok: true };
  } catch (e) { if (e instanceof Recusa) throw new Falha({ erro: e.codigo, mensagem: e.message }, e.http); throw e; }
}
export function aoVivo(_, eventos, situacao = () => {}) { ouvintes.push(eventos); situacao(true); return () => {}; }
let some;
export function toast(t, tipo = '') {
  const e = $('#toast'); e.textContent = t; e.className = `ver ${tipo}`; clearTimeout(some); some = setTimeout(() => { e.className = ''; }, 3800);
}
