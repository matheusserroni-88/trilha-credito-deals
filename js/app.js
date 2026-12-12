/* App da trilha: estado, sincronização com a conta, abas, mapa, semana, cartões, sabatina, inglês, erros e glossário. */
import { $, $$, esc, today, addDays, fmt, parse, iso, shuffle } from "./util.js";
import { PHASES, MAT, EXTRA, WEEKS, CARDS, SF } from "./conteudo.js";
import { montarExplicador, ligarVoz, pararExplicador } from "./explicadores.js";
import { montarFerramentas, TOOLS_BY_WEEK, toolName, ligarPlanilhas } from "./ferramentas.js";
import { montarMapa, statusMapa } from "./ecossistema.js";
import { criarVoz, criarDitado, abrirNoClaude } from "./nativo.js";
import { montarContas, novoProblema, filtrarContas } from "./contas.js";
import { abrirQuiz } from "./quiz.js";
import { abrirAudio } from "./audio.js";
import { desenharPainel } from "./painel.js";
import { iniciarSessao } from "./sessao.js";
import { abrirBusca } from "./busca.js";
import { iniciarTema, imprimirSemana, imprimirFase, iniciarBackup, iniciarLembrete, abrirAtalhos, imprimir } from "./extras.js";
import { iniciarPWA } from "./pwa.js";
import { painelAberto, toast, festejar } from "./ui.js";
import { iniciarAbas, ir, vistaAtual, marcarSelo, definirBarra } from "./abas.js";
import { ico } from "./icones.js";
import { montarSimulado } from "./simulado.js";
import { GLOSS, FRASES } from "./glossario.js";
import { montarSP, pararSP, atualizarSP, estadoSP, diasAte } from "./sp.js";
import { SP_CARDS, SP_DATA, RH as SP_RH, TEC as SP_TEC } from "./sp_dados.js";

/* ---------- estado ---------- */
const KEY = "trilha-credito-deals-v1";
const blank = () => ({ v: 1, start: "2026-12-07", done: {}, wk: {}, cards: {}, errs: [], en: {}, custom: [], log: {}, sims: [], voc: {}, sheets: {}, ponte: "", contas: {}, quiz: { best: 0, hist: [] }, sp: { on: true, data: SP_DATA, feito: {}, etapas: {}, rh: {}, notas: "", pitch: {} }, updated: 0 });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); if (o && o.v === 1) S = Object.assign(blank(), o); } } catch (e) {}

let ref = null, writing = false, again = false, saveT = null, retried = false, store = "local";
function setStore(m) {
  const ch = m !== store; store = m; if (ch) drawMap();
  const t = { conta: "salvo na sua conta Claude, vale em qualquer aparelho", local: "salvo só neste navegador", lento: "a conta não respondeu ainda; salvando neste navegador", cheio: "o espaço da conta encheu; salvando neste navegador" }[m] || m;
  const el = $("#storeTxt"); if (el) el.textContent = t;
}
function save() { S.updated = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} clearTimeout(saveT); saveT = setTimeout(push, 1200); }
async function push() {
  if (!ref) return;
  if (writing) { again = true; return; }
  writing = true;
  try { await ref.set(JSON.parse(JSON.stringify(S))); retried = false; setStore("conta"); }
  catch (e) { const c = e && e.code; if (c === "unavailable" && !retried) { retried = true; setTimeout(push, 2500 + Math.random() * 2000); } else { ref = null; setStore(c === "quota_exceeded" ? "cheio" : "local"); } }
  writing = false;
  if (again) { again = false; push(); }
}
function logAct(n = 1) { const d = today(); S.log[d] = (S.log[d] || 0) + n; }

const NW = WEEKS.length;
const curWeek = () => { for (let n = 1; n <= NW; n++) if (!S.wk[n]) return n; return NW + 1; };
const cw = () => Math.min(NW, curWeek());
const FC = n => `var(--f${WEEKS[n - 1].p})`;
/* materiais de um bloco: chave, lista de chaves ou link interno (#secao) */
const mats = it => (Array.isArray(it[2]) ? it[2] : [it[2]]).filter(Boolean).map(k => k[0] === "#" ? { u: k, s: "Mapa do crédito", interno: true } : MAT[k]).filter(Boolean);
const matLinks = (it, cls) => { const ms = mats(it); return ms.map(m => `<a class="${cls}" href="${m.u}"${m.interno ? "" : ` target="_blank" rel="noopener"`}>${m.interno ? "Abrir o Mapa do crédito" : ms.length > 1 ? "Abrir: " + esc(m.s.split(/[,(]/)[0].trim()) : "Abrir material"}</a>`).join(""); };
let view = cw();
const tid = (n, k) => "w" + n + "d" + k;
const DAYN = { Seg: "segunda", Ter: "terça", Qua: "quarta", Qui: "quinta", Sex: "sexta" };
const doneCount = () => WEEKS.reduce((a, w) => a + w.d.filter((x, k) => S.done[tid(w.n, k)]).length, 0);
const feitosNa = n => WEEKS[n - 1].d.filter((x, k) => S.done[tid(n, k)]).length;

/* ---------- cartões ---------- */
const INT = [0, 1, 2, 4, 8, 16];
const allCards = () => CARDS.concat(SP_CARDS, S.custom || []);
/* cartões do Nível S&P: semana 0, liberados desde já; entram na revisão diária enquanto a chave estiver ligada */
const ehSP = c => !!c.sp || c.w === 0;
const spOn = () => !S.sp || S.sp.on !== false;
const rotC = c => ehSP(c) ? "Nível S&P" : "Semana " + c.w;
const rotW = w => +w === 0 ? "Nível S&P" : "Semana " + w;
const ordW = c => ehSP(c) ? cw() : c.w;
/* os 33 da S&P entram aos poucos: 9 vencem hoje, 9 amanhã e assim por diante, para não afogar a revisão */
function syncCards() {
  const w = cw(), t = today(); let k = 0;
  for (const c of allCards()) if (c.w <= w && !S.cards[c.id] && (spOn() || !ehSP(c))) S.cards[c.id] = { b: 1, due: c.sp ? addDays(t, Math.floor(k++ / 9)) : t, f: 0 };
}
function dueList() { const t = today(), on = spOn(); return allCards().filter(c => S.cards[c.id] && S.cards[c.id].due <= t && (on || !ehSP(c))).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b || ordW(a) - ordW(b)); }
let q = [], qi = 0, shown = false, requeued = new Set(), practice = false, baralho = "";
function startSession(p, deck) {
  practice = !!p; baralho = deck || "";
  if (deck === "sp") {
    const sp = allCards().filter(ehSP), t = today();
    for (const c of sp) if (!S.cards[c.id]) S.cards[c.id] = { b: 1, due: t, f: 0 };
    const venc = sp.filter(c => S.cards[c.id].due <= t).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b);
    practice = !venc.length; q = venc.length ? venc.slice(0, 20) : shuffle(sp).slice(0, 15);
  } else q = practice ? allCards().filter(c => c.w === cw() && !ehSP(c)) : dueList().slice(0, 20);
  qi = 0; shown = false; requeued = new Set(); renderCard(); $("#card").focus({ preventScroll: true });
}
function grade(ok) {
  const c = q[qi]; if (!c) return; const st = S.cards[c.id];
  if (st) {
    if (ok) { if (practice) {} else if (requeued.has(c.id) && st.b === 1) st.due = addDays(today(), 1); else { const was = st.b; st.b = Math.min(5, st.b + 1); st.due = addDays(today(), was === 5 ? 30 : INT[st.b]); } }
    else { st.f = (st.f || 0) + 1; if (!practice) { st.b = 1; st.due = addDays(today(), 1); } if (!requeued.has(c.id)) { requeued.add(c.id); q.push(c); } }
    logAct(); save();
  }
  qi++; shown = false; renderCard(); renderBoxes(); renderToday(); selos();
}
function wrong(id) { const st = S.cards[id]; if (st) { st.b = 1; st.due = addDays(today(), 1); st.f = (st.f || 0) + 1; } }

/* ---------- voz, ditado e Claude ---------- */
let sample, dict = null, listening = false, dTarget = null, tts = null;
function speak(text, language) { if (!tts || !text) return; tts.speak(text, { language }).catch(() => {}); }
function stopDict() { if (listening && dict) dict.stop().catch(() => {}); }
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".mic"); if (!b || !dict) return;
  if (listening) { dict.stop().catch(() => {}); return; }
  dTarget = document.getElementById(b.dataset.t);
  if (dict.lingua) dict.lingua(b.dataset.lang || "pt-BR");
  dict.start().catch(err => { if (err && err.code === "not_granted") document.documentElement.classList.remove("has-dict"); });
});
function setupDict() {
  const part = () => dTarget && document.querySelector(`.partial[data-for="${dTarget.id}"]`);
  dict.onPartial(({ text }) => { const p = part(); if (p) p.textContent = text; });
  dict.onFinal(({ text }) => { if (dTarget && text) { const v = dTarget.value; dTarget.value = (v && !/\s$/.test(v) ? v + " " : v) + text; const p = part(); if (p) p.textContent = ""; } });
  dict.onState(({ state }) => { listening = state === "listening"; $$(".mic").forEach(b => { const on = listening && dTarget && b.dataset.t === dTarget.id; b.textContent = on ? "Parar ditado" : "Ditar"; b.setAttribute("aria-pressed", on ? "true" : "false"); }); });
  document.documentElement.classList.add("has-dict");
}
const OFF = ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"];
function aiErr(e) {
  const c = e && e.code;
  if (OFF.includes(c)) { sample = null; renderAI(); return "O Claude não está disponível aqui."; }
  if (c === "cancelled") return "";
  if (c === "rate_limited") return e.reason === "usage_limit" ? "Você atingiu o limite de uso do Claude por agora. Tente mais tarde." : "Muitas chamadas seguidas. Espere um pouco e tente de novo.";
  if (c === "session_expired") return "Sua sessão expirou. Entre de novo e tente outra vez.";
  if (c === "refused") return "O Claude não respondeu a isso. Reformule.";
  if (c === "prompt_too_large") return "Ficou longo demais. Comece de novo.";
  return "Falhou agora. Tente de novo.";
}

