/* Abas: cada seção da trilha é uma tela própria. No computador, menu lateral; no celular, barra de abas
   embaixo e "Mais" com todas as telas. A navegação usa o endereço (#cartoes, #contas...), então o voltar
   do navegador, os links internos e os atalhos do app instalado abrem a aba certa. */
import { ico } from "./icones.js";
import { abrirPainel, fecharPainel } from "./ui.js";
import { esc } from "./util.js";

export const ABAS = [
  { id: "hoje", nome: "Hoje", g: "Estudar", i: "sunrise", d: "O plano do dia em 40 minutos" },
  { id: "sp", nome: "Nível S&P", g: "Estudar", i: "gauge", d: "Entrevista na S&P: RH e parte técnica" },
  { id: "semana", nome: "Semana", g: "Estudar", i: "calendar-check", d: "Blocos, explicador e perguntas" },
  { id: "trilha", nome: "Trilha", g: "Estudar", i: "route", d: "As 20 semanas no mapa" },
  { id: "mapa", nome: "Mapa do crédito", g: "Estudar", i: "map", d: "Quem faz o quê e onde estão as vagas" },
  { id: "cartoes", nome: "Cartões", g: "Praticar", i: "layers", d: "Revisão espaçada, quiz e áudio" },
  { id: "contas", nome: "Contas", g: "Praticar", i: "calculator", d: "Problemas com números novos" },
  { id: "simulado", nome: "Simulado", g: "Praticar", i: "timer", d: "Entrevista com tempo, sem consulta" },
  { id: "sabatina", nome: "Sabatina", g: "Praticar", i: "messages-square", d: "O Claude pergunta, você responde" },
  { id: "ingles", nome: "Inglês", g: "Praticar", i: "languages", d: "Pergunta, vocabulário e frases" },
  { id: "ferramentas", nome: "Ferramentas", g: "Apoio", i: "sliders-horizontal", d: "Calculadoras e micro Excel" },
  { id: "erros", nome: "Caderno de erros", g: "Apoio", i: "notebook-pen", d: "O que você errou e a forma certa" },
  { id: "painel", nome: "Painel", g: "Apoio", i: "chart-column", d: "Onde você está forte e fraco" },
  { id: "materiais", nome: "Materiais", g: "Referência", i: "library", d: "Tudo gratuito, por fase" },
  { id: "smartfit", nome: "Smart Fit", g: "Referência", i: "dumbbell", d: "O caso que atravessa a trilha" },
  { id: "metodo", nome: "Método", g: "Referência", i: "compass", d: "As regras que fazem funcionar" },
  { id: "ajustes", nome: "Ajustes", g: "Referência", i: "settings", d: "Progresso, backup, lembrete e tema" }
];
let BARRA = ["hoje", "semana", "cartoes", "contas"];
const GRUPOS = [...new Set(ABAS.map(a => a.g))];
const aba = id => ABAS.find(a => a.id === id);
const valida = id => (aba(id) ? id : "hoje");

let atual = "", aoMudar = null, primeira = true;
const selos = {};
export const vistaAtual = () => atual;

const selo = id => `<span class="selo" data-selo="${id}"${selos[id] ? "" : " hidden"}>${esc(selos[id] || "")}</span>`;
const link = (a, cls) => `<a class="${cls}" href="#${a.id}" data-aba="${a.id}">${ico(a.i)}<span class="nm">${esc(a.nome)}</span>${selo(a.id)}</a>`;

export function iniciarAbas(cb) {
  aoMudar = cb;
  const lado = document.getElementById("ladoNav");
  if (lado) lado.innerHTML = GRUPOS.map(g => `<p class="rot">${esc(g)}</p>` + ABAS.filter(a => a.g === g).map(a => link(a, "ln")).join("")).join("");
  desenharBarra();
  window.addEventListener("hashchange", () => mostrar(location.hash.slice(1)));
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  mostrar(location.hash.slice(1));
}

