// Instalação como app. No Android o navegador oferece a janela; no iPhone é a própria pessoa que adiciona à tela.
let pedidoNavegador = null;
const ouvintes = new Set(), avisar = () => ouvintes.forEach((f) => f());
export const noApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const quandoMudar = (f) => ouvintes.add(f);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedidoNavegador = e; avisar(); });
addEventListener('appinstalled', () => { pedidoNavegador = null; avisar(); });
// Devolve true se a janela do navegador abriu; false se é preciso mostrar o passo a passo
export async function instalar() {
  if (!pedidoNavegador) return false;
  const p = pedidoNavegador; pedidoNavegador = null;
  await p.prompt(); await p.userChoice.catch(() => {}); avisar();
  return true;
}
export const PASSOS = () => (iphone()
  ? ['Abra esta página no Safari.', 'Toque no botão Compartilhar, o quadrado com a seta para cima.', 'Escolha “Adicionar à Tela de Início” e confirme.']
  : ['Abra esta página no Chrome.', 'Toque nos três pontinhos, no canto de cima.', 'Escolha “Instalar app” ou “Adicionar à tela inicial”.']);
if ('serviceWorker' in navigator && isSecureContext) {
  navigator.serviceWorker.register('./sw.js', { scope: location.pathname }).then(() => navigator.serviceWorker.ready).then((r) => {
    const mandar = () => r.active?.postMessage({ guardar: [location.href, ...performance.getEntriesByType('resource').map((x) => x.name)] });
    if (document.readyState === 'complete') setTimeout(mandar, 1500); else addEventListener('load', () => setTimeout(mandar, 1500));
  }).catch((e) => console.warn('App sem modo offline:', e.message));
}
