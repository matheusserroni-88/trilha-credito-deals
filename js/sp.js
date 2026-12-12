/* Nível S&P: aba de preparação para o estágio em ratings na S&P Global. Liberada desde já, fora das 20
   semanas. Primeiro a conversa com o RH (plano até o dia, pitch, histórias, perguntas), depois a parte técnica
   das próximas fases (escala, comitê, metodologia, estruturados, América do Sul) e um treino com case. */
import { esc, today, addDays, parse, fmt, num } from "./util.js";
import { ico } from "./icones.js";
import { toast } from "./ui.js";
import * as D from "./sp_dados.js";

const PARTES = [["plano", "Plano"], ["rh", "RH"], ["empresa", "A S&P"], ["ratings", "Ratings"], ["metodo", "Metodologia"], ["estrut", "Estruturados"], ["regiao", "América do Sul"], ["treino", "Treino"]];
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
let ctx = null, root = null, parte = "plano", relogio = null;

const fonte = k => `<a href="${D.FONTES[k][1]}" target="_blank" rel="noopener">${esc(D.FONTES[k][0])}</a>`;
const fontes = ks => `<p class="lbl sp-fonte">Fontes: ${ks.map(fonte).join(", ")}</p>`;
const lista = (xs, cls = "") => `<ul class="sp-l ${cls}">${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
const dataLonga = s => { const d = parse(s), t = `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`; return t[0].toUpperCase() + t.slice(1); };
export const diasAte = s => Math.round((parse(s) - parse(today())) / 864e5);

export function estadoSP(S) {
  if (!S.sp || typeof S.sp !== "object") S.sp = {};
  const d = { on: true, data: D.SP_DATA, feito: {}, etapas: {}, rh: {}, notas: "", pitch: {} };
  for (const k in d) if (S.sp[k] === undefined || S.sp[k] === null) S.sp[k] = d[k];
  return S.sp;
}
const st = () => estadoSP(ctx.getS());
const salvar = () => { ctx.save(); };

export function pararSP() { if (relogio) { clearInterval(relogio.t); relogio = null; } }
export function irParteSP(p) { if (PARTES.some(x => x[0] === p)) { parte = p; if (root) mostrar(); } }

export function montarSP(el, c) {
  ctx = c; root = el;
  el.innerHTML = `<div class="seg-c sp-seg" role="tablist" aria-label="Partes do Nível S&P">${PARTES.map(([k, l]) => `<button class="btn" type="button" data-sp="${k}" aria-pressed="${k === parte}">${l}</button>`).join("")}</div>
   ${PARTES.map(([k]) => `<div class="sp-pane" data-spp="${k}"></div>`).join("")}`;
  el.querySelector(".sp-seg").addEventListener("click", e => { const b = e.target.closest("[data-sp]"); if (!b) return; pararSP(); parte = b.dataset.sp; mostrar(); b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
  el.addEventListener("click", e => {
    const dk = e.target.closest("[data-deck-sp]"); if (dk) { e.preventDefault(); ctx.cartoesSP(); return; }
    const a = e.target.closest("[data-ir-sp]"); if (!a) return; e.preventDefault(); pararSP(); parte = a.dataset.irSp; mostrar(); window.scrollTo({ top: 0 });
  });
  mostrar();
}
const PINTA = { plano: pPlano, rh: pRH, empresa: pEmpresa, ratings: pRatings, metodo: pMetodo, estrut: pEstrut, regiao: pRegiao, treino: pTreino };
function mostrar() {
  root.querySelectorAll("[data-sp]").forEach(b => b.setAttribute("aria-pressed", b.dataset.sp === parte ? "true" : "false"));
  root.querySelectorAll("[data-spp]").forEach(p => { const on = p.dataset.spp === parte; p.hidden = !on; if (on) PINTA[parte](p); else p.innerHTML = ""; });
}
export function atualizarSP() { if (root && parte === "plano") mostrar(); }

/* ---------- PLANO ---------- */
const AGENDA = [
  [-3, [["a", "Ler as partes RH e A S&P (20 min)", "rh"], ["b", "Fazer os cartões da S&P do dia", "deck"]]],
  [-2, [["a", "Ajustar o pitch e gravar em português e em inglês, até 90 segundos", "rh"], ["b", "Responder em voz alta as perguntas 1 a 8 do RH", "treino"], ["c", "Ler um relatório da S&P (links em A S&P)", "empresa"]]],
  [-1, [["a", "Simulado do RH completo, metade em inglês", "treino"], ["b", "Escolher 3 perguntas para fazer", "rh"], ["c", "Revisar América do Sul e as notícias", "regiao"]]],
  [0, [["a", "Meia hora antes: pitch 2 vezes, câmera, áudio e a cola ao lado", null], ["b", "Logo depois: anotar tudo abaixo, enquanto lembra", null]]]
];
const ETAPAS = [["rh", "Conversa com o RH"], ["time", "Entrevista com o time"], ["teste", "Teste escrito ou técnico"], ["final", "Entrevista final presencial"]];
function pPlano(p) {
  const sp = st(), n = diasAte(sp.data);
  const quando = n > 1 ? `Em ${n} dias` : n === 1 ? "Amanhã" : n === 0 ? "Hoje" : `Foi em ${fmt(sp.data)}`;
  const feitos = AGENDA.reduce((a, [, it]) => a + it.filter(([k]) => sp.feito["ag" + AGENDA.findIndex(x => x[1] === it) + k]).length, 0), total = AGENDA.reduce((a, [, it]) => a + it.length, 0);
  p.innerHTML = `<div class="hero sp-hero">
    <div class="sp-h-cab"><p class="rot">Entrevista com o RH · S&P Global Ratings</p><h1>${quando}</h1><p class="lede">${esc(dataLonga(sp.data))}. Primeiro passo do processo de estágio em ratings, em São Paulo.</p>
     <label class="sp-dt">Data da entrevista <input type="date" id="spData" value="${esc(sp.data)}"></label></div>
    <div class="sp-etapas"><p class="rot">Etapas prováveis</p>${ETAPAS.map(([k, l]) => `<label class="chk"><input type="checkbox" data-etapa="${k}" ${sp.etapas[k] ? "checked" : ""}> ${esc(l)}</label>`).join("")}<p class="lbl">Marque quando passar. Em processos anteriores em São Paulo houve conversa com o time, prova e testes em inglês e espanhol.</p></div>
  </div>
  <div class="sp-ag-cab"><h3 class="mh">Até lá</h3><span class="pill${feitos === total ? " ok" : ""}">${feitos} de ${total} feitos</span></div>
  <div class="sp-dias">${AGENDA.map(([d, it], i) => { const dia = addDays(sp.data, d), hoje = dia === today(); return `<div class="sp-dia${hoje ? " hoje" : ""}"><p class="rot">${d === 0 ? "O dia" : d === -1 ? "Véspera" : `${-d} dias antes`}</p><b>${esc(dataLonga(dia))}</b>${it.map(([k, l, ir]) => { const id = "ag" + i + k; return `<label class="chk"><input type="checkbox" data-ag="${id}" ${sp.feito[id] ? "checked" : ""}> <span>${esc(l)}${ir === "deck" ? ` <a href="#cartoes" data-deck-sp>abrir</a>` : ir ? ` <a href="#sp" data-ir-sp="${ir}">abrir</a>` : ""}</span></label>`; }).join("")}</div>`; }).join("")}</div>
  <div class="sp-2">
   <div class="caixa"><h3 class="mh" style="margin-top:0">Como deve ser</h3>${lista([
     "Conversa curta, de 20 a 30 minutos, quase sempre por vídeo: trajetória, motivação, disponibilidade.",
     "Pode virar inglês no meio. Tenha o pitch e as 3 razões prontos nas duas línguas.",
     "Em processos anteriores em São Paulo, candidatos contam entrevistas com o time e gestores, uma prova, e testes escrito e oral em inglês e espanhol. Num deles, a prova foi uma redação: \"Por que o Brasil não cresce?\".",
     "O RH fica fora do país e pode demorar a responder. Mande um agradecimento curto no mesmo dia e, sem resposta em uma semana útil, um lembrete educado."])}
    ${fontes(["gd1", "gd2", "gd3"])}</div>
   <div class="caixa"><h3 class="mh" style="margin-top:0">A cola</h3><p>Uma página com o pitch, as 3 razões, as histórias, as perguntas para fazer e os números. Numa entrevista por vídeo, deixe ao lado da tela, sem ler.</p>${lista(["Câmera na altura dos olhos, luz de frente, fone com microfone.", "Link testado 15 minutos antes; celular no silencioso.", "Currículo e a descrição da vaga abertos numa aba.", "Água por perto. Se travar, \"deixa eu organizar a resposta\" e respire."])}<div class="wbtns"><button class="btn pri" type="button" id="spCola">${ico("printer")}Imprimir a cola</button><a class="btn" href="#sp" data-ir-sp="rh">Ir para o RH</a></div></div>
  </div>
  <div class="caixa sp-notas"><h3 class="mh" style="margin-top:0">Depois da entrevista</h3><p class="lbl">O que perguntaram, o que saiu bem, o que travou, nomes e próximos passos. Fica salvo aqui.</p><textarea id="spNotas" rows="6" aria-label="Anotações da entrevista">${esc(sp.notas || "")}</textarea></div>`;
  p.querySelector("#spData").onchange = e => { if (!e.target.value) return; sp.data = e.target.value; salvar(); mostrar(); ctx.refresh && ctx.refresh(); };
  p.querySelectorAll("[data-etapa]").forEach(b => b.onchange = () => { sp.etapas[b.dataset.etapa] = b.checked ? today() : ""; ctx.logAct && b.checked && ctx.logAct(); salvar(); });
  p.querySelectorAll("[data-ag]").forEach(b => b.onchange = () => { sp.feito[b.dataset.ag] = b.checked ? today() : ""; if (b.checked) ctx.logAct(); salvar(); mostrar(); });
  let tN = null; p.querySelector("#spNotas").oninput = e => { sp.notas = e.target.value.slice(0, 6000); clearTimeout(tN); tN = setTimeout(salvar, 500); };
  p.querySelector("#spCola").onclick = imprimirCola;
}

/* ---------- RH ---------- */
let lingua = "pt";
const palavras = t => (String(t).trim().match(/\S+/g) || []).length;
function pRH(p) {
  const sp = st(), txt = (sp.pitch && sp.pitch[lingua]) || D.PITCH[lingua];
  p.innerHTML = `<div class="caixa sp-pitch">
    <div class="sp-p-cab"><h3 class="mh" style="margin:0">Seu pitch: \"fale sobre você\"</h3><div class="seg-c sm" role="group" aria-label="Língua do pitch"><button class="btn" type="button" data-lg="pt" aria-pressed="${lingua === "pt"}">Português</button><button class="btn" type="button" data-lg="en" aria-pressed="${lingua === "en"}">English</button></div></div>
    <p class="lbl">Presente, o que te levou a crédito, por que a S&P. Edite as palavras que não soam suas: fica salvo. Meta: 60 a 90 segundos.</p>
    <textarea id="spPitch" rows="11" lang="${lingua}" aria-label="Texto do pitch">${esc(txt)}</textarea>
    <div class="sp-p-pe"><span class="lbl" id="spPal"></span><div class="wbtns"><button class="btn pri" type="button" id="spCrono">${ico("timer")}Cronometrar</button>${ctx.tts && ctx.tts() ? `<button class="btn" type="button" id="spOuvir">${ico("volume-2")}Ouvir</button>` : ""}<button class="btn" type="button" id="spModelo">Voltar ao modelo</button></div></div>
    <p class="sp-crono num" id="spT" hidden>0:00</p>
   </div>
   <h3 class="mh">Por que a S&P: as 3 razões</h3>
   <div class="sp-3">${D.PORQUES.map(([t, pt, en], i) => `<div class="fato"><span class="sp-n1 num">${i + 1}</span><b>${esc(t)}</b><p>${esc(pt)}</p><p class="lbl" lang="en">${esc(en)}</p></div>`).join("")}</div>
   ${fontes(["ca25", "vagaCR", "nac"])}
   <div class="caixa sp-faixa"><b>Por que sair do Bradesco:</b> comece pelo que aprendeu (como empresas grandes recebem, pagam e administram a liquidez), diga que quer a análise de crédito em si, e que esta vaga é o passo mais direto. Nada sobre sistemas, processos ou pessoas.</div>
   <h3 class="mh">Histórias no formato STAR</h3>
   <div class="sp-star">${D.HISTORIAS.map(h => `<article class="caixa"><h4>${esc(h.t)}</h4><p class="lbl">${esc(h.p)}</p><dl><dt>Situação</dt><dd>${esc(h.s)}</dd><dt>Tarefa</dt><dd>${esc(h.ta)}</dd><dt>Ação</dt><dd>${esc(h.a)}</dd><dt>Resultado</dt><dd>${esc(h.r)}</dd></dl><details><summary>Versão curta em inglês</summary><p lang="en">${esc(h.en)}</p></details></article>`).join("")}</div>
   <div class="caixa sp-faixa"><b>Ponto a desenvolver:</b> ${esc(D.FRAQUEZA.pt)}<details><summary>Em inglês</summary><p lang="en">${esc(D.FRAQUEZA.en)}</p></details><p class="lbl">${esc(D.FRAQUEZA.nota)}</p></div>
   <h3 class="mh">Perguntas prováveis e o roteiro de cada uma</h3>
   <div class="sp-qs">${D.RH.map((x, i) => qHtml(x, i + 1)).join("")}</div>
   <div class="sp-2">
    <div class="caixa"><h3 class="mh" style="margin-top:0">O que perguntar a eles</h3><ol class="sp-l">${D.PERGUNTAR.map(([pt, en]) => `<li>${esc(pt)}<br><span class="lbl" lang="en">${esc(en)}</span></li>`).join("")}</ol><p class="lbl">Escolha 2 ou 3. A última serve para qualquer entrevista.</p></div>
    <div class="caixa"><h3 class="mh" style="margin-top:0">O que não dizer</h3>${lista(D.NAO_DIGA)}</div>
   </div>
   ${fontes(["gd1", "gd2", "gd4", "vagaCR2"])}`;
  const ta = p.querySelector("#spPitch"), pal = p.querySelector("#spPal");
  const cresce = () => { ta.style.height = "auto"; ta.style.height = (ta.scrollHeight + 4) + "px"; };
  const conta = () => { const n = palavras(ta.value); pal.textContent = `${n} palavras, cerca de ${Math.round(n / 2.4)} segundos em voz alta`; cresce(); };
  conta(); requestAnimationFrame(cresce);
  let tS = null; ta.oninput = () => { conta(); sp.pitch = sp.pitch || {}; sp.pitch[lingua] = ta.value.slice(0, 3000); clearTimeout(tS); tS = setTimeout(salvar, 500); };
  p.querySelectorAll("[data-lg]").forEach(b => b.onclick = () => { pararSP(); lingua = b.dataset.lg; mostrar(); });
  p.querySelector("#spModelo").onclick = () => { if (sp.pitch) delete sp.pitch[lingua]; salvar(); mostrar(); toast("Pitch de volta ao modelo."); };
  const ou = p.querySelector("#spOuvir"); if (ou) ou.onclick = () => ctx.speak(ta.value, lingua === "en" ? "en" : "pt-BR");
  const bt = p.querySelector("#spCrono"), tt = p.querySelector("#spT");
  bt.onclick = () => {
    if (relogio) { const s = Math.round((Date.now() - relogio.t0) / 1000); pararSP(); bt.innerHTML = ico("timer") + "Cronometrar"; tt.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}${s > 90 ? ": passou de 90 segundos, corte uma frase" : s < 50 ? ": curto, pode respirar mais" : ": no tempo"}`; ctx.logAct(); salvar(); return; }
    tt.hidden = false; const t0 = Date.now(); relogio = { t0, t: setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); tt.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; tt.classList.toggle("alto", s > 90); }, 250) };
    bt.innerHTML = ico("circle-check") + "Parar"; tt.textContent = "0:00";
  };
}
const qHtml = (x, n) => `<details class="sp-q"><summary><span class="num">${n}</span><span><b>${esc(x.q)}</b><span class="lbl" lang="en">${esc(x.en)}</span></span></summary>${lista(x.r)}${x.x ? `<p class="sp-x">${ico("flag")}${esc(x.x)}</p>` : ""}</details>`;

