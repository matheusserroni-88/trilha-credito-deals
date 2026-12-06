/* App instalável e offline: service worker, botão de instalar, aviso de versão nova e selo de offline.
   Fica desligado dentro do Claude. */
import { dentroDoClaude } from "./nativo.js";
import { toast } from "./ui.js";

export function iniciarPWA() {
  const off = () => { const b = document.getElementById("uOff"); if (b) b.hidden = navigator.onLine; };
  window.addEventListener("online", () => { off(); toast("Conexão de volta."); });
  window.addEventListener("offline", () => { off(); toast("Sem internet: a trilha continua funcionando. Links externos e a voz do Claude esperam a conexão."); });
  off();
  if (dentroDoClaude()) return;

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    let recarregando = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (recarregando) return; recarregando = true; location.reload(); });
    navigator.serviceWorker.register("sw.js").then(reg => {
      const avisar = w => toast("Há uma versão nova da trilha.", "Atualizar agora", () => w.postMessage("pular"), 0);
      if (reg.waiting && navigator.serviceWorker.controller) avisar(reg.waiting);
      reg.addEventListener("updatefound", () => { const w = reg.installing; if (w) w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) avisar(w); }); });
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
    }).catch(() => {});
  }

  const btn = document.getElementById("uInst"); let pedido = null;
  const instalado = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (btn && !instalado) {
    window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedido = e; btn.hidden = false; });
    window.addEventListener("appinstalled", () => { pedido = null; btn.hidden = true; toast("Trilha instalada. Abra pelo ícone, funciona offline."); });
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) btn.hidden = false;
    btn.onclick = async () => {
      if (pedido) { pedido.prompt(); try { await pedido.userChoice; } catch (e) {} pedido = null; btn.hidden = true; return; }
      toast(ios ? "No iPhone: toque em Compartilhar e depois em \"Adicionar à Tela de Início\"." : "No navegador: menu ⋮ e depois \"Instalar app\" ou \"Adicionar à tela inicial\".", null, null, 9000);
    };
  }
}
