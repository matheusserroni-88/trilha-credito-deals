/* Explicadores animados: um por semana. Cada cena é um desenho em SVG que se monta passo a passo,
   com a narração de cada passo. Com o recurso de voz do Claude, a narração toca e o desenho acompanha.
   Elementos (todos começam com [tipo, passo]):
   b  caixa        [x,y,w,h,rótulo,sub,tom]           tom: 0 contorno, 1 cheia, 2 vermelha, 3 cinza, 4 vermelha cheia
   col coluna      [x,y,w,h,título,[linhas "a|b"],tom,fonte,espaço,linhaVermelha]
   t  texto        [x,y,texto,fonte,tom,âncora,peso]  tom: 0 tinta, 1 apagado, 2 vermelho, 4 fundo
   a  seta         [x1,y1,x2,y2,tom]                  tom: 0 tinta, 1 cinza, 2 vermelho
   p  caminho      [d,tom,ponta]
   r  barra        [x,y,w,h,tom,valor]
   l  linha        [x1,y1,x2,y2,tom,tracejada]
   h  destaque     [x,y,w,h,atéPasso]
   c  círculo      [cx,cy,r,tom] */
import { esc } from "./util.js";

export const EXPL = [
 {t:"Como as 3 demonstrações conversam",n:[
  "A DRE mostra o resultado do período: receita, menos custos e despesas, dá o lucro líquido.",
  "O lucro líquido abre a DFC. Ela devolve o que não é caixa, como a depreciação, e ajusta capital de giro, capex e dívida.",
  "A variação de caixa no fim da DFC atualiza o caixa do balanço.",
  "E o lucro, menos os dividendos, vai para o patrimônio líquido. É por isso que o balanço sempre fecha.",
  "Teste: depreciação sobe 10 com IR de 34%. O lucro cai 6,6, o caixa sobe 3,4, o imobilizado cai 10 e o patrimônio cai 6,6."],
 e:[["col",1,16,36,140,206,"DRE",["Receita","− custos","= EBIT","− juros e IR","= lucro líquido"],0,15,28,4],
  ["col",2,170,36,140,206,"DFC",["lucro líquido","+ depreciação","− Δ giro","− capex","± dívida","= Δ caixa"],0,14,24,5],
  ["a",2,156,200,170,90,2],
  ["col",3,324,36,140,206,"Balanço",["Caixa","Imobilizado","Dívida","Patrimônio"],0,15,30,-1],
  ["a",3,310,208,324,92,2],
  ["p",4,"M86 242V272H394V246",2,1],
  ["t",4,240,292,"lucro − dividendos",13,1,"middle"],
  ["h",5,320,32,148,214],
  ["t",5,240,322,"Deprec. +10: lucro −6,6, caixa +3,4, PL −6,6",14,0,"middle",700]]},
 {t:"Do EBITDA ao caixa livre",n:[
  "O EBITDA é o ponto de partida: lucro operacional antes da depreciação. Ainda não é caixa.",
  "Tire o imposto e o capital de giro que o crescimento consome.",
  "Tire o capex de manutenção, o custo de continuar existindo. O que sobra é a geração recorrente.",
  "O capex de expansão é escolha de crescer. O credor olha o número antes dele; o acionista, depois."],
 e:[["t",1,16,22,"exemplo, em R$ milhões",12,1,"start"],["l",1,16,270,464,270,1,0],
  ["r",1,24,70,46,200,1,"100"],["t",1,47,290,"EBITDA",12,1,"middle"],
  ["r",2,88,70,46,30,2,"−15"],["t",2,111,290,"IR",12,1,"middle"],
  ["r",2,152,100,46,20,2,"−10"],["t",2,175,290,"Δ giro",12,1,"middle"],
  ["r",3,216,120,46,40,2,"−20"],["t",3,239,290,"Manut.",12,1,"middle"],
  ["r",3,280,160,46,110,1,"55"],["t",3,303,290,"Pré-exp.",12,1,"middle"],
  ["r",4,344,160,46,70,3,"−35"],["t",4,367,290,"Expansão",12,1,"middle"],
  ["r",4,408,230,46,40,1,"20"],["t",4,431,290,"FCF",12,1,"middle"],
  ["h",4,274,134,58,142],["t",4,303,316,"o credor olha aqui",13,2,"middle",700]]},
 {t:"IFRS 16: o aluguel vai para o balanço",n:[
  "Antes do IFRS 16, o aluguel era custo operacional e entrava antes do EBITDA.",
  "Depois, o aluguel sai do EBITDA e vira depreciação mais juros. O EBITDA sobe sem a empresa mudar nada.",
  "No balanço entram um ativo de direito de uso e uma dívida nova: o passivo de arrendamento.",
  "Regra de ouro: se o EBITDA exclui o aluguel, o passivo de arrendamento entra no EV. Numerador e denominador têm que combinar."],
 e:[["col",1,16,32,212,178,"Antes",["Receita|1.000","Custos|−500","Aluguel|−200","= EBITDA|300"],0,15,30,2],
  ["col",2,252,32,212,178,"Depois",["Receita|1.000","Custos|−500","= EBITDA|500","Deprec.|−170","Juros|−40"],0,15,26,2],
  ["h",2,258,124,200,24,2],
  ["t",3,240,254,"entra no balanço",13,1,"end"],
  ["b",3,252,222,104,56,"Direito","de uso",3],["b",3,360,222,104,56,"Passivo","de arrend.",3],
  ["t",4,240,318,"EBITDA pós-IFRS 16 pede dívida com arrendamento no EV",13.5,2,"middle",700]]},
 {t:"Os 4 índices que todo entrevistador pede",n:[
  "Rentabilidade: margem EBITDA e ROIC dizem quanto a operação rende.",
  "Alavancagem: dívida líquida sobre EBITDA, ou quantos anos de geração para quitar a dívida.",
  "Cobertura: EBITDA sobre juros, ou quantas vezes a geração paga os juros.",
  "Liquidez: caixa contra dívida de curto prazo. É o risco de não conseguir rolar.",
  "Na entrevista, conecte os três: alavancagem alta, cobertura baixa e liquidez curta é o trio que antecede o calote."],
 e:[["col",1,16,20,216,140,"Rentabilidade",["margem EBITDA e ROIC","a operação rende?"],0,15,28,1],
  ["col",2,248,20,216,140,"Alavancagem",["dívida líquida / EBITDA","quantos anos para pagar?"],0,15,28,1],
  ["col",3,16,176,216,140,"Cobertura",["EBITDA / juros","paga os juros com folga?"],0,15,28,1],
  ["col",4,248,176,216,140,"Liquidez",["caixa vs. dívida curta","consegue rolar?"],0,15,28,1],
  ["h",5,246,18,220,144],["h",5,14,174,220,144],["h",5,246,174,220,144]]},
 {t:"A ponte entre equity value e EV",n:[
  "O mercado dá o equity value: preço da ação vezes o número de ações.",
  "Para chegar ao valor das operações, some quem mais tem direito sobre elas: dívida e minoritários.",
  "Tire o caixa. Ele não é operação, e quem compra a empresa leva junto.",
  "O resultado é o EV. Ele combina com EBITDA; o equity value combina com lucro líquido."],
 e:[["t",1,16,20,"exemplo",12,1,"start"],["l",1,24,270,464,270,1,0],
  ["r",1,40,120,56,150,1,"600"],["t",1,68,290,"Equity",12,1,"middle"],
  ["r",2,128,45,56,75,0,"+300"],["t",2,156,290,"Dívida",12,1,"middle"],
  ["r",2,216,32,56,13,0,"+50"],["t",2,244,290,"Minorit.",12,1,"middle"],
  ["r",3,304,32,56,38,3,"−150"],["t",3,332,290,"Caixa",12,1,"middle"],
  ["r",4,392,70,56,200,2,"800"],["t",4,420,290,"EV",12,1,"middle"],
  ["t",4,240,322,"EV combina com EBITDA; equity value, com lucro líquido",13.5,0,"middle",700]]},
 {t:"Mesmo setor, múltiplos diferentes",n:[
  "Mesmo setor, múltiplos diferentes: 12 vezes contra 8 vezes EV sobre EBITDA.",
  "Primeiro suspeito: crescimento. Quem cresce mais vale mais vezes o lucro de hoje.",
  "Segundo: retorno sobre o capital. Crescer com ROIC alto vale mais do que crescer com ROIC baixo.",
  "Terceiro: risco. Mais dívida, governança fraca ou ação pouco líquida pedem desconto.",
  "Só depois de explicar a diferença você pode dizer se o 8 vezes está barato."],
 e:[["l",1,24,250,214,250,1,0],["r",1,40,82,60,168,1,"12x"],["r",1,130,138,60,112,3,"8x"],
  ["t",1,70,270,"Empresa A",12,1,"middle"],["t",1,160,270,"Empresa B",12,1,"middle"],
  ["t",2,232,70,"Fator",13,1,"start"],["t",2,380,70,"A",13,1,"middle"],["t",2,440,70,"B",13,1,"middle"],["l",2,232,80,464,80,1,0],
  ["t",2,232,112,"Crescimento",16,0,"start",700],["t",2,380,112,"alto",16,0,"middle"],["t",2,440,112,"baixo",16,1,"middle"],
  ["t",3,232,160,"ROIC",16,0,"start",700],["t",3,380,160,"alto",16,0,"middle"],["t",3,440,160,"médio",16,1,"middle"],
  ["t",4,232,208,"Risco",16,0,"start",700],["t",4,380,208,"baixo",16,0,"middle"],["t",4,440,208,"alto",16,2,"middle",700],
  ["t",5,240,318,"Explique a diferença antes de chamar o 8x de barato",14,2,"middle",700]]},
 {t:"WACC, peça por peça",n:[
  "O WACC mistura o custo de quem financia a empresa, na proporção de cada um.",
  "O custo do equity vem do CAPM: taxa livre de risco mais beta vezes o prêmio de mercado.",
  "O custo da dívida entra depois do imposto, porque os juros abatem o IR.",
  "Juntando: 70% de 17,5% mais 30% de 9,9% dá um WACC perto de 15%.",
  "E a regra que mais derruba candidato: fluxo em reais nominais pede taxa em reais nominais."],
 e:[["r",1,40,50,90,154,1,""],["t",1,85,132,"E 70%",16,4,"middle",800],
  ["r",1,40,204,90,66,0,""],["t",1,85,242,"D 30%",16,0,"middle",800],
  ["b",2,160,50,304,90,"Ke = rf + β × prêmio","exemplo: 13% + 0,9 × 5% ≈ 17,5%",0],["a",2,132,127,158,95,1],
  ["b",3,160,156,304,90,"Kd × (1 − t)","exemplo: 15% × 0,66 ≈ 9,9%",0],["a",3,132,237,158,201,1],
  ["b",4,160,262,304,50,"WACC ≈ 15,2%","",4],
  ["t",5,240,334,"Fluxo em reais nominais pede taxa em reais nominais",13,2,"middle",700]]},
 {t:"O DCF em uma tela",n:[
  "Projete o caixa livre para a firma, ano a ano, por cinco anos.",
  "Depois do ano 5, um valor terminal resume a perpetuidade. Ele costuma ser mais da metade do valor.",
  "Traga tudo a valor presente pelo WACC e some. Isso é o EV.",
  "Tire a dívida líquida, divida pelo número de ações e você tem o valor por ação.",
  "Cuidado: como WACC menos g é um número pequeno, um ponto a mais no WACC derruba o valor terminal."],
 e:[["l",1,24,270,350,270,1,0],["t",1,150,182,"FCFF ano a ano",13,1,"middle"],
  ["r",1,36,230,36,40,0,""],["r",1,84,222,36,48,0,""],["r",1,132,214,36,56,0,""],["r",1,180,206,36,64,0,""],["r",1,228,198,36,72,0,""],
  ["t",1,54,290,"1",12,1,"middle"],["t",1,102,290,"2",12,1,"middle"],["t",1,150,290,"3",12,1,"middle"],["t",1,198,290,"4",12,1,"middle"],["t",1,246,290,"5",12,1,"middle"],
  ["r",2,290,70,56,200,3,"VT"],["t",2,318,290,"terminal",12,1,"middle"],
  ["b",3,372,40,96,60,"EV","",1],["a",3,348,110,370,76,2],
  ["b",4,372,120,96,50,"− dívida","",0],["a",4,420,100,420,118,1],
  ["b",4,372,190,96,60,"÷ ações","= preço",2],["a",4,420,170,420,188,1],
  ["h",5,286,48,64,226],["t",5,240,320,"VT = FCF do ano 6 ÷ (WACC − g)",14,2,"middle",700]]},
 {t:"A cabeça do credor",n:[
  "O acionista fica com tudo o que sobra depois da dívida. O ganho dele não tem teto.",
  "O credor recebe no máximo os juros combinados. Se a empresa vale o dobro, ele não ganha nada a mais.",
  "Mas se a empresa vale menos que a dívida, o credor perde. Por isso ele olha primeiro o pior caso.",
  "Os 5 Cs organizam esse pior caso: caráter, capacidade, capital, colateral e condições."],
 e:[["l",1,40,260,300,260,0,0],["l",1,40,260,40,40,0,0],
  ["t",1,170,284,"valor da empresa",12,1,"middle"],["t",1,46,34,"quanto recebe",12,1,"start"],
  ["l",1,150,256,150,60,1,1],["t",1,156,70,"valor da dívida",12,1,"start"],
  ["p",1,"M40 258H150L300 50",2,0],["t",1,312,56,"acionista",14,2,"start",700],
  ["p",2,"M40 258L150 120H300",0,0],["t",2,312,126,"credor",14,0,"start",700],
  ["h",3,42,120,106,138],["t",3,44,112,"perda do credor",13,2,"start",700],
  ["t",4,320,176,"Os 5 Cs",15,0,"start",800],["t",4,320,200,"caráter",14,0,"start"],["t",4,320,220,"capacidade",14,0,"start"],
  ["t",4,320,240,"capital",14,0,"start"],["t",4,320,260,"colateral",14,0,"start"],["t",4,320,280,"condições",14,0,"start"]]},
 {t:"Quem recebe primeiro",n:[
  "Numa falência, o valor que sobra paga os credores de cima para baixo.",
  "Quem tem garantia real recebe primeiro, até o valor do bem dado em garantia.",
  "As debêntures quirografárias, como as da Smart Fit, vêm logo depois, junto com outros credores sem garantia.",
  "Quanto mais embaixo, maior a perda esperada e maior o retorno que o investidor exige.",
  "Um detalhe brasileiro: na falência, os créditos trabalhistas vêm antes de todos."],
 e:[["b",1,40,30,270,44,"Garantia real","",0],["b",1,40,80,270,44,"Sênior quirografária","",0],["b",1,40,130,270,44,"Subordinada","",0],
  ["b",1,40,180,270,44,"Preferenciais","",0],["b",1,40,230,270,44,"Ordinárias","",0],
  ["b",2,40,30,270,44,"Garantia real","",1],["t",2,320,57,"recebe primeiro",13,1,"start"],
  ["h",3,36,76,278,52],["t",3,320,107,"Smart Fit aqui",13,2,"start",700],
  ["a",4,452,34,452,270,2],["t",4,444,150,"mais risco,",13,0,"end",700],["t",4,444,170,"mais retorno",13,0,"end",700],
  ["t",5,240,314,"Na falência brasileira, créditos trabalhistas vêm antes",13.5,1,"middle"]]},
 {t:"Como ler um relatório de rating",n:[
  "Comece pelos fatores-chave: por que a nota é essa.",
  "Depois, as premissas do cenário da agência. Para a Smart Fit, a Fitch projeta o EBITDAR crescendo e 280 academias próprias novas por ano.",
  "As sensibilidades dizem o que faria a nota subir ou cair. É o mapa do que acompanhar.",
  "Liquidez e cronograma da dívida: o que vence, quando, e com que caixa se paga.",
  "E cuidado com a escala: AA mais, com bra entre parênteses, compara só dentro do Brasil. Não é o mesmo que AA mais global."],
 e:[["b",1,24,20,236,300,"","",0],["t",1,40,44,"Relatório de rating",13,1,"start"],
  ["b",1,40,56,204,52,"Fatores-chave","",3],["b",2,40,116,204,52,"Premissas","",3],
  ["b",3,40,176,204,52,"Sensibilidades","",2],["b",4,40,236,204,52,"Liquidez e dívida","",3],
  ["t",5,290,44,"Escala nacional",13,1,"start"],["t",5,300,80,"AAA(bra)",15,1,"start"],["c",5,289,107,5,2],
  ["t",5,300,112,"AA+(bra)",15,2,"start",800],["t",5,300,144,"AA(bra)",15,1,"start"],["t",5,300,176,"A(bra)",15,1,"start"],
  ["t",5,300,208,"BBB(bra)",15,1,"start"],["t",5,290,244,"compara só dentro do Brasil",12,1,"start"]]},
 {t:"DCM, LevFin e private credit",n:[
  "Três jeitos de uma empresa pegar dívida, e cada um é uma área diferente.",
  "DCM: empresas grau de investimento vendem dívida para muitos investidores, numa oferta no mercado.",
  "LevFin: empresas alavancadas, muitas vezes compradas por fundos de PE. A dívida é mais cara.",
  "Private credit: um fundo empresta direto, sem oferta pública. Rápido e sob medida, para empresas médias.",
  "No Brasil, crédito privado costuma ser outra coisa: debêntures, CRI, CRA e FIDC, muitas vezes via fundos."],
 e:[["b",1,16,24,144,44,"DCM","",1],["b",1,168,24,144,44,"LevFin","",1],["b",1,320,24,144,44,"Private credit","",1],
  ["col",2,16,80,144,164,"",["emissor grau de","investimento","oferta pública","no mercado"],0,13,26,-1],
  ["col",3,168,80,144,164,"",["empresa","alavancada","LBO e high yield","juro mais alto"],0,13,26,-1],
  ["col",4,320,80,144,164,"",["fundo empresta","direto, sem","oferta pública","middle market"],0,13,26,-1],
  ["b",5,16,256,448,64,"No Brasil, “crédito privado”","debêntures, CRI, CRA e FIDC, via fundos",3]]},
 {t:"De onde vem o retorno de um LBO",n:[
  "O fundo põe 400 de equity e 600 de dívida para comprar uma empresa com EBITDA de 100, a 10 vezes.",
  "O EBITDA cresce de 100 para 150. No mesmo múltiplo, isso vale 500 a mais.",
  "O caixa da própria empresa paga a dívida de 600 até 300. São mais 300 para o equity.",
  "Saindo pelo mesmo múltiplo de 10 vezes, o múltiplo não ajuda em nada.",
  "Equity de 400 vira 1.200: três vezes o capital, cerca de 25% ao ano em cinco anos."],
 e:[["t",1,16,22,"compra: EV 1.000 = dívida 600 + equity 400",13,1,"start"],["l",1,16,270,464,270,1,0],
  ["r",1,32,196.7,64,73.3,0,"400"],["t",1,64,290,"Entrada",12,1,"middle"],
  ["r",2,120,105,64,91.7,1,"+500"],["t",2,152,290,"EBITDA",12,1,"middle"],
  ["r",3,208,50,64,55,1,"+300"],["t",3,240,290,"Dívida",12,1,"middle"],
  ["r",4,296,49,64,2,3,"0"],["t",4,328,290,"Múltiplo",12,1,"middle"],
  ["r",5,384,50,64,220,2,"1.200"],["t",5,416,290,"Saída",12,1,"middle"],
  ["t",5,240,320,"3,0x o capital, cerca de 25% ao ano em 5 anos",14,2,"middle",700]]},
 {t:"O ciclo do Pátria na Smart Fit",n:[
  "2010: o Pátria entra numa rede com 26 academias.",
  "Anos de expansão com o capital do fundo. Segundo o Pátria, o EBITDA cresceu cerca de 114 vezes no período.",
  "2021: IPO na B3, com 2,3 bilhões de reais para a empresa. O fundo segue sócio.",
  "Entre 2025 e 2026, o fundo sai em três block trades, com desconto e garantia firme do banco.",
  "Sair em blocos reduz o impacto no preço, mas mantém o overhang até a última venda."],
 e:[["l",1,30,170,462,170,0,0],["c",1,40,170,7,0],["t",1,40,150,"2010: entrada",13,0,"start",700],["t",1,40,198,"26 academias",12,1,"start"],
  ["b",2,40,96,200,30,"","",3],["t",2,140,116,"EBITDA cerca de 114x (Pátria)",13,0,"middle"],
  ["c",3,215,170,7,2],["t",3,215,150,"2021: IPO",13,2,"middle",700],["t",3,215,198,"R$2,3 bi na primária",12,1,"middle"],
  ["c",4,320,170,6,0],["c",4,385,170,6,0],["c",4,450,170,6,0],
  ["t",4,320,198,"mai/25",12,1,"middle"],["t",4,385,198,"nov/25",12,1,"middle"],["t",4,464,198,"fev/26",12,1,"end"],
  ["t",4,385,224,"3 block trades",13,0,"middle",700],
  ["h",5,296,150,172,86],["t",5,240,300,"Sair em blocos: menos impacto no preço, mais tempo de overhang",13,2,"middle",700]]},
 {t:"Accretive ou dilutive: compare rendimentos",n:[
  "O alvo custa 12 vezes o lucro: cada real pago traz cerca de 8,3 centavos de lucro por ano.",
  "Pagando em ações, o custo é o inverso do P/L do comprador: 1 sobre 20, ou 5%.",
  "Pagando com dívida a 15%, depois do IR o custo fica em 9,9%.",
  "Custo abaixo do rendimento do alvo é accretive; acima, dilutive. Com juro alto, dívida quase sempre dilui.",
  "Mas accretive não é criar valor: se o retorno fica abaixo do custo de capital, destrói valor do mesmo jeito."],
 e:[["l",1,40,270,440,270,1,0],["l",1,40,118,440,118,2,1],["t",1,44,110,"rendimento do alvo: 8,3%",13,2,"start",700],
  ["r",2,120,178.3,80,91.7,1,"5%"],["t",2,160,290,"Pagando em ações",12,1,"middle"],
  ["r",3,280,88.5,80,181.5,2,"9,9%"],["t",3,320,290,"Com dívida a 15%",12,1,"middle"],
  ["t",4,160,150,"accretive",14,0,"middle",800],["t",4,320,62,"dilutive",14,2,"middle",800],
  ["t",5,240,322,"Accretive não é criar valor: compare com o custo de capital",13,1,"middle"]]},
 {t:"Uma resposta técnica em 4 movimentos",n:[
  "Primeiro, reformule a pergunta com suas palavras. Ganha tempo e confirma o que pediram.",
  "Depois, dê a estrutura antes do conteúdo: são três pontos.",
  "Use um número e um caso concreto. A Smart Fit serve para quase tudo nesta trilha.",
  "Feche com uma conclusão e com o que você acompanharia daqui para frente.",
  "Terminado o simulado, escolha um ramo para a trilha 2: crédito e DCM, PE e LBO, ou M&A e ECM."],
 e:[["b",1,16,40,100,150,"","",0],["t",1,66,114,"1",44,2,"middle",800],["t",1,66,154,"reformule",14,0,"middle"],
  ["b",2,132,40,100,150,"","",0],["t",2,182,114,"2",44,2,"middle",800],["t",2,182,154,"estrutura",14,0,"middle"],["a",2,116,115,130,115,1],
  ["b",3,248,40,100,150,"","",0],["t",3,298,114,"3",44,2,"middle",800],["t",3,298,154,"dado + caso",14,0,"middle"],["a",3,232,115,246,115,1],
  ["b",4,364,40,100,150,"","",0],["t",4,414,114,"4",44,2,"middle",800],["t",4,414,154,"conclusão",14,0,"middle"],["a",4,348,115,362,115,1],
  ["t",5,240,222,"depois, um ramo:",13,1,"middle"],
  ["b",5,16,236,144,56,"Crédito e DCM","",3],["b",5,168,236,144,56,"PE e LBO","",3],["b",5,320,236,144,56,"M&A e ECM","",3]]},
 {t:"Como um fundo de direct lending ganha dinheiro",n:[
  "Investidores como fundos de pensão e seguradoras colocam capital no fundo e se comprometem por anos.",
  "O fundo empresta direto a uma empresa, quase sempre controlada por um fundo de private equity: dívida sênior, com garantia e taxa flutuante.",
  "O retorno bruto é a taxa base, mais o spread, mais o desconto de emissão diluído pela vida do empréstimo: 14 mais 4 mais meio, 18,5% ao ano.",
  "Dele sai a perda esperada, probabilidade de default vezes perda dado o default. Com 3% e 40%, são 1,2 ponto: sobram 17,3%.",
  "Muitos fundos ainda tomam dívida de bancos para alavancar. Só ajuda enquanto o empréstimo rende mais do que essa dívida custa."],
 e:[["b",1,6,16,136,54,"Investidores","pensão, seguros",0],["a",1,142,43,170,43,0],["b",1,172,16,136,54,"Fundo","direct lending",1],
  ["a",2,308,43,336,43,0],["b",2,338,16,136,54,"Empresa","sênior, flutuante",0],["t",2,406,90,"controlada por PE",13,1,"middle"],
  ["l",3,10,300,470,300,1,0],
  ["r",3,18,216,54,84,3,"14%"],["t",3,45,320,"CDI",13,1,"middle"],
  ["r",3,96,192,54,24,1,"+4"],["t",3,123,320,"spread",13,1,"middle"],
  ["r",3,174,189,54,3,1,"+0,5"],["t",3,201,320,"OID",13,1,"middle"],
  ["r",3,252,189,54,111,0,"18,5%"],["t",3,279,320,"all-in",13,0,"middle",700],
  ["r",4,330,189,54,7,2,"−1,2"],["t",4,357,320,"perda",13,2,"middle",700],
  ["r",4,408,196,54,104,1,"17,3%"],["t",4,435,320,"líquido",13,0,"middle",700],
  ["h",4,402,172,66,132,4],
  ["b",5,172,104,136,36,"Banco","",3],["a",5,240,104,240,72,1],["t",5,164,127,"alavancagem do fundo",13,1,"end"],
  ["t",5,240,160,"alavancar só ajuda se 17,3% > custo da dívida do fundo",13,2,"middle",700]]},
 {t:"Dívida pela empresa ou pelo projeto",n:[
  "Em leveraged e acquisition finance, a dívida é medida contra o EBITDA da empresa inteira. Com 200 de EBITDA e teto de 3,5 vezes, até 700.",
  "E ela precisa caber nos juros: o EBITDA tem de pagar os juros com folga. Com cobertura mínima de 2 vezes e juros de 16%, o limite cai para 625. Com juro alto, é esse que trava.",
  "Em project finance, o projeto fica numa SPE. Acionistas põem equity, credores põem dívida, e a dívida é paga só pelo caixa do projeto, sem recorrer ao acionista.",
  "O credor mede o ICSD: caixa do ano dividido por juros mais amortização. Com mínimo de 1,3, cada 130 de caixa sustenta 100 de serviço da dívida.",
  "A dívida máxima do projeto é o valor presente desse serviço ao longo do prazo. Prazo mais longo e ICSD menor dão mais dívida, e mais risco para o credor."],
 e:[["t",1,120,24,"LevFin e acquisition finance",15,0,"middle",800],["l",1,240,36,240,300,1,1],
  ["r",1,34,226,56,40,3,"200"],["t",1,62,286,"EBITDA",13,1,"middle"],
  ["r",1,128,126,56,140,1,"700"],["t",1,156,286,"dívida 3,5x",13,1,"middle"],
  ["l",2,118,141,196,141,2,1],["t",2,200,146,"625",14,2,"start",800],["t",2,120,308,"cobertura 2x a 16% de juros: 625",13,2,"middle",700],
  ["t",3,360,24,"Project finance",15,0,"middle",800],
  ["b",3,252,40,100,40,"Acionista","",0],["b",3,372,40,100,40,"Credores","",0],
  ["a",3,302,80,338,112,0],["a",3,422,80,386,112,0],["b",3,312,114,100,48,"SPE","o projeto",1],
  ["t",3,362,184,"paga só pelo caixa do projeto",13,2,"middle",700],
  ["t",4,368,205,"ICSD = 130 ÷ 100 = 1,3x",14,2,"middle",800],
  ["r",4,298,235,56,65,3,"130"],["t",4,326,318,"caixa",13,1,"middle"],
  ["r",4,386,250,56,50,1,"100"],["t",4,414,318,"serviço",13,1,"middle"],
  ["t",5,240,336,"dívida do projeto = valor presente do serviço pelo prazo",13,0,"middle",700]]},
 {t:"Securitização: quem perde primeiro",n:[
  "A empresa, o cedente, vende uma carteira de recebíveis a um veículo separado: um FIDC ou uma securitizadora.",
  "O veículo emite cotas com prioridades diferentes: sênior, mezanino e subordinada.",
  "O caixa dos recebíveis paga de cima para baixo: primeiro a sênior, depois a mezanino, por último a subordinada.",
  "As perdas sobem de baixo para cima. Uma perda de 20 consome toda a subordinada e 5 da mezanino. A sênior não perde nada.",
  "Por isso a sênior pode ter rating acima do cedente: ela só perde se a carteira perder mais de 30%."],
 e:[["b",1,8,40,118,54,"Cedente","a empresa",0],["a",1,126,67,158,67,0],["b",1,160,32,138,70,"Carteira","R$ 100 a receber",1],
  ["a",2,298,67,328,67,0],
  ["r",2,330,40,130,182,0,""],["r",2,330,222,130,39,0,""],["r",2,330,261,130,39,0,""],
  ["r",4,330,248,130,52,2,""],
  ["t",2,395,136,"Sênior 70",16,0,"middle",800],["t",2,395,241,"Mezanino 15",14,0,"middle",800],["t",2,395,286,"Subordinada 15",14,0,"middle",800],
  ["t",4,395,286,"Subordinada 15",14,4,"middle",800],
  ["a",3,316,50,316,294,1],["t",3,306,150,"o caixa paga",13,1,"end"],["t",3,306,168,"de cima",13,1,"end"],["t",3,306,186,"para baixo",13,1,"end"],
  ["a",4,470,296,470,236,2],["t",4,166,236,"perda de 20 na carteira",14,2,"middle",800],["t",4,166,256,"come a subordinada e 5 da mezanino",13,2,"middle"],
  ["h",5,324,34,142,194,5],["t",5,150,296,"a sênior só perde se a carteira",14,0,"middle",700],["t",5,150,316,"perder mais de 30%",14,2,"middle",800]]},
 {t:"A vida de um empréstimo de private credit",n:[
  "Originação: o fundo recebe o deal, quase sempre de um sponsor de private equity, e faz a triagem em poucos dias.",
  "Diligência e comitê: modelo, cenário de estresse e memo. O comitê aprova valor, preço e estrutura.",
  "Documentação: covenants, garantias e limites para mais dívida e dividendos. É aqui que a proteção se ganha ou se perde.",
  "Monitoramento: todo trimestre, relatório e teste de covenants. Folga caindo, pedido de waiver ou PIK novo levam o crédito à watchlist.",
  "Saída: o empréstimo é pago ou refinanciado. Se o caixa não dá, vem amendment ou reestruturação, e poucos credores à mesa decidem rápido."],
 e:[["c",1,36,40,9,0],["t",1,58,45,"Originação",16,0,"start",800],["t",1,58,65,"o sponsor traz o deal; triagem em poucos dias",13,1,"start"],
  ["l",2,36,52,36,92,1,0],["c",2,36,104,9,0],["t",2,58,109,"Diligência e comitê",16,0,"start",800],["t",2,58,129,"modelo, cenário de estresse, memo e aprovação",13,1,"start"],
  ["l",3,36,116,36,156,1,0],["c",3,36,168,9,0],["t",3,58,173,"Documentação",16,0,"start",800],["t",3,58,193,"covenants, garantias, limites de dívida e dividendos",13,1,"start"],
  ["l",4,36,180,36,220,1,0],["c",4,36,232,9,2],["t",4,58,237,"Monitoramento",16,2,"start",800],["t",4,58,257,"relatório e teste de covenants todo trimestre",13,1,"start"],
  ["b",4,360,214,110,40,"watchlist","",2],
  ["l",5,36,244,36,284,1,0],["c",5,36,296,9,0],["t",5,58,301,"Saída",16,0,"start",800],["t",5,58,321,"pagamento, refinanciamento ou reestruturação",13,1,"start"]]}
];