/* ---------- A S&P ---------- */
const FATOS = [
  ["A S&P Global hoje", "Quatro divisões desde a cisão da Mobility, em 1/7/2026: Ratings, Market Intelligence, Energy e S&P Dow Jones Indices. A presidente e CEO é Martina Cheung.", ["mob"]],
  ["Números de 2025", "Receita de US$ 15,3 bilhões, alta de 8%. No quarto trimestre, a receita de Ratings subiu 12%, puxada por um aumento de 28% nas emissões faturadas.", ["res25", "res25b"]],
  ["Como uma agência ganha dinheiro", "Quem paga é o emissor. Há receita de transação, de emissões novas, e de não transação, de acompanhamento e programas; por isso o volume de emissões mexe com o resultado. A independência vem do comitê, dos critérios públicos e da regulação.", ["res25b"]],
  ["No Brasil", "Escritório na Av. Brigadeiro Faria Lima, 201. Desde 18/8/2025, os ratings na escala nacional (prefixo br) são produzidos pela S&P National Ratings Brasil, unidade da Standard & Poor's Ratings do Brasil Ltda., separados dos ratings na escala global.", ["nac2", "nac", "ender"]]
];
const VAGAS = [
  ["Finanças estruturadas", "Ratings de FIDCs, CRIs e CRAs no Brasil. O estagiário apoia os analistas seniores locais e o time regional.", "Inglês intermediário; cursos de Economia, Administração, Contabilidade, Atuária, Engenharia e afins.", "vagaSF"],
  ["Credit Ratings Analyst", "Time com base regional, que dá ratings sobretudo a emissores do Brasil, da Argentina e de outros países da América do Sul.", "Disponível para estágio de 1 ano ou mais, 30 horas por semana, inglês intermediário, Excel avançado; espanhol é diferencial.", "vagaCR2"],
  ["Corporates", "Alimentar o modelo-padrão com as demonstrações dos emissores e apoiar a análise de empresas.", "1,5 a 2 anos de estágio, 30 horas por semana, Excel avançado, atenção a detalhe.", "vagaCorp"],
  ["Infraestrutura", "Apoio à análise de projetos e concessões; o estagiário assiste a comitês de rating como ouvinte.", "Contrato de 2 anos.", "vagaInfra"]
];
const LER = [
  ["csn", "Um comunicado curto de rebaixamento: veja como o texto liga a alavancagem acima do esperado à nota e à perspectiva."],
  ["bb25", "A análise do Banco do Brasil: SACP bbb, rating BB e o porquê do teto soberano."],
  ["escnac", "A página da S&P sobre escala nacional e a S&P National Ratings."],
  ["metod", "Como a S&P avalia empresas não financeiras, em poucas páginas."]
];
const NUMEROS = [["US$ 15,3 bi", "receita da S&P Global em 2025 (+8%)"], ["+12%", "receita de Ratings no 4º tri de 2025"], ["4", "divisões desde 1/7/2026"], ["BB", "Brasil, estável; T&C BBB−"], ["13,75%", "Selic, mantida em 9/12"], ["18/8/2025", "criação da S&P National Ratings Brasil"], ["5,75%", "default de BB em 5 anos"]];
function pEmpresa(p) {
  p.innerHTML = `<div class="fatos">${FATOS.map(([t, x, f]) => `<div class="fato"><b>${esc(t)}</b><p>${esc(x)}</p>${f.length ? `<p class="lbl">Fonte: ${f.map(fonte).join(", ")}</p>` : ""}</div>`).join("")}</div>
   <h3 class="mh">Números para ter na ponta da língua</h3>
   <div class="sp-nums">${NUMEROS.map(([n, l]) => `<div><b class="num">${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
   <h3 class="mh">O time de São Paulo, pelas vagas de estágio</h3>
   <p class="lbl">Confirme no e-mail do processo qual é a sua; a preparação cobre as quatro.</p>
   <div class="segs">${VAGAS.map(([t, o, r, f], i) => `<div class="seg" style="--sc:var(--f${i % 5 + 1})"><h4>${esc(t)}</h4><p>${esc(o)}</p><dl><dt>Pede</dt><dd>${esc(r)}</dd><dt>Fonte</dt><dd>${fonte(f)}</dd></dl></div>`).join("")}</div>
   <div class="caixa"><h3 class="mh" style="margin-top:0">Leia antes da entrevista</h3><p>Uma pergunta que já apareceu: \"você já leu algum relatório nosso? O que achou?\". Leia um destes e tenha uma frase pronta.</p><ol class="sp-l">${LER.map(([k, t]) => `<li>${fonte(k)}: ${esc(t)}</li>`).join("")}</ol>${fontes(["gd2"])}</div>
   <div class="caixa sp-faixa"><b>Concorrentes:</b> Moody's e Fitch no mundo. No Brasil, a escala nacional também tem Moody's Local, Fitch e agências locais menores. As três grandes dão rating ao Brasil por contrato com o Tesouro. <span class="lbl">Fonte: ${fonte("tesouro")}</span></div>`;
}

/* ---------- RATINGS ---------- */
function escada(modo) {
  const paises = {}; D.SOBERANOS.forEach(s => { (paises[s.r] = paises[s.r] || []).push(s.p); });
  const mx = 46.53;
  return `<div class="sp-esc" data-modo="${modo}">${D.ESCADA.map(([cat, ns]) => {
    const df = D.DEFAULTS[cat], lado = modo === "def" ? (df ? `<span class="sp-bar"><i style="width:${Math.max(0.6, df[2] / mx * 100).toFixed(1)}%"></i></span><b class="num">${num(df[2], 2)}%</b>` : "") : ns.filter(n => paises[n]).map(n => paises[n].map(x => `<span class="sp-pais">${esc(x)} <b>${esc(n)}</b></span>`).join("")).join("");
    return `${cat === "BB" ? `<div class="sp-esc-linha"><span>grau de investimento ↑</span><span>↓ grau especulativo</span></div>` : ""}<div class="sp-esc-r"><span class="sp-esc-c">${esc(cat)}</span><span class="sp-esc-ns">${ns.map(n => `<span class="sp-nt${n === "BB" ? " brasil" : ""}${modo === "pais" && paises[n] ? " tem" : ""}">${esc(n)}</span>`).join("")}</span><span class="sp-esc-x">${lado}</span></div>`;
  }).join("")}<div class="sp-esc-r d"><span class="sp-esc-c">SD/D</span><span class="sp-esc-ns"><span class="sp-nt">SD</span><span class="sp-nt">D</span></span><span class="sp-esc-x lbl">${modo === "def" ? "default" : ""}</span></div></div>`;
}
const PROC = [
  ["Pedido", "O emissor contrata o rating; forma-se o time analítico."],
  ["Informação", "Demonstrações, projeções, documentos da operação e reunião com a administração."],
  ["Análise", "Pelos critérios publicados. O analista principal escreve a análise e a recomendação."],
  ["Comitê", "Discussão e voto. Decide a maioria, não o analista."],
  ["Comunicação", "O emissor é avisado antes da publicação e pode pedir revisão se trouxer informação nova."],
  ["Publicação", "Rating, perspectiva e o relatório com os fundamentos e o que mudaria a nota."],
  ["Monitoramento", "Resultados e eventos são acompanhados, com revisão completa pelo menos uma vez por ano."]
];
function pRatings(p) {
  p.innerHTML = `<div class="sp-2">
    <div class="caixa"><h3 class="mh" style="margin-top:0">O que um rating é</h3>${lista(["Uma opinião, olhando para frente, sobre a capacidade e a disposição de pagar as dívidas em dia.", "Uma ordenação relativa: BB tem mais risco de default do que BBB, ao longo do tempo.", "Considera a chance de default, a prioridade de pagamento, a recuperação esperada e a estabilidade do crédito."])}</div>
    <div class="caixa"><h3 class="mh" style="margin-top:0">O que não é</h3>${lista(["Recomendação de compra ou venda.", "Garantia de pagamento.", "Opinião sobre preço, liquidez de mercado ou valor da empresa."])}</div>
   </div>
   <h3 class="mh">A escala e o risco de cada degrau</h3>
   <p class="lbl">Default acumulado em 5 anos, empresas no mundo, 1981 a 2024. Do BBB para o BB o risco quadruplica; do BB para o B, quase triplica.</p>
   ${escada("def")}
   ${fontes(["def", "defin"])}
   <div class="sp-2">
    <div class="fato"><b>Perspectiva (outlook)</b><p>Direção provável em 6 meses a 2 anos: positiva, negativa, estável ou em desenvolvimento. Positiva ou negativa indica ao menos uma chance em três de mudança.</p></div>
    <div class="fato"><b>CreditWatch</b><p>Horizonte curto, em geral 90 dias, quando um evento pode mudar a nota; a chance é de cerca de uma em duas. Em nov/2025, a S&P rebaixou o BRB para B− e o pôs em CreditWatch negativo por causa de uma investigação de fraude.</p><p class="lbl">Fonte: ${fonte("brb")}</p></div>
   </div>
   <h3 class="mh">Como nasce um rating</h3>
   <ol class="sp-proc">${PROC.map(([t, x]) => `<li><b>${esc(t)}</b><span>${esc(x)}</span></li>`).join("")}</ol>
   <div class="sp-2">
    <div class="caixa"><h3 class="mh" style="margin-top:0">Escala global</h3><p>Compara emissores do mundo todo e inclui o risco do país. O Brasil é BB; o rating de uma empresa brasileira raramente passa disso.</p><p>Ex.: a Neoenergia, com cerca de 90% do EBITDA em atividades reguladas, tem âncora bb, SACP bb e rating BB, estável. Juro doméstico alto e investimentos pesados aparecem como riscos.</p><p class="lbl">Fonte: ${fonte("neo")}</p></div>
    <div class="caixa"><h3 class="mh" style="margin-top:0">Escala nacional (br)</h3><p>Ordena o risco só dentro do Brasil: brAAA é o melhor crédito do país. Não se compara com a escala nacional de outro país. Desde 18/8/2025, é produzida pela S&P National Ratings Brasil, com metodologias próprias. Também há nota de recuperação nessa escala, como br3.</p><p class="lbl">Fontes: ${fonte("nac")}, ${fonte("orizon")}</p></div>
   </div>
   <div class="caixa"><h3 class="mh" style="margin-top:0">Teto soberano e T&C</h3>
    <p>Uma empresa só fica acima do rating do país se passar num teste de estresse de default do governo, e ainda assim dentro da avaliação de transferência e conversibilidade (T&C): o risco de o governo travar a troca de reais por dólares. No Brasil, a T&C é BBB−.</p>
    ${lista(["Banco do Brasil: perfil individual (SACP) bbb, rating BB. A exposição a ativos domésticos limita os bancos ao rating do país, um ajuste de −3 degraus.", "Ecopetrol: quando a S&P cortou a Colômbia para BB− em 8/4/2026, a empresa caiu junto, embora o SACP tenha ficado em bb+."])}
    ${fontes(["bb25", "col", "brsob"])}</div>
   <div class="caixa sp-faixa"><b>Default, para a S&P:</b> deixar de pagar juros ou principal no prazo (depois do período de cura), pedir recuperação judicial ou falência, ou fazer uma troca de dívida em dificuldade em que o credor recebe menos do que foi prometido. As notas são SD (default seletivo) e D.</div>`;
}

/* ---------- METODOLOGIA ---------- */
let mSel = { r: 2, c: 3 }, mFFO = "21,5", mDiv = "2,6";
const lerN = s => Number(String(s).replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, ""));
function pMetodo(p) {
  p.innerHTML = `<div class="sp-fluxo" aria-label="Do risco de negócio ao rating">
    <div class="sp-fx dupla"><span><b>Risco de negócio</b><small>país, setor, posição competitiva</small></span><span><b>Risco financeiro</b><small>caixa contra dívida</small></span></div>
    <i aria-hidden="true">→</i><div class="sp-fx"><b>Âncora</b><small>a matriz</small></div>
    <i aria-hidden="true">→</i><div class="sp-fx"><b>Modificadores</b><small>diversificação, estrutura de capital, política financeira, liquidez, governança, pares</small></div>
    <i aria-hidden="true">→</i><div class="sp-fx"><b>SACP</b><small>perfil individual</small></div>
    <i aria-hidden="true">→</i><div class="sp-fx"><b>Suporte e teto</b><small>grupo, governo, soberano</small></div>
    <i aria-hidden="true">→</i><div class="sp-fx forte"><b>Rating do emissor</b><small>e das emissões, pela recuperação</small></div>
   </div>
   <p class="lbl">O risco de negócio pesa mais nas âncoras de grau de investimento; o financeiro, nas de grau especulativo. ${fonte("metod24")}</p>
   <div class="caixa sp-ancora"><h3 class="mh" style="margin-top:0">Monte a âncora</h3>
    <div class="sp-anc-in"><label>FFO/dívida <span><input id="spFFO" inputmode="decimal" value="${esc(mFFO)}"> %</span></label><label>Dívida/EBITDA <span><input id="spDiv" inputmode="decimal" value="${esc(mDiv)}"> x</span></label><p class="lbl" id="spLeit"></p></div>
    <div class="sp-mx" role="grid" aria-label="Matriz de âncora">
     <div class="sp-mx-c canto">negócio ↓ · financeiro →</div>${D.FRP.map((f, j) => `<div class="sp-mx-c cab" data-col="${j}">${j + 1}<small>${esc(f)}</small></div>`).join("")}
     ${D.MATRIZ.map((row, i) => `<div class="sp-mx-c cab lin" data-lin="${i}">${i + 1}<small>${esc(D.BRP[i])}</small></div>${row.map((v, j) => `<button type="button" class="sp-mx-c" data-r="${i}" data-c="${j}">${esc(v).replace("/", "/<wbr>")}</button>`).join("")}`).join("")}
    </div>
    <p class="lbl sp-mx-leg">Linhas, risco de negócio: 1 excelente, 2 forte, 3 satisfatório, 4 razoável, 5 fraco, 6 vulnerável. Colunas, risco financeiro: 1 mínimo, 2 modesto, 3 intermediário, 4 significativo, 5 agressivo, 6 muito alavancado.</p>
    <p id="spAnc" class="sp-anc-r" aria-live="polite"></p>
   </div>
   <h3 class="mh">As faixas do risco financeiro (volatilidade padrão)</h3>
   <div class="tblw caixa"><table class="tbl stack"><thead><tr><th>Risco financeiro</th><th>FFO/dívida</th><th>Dívida/EBITDA</th><th>EBITDA/juros</th><th>(FFO + juros)/juros</th></tr></thead><tbody>${D.FAIXAS.map(r => `<tr><td><b>${esc(r[0])}</b></td><td data-l="FFO/dívida">${esc(r[1])}</td><td data-l="Dívida/EBITDA">${esc(r[2])}</td><td data-l="EBITDA/juros">${esc(r[3])}</td><td data-l="(FFO+juros)/juros">${esc(r[4])}</td></tr>`).join("")}</tbody></table></div>
   <p class="lbl">Setores estáveis, como concessionárias reguladas, usam faixas mais folgadas; setores voláteis, mais apertadas. Quando os dois índices centrais apontam faixas diferentes, os complementares e as projeções ajudam a decidir. ${fonte("metod")}</p>
   <div class="sp-2">
    <div class="caixa"><h3 class="mh" style="margin-top:0">Os ajustes</h3>${lista(["Dívida ajustada: dívida financeira + arrendamentos + déficit de pensão + parte de híbridos tratada como dívida + outras obrigações parecidas com dívida − caixa disponível.", "FFO: EBITDA − juros líquidos pagos − impostos correntes.", "FOCF: caixa operacional − capex. DCF: FOCF − dividendos.", "Os índices usam a média ponderada de anos passados e projetados, não só o último balanço."])}</div>
    <div class="caixa"><h3 class="mh" style="margin-top:0">Liquidez: fontes sobre usos, 12 meses</h3><div class="tblw"><table class="tbl"><tbody>
     <tr><td>Excepcional</td><td>2x ou mais</td></tr><tr><td>Forte</td><td>1,5x ou mais</td></tr><tr><td>Adequada</td><td>1,2x ou mais</td></tr><tr><td>Abaixo de adequada</td><td>SACP limitado a bb+</td></tr><tr><td>Fraca</td><td>SACP limitado a b−</td></tr></tbody></table></div>
     <p class="lbl">Além da conta, há testes qualitativos: relação com bancos, folga em covenants, acesso ao mercado. ${fonte("liq")}</p></div>
   </div>
   <div class="caixa"><h3 class="mh" style="margin-top:0">Bancos: o caminho é outro</h3><p>A âncora vem do BICRA, a avaliação do risco econômico e do setor bancário do país. Depois entram posição de negócio, capital e rentabilidade, posição de risco, funding e liquidez. Por fim, suporte e teto soberano.</p>
    <div class="tblw"><table class="tbl stack"><thead><tr><th>Banco do Brasil</th><th>Avaliação</th><th>Ajuste</th></tr></thead><tbody>
     <tr><td>Âncora (bancos no Brasil)</td><td data-l="Avaliação">bb+</td><td data-l="Ajuste">ponto de partida</td></tr><tr><td>Posição de negócio</td><td data-l="Avaliação">Muito forte</td><td data-l="Ajuste">+2</td></tr><tr><td>Capital e rentabilidade</td><td data-l="Avaliação">Moderado</td><td data-l="Ajuste">0</td></tr><tr><td>Posição de risco</td><td data-l="Avaliação">Adequada</td><td data-l="Ajuste">0</td></tr><tr><td>Funding e liquidez</td><td data-l="Avaliação">Forte e adequada</td><td data-l="Ajuste">0</td></tr><tr><td><b>SACP</b></td><td data-l="Avaliação"><b>bbb</b></td><td data-l="Ajuste"></td></tr><tr><td>Teto soberano</td><td data-l="Avaliação">fator adicional</td><td data-l="Ajuste">−3</td></tr><tr><td><b>Rating do emissor</b></td><td data-l="Avaliação"><b>BB, estável</b></td><td data-l="Ajuste"></td></tr></tbody></table></div>
    ${fontes(["bb24", "bb25"])}
    <p>Em dezembro de 2026, a Moody's cortou a avaliação individual do banco de ba1 para ba2 e manteve o rating, pelo suporte esperado do governo. É a mesma lógica: o perfil individual piora, a nota final não se move.</p>${fontes(["moodysbb", "moodysbb2"])}</div>
   <h3 class="mh">Recuperação: quantos degraus a emissão anda</h3>
   <div class="tblw caixa"><table class="tbl"><thead><tr><th>Nota</th><th>Recuperação esperada</th><th>Degraus sobre o emissor</th></tr></thead><tbody>${D.RECUP.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td><b>${esc(r[2])}</b></td></tr>`).join("")}</tbody></table></div>
   <p class="lbl">Vale para emissores em grau especulativo. Ex.: emissor BB com debênture de recuperação 60% (nota 3) fica BB; com 20% (nota 5), BB−.</p>`;
  const marcar = () => {
    p.querySelectorAll(".sp-mx-c").forEach(c => c.classList.remove("on", "lin-on", "col-on"));
    p.querySelectorAll(`[data-r="${mSel.r}"]`).forEach(c => c.classList.add("lin-on"));
    p.querySelectorAll(`[data-c="${mSel.c}"]`).forEach(c => c.classList.add("col-on"));
    const cel = p.querySelector(`[data-r="${mSel.r}"][data-c="${mSel.c}"]`); if (cel) cel.classList.add("on");
    const v = D.MATRIZ[mSel.r][mSel.c];
    p.querySelector("#spAnc").innerHTML = `Risco de negócio <b>${mSel.r + 1}, ${esc(D.BRP[mSel.r].toLowerCase())}</b> com risco financeiro <b>${mSel.c + 1}, ${esc(D.FRP[mSel.c].toLowerCase())}</b>: âncora <b class="num">${esc(v)}</b>.${v.includes("/") ? " Célula com duas notas: o analista escolhe pela posição da empresa dentro das faixas." : ""}`;
  };
  const ler = () => {
    const f = lerN(p.querySelector("#spFFO").value), d = lerN(p.querySelector("#spDiv").value);
    mFFO = p.querySelector("#spFFO").value; mDiv = p.querySelector("#spDiv").value;
    if (!Number.isFinite(f) || !Number.isFinite(d) || d <= 0) { p.querySelector("#spLeit").textContent = "Digite os dois índices."; return; }
    const a = D.frpPorFFO(f), b = D.frpPorDiv(d);
    p.querySelector("#spLeit").textContent = a === b ? `Os dois apontam ${D.FRP[a].toLowerCase()} (${a + 1}).` : `FFO/dívida aponta ${D.FRP[a].toLowerCase()} (${a + 1}); dívida/EBITDA, ${D.FRP[b].toLowerCase()} (${b + 1}). Na dúvida, olhe a cobertura de juros.`;
    mSel.c = Math.max(a, b); marcar();
  };
  p.querySelectorAll("button[data-r]").forEach(b => b.onclick = () => { mSel = { r: +b.dataset.r, c: +b.dataset.c }; marcar(); });
  p.querySelectorAll("[data-lin]").forEach(b => b.onclick = () => { mSel.r = +b.dataset.lin; marcar(); });
  p.querySelector("#spFFO").oninput = ler; p.querySelector("#spDiv").oninput = ler;
  ler();
}

/* ---------- ESTRUTURADOS ---------- */
const PILARES = [
  ["A carteira", "Atraso e perda por safra, concentração por sacado e cedente, diluição, prazo. O cenário-base de perda vem do histórico."],
  ["A estrutura", "Ordem de pagamentos (cascata), subordinação, excesso de spread, reservas e gatilhos que aceleram a amortização da sênior."],
  ["O jurídico", "Cessão perfeita, segregação dos recebíveis e o que acontece se o cedente quebrar."],
  ["A operação", "Cedente, servicer, custodiante e administrador: quem cobra, quem confere e o que acontece se um deles falhar."],
  ["As contrapartes", "Bancos das contas, quem guarda o caixa e quem faz o hedge: o risco de o dinheiro ficar preso no caminho."]
];
const GLOSS = [
  ["Cedente", "Quem origina os recebíveis e os vende ao fundo."], ["Sacado", "Quem deve pagar o recebível, como o cliente da duplicata."],
  ["Coobrigação", "Quando o cedente responde pelo recebível que não for pago."], ["Subordinação", "Cotas que absorvem as primeiras perdas e protegem a sênior."],
  ["Sobrecolateralização", "Carteira maior do que as cotas que ela paga."], ["Excesso de spread", "A taxa da carteira acima do custo das cotas: o primeiro colchão contra perdas."],
  ["Safra (vintage)", "Recebíveis originados no mesmo período, acompanhados juntos ao longo do tempo."], ["Diluição", "O que some da carteira sem ser calote: devoluções, descontos, cancelamentos."],
  ["Eventos de avaliação", "Gatilhos, como subordinação abaixo do mínimo, que podem parar novas compras ou acelerar a amortização."], ["Commingling", "Risco de o dinheiro cobrado se misturar com o caixa do cedente antes de chegar ao fundo."],
  ["Servicer", "Quem cobra e administra a carteira no dia a dia."], ["(sf)", "Sufixo que marca rating de finanças estruturadas."]
];
let perda = 12;
function pEstrut(p) {
  p.innerHTML = `<p class="lede sp-lede">A pergunta de um rating estruturado: quanto estresse esta cota aguenta antes de perder dinheiro? Quanto mais aguenta, maior a nota. O sufixo (sf) marca esses ratings.</p>
   <div class="sp-5">${PILARES.map(([t, x], i) => `<div class="fato"><span class="sp-n1 num">${i + 1}</span><b>${esc(t)}</b><p>${esc(x)}</p></div>`).join("")}</div>
   <div class="caixa sp-fidc"><h3 class="mh" style="margin-top:0">A cascata de perdas de um FIDC</h3>
    <div class="sp-fidc-g"><div class="sp-pilha" aria-hidden="true">
      <div class="sp-tr" data-t="sen" style="flex:70"><i></i><span><b>Sênior 70%</b><small></small></span></div>
      <div class="sp-tr" data-t="mez" style="flex:10"><i></i><span><b>Mezanino 10%</b><small></small></span></div>
      <div class="sp-tr" data-t="sub" style="flex:20"><i></i><span><b>Subordinada 20%</b><small></small></span></div>
     </div>
     <div><label class="sp-rng">Perda da carteira <input type="range" id="spPerda" min="0" max="45" step="1" value="${perda}"><b class="num" id="spPv"></b></label><p id="spPx" aria-live="polite"></p>
      <p class="lbl">A perda entra por baixo; os pagamentos saem por cima. Com 30% de proteção abaixo dela, a sênior só perde se a carteira perder mais de 30%. Por isso o rating da sênior depende de quantas vezes esse colchão cobre a perda esperada.</p></div></div>
   </div>
   <div class="sp-2">
    <div class="caixa"><h3 class="mh" style="margin-top:0">CRI e CRA</h3><p>Títulos de securitização de recebíveis imobiliários e do agronegócio, emitidos por securitizadoras.</p>${lista(["Lastro numa empresa só: o rating segue o risco dela. Em jul/2026, a S&P National Ratings rebaixou a SLC Agrícola de brAA para brAA−, e dois CRAs de risco SLC caíram junto, para brAA− (sf).", "Lastro pulverizado: a análise é de carteira e estrutura, como num FIDC."])}${fontes(["slc"])}</div>
    <div class="caixa"><h3 class="mh" style="margin-top:0">Infraestrutura</h3>${lista(["Duas fases: construção (risco de obra, custo e prazo) e operação (demanda, tarifa, custos).", "Métrica central: ICSD (DSCR), o caixa do projeto sobre o serviço da dívida, no caso-base e sob estresse.", "Contrato, regulação e contraparte (quem paga a tarifa) pesam tanto quanto os números."])}</div>
   </div>
   <h3 class="mh">Glossário</h3>
   <div class="sp-gl">${GLOSS.map(([t, x]) => `<div><b>${esc(t)}</b><span>${esc(x)}</span></div>`).join("")}</div>`;
  const rng = p.querySelector("#spPerda");
  const desenha = () => {
    perda = +rng.value; const L = perda, sub = Math.min(L, 20), mez = Math.min(Math.max(L - 20, 0), 10), sen = Math.max(L - 30, 0);
    const pe = { sub: sub / 20, mez: mez / 10, sen: sen / 70 };
    p.querySelector("#spPv").textContent = L + "%";
    p.querySelectorAll(".sp-tr").forEach(t => { const k = t.dataset.t, v = pe[k]; t.querySelector("i").style.height = (v * 100).toFixed(1) + "%"; t.querySelector("small").textContent = v ? `perde ${num(v * 100, 0)}% do valor` : "intacta"; t.classList.toggle("toca", v > 0); });
    p.querySelector("#spPx").innerHTML = L <= 20 ? `Com ${L}% de perda, só a <b>subordinada</b> sofre${L ? ` (${num(sub / 20 * 100, 0)}% dela)` : ""}. Mezanino e sênior intactas.` : L <= 30 ? `A subordinada acabou; o <b>mezanino</b> perde ${num(mez / 10 * 100, 0)}%. A sênior segue intacta.` : `Perda acima de 30%: a <b>sênior</b> começa a perder (${num(sen / 70 * 100, 1)}% do valor).`;
  };
  rng.oninput = desenha; desenha();
}

/* ---------- AMÉRICA DO SUL ---------- */
function pRegiao(p) {
  p.innerHTML = `<p class="lede sp-lede">O time de São Paulo cobre outros países da região, e numa entrevista de Student Worker perguntaram: \"qual a situação atual da Argentina? E do Chile? E do Equador?\". Ratings soberanos da S&P em moeda estrangeira, dezembro de 2026.</p>
   ${fontes(["gd2"])}
   <div class="sp-reg-g">${escada("pais")}
    <div class="sp-sob">${D.SOBERANOS.map(s => `<article class="fato"><div class="sp-sob-c"><b>${esc(s.p)}</b><span class="pill${s.r.startsWith("A") || s.r.startsWith("BBB") ? " ok" : ""}">${esc(s.r)}, ${esc(s.o)}</span></div><p class="lbl">${esc(s.m)}</p><p>${esc(s.f)}</p><p class="lbl">Fonte: ${s.src.map(fonte).join(", ")}</p></article>`).join("")}</div></div>
   <div class="caixa"><h3 class="mh" style="margin-top:0">Brasil: por que BB, e o que mudaria</h3>${lista(["Pesa: déficits fiscais grandes e dívida pública em alta, com crescimento baixo.", "Sustenta: posição externa forte, com exportações de commodities; real negociado livremente; banco central autônomo com metas de inflação.", "Para subir: medidas que aumentem os superávits primários e reduzam a rigidez do orçamento. A S&P não espera isso antes de passar a eleição de 2026.", "Juros: Selic mantida em 13,75% em 9/12/2026, a segunda pausa depois de cinco cortes desde 15%."])}${fontes(["brsob", "brsob2", "selic", "selic2"])}</div>`;
}

/* ---------- TREINO ---------- */
let tr = { modo: "rh", lg: "pt", atual: null, aberto: false, passo: 0 };
function pTreino(p) {
  const sp = st(), banco = tr.modo === "rh" ? D.RH : D.TEC, bem = banco.filter(x => sp.rh[x.id] === 1).length, x = tr.atual && banco.find(b => b.id === tr.atual);
  p.innerHTML = `<div class="caixa sp-sim"><div class="sp-p-cab"><h3 class="mh" style="margin:0">Simulado de entrevista</h3><span class="pill${bem === banco.length ? " ok" : ""}">${bem} de ${banco.length} respondidas bem</span></div>
    <div class="sp-sim-op"><div class="seg-c sm" role="group" aria-label="Tipo de pergunta"><button class="btn" type="button" data-md="rh" aria-pressed="${tr.modo === "rh"}">RH</button><button class="btn" type="button" data-md="tec" aria-pressed="${tr.modo === "tec"}">Técnica</button></div>
     <div class="seg-c sm" role="group" aria-label="Língua"><button class="btn" type="button" data-tl="pt" aria-pressed="${tr.lg === "pt"}">Português</button><button class="btn" type="button" data-tl="en" aria-pressed="${tr.lg === "en"}">English</button></div></div>
    ${x ? `<p class="sp-sim-q"${tr.lg === "en" ? ' lang="en"' : ""}>${esc(tr.lg === "en" ? x.en : x.q)}</p><p class="sp-crono num" id="spT2">0:00</p>
     ${tr.aberto ? `<div class="sp-sim-r">${lista(x.r)}${x.x ? `<p class="sp-x">${ico("flag")}${esc(x.x)}</p>` : ""}</div><div class="wbtns"><button class="btn nao" type="button" data-nota="0">Preciso treinar</button><button class="btn sim" type="button" data-nota="1">Respondi bem</button></div>` : `<div class="wbtns"><button class="btn pri" type="button" id="spVer">Ver o roteiro</button>${ctx.tts && ctx.tts() ? `<button class="btn" type="button" id="spOuvQ">${ico("volume-2")}Ouvir a pergunta</button>` : ""}<button class="btn" type="button" id="spOutra">Outra pergunta</button></div>`}`
     : `<p>Uma pergunta por vez, com cronômetro. Responda em voz alta, em até 2 minutos, e só depois abra o roteiro.</p><div class="wbtns"><button class="btn pri" type="button" id="spSort">${ico("play")}Sortear pergunta</button></div>`}
   </div>
   <div class="caixa sp-case"><h3 class="mh" style="margin-top:0">Case: dê o rating</h3><p><b>${esc(D.CASE.t)}</b> ${esc(D.CASE.sub)}</p>
    <div class="sp-case-g">${[D.CASE.dados.slice(0, 4), D.CASE.dados.slice(4)].map((ds, i) => `<div class="tblw"><table class="tbl sp-case-t"><thead><tr><th>${i ? "Balanço e liquidez" : "Resultado"}</th><th></th></tr></thead><tbody>${ds.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="v">${esc(v)}</td></tr>`).join("")}</tbody></table></div>`).join("")}</div>
    <p class="lbl">${esc(D.CASE.neg)}</p><p>Resolva no papel antes. Depois abra passo a passo e compare.</p>
    <ol class="sp-passos">${D.CASE.passos.slice(0, tr.passo).map(([t, v]) => `<li><b>${esc(t)}</b><span>${esc(v)}</span></li>`).join("")}</ol>
    ${tr.passo < D.CASE.passos.length ? `<div class="wbtns"><button class="btn pri" type="button" id="spPasso">${tr.passo ? "Próximo passo" : "Abrir o primeiro passo"}</button>${tr.passo ? `<button class="btn" type="button" id="spTudo">Mostrar tudo</button>` : ""}</div>` : `<div class="sp-rac"><p class="rot">Como a S&P escreveria</p><p>${esc(D.CASE.pt)}</p><p lang="en">${esc(D.CASE.en)}</p><div class="wbtns">${ctx.tts && ctx.tts() ? `<button class="btn" type="button" id="spOuvC">${ico("volume-2")}Ouvir em inglês</button>` : ""}<button class="btn" type="button" id="spZera">Fazer de novo</button></div></div>`}
   </div>
   <div class="atl-g sp-atl">
    <button class="atl" type="button" id="spCards">${ico("layers")}<span><b>Cartões da S&P</b><small>${D.SP_CARDS.length} cartões, revisão espaçada</small></span></button>
    <button class="atl" type="button" id="spContas">${ico("calculator")}<span><b>Contas da S&P</b><small>FFO, alavancagem, liquidez, recuperação, FIDC</small></span></button>
    <button class="atl" type="button" id="spSab">${ico("messages-square")}<span><b>Sabatina S&P</b><small>O Claude faz a entrevista</small></span></button>
    <button class="atl" type="button" id="spImp">${ico("printer")}<span><b>Imprimir a cola</b><small>Uma página para o dia</small></span></button>
   </div>
   <label class="chk sp-on"><input type="checkbox" id="spOn" ${sp.on !== false ? "checked" : ""}> Incluir os cartões da S&P na revisão diária</label>`;
  const sortear = () => { const pend = banco.filter(b => sp.rh[b.id] !== 1 && b.id !== tr.atual), pool = pend.length ? pend : banco.filter(b => b.id !== tr.atual); tr.atual = pool[Math.floor(Math.random() * pool.length)].id; tr.aberto = false; pararSP(); mostrar(); iniciarCrono(p); };
  p.querySelectorAll("[data-md]").forEach(b => b.onclick = () => { tr.modo = b.dataset.md; tr.atual = null; tr.aberto = false; pararSP(); mostrar(); });
  p.querySelectorAll("[data-tl]").forEach(b => b.onclick = () => { tr.lg = b.dataset.tl; const keep = !!tr.atual; pararSP(); mostrar(); if (keep && !tr.aberto) iniciarCrono(p); });
  const so = p.querySelector("#spSort"); if (so) so.onclick = sortear;
  const ou = p.querySelector("#spOutra"); if (ou) ou.onclick = sortear;
  const ve = p.querySelector("#spVer"); if (ve) ve.onclick = () => { tr.aberto = true; pararSP(); mostrar(); };
  const oq = p.querySelector("#spOuvQ"); if (oq && x) oq.onclick = () => ctx.speak(tr.lg === "en" ? x.en : x.q, tr.lg === "en" ? "en" : "pt-BR");
  p.querySelectorAll("[data-nota]").forEach(b => b.onclick = () => { sp.rh[tr.atual] = +b.dataset.nota; ctx.logAct(); salvar(); if (b.dataset.nota === "0" && ctx.addErr) ctx.addErr(`Entrevista S&P: ${x.q}`, 0); sortear(); });
  const ps = p.querySelector("#spPasso"); if (ps) ps.onclick = () => { tr.passo++; if (tr.passo === D.CASE.passos.length) ctx.logAct(); mostrar(); };
  const tu = p.querySelector("#spTudo"); if (tu) tu.onclick = () => { tr.passo = D.CASE.passos.length; ctx.logAct(); mostrar(); };
  const zc = p.querySelector("#spZera"); if (zc) zc.onclick = () => { tr.passo = 0; mostrar(); };
  const oc = p.querySelector("#spOuvC"); if (oc) oc.onclick = () => ctx.speak(D.CASE.en, "en");
  p.querySelector("#spCards").onclick = () => ctx.cartoesSP();
  p.querySelector("#spContas").onclick = () => ctx.contasSP();
  p.querySelector("#spSab").onclick = () => ctx.sabatinaSP();
  p.querySelector("#spImp").onclick = imprimirCola;
  p.querySelector("#spOn").onchange = e => { sp.on = e.target.checked; salvar(); ctx.refresh(); toast(sp.on ? "Os cartões da S&P entram na revisão diária." : "Os cartões da S&P saíram da revisão diária. O botão Cartões da S&P continua funcionando."); };
  if (tr.atual && !tr.aberto) iniciarCrono(p);
}
function iniciarCrono(p) {
  const el = p.querySelector("#spT2"); if (!el) return;
  pararSP(); const t0 = Date.now();
  relogio = { t0, t: setInterval(() => { if (!el.isConnected) { pararSP(); return; } const s = Math.round((Date.now() - t0) / 1000); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; el.classList.toggle("alto", s > 120); }, 250) };
}

/* ---------- a cola para imprimir ---------- */
function imprimirCola() {
  const sp = st(), pt = (sp.pitch && sp.pitch.pt) || D.PITCH.pt, en = (sp.pitch && sp.pitch.en) || D.PITCH.en;
  ctx.imprimir(`<h1>S&P Global Ratings: a cola</h1><p>Entrevista com o RH: ${esc(dataLonga(sp.data))}.</p>
   <h2>Pitch</h2>${pt.split(/\n+/).map(x => `<p>${esc(x)}</p>`).join("")}<p class="pr-en">${esc(en.split(/\n+/)[0])}</p>
   <h2>Por que a S&P</h2><ol>${D.PORQUES.map(([t, x]) => `<li><b>${esc(t)}:</b> ${esc(x)}</li>`).join("")}</ol>
   <h2>Histórias</h2><ul>${D.HISTORIAS.map(h => `<li><b>${esc(h.t)}:</b> ${esc(h.a)}</li>`).join("")}</ul>
   <h2>A desenvolver</h2><p>${esc(D.FRAQUEZA.pt)}</p>
   <h2>Perguntar</h2><ol>${D.PERGUNTAR.slice(0, 4).map(([x]) => `<li>${esc(x)}</li>`).join("")}</ol>
   <h2>Números</h2><ul>${NUMEROS.map(([n, l]) => `<li><b>${esc(n)}</b>: ${esc(l)}</li>`).join("")}</ul>
   <h2>Não dizer</h2><ul>${D.NAO_DIGA.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`);
}
