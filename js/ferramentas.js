/* Ferramentas: calculadoras para mexer nos números de cada conceito. Valores iniciais são exemplos. */
import { esc, num, pct } from "./util.js";
import { montarPlanilha } from "./planilha.js";

export const F = [
 {id:"credito",nome:"Alavancagem e covenant",sem:[4,9,11,17,20],
  campos:[["e","EBITDA","R$ mi",1000],["d","Dívida bruta","R$ mi",3500],["c","Caixa","R$ mi",800],["j","Despesa de juros","R$ mi",420],["cov","Covenant: dívida líquida/EBITDA máxima","x",3.5],["q","Teste: queda do EBITDA","%",20]],
  calc(v){const dl=v.d-v.c,lev=dl/v.e,cob=v.e/v.j,folga=1-dl/(v.cov*v.e),e2=v.e*(1-v.q/100),lev2=dl/e2,cob2=e2/v.j;
   return {linhas:[["Dívida líquida","R$ "+num(dl,0)+" mi"],["Dívida líquida/EBITDA",num(lev,2)+"x",1],["Cobertura (EBITDA/juros)",num(cob,2)+"x",1],["Quanto o EBITDA pode cair até quebrar o covenant",folga>0?pct(folga):"já quebrado",1],[`Com EBITDA ${num(v.q,0)}% menor`,num(lev2,2)+"x de alavancagem e "+num(cob2,2)+"x de cobertura"]],
    nota: lev2>v.cov?"No teste de estresse o covenant quebra: é a conversa de waiver com os debenturistas.":"Mesmo no teste de estresse o covenant aguenta. A folga é o que o credor olha primeiro."};}},
 {id:"ev",nome:"Ponte EV e IFRS 16",sem:[3,5],
  campos:[["m","Valor de mercado (equity value)","R$ mi",6000],["d","Dívida financeira","R$ mi",3000],["c","Caixa","R$ mi",1500],["a","Passivo de arrendamento","R$ mi",4000],["mi","Participação de minoritários","R$ mi",0],["e","EBITDA com aluguel como custo","R$ mi",1200],["al","Aluguel anual","R$ mi",500]],
  calc(v){const ev=v.m+v.d+v.mi-v.c,ev2=ev+v.a,ep=v.e+v.al;
   return {linhas:[["EV sem arrendamentos","R$ "+num(ev,0)+" mi"],["EV com arrendamentos","R$ "+num(ev2,0)+" mi"],["EV/EBITDA, base antes do IFRS 16",num(ev/v.e,1)+"x",1],["EV/EBITDA, base depois do IFRS 16",num(ev2/ep,1)+"x",1],["Misturado (EV sem arrendamento ÷ EBITDA pós)",num(ev/ep,1)+"x, errado"]],
    nota:"As duas bases consistentes dão múltiplos parecidos. A mistura subestima o múltiplo: parece barato só por erro de conta."};}},
 {id:"dcf",nome:"DCF rápido com sensibilidade",sem:[7,8],
  campos:[["f","Caixa livre do ano 1 (FCFF)","R$ mi",500],["gr","Crescimento do FCFF, anos 2 a 5","%",8],["g","Crescimento na perpetuidade (g)","%",5],["w","WACC","%",14],["dl","Dívida líquida","R$ mi",2000],["n","Número de ações","mi",550]],
  calc(v){
   const run=(w,g)=>{let pv=0,f=v.f;for(let t=1;t<=5;t++){if(t>1)f*=1+v.gr/100;pv+=f/Math.pow(1+w,t);}if(w<=g)return null;const tv=f*(1+g)/(w-g),ptv=tv/Math.pow(1+w,5),ev=pv+ptv;return {ev,ptv,preco:(ev-v.dl)/v.n};};
   const w=v.w/100,g=v.g/100,r=run(w,g);
   if(!r)return {linhas:[["WACC precisa ser maior que g","—",1]],nota:"Com g maior ou igual ao WACC a perpetuidade não converge."};
   const ws=[w-0.01,w,w+0.01],gs=[g-0.01,g,g+0.01];
   const grid=`<table class="sens"><thead><tr><th>WACC \\ g</th>${gs.map(x=>`<th>${pct(x)}</th>`).join("")}</tr></thead><tbody>${ws.map(a=>`<tr><th>${pct(a)}</th>${gs.map(b=>{const o=run(a,b);return `<td${a===w&&b===g?' class="me"':""}>${o?"R$ "+num(o.preco,2):"—"}</td>`;}).join("")}</tr>`).join("")}</tbody></table>`;
   return {linhas:[["EV","R$ "+num(r.ev,0)+" mi"],["Equity value","R$ "+num(r.ev-v.dl,0)+" mi"],["Valor por ação","R$ "+num(r.preco,2),1],["Peso do valor terminal no EV",pct(r.ptv/r.ev),1]],extra:grid,
    nota:"Veja na tabela quanto o preço anda com 1 ponto de WACC ou de g. Por isso se discute premissa, não planilha."};}},
 {id:"lbo",nome:"Paper LBO",sem:[13,14],
  campos:[["e","EBITDA na entrada","R$ mi",100],["me","Múltiplo de entrada","x",10],["pd","Dívida na compra","% do EV",60],["g","Crescimento do EBITDA","% ao ano",8.45],["n","Anos até a saída","anos",5],["ms","Múltiplo de saída","x",10],["ds","Dívida na saída","R$ mi",300]],
  calc(v){const ev=v.e*v.me,d0=ev*v.pd/100,e0=ev-d0,eb=v.e*Math.pow(1+v.g/100,v.n),evs=eb*v.ms,e1=evs-v.ds,moic=e1/e0,tir=Math.pow(moic,1/v.n)-1;
   const cres=(eb-v.e)*v.me,mult=(v.ms-v.me)*eb,desal=d0-v.ds,tot=Math.max(1,Math.abs(cres)+Math.abs(mult)+Math.abs(desal));
   const bar=(l,x)=>`<div class="br"><span>${l}</span><div class="bar"><i style="width:${(Math.abs(x)/tot*100).toFixed(1)}%;${x<0?"background:var(--red)":""}"></i></div><b>${x<0?"−":"+"}${num(Math.abs(x),0)}</b></div>`;
   return {linhas:[["Equity na entrada","R$ "+num(e0,0)+" mi"],["EBITDA na saída","R$ "+num(eb,0)+" mi"],["Equity na saída","R$ "+num(e1,0)+" mi"],["MOIC",num(moic,2)+"x",1],["TIR",pct(tir),1]],
    extra:`<div class="bridge"><p class="lbl">De onde vem o ganho do equity</p>${bar("Crescer o EBITDA",cres)}${bar("Pagar dívida",desal)}${bar("Múltiplo",mult)}</div>`,
    nota:"Os três pedaços somam o ganho do equity. Se o retorno depende do múltiplo de saída, a tese é frágil."};}},
 {id:"ad",nome:"Accretion/dilution",sem:[15],
  campos:[["pc","P/L do comprador","x",20],["pp","P/L pago pelo alvo (com prêmio)","x",12],["ws","Pago em ações","%",100],["wd","Pago com dívida","%",0],["wc","Pago com caixa","%",0],["j","Juros da dívida nova","% ao ano",15],["r","Rendimento do caixa (CDI)","% ao ano",13],["t","IR e CS","%",34]],
  calc(v){const s=v.ws+v.wd+v.wc||1,cs=1/v.pc,cd=v.j/100*(1-v.t/100),cc=v.r/100*(1-v.t/100),custo=(v.ws*cs+v.wd*cd+v.wc*cc)/s,y=1/v.pp,ok=custo<y;
   return {linhas:[["Rendimento do lucro do alvo",pct(y,2)],["Custo das ações",pct(cs,2)],["Custo da dívida depois do IR",pct(cd,2)],["Custo do caixa depois do IR",pct(cc,2)],["Custo médio da compra",pct(custo,2),1],["Resultado",ok?"accretive":"dilutive",1]],
    nota:(s!==100?"Os percentuais de pagamento não somam 100%: a conta usa a proporção entre eles. ":"")+"Accretive só diz que o LPA sobe. Para criar valor, o retorno sobre o preço pago tem que superar o custo de capital."};}},
 {id:"emprestimo",nome:"Retorno de um empréstimo",sem:[17,20],
  campos:[["b","Taxa base (CDI ou SOFR)","% ao ano",14],["s","Spread","% ao ano",4],["o","OID e taxas pagas na entrada","% do valor",2],["n","Vida esperada do empréstimo","anos",4],["pd","Probabilidade de default","% ao ano",3],["lgd","Perda dado o default (LGD)","%",40],["al","Alavancagem do fundo (dívida/capital)","x",1],["cf","Custo da dívida do fundo","% ao ano",15]],
  calc(v){const allin=(v.b+v.s+v.o/v.n)/100,el=v.pd/100*v.lgd/100,net=allin-el,prem=net-v.b/100,be=(v.s+v.o/v.n)/v.lgd,roe=net+v.al*(net-v.cf/100);
   return {linhas:[["Retorno all-in, antes das perdas",pct(allin)],["Perda esperada ao ano (PD × LGD)",pct(el,2)],["Retorno depois das perdas",pct(net),1],["Prêmio sobre a taxa base, depois das perdas",num(prem*100,1)+" p.p.",1],["Default anual que zera o prêmio",v.lgd>0?pct(be,2):"—"],["Retorno sobre o capital do fundo, com alavancagem",pct(roe),1]],
    nota:(v.al>0&&net<=v.cf/100?"Aqui a alavancagem atrapalha: o empréstimo rende menos do que custa a dívida do fundo. ":"")+"É a aproximação de entrevista: o OID é diluído pela vida esperada (nos EUA, muitas vezes 3 anos) e a perda esperada é PD × LGD. A TIR exata está em \"Como fica no Excel\"."};}},
 {id:"capacidade",nome:"Capacidade de dívida",sem:[18],
  campos:[["e","EBITDA","R$ mi",200],["lev","Alavancagem máxima (dívida/EBITDA)","x",3.5],["cov","Cobertura mínima (EBITDA/juros)","x",2],["j","Juros da dívida","% ao ano",16],["cx","Capex e impostos","% do EBITDA",30],["g","Crescimento do EBITDA","% ao ano",8],["sw","Caixa livre usado para amortizar","%",100],["m","Múltiplo pago pela empresa (EV/EBITDA)","x",8]],
  calc(v){const dl=v.e*v.lev,dc=v.cov>0&&v.j>0?v.e/(v.cov*v.j/100):Infinity,d0=Math.min(dl,dc),ev=v.e*v.m,eq=ev-d0;
   let d=d0,eb=v.e;const rows=[[0,eb,null,null,d,d/eb]];
   for(let t=1;t<=5;t++){eb=eb*(1+v.g/100);const jr=d*v.j/100,fcf=eb*(1-v.cx/100)-jr,am=Math.max(0,Math.min(d,fcf*v.sw/100));d=d-am;rows.push([t,eb,jr,am,d,d/eb]);}
   const tb=`<div class="tw"><table class="sens"><thead><tr><th>Ano</th><th>EBITDA</th><th>Juros</th><th>Amortiza</th><th>Dívida</th><th>Dívida/EBITDA</th></tr></thead><tbody>${rows.map(r=>`<tr><th>${r[0]}</th><td>${num(r[1],0)}</td><td>${r[2]==null?"—":num(r[2],0)}</td><td>${r[3]==null?"—":num(r[3],0)}</td><td>${num(r[4],0)}</td><td>${num(r[5],1)}x</td></tr>`).join("")}</tbody></table></div>`;
   return {linhas:[["Limite pela alavancagem","R$ "+num(dl,0)+" mi"],["Limite pela cobertura de juros",Number.isFinite(dc)?"R$ "+num(dc,0)+" mi":"sem limite"],["Dívida máxima","R$ "+num(d0,0)+" mi",1],["Quem trava",dc<dl?"a cobertura de juros":"a alavancagem",1],["Equity do comprador","R$ "+num(eq,0)+" mi ("+pct(eq/ev,0)+" do preço)"],["Dívida/EBITDA no ano 5",num(rows[5][5],1)+"x",1]],extra:tb,
    nota:"Com juro alto, a cobertura trava antes da alavancagem: é por isso que o custo do crédito limita a dívida das aquisições no Brasil. O caixa livre aqui é EBITDA menos capex, impostos e juros, usado para amortizar (cash sweep)."};}},
 {id:"icsd",nome:"Dívida pelo ICSD (project finance)",sem:[18],
  campos:[["cf","Caixa disponível para a dívida (CFADS)","R$ mi por ano",100],["ic","ICSD mínimo","x",1.3],["j","Juros da dívida","% ao ano",12],["n","Prazo da dívida","anos",15],["inv","Investimento do projeto","R$ mi",900]],
  calc(v){const ann=(r,n)=>r>0?(1-Math.pow(1+r,-n))/r:n,ds=v.cf/v.ic,d=ds*ann(v.j/100,v.n),jr1=d*v.j/100,am1=ds-jr1;
   const ns=[v.n-5,v.n,v.n+5].filter(x=>x>0),ics=[v.ic-0.1,v.ic,v.ic+0.2];
   const grid=`<div class="tw"><table class="sens"><thead><tr><th>ICSD \\ prazo</th>${ns.map(n=>`<th>${num(n,0)} anos</th>`).join("")}</tr></thead><tbody>${ics.map(c=>`<tr><th>${num(c,2)}x</th>${ns.map(n=>`<td${n===v.n&&c===v.ic?' class="me"':""}>${num(v.cf/c*ann(v.j/100,n),0)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
   return {linhas:[["Serviço da dívida máximo por ano","R$ "+num(ds,1)+" mi"],["Dívida máxima","R$ "+num(d,0)+" mi",1],["Dívida/investimento",pct(d/v.inv,0),1],["Equity dos acionistas","R$ "+num(v.inv-d,0)+" mi"],["Ano 1: juros e amortização","R$ "+num(jr1,1)+" mi e R$ "+num(am1,1)+" mi"],["ICSD se o caixa cair 10%",num(v.ic*0.9,2)+"x"]],extra:grid,
    nota:"Com caixa constante, o serviço da dívida também fica constante: é o que o sculpting faz. Prazo mais longo e ICSD menor aumentam a dívida; o credor se protege com garantias, conta reserva e trava de dividendos. A tabela mostra a dívida máxima, em R$ mi."};}},
 {id:"tranches",nome:"Cascata de perdas (tranches)",sem:[19],
  campos:[["c","Carteira de recebíveis","R$ mi",100],["s","Cota sênior","R$ mi",70],["m","Cota mezanino","R$ mi",15],["b","Cota subordinada","R$ mi",15],["p","Perda da carteira","%",20],["x","Excesso de spread que absorve perdas","R$ mi",3]],
  calc(v){const L=v.c*v.p/100,oc=Math.max(0,v.c-v.s-v.m-v.b),cush=v.x+oc,rest=Math.max(0,L-cush),lb=Math.min(v.b,rest),lm=Math.min(v.m,rest-lb),ls=Math.min(v.s,rest-lb-lm),sub=(v.m+v.b+oc)/v.c,agu=(cush+v.m+v.b)/v.c;
   const bar=(l,x,tot)=>`<div class="br"><span>${l}</span><div class="bar"><i style="width:${tot>0?Math.min(100,x/tot*100).toFixed(1):0}%;background:var(--red)"></i></div><b>${tot>0?pct(x/tot,0):"—"}</b></div>`;
   return {linhas:[["Perda total","R$ "+num(L,1)+" mi"],["Absorvida pelo colchão (excesso de spread e carteira acima das cotas)","R$ "+num(Math.min(L,cush),1)+" mi"],["Perda da subordinada","R$ "+num(lb,1)+" mi"],["Perda da mezanino","R$ "+num(lm,1)+" mi"],["Perda da sênior","R$ "+num(ls,1)+" mi",1],["Subordinação da sênior",pct(sub,0),1],["Perda da carteira que a sênior aguenta sem perder",pct(agu,0),1]],
    extra:`<div class="bridge"><p class="lbl">Quanto cada cota perdeu do próprio valor</p>${bar("Subordinada",lb,v.b)}${bar("Mezanino",lm,v.m)}${bar("Sênior",ls,v.s)}</div>`,
    nota:(v.s+v.m+v.b>v.c?"As cotas somam mais do que a carteira: a estrutura já nasce sem lastro. ":"")+"As perdas sobem de baixo para cima. A sênior só perde quando a carteira perde mais do que todo o colchão abaixo dela, e é isso que o índice de subordinação mede."};}}
];
export const TOOL_BY_WEEK = {}; F.forEach(f => f.sem.forEach(s => { TOOL_BY_WEEK[s] = TOOL_BY_WEEK[s] || f.id; }));
export const TOOLS_BY_WEEK = {}; F.forEach(f => f.sem.forEach(s => { (TOOLS_BY_WEEK[s] = TOOLS_BY_WEEK[s] || []).push(f.id); }));
const ORDEM = { 17: ["emprestimo", "credito"], 20: ["emprestimo", "credito"], 18: ["capacidade", "icsd"] };
Object.keys(ORDEM).forEach(k => { TOOLS_BY_WEEK[k] = ORDEM[k]; TOOL_BY_WEEK[k] = ORDEM[k][0]; });
export const toolName = id => (F.find(f => f.id === id) || {}).nome || "";

let atual = "credito", modo = "calc", guardar = null;
export function ligarPlanilhas(p) { guardar = p; }
const TABS = F.map(f => [f.id, f.nome]).concat([["livre", "Planilha livre"]]);
export function montarFerramentas(el, id) {
  if (id) { atual = id; if (id !== "livre") modo = "calc"; }
  const f = F.find(x => x.id === atual), livre = atual === "livre";
  el.innerHTML = `<div class="scopes" role="tablist">${TABS.map(([i, n]) => `<button class="btn" role="tab" data-id="${i}" aria-pressed="${i === atual}">${esc(n)}</button>`).join("")}</div>
  ${livre ? "" : `<div class="modo" role="group" aria-label="Como ver"><button type="button" data-m="calc" aria-pressed="${modo === "calc"}">Calculadora</button><button type="button" data-m="xl" aria-pressed="${modo === "xl"}">Como fica no Excel</button></div>`}
  <div class="tbody"></div>`;
  el.querySelectorAll(".scopes button").forEach(b => b.onclick = () => { atual = b.dataset.id; montarFerramentas(el); });
  el.querySelectorAll(".modo button").forEach(b => b.onclick = () => { modo = b.dataset.m; montarFerramentas(el); });
  const body = el.querySelector(".tbody");
  if (livre || modo === "xl") { montarPlanilha(body, atual, guardar ? guardar.get(atual) : null, cells => guardar && guardar.set(atual, cells)); return; }
  body.innerHTML = `<div class="tool"><form class="tin" autocomplete="off">${f.campos.map(([k, l, u, v]) => `<label for="f-${f.id}-${k}"><span>${esc(l)}</span><span class="tu"><input id="f-${f.id}-${k}" data-k="${k}" type="number" step="any" inputmode="decimal" value="${v}"><em>${esc(u)}</em></span></label>`).join("")}
  <button type="button" class="btn" data-reset>Voltar ao exemplo</button></form><div class="tout" aria-live="polite"></div></div>
  <p class="lbl">Valores iniciais são um exemplo. Semanas em que a ferramenta ajuda: ${f.sem.join(", ")}. Para ver as fórmulas, abra "Como fica no Excel".</p>`;
  const out = body.querySelector(".tout"), ins = [...body.querySelectorAll(".tin input")];
  const go = () => {
    const v = {}; let bad = false;
    ins.forEach(i => { const x = parseFloat(String(i.value).replace(",", ".")); if (!Number.isFinite(x)) bad = true; v[i.dataset.k] = x; });
    if (bad) { out.innerHTML = `<p class="empty">Preencha todos os campos com números.</p>`; return; }
    const r = f.calc(v);
    out.innerHTML = `<dl>${r.linhas.map(([a, b, s]) => `<div${s ? ' class="hi"' : ""}><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>${r.extra || ""}<p class="tnote">${esc(r.nota)}</p>`;
  };
  ins.forEach(i => i.addEventListener("input", go));
  body.querySelector("[data-reset]").onclick = () => { f.campos.forEach(([k, , , v]) => { body.querySelector(`[data-k="${k}"]`).value = v; }); go(); };
  go();
}