const TC = { 0: "var(--ink)", 1: "var(--mut)", 2: "var(--red)", 4: "var(--bg)" };
const AC = { 0: "var(--ink)", 1: "var(--gry)", 2: "var(--red)" };
const BF = { 0: "var(--bg)", 1: "var(--ink)", 2: "var(--bg)", 3: "var(--pan)", 4: "var(--red)" };
const BS = { 0: "var(--ink)", 1: "var(--ink)", 2: "var(--red)", 3: "var(--gry)", 4: "var(--red)" };
const RF = { 0: "var(--bg)", 1: "var(--ink)", 2: "var(--red)", 3: "var(--gry)" };

function txt(x, y, s, size, fill, anchor, weight) {
  return `<text x="${x}" y="${y}" font-size="${Math.max(size, 13)}" fill="${fill}" text-anchor="${anchor || "start"}"${weight ? ` font-weight="${weight}"` : ""}>${esc(s)}</text>`;
}
function draw(e) {
  const k = e[0], s = e[1]; let h = "", to = "";
  if (k === "b") {
    const [, , x, y, w, hh, l, sub, tone] = e, tc = tone === 1 ? "var(--bg)" : tone === 4 ? "var(--on-red)" : "var(--ink)";
    h = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="${BF[tone]}" stroke="${BS[tone]}" stroke-width="${tone === 2 ? 3 : 2}"/>`;
    if (l) h += txt(x + w / 2, y + hh / 2 + (sub ? -3 : 6), l, 17, tc, "middle", 800);
    if (sub) h += txt(x + w / 2, y + hh / 2 + (l ? 17 : 5), sub, 13, tc, "middle");
  } else if (k === "col") {
    const [, , x, y, w, hh, ti, lines, tone, size, gap, red] = e, st = y + (ti ? 56 : 30);
    h = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="${BF[tone]}" stroke="${BS[tone]}" stroke-width="2"/>`;
    if (ti) h += txt(x + 12, y + 26, ti, 16, "var(--ink)", "start", 800);
    lines.forEach((ln, i) => {
      const [a, b] = ln.split("|"), f = i === red ? "var(--red)" : "var(--ink)", wt = i === red ? 700 : 0;
      h += txt(x + 12, st + i * gap, a, size, f, "start", wt);
      if (b) h += txt(x + w - 12, st + i * gap, b, size, f, "end", wt);
    });
  } else if (k === "t") {
    const [, , x, y, s2, size, tone, anchor, weight] = e;
    h = txt(x, y, s2, size || 14, TC[tone || 0], anchor, weight);
  } else if (k === "a") {
    const [, , x1, y1, x2, y2, tone] = e;
    h = `<line class="dr" pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${AC[tone]}" stroke-width="2.5" marker-end="url(#ah${tone})"/>`;
  } else if (k === "p") {
    const [, , d, tone, head] = e;
    h = `<path class="dr" pathLength="1" d="${d}" fill="none" stroke="${AC[tone]}" stroke-width="${head ? 2.5 : 4}" stroke-linejoin="round"${head ? ` marker-end="url(#ah${tone})"` : ""}/>`;
  } else if (k === "r") {
    const [, , x, y, w, hh, tone, val] = e;
    h = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${RF[tone]}" stroke="${tone === 0 ? "var(--ink)" : RF[tone]}" stroke-width="2"/>`;
    if (val) h += txt(x + w / 2, y - 8, val, 14, "var(--ink)", "middle", 800);
  } else if (k === "l") {
    const [, , x1, y1, x2, y2, tone, dash] = e;
    h = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${AC[tone] || "var(--ink)"}" stroke-width="${tone === 2 ? 2.5 : 1.5}"${dash ? ` stroke-dasharray="5 5"` : ""}/>`;
  } else if (k === "h") {
    const [, , x, y, w, hh, until] = e; to = until || "";
    h = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="8" fill="none" stroke="var(--red)" stroke-width="3" stroke-dasharray="7 5"/>`;
  } else if (k === "c") {
    const [, , cx, cy, r, tone] = e;
    h = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${tone === 2 ? "var(--red)" : "var(--ink)"}" stroke="var(--bg)" stroke-width="3"/>`;
  }
  return `<g class="xe" data-s="${s}" data-to="${to}">${h}</g>`;
}
const DEFS = `<defs>${[0, 1, 2].map(i => `<marker id="ah${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${AC[i]}"/></marker>`).join("")}</defs>`;


