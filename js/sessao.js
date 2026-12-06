/* Sessão guiada: 10 minutos de cartões, 25 de bloco novo e 5 de caderno de erros, com contagem, tela acesa
   e aviso (bipe e vibração) na troca de etapa. A barra fica presa no pé da tela e cada etapa abre a aba dela. */
import { telaAcesa, bipe } from "./nativo.js";
import { toast } from "./ui.js";

const ETAPAS = [
  { n: "Revisão de cartões", m: 10, ir: "cartoes" },
  { n: "Bloco novo da semana", m: 25, ir: "semana" },
  { n: "Caderno de erros", m: 5, ir: "erros" }
];
let k = 0, fim = 0, resta = 0, pausado = false, tick = null, ctx = null;
const bar = () => document.getElementById("sessao");
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function iniciarSessao(c) {
  ctx = c; k = 0; pausado = false; resta = ETAPAS[0].m * 60; fim = Date.now() + resta * 1000;
  telaAcesa(true); clearInterval(tick); tick = setInterval(passo, 500); desenhar(); irPara();
  document.documentElement.classList.add("com-sessao");
}
/* cada etapa abre a aba dela */
function irPara() { if (ctx && ctx.ir) ctx.ir(ETAPAS[k].ir); }
function passo() {
  if (pausado) return;
  resta = Math.max(0, Math.round((fim - Date.now()) / 1000));
  const b = bar(), t = b && b.querySelector(".ss-t"); if (t) t.textContent = mmss(resta);
  if (b) b.style.setProperty("--sp", ((1 - resta / (ETAPAS[k].m * 60)) * 100).toFixed(1) + "%");
  if (resta <= 0) proxima(true);
}
function proxima(auto) {
  if (k >= ETAPAS.length - 1) return terminar(auto);
  k++; resta = ETAPAS[k].m * 60; fim = Date.now() + resta * 1000; pausado = false;
  if (auto) { bipe(); toast(`Hora de: ${ETAPAS[k].n}.`); }
  desenhar(); irPara();
}
function terminar(auto) {
  clearInterval(tick); tick = null; telaAcesa(false);
  if (auto) bipe();
  const b = bar(); if (b) { b.hidden = true; b.innerHTML = ""; }
  document.documentElement.classList.remove("com-sessao");
  if (ctx) { ctx.logAct(1); ctx.save(); ctx.refresh(); }
  toast(auto ? "Sessão concluída. Bom trabalho: marque os blocos feitos na semana." : "Sessão encerrada.");
}
function desenhar() {
  const b = bar(); if (!b) return; b.hidden = false;
  b.innerHTML = `<div class="ss-in"><span class="ss-e">${k + 1}/3 · ${ETAPAS[k].n}</span><span class="ss-t num">${mmss(resta)}</span>
   <button class="btn sm" data-a="p">${pausado ? "Continuar" : "Pausar"}</button><button class="btn sm" data-a="n">${k < ETAPAS.length - 1 ? "Próxima etapa" : "Concluir"}</button><button class="btn sm" data-a="x" aria-label="Encerrar a sessão">Encerrar</button></div>`;
  b.querySelector('[data-a="p"]').onclick = () => { if (pausado) { fim = Date.now() + resta * 1000; pausado = false; telaAcesa(true); } else { pausado = true; telaAcesa(false); } desenhar(); };
  b.querySelector('[data-a="n"]').onclick = () => proxima(false);
  b.querySelector('[data-a="x"]').onclick = () => terminar(false);
}