/* barra de abas do celular: 4 atalhos e "Mais" */
function desenharBarra() {
  const barra = document.getElementById("abasBar"); if (!barra) return;
  barra.innerHTML = BARRA.map(id => link(aba(id), "ab")).join("") + `<button class="ab" type="button" id="abMais" aria-haspopup="dialog">${ico("layout-grid")}<span class="nm">Mais</span>${selo("mais")}</button>`;
  document.getElementById("abMais").onclick = abrirMais;
  if (atual) {
    barra.querySelectorAll("[data-aba]").forEach(a => { if (a.dataset.aba === atual) a.setAttribute("aria-current", "page"); });
    document.getElementById("abMais").classList.toggle("on", !BARRA.includes(atual));
  }
  marcarSelo("mais", "");
}
/* troca os atalhos da barra (a S&P entra no lugar de Contas enquanto o processo seletivo estiver ativo) */
export function definirBarra(ids) {
  const novo = ids.filter(id => aba(id)).slice(0, 4);
  if (novo.join() === BARRA.join()) return;
  BARRA = novo; desenharBarra();
}

/* vai para uma aba; se já estiver nela, volta ao topo */
export function ir(id) {
  id = valida(String(id || "").replace(/^#/, ""));
  if (location.hash.slice(1) !== id) location.hash = id;
  else mostrar(id);
}

function mostrar(pedido) {
  const id = valida(pedido), antes = atual;
  if (id !== atual) {
    document.querySelectorAll("main > .view").forEach(v => { v.hidden = v.id !== id; });
    atual = id; document.documentElement.dataset.vista = id;
    document.querySelectorAll("[data-aba]").forEach(a => { if (a.dataset.aba === id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const mais = document.getElementById("abMais"); if (mais) mais.classList.toggle("on", !BARRA.includes(id));
    const a = aba(id); document.title = id === "hoje" ? "Trilha de crédito, valuation e deals" : `${a.nome} · Trilha`;
    titulo(a);
  }
  window.scrollTo(0, 0);
  if (!primeira && id !== antes) { const h = document.querySelector(`#${id} h1`); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  primeira = false;
  if (aoMudar) aoMudar(id, antes);
}

/* no celular, o nome da aba aparece no topo quando o título grande sai da tela */
let fixo = true;
function titulo(a) {
  const t = document.getElementById("topoTit"); if (!t) return;
  t.textContent = a.id === "hoje" ? "Trilha" : a.nome;
  fixo = a.id === "hoje"; rolou();
}
function rolou() { const topo = document.getElementById("topo"); if (topo) topo.classList.toggle("com-tit", fixo || window.scrollY > 80); }
window.addEventListener("scroll", rolou, { passive: true });

/* número ou marcador ao lado do nome da aba (cartões vencidos, Mapa novo) */
export function marcarSelo(id, valor) {
  selos[id] = valor ? String(valor) : "";
  document.querySelectorAll(`[data-selo="${id}"]`).forEach(s => { s.textContent = selos[id]; s.hidden = !selos[id]; });
  const fora = ABAS.filter(a => !BARRA.includes(a.id) && selos[a.id]).length;
  document.querySelectorAll('[data-selo="mais"]').forEach(s => { s.textContent = "•"; s.hidden = !fora; });
}

function abrirMais() {
  const box = abrirPainel(GRUPOS.map(g => `<p class="rot">${esc(g)}</p><div class="mais-g">${ABAS.filter(a => a.g === g).map(a => `<a class="mais-it" href="#${a.id}" data-aba="${a.id}"${a.id === atual ? ' aria-current="page"' : ""}>${ico(a.i)}<span><b>${esc(a.nome)}</b><small>${esc(a.d)}</small></span>${selo(a.id)}</a>`).join("")}</div>`).join(""), { titulo: "Todas as abas", classe: "folha" });
  if (!box) return;
  box.querySelectorAll(".mais-it").forEach(x => x.addEventListener("click", e => { e.preventDefault(); const id = x.dataset.aba; fecharPainel(); ir(id); }));
}