export const MAPA_XP = {t:"Por onde passa o dinheiro do crédito",rot:"Mapa do crédito",n:[
  "De um lado, quem tem dinheiro para emprestar: pessoas físicas, fundos de pensão, seguradoras e estrangeiros. Do outro, quem precisa: empresas, fundos de private equity, projetos e carteiras de recebíveis.",
  "O caminho mais antigo é o banco, que empresta do próprio balanço. Ali trabalham os analistas de crédito corporativo e de risco.",
  "O segundo é o mercado de capitais: bancos de investimento estruturam e distribuem debêntures, CRIs, CRAs e bonds. Em 2025, ele passou os bancos como maior fonte de crédito às empresas no Brasil.",
  "O terceiro são os fundos: gestoras de crédito privado compram esses títulos, FIDCs compram recebíveis e fundos de direct lending emprestam direto.",
  "Em volta ficam agências de rating, securitizadoras, advogados e assessores de reestruturação. Cada caixa é um tipo de vaga."],
 e:[["col",1,4,24,134,238,"Quem tem",["pessoas físicas","previdência","seguradoras","estrangeiros"],0,13,34,-1],
  ["col",1,342,24,134,238,"Quem toma",["empresas","fundos de PE","projetos (SPE)","recebíveis"],0,13,34,-1],
  ["b",2,176,34,128,56,"Bancos","balanço próprio",1],["a",2,138,62,174,62,0],["a",2,304,62,340,62,0],
  ["b",3,176,116,128,56,"Mercado","DCM, LevFin, PF",0],["a",3,138,144,174,144,0],["a",3,304,144,340,144,0],
  ["b",4,176,198,128,56,"Fundos","crédito, FIDC, DL",0],["a",4,138,226,174,226,0],["a",4,304,226,340,226,0],["a",4,240,172,240,196,1],
  ["t",5,240,296,"Em volta: rating, securitizadoras, advogados, reestruturação",13,1,"middle"],
  ["t",5,240,322,"Cada caixa é um tipo de vaga.",15,2,"middle",800]]};
