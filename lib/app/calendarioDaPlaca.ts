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
  /**
   * Só onde o estado também olha o PENÚLTIMO número (Pará): final → as datas
   * de quem tem o penúltimo de 4 a 6 e de 7 a 9. `porFinal` fica com a de 0 a
   * 3, que é sempre a mais cedo: sem a placa inteira, o aviso sai antes do
   * prazo, nunca depois.
   */
  porPenultimo?: Record<string, [string, string]>;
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

/** Uma data só para os dez finais. */
const todos = (em: string): Record<string, string> => Object.fromEntries("0123456789".split("").map((f) => [f, em]));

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
  // ── O resto do Brasil (25/12/2026) ────────────────────────────────────────
  // Pedido do dono: "Ipva para o brasil inteiro". Onze estados já tinham o
  // calendário de 2027 publicado. No MA, no CE, no AL e no PI o desconto tem
  // um dia só para todo mundo, e é ele que o aviso protege. Em SE vale o
  // vencimento pelo final, como na BA; o desconto antecipado está na regra.
  {
    uf: "DF", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-02-22", "2": "2027-02-22", "3": "2027-02-23", "4": "2027-02-23", "5": "2027-02-24", "6": "2027-02-24", "7": "2027-02-25", "8": "2027-02-25", "9": "2027-02-26", "0": "2027-02-26" },
    fonte: "https://atlaspublico.com.br/estados/df/noticias/portaria-da-economia-do-df-fixa-vencimentos-do-ipva-2027-105037",
    oficial: false,
    regra: "cota única com 10% de desconto ou 1ª parcela",
  },
  {
    uf: "MS", tipo: "ipva", ano: 2027,
    porFinal: todos("2027-01-29"),
    fonte: "https://agenciadenoticias.ms.gov.br/boleto-do-ipva-2027-esta-disponivel-desconto-e-de-15-no-pagamento-a-vista/",
    oficial: true,
    regra: "data única para todos os finais: valor inteiro sem desconto ou 1ª de 5 parcelas; quem paga até 28/12/2026 tem 15%",
  },
  {
    uf: "CE", tipo: "ipva", ano: 2027,
    porFinal: todos("2027-01-29"),
    fonte: "https://diariodonordeste.verdesmares.com.br/ultima-hora/automovel/ipva-2027-no-ceara-tera-reducao-media-de-44-veja-calendario-de-pagamentos-1.3812814",
    oficial: false,
    regra: "data única para todos os finais: cota única com 5% de desconto; em 5 parcelas, a 1ª vence em 12/02",
  },
  {
    uf: "MA", tipo: "ipva", ano: 2027,
    porFinal: todos("2027-02-26"),
    fonte: "https://www.despachantedok.com.br/blog/noticias/ipva-2027-maranhao-desconto-cota-unica/",
    oficial: false,
    regra: "data única para todos os finais: cota única com 10% de desconto; parcelado, a 1ª cota vence de 05 a 31/03, conforme o final",
  },
  {
    uf: "PI", tipo: "ipva", ano: 2027,
    porFinal: todos("2027-01-29"),
    fonte: "https://atlaspublico.com.br/estados/pi/noticias/sefaz-pi-divulga-prazos-e-descontos-do-ipva-2027-no-piaui-114177",
    oficial: false,
    regra: "data única para todos os finais: cota única com 10% de desconto ou 1ª de 3 parcelas; o desconto cai para 6% até 26/02 e 3% até 31/03",
  },
  {
    uf: "PB", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-01-29", "2": "2027-02-26", "3": "2027-03-31", "4": "2027-04-30", "5": "2027-05-31", "6": "2027-06-30", "7": "2027-07-30", "8": "2027-08-31", "9": "2027-09-30", "0": "2027-10-29" },
    fonte: "https://blog.usezapay.com.br/ipva/calendario-do-ipva-2027-pb-divulgado",
    oficial: false,
    regra: "cota única com 10% de desconto ou 1ª de 3 parcelas",
  },
  {
    uf: "RN", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-03-10", "2": "2027-03-10", "3": "2027-04-12", "4": "2027-04-12", "5": "2027-04-12", "6": "2027-05-10", "7": "2027-05-10", "8": "2027-05-10", "9": "2027-06-10", "0": "2027-06-10" },
    fonte: "https://portaln10.com.br/economia/ipva-2027-rn-calendario-pagamento-desconto-parcelamento-361492/",
    oficial: false,
    regra: "cota única com 5% de desconto ou 1ª de até 7 parcelas",
  },
  {
    uf: "AL", tipo: "ipva", ano: 2027,
    porFinal: todos("2027-01-29"),
    fonte: "https://www.tnh1.com.br/noticia/nid/sefaz-al-divulga-calendario-do-ipva-2027-com-parcelamento-em-ate-10-vezes/",
    oficial: false,
    regra: "data única para todos os finais: cota única com 5% de desconto; sem desconto ou parcelado em até 10 vezes, a data é 26/02",
  },
  {
    uf: "SE", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-04-30", "2": "2027-04-30", "3": "2027-05-31", "4": "2027-05-31", "5": "2027-06-30", "6": "2027-07-30", "7": "2027-08-31", "8": "2027-09-30", "9": "2027-10-29", "0": "2027-11-30" },
    fonte: "https://atlaspublico.com.br/estados/se/noticias/sefaz-se-fixa-calendario-do-ipva-2027-desconto-de-10pct-ate-104444",
    oficial: false,
    regra: "valor inteiro sem desconto; quem paga até 31/03, com qualquer final, tem 10%",
  },
  {
    uf: "PA", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-01-05", "2": "2027-02-11", "3": "2027-02-26", "4": "2027-03-22", "5": "2027-04-19", "6": "2027-05-10", "7": "2027-06-14", "8": "2027-07-05", "9": "2027-07-26", "0": "2027-08-23" },
    porPenultimo: {
      "1": ["2027-01-12", "2027-01-19"],
      "2": ["2027-02-16", "2027-02-23"],
      "3": ["2027-03-08", "2027-03-15"],
      "4": ["2027-04-05", "2027-04-12"],
      "5": ["2027-04-26", "2027-05-03"],
      "6": ["2027-05-17", "2027-06-07"],
      "7": ["2027-06-21", "2027-06-28"],
      "8": ["2027-07-12", "2027-07-19"],
      "9": ["2027-08-02", "2027-08-16"],
      "0": ["2027-09-06", "2027-09-13"],
    },
    fonte: "https://diariodopara.com.br/seu-bolso/para-tem-carro-com-ipva-de-r-105-milhao-entre-os-mais-caros-do-brasil/",
    oficial: false,
    regra: "data de quem tem o penúltimo número da placa de 0 a 3; de 4 a 6 e de 7 a 9, vence nas semanas seguintes. É a cota única com desconto ou a 1ª de 3 parcelas",
  },
  {
    uf: "AC", tipo: "ipva", ano: 2027,
    porFinal: { "1": "2027-01-28", "2": "2027-01-28", "3": "2027-02-25", "4": "2027-02-25", "5": "2027-03-30", "6": "2027-03-30", "7": "2027-04-29", "8": "2027-04-29", "9": "2027-05-26", "0": "2027-05-26" },
    fonte: "https://agazetadoacre.com/2026/12/destaques/2o-destaque/ipva-2027-no-acre-tera-desconto-de-10-a-vista-e-parcelamento-em-ate-cinco-vezes-veja-calendario-e-valores/",
    oficial: false,
    regra: "cota única com 10% de desconto ou 1ª de 5 parcelas",
  },
  // ── Os sete que ainda não publicaram 2027 (lido em 25/12/2026) ────────────
  // AM, AP, MT, PE, RO, RR e TO entram com 2026, e o app marca a data como
  // ESTIMADA sozinho. Quando o estado publicar, acrescente a entrada de 2027
  // (sem apagar esta) e tire a sigla de NOME_SEM_CALENDARIO em
  // lib/site/ipvaDoAno.ts: a estimada guardada nos aparelhos se corrige.
  {
    uf: "AM", tipo: "ipva", ano: 2026,
    porFinal: { "1": "2026-01-30", "2": "2026-02-27", "3": "2026-03-31", "4": "2026-04-30", "5": "2026-05-29", "6": "2026-06-30", "7": "2026-07-31", "8": "2026-08-31", "9": "2026-09-30", "0": "2026-10-30" },
    fonte: "https://www.normasbrasil.com.br/norma/resolucao-34-2025-am_488513.html",
    oficial: false,
    regra: "cota única com 10% de desconto ou 1ª de 3 parcelas",
  },
  {
    uf: "AP", tipo: "ipva", ano: 2026,
    porFinal: todos("2026-03-16"),
    fonte: "https://autopapo.com.br/noticia/ipva-ap-2026-calendario-valores-descontos/",
    oficial: false,
    regra: "data única para todos os finais: cota única com 20% de desconto ou 1ª parcela",
  },
  {
    uf: "MT", tipo: "ipva", ano: 2026,
    porFinal: { "1": "2026-03-10", "2": "2026-03-10", "3": "2026-03-10", "4": "2026-03-10", "5": "2026-04-10", "6": "2026-04-10", "7": "2026-04-10", "8": "2026-05-11", "9": "2026-05-11", "0": "2026-05-11" },
    fonte: "https://www.normasbrasil.com.br/norma/portaria-196-2025-mt_488553.html",
    oficial: false,
    regra: "cota única com 5% de desconto; a 1ª parcela vence no fim do mês",
  },
  {
    uf: "PE", tipo: "ipva", ano: 2026,
    porFinal: { "1": "2026-02-05", "2": "2026-02-05", "3": "2026-02-10", "4": "2026-02-10", "5": "2026-02-19", "6": "2026-02-19", "7": "2026-02-20", "8": "2026-02-20", "9": "2026-02-25", "0": "2026-02-25" },
    fonte: "https://www.sefaz.pe.gov.br/Noticias-Destaque/Paginas/Governo-de-Pernambuco-divulga-calend%C3%A1rio-do-IPVA-2026-com-al%C3%ADquota-mantida-em-2%2C4%2C-a-menor-do-Nordeste.aspx",
    oficial: true,
    regra: "cota única com 7% de desconto ou 1ª de 10 parcelas",
  },
  {
    uf: "RO", tipo: "ipva", ano: 2026,
    porFinal: { "1": "2026-01-30", "2": "2026-01-30", "3": "2026-01-30", "4": "2026-02-27", "5": "2026-03-31", "6": "2026-04-30", "7": "2026-05-29", "8": "2026-06-30", "9": "2026-07-31", "0": "2026-08-31" },
    fonte: "https://autopapo.com.br/noticia/ipva-ro-2026-consulta-detran-prazos-descontos/",
    oficial: false,
    regra: "cota única com 10% de desconto; o desconto cai para 5% no mês seguinte",
  },
  {
    uf: "RR", tipo: "ipva", ano: 2026,
    porFinal: todos("2026-02-27"),
    fonte: "https://www.idealsoftwares.com.br/idealnews/noticia.php?id=32609",
    oficial: false,
    regra: "data única para todos os finais: cota única com 10% de desconto; em 10 parcelas, a 1ª vence no fim de março",
  },
  {
    uf: "TO", tipo: "ipva", ano: 2026,
    porFinal: todos("2026-01-30"),
    fonte: "https://autopapo.com.br/noticia/ipva-to-2026-sefaz-calendario-desconto-como-pagar/",
    oficial: false,
    regra: "data única para todos os finais: cota única com 10% de desconto ou 1ª de 10 parcelas",
  },
];

