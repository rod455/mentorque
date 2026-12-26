// As datas do carro: a régua dos dias, os avisos e as ligações.
//
// O que protege (13/09/2026):
//   1. "vence em n dias" conta dias inteiros a partir de hoje, sem fuso
//      atrapalhando;
//   2. cada data vira até três avisos (30, 7 e 1 dia antes, às 9h), só os
//      futuros, com ids fixos por (tipo, antecedência) a partir de 8;
//   3. o Início só mostra a data a 30 dias ou menos (ou vencida há até 60);
//   4. as ligações: calendário, Diagnóstico do carro, Início, abertura.
//
// Rode com: npm run conferir:datas
import { readFileSync } from "node:fs";
import { ANTECEDENCIAS, avisosDasDatas, dataParaOInicio, datasDoCarro, diasAte, estadoDaData, idsDosAvisosDeData, TIPOS_DE_DATA } from "../lib/app/datasDoCarro.ts";
import { CALENDARIOS, comCalendarioPublicado, finalDaPlaca, penultimoDaPlaca, sugestaoDeData, ufsComCalendario } from "../lib/app/calendarioDaPlaca.ts";
import { BR_STATES } from "../lib/app/ufs.ts";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}
const leia = (caminho: string) => readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8");

console.log("Datas do carro: dias inteiros, três avisos por data, e o Início só a 30 dias.");

const hoje = new Date(2026, 8, 13, 15, 30); // 13/09/2026 à tarde

// ── 1. a régua dos dias ─────────────────────────────────────────────────────
conferir("hoje é 0", diasAte("2026-09-13", hoje) === 0);
conferir("amanhã é 1, mesmo à tarde", diasAte("2026-09-14", hoje) === 1);
conferir("ontem é -1", diasAte("2026-09-12", hoje) === -1);
conferir("30 dias à frente", diasAte("2026-10-13", hoje) === 30);
conferir("os estados", estadoDaData(-3) === "vencida" && estadoDaData(0) === "hoje" && estadoDaData(30) === "chegando" && estadoDaData(31) === "distante");

const carro = { datas: { ipva: { em: "2026-10-01", valor: 1200 }, seguro: { em: "2027-03-10" }, cnh: { em: "2026-09-10" } } };
const lidas = datasDoCarro(carro, hoje);
conferir("as datas saem da mais próxima para a mais distante", lidas.map((d) => d.tipo).join(",") === "cnh,ipva,seguro", lidas.map((d) => d.tipo).join(","));
conferir("cada uma com os dias", lidas[0].dias === -3 && lidas[1].dias === 18 && lidas[2].dias === 178);
conferir("data mal formada é ignorada", datasDoCarro({ datas: { ipva: { em: "01/10/2026" } } }, hoje).length === 0);
conferir("carro sem datas devolve vazio", datasDoCarro({}, hoje).length === 0 && datasDoCarro(null, hoje).length === 0);

// ── 2. os avisos ────────────────────────────────────────────────────────────
const avisos = avisosDasDatas(carro, 8, hoje);
conferir("IPVA em 18 dias gera só os avisos de 7 e 1 dia (o de 30 já passou)", avisos.filter((a) => a.tipo === "ipva").map((a) => a.diasAntes).join(",") === "7,1", JSON.stringify(avisos.map((a) => [a.tipo, a.diasAntes])));
conferir("seguro em 178 dias gera os três", avisos.filter((a) => a.tipo === "seguro").length === 3);
conferir("CNH vencida não gera aviso", avisos.filter((a) => a.tipo === "cnh").length === 0);
const ipva7 = avisos.find((a) => a.tipo === "ipva" && a.diasAntes === 7)!;
conferir("o aviso sai às 9h do dia certo (24/09 para 01/10)", ipva7.quando.getDate() === 24 && ipva7.quando.getMonth() === 8 && ipva7.quando.getHours() === 9, String(ipva7.quando));
conferir("os ids são fixos por (tipo, antecedência), a partir de 8", ipva7.id === 8 + TIPOS_DE_DATA.indexOf("ipva") * ANTECEDENCIAS.length + 1 && avisos.find((a) => a.tipo === "seguro" && a.diasAntes === 30)!.id === 8 + 2 * 3 + 0);
conferir("os avisos vêm em ordem de tempo", avisos.every((a, i) => i === 0 || a.quando.getTime() >= avisos[i - 1].quando.getTime()));
const ids = idsDosAvisosDeData(8);
conferir("doze ids reservados, 8 a 19, sem repetir", ids.length === 12 && ids[0] === 8 && ids[11] === 19 && new Set(ids).size === 12);