/* ---------- mapa da trilha: uma linha de metrô, uma cor por fase ---------- */
const mapBox = $("#mapBox"), svg = $("#map");
function drawMap() {
  const W = mapBox.clientWidth; if (!W) return;
  const cols = W >= 820 ? 8 : 4, rows = Math.ceil(NW / cols), pad = W < 480 ? 36 : 46, sp = (W - 2 * pad) / (cols - 1), titles = sp >= 96;
  /* rótulo da estação: quebra em duas linhas quando não cabe entre as vizinhas */
  const rotulo = (t, x, y, an, cls) => {
    if (t.length * 6.9 <= sp - 14 || !t.includes(" ")) return `<text class="${cls}" x="${x}" y="${y}" text-anchor="${an}">${esc(t)}</text>`;
    const meio = t.length / 2, esp = [...t].map((ch, i) => ch === " " ? i : -1).filter(i => i > 0).sort((a, b) => Math.abs(a - meio) - Math.abs(b - meio))[0];
    return `<text class="${cls}" x="${x}" y="${y}" text-anchor="${an}"><tspan x="${x}">${esc(t.slice(0, esp))}</tspan><tspan x="${x}" dy="15">${esc(t.slice(esp + 1))}</tspan></text>`;
  };
  const br = Math.floor(16 / cols), ex = cols === 4 ? 30 : 0;
  const top = 50, gap = cols === 8 ? 124 : (titles ? 88 : 66), bottom = titles ? 60 : 40, H = top + gap * (rows - 1) + ex + bottom;
  if (Math.abs(mapBox.clientHeight - H) > 1) mapBox.style.height = H + "px";
  const cur = curWeek(), P = [];
  for (let i = 0; i < NW; i++) { const r = Math.floor(i / cols); let c = i % cols; if (r % 2) c = cols - 1 - c; P.push({ x: pad + c * sp, y: top + r * gap + (r >= br ? ex : 0), c }); }
  const ativo = n => !!S.wk[n] || n === cur;
  let s = "", ponte = null;
  for (let i = 0; i < NW - 1; i++) {
    const a = P[i], b = P[i + 1], n = i + 2, at = ativo(n) && ativo(n - 1), st = at ? ` style="stroke:${FC(n)}" stroke-width="6"` : "", cl = at ? "seg" : "seg sg-f";
    if (a.y === b.y) s += `<path class="${cl}"${st} d="M${a.x} ${a.y}H${b.x}"/>`;
    else { const o = a.c === 0 ? -28 : 28, xo = a.x + o, r = 12, d = o < 0 ? 1 : -1; s += `<path class="${cl}"${st} d="M${a.x} ${a.y}H${xo + d * r}Q${xo} ${a.y} ${xo} ${a.y + r}V${b.y - r}Q${xo} ${b.y} ${xo + d * r} ${b.y}H${b.x}"/>`; if (n === 17) ponte = { x: xo, y: (a.y + b.y) / 2, o }; }
  }
  PHASES.forEach(p => { const pt = P[p.weeks[0] - 1]; const an = pt.c === 0 ? "start" : (pt.c === cols - 1 ? "end" : "middle"), x = an === "start" ? pt.x - 14 : (an === "end" ? pt.x + 14 : pt.x); s += `<text class="t-ph" x="${x}" y="${pt.y - 26}" text-anchor="${an}" style="fill:var(--f${p.n})">Fase ${p.n} · ${esc(p.short)}</text>`; });
  if (ponte) { const lido = !!S.ponte, q2 = 10, an = ponte.o < 0 ? "start" : "end", tx = ponte.x + (ponte.o < 0 ? 17 : -17); s += `<g class="pt-m" data-mapa="1" tabindex="0" role="button" aria-label="Mapa do crédito, a ponte entre as semanas 16 e 17"><path d="M${ponte.x} ${ponte.y - q2}L${ponte.x + q2} ${ponte.y}L${ponte.x} ${ponte.y + q2}L${ponte.x - q2} ${ponte.y}Z" fill="${lido ? "var(--red)" : "var(--bg)"}" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/><text class="t-pm" x="${tx}" y="${ponte.y + 5}" text-anchor="${an}">Mapa do crédito</text></g>`; }
  P.forEach((pt, i) => {
    const n = i + 1, w = WEEKS[i], st = S.wk[n] ? "d" : (n === cur ? "c" : "f"), cor = FC(n);
    const fill = st === "d" ? cor : "var(--bg)", stroke = st === "d" ? cor : st === "c" ? "var(--red)" : "var(--gry)", numFill = st === "d" ? "var(--bg)" : st === "c" ? "var(--red)" : "var(--mut)";
    let g = `<g class="st" data-w="${n}" tabindex="0" role="button" aria-label="Semana ${n}: ${esc(w.t)}${st === "d" ? ", concluída" : st === "c" ? ", semana atual" : ""}">`;
    if (st === "c") g += `<circle class="pulse" cx="${pt.x}" cy="${pt.y}" r="14" style="stroke:var(--red)"/>`;
    g += `<circle class="o" cx="${pt.x}" cy="${pt.y}" r="14" fill="${fill}" stroke="${stroke}" stroke-width="${st === "c" ? 4 : st === "d" ? 3 : 2.5}"/>`;
    g += `<text class="sn" x="${pt.x}" y="${pt.y}" text-anchor="middle" dominant-baseline="central" style="fill:${numFill}">${n}</text>`;
    if (titles) { const an = pt.c === 0 ? "start" : (pt.c === cols - 1 ? "end" : "middle"), x = an === "start" ? pt.x - 14 : (an === "end" ? pt.x + 14 : pt.x); g += rotulo(w.s, x, pt.y + 35, an, "t-st" + (st === "f" ? " f" : "")); }
    s += g + "</g>";
  });
  svg.innerHTML = s;
  $("#mapCap").innerHTML = cur > NW ? "<b>Trilha concluída.</b> Revise pelos cartões e pelo simulado, e use o caderno de erros para escolher o que aprofundar." : `<b>Você está na semana ${cur}: ${esc(WEEKS[cur - 1].t)}.</b> O losango entre a 16 e a 17 é o Mapa do crédito. Progresso ${store === "conta" ? "salvo na sua conta" : "salvo neste navegador"}.`;
}
const irMapa = () => ir("mapa");
svg.addEventListener("click", e => { if (e.target.closest(".pt-m")) { irMapa(); return; } const g = e.target.closest(".st"); if (g) openWeek(+g.dataset.w); });
svg.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { if (e.target.closest(".pt-m")) { e.preventDefault(); irMapa(); return; } const g = e.target.closest(".st"); if (g) { e.preventDefault(); openWeek(+g.dataset.w); } } });
const mapRO = new ResizeObserver(() => drawMap()); mapRO.observe(mapBox);
function openWeek(n) { view = n; renderWeek(); ir("semana"); }