/** O último dígito da placa, ou null quando não há dígito. */
export function finalDaPlaca(placa: string | null | undefined): string | null {
  const m = (placa ?? "").match(/\d(?!.*\d)/);
  return m ? m[0] : null;
}

/** O penúltimo número da placa inteira, ou null: "ABC1D23" → "2", "ABC-1234" → "3". */
export function penultimoDaPlaca(placa: string | null | undefined): string | null {
  const m = (placa ?? "").trim().match(/(\d)\d$/);
  return m ? m[1] : null;
}

/** A data do calendário para o final, afinada pelo penúltimo número onde o estado o usa. */
function dataNoCalendario(c: Calendario, final: string, penultimo: string | null): string | undefined {
  const depois = c.porPenultimo?.[final];
  if (!depois || !penultimo || Number(penultimo) <= 3) return c.porFinal[final];
  return Number(penultimo) <= 6 ? depois[0] : depois[1];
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
  /** true quando o estado também olha o penúltimo número e não o temos: a data é a mais cedo das três. */
  faltaPenultimo?: boolean;
};

/**
 * A próxima data do tipo para o estado e o final, a partir de `hoje`
 * (yyyy-mm-dd): exata se algum calendário publicado ainda a tem à frente;
 * senão, a do último calendário conhecido projetada para o próximo ano em
 * que ainda não passou, marcada como estimada. Null sem calendário.
 *
 * `placa` é opcional e só afina a data no Pará; ela é ignorada se o último
 * número não for o `final` que a pessoa informou.
 */
