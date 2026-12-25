// O calendário do IPVA e do licenciamento pelo final da placa. Puro.
//
// Pedido do dono em 13/09/2026: "vamos fazer a automatização do IPVA e final
// da placa". A pessoa informa o estado e o final da placa uma vez; o app
// sugere a data de vencimento do IPVA e do licenciamento, e ela confirma com
// um toque. As datas confirmadas caem em `Vehicle.datas`, no mesmo lugar das
// digitadas, e tudo o que vem depois (avisos, Início, jornada) segue igual.
//
// As regras, em uma linha cada:
// - a tabela guarda calendários POR ANO, com a fonte de cada um; o que não
//   está na tabela não é sugerido (a tela diz "ainda não temos o calendário
//   do seu estado" e a pessoa digita);
// - sugestão EXATA quando o calendário do ano tem a data e ela ainda não
//   passou; sugestão ESTIMADA quando só há o calendário de um ano anterior
//   (mesmo mês e dia, no ano seguinte), e a estimativa é marcada em tudo o
//   que a mostra: os estados publicam o calendário novo em dezembro;
// - a data do IPVA é a PRIMEIRA que a pessoa precisa respeitar (cota única
//   com desconto ou 1ª parcela); a do licenciamento, o último dia do mês do
//   final;
// - o final da placa é o último dígito, tanto na placa antiga (ABC-1234, 4)
//   quanto na Mercosul (ABC1D23, 3).
//
// `npm run conferir:datas` exercita isto sem navegador.

import type { TipoDeData } from "./types.ts";

export type TipoComCalendario = Extract<TipoDeData, "ipva" | "licenciamento">;

export type Calendario = {
  uf: string;
  tipo: TipoComCalendario;
  ano: number;
  /** final da placa ("0" a "9") → yyyy-mm-dd */
  porFinal: Record<string, string>;
  fonte: string;
  /** Lido de Detran, Sefaz ou agência oficial do estado (true) ou de imprensa e blogs (false). */
  oficial: boolean;
  regra: string;
};

const fim = (ano: number, mes: number) => `${ano}-${String(mes).padStart(2, "0")}-${String(new Date(ano, mes, 0).getDate()).padStart(2, "0")}`;

/** Um calendário por mês e final: finais → mês; a data é o último dia do mês. */
function porMes(ano: number, meses: Record<string, number>): Record<string, string> {
  const r: Record<string, string> = {};
  for (const [final, mes] of Object.entries(meses)) r[final] = fim(ano, mes);
  return r;
}

