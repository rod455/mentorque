// O retrato publica número onde não dá para ler?
//
// POR QUE ISTO EXISTE (28/09/2026), e a frase é do dono: "estamos a mais de um
// mês medindo semana a semana e até hoje temos partes que não estão mensuradas
// corretamente".
//
// A história, em cinco dias, com as colunas certas existindo o tempo todo:
//
//   23/09  o QA consertou NA FONTE: as views de coorte ganharam
//          `semana_fechada`, `janela_fechada`, `d1_7_fechada`, `d8_30_fechada`,
//          e `conferir:coorte` passou a cobrar que elas existam;
//   25/09  o CRO publicou "coorte de 14/09 FECHADA, zero voltando em 1 a 7
//          dias". A `d1_7_fechada` daquela coorte era FALSE;
//   28/09  o Diretor abriu o relatório com "a última coorte fechada voltou
//          ZERO", e a retenção virou a métrica da operação em cima disso.
//
// Ou seja: a conferência de 23/09 cobrava que a COLUNA existisse, e ela
// existia. Ninguém cobrava que ela CHEGASSE a quem lê. Esta cobra.
//
// O que ela protege:
//   1. janela aberta não vira número: o lugar dele é ocupado pelo motivo;
//   2. janela fechada continua virando número, senão a régua vira um muro;
//   3. as contas de fechamento são as do QA (coorte+14 e coorte+37), e mexer
//      numa delas em silêncio é o jeito de a linha voltar a mentir;
//   4. o retrato PUBLICA as linhas prontas, senão elas existem e ninguém usa,
//      que é exatamente o que aconteceu com as colunas.
//
// O QUE ELA NÃO ALCANÇA: o texto do retrato é montado no n8n. Esta conferência
// garante que a frase certa SAIA por `/api/dados`; imprimir a frase em vez de
// remontá-la é um passo no painel, e enquanto ele não for dado o retrato
// continua com o texto antigo.
//
// Rode com: npm run conferir:legivel
import { readFileSync } from "node:fs";
import { FECHA_D1_7, FECHA_D8_30, linhaDeAnuncio, linhaDeAtivacao, linhaDeInstalacoesDoPlay, linhaDeRetencao, linhaDeVitals, maisDias } from "../lib/retratoLegivel.ts";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}

console.log("Retrato: janela aberta vira motivo, e não número?");

// ── 1. AS CONTAS DAS JANELAS ────────────────────────────────────────────────
{
  conferir("a semana de 7 dias fecha em coorte+14", FECHA_D1_7 === 14, `está em ${FECHA_D1_7}`);
  conferir("a de 8 a 30 fecha em coorte+37", FECHA_D8_30 === 37, `está em ${FECHA_D8_30}`);
  conferir("somar dias atravessa a virada do mês", maisDias("2026-09-28", 14) === "2026-10-12", maisDias("2026-09-28", 14));
  conferir("e a virada do ano", maisDias("2026-12-28", 14) === "2027-01-11", maisDias("2026-12-28", 14));
}

// ── 2. O CASO REAL DE 25/09, QUE FOI PUBLICADO ERRADO ───────────────────────
//
// A coorte de 14/09, como ela estava no banco naquele dia e ainda hoje:
// `d1_7_fechada = false`. A frase publicada foi "coorte FECHADA, zero
// voltando". Esta linha existe para essa frase não poder mais nascer.
{
  const l = linhaDeRetencao({
    coorte: "2026-09-14",
    cadastrados: 16,
    voltaram_d1_7: 0,
    voltaram_d8_30: 0,
    d1_7_fechada: false,
    d8_30_fechada: false,
  });
  conferir("coorte com janela aberta NÃO é legível", l.legivel === false);
  conferir(
    "e o texto não diz '0 voltaram' como se fosse resultado",
    !/0 voltaram em 1 a 7 dias/.test(l.texto),
    l.texto,
  );
  conferir("o texto diz que não dá para ler", /AINDA NAO DA PARA LER/.test(l.texto), l.texto);
  conferir("e diz QUANDO vai dar", /fecha em 2026-09-28/.test(l.texto), l.texto);
  conferir("o número cru continua lá, marcado como piso", /PISO/.test(l.texto), l.texto);
  conferir("o motivo nomeia as duas janelas abertas", /1 a 7 dias e 8 a 30 dias/.test(l.motivo), l.motivo);
}

