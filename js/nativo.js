/* Recursos do próprio navegador para quando a página roda fora do Claude (GitHub Pages, app instalado):
   voz (speechSynthesis) e ditado (SpeechRecognition) com a mesma interface que a página usa com o Claude,
   tela acesa (Wake Lock) e o atalho para levar um pedido ao Claude. */

const L = l => { const x = String(l || "pt-BR").toLowerCase(); return x === "en" ? "en-US" : x === "pt" ? "pt-BR" : l; };

export function criarVoz() {
  const ss = window.speechSynthesis;
  if (!ss || typeof SpeechSynthesisUtterance === "undefined") return null;
  let lineCb = null, stateCb = null, run = null;
  try { ss.getVoices(); ss.onvoiceschanged = () => ss.getVoices(); } catch (e) {}
  const boas = /google|natural|premium|enhanced|neural|luciana|felipe|francisca|samantha|daniel|microsoft/i;
  function escolher(lang) {
    const alvo = L(lang).toLowerCase().replace("_", "-"), base = alvo.slice(0, 2), vs = ss.getVoices() || [];
    const mesma = vs.filter(v => v.lang && v.lang.toLowerCase().replace("_", "-") === alvo);
    const parecida = vs.filter(v => v.lang && v.lang.toLowerCase().startsWith(base));
    return mesma.find(v => boas.test(v.name)) || mesma[0] || parecida.find(v => boas.test(v.name)) || parecida[0] || null;
  }
  const estado = s => { try { if (stateCb) stateCb({ state: s }); } catch (e) {} };
  function falar(lines) {
    if (run) { const r = run; run = null; r.cancelado = true; ss.cancel(); r.reject({ code: "cancelled" }); }
    return new Promise((resolve, reject) => {
      const me = run = { cancelado: false, reject };
      let i = 0;
      const prox = () => {
        if (me.cancelado) return;
        if (i >= lines.length) { if (run === me) run = null; estado("idle"); resolve(); return; }
        const ln = lines[i++], u = new SpeechSynthesisUtterance(String(ln.text || "")), v = escolher(ln.language);
        u.lang = v ? v.lang : L(ln.language); if (v) u.voice = v; u.rate = 1.03;
        u.onstart = () => { estado("speaking"); if (ln.id && lineCb) { try { lineCb({ id: ln.id }); } catch (e) {} } };
        u.onend = () => prox();
        u.onerror = ev => { if (me.cancelado || ev.error === "interrupted" || ev.error === "canceled") return; if (run === me) run = null; estado("idle"); reject({ code: "tts_error", message: ev.error }); };
        ss.speak(u);
      };
      prox();
    });
  }
  return {
    nativo: true,
    speak(arg, opts) { const lines = Array.isArray(arg) ? arg : [{ text: String(arg), language: (opts && opts.language) || "pt-BR" }]; return falar(lines); },
    onLine(cb) { lineCb = cb; }, onState(cb) { stateCb = cb; },
    pause() { try { ss.pause(); } catch (e) {} estado("paused"); },
    resume() { try { ss.resume(); } catch (e) {} estado("speaking"); },
    stop() { const r = run; run = null; if (r) r.cancelado = true; try { ss.cancel(); } catch (e) {} estado("idle"); if (r) r.reject({ code: "cancelled" }); }
  };
}

export function criarDitado() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let rec = null, pcb = null, fcb = null, scb = null, lang = "pt-BR";
  const estado = s => { try { if (scb) scb({ state: s }); } catch (e) {} };
  return {
    nativo: true,
    lingua(l) { lang = L(l); },
    start() {
      return new Promise((resolve, reject) => {
        try { if (rec) rec.abort(); rec = new SR(); } catch (e) { reject({ code: "unsupported" }); return; }
        const r = rec; r.lang = lang; r.interimResults = true; r.continuous = true;
        let ok = false;
        r.onstart = () => { ok = true; estado("listening"); resolve(); };
        r.onresult = ev => { let fin = "", par = ""; for (let i = ev.resultIndex; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal) fin += x[0].transcript; else par += x[0].transcript; } if (par && pcb) pcb({ text: par }); if (fin && fcb) fcb({ text: fin.trim() }); };
        r.onerror = ev => { if (!ok) reject({ code: ev.error === "not-allowed" || ev.error === "service-not-allowed" ? "not_granted" : ev.error }); };
        r.onend = () => { if (rec === r) rec = null; estado("idle"); };
        try { r.start(); } catch (e) { reject({ code: "start_failed" }); }
      });
    },
    stop() { try { if (rec) rec.stop(); } catch (e) {} return Promise.resolve(); },
    onPartial(cb) { pcb = cb; }, onFinal(cb) { fcb = cb; }, onState(cb) { scb = cb; }
  };
}

/* tela acesa enquanto uma sessão roda; volta a pedir quando a aba volta a ficar visível */
let lock = null, querAceso = false;
export async function telaAcesa(on) {
  querAceso = on;
  try {
    if (on && "wakeLock" in navigator && !lock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); }
    if (!on && lock) { await lock.release(); lock = null; }
  } catch (e) { lock = null; }
}
document.addEventListener("visibilitychange", () => { if (querAceso && document.visibilityState === "visible") telaAcesa(true); });

/* leva um pedido para uma conversa nova no Claude: copia o texto e abre o claude.ai (com o texto já preenchido quando cabe no link) */
export async function abrirNoClaude(texto, btn) {
  let copiou = false;
  try { await navigator.clipboard.writeText(texto); copiou = true; } catch (e) {}
  const q = encodeURIComponent(texto), url = q.length < 7000 ? "https://claude.ai/new?q=" + q : "https://claude.ai/new";
  window.open(url, "_blank", "noopener");
  if (btn) { const o = btn.textContent; btn.textContent = copiou ? "Pedido copiado. Se não aparecer lá, cole" : "Abri o Claude. Copie o pedido abaixo"; setTimeout(() => { btn.textContent = o; }, 4000); }
  return copiou;
}

export const dentroDoClaude = () => !!(window.claude && window.claude.use);

/* bipe curto e vibração, para avisar troca de etapa */
let actx = null;
export function bipe() {
  try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.5);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.55);
  } catch (e) {}
}