export const CALENDARIOS: Calendario[] = [
  {
    uf: "SP", tipo: "ipva", ano: 2026,
    porFinal: { "1": "2026-01-12", "2": "2026-01-13", "3": "2026-01-14", "4": "2026-01-15", "5": "2026-01-16", "6": "2026-01-19", "7": "2026-01-20", "8": "2026-01-21", "9": "2026-01-22", "0": "2026-01-30" },
    fonte: "https://www.serasaexperian.com.br/conteudos/calendario-ipva-sao-paulo/",
    oficial: false,
    regra: "cota única com 3% de desconto ou 1ª de 5 parcelas",
  },
  {
    uf: "SP", tipo: "licenciamento", ano: 2026,
    porFinal: porMes(2026, { "1": 7, "2": 7, "3": 8, "4": 8, "5": 9, "6": 9, "7": 10, "8": 10, "9": 11, "0": 12 }),
    fonte: "https://www.agenciasp.sp.gov.br/calendario-oficial-do-licenciamento-de-veiculos-2026-comeca-em-julho-veja-datas/",
    oficial: true,
    regra: "veículos de passeio; último dia do mês do final",
  },
  {
    uf: "MG", tipo: "ipva", ano: 2026,
    porFinal: { "1": "2026-02-09", "2": "2026-02-09", "3": "2026-02-10", "4": "2026-02-10", "5": "2026-02-11", "6": "2026-02-11", "7": "2026-02-12", "8": "2026-02-12", "9": "2026-02-13", "0": "2026-02-13" },
    fonte: "https://www.zuldigital.com.br/blog/ipva-mg-2026/",
    oficial: false,
    regra: "cota única com 3% de desconto ou 1ª de 3 parcelas; finais aos pares",
  },
  {
    uf: "RS", tipo: "ipva", ano: 2026,
    porFinal: { "1": "2026-04-30", "2": "2026-04-30", "3": "2026-04-30", "4": "2026-04-30", "5": "2026-04-30", "6": "2026-04-30", "7": "2026-04-30", "8": "2026-04-30", "9": "2026-04-30", "0": "2026-04-30" },
    fonte: "https://fazenda.rs.gov.br/ipva-2026-prazo-final-para-pagamento-por-placas-e-30-de-abril",
    oficial: true,
    regra: "data única para todos os finais (quem não antecipou nem parcelou)",
  },
  {
    uf: "SC", tipo: "ipva", ano: 2026,
    porFinal: porMes(2026, { "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "0": 10 }),
    fonte: "https://www.sef.sc.gov.br/noticias/secretaria-de-estado-da-fazenda-divulga-calendario-do-ipva-para-2026",
    oficial: true,
    regra: "cota única até o fim do mês do final (1 = janeiro ... 0 = outubro)",
  },
  {
    uf: "RJ", tipo: "licenciamento", ano: 2026,
    porFinal: porMes(2026, { "0": 7, "1": 7, "2": 7, "3": 8, "4": 8, "5": 8, "6": 9, "7": 9, "8": 9, "9": 9 }),
    fonte: "https://www.despachantedok.com.br/blog/licenciamento/licenciamento-rj/",
    oficial: false,
    regra: "veículos de passeio; último dia do mês do final",
  },
  // ── IPVA 2027 (lido em 25/12/2026) ────────────────────────────────────────
  // RJ e PR, que faltavam em 2026 porque as fontes discordavam do dia, entram
  // agora: o PR pela Fazenda do estado, o RJ pela Resolução SEFAZ 930/2026
  // reproduzida igual em dois veículos. O licenciamento de 2027 de SP e RJ
  // ainda não tinha saído nesta data, e por isso segue estimado.
  {
    uf: "SP", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-01-11", "2": "2027-01-12", "3": "2027-01-13", "4": "2027-01-14", "5": "2027-01-15", "6": "2027-01-18", "7": "2027-01-19", "8": "2027-01-20", "9": "2027-01-21", "0": "2027-01-22" },
    fonte: "https://www.sfp.sp.gov.br/sefaz/noticias/calendarioipva",
    oficial: true,
    regra: "cota única com 3% de desconto ou 1ª de até 5 parcelas",
  },
  {
    uf: "PR", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-01-12", "2": "2027-01-12", "3": "2027-01-13", "4": "2027-01-13", "5": "2027-01-14", "6": "2027-01-14", "7": "2027-01-15", "8": "2027-01-15", "9": "2027-01-18", "0": "2027-01-18" },
    fonte: "https://www.fazenda.pr.gov.br/Noticia/Estado-divulga-calendario-de-vencimentos-do-IPVA-2027-confira-datas",
    oficial: true,
    regra: "à vista com 6% de desconto ou 1ª de 5 parcelas",
  },
  {
    uf: "GO", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-01-15", "2": "2027-01-15", "3": "2027-01-15", "4": "2027-01-15", "5": "2027-01-15", "6": "2027-01-15", "7": "2027-01-15", "8": "2027-01-15", "9": "2027-01-15", "0": "2027-01-15" },
    fonte: "https://goias.gov.br/economia/wp-content/uploads/sites/45/2026/12/IN_231_2026_Calendario.pdf",
    oficial: true,
    regra: "data única para todos os finais: cota única com 8% de desconto ou 1ª parcela",
  },
  {
    uf: "RJ", tipo: "ipva", ano: 2027,
    porFinal: { "0": "2027-01-19", "1": "2027-01-21", "2": "2027-01-22", "3": "2027-01-26", "4": "2027-01-27", "5": "2027-01-28", "6": "2027-01-29", "7": "2027-02-01", "8": "2027-02-02", "9": "2027-02-03" },
    fonte: "https://redemrio.com.br/governo-do-rj-divulga-calendario-de-pagamento-do-ipva-2027/",
    oficial: false,
    regra: "cota única com 3% de desconto ou 1ª de 3 parcelas",
  },
  {
    uf: "MG", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-02-15", "2": "2027-02-15", "3": "2027-02-16", "4": "2027-02-16", "5": "2027-02-17", "6": "2027-02-17", "7": "2027-02-18", "8": "2027-02-18", "9": "2027-02-19", "0": "2027-02-19" },
    fonte: "https://www.itatiaia.com.br/auto/ipva-2027-em-minas-comeca-a-vencer-em-fevereiro-veja-calendario-e-descontos/",
    oficial: false,
    regra: "cota única com 3% de desconto ou 1ª de 3 parcelas",
  },
  {
    uf: "BA", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-03-08", "2": "2027-03-09", "3": "2027-04-08", "4": "2027-04-09", "5": "2027-05-06", "6": "2027-05-07", "7": "2027-06-08", "8": "2027-06-09", "9": "2027-07-08", "0": "2027-07-09" },
    fonte: "https://bahia.ba/bahia/sefaz-ba-divulga-calendario-do-ipva-2027-com-desconto-de-ate-15/",
    oficial: false,
    regra: "8% de desconto ou 1ª de 5 parcelas; quem paga tudo até 12/02 tem 15%",
  },
  {
    uf: "ES", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-04-01", "2": "2027-04-01", "3": "2027-04-02", "4": "2027-04-02", "5": "2027-04-06", "6": "2027-04-06", "7": "2027-04-07", "8": "2027-04-07", "9": "2027-04-08", "0": "2027-04-08" },
    fonte: "https://sefaz.es.gov.br/media/IPVA/tabela_ipva_2027-1.pdf",
    oficial: true,
    regra: "cota única com 15% de desconto ou 1ª de 6 parcelas",
  },
  {
    uf: "RS", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-04-30", "2": "2027-04-30", "3": "2027-04-30", "4": "2027-04-30", "5": "2027-04-30", "6": "2027-04-30", "7": "2027-04-30", "8": "2027-04-30", "9": "2027-04-30", "0": "2027-04-30" },
    fonte: "https://estado.rs.gov.br/pagamento-do-ipva-2027-comeca-na-quarta-feira-16-com-estreia-do-pix-automatico-e-descontos-de-ate-26-21",
    oficial: true,
    regra: "data final única; quem paga antes tem desconto, e o parcelamento começa até 29/01",
  },
  {
    uf: "SC", tipo: "ipva", ano: 2027,
    porFinal: porMes(2027, { "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "0": 10 }),
    fonte: "https://noticias.sc.gov.br/fazenda-divulga-calendario-do-ipva-para-2027-em-santa-catarina/",
    oficial: true,
    regra: "cota única até o fim do mês do final; em 3 parcelas, a 1ª vence no dia 10",
  },
  {
    uf: "GO", tipo: "licenciamento", ano: 2027,
    porFinal: { "1": "2027-09-15", "2": "2027-09-15", "3": "2027-10-15", "4": "2027-10-15", "5": "2027-10-15", "6": "2027-10-15", "7": "2027-10-15", "8": "2027-10-15", "9": "2027-10-15", "0": "2027-10-15" },
    fonte: "https://goias.gov.br/economia/wp-content/uploads/sites/45/2026/12/IN_231_2026_Calendario.pdf",
    oficial: true,
    regra: "data limite para quitar o IPVA e a taxa de licenciamento",
  },
];

/** O último dígito da placa, ou null quando não há dígito. */
export function finalDaPlaca(placa: string | null | undefined): string | null {
  const m = (placa ?? "").match(/\d(?!.*\d)/);
  return m ? m[0] : null;
}

/** Os estados com calendário na tabela para o tipo. */
export function ufsComCalendario(tipo: TipoComCalendario): string[] {
  return [...new Set(CALENDARIOS.filter((c) => c.tipo === tipo).map((c) => c.uf))].sort();
}

export type Sugestao = {
  em: string;
  /** false quando a data é a do calendário publicado; true quando é projetada de um ano anterior. */
  estimada: boolean;
  /** O ano do calendário que serviu de base. */
  baseAno: number;
  fonte: string;
  oficial: boolean;
};

/**
 * A próxima data do tipo para o estado e o final, a partir de `hoje`
 * (yyyy-mm-dd): exata se algum calendário publicado ainda a tem à frente;
 * senão, a do último calendário conhecido projetada para o próximo ano em
 * que ainda não passou, marcada como estimada. Null sem calendário.
 */
export function sugestaoDeData(o: { uf: string | null | undefined; final: string | null | undefined; tipo: TipoComCalendario; hoje: string }): Sugestao | null {
  const uf = (o.uf ?? "").toUpperCase();
  const final = o.final ?? "";
  if (!/^[0-9]$/.test(final)) return null;
  const cals = CALENDARIOS.filter((c) => c.uf === uf && c.tipo === o.tipo && c.porFinal[final]).sort((a, b) => a.ano - b.ano);
  if (!cals.length) return null;
  for (const c of cals) {
    if (c.porFinal[final] >= o.hoje) return { em: c.porFinal[final], estimada: false, baseAno: c.ano, fonte: c.fonte, oficial: c.oficial };
  }
  const ultimo = cals[cals.length - 1];
  const [, mes, dia] = ultimo.porFinal[final].split("-").map(Number);
  let ano = Number(o.hoje.slice(0, 4));
  for (let i = 0; i < 3; i++) {
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const em = `${ano}-${String(mes).padStart(2, "0")}-${String(Math.min(dia, ultimoDia)).padStart(2, "0")}`;
    if (em >= o.hoje) return { em, estimada: true, baseAno: ultimo.ano, fonte: ultimo.fonte, oficial: ultimo.oficial };
    ano++;
  }
  return null;
}

/**
 * Troca a data ESTIMADA que a pessoa guardou pela do calendário publicado.
 *
 * O DEFEITO QUE ISTO CONSERTA (25/12/2026). A sugestão do ano que vem nasce
 * projetada do calendário anterior e fica gravada no carro. Quando o estado
 * publica o calendário novo, a tabela daqui muda e a data guardada não: em
 * 25/12 havia 15 IPVAs de SP guardados com a projeção de 2026, TODOS depois do
 * vencimento de verdade (o final 0 dizia 30/01 e vence 22/01). O aviso sairia
 * depois do prazo, que é o contrário do que ele promete.
 *
 * Só mexe em data marcada como estimada: a que a pessoa digitou é dela. Devolve
 * o MESMO objeto quando não há o que trocar, para quem chama saber se gravou.
 */
export function comCalendarioPublicado<V extends { plate?: string | null; finalDaPlaca?: string; datas?: Partial<Record<TipoDeData, { em: string; valor?: number; estimada?: boolean }>> }>(
  v: V, uf: string | null | undefined, hoje: string,
): V {
  const final = v.finalDaPlaca ?? finalDaPlaca(v.plate);
  let datas = v.datas;
  for (const tipo of ["ipva", "licenciamento"] as const) {
    const d = v.datas?.[tipo];
    if (!d?.estimada) continue;
    const cal = CALENDARIOS.find((c) => c.uf === (uf ?? "").toUpperCase() && c.tipo === tipo && String(c.ano) === d.em.slice(0, 4));
    const certa = final ? cal?.porFinal[final] : undefined;
    // Vencimento que já passou não vira aviso retroativo: fica como está.
    if (!certa || certa < hoje) continue;
    const { estimada: _projetada, ...resto } = d;
    datas = { ...datas, [tipo]: { ...resto, em: certa } };
  }
  return datas === v.datas ? v : { ...v, datas };
}