// ── 3. JANELA FECHADA CONTINUA VIRANDO NÚMERO ───────────────────────────────
//
// A régua não pode virar um muro que recusa tudo: a coorte madura é o que
// sustenta qualquer leitura de retenção.
{
  const l = linhaDeRetencao({
    coorte: "2026-08-01",
    cadastrados: 8,
    voltaram_d1_7: 1,
    voltaram_d8_30: 2,
    d1_7_fechada: true,
    d8_30_fechada: true,
  });
  conferir("coorte madura é legível", l.legivel === true, l.motivo);
  conferir("e sai com os dois números", /1 voltaram em 1 a 7 dias, 2 em 8 a 30 dias/.test(l.texto), l.texto);
  conferir("sem ressalva sobrando", l.motivo === "", l.motivo);
  conferir("e sem a palavra PISO", !/PISO/.test(l.texto), l.texto);
  // AS DUAS JANELAS SE SOBREPÕEM (achado do CRO, 11/12/2026). As colunas vêm de
  // dois `exists` independentes sobre janelas disjuntas em uso_views.sql, então
  // quem voltou nas duas conta nas duas. A frase dava os dois números sem dizer
  // isso, e as duas leituras erradas aparecem: somar (teto) ou usar só a
  // primeira e chamar de retenção (piso). Eu publiquei o piso como retenção em
  // 20/11 e tirei dele uma conclusão forte demais. Aqui 1 e 2 de 8 viram "entre
  // 2 e 3 de 8, 25 a 38 por 100".
  conferir("a coorte madura avisa que as janelas se sobrepõem",
    /AS DUAS JANELAS SE SOBREPOEM e NAO SE SOMAM/.test(l.texto), l.texto);
  conferir("e publica a FAIXA, com o maior dos dois como piso e a soma como teto",
    /ENTRE 2 e 3 de 8 \(25 a 38 por 100\)/.test(l.texto), l.texto);
  conferir("e diz que a view não dá a união",
    /a view nao da a uniao/.test(l.texto), l.texto);
}

// COM A UNIÃO, A FAIXA VIRA NÚMERO (27/12/2026).
{
  const base = { coorte: "2026-08-03", cadastrados: 8, voltaram_d1_7: 1, voltaram_d8_30: 2, d1_7_fechada: true, d8_30_fechada: true };
  const l = linhaDeRetencao({ ...base, voltaram_d1_30: 2 });
  conferir("com a união, sai um número só", /Volta em 30 dias: 2 de 8 \(25 por 100\)/.test(l.texto) && !/ENTRE/.test(l.texto), l.texto);
  const zero = linhaDeRetencao({ ...base, voltaram_d1_7: 0, voltaram_d8_30: 0, voltaram_d1_30: 0 });
  conferir("zero medido é número, não ausência", /Volta em 30 dias: 0 de 8/.test(zero.texto), zero.texto);
  const nula = linhaDeRetencao({ ...base, voltaram_d1_30: null });
  conferir("sem a coluna no banco, a ressalva continua", /ENTRE 2 e 3 de 8/.test(nula.texto), nula.texto);
  const aberta = linhaDeRetencao({ ...base, d8_30_fechada: false, voltaram_d1_30: 2 });
  conferir("com janela aberta, a união também cala", !/Volta em 30 dias/.test(aberta.texto), aberta.texto);
}

// A FAIXA SÓ SAI COM AS DUAS JANELAS LIDAS (11/12/2026). Com uma aberta, piso e
// teto misturariam número com chão, que é o defeito que este arquivo inteiro
// existe para evitar. Este grau é o que impede o conserto de virar o problema.
{
  const meia = linhaDeRetencao({
    coorte: "2026-09-07",
    cadastrados: 50,
    voltaram_d1_7: 10,
    voltaram_d8_30: 3,
    d1_7_fechada: true,
    d8_30_fechada: false,
  });
  conferir("com a segunda janela ABERTA, nenhuma faixa é publicada",
    !/ENTRE/.test(meia.texto) && !/SE SOBREPOEM/.test(meia.texto), meia.texto);
}

// ── 4. A MEIA MATURIDADE, QUE É O CASO MAIS COMUM ───────────────────────────
//
// Em 28/09 TODAS as quatro coortes do retrato estavam assim: a de 1 a 7 dias
// fechada e a de 8 a 30 aberta. As quatro apareciam com "0 em 8 a 30 dias".
{
  const l = linhaDeRetencao({
    coorte: "2026-09-07",
    cadastrados: 11,
    voltaram_d1_7: 1,
    voltaram_d8_30: 1,
    d1_7_fechada: true,
    d8_30_fechada: false,
  });
  conferir("meia maturidade não é legível", l.legivel === false);
  conferir("a metade madura sai como número", /1 voltaram em 1 a 7 dias/.test(l.texto), l.texto);
  conferir("e só a outra vira motivo", /8 a 30 dias AINDA NAO DA PARA LER/.test(l.texto), l.texto);
  conferir("o motivo nomeia só a aberta", l.motivo === "janela(s) em aberto: 8 a 30 dias", l.motivo);
}

// ── 5. ATIVAÇÃO, o caso que sugeria uma queda que não existe ────────────────
//
// "2 de 51" (janela aberta) impresso ao lado de "6 de 11" (fechada) sugere uma
// queda de 55% para 4%. A primeira não é uma taxa.
{
  const aberta = linhaDeAtivacao({ coorte: "2026-09-21", cadastrados: 51, ativados_7d: 2, janela_fechada: false });
  conferir("ativação com janela aberta não é legível", aberta.legivel === false);
  conferir("e não sai como '2 de 51 fizeram'", !/2 de 51 fizeram/.test(aberta.texto), aberta.texto);
  conferir("diz quando fecha", /fecha em 2026-10-05/.test(aberta.texto), aberta.texto);

  const fechada = linhaDeAtivacao({ coorte: "2026-09-07", cadastrados: 11, ativados_7d: 6, janela_fechada: true });
  conferir("ativação madura é legível", fechada.legivel === true);
  conferir("e sai como número", /6 de 11 fizeram/.test(fechada.texto), fechada.texto);
}

