/* Simulado de entrevista: perguntas sorteadas dos cartões liberados, com tempo, correção pelo Claude
   (ou autocorreção) e os erros indo para o caderno e de volta para a caixa 1. */
import { esc, num, today, fmt, shuffle } from "./util.js";
import { abrirNoClaude } from "./nativo.js";

let ctx, root, cfg = { n: 8, sec: 90, en: false }, it = [], i = 0, left = 0, tick = null;

export function montarSimulado(el, c) { root = el; ctx = c; setup(); }
export function pararSimulado() { clearInterval(tick); tick = null; }

function setup() {
  pararSimulado();
  const pool = ctx.pool(), S = ctx.getS(), hist = (S.sims || []).slice(-5).reverse();
  const seg = (k, vals, lab) => `<div class="scopes" role="group" aria-label="${lab}">${vals.map(v => `<button class="btn" data-k="${k}" data-v="${v}" aria-pressed="${cfg[k] === v}">${k === "sec" ? v + " s" : v + " perguntas"}</button>`).join("")}</div>`;
  root.innerHTML = `<div class="sim">${seg("n", [5, 8, 12], "Número de perguntas")}${seg("sec", [60, 90, 120], "Tempo por pergunta")}
   <label class="chk"><input type="checkbox" id="simEn" ${cfg.en ? "checked" : ""}> Responder em inglês (o Claude avalia o inglês também)</label>
   <div class="wbtns"><button class="btn pri" id="simGo" ${pool.length ? "" : "disabled"}>Começar simulado</button></div>
   <p class="lbl">Sorteia entre os ${pool.length} cartões liberados. Responda como responderia ao vivo: sem olhar nada.</p>
   ${hist.length ? `<div class="sim-hist"><p class="lbl">Últimos simulados</p>${hist.map(h => `<div class="br"><span>${fmt(h.d)}, ${h.n} perguntas</span><div class="bar"><i style="width:${h.p}%"></i></div><b>${h.p}%</b></div>`).join("")}</div>` : ""}</div>`;
  root.querySelectorAll("button[data-k]").forEach(b => b.onclick = () => { cfg[b.dataset.k] = +b.dataset.v; setup(); });
  root.querySelector("#simEn").onchange = e => { cfg.en = e.target.checked; };
  root.querySelector("#simGo").onclick = () => { it = shuffle(pool).slice(0, cfg.n).map(c => ({ c, r: "", nota: null, com: "", falt: "" })); i = 0; pergunta(); };
}

function pergunta() {
  const x = it[i]; left = cfg.sec;
  root.innerHTML = `<div class="sim"><div class="sim-top"><span>Pergunta ${i + 1} de ${it.length}</span><span class="num sim-t" id="simT"></span></div>
   <p class="sim-qq">${esc(x.c.q)}</p>
   <textarea id="simIn" aria-label="Sua resposta" placeholder="${cfg.en ? "Answer in English" : "Sua resposta"}"></textarea><div class="partial" data-for="simIn"></div>
   <div class="wbtns"><button class="btn pri" id="simNext">${i + 1 < it.length ? "Próxima" : "Terminar"}</button><button class="btn mic" data-t="simIn" data-lang="${cfg.en ? "en-US" : "pt-BR"}" aria-pressed="false">Ditar</button><button class="btn" id="simStop">Encerrar</button></div></div>`;
  const t = root.querySelector("#simT"), show = () => { t.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); t.classList.toggle("late", left <= 10); };
  show(); clearInterval(tick);
  tick = setInterval(() => { left--; show(); if (left <= 0) proxima(); }, 1000);
  root.querySelector("#simNext").onclick = proxima;
  root.querySelector("#simStop").onclick = () => { guardar(); it = it.slice(0, i + 1); revisar(); };
  root.querySelector("#simIn").focus();
}
function guardar() { const a = root.querySelector("#simIn"); if (a) it[i].r = a.value.trim(); }
function proxima() { ctx.stopDict(); guardar(); clearInterval(tick); i++; if (i < it.length) pergunta(); else revisar(); }