// ── 3. o Início ─────────────────────────────────────────────────────────────
conferir("o Início mostra a mais próxima a até 30 dias, vencida incluída", dataParaOInicio(carro, hoje)?.tipo === "cnh");
conferir("sem nada a 30 dias, o Início fica quieto", dataParaOInicio({ datas: { seguro: { em: "2027-03-10" } } }, hoje) === null);
conferir("vencida há mais de 60 dias sai do Início", dataParaOInicio({ datas: { ipva: { em: "2026-06-01" } } }, hoje) === null);

// ── 4. as ligações ──────────────────────────────────────────────────────────
{
  conferir("os ids das datas começam em 8 na tabela de avisos", /datasDoCarro: 8,/.test(leia("lib/app/notificacoes.ts")));
  const lembrete = leia("lib/app/lembreteDatas.ts");
  conferir("o lembrete cancela o que não é mais agendado antes de agendar", lembrete.indexOf("cancelar(id)") < lembrete.indexOf("await agendar("));
  conferir("o lembrete desligado cancela os doze", /if \(!o\.quer \|\| !o\.veiculo\) \{[\s\S]{0,120}for \(const id of ids\) await cancelar\(id\)/.test(lembrete));
  const abertura = leia("lib/app/aberturaDoApp.ts");
  // A CHAMADA COMO COMANDO POR SI (20/12/2026, rodada que atacou a dívida pela
  // ordem de estrago). Era `/sincronizarLembreteDatas\(\{/`, a chamada solta.
  // Plantei `void 0 && sincronizarLembreteDatas({` na abertura do app e esta
  // conferência ficou VERDE: os avisos de IPVA e licenciamento param de ser
  // agendados, em silêncio, e isso é a promessa central do produto. Mesma
  // família da varredura de 28/11, em chamada que ela não cobria.
  conferir("a abertura sincroniza os avisos das datas e reage a mudança de data", /^[ \t]*void sincronizarLembreteDatas\(\{/m.test(abertura) && /JSON\.stringify\(veiculo\?\.datas/.test(abertura));
  conferir("o calendário de revisões mostra as datas", /<DatasDoCarro v=\{v\} \/>/.test(leia("components/app/screens/Revisions.tsx")));
  conferir("o Diagnóstico do carro tem o passo das datas", /rotulo: d\.datas, ganho: d\.datasGanho/.test(leia("components/app/screens/CarHub.tsx")));
  const home = leia("components/app/screens/Home.tsx");
  // Desde 06/10/2026 (Início em oito blocos) a data a vencer é a PENDÊNCIA da
  // linha 6, ANTES dos gastos: pendência é urgência, gasto é rotina.
  conferir("o Início mostra a data a vencer como pendência, antes dos gastos", home.indexOf("<Pendencia car={car}") < home.indexOf("<CustoDoCarro ") && home.indexOf("<Pendencia car={car}") > 0 && /dataParaOInicio\(car\)/.test(home));
}

// ── 5. pelo final da placa (13/09/2026) ─────────────────────────────────────
{
  conferir("o final da placa antiga é o último dígito", finalDaPlaca("ABC-1234") === "4");
  conferir("o final da placa Mercosul também (ABC1D23 → 3)", finalDaPlaca("ABC1D23") === "3");
  conferir("placa sem dígito não tem final", finalDaPlaca("ABCDEFG") === null && finalDaPlaca("") === null && finalDaPlaca(undefined) === null);

  const sp3 = sugestaoDeData({ uf: "SP", final: "3", tipo: "ipva", hoje: "2026-01-05" });
  conferir("SP final 3, em 05/01/2026: o IPVA é a data exata do calendário (14/01)", sp3?.em === "2026-01-14" && sp3.estimada === false && sp3.baseAno === 2026, JSON.stringify(sp3));
  const sp3dep = sugestaoDeData({ uf: "SP", final: "3", tipo: "ipva", hoje: "2026-09-13" });
  conferir("depois de vencer, vale o calendário de 2027 publicado, exato", sp3dep?.em === "2027-01-13" && sp3dep.estimada === false && sp3dep.baseAno === 2027, JSON.stringify(sp3dep));
  const sp3dep27 = sugestaoDeData({ uf: "SP", final: "3", tipo: "ipva", hoje: "2027-01-14" });
  conferir("vencido o último calendário publicado, projeta o mesmo dia no ano seguinte e marca como estimada", sp3dep27?.em === "2028-01-13" && sp3dep27.estimada === true && sp3dep27.baseAno === 2027, JSON.stringify(sp3dep27));

  // A data estimada que ficou guardada, quando o estado publica (25/12/2026).
  // O caso real: SP final 0, projetado para 30/01, vence em 22/01.
  const guardado = { finalDaPlaca: "0", datas: { ipva: { em: "2027-01-30", valor: 900, estimada: true }, seguro: { em: "2027-03-10" } } };
  const certo = comCalendarioPublicado(guardado, "SP", "2026-12-25");
  conferir("a estimada guardada vira a publicada, sem a marca e com o valor", JSON.stringify(certo.datas.ipva) === JSON.stringify({ em: "2027-01-22", valor: 900 }), JSON.stringify(certo.datas));
  conferir("e as outras datas ficam como estavam", certo.datas.seguro.em === "2027-03-10");
  const digitado = { finalDaPlaca: "0", datas: { ipva: { em: "2027-01-30" } } };
  conferir("a data que a pessoa digitou não é trocada", comCalendarioPublicado(digitado, "SP", "2026-12-25") === digitado);
  const semCal = { finalDaPlaca: "3", datas: { licenciamento: { em: "2027-08-31", estimada: true } } };
  conferir("sem calendário publicado do ano, a estimada continua estimada", comCalendarioPublicado(semCal, "SP", "2026-12-25") === semCal);
  conferir("o final sai da placa quando não foi informado", comCalendarioPublicado({ plate: "ABC1D20", datas: { ipva: { em: "2027-01-30", estimada: true } } }, "sp", "2026-12-25").datas?.ipva?.em === "2027-01-22");
  conferir("a abertura do app corrige a estimada guardada", /^[ \t]*const certo = comCalendarioPublicado\(v, s\.state, hoje\);\n[ \t]*if \(certo !== v\) updateVehicle\(/m.test(leia("lib/app/aberturaDoApp.ts")));
  conferir("e a jornada também, antes de decidir o e-mail", /^[ \t]*\.map\(\(v\) => comCalendarioPublicado\(v, d\.state,/m.test(leia("app/api/cron/jornada/route.ts")));
  const spLic = sugestaoDeData({ uf: "SP", final: "7", tipo: "licenciamento", hoje: "2026-09-13" });
  conferir("SP final 7, licenciamento: último dia de outubro, exato", spLic?.em === "2026-10-31" && spLic.estimada === false, JSON.stringify(spLic));
  const spLic1 = sugestaoDeData({ uf: "SP", final: "1", tipo: "licenciamento", hoje: "2026-09-13" });
  conferir("SP final 1, licenciamento já passou em julho: projeta julho de 2027, estimada", spLic1?.em === "2027-07-31" && spLic1.estimada === true, JSON.stringify(spLic1));
  conferir("no próprio dia do vencimento ainda é exata", sugestaoDeData({ uf: "SP", final: "0", tipo: "ipva", hoje: "2026-01-30" })?.estimada === false);
  // O Brasil inteiro (25/12/2026, pedido do dono).
  const ipvaDe = (uf: string, final: string, placa?: string, hoje = "2026-12-25") => sugestaoDeData({ uf, final, tipo: "ipva", hoje, placa });
  conferir("os 27 têm data de IPVA para os dez finais", BR_STATES.length === 27 && BR_STATES.every((uf) => "0123456789".split("").every((f) => ipvaDe(uf, f))), BR_STATES.filter((uf) => !ipvaDe(uf, "1")).join());
  conferir("quem não publicou 2027 sai como estimada, e só eles", BR_STATES.filter((uf) => ipvaDe(uf, "0")?.estimada).sort().join() === "AM,AP,MT,PE,RO,RR,TO", BR_STATES.filter((uf) => ipvaDe(uf, "0")?.estimada).sort().join());
  conferir("Pernambuco, final 3: 10/02/2027, estimada pelo de 2026", ipvaDe("PE", "3")?.em === "2027-02-10" && ipvaDe("PE", "3")?.baseAno === 2026);
  conferir("Pará com a placa inteira: o penúltimo número escolhe a data", ipvaDe("PA", "1", "ABC1D21")?.em === "2027-01-05" && ipvaDe("PA", "1", "ABC1D51")?.em === "2027-01-12" && ipvaDe("PA", "1", "ABC-1291")?.em === "2027-01-19" && !ipvaDe("PA", "1", "ABC1D51")?.faltaPenultimo);
  conferir("Pará só com o final: a mais cedo, e avisa que falta o penúltimo", ipvaDe("PA", "1")?.em === "2027-01-05" && ipvaDe("PA", "1")?.faltaPenultimo === true);
  conferir("placa que não bate com o final informado é ignorada", ipvaDe("PA", "1", "ABC1D52")?.em === "2027-01-05" && ipvaDe("PA", "1", "ABC1D52")?.faltaPenultimo === true);
  conferir("a estimada guardada no Pará também olha o penúltimo", comCalendarioPublicado({ plate: "ABC1D91", datas: { ipva: { em: "2027-01-06", estimada: true } } }, "PA", "2026-12-25").datas?.ipva?.em === "2027-01-19");
  conferir("fora do Pará, a placa inteira não muda nada", ipvaDe("SP", "1", "ABC1D91")?.em === "2027-01-11" && !ipvaDe("SP", "1")?.faltaPenultimo);
  conferir("o penúltimo da placa", penultimoDaPlaca("ABC1D23") === "2" && penultimoDaPlaca("ABC-1234") === "3" && penultimoDaPlaca("ABC") === null && penultimoDaPlaca(null) === null);
  for (const c of CALENDARIOS.filter((x) => x.porPenultimo)) {
    conferir(`${c.uf} ${c.ano}: as três datas de cada final sobem`, Object.entries(c.porFinal).every(([f, em]) => { const d = c.porPenultimo![f]; return d && em < d[0] && d[0] < d[1] && d[1].startsWith(`${c.ano}-`); }));
  }
  // Dia de vencimento em fim de semana é sinal de erro de digitação. SC fica
  // fora: a regra lá é o último dia do mês, e o banco empurra para o dia útil.
  for (const c of CALENDARIOS.filter((x) => x.tipo === "ipva" && x.uf !== "SC")) {
    const fds = [...Object.values(c.porFinal), ...Object.values(c.porPenultimo ?? {}).flat()].filter((d) => [0, 6].includes(new Date(`${d}T12:00:00Z`).getUTCDay()));
    conferir(`${c.uf} ipva ${c.ano}: nenhum vencimento em fim de semana`, fds.length === 0, fds.join());
  }
  conferir("trocar o estado ou o final apaga a sugestão do anterior", (leia("components/app/DatasDoCarro.tsx").match(/set(Uf|Final)\([^;]+\); esquecerSugestao\(\); \}\}/g) ?? []).length === 2);
  conferir("a tela passa a placa para afinar a data", (leia("components/app/DatasDoCarro.tsx").match(/placa: v\.plate \}\)/g) ?? []).length === 2 && /data-falta-penultimo/.test(leia("components/app/DatasDoCarro.tsx")));
  conferir("estado sem calendário: null", sugestaoDeData({ uf: "AC", final: "3", tipo: "licenciamento", hoje: "2026-09-13" }) === null);
  conferir("final inválido: null", sugestaoDeData({ uf: "SP", final: "x", tipo: "ipva", hoje: "2026-09-13" }) === null && sugestaoDeData({ uf: "SP", final: "", tipo: "ipva", hoje: "2026-09-13" }) === null);
  conferir("a sigla aceita minúscula", sugestaoDeData({ uf: "sp", final: "3", tipo: "ipva", hoje: "2026-01-05" })?.em === "2026-01-14");
  conferir("SP está entre os estados com calendário dos dois tipos", ufsComCalendario("ipva").includes("SP") && ufsComCalendario("licenciamento").includes("SP"));
  for (const cal of CALENDARIOS) {
    const finais = Object.keys(cal.porFinal).sort().join("");
    conferir(`${cal.uf} ${cal.tipo} ${cal.ano} cobre os dez finais`, finais === "0123456789", finais);
    conferir(`${cal.uf} ${cal.tipo} ${cal.ano}: toda data é do ano e é válida`, Object.values(cal.porFinal).every((d) => d.startsWith(`${cal.ano}-`) && !Number.isNaN(Date.parse(d))), JSON.stringify(cal.porFinal));
    conferir(`${cal.uf} ${cal.tipo} ${cal.ano} tem fonte`, /^https:\/\//.test(cal.fonte));
  }
  conferir("a data lida carrega a marca de estimada", datasDoCarro({ datas: { ipva: { em: "2027-01-14", estimada: true } } }, hoje)[0]?.estimada === true);
  conferir("e o aviso também", avisosDasDatas({ datas: { ipva: { em: "2027-01-14", estimada: true } } }, 8, hoje).every((a) => a.estimada === true));

  const tela = leia("components/app/DatasDoCarro.tsx");
  conferir("a folha pede estado e final e sugere pelo calendário", /data-pela-placa/.test(tela) && /sugestaoDeData\(\{ uf, final: f, tipo: aberta/.test(tela));
  conferir("a linha oferece a sugestão com um toque quando estado e final já existem", /data-sugestao-da-placa/.test(tela) && /gravar\(tipo, \{ em: sug\.em/.test(tela));
  conferir("a data estimada só fica marcada se a pessoa não mexeu nela", /sugestao\.em === em && sugestao\.estimada/.test(tela));
  conferir("sem calendário, a folha diz quais estados existem", /data-sem-calendario/.test(tela) && /ufsComCalendario\(aberta\)/.test(tela));
  conferir("o aviso do aparelho pede para conferir a data estimada", /corpoEstimada/.test(leia("lib/app/lembreteDatas.ts")) && /avisoCorpoEstimada/.test(leia("lib/app/aberturaDoApp.ts")));
  conferir("o e-mail da data estimada diz que é estimada e pede para conferir", /d\?\.estimada[\s\S]{0,200}estimada pelo calendário/.test(leia("lib/jornada/emails.ts")));
  conferir("o Início marca a data estimada", /d\.estimada \? `\$\{t\.estimadaLinha\}/.test(leia("components/app/screens/Home.tsx")));
}

// ── a data salva é contada (26/12/2026) ─────────────────────────────────────
{
  const tela = leia("components/app/DatasDoCarro.tsx");
  const gravar = tela.slice(tela.indexOf("const gravar ="), tela.indexOf("const abrir ="));
  conferir("toda data salva emite salvou_data com o tipo e o como, e nada mais", /^\s*funil\("salvou_data", \{ origem: tipo, detalhe: como \}\);/m.test(gravar), "a data e o valor da pessoa não saem do aparelho por aqui");
  conferir("nenhuma tela grava data por fora de `gravar`", (tela.match(/datas: \{/g) ?? []).length === 1);
  conferir("os dois caminhos dizem se a data veio sugerida", (tela.match(/"sugerida"\)/g) ?? []).length === 1 && /"sugerida" : "digitada"\)/.test(tela));
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) de datas reprovaram.`);
  process.exit(1);
}
console.log("Datas: dias inteiros, três avisos por data, ids fixos, e o Início só quando importa.");