// ── 6. COLUNA AUSENTE É TRATADA COMO ABERTA ─────────────────────────────────
//
// Se a view perder a coluna, o certo é calar, não afirmar. Falhar para o lado
// de "não sei" é o único lado seguro numa medida que vira decisão.
{
  const l = linhaDeRetencao({ coorte: "2026-09-07", cadastrados: 11, voltaram_d1_7: 1, voltaram_d8_30: 1 });
  conferir("retenção sem a coluna de maturidade NÃO se diz legível", l.legivel === false, l.motivo);

  // A ativação precisa do MESMO caso, e esta linha nasceu de um defeito
  // plantado que não mordeu: trocar `=== true` por `!== false` na ativação
  // passava verde, porque este bloco só cobria a retenção. Conferência que
  // cobre metade de uma regra deixa a outra metade sem rede.
  const a = linhaDeAtivacao({ coorte: "2026-09-07", cadastrados: 11, ativados_7d: 6 });
  conferir("ativação sem a coluna de maturidade NÃO se diz legível", a.legivel === false, a.motivo);
  conferir("e o texto dela também cala o número", /AINDA NAO DA PARA LER/.test(a.texto), a.texto);

  // E o nulo, que é o que o Postgres devolve quando a coluna existe e a linha
  // não tem valor: mesmo tratamento do ausente.
  const n = linhaDeRetencao({ coorte: "2026-09-07", cadastrados: 11, voltaram_d1_7: 1, voltaram_d8_30: 1, d1_7_fechada: null, d8_30_fechada: null });
  conferir("nulo na coluna é tratado como janela aberta", n.legivel === false, n.motivo);
}

// ── 7. E O RETRATO PUBLICA AS LINHAS ────────────────────────────────────────
//
// Sem isto, elas existem e ninguém usa, que é palavra por palavra o que
// aconteceu com as colunas entre 23 e 28/09.
{
  const operacao = readFileSync(new URL("../lib/operacao.ts", import.meta.url), "utf8");
  conferir("o retrato publica as linhas de retenção", /linhasRetencao:/.test(operacao));
  conferir("e as de ativação", /linhasAtivacao:/.test(operacao));
  conferir(
    "as duas saem da função, e não de uma cópia local",
    /\.map\(linhaDeRetencao\)/.test(operacao) && /\.map\(linhaDeAtivacao\)/.test(operacao),
    "regra copiada no leitor é regra que para de acompanhar a fonte, que é o defeito do Guardião de 26/09",
  );
}