async function revisar() {
  pararSimulado();
  const sample = ctx.sample();
  if (!sample) return autocorrecao("Corrija você mesmo: compare com a referência e marque cada resposta.");
  root.innerHTML = `<div class="sim"><p class="sim-qq">Corrigindo com o Claude…</p><p class="lbl">Leva de alguns segundos a um minuto.</p></div>`;
  const prompt = `Você corrige um simulado de entrevista técnica de finanças (crédito, private equity, DCM, ECM, M&A) de um estudante brasileiro. Para cada item, compare a resposta do aluno com a referência. Nota 2: correta e completa o bastante para uma entrevista. Nota 1: parcial ou imprecisa. Nota 0: errada ou em branco. Seja exigente e não elogie.${cfg.en ? " O aluno respondeu em inglês: no comentário, aponte também um erro de inglês, se houver." : ""}
Responda só com um array JSON, um objeto por item, assim: [{"i":1,"nota":2,"comentario":"uma frase","faltou":"o que faltou, curto, ou vazio"}]
Itens:
${it.map((x, k) => `${k + 1}. Pergunta: ${x.c.q}\nReferência: ${x.c.a}\nResposta do aluno: ${x.r || "(em branco)"}`).join("\n\n")}`;
  try {
    const arr = await sample.json(prompt, { modelTier: "default", cache: false });
    if (!Array.isArray(arr)) throw { code: "invalid_json" };
    arr.forEach(o => { const k = (+o.i) - 1; if (it[k] && [0, 1, 2].includes(+o.nota)) { it[k].nota = +o.nota; it[k].com = String(o.comentario || ""); it[k].falt = String(o.faltou || ""); } });
    if (it.some(x => x.nota === null)) return autocorrecao("O Claude não corrigiu todos os itens. Marque os que faltam.");
    resultado();
  } catch (e) { autocorrecao((ctx.aiErr(e) || "A correção falhou.") + " Corrija você mesmo, comparando com a referência."); }
}

function autocorrecao(msg) {
  root.innerHTML = `<div class="sim"><p class="lbl">${esc(msg)}</p>${it.map((x, k) => `<div class="sim-r"><p class="sim-rq">${k + 1}. ${esc(x.c.q)}</p><p><b>Você:</b> ${esc(x.r || "(em branco)")}</p><p class="ref"><b>Referência:</b> ${esc(x.c.a)}</p>
   <div class="scopes" data-k="${k}">${["Errei", "Parcial", "Acertei"].map((l, n) => `<button class="btn" data-n="${n}" aria-pressed="${x.nota === n}">${l}</button>`).join("")}</div></div>`).join("")}
   <div class="wbtns"><button class="btn pri" id="simRes">Ver resultado</button>${ctx.sample() ? "" : `<button class="btn" id="simClaude">Pedir correção ao Claude</button>`}</div></div>`;
  const pc = root.querySelector("#simClaude");
  if (pc) pc.onclick = () => abrirNoClaude(`Corrija este simulado de entrevista técnica de finanças (crédito, private equity, DCM, ECM e M&A). Para cada item, dê nota 0, 1 ou 2 (2: correta e completa o bastante para uma entrevista; 1: parcial ou imprecisa; 0: errada ou em branco), um comentário de uma frase e o que faltou. Seja exigente e não elogie.${cfg.en ? " Respondi em inglês: aponte também um erro de inglês por item, se houver." : ""} No fim, diga os 2 temas que eu devo revisar primeiro.\n\nItens:\n${it.map((x, k) => `${k + 1}. Pergunta: ${x.c.q}\nReferência: ${x.c.a}\nMinha resposta: ${x.r || "(em branco)"}`).join("\n\n")}`, pc);
  root.querySelectorAll(".scopes[data-k] button").forEach(b => b.onclick = () => { const k = +b.parentElement.dataset.k; it[k].nota = +b.dataset.n; b.parentElement.querySelectorAll("button").forEach(z => z.setAttribute("aria-pressed", z === b)); });
  root.querySelector("#simRes").onclick = () => { if (it.some(x => x.nota === null)) { root.querySelector(".lbl").textContent = "Marque todas as respostas antes de ver o resultado."; return; } resultado(); };
}

function resultado() {
  const pts = it.reduce((a, x) => a + x.nota, 0), p = Math.round(pts / (2 * it.length) * 100), tag = ["Errou", "Parcial", "Certo"];
  root.innerHTML = `<div class="sim"><div class="sim-top"><span>Resultado</span><span class="num sim-t">${p}%</span></div>
   ${it.map((x, k) => `<div class="sim-r n${x.nota}"><p class="sim-rq">${k + 1}. ${esc(x.c.q)} <span class="tagn">${tag[x.nota]}</span></p><p><b>Você:</b> ${esc(x.r || "(em branco)")}</p>${x.com ? `<p><b>Claude:</b> ${esc(x.com)}${x.falt ? " Faltou: " + esc(x.falt) : ""}</p>` : ""}<p class="ref"><b>Referência:</b> ${esc(x.c.a)}</p></div>`).join("")}
   <label class="chk"><input type="checkbox" id="simApl" checked> Mandar os erros para o caderno e voltar esses cartões para a caixa 1</label>
   <div class="wbtns"><button class="btn pri" id="simFim">Concluir</button></div></div>`;
  root.querySelector("#simFim").onclick = () => {
    const S = ctx.getS();
    if (root.querySelector("#simApl").checked) it.filter(x => x.nota < 2).forEach(x => { ctx.wrong(x.c.id); ctx.addErr(`Simulado: ${x.c.q}${x.falt ? " Faltou: " + x.falt : ""}`, x.c.w, true); });
    S.sims = (S.sims || []).concat([{ d: today(), n: it.length, p }]).slice(-20);
    ctx.logAct(2); ctx.save(); ctx.refresh(); setup();
  };
}