/* ---------- player ---------- */
let tts = null, ativo = null, seq = 0;
export function ligarVoz(t) {
  tts = t;
  if (!t) return;
  try { t.onLine(({ id }) => { if (ativo && id && String(id).startsWith(ativo.key + ":")) ativo.ir(+String(id).split(":")[1], true); }); } catch (e) {}
  try { t.onState(({ state }) => { if (ativo) ativo.voz(state); }); } catch (e) {}
}
export function pararExplicador() { if (ativo) ativo.parar(); }

export function montarExplicador(box, w, aoTerminar) {
  pararExplicador();
  const sc = typeof w === "object" ? w : EXPL[w - 1]; if (!sc) { box.innerHTML = ""; return; }
  const N = sc.n.length, key = "x" + (++seq);
  let k = 1, tocando = false, pausado = false, modo = "", timer = null;
  box.innerHTML = `<div class="xp"><div class="xp-top"><span><b>${typeof w === "object" ? esc(sc.rot || "Explicador") : "Explicador da semana " + w}:</b> ${esc(sc.t)}</span><span class="xp-pos"></span></div>
  <div class="xp-fig"><svg viewBox="0 0 480 340" role="img" aria-label="${esc(sc.t)}">${DEFS}${sc.e.map(draw).join("")}</svg></div>
  <p class="xp-cap" aria-live="polite"></p>
  <div class="xp-seg">${sc.n.map((x, i) => `<button type="button" data-i="${i + 1}" aria-label="Passo ${i + 1}"></button>`).join("")}</div>
  <div class="xp-ctl"><button class="btn" data-a="prev">Anterior</button><button class="btn pri" data-a="play">Assistir</button><button class="btn" data-a="next">Próximo</button><button class="btn" data-a="full">Ampliar</button>
  <label class="xp-narr" ${tts ? "" : "hidden"}><input type="checkbox" checked> Narração</label></div></div>`;
  const q = s => box.querySelector(s), gs = [...box.querySelectorAll(".xe")], btn = q('[data-a="play"]'), narr = q(".xp-narr input");
  const ui = () => { btn.textContent = tocando ? (pausado ? "Continuar" : "Pausar") : (k === N ? "Assistir de novo" : "Assistir"); };
  const me = {
    key,
    ir(i, daVoz) {
      k = Math.max(1, Math.min(N, i));
      gs.forEach(g => { const s = +g.dataset.s, to = +g.dataset.to || 99; g.classList.toggle("on", s <= k && k <= to); });
      q(".xp-cap").textContent = sc.n[k - 1];
      q(".xp-pos").textContent = `passo ${k} de ${N}`;
      box.querySelectorAll(".xp-seg button").forEach(b => { const i2 = +b.dataset.i; b.className = i2 < k ? "on" : i2 === k ? "cur" : ""; });
      if (!daVoz) ui();
    },
    voz(state) { if (modo !== "voz") return; if (state === "paused") { pausado = true; ui(); } else if (state === "speaking") { pausado = false; ui(); } },
    parar() { clearTimeout(timer); if (modo === "voz" && tts && ativo === me) { try { tts.stop(); } catch (e) {} } tocando = false; pausado = false; modo = ""; if (ativo === me) ativo = null; ui(); }
  };
  function fim() { tocando = false; pausado = false; modo = ""; if (ativo === me) ativo = null; ui(); if (aoTerminar) aoTerminar(); }
  function passoTempo() { timer = setTimeout(() => { if (!tocando || pausado) return; if (k < N) { me.ir(k + 1, true); passoTempo(); } else fim(); }, 1600 + sc.n[k - 1].length * 55); }
  function tocar() {
    if (k === N && !tocando) me.ir(1);
    ativo = me; tocando = true; pausado = false;
    if (tts && narr && narr.checked) {
      modo = "voz";
      const linhas = sc.n.slice(k - 1).map((text, i) => ({ text, language: "pt-BR", id: key + ":" + (k + i) }));
      tts.speak(linhas).then(() => { if (ativo === me) fim(); }).catch(() => { if (ativo === me && modo === "voz") { modo = "tempo"; passoTempo(); } });
    } else { modo = "tempo"; passoTempo(); }
    ui();
  }
  btn.onclick = () => {
    if (!tocando) return tocar();
    if (modo === "voz") { if (pausado) { try { tts.resume(); } catch (e) {} pausado = false; } else { try { tts.pause(); } catch (e) {} pausado = true; } }
    else { pausado = !pausado; if (!pausado) passoTempo(); else clearTimeout(timer); }
    ui();
  };
  const full = q('[data-a="full"]'), xp = q(".xp");
  const sair = () => { xp.classList.remove("full"); full.textContent = "Ampliar"; document.removeEventListener("keydown", esc1); };
  const esc1 = e => { if (e.key === "Escape") sair(); };
  full.onclick = () => { if (xp.classList.toggle("full")) { full.textContent = "Fechar"; document.addEventListener("keydown", esc1); } else sair(); };
  q('[data-a="prev"]').onclick = () => { me.parar(); me.ir(k - 1); };
  q('[data-a="next"]').onclick = () => { me.parar(); me.ir(k + 1); };
  box.querySelectorAll(".xp-seg button").forEach(b => b.onclick = () => { me.parar(); me.ir(+b.dataset.i); });
  me.ir(1);
}
