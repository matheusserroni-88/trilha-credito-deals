# Trilha de crédito, valuation e deals

Site de estudo de 20 semanas para entrevistas de crédito, private credit, DCM, ECM, private equity e M&A.

- **No Claude** (versão completa): https://claude.ai/artifact/XCdg7TCepyxY7JGSvMz7bi, com sabatina, correção do simulado, feedback de inglês, narração, ditado e progresso salvo na conta.
- **No GitHub Pages**: https://matheusserroni-88.github.io/trilha-credito-deals/, com tudo o que não depende do Claude. O progresso fica salvo no navegador e não se mistura com o da versão do Claude; nas partes de IA, a página oferece copiar o pedido para colar numa conversa.

## As fases

1. Contábil com olho de caixa (semanas 1 a 4)
2. Valuation (5 a 8)
3. Crédito e estrutura de capital (9 a 12)
4. Deals: LBO, private equity, M&A e ECM (13 a 16)
5. Crédito a fundo (17 a 20): private credit e direct lending; leveraged, acquisition e project finance; structured finance (securitização, FIDC, CRI e CRA); e private credit de novo, mais a fundo, com o caso final

Entre a 16 e a 17 fica a ponte **Mapa do crédito**: como o ecossistema funciona, quem faz o quê, o dia a dia de cada área e onde as vagas aparecem.

## Estrutura

```
index.html            esqueleto das seções
css/app.css           todo o visual (tema claro e escuro)
js/app.js             estado, sincronização com a conta, mapa, semana, cartões, sabatina, hub de inglês, erros
js/conteudo.js        fases, semanas, cartões, materiais e o dossiê da Smart Fit  ← edite aqui o conteúdo
js/explicadores.js    20 explicadores animados (um por semana), o do Mapa do crédito e o player com narração
js/ferramentas.js     9 calculadoras (covenant, ponte EV/IFRS 16, DCF, paper LBO, accretion/dilution, retorno de um empréstimo,
                      capacidade de dívida, dívida pelo ICSD e cascata de perdas), cada uma com o modo "Como fica no Excel"
js/ecossistema.js     o Mapa do crédito (a ponte entre as semanas 16 e 17)
js/planilha.js        micro Excel: motor de fórmulas, os 9 modelos montados em células e a planilha livre
js/simulado.js        simulado de entrevista com tempo e correção
js/glossario.js       71 termos português e inglês e 18 frases prontas de entrevista
js/util.js            datas, números e texto seguro
```

## Micro Excel

Cada ferramenta tem dois modos: a calculadora e a mesma conta montada numa planilha (premissas em azul, fórmulas em preto). Dá para editar qualquer célula, ver a fórmula na barra ou com "Mostrar fórmulas" e restaurar o modelo original. A "Planilha livre" serve para testes do zero.

Fórmulas começam com `=` e aceitam nomes em português ou inglês: SOMA/SUM, MÉDIA/AVERAGE, MÍNIMO/MIN, MÁXIMO/MAX, ABS, ARRED/ROUND, POTÊNCIA/POWER, VPL/NPV, TIR/IRR e SE/IF, com `;` ou `,` entre argumentos, referências com `$`, intervalos `A1:B3`, `%`, `&` e comparações. Erros seguem o Excel: `#DIV/0!`, `#NOME?`, `#VALOR!`, `#NÚM!` e `#CIRC!` para referência circular. As edições ficam salvas por ferramenta.

## Inglês

Uma seção só, com quatro abas: pergunta da semana (com tempo, ditado e feedback do Claude), vocabulário em repetição espaçada (71 termos, revisões em 1, 3, 7, 15 e 30 dias), frases prontas de entrevista e o glossário com busca.

## Onde o progresso fica

Na base de dados do artifact, no documento `state/main`, visível só para o dono. Sem conta disponível, cai para o `localStorage` do navegador. O Claude consegue ler esse documento para montar revisões a partir dos seus erros.

## Recursos do Claude usados pela página

`db` e `user` (progresso), `sample` (sabatina, simulado, feedback de inglês, sugestão de cartão), `tts` (narração dos explicadores e pronúncia em inglês), `dictation` (responder falando; só no Chrome e no app desktop). Fora do Claude, a página funciona sem esses recursos e oferece copiar os pedidos para colar numa conversa.

## Rodar localmente

```
python3 -m http.server 8000
```
e abra `http://localhost:8000`. Módulos ES não carregam por `file://`.

## Como editar um explicador

Cada cena em `js/explicadores.js` tem título (`t`), narração por passo (`n`) e elementos (`e`). Cada elemento começa com `[tipo, passo]` e aparece naquele passo. O cabeçalho do arquivo lista os tipos (caixa, coluna, texto, seta, caminho, barra, linha, destaque, círculo). O desenho usa uma tela de 480 × 340.