export function sugestaoDeData(o: { uf: string | null | undefined; final: string | null | undefined; tipo: TipoComCalendario; hoje: string; placa?: string | null }): Sugestao | null {
  const uf = (o.uf ?? "").toUpperCase();
  const final = o.final ?? "";
  if (!/^[0-9]$/.test(final)) return null;
  const cals = CALENDARIOS.filter((c) => c.uf === uf && c.tipo === o.tipo && c.porFinal[final]).sort((a, b) => a.ano - b.ano);
  if (!cals.length) return null;
  const penultimo = finalDaPlaca(o.placa) === final ? penultimoDaPlaca(o.placa) : null;
  const falta = (c: Calendario) => (c.porPenultimo && !penultimo ? { faltaPenultimo: true } : {});
  for (const c of cals) {
    const em = dataNoCalendario(c, final, penultimo)!;
    if (em >= o.hoje) return { em, estimada: false, baseAno: c.ano, fonte: c.fonte, oficial: c.oficial, ...falta(c) };
  }
  const ultimo = cals[cals.length - 1];
  const [, mes, dia] = dataNoCalendario(ultimo, final, penultimo)!.split("-").map(Number);
  let ano = Number(o.hoje.slice(0, 4));
  for (let i = 0; i < 3; i++) {
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const em = `${ano}-${String(mes).padStart(2, "0")}-${String(Math.min(dia, ultimoDia)).padStart(2, "0")}`;
    if (em >= o.hoje) return { em, estimada: true, baseAno: ultimo.ano, fonte: ultimo.fonte, oficial: ultimo.oficial, ...falta(ultimo) };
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
    const certa = final && cal ? dataNoCalendario(cal, final, finalDaPlaca(v.plate) === final ? penultimoDaPlaca(v.plate) : null) : undefined;
    // Vencimento que já passou não vira aviso retroativo: fica como está.
    if (!certa || certa < hoje) continue;
    const { estimada: _projetada, ...resto } = d;
    datas = { ...datas, [tipo]: { ...resto, em: certa } };
  }
  return datas === v.datas ? v : { ...v, datas };
}