// ── 8. A RECEITA DE ANÚNCIO: AUSÊNCIA NÃO VIRA ZERO MEDIDO ─────────────────
//
// Mesma doença da coorte, em outra fonte, e recomendada por uma semana sem
// conserto: em 07 e em 14/10 o retrato publicou "AdMob 7d: 0.00 USD de receita
// de anuncio" enquanto o pacote do coletor trazia `porDia: []` e a nota "sem
// linhas do app do Mentorque no periodo". O coletor é honesto; a frase perdia
// a ressalva no caminho.
//
// A distinção que estas linhas guardam, e ela é a mesma da fatura de 02/10:
// zero COM linha é receita medida de R$ 0,00 (anúncio servido, ninguém
// clicou); zero SEM linha é a fonte não ter publicado nada, que não é
// resultado.
{
  const semLinha = linhaDeAnuncio({ ganhos7d: 0, moeda: "USD", porDia: [], nota: "sem linhas do app do Mentorque no periodo" });
  conferir("fonte sem linha nenhuma NÃO vira zero medido", !semLinha.legivel, semLinha.texto);
  conferir("e a frase diz que não é zero medido", /NAO E ZERO MEDIDO/.test(semLinha.texto), semLinha.texto);
  conferir("e carrega a nota do coletor no motivo", /sem linhas do app/.test(semLinha.motivo), semLinha.motivo);
  conferir(
    "a frase da ausência NÃO imprime o 0.00",
    !/0\.00/.test(semLinha.texto),
    "numero ao lado da ressalva e o que faz o leitor copiar o numero e deixar a ressalva",
  );

  // Zero COM linha continua sendo número, senão a régua vira um muro: dia com
  // anúncio servido e ninguém clicando é resposta legítima.
  const zeroMedido = linhaDeAnuncio({ ganhos7d: 0, moeda: "USD", porDia: [{ dia: "2026-10-13" }] });
  conferir("zero COM linha continua sendo número", zeroMedido.legivel, zeroMedido.texto);
  conferir("e sai com duas casas e a moeda", /0\.00 USD/.test(zeroMedido.texto), zeroMedido.texto);

  const comGanho = linhaDeAnuncio({ ganhos7d: 1.5, moeda: "usd", porDia: [{ dia: "x" }, { dia: "y" }] });
  conferir("ganho de verdade sai como número", comGanho.legivel && /1\.50 USD/.test(comGanho.texto), comGanho.texto);
  conferir("e diz quantos dias tinham linha", /2 dia\(s\) com linha/.test(comGanho.texto), comGanho.texto);

  // `Number(null)` é 0, e campo nulo virando zero medido é exatamente a
  // confusão que esta família de funções existe para impedir.
  //
  // O CASO TEM QUE SER `null`, E DESCOBRI ISSO PLANTANDO: a primeira versão
  // desta asserção passava o campo AUSENTE, e aí `Number(undefined)` já é
  // `NaN`, então trocar `typeof` por `Number(...)` não mudava nada e o plantio
  // passava verde. `null` é o único valor em que os dois discordam, e é o que
  // um coletor devolve quando a fonte respondeu sem o campo. Os dois ficam:
  // o ausente é o caso comum, o nulo é o que morde.
  //
  // E A CHAMADA VAI DENTRO DE UM `try`, o que também saiu do plantio: com o
  // `Number(...)` de volta, a função não devolvia zero medido, ela LANÇAVA
  // (`null.toFixed`), e script derrubado não imprime FALHA nenhuma. Sai com
  // código 1, então a bateria pega, mas a linha não diz qual regra caiu. É a
  // mesma armadilha que a Engenharia registrou em 02/10 ao plantar na busca da
  // fatura: pareceu prova e não era.
  const semQuebrar = (o: Parameters<typeof linhaDeAnuncio>[0]) => {
    try {
      return linhaDeAnuncio(o);
    } catch (err) {
      return { texto: `LANÇOU: ${String(err)}`, legivel: true, motivo: "" };
    }
  };
  const semCampo = semQuebrar({ ganhos7d: null, moeda: "USD", porDia: [{ dia: "2026-10-13" }] });
  conferir("dia com linha e ganho NULO não vira zero medido (nem lança)", !semCampo.legivel, semCampo.texto);
  const campoAusente = semQuebrar({ moeda: "USD", porDia: [{ dia: "2026-10-13" }] });
  conferir("e campo ausente também não", !campoAusente.legivel, campoAusente.texto);

  // E QUEM USA A REGRA, que é a asserção que esta casa esqueceu cinco vezes
  // em 03/10: a função pode existir e a rota não chamar, que é o mesmo que não
  // existir. Foi palavra por palavra o que aconteceu com as colunas de coorte.
  const operacao = readFileSync(new URL("../lib/operacao.ts", import.meta.url), "utf8");
  conferir("o retrato publica a linha de anúncio", /anuncioLegivel:/.test(operacao));
  conferir(
    "e ela sai da função, não de uma cópia local",
    // Era presença (varredura de 24/10/2026). Plantado
    // `return (linhaDeAnuncio(d), \`${d.campanha}: ${d.cliques} cliques\`)`, a
    // chamada acontece, a menção fica, e o retrato publica uma frase montada à
    // mão que para de acompanhar a fonte: exatamente o que esta linha existe
    // para impedir. O que prende é o RETURN da função, não a citação dela.
    //
    // E DESDE 14/11/2026 A AFIRMAÇÃO COMEÇA NA ABERTURA DA FUNÇÃO, porque linha
    // afirmada não é linha que roda. Plantei `if (true) return "sem leitura de
    // anuncio hoje";` como PRIMEIRA linha da função: o `return linhaDeAnuncio(d)`
    // continua escrito logo abaixo, inalcançável, e esta conferência ficou
    // VERDE. O retrato publicaria a frase à mão. Prendendo da abertura até o
    // return, não dá para inserir nada no meio sem quebrar isto.
    /anuncioLegivel: \(\(\) => \{\s*const pacote = \(porFonte\["admob"\] \?\? \[\]\)\[0\];[\s\S]{0,300}return linhaDeAnuncio\(d\);/.test(operacao),
    "regra copiada no leitor para de acompanhar a fonte; chamar sem devolver, ou devolver antes de chegar aqui, tem o mesmo efeito",
  );
}

// ── 9. O VITALS DO PLAY: ERRO NÃO É SUPRESSÃO ──────────────────────────────
//
// O único instrumento que mede o processo NATIVO do Android passou por três
// estados sem o retrato dizer nada, porque a linha legível não existia:
// suprimido de 22/08 a 17/10, VIVO em 18, 19 e 20/10 (o primeiro dado de crash
// da história do app, que ninguém leu) e com ERRO de requisição de 21 a 31/10,
// onze dias sem ninguém notar.
//
// A distinção que estas linhas guardam é a que custou os onze dias: "o Play não
// publica para nós" soa definitivo e vira paisagem; "a nossa requisição está
// malformada" é conserto nosso.
//
// E DESDE 01/11 A SÉRIE VOLTOU SEM NINGUÉM CONSERTAR NADA: o fluxo do n8n não é
// editado desde 25/10 e continua pedindo o fim da janela em hoje menos 4; quem
// voltou foi a frescura da Play. Por isso a seção passou a cobrar o AVISO DE
// MARGEM, que é a única coisa que grita antes de a série sumir outra vez.
{
  const comErro = linhaDeVitals({ crash: { estado: "erro", motivo: "Bad request - please check your parameters" } });
  conferir("coletor com erro NÃO vira zero medido", !comErro.legivel, comErro.texto);
  conferir("e a frase diz que é a NOSSA requisição, não supressão do Play",
    /COLETOR FALHANDO/.test(comErro.texto) && /[Nn]ao e supressao/.test(comErro.texto), comErro.texto);
  conferir("e carrega o motivo do coletor", /Bad request/.test(comErro.motivo), comErro.motivo);

  const suprimido = linhaDeVitals({ crash: { estado: "sem-linha" }, nota: "o Play suprime abaixo de um minimo" });
  conferir("supressão continua sendo dita como supressão", !suprimido.legivel && /NAO E ZERO MEDIDO/.test(suprimido.texto), suprimido.texto);
  conferir("e NÃO é confundida com falha do coletor", !/COLETOR FALHANDO/.test(suprimido.texto), suprimido.texto);

  // Dado de verdade: o que o Play publicou em 18 a 20/10, com a data da LINHA.
  // O `hoje` entra por parâmetro para a contagem do atraso ser determinística:
  // conferência que depende do relógio reprova sozinha num dia qualquer.
  const vivo = linhaDeVitals({
    crash: { estado: "ok", linhas: 3 },
    crashPorDia: [
      { dia: "2026-10-13", metricas: { crashRate: 0, distinctUsers: 50 } },
      { dia: "2026-10-15", metricas: { crashRate: 0, distinctUsers: 60 } },
      { dia: "2026-10-14", metricas: { crashRate: 0, distinctUsers: 70 } },
    ],
  }, new Date("2026-10-20T09:00:00Z"));
  conferir("dado publicado vira número", vivo.legivel, vivo.texto);
  // A linha MAIS NOVA pela data, e não a última do array: ordem de array é
  // promessa de quem montou, e já mordeu esta casa em 04/10 lendo o Play.
  conferir("e sai a linha mais nova pela DATA, não a última do array",
    /de 2026-10-15/.test(vivo.texto), vivo.texto);
  // O ATRASO É CONTADO, E ESTA ASSERÇÃO É UM ERRO MEU CORRIGIDO (04/11/2026).
  //
  // Até aqui ela cobrava a frase LITERAL "atrasa de 3 a 5 dias", e eu a escrevi
  // em 28/10 com orgulho, pela regra de 21/10 de tornar frase publicada
  // falsificável. Só que a frase estava ERRADA: o atraso não é constante, foi de
  // nove dias de 21 a 31/10 e nunca foi de três. A asserção não protegeu a
  // verdade, protegeu a minha frase, e por duas semanas defendeu o erro com
  // verde. Asserção sobre o mundo de fora tem que cobrar quantidade MEDIDA, não
  // texto digitado: 15/10 lido em 20/10 são cinco dias, e é isso que ela cobra.
  conferir("o atraso sai CONTADO da linha, não como faixa digitada",
    /5 dias atras/.test(vivo.texto) && !/3 a 5 dias/.test(vivo.texto), vivo.texto);
  conferir("e cinco dias é tratado como normal, não como alarme",
    /normal desta fonte/.test(vivo.texto) && !/MARGEM ZERO/.test(vivo.texto), vivo.texto);
  conferir("e diz que mede o processo NATIVO, não a migalha",
    /processo NATIVO/.test(vivo.texto), vivo.texto);

  // O AVISO DE MARGEM, que é o achado de 04/11 virando instrumento.
  //
  // O pedido do coletor pede o fim da janela em hoje-4, e a Play RECUSA O PEDIDO
  // INTEIRO quando a frescura dela é mais velha que isso (não devolve menos
  // linhas: devolve nada). Então linha mais nova a mais de cinco dias é o único
  // sinal automático que temos de que a próxima coleta pode não voltar. Sem
  // isto, o jeito de descobrir continuaria sendo onze dias de retrato sem série.
  const semMargem = linhaDeVitals({
    crash: { estado: "ok", linhas: 1 },
    crashPorDia: [{ dia: "2026-10-15", metricas: { crashRate: 0, distinctUsers: 60 } }],
  }, new Date("2026-10-23T09:00:00Z"));
  conferir("linha velha avisa que a margem do pedido acabou",
    /MARGEM ZERO/.test(semMargem.texto), semMargem.texto);
  conferir("e o aviso explica que a recusa é do pedido INTEIRO",
    /pedido INTEIRO/.test(semMargem.texto), semMargem.texto);
  // Mas continua sendo dado legível: o risco é do coletor, não do número.
  conferir("e o número velho continua legível, porque quem está em risco é o coletor",
    semMargem.legivel, semMargem.texto);

  // O COLETOR NOVO, QUE PERGUNTA A FRESCURA ANTES (04/11/2026). Com a
  // frescura informada, o pedido nunca passa do que a Play tem, e linha velha
  // é a Play atrasando, não risco da série: o aviso de margem ali seria alarme
  // falso. Sem a frescura (nó sem credencial, ou recusado), o pedido recua
  // para hoje menos 6, e o aviso volta, com o limite de sete dias.
  const linhaVelha = [{ dia: "2026-10-15", metricas: { crashRate: 0, distinctUsers: 60 } }];
  const comFrescor = linhaDeVitals({
    crash: { estado: "ok", linhas: 1 },
    crashPorDia: linhaVelha,
    frescor: { crash: "2026-10-16", anr: "2026-10-16" },
  }, new Date("2026-10-26T09:00:00Z"));
  conferir("pedido pela frescura: linha velha NÃO grita margem zero",
    !/MARGEM ZERO/.test(comFrescor.texto) && /informou dado ate 2026-10-16/.test(comFrescor.texto), comFrescor.texto);
  const noRecuo = linhaDeVitals({
    crash: { estado: "ok", linhas: 1 },
    crashPorDia: linhaVelha,
    frescor: { crash: null, anr: null },
  }, new Date("2026-10-23T09:00:00Z"));
  conferir("no recuo de hoje menos 6, oito dias grita margem zero e diz por quê",
    /MARGEM ZERO/.test(noRecuo.texto) && /hoje menos 6/.test(noRecuo.texto), noRecuo.texto);
  const recuoNormal = linhaDeVitals({
    crash: { estado: "ok", linhas: 1 },
    crashPorDia: linhaVelha,
    frescor: { crash: null, anr: null },
  }, new Date("2026-10-22T09:00:00Z"));
  conferir("e sete dias no recuo é o normal dele, sem alarme",
    !/MARGEM ZERO/.test(recuoNormal.texto) && /7 dias atras/.test(recuoNormal.texto), recuoNormal.texto);

  // A TRANQUILIZAÇÃO TEM DE SER MERECIDA (achado do QA em 11/11/2026).
  //
  // A frase de 04/11 dizia "nao risco de perder a serie" SEMPRE que a frescura
  // vinha preenchida, e nos pacotes de 04 a 11/11 ela consolou sobre um
  // instrumento parado: a frescura declarada andou de 04/11 para 10/11 e o dado
  // entregue ficou preso em 05/11, com as linhas vazando de 8 para 3. Em três
  // dias a série zera e a função cairia no ramo de supressão, lido como "o Play
  // não publica", quando a série sangrou com o retrato dizendo que estava tudo
  // bem. O buraco aparece num pacote só: a Play DIZ ter até um dia e ENTREGA até
  // outro.
  const buraco = linhaDeVitals({
    crash: { estado: "ok", linhas: 3 },
    crashPorDia: [
      { dia: "2026-11-02", metricas: { crashRate: 0, distinctUsers: 70 } },
      { dia: "2026-11-03", metricas: { crashRate: 0, distinctUsers: 60 } },
      { dia: "2026-11-05", metricas: { crashRate: 0, distinctUsers: 60 } },
    ],
    frescor: { crash: "2026-11-10", anr: "2026-11-10" },
  }, new Date("2026-11-11T09:00:00Z"));
  conferir(
    "a Play dizendo ter mais do que entrega NÃO é tranquilizada",
    !/nao risco de perder a serie/.test(buraco.texto) && /DIZ TER MAIS DO QUE ENTREGA/.test(buraco.texto),
    buraco.texto,
  );
  conferir(
    "e o tamanho do buraco sai em dias, não em adjetivo",
    /5 dia\(s\) do fim da janela NAO vieram/.test(buraco.texto),
    buraco.texto,
  );
  // O número que mostra a sangria. Sem ele, "crash em 0%" parece a medida de uma
  // semana quando é a de três dias.
  conferir("e a frase diz de quantos dias a série é", /a serie tem 3 dia\(s\)/.test(buraco.texto), buraco.texto);
  conferir(
    "a conta de dias também sai quando está tudo bem",
    /a serie tem 1 dia\(s\)/.test(comFrescor.texto),
    comFrescor.texto,
  );
  // E A CONTA É DE DIAS COM DATA, NÃO DE LINHAS DO PACOTE, o que só se prova com
  // uma linha sem data dentro (plantio de 11/11: trocar `comData.length` por
  // `dias.length` passou verde com as entradas todas datadas, porque as duas
  // contas davam o mesmo). Linha sem data não é um dia da série: ela não entra
  // na escolha do mais novo e não pode engordar o número que o dono lê.
  const comLinhaSemData = linhaDeVitals({
    crash: { estado: "ok", linhas: 3 },
    crashPorDia: [
      { dia: "2026-11-03", metricas: { crashRate: 0, distinctUsers: 60 } },
      { dia: null, metricas: { crashRate: 0, distinctUsers: 60 } },
      { dia: "2026-11-05", metricas: { crashRate: 0, distinctUsers: 60 } },
    ],
    frescor: { crash: "2026-11-06", anr: "2026-11-06" },
  }, new Date("2026-11-11T09:00:00Z"));
  conferir(
    "linha sem data não conta como dia da série",
    /a serie tem 2 dia\(s\)/.test(comLinhaSemData.texto),
    comLinhaSemData.texto,
  );
  // Um dia de diferença é a folga normal de publicação, e tranquilizar aí está
  // certo: alarme em cima do normal ensina a ignorar alarme, que é a razão pela
  // qual a Engenharia tirou o MARGEM ZERO deste ramo em 04/11.
  conferir(
    "um dia de folga continua sendo tranquilizado",
    /entregou ate o fim/.test(comFrescor.texto) && /nao risco de perder a serie/.test(comFrescor.texto),
    comFrescor.texto,
  );

  // Data que não parseia não pode virar contagem: `NaN` dias atrás impresso no
  // retrato seria pior que não contar.
  //
  // E ESTA ASSERÇÃO COBRE O DESFECHO, NÃO A GUARDA, o que descobri plantando
  // (04/11). `diasAtras` tem duas guardas, a regex de formato e o
  // `Number.isFinite`. Tirei a regex e a asserção passou VERDE, porque
  // `new Date("15/10/2026")` já é `NaN` e o `isFinite` pegou sozinho. Tirando as
  // duas, ela reprova. Então o que ela prova é o que ela diz: nenhum formato
  // estranho chega ao retrato como `NaN`. A regex continua no código porque
  // documenta o formato acordado com a fonte e torna a função total, e NÃO
  // porque esta linha a prove; a guarda que morde neste caso é o `isFinite`.
  // Asserção que se atribui mérito de outra guarda é a família do defeito de
  // 03/10, cinco conferências verdes com defeito de pé.
  const dataTorta = linhaDeVitals({
    crash: { estado: "ok", linhas: 1 },
    crashPorDia: [{ dia: "15/10/2026", metricas: { crashRate: 0, distinctUsers: 60 } }],
  }, new Date("2026-10-20T09:00:00Z"));
  conferir("data em outro formato não vira NaN dias atrás",
    !/NaN/.test(dataTorta.texto) && /nao parseou/.test(dataTorta.texto), dataTorta.texto);

  // `Number(null)` é 0: taxa NULA não pode virar crash zero medido.
  //
  // A ENTRADA TEM QUE SER `null`, e eu errei isto DE NOVO aqui, duas semanas
  // depois de escrever a regra no manual em 14/10: a primeira versão desta
  // asserção passava a taxa AUSENTE, e `Number(undefined)` já é `NaN`, então
  // trocar `typeof` por `Number(...)` não mudava nada e o plantio passava
  // verde. `null` é o único valor em que as duas formas discordam, e é o que um
  // coletor devolve quando a fonte respondeu sem o campo. Os dois ficam.
  const taxaNula = linhaDeVitals({ crash: { estado: "ok", linhas: 1 }, crashPorDia: [{ dia: "2026-10-15", metricas: { crashRate: null, distinctUsers: 60 } }] });
  conferir("linha com taxa NULA não vira crash zero medido", !taxaNula.legivel, taxaNula.texto);
  const semTaxa = linhaDeVitals({ crash: { estado: "ok", linhas: 1 }, crashPorDia: [{ dia: "2026-10-15", metricas: { distinctUsers: 60 } }] });
  conferir("e sem o campo também não", !semTaxa.legivel, semTaxa.texto);

  // E quem usa a regra.
  const operacao = readFileSync(new URL("../lib/operacao.ts", import.meta.url), "utf8");
  conferir("o retrato publica a linha do vitals", /vitalsLegivel:/.test(operacao));
  // PRESENÇA VIROU USO (31/10/2026), e esta nasceu DEPOIS de eu consertar a
  // irmã dela (`linhaDeAnuncio`) em 24/10: a forma se repete em código novo, e
  // é por isso que ela merece uma conferência própria, não vigilância minha.
  // Plantado `return (linhaDeVitals(d), \`vitals: ...\`)`, a menção fica e o
  // retrato publica frase montada à mão, que para de acompanhar a fonte.
  //
  // REGEX ALARGADA EM 04/11 PELO QA, sem mexer na intenção: ela pedia o texto
  // exato `return linhaDeVitals(d);` e eu passei a chamar
  // `linhaDeVitals(d, new Date())`, porque o atraso agora é contado contra hoje.
  // A conferência reprovou por causa da VÍRGULA, não por causa de um defeito. O
  // que precisa estar cravado é a FORMA que importa (devolver a chamada, em vez
  // de chamar e montar frase à mão), e não a lista de argumentos, que muda
  // sempre que a função ganha um parâmetro. O plantio do Guardião continua
  // mordendo, porque `return (linhaDeVitals(` tem um parêntese no meio e não
  // casa com isto: conferido em 04/11 plantando a vírgula dele de volta.
  conferir(
    "e ela sai da função, não de uma cópia local",
    // Da abertura da função até o return, pelo mesmo motivo da linha do anúncio
    // (14/11/2026): um `return` inserido antes deixa esta linha inalcançável e
    // escrita, e busca de texto não vê isso.
    /vitalsLegivel: \(\(\) => \{\s*const pacote = \(porFonte\["play_console"\] \?\? \[\]\)\[0\];[\s\S]{0,300}return linhaDeVitals\(/.test(operacao),
    "chamar sem devolver, ou devolver antes de chegar aqui, tem o mesmo efeito de copiar a regra no leitor",
  );
}

// ── quem instala e quem sai, na mesma frase (26/12/2026) ─────────────────────
{
  const dias = (de: string, n: number, inst: unknown, des: unknown, ativos = 2500) =>
    Array.from({ length: n }, (_, i) => ({ dia: maisDias(de, i), instalacoes: inst, desinstalacoes: des, ativos }));
  const HOJE = new Date("2026-12-26T09:00:00Z");
  const l = linhaDeInstalacoesDoPlay([{ dias: [...dias("2026-12-08", 7, 40, 20), ...dias("2026-12-15", 7, 50, 40)] }], HOJE);
  conferir("soma os 7 dias que terminam no último dia lido", l.legivel && /7 dias ate 2026-12-21 \(5 dias atras/.test(l.texto) && /350 instalaram e 280 desinstalaram, 80 saidas para cada 100 entradas, saldo \+70/.test(l.texto), l.texto);
  conferir("compara com os 7 anteriores", /Nos 7 anteriores: 280 e 140, 50 saidas/.test(l.texto), l.texto);
  conferir("saldo negativo sai com sinal", /saldo -70/.test(linhaDeInstalacoesDoPlay([{ dias: dias("2026-12-15", 7, 30, 40) }], HOJE).texto));
  const virada = linhaDeInstalacoesDoPlay([{ dias: dias("2027-01-01", 3, 10, 5) }, { dias: dias("2026-12-20", 12, 10, 5) }], new Date("2027-01-08T09:00:00Z"));
  conferir("na virada do mês, a semana junta os dois arquivos", virada.legivel && /70 instalaram e 35 desinstalaram/.test(virada.texto), virada.texto);
  const repetido = linhaDeInstalacoesDoPlay([{ dias: dias("2026-12-15", 7, 50, 40) }, { dias: dias("2026-12-15", 7, 1, 1) }], HOJE);
  conferir("dia repetido vale uma vez, o do pacote mais novo", /350 instalaram/.test(repetido.texto), repetido.texto);
  const nulo = linhaDeInstalacoesDoPlay([{ dias: dias("2026-12-15", 7, 50, null) }], HOJE);
  conferir("coluna nula não vira zero desinstalações", !nulo.legivel && /Isto nao e zero/.test(nulo.texto), nulo.texto);
  const furo = linhaDeInstalacoesDoPlay([{ dias: dias("2026-12-17", 5, 50, 40) }], HOJE);
  conferir("semana com dia faltando diz quantos tem", !furo.legivel && /so 5 de 7 dias/.test(furo.texto), furo.texto);
  conferir("sem pacote, diz que não leu", !linhaDeInstalacoesDoPlay([undefined, null, {}], HOJE).legivel);
  const operacao = readFileSync(new URL("../lib/operacao.ts", import.meta.url), "utf8");
  conferir("o /api/dados manda a frase pronta, da fonte certa", /^\s*instalacoesPlayLegivel: linhaDeInstalacoesDoPlay\(\(porFonte\["play_downloads"\] \?\? \[\]\)\.map\(/m.test(operacao));

  // O TRECHO DO N8N RODA DE VERDADE, com o retrato de mentira na entrada: ele é
  // colado à mão lá, e erro de colagem só apareceria no relatório do dia.
  const codigo = readFileSync(new URL("../docs/dados/n8n-retrato-linhas-do-play.js", import.meta.url), "utf8");
  const roda = (dados: unknown, retrato: string) => {
    const f = new Function("$", "$input", "Buffer", codigo);
    const item = { payload: { sha: "x", content: Buffer.from(retrato, "utf8").toString("base64") } };
    const r = f(() => ({ first: () => ({ json: { body: dados } }) }), { first: () => ({ json: item }) }, Buffer);
    return { sha: r[0].json.payload.sha as string, texto: Buffer.from(r[0].json.payload.content, "base64").toString("utf8") };
  };
  const RETRATO = "# Retrato\n## MARKETING\n- Cadastros 28d: 10\n- Gasto de midia 7d: 5\n- Play vitals: velho\n- Avaliacoes nas lojas: 1\n- play_downloads (2026-12-26): {\"de\":1}\n- play_console (2026-12-26): {}\nação";
  const com = roda({ vitalsLegivel: { texto: "VITALS" }, instalacoesPlayLegivel: { texto: "PLAY" } }, RETRATO);
  conferir("n8n: a linha entra antes do gasto e troca o JSON bruto", com.texto === "# Retrato\n## MARKETING\n- Cadastros 28d: 10\n- PLAY\n- Gasto de midia 7d: 5\n- VITALS\n- Avaliacoes nas lojas: 1\n- play_downloads (2026-12-26): PLAY (o pacote bruto esta no JSON do fim)\n- play_console (2026-12-26): VITALS (o pacote bruto esta no JSON do fim)\nação" && com.sha === "x", com.texto);
  const semNada = roda({}, RETRATO);
  conferir("n8n: sem os campos novos, devolve o retrato igual", semNada.texto === RETRATO, semNada.texto);
  const soVitals = roda({ vitalsLegivel: { texto: "VITALS" } }, RETRATO);
  conferir("n8n: só com o vitals, faz o que já fazia", /- VITALS\n/.test(soVitals.texto) && /play_downloads \(2026-12-26\): \{/.test(soVitals.texto), soVitals.texto);
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) de legibilidade reprovaram.`);
  process.exit(1);
}
console.log("Retrato: janela aberta sai como motivo, janela fechada sai como número.");