/* ---------- topo, hoje e constância ---------- */
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
function renderHeader() {
  const cur = curWeek(), d = doneCount(), p = (d / (NW * 5) * 100).toFixed(1) + "%";
  $$(".js-cur").forEach(e => { e.textContent = cur > NW ? String(NW) : cur; });
  $$(".js-of").forEach(e => { e.textContent = cur > NW ? `de ${NW}, concluída` : `de ${NW}`; });
  $$(".js-prog").forEach(e => e.style.setProperty("--p", p));
  $$(".lado-prog").forEach(e => { e.title = `${d} de ${NW * 5} blocos feitos. Ver a trilha toda`; });
  const agora = new Date(), h = agora.getHours();
  $("#hojeData").textContent = `${DIAS[agora.getDay()]}, ${agora.getDate()} de ${MESES[agora.getMonth()]}`;
  $("#hojeTit").innerHTML = (h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite") + "<em>.</em>";
  if (cur > NW) $("#hojeSub").textContent = "Trilha concluída. Agora é manter: cartões, contas e simulado.";
  else { const w = WEEKS[cur - 1], ph = PHASES[w.p - 1], f = feitosNa(cur); $("#hojeSub").textContent = `Semana ${cur} de ${NW} · Fase ${ph.n}: ${ph.name}. ${f >= 5 ? "Todos os blocos feitos: falta concluir a semana." : `Faltam ${5 - f} ${5 - f === 1 ? "bloco" : "blocos"} para fechar a semana.`}`; }
  renderAnel(cur); renderMini(cur, d);
}
function arco(a0, a1, r) { const pt = a => [(100 + r * Math.cos(a)).toFixed(2), (100 + r * Math.sin(a)).toFixed(2)], [x0, y0] = pt(a0), [x1, y1] = pt(a1); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`; }
function renderAnel(cur) {
  const el = $("#hojeAnel"), fim = cur > NW, n = fim ? NW : cur, cor = FC(n), gap = .2;
  const st = WEEKS[n - 1].d.map((x, k) => fim || !!S.done[tid(n, k)]), prox = st.indexOf(false), feitos = st.filter(Boolean).length;
  const segs = st.map((ok, k) => { const a0 = -Math.PI / 2 + k * 2 * Math.PI / 5 + gap / 2, a1 = a0 + 2 * Math.PI / 5 - gap; return `<path class="a-seg" d="${arco(a0, a1, 84)}" style="stroke:${ok ? cor : k === prox ? "var(--red)" : "var(--line-2)"}${!ok && k === prox ? ";opacity:.45" : ""}"/>`; }).join("");
  el.innerHTML = `<svg viewBox="0 0 200 200">${segs}</svg><div class="a-c"><span class="a-n num">${fim ? NW : feitos}<small>/${fim ? NW : 5}</small></span><span class="rot">${fim ? "semanas" : "blocos da semana"}</span></div>`;
}
function renderMini(cur, d) {
  const dot = n => `<i class="mt-d${S.wk[n] ? " d" : n === cur ? " c" : ""}" style="--fc:${FC(n)}" title="Semana ${n}"></i>`;
  const grupos = PHASES.map(p => `${p.n === 5 ? `<i class="mt-p${S.ponte ? " d" : ""}" title="Mapa do crédito"></i>` : ""}<span class="mt-f">${p.weeks.map(dot).join("")}</span>`).join("");
  const pct = Math.round(d / (NW * 5) * 100);
  $("#miniTrilha").innerHTML = `<div class="mt-top"><p class="rot">Sua trilha</p>${ico("arrow-right")}</div><p class="mt-l">${cur > NW ? "Concluída" : `Semana ${cur}`}<small>de ${NW} · ${pct}% dos blocos</small></p><div class="mt-dots">${grupos}</div>`;
}
/* faixa da entrevista na S&P no topo do Hoje; some uma semana depois da data */
function renderSPHoje() {
  const el = $("#hojeSP"); if (!el) return;
  const sp = estadoSP(S), n = diasAte(sp.data);
  if (n < -7) { el.hidden = true; return; }
  const quando = n > 1 ? `em ${n} dias` : n === 1 ? "amanhã" : n === 0 ? "hoje" : `foi em ${fmt(sp.data)}`;
  el.hidden = false;
  el.innerHTML = `${ico("gauge")}<span><b>Entrevista na S&P ${quando}</b><small>${n >= 0 ? "Conversa com o RH. Pitch, histórias, perguntas e o plano até lá no Nível S&P." : "Anote como foi e siga para a parte técnica do Nível S&P."}</small></span>${ico("arrow-right", "seta")}`;
}
/* enquanto o processo estiver ativo, a S&P ganha um atalho na barra do celular */
function barra() { definirBarra(diasAte(estadoSP(S).data) >= -30 ? ["hoje", "sp", "semana", "cartoes"] : ["hoje", "semana", "cartoes", "contas"]); }
function renderToday() {
  renderSPHoje();
  const due = dueList().length, m20 = Math.min(due, 20);
  $("#tRev").innerHTML = due ? `<b class="tr-n num">${m20}</b>${m20 === 1 ? "cartão vence" : "cartões vencem"} hoje${due > 20 ? ` (há ${due} pendentes; o resto fica para amanhã)` : ""}.` : "Nenhum cartão vence hoje. Se sobrar tempo, pratique os da semana.";
  $("#tRev").closest(".passo").classList.toggle("feito", !due);
  const box = $("#tNext"), n = curWeek();
  const hojeFeito = Object.values(S.done).some(d => d === today());
  box.closest(".passo").classList.toggle("feito", hojeFeito);
  if (n > NW) box.innerHTML = "<p>Trilha concluída. Siga com os cartões e o simulado, e anote no caderno de erros o que ainda trava.</p>";
  else {
    const w = WEEKS[n - 1], i = w.d.findIndex((x, k) => !S.done[tid(n, k)]);
    if (i < 0) { box.innerHTML = `<p>Todos os blocos da semana ${n} estão feitos. Responda às perguntas da semana sem olhar e conclua.</p><div class="wbtns"><button class="btn pri" id="tFin">Concluir a semana ${n}</button><a class="btn" href="#semana">Ver as perguntas</a></div>`; $("#tFin").onclick = () => finishWeek(n); }
    else {
      const it = w.d[i], ponte = n === 17 && !S.ponte;
      box.innerHTML = `<p class="lbl">Semana ${n}, bloco de ${DAYN[it[0]]}</p>${ponte ? `<p class="festa"><b>Antes da fase 5:</b> leia o <a href="#mapa">Mapa do crédito</a>.</p>` : ""}<p class="tnext">${esc(it[1])}</p><div class="wbtns">${matLinks(it, "btn")}<button class="btn pri" id="tDone">${ico("check")}Marcar como feito</button></div>`;
      $("#tDone").onclick = () => { S.done[tid(n, i)] = today(); logAct(); save(); renderAll(); const f = 5 - feitosNa(n); toast(f ? `Bloco feito. ${f === 1 ? "Falta 1" : `Faltam ${f}`} na semana ${n}.` : `Os 5 blocos da semana ${n} estão feitos. Responda às perguntas e conclua.`); };
    }
  }
  renderHeat();
}
function renderHeat() {
  const t = today(), td = parse(t), dow = (td.getDay() + 6) % 7, start = addDays(t, -dow - 15 * 7);
  let cells = "";
  for (let k = 0; k < 16 * 7; k++) {
    const d = addDays(start, k), v = S.log[d] || 0, fut = d > t, lv = fut ? "fu" : v === 0 ? "l0" : v < 3 ? "l1" : v < 6 ? "l2" : "l3";
    cells += `<i class="${lv}${d === t ? " hj" : ""}" title="${fmt(d)}: ${v} ${v === 1 ? "atividade" : "atividades"}"></i>`;
  }
  let streak = 0, d = S.log[t] ? t : addDays(t, -1);
  while (S.log[d]) { streak++; d = addDays(d, -1); }
  let last28 = 0; for (let k = 0; k < 28; k++) if (S.log[addDays(t, -k)]) last28++;
  $("#constancia").innerHTML = `<div><p class="rot">Constância</p><p class="ct-n"><b class="num">${streak}</b><span>${streak === 1 ? "dia seguido" : "dias seguidos"}</span></p><p class="lbl">Nas últimas 4 semanas, ${last28} de 28 dias com estudo. Cada quadrado é um dia; quanto mais forte, mais atividades.</p></div><div class="heat" role="img" aria-label="Dias de estudo nas últimas 16 semanas">${cells}</div>`;
  $$(".js-fogo").forEach(e => { e.hidden = !streak; e.innerHTML = `${ico("flame")}${streak}`; e.title = `${streak} ${streak === 1 ? "dia seguido" : "dias seguidos"} com estudo`; });
}
function finishWeek(n) {
  S.wk[n] = today(); syncCards(); view = cw(); if (qi >= q.length) q = []; logAct(); save(); renderAll();
  festejar();
  toast(n >= NW ? "Trilha concluída. Vinte semanas: agora é manter com cartões e simulado." : `Semana ${n} concluída. Os cartões da semana ${n + 1} foram liberados.`);
}

/* ---------- semana ---------- */
function weekRange(n) { const a = addDays(S.start, (n - 1) * 7), b = addDays(a, 4); return { a, b, txt: fmt(a) + " a " + fmt(b) }; }
function isFesta(n) { const a = addDays(S.start, (n - 1) * 7); for (let k = 0; k < 7; k++) { const d = addDays(a, k).slice(5); if (d === "12-24" || d === "12-25" || d === "12-31" || d === "01-01") return true; } return false; }
let xpWeek = 0, wkParte = "", wkParteDe = 0;
/* no celular e em telas médias, a semana se divide em Explicador, Blocos e Perguntas */
function renderPartes(n, f) {
  if (wkParteDe !== n) { wkParteDe = n; wkParte = f ? "blocos" : "xp"; }
  const ps = [["xp", "Explicador", ""], ["blocos", "Blocos", `${f}/5`], ["perguntas", "Perguntas", String(WEEKS[n - 1].q.length)]];
  $("#wkPartes").innerHTML = ps.map(([k, l, c]) => `<button class="btn" type="button" data-wp="${k}" aria-pressed="${k === wkParte}">${l}${c ? `<span class="n">${c}</span>` : ""}</button>`).join("");
  $("#semana").dataset.parte = wkParte;
}
$("#wkPartes").addEventListener("click", e => { const b = e.target.closest("[data-wp]"); if (!b) return; wkParte = b.dataset.wp; if (wkParte !== "xp") pararExplicador(); renderPartes(view, feitosNa(view)); });
function renderSeletor() {
  const cur = curWeek(), sel = $("#wSel");
  sel.innerHTML = WEEKS.map(w => `${[5, 9, 13].includes(w.n) ? `<span class="ws-sep"></span>` : ""}${w.n === 17 ? `<button class="ws-p${S.ponte ? " d" : ""}" type="button" data-mapa aria-label="Mapa do crédito, a ponte antes da semana 17" title="Mapa do crédito"></button>` : ""}<button class="ws${S.wk[w.n] ? " d" : ""}${w.n === cur ? " c" : ""}" type="button" data-w="${w.n}" style="--fc:${FC(w.n)}" aria-label="Semana ${w.n}: ${esc(w.t)}"${w.n === view ? ' aria-current="true"' : ""}>${w.n}</button>`).join("");
  const at = sel.querySelector('[aria-current="true"]'); if (at && sel.clientWidth) sel.scrollLeft = at.offsetLeft - sel.clientWidth / 2 + at.offsetWidth / 2;
}
$("#wSel").addEventListener("click", e => { if (e.target.closest("[data-mapa]")) { irMapa(); return; } const b = e.target.closest("[data-w]"); if (b) { view = +b.dataset.w; renderWeek(); } });
function renderWeek() {
  const n = view, w = WEEKS[n - 1], cur = curWeek(), ph = PHASES[w.p - 1], r = weekRange(n), tools = TOOLS_BY_WEEK[n] || [], f = feitosNa(n);
  const status = S.wk[n] ? `<span class="pill ok">${ico("check")}Concluída em ${fmt(S.wk[n])}</span>` : n === cur ? `<span class="pill on">Semana atual</span>` : n > cur ? `<span class="pill">Ainda não começou</span>` : "";
  const hd = $("#wkHead"); hd.style.setProperty("--fc", FC(n));
  hd.innerHTML = `<div class="wn num" aria-hidden="true">${n}</div><div class="wk-cab"><p class="rot">Semana ${n} · Fase ${ph.n}: ${esc(ph.name)}</p><h1>${esc(w.t)}</h1></div><div class="wk-corpo"><p class="goal">${esc(w.g)}</p><p class="meta"><span class="pill">${r.txt}</span>${status}<span class="pill">${f} de 5 blocos</span></p>${isFesta(n) && !S.wk[n] ? `<p class="festa"><b>Semana de festas.</b> Se não der para tudo, faça só os cartões e o bloco de segunda; a trilha espera.</p>` : ""}${n === 17 && !S.ponte ? `<p class="festa"><b>Antes desta fase:</b> leia o <a href="#mapa">Mapa do crédito</a>, a ponte entre a semana 16 e a 17.</p>` : ""}</div>`;
  renderSeletor(); renderPartes(n, f);
  if (xpWeek !== n) { xpWeek = n; montarExplicador($("#xpBox"), n, () => { logAct(); save(); renderHeat(); }); }
  let h = `<div class="days"><div class="days-cab"><h2 class="h3">Os 5 blocos</h2><span class="lbl">${f} de 5 feitos</span></div>`;
  w.d.forEach((it, k) => { const id = tid(n, k), dn = !!S.done[id]; h += `<div class="day${dn ? " done" : ""}"><div class="dl">${it[0]}</div><div class="dt">${esc(it[1])}</div><div class="act">${matLinks(it, "mlink")}<input type="checkbox" id="cb-${id}" data-id="${id}" ${dn ? "checked" : ""} aria-label="${it[0]} feito"></div></div>`; });
  h += `</div><div class="qs"><b>Antes de concluir, responda sem olhar</b><ol>${w.q.map(x => `<li>${esc(x)}</li>`).join("")}</ol><p class="wen"><span class="rot">Inglês da semana</span><br><q lang="en">${esc(w.en)}</q></p></div>`;
  h += `<div class="wkb">`;
  if (S.wk[n]) h += `<button class="btn" id="wReopen">${ico("rotate-ccw")}Reabrir a semana</button>`; else if (n === cur) h += `<button class="btn pri" id="wFin">${ico("circle-check")}Concluir a semana ${n}</button>`;
  h += `${tools.map(t => `<button class="btn" data-tool="${t}">${ico("sliders-horizontal")}${esc(toolName(t))}</button>`).join("")}<button class="btn" id="wPrint">${ico("printer")}Imprimir a folha</button><button class="btn" id="wPrev" ${n === 1 ? "disabled" : ""}>${ico("chevron-left")}Anterior</button><button class="btn" id="wNext" ${n === NW ? "disabled" : ""}>Próxima${ico("chevron-right")}</button>`;
  $("#wkBody").innerHTML = h + `</div>`;
  $$("#wkBody input[type=checkbox]").forEach(cb => cb.onchange = () => { const id = cb.dataset.id; if (cb.checked) { S.done[id] = today(); logAct(); } else delete S.done[id]; save(); renderAll(); });
  const topo = () => window.scrollTo(0, 0);
  $("#wPrev").onclick = () => { if (view > 1) { view--; renderWeek(); topo(); } };
  $("#wNext").onclick = () => { if (view < NW) { view++; renderWeek(); topo(); } };
  $("#wPrint").onclick = () => imprimirSemana(view, CTX);
  $$("#wkBody [data-tool]").forEach(b => b.onclick = () => CTX.ferramenta(b.dataset.tool));
  const fi = $("#wFin"); if (fi) fi.onclick = () => finishWeek(n);
  const ro = $("#wReopen"); if (ro) ro.onclick = () => { delete S.wk[n]; view = n; save(); renderAll(); };
}

/* ---------- cartões: tela ---------- */
function renderBoxes() {
  const act = allCards().filter(c => S.cards[c.id]), cnt = [0, 0, 0, 0, 0, 0]; act.forEach(c => cnt[S.cards[c.id].b]++);
  const mx = Math.max(1, ...cnt.slice(1)), lab = ["", "Caixa 1: 1 dia", "Caixa 2: 2 dias", "Caixa 3: 4 dias", "Caixa 4: 8 dias", "Caixa 5: 16+ dias"];
  $("#boxes").innerHTML = [1, 2, 3, 4, 5].map(b => `<div class="row"><span>${lab[b]}</span><div class="bar"><i style="width:${(cnt[b] / mx * 100).toFixed(1)}%"></i></div><span class="n">${cnt[b]}</span></div>`).join("");
  const nc = (S.custom || []).length;
  $("#cardStat").textContent = `${act.length} de ${allCards().length} cartões liberados${nc ? `, ${nc} ${nc === 1 ? "criado" : "criados"} por você` : ""}. Cada semana concluída libera os da próxima; os ${SP_CARDS.length} do Nível S&P já estão liberados${spOn() ? "" : ", fora da revisão diária"}.`;
}
function renderCard() {
  const el = $("#card");
  if (!q.length || qi >= q.length) {
    const due = dueList().length, fin = q.length && qi >= q.length, m20 = Math.min(due, 20);
    el.innerHTML = `<div class="ctag"><span>${fin ? "Sessão concluída" : "Revisão de hoje"}</span></div><div class="cq">${fin ? "Pronto por hoje." : (due ? `${m20} ${m20 === 1 ? "cartão" : "cartões"} para revisar.` : "Nada vence hoje.")}</div><p style="margin:0;color:var(--mut)">${fin ? "Os que você errou voltam amanhã. Anote no caderno o que ainda não sabe explicar." : "Responda em voz alta antes de virar o cartão. Vale a resposta que você daria numa entrevista."}</p><div class="cbtn">${due && !fin ? `<button class="btn pri" id="cStart">${ico("play")}Começar</button>` : ""}<button class="btn" id="cPrac">Praticar os da semana ${cw()}</button><button class="btn" id="cSP">Cartões da S&P</button></div>`;
    const s = $("#cStart"); if (s) s.onclick = () => startSession(false);
    $("#cPrac").onclick = () => startSession(true);
    $("#cSP").onclick = () => startSession(false, "sp");
    if (!fin) q = []; return;
  }
  const c = q[qi], st = S.cards[c.id] || { b: 1 }, left = q.length - qi;
  el.innerHTML = `<div class="ctag"><span>${rotC(c)}${String(c.id).startsWith("u") ? ", criado por você" : ""}${practice ? ", prática livre" : ", caixa " + st.b}</span><span>faltam ${left}</span></div><div class="cq">${esc(c.q)}</div>${shown ? `<div class="ca"><p>${esc(c.a)}</p>${c.en ? `<p class="en"><b>Em inglês:</b> <span lang="en">${esc(c.en)}</span> <button class="lnk spk" id="cSay" type="button">ouvir</button></p>` : ""}</div>` : ""}<div class="cbtn">${shown ? `<button class="btn nao" id="cNo">Errei</button><button class="btn sim" id="cYes">Acertei</button>` : `<button class="btn pri" id="cShow">Mostrar resposta</button>`}</div>`;
  if (escrever()) { const ca = el.querySelector(".ca"); if (shown && ca) ca.insertAdjacentHTML("beforebegin", `<div class="c-mine"><b>Você escreveu:</b> ${minha ? esc(minha) : "<i>nada</i>"}</div>`); else if (!shown) { const cq = el.querySelector(".cq"); cq.insertAdjacentHTML("afterend", `<textarea class="c-in" id="cMine" aria-label="Sua resposta antes de ver" placeholder="Escreva sua resposta, depois mostre a referência"></textarea>`); const ta = $("#cMine"); ta.value = minha; ta.oninput = () => { minha = ta.value; }; } }
  if (shown) { $("#cNo").onclick = () => { minha = ""; grade(false); }; $("#cYes").onclick = () => { minha = ""; grade(true); }; const sy = $("#cSay"); if (sy) sy.onclick = () => speak(c.en, "en"); }
  else $("#cShow").onclick = () => { const ta = $("#cMine"); if (ta) minha = ta.value; shown = true; renderCard(); };
}
$("#card").tabIndex = -1;
let minha = "";
const escrever = () => { try { return localStorage.getItem("trilha-escrever") === "1"; } catch (e) { return false; } };
document.addEventListener("keydown", e => {
  if (e.target.closest && e.target.closest("input,textarea,select,button,a")) return;
  if (painelAberto() || vistaAtual() !== "cartoes" || !q.length || qi >= q.length) return;
  if (!shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); shown = true; renderCard(); }
  else if (shown && e.key === "1") grade(false); else if (shown && e.key === "2") grade(true);
});

/* ---------- caderno de erros (e erro que vira cartão) ---------- */
let cardFrom = null;
function renderErrs() {
  const sel = $("#eWk"), v = sel.value || String(cw());
  sel.innerHTML = WEEKS.map(w => `<option value="${w.n}">Semana ${w.n}</option>`).join("") + `<option value="0">Nível S&P</option>`; sel.value = v;
  const L = S.errs.slice().reverse();
  $("#errCount").textContent = L.length ? `${L.length} ${L.length === 1 ? "anotação" : "anotações"}.` : "";
  $("#eList").innerHTML = L.length ? L.map(e => e.id === cardFrom ? `<li class="mk"><span class="ew">Novo cartão, ${+e.w === 0 ? "Nível S&P" : "semana " + e.w}</span><div class="mkf"><input type="text" id="mkQ" aria-label="Pergunta do cartão" placeholder="Pergunta"><textarea id="mkA" aria-label="Resposta do cartão" placeholder="Resposta certa">${esc(e.t)}</textarea><p class="lbl" id="mkMsg"></p><div class="wbtns">${sample ? `<button class="btn" id="mkAi">Sugerir com o Claude</button>` : ""}<button class="btn pri" id="mkOk">Salvar cartão</button><button class="btn" id="mkNo">Cancelar</button></div></div></li>`
    : `<li><span class="ew">${rotW(e.w)}, ${fmt(e.d)}${e.c ? ", virou cartão" : ""}</span><span>${esc(e.t)}</span><span class="ebtn">${e.c ? "" : `<button class="btn x" data-mk="${esc(e.id)}">Virar cartão</button>`}<button class="btn x" data-id="${esc(e.id)}" aria-label="Apagar anotação">Apagar</button></span></li>`).join("")
    : `<li class="empty">Nada anotado ainda. Anote só o que errou, com a forma certa ao lado. Depois, transforme a anotação em cartão para ela voltar na revisão.</li>`;
  $$("#eList button[data-id]").forEach(b => b.onclick = () => { S.errs = S.errs.filter(x => x.id !== b.dataset.id); save(); renderErrs(); });
  $$("#eList button[data-mk]").forEach(b => b.onclick = () => { cardFrom = b.dataset.mk; renderErrs(); $("#mkQ").focus(); });
  const e = S.errs.find(x => x.id === cardFrom); if (!e) return;
  $("#mkNo").onclick = () => { cardFrom = null; renderErrs(); };
  $("#mkOk").onclick = () => {
    const qq = $("#mkQ").value.trim(), aa = $("#mkA").value.trim();
    if (!qq || !aa) { $("#mkMsg").textContent = "Escreva a pergunta e a resposta."; return; }
    const id = "u" + Date.now().toString(36); S.custom = (S.custom || []).concat([{ id, w: e.w, q: qq.slice(0, 300), a: aa.slice(0, 600), en: "" }]); S.cards[id] = { b: 1, due: today(), f: 0 }; e.c = true; cardFrom = null;
    save(); renderErrs(); renderBoxes(); renderToday(); selos(); if (!q.length) renderCard(); toast("Cartão criado. Ele entra na revisão de hoje.");
  };
  const ai = $("#mkAi"); if (ai) ai.onclick = async () => {
    ai.disabled = true; $("#mkMsg").textContent = "Pensando…";
    try { const o = await sample.json(`Transforme esta anotação de erro de um estudante de finanças num cartão de revisão. Responda só com JSON no formato {"q":"pergunta curta em português","a":"resposta correta em até 60 palavras"}. Anotação: """${e.t}"""`, { modelTier: "quick" }); if (o && o.q) { $("#mkQ").value = String(o.q).slice(0, 300); $("#mkA").value = String(o.a || "").slice(0, 600); $("#mkMsg").textContent = "Confira e ajuste antes de salvar."; } else $("#mkMsg").textContent = "Não veio no formato certo. Escreva você mesmo."; }
    catch (er) { $("#mkMsg").textContent = aiErr(er) || "Cancelado."; }
    ai.disabled = false;
  };
}
function addErr(t, w) { t = String(t).trim(); if (!t) return false; S.errs.push({ id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), d: today(), w: w === 0 ? 0 : (w || cw()), t: t.slice(0, 400) }); if (S.errs.length > 200) S.errs = S.errs.slice(-200); return true; }
$("#eForm").onsubmit = e => { e.preventDefault(); if (!addErr($("#eTxt").value, +$("#eWk").value)) { $("#eTxt").focus(); return; } $("#eTxt").value = ""; logAct(); save(); renderErrs(); renderHeat(); };
$("#qErr").onsubmit = e => { e.preventDefault(); if (!addErr($("#qErrIn").value, cw())) { $("#qErrIn").focus(); return; } $("#qErrIn").value = ""; logAct(); save(); renderErrs(); renderHeat(); toast("Anotado no caderno de erros.", "Ver caderno", () => ir("erros")); };

/* ---------- trilha toda, materiais, Smart Fit, glossário ---------- */
let trF = null;
function renderTrail() {
  const cur = curWeek();
  if (trF === null) trF = cur > NW ? "todas" : cur === 17 && !S.ponte ? "p" : String(WEEKS[cur - 1].p);
  const ponte = `<div class="ph ponte" data-f="p"><h3>Ponte: Mapa do crédito</h3><button class="trow${S.ponte ? " done" : ""}" id="trPonte"><span class="num tn" aria-hidden="true">◆</span><span><span class="tt">Como o ecossistema de crédito funciona</span><span class="tg">Quem empresta, quem investe, o que cada analista faz e onde estão as vagas. Leia antes da semana 17.</span></span><span class="td"><b>${S.ponte ? "Lido" : ""}</b>${S.ponte ? fmt(S.ponte) : "20 a 30 minutos"}</span></button></div>`;
  $("#trail").innerHTML = PHASES.map(p => (p.n === 5 ? ponte : "") + `<div class="ph${p.n === 5 ? " larga" : ""}" data-f="${p.n}" style="--fc:var(--f${p.n})"><h3>Fase ${p.n}: ${esc(p.name)}</h3><div class="ph-rows">${p.weeks.map(n => { const w = WEEKS[n - 1], r = weekRange(n), st = S.wk[n] ? "done" : (n === cur ? "cur" : ""); return `<button class="trow ${st}" data-w="${n}"><span class="num tn">${n}</span><span><span class="tt">${esc(w.t)}</span><span class="tg">${esc(w.g)}</span></span><span class="td"><b>${S.wk[n] ? "Concluída" : (n === cur ? "Agora" : "")}</b>${r.txt}</span></button>`; }).join("")}</div></div>`).join("");
  const fs = [["1", "Fase 1"], ["2", "Fase 2"], ["3", "Fase 3"], ["4", "Fase 4"], ["p", "Mapa do crédito"], ["5", "Fase 5"], ["todas", "Todas"]];
  $("#trFiltro").innerHTML = fs.map(([k, l]) => `<button class="btn" type="button" data-f="${k}" aria-pressed="${trF === k}">${l}</button>`).join("");
  filtrarTrilha();
  $$("#trail .trow[data-w]").forEach(b => b.onclick = () => openWeek(+b.dataset.w));
  $("#trPonte").onclick = irMapa;
}
function filtrarTrilha() {
  $$("#trail .ph").forEach(x => { x.hidden = trF !== "todas" && x.dataset.f !== trF; });
  $("#trail").classList.toggle("um", trF !== "todas");
  $$("#trFiltro button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === trF ? "true" : "false"));
}
$("#trFiltro").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (b) { trF = b.dataset.f; filtrarTrilha(); } });
let matF = null;
function renderMat() {
  if (matF === null) matF = curWeek() > NW ? "todas" : String(WEEKS[cw() - 1].p);
  const used = {}; WEEKS.forEach(w => w.d.forEach(it => { (Array.isArray(it[2]) ? it[2] : [it[2]]).forEach(k => { if (k && MAT[k]) (used[k] = used[k] || new Set()).add(w.n); }); }));
  const rng = set => { const a = [...set].sort((x, y) => x - y), out = []; let s = a[0], p = a[0]; for (let i = 1; i <= a.length; i++) { if (a[i] === p + 1) { p = a[i]; continue; } out.push(s === p ? String(s) : (p === s + 1 ? s + " e " + p : s + " a " + p)); s = p = a[i]; } return out.join(", "); };
  const row = (id, wk, g) => { const m = MAT[id]; return `<tr data-g="${g}"><td><a href="${m.u}" target="_blank" rel="noopener">${esc(m.t)}</a><span class="mm">${esc(m.s)}. ${esc(m.k.charAt(0).toUpperCase() + m.k.slice(1))}, ${esc(m.c)}, ${m.l}. ${wk === "opcional" ? "Opcional." : "Semana" + (/[ ,]/.test(wk) ? "s " : " ") + wk + "."}</span></td><td data-l="Fonte">${esc(m.s)}</td><td data-l="Formato">${esc(m.k)}</td><td data-l="Custo" class="nw">${esc(m.c)}</td><td data-l="Idioma" class="nw">${m.l}</td><td data-l="Semanas" class="nw">${wk}</td></tr>`; };
  let h = "";
  PHASES.forEach(p => { const ids = Object.keys(used).filter(id => { const m = Math.min(...used[id]); return m >= p.weeks[0] && m <= p.weeks[3]; }).sort((a, b) => Math.min(...used[a]) - Math.min(...used[b])); h += `<tr class="grp" data-g="${p.n}"><td colspan="6">Fase ${p.n}: ${esc(p.name)}</td></tr>` + ids.map(id => row(id, rng(used[id]), p.n)).join(""); });
  h += `<tr class="grp" data-g="x"><td colspan="6">Extras</td></tr>` + EXTRA.map(id => row(id, "opcional", "x")).join("");
  $("#matTbl tbody").innerHTML = h;
  const fs = [["todas", "Todas"], ...PHASES.map(p => [String(p.n), `Fase ${p.n}`]), ["x", "Extras"]];
  $("#matFiltro").innerHTML = fs.map(([k, l]) => `<button class="btn" type="button" data-f="${k}" aria-pressed="${matF === k}">${l}</button>`).join("");
  filtrarMat();
  $("#sfTbl tbody").innerHTML = SF.map(r => `<tr><td><b>${esc(r[0])}</b></td><td data-l="O que aconteceu">${esc(r[1])}</td><td data-l="Fonte" class="nw"><a href="${r[3]}" target="_blank" rel="noopener">${esc(r[2])}</a></td></tr>`).join("");
}
function filtrarMat() { $$("#matTbl tbody tr").forEach(tr => { tr.hidden = matF !== "todas" && tr.dataset.g !== matF; }); $$("#matFiltro button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === matF)); }
$("#matFiltro").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (b) { matF = b.dataset.f; filtrarMat(); } });
function renderGloss() {
  const f = ($("#gBusca").value || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const L = GLOSS.filter(g => !f || g.join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(f));
  $("#gTbl tbody").innerHTML = L.length ? L.map((g, i) => `<tr><td><b>${esc(g[0])}</b></td><td data-l="Em inglês" lang="en">${esc(g[1])} <button class="lnk spk" type="button" data-say="${esc(g[1])}">ouvir</button></td><td data-l="O que é">${esc(g[2])}</td></tr>`).join("") : `<tr><td colspan="3" class="empty">Nenhum termo com "${esc(f)}".</td></tr>`;
  $("#gCount").textContent = `${L.length} de ${GLOSS.length} termos`;
}
$("#gBusca").addEventListener("input", renderGloss);
$("#enTabs").addEventListener("click", e => { const b = e.target.closest("button[data-p]"); if (!b) return; $$("#enTabs button").forEach(x => x.setAttribute("aria-pressed", x === b)); $$("#ingles [data-pane]").forEach(p => p.hidden = p.dataset.pane !== b.dataset.p); });

/* ---------- vocabulário: glossário com revisão espaçada ---------- */
const VINT = [0, 1, 3, 7, 15, 30];
let vq = [], vi = 0, vshow = false, vfree = false;
function vocDue() { const t = today(); const novos = GLOSS.map((g, i) => i).filter(i => !S.voc[i]).slice(0, 8); return GLOSS.map((g, i) => i).filter(i => S.voc[i] && S.voc[i].due <= t).concat(novos); }
function vocStart(free) { vfree = !!free; vq = free ? GLOSS.map((g, i) => i).sort(() => Math.random() - 0.5).slice(0, 10) : vocDue().slice(0, 12); vi = 0; vshow = false; renderVoc(); }
function vocGrade(ok) {
  const i = vq[vi]; if (i === undefined) return;
  if (!vfree) { const st = S.voc[i] || { b: 0 }; st.b = ok ? Math.min(5, st.b + 1) : 1; st.due = addDays(today(), VINT[st.b]); S.voc[i] = st; }
  else if (!ok && S.voc[i]) { S.voc[i].b = 1; S.voc[i].due = addDays(today(), 1); }
  logAct(); save(); vi++; vshow = false; renderVoc();
}
function renderVoc() {
  const dom = Object.values(S.voc).filter(x => x.b >= 4).length, due = vocDue().length, el = $("#vocBody");
  const stat = `<p class="lbl" style="margin-top:12px">${dom} de ${GLOSS.length} termos dominados (caixa 4 ou mais). ${due ? due + " para hoje, contando os novos." : "Nada para hoje."}</p>`;
  if (!vq.length || vi >= vq.length) {
    el.innerHTML = `<div class="card vcard"><div class="ctag"><span>Vocabulário</span></div><div class="cq">${vq.length ? "Treino concluído." : "Como se diz em inglês?"}</div><p style="margin:0;color:var(--mut)">Você vê o termo em português, fala em inglês em voz alta e confere. Os que errar voltam amanhã.</p><div class="cbtn">${due ? `<button class="btn pri" id="vGo">${ico("play")}Começar (${Math.min(due, 12)})</button>` : ""}<button class="btn" id="vFree">10 termos aleatórios</button></div></div>${stat}`;
    const g = $("#vGo"); if (g) g.onclick = () => vocStart(false); $("#vFree").onclick = () => vocStart(true); vq = vq.length && vi >= vq.length ? vq : []; return;
  }
  const gl = GLOSS[vq[vi]];
  el.innerHTML = `<div class="card vcard"><div class="ctag"><span>${vfree ? "treino livre" : "caixa " + ((S.voc[vq[vi]] || {}).b || "nova")}</span><span>faltam ${vq.length - vi}</span></div><div class="cq">${esc(gl[0])}</div><p style="margin:0;color:var(--mut)">${esc(gl[2])}</p>${vshow ? `<div class="ca"><p class="ven" lang="en">${esc(gl[1])}</p><button class="lnk spk" type="button" id="vSay">ouvir a pronúncia</button></div>` : ""}<div class="cbtn">${vshow ? `<button class="btn nao" id="vNo">Errei</button><button class="btn sim" id="vYes">Acertei</button>` : `<button class="btn pri" id="vShow">Mostrar em inglês</button>`}</div></div>${stat}`;
  if (vshow) { $("#vNo").onclick = () => vocGrade(false); $("#vYes").onclick = () => vocGrade(true); const sy = $("#vSay"); if (sy) sy.onclick = () => speak(gl[1], "en"); }
  else $("#vShow").onclick = () => { vshow = true; renderVoc(); };
}
function renderFrases() {
  $("#frBody").innerHTML = `<div class="tblw caixa"><table class="tbl stack"><thead><tr><th>Quando usar</th><th>Em inglês</th></tr></thead><tbody>${FRASES.map(([q, f]) => `<tr><td><b>${esc(q)}</b></td><td data-l="Em inglês" lang="en">${esc(f)} <button class="lnk spk" type="button" data-say="${esc(f)}">ouvir</button></td></tr>`).join("")}</tbody></table></div><p class="lbl nota">Repita em voz alta até sair sem pensar. Elas servem para qualquer pergunta técnica.</p>`;
}
$("#frBody").addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) speak(b.dataset.say, "en"); });
$("#gTbl").addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) speak(b.dataset.say, "en"); });

/* ---------- sabatina ---------- */
let scope = "week", chat = [], ctl = null, busy = false;
function topic() {
  const n = cw(), act = allCards().filter(c => !ehSP(c) && c.w <= n);
  if (scope === "sp") return { title: "Entrevista de estágio em ratings na S&P Global, em São Paulo", goal: "Conversa com o RH (trajetória, motivação, disponibilidade) e perguntas técnicas de rating", qs: SP_RH.map(x => x.q).concat(SP_TEC.map(x => x.q)), cards: allCards().filter(ehSP) };
  if (scope === "phase") { const p = PHASES[WEEKS[n - 1].p - 1], ws = p.weeks.filter(x => x <= n); return { title: `Fase ${p.n}: ${p.name} (semanas ${ws.join(", ")})`, goal: ws.map(x => WEEKS[x - 1].t).join("; "), qs: ws.flatMap(x => WEEKS[x - 1].q), cards: act.filter(c => ws.includes(c.w)) }; }
  if (scope === "weak") { let L = act.filter(c => S.cards[c.id] && S.cards[c.id].f > 0).sort((a, b) => S.cards[b.id].f - S.cards[a.id].f).slice(0, 8); if (!L.length) L = act.filter(c => !S.cards[c.id] || S.cards[c.id].b <= 2).slice(-8); return { title: "Os pontos em que o aluno mais erra", goal: "", qs: [], cards: L }; }
  if (scope === "all") { const step = Math.max(1, Math.floor(act.length / 16)); return { title: `Tudo até a semana ${n}`, goal: "", qs: [], cards: act.filter((c, i) => i % step === 0).slice(0, 16) }; }
  const w = WEEKS[n - 1]; return { title: `Semana ${w.n}: ${w.t}`, goal: w.g, qs: w.q, cards: act.filter(c => c.w === w.n) };
}
function rules() {
  const t = topic(), errs = S.errs.slice(-8).map(e => e.t);
  if (scope === "sp") return `Você conduz uma simulação de entrevista para o estágio em ratings da S&P Global Ratings em São Paulo (Student Worker). O candidato é um estudante brasileiro de Administração, estagiário de Cash Management no Bradesco Corporate, finalista de um desafio de equity research do Goldman Sachs com uma tese sobre a WEG.
Comece como a recrutadora do RH; depois de 5 perguntas, passe a ser um analista do time e faça perguntas técnicas.
Perguntas de referência: ${t.qs.join(" | ")}
Conteúdo técnico de referência:
${t.cards.map(c => "- P: " + c.q + " | R: " + c.a).join("\n")}
${errs.length ? "Erros recentes do caderno dele: " + errs.join(" | ") + "\n" : ""}
Regras:
1. Uma pergunta por mensagem e pare. Sem dicas depois da pergunta.
2. Alterne português e inglês: pelo menos uma a cada três perguntas em inglês, como a S&P costuma fazer.
3. A partir da segunda mensagem, comece com um veredito curto ("Boa.", "Parcial." ou "Fraca.") e uma frase do porquê, olhando conteúdo, estrutura (situação, ação, resultado) e clareza. Em inglês, aponte uma palavra ou construção que soaria melhor.
4. Se a resposta for vaga, peça um exemplo concreto ou um número antes de seguir.
5. Cobre os pontos de RH: por que S&P, por que ratings, por que sair do banco, disponibilidade de 30 horas por semana, pontos fracos e perguntas para fazer.
6. Sem elogios vazios. No máximo 90 palavras por mensagem.
7. Se o candidato escrever "fim", resuma em 5 linhas: o que soou forte, o que soou fraco, a frase que ele deve reescrever e as duas perguntas que deve treinar de novo.`;
  return `Você é um tutor socrático exigente. O aluno é um estudante brasileiro de Administração que se prepara para entrevistas de crédito, private credit, DCM, ECM, private equity e M&A.
Tema da sabatina: ${t.title}.
${t.goal ? "Objetivo: " + t.goal + "\n" : ""}Conteúdo de referência (o que ele já estudou):
${t.cards.map(c => "- P: " + c.q + " | R: " + c.a).join("\n")}
${t.qs.length ? "Perguntas-chave do tema: " + t.qs.join(" | ") + "\n" : ""}${errs.length ? "Erros recentes do caderno dele: " + errs.join(" | ") + "\n" : ""}
Regras:
1. Faça uma pergunta por mensagem e pare. Nenhuma dica depois da pergunta.
2. Prefira perguntas que o façam prever um efeito, explicar o porquê, achar o erro numa afirmação plausível ou aplicar a ideia a um caso novo. Use a Smart Fit quando couber (academias, aluguéis e IFRS 16, debêntures quirografárias, IPO de 2021, saída do Pátria em block trades).
3. A partir da segunda mensagem, comece com um veredito: "Certo.", "Parcial." ou "Errado.", e uma frase do porquê.
4. Se estiver errado ou vago, não dê a resposta: faça uma pergunta mais estreita que exponha a contradição. Só explique direto depois de duas tentativas erradas, e então reteste a mesma ideia por outro ângulo.
5. Se estiver certo, às vezes desafie ("e se...?") para ver se ele sustenta a resposta.
6. Sem elogios. Português, com o termo em inglês entre parênteses quando for o usado em entrevista.
7. No máximo 110 palavras por mensagem.
8. Se o aluno escrever "fim", resuma em 4 linhas: o que ele domina, o que ainda falha e quais cartões revisar.`;
}
function addMsg(who, txt, cls) { const d = document.createElement("div"); d.className = "msg" + (cls ? " " + cls : ""); const b = document.createElement("b"); b.textContent = who; const p = document.createElement("span"); p.textContent = txt; d.append(b, p); $("#sbLog").append(d); $("#sbLog").scrollTop = $("#sbLog").scrollHeight; return p; }
function setBusy(v) { busy = v; $("#sbSend").disabled = v; $("#sbStart").disabled = v || sample === undefined; $("#sbStop").hidden = !v; }
async function ask() {
  if (!sample) return;
  ctl = new AbortController(); const out = addMsg("Claude", "Pensando…"); setBusy(true);
  try { const r = await sample(chat, { cache: false, signal: ctl.signal, modelTier: "default", onText: ({ text }) => { out.textContent = text; } }); out.textContent = r.text; chat.push({ role: "assistant", content: r.text }); if (chat.length > 26) chat = [chat[0]].concat(chat.slice(-20)); $("#sbComp").hidden = false; $("#sbIn").focus(); }
  catch (e) { const keep = e && e.text, m = aiErr(e); out.textContent = (keep ? keep + "\n\n" : "") + (m || "(interrompido)"); if (keep) chat.push({ role: "assistant", content: keep }); }
  setBusy(false);
}
$("#scopes").addEventListener("click", e => { const b = e.target.closest("button[data-s]"); if (!b) return; scope = b.dataset.s; $$("#scopes button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderAI(); });
$("#sbStart").onclick = () => { if (!sample) return; $("#sbLog").innerHTML = ""; chat = [{ role: "user", content: rules() + "\n\nComece agora com a primeira pergunta." }]; addMsg("Tema", topic().title, "sys"); ask(); };
$("#sbStop").onclick = () => { if (ctl) ctl.abort(); };
$("#sbSend").onclick = () => { const v = $("#sbIn").value.trim(); if (!v || busy || !chat.length) return; stopDict(); addMsg("Você", v, "me"); chat.push({ role: "user", content: v }); $("#sbIn").value = ""; logAct(); save(); renderHeat(); ask(); };
$("#sbIn").addEventListener("keydown", e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $("#sbSend").click(); } });
async function copyText(t, btn, label, showEl) { try { await navigator.clipboard.writeText(t); btn.textContent = "Copiado"; } catch (e) { if (showEl) showEl.textContent = t; btn.textContent = "Selecione o texto e copie"; } setTimeout(() => { btn.textContent = label; }, 2200); }
$("#sbCopy").onclick = () => copyText($("#sbFbTxt").value, $("#sbCopy"), "Copiar pedido", null);
$("#sbOpen").onclick = () => abrirNoClaude($("#sbFbTxt").value, $("#sbOpen"));
function renderAI() {
  const note = $("#aiNote");
  if (sample === undefined) { note.textContent = "Conectando ao Claude…"; $("#sbStart").disabled = true; return; }
  if (!sample) { note.textContent = "Escolha o escopo e abra no Claude: o pedido leva as regras da sabatina e o conteúdo que você já estudou."; $("#sbStart").hidden = true; $("#sbComp").hidden = true; $("#sbFb").hidden = false; $("#sbFbTxt").value = rules() + "\n\nComece agora com a primeira pergunta."; $("#enAsk").textContent = "Pedir feedback no Claude"; return; }
  note.textContent = "Escolha o escopo e comece. Na primeira vez, o Claude pede sua permissão; as perguntas usam o seu limite de uso do Claude."; $("#sbStart").hidden = false; $("#sbStart").disabled = busy; $("#sbFb").hidden = true; $("#enAsk").textContent = "Pedir feedback";
}

/* ---------- inglês ---------- */
let enW = cw(), tLeft = 120, tInt = null;
function renderEn() {
  const w = WEEKS[enW - 1], sv = S.en[enW];
  $("#enWk").textContent = `Semana ${enW} de ${NW}`; $("#enQ").textContent = w.en;
  $("#enPrev").disabled = enW === 1; $("#enNext").disabled = enW === NW;
  $("#enIn").value = sv && sv.a ? sv.a : "";
  $("#enFb").textContent = sv && sv.fb ? sv.fb + "\n\n(" + fmt(sv.d) + ")" : "Responda à pergunta e peça feedback: nota de conteúdo e de inglês, o que faltou, correções e uma resposta modelo.";
}
function tRender() { $("#tmr").textContent = Math.floor(tLeft / 60) + ":" + String(tLeft % 60).padStart(2, "0"); }
function tStop() { clearInterval(tInt); tInt = null; $("#tGo").textContent = "Iniciar"; }
$("#tGo").onclick = () => { if (tInt) { tStop(); return; } if (tLeft <= 0) tLeft = 120; $("#tGo").textContent = "Pausar"; tInt = setInterval(() => { tLeft--; tRender(); if (tLeft <= 0) { tStop(); $("#tmr").textContent = "0:00"; } }, 1000); };
$("#tReset").onclick = () => { tStop(); tLeft = 120; tRender(); };
$("#enPrev").onclick = () => { if (enW > 1) { enW--; renderEn(); } };
$("#enNext").onclick = () => { if (enW < NW) { enW++; renderEn(); } };
$("#enSay").onclick = () => speak(WEEKS[enW - 1].en, "en");
function enPrompt(a) {
  return `Você é um coach de entrevistas de finanças para candidatos brasileiros (bancos de investimento, crédito, private equity) que respondem em inglês.
Pergunta da entrevista: "${WEEKS[enW - 1].en}"
Resposta do candidato (pode ter sido ditada; ignore erros óbvios de transcrição):
"""${a}"""
Responda em português, curto, exatamente nesta ordem, sem markdown:
Conteúdo: nota de 1 a 5 e uma frase.
Inglês: nota de 1 a 5 e uma frase.
O que faltou ou estava errado: até 3 itens.
Correções de inglês: até 4 itens no formato "você disse → diga".
Resposta modelo em inglês: até 90 palavras, como alguém falaria, sem jargão inventado.`;
}
$("#enAsk").onclick = async () => {
  const a = $("#enIn").value.trim(), fb = $("#enFb");
  if (!a) { fb.textContent = "Escreva ou dite sua resposta primeiro."; return; }
  stopDict();
  if (!sample) { fb.textContent = enPrompt(a); abrirNoClaude(enPrompt(a), $("#enAsk")); return; }
  const b = $("#enAsk"); b.disabled = true; fb.textContent = "Pensando…";
  try { const r = await sample(enPrompt(a), { modelTier: "default", onText: ({ text }) => { fb.textContent = text; } }); fb.textContent = r.text; S.en[enW] = { a: a.slice(0, 1500), fb: r.text.slice(0, 2500), d: today() }; logAct(); save(); renderHeat(); }
  catch (e) { const m = aiErr(e); fb.textContent = (e && e.text ? e.text + "\n\n" : "") + (m || "(interrompido)"); }
  b.disabled = false;
};

/* ---------- ajustes ---------- */
$("#startIn").value = S.start;
$("#startIn").onchange = e => { if (e.target.value) { S.start = e.target.value; save(); renderAll(); } };
let resetArm = false;
$("#resetBtn").onclick = () => {
  const b = $("#resetBtn");
  if (!resetArm) { resetArm = true; b.textContent = "Clique de novo para apagar tudo"; b.style.borderColor = "var(--bad)"; b.style.color = "var(--bad)"; setTimeout(() => { resetArm = false; b.textContent = "Apagar todo o progresso"; b.style.borderColor = ""; b.style.color = ""; }, 4000); return; }
  resetArm = false; const st = S.start; S = blank(); S.start = st; syncCards(); view = 1; xpWeek = 0; q = []; save(); renderAll(); b.textContent = "Apagar todo o progresso"; b.style.borderColor = ""; b.style.color = "";
};

/* selos nas abas: cartões vencidos e o Mapa do crédito quando chega a hora */
function selos() {
  const due = Math.min(dueList().length, 99);
  marcarSelo("cartoes", due || "");
  marcarSelo("mapa", curWeek() >= 17 && curWeek() <= NW && !S.ponte ? "novo" : "");
  marcarSelo("sp", !estadoSP(S).visto ? "novo" : "");
}
function renderAll() { barra(); renderHeader(); drawMap(); renderToday(); renderWeek(); renderBoxes(); renderCard(); renderErrs(); renderTrail(); if (enW > NW) enW = NW; renderEn(); renderVoc(); statusMapa(); renderPainel(); setStore(store); selos(); atualizarSP(); }

syncCards(); renderMat(); renderGloss(); renderFrases(); renderVoc();
ligarPlanilhas({ get: id => (S.sheets || {})[id] || null, set: (id, cells) => { S.sheets = S.sheets || {}; if (cells) S.sheets[id] = cells; else delete S.sheets[id]; save(); } });
const CTX = {
  getS: () => S, save, logAct, cw, allCards, pool: () => allCards().filter(c => S.cards[c.id]), due: () => dueList(), wrong,
  refresh: () => renderAll(), openWeek, tts: () => tts, speak, ir,
  ferramenta: id => { montarFerramentas($("#toolBody"), id); ir("ferramentas"); },
  conta: id => { novoProblema(id); ir("contas"); },
  cartoesSP: () => { startSession(false, "sp"); ir("cartoes"); },
  contasSP: () => { filtrarContas("sp"); ir("contas"); },
  sabatinaSP: () => { scope = "sp"; $$("#scopes button").forEach(x => x.setAttribute("aria-pressed", x.dataset.s === "sp")); renderAI(); ir("sabatina"); },
  imprimir, addErr: (t, w) => { if (addErr(t, w)) { save(); renderErrs(); } },
  substituir: n => { S = Object.assign(blank(), JSON.parse(JSON.stringify(n))); syncCards(); save(); view = cw(); enW = cw(); xpWeek = 0; montarContas($("#ctBody"), CTX); renderAll(); }
};
function renderPainel() { const el = $("#pnBody"); if (el) desenharPainel(el, CTX); }
$$("[data-ico]").forEach(el => el.insertAdjacentHTML("afterbegin", ico(el.dataset.ico)));
$("#qzAbrir").onclick = () => abrirQuiz(CTX);
$("#hQuiz").onclick = () => abrirQuiz(CTX);
$("#auAbrir").onclick = () => abrirAudio(CTX);
$("#cImp").onclick = () => imprimirFase(CTX);
$("#sgIniciar").onclick = () => iniciarSessao(CTX);
$$('[data-acao="busca"]').forEach(b => b.onclick = () => abrirBusca(CTX));
$$('[data-acao="atalhos"]').forEach(b => b.onclick = abrirAtalhos);
const cEsc = $("#cEscrever"); cEsc.checked = escrever(); cEsc.onchange = () => { try { localStorage.setItem("trilha-escrever", cEsc.checked ? "1" : "0"); } catch (e) {} renderCard(); };
document.addEventListener("keydown", e => {
  if (painelAberto() || e.altKey) return;
  const digitando = e.target.closest && e.target.closest("input,textarea,select,[contenteditable]");
  if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); abrirBusca(CTX); return; }
  if (digitando || e.ctrlKey || e.metaKey) return;
  if (e.key === "/") { e.preventDefault(); abrirBusca(CTX); } else if (e.key === "?") { e.preventDefault(); abrirAtalhos(); }
});
iniciarTema();
montarContas($("#ctBody"), CTX);
iniciarBackup(CTX);
iniciarLembrete();
const mapa = () => montarMapa($("#mapaBody"), { lido: () => S.ponte || "", marcar: () => { S.ponte = S.ponte ? "" : today(); if (S.ponte) { logAct(); toast("Mapa do crédito marcado como lido. A fase 5 está liberada."); } save(); renderAll(); }, abrir17: () => openWeek(17), feito: () => { logAct(); save(); renderHeat(); } });
mapa(); montarFerramentas($("#toolBody")); montarSP($("#spBody"), CTX); renderAll(); tRender(); renderAI(); iniciarPWA();
montarSimulado($("#simBody"), { getS: () => S, save, logAct, pool: () => allCards().filter(c => S.cards[c.id]), sample: () => sample, aiErr, wrong, addErr, stopDict, refresh: () => { renderBoxes(); renderCard(); renderErrs(); renderToday(); selos(); } });
iniciarAbas((id, antes) => {
  if (antes === "semana" || antes === "mapa") pararExplicador();
  if (antes === "sp") pararSP();
  if (id === "sp" && !estadoSP(S).visto) { S.sp.visto = today(); save(); selos(); }
  if (id === "trilha") drawMap();
  if (id === "semana") renderSeletor();
  if (id === "painel") renderPainel();
});

/* ---------- recursos do Claude ---------- */
function vozNativa() { if (tts) return; const t = criarVoz(); if (!t) return; tts = t; ligarVoz(t); document.documentElement.classList.add("has-tts"); xpWeek = 0; renderWeek(); mapa(); }
function ditadoNativo() { if (dict) return; const d = criarDitado(); if (!d) return; dict = d; setupDict(); }
const C = window.claude;
if (!C || !C.use) { sample = null; renderAI(); setStore("local"); vozNativa(); ditadoNativo(); }
else {
  C.use("sample").then(s => { sample = s || null; renderAI(); renderErrs(); }).catch(() => { sample = null; renderAI(); });
  C.use("dictation").then(d => { if (d) { dict = d; setupDict(); } else ditadoNativo(); }).catch(() => ditadoNativo());
  C.use("tts").then(t => { if (t) { tts = t; ligarVoz(t); document.documentElement.classList.add("has-tts"); xpWeek = 0; renderWeek(); mapa(); } else vozNativa(); }).catch(() => vozNativa());
  C.use("db").then(async db => {
    if (!db) { setStore("local"); return; }
    const r = db.doc("state/main"); let settled = false;
    const t = setTimeout(() => { if (!settled) setStore("lento"); }, 10000);
    try {
      const snap = await r.get(); settled = true; clearTimeout(t); ref = r;
      if (snap.exists) { const o = snap.data(); if (o && o.v === 1 && (o.updated || 0) > (S.updated || 0)) { S = Object.assign(blank(), JSON.parse(JSON.stringify(o))); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} $("#startIn").value = S.start; syncCards(); view = cw(); enW = cw(); xpWeek = 0; q = []; setStore("conta"); renderAll(); } else { setStore("conta"); if ((S.updated || 0) > ((o && o.updated) || 0)) push(); } }
      else { setStore("conta"); if (S.updated) push(); }
    } catch (e) { settled = true; clearTimeout(t); ref = null; setStore("local"); }
  }).catch(() => setStore("local"));
}
