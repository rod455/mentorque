// Qual aviso trouxe a pessoa de volta (26/12/2026).
//
// POR QUE EXISTE. O app agenda lembretes de revisão, de IPVA, de quiz e de
// aula, e não havia como dizer se algum deles traz alguém: o toque abria o app
// e virava um `abriu_app` igual aos outros. Sem isso, "vale a pena pedir a
// permissão de aviso?" não tem resposta.
//
// O nome sai do ID, e não de uma etiqueta nova na carga do aviso: os ids são
// fixos por finalidade (AVISO, em notificacoes.ts), então a leitura vale também
// para os avisos que versões antigas já deixaram agendados no aparelho.
//
// Puro: `npm run conferir:aviso` percorre os ids.
import { ANTECEDENCIAS, TIPOS_DE_DATA } from "./datasDoCarro.ts";

/** Os ids fixos de AVISO que não são data. Conferidos contra notificacoes.ts. */
const POR_ID: Record<number, string> = {
  1: "fim-do-teste",
  2: "quiz",
  3: "carro-parado",
  4: "revisao-vencida",
  5: "trilha",
  6: "quiz",
  7: "quiz",
};
const PRIMEIRA_DATA = 8;

/** "ipva-7", "quiz", "revisao"... Nunca devolve texto do aviso. */
export function nomeDoAviso(id: unknown): string {
  const n = typeof id === "number" ? id : typeof id === "string" && /^\d+$/.test(id) ? Number(id) : NaN;
  if (!Number.isInteger(n) || n < 1) return "desconhecido";
  if (POR_ID[n]) return POR_ID[n];
  const i = n - PRIMEIRA_DATA;
  if (i < TIPOS_DE_DATA.length * ANTECEDENCIAS.length) return `${TIPOS_DE_DATA[Math.floor(i / ANTECEDENCIAS.length)]}-${ANTECEDENCIAS[i % ANTECEDENCIAS.length]}`;
  // Os lembretes de revisão que a pessoa marcou: id calculado por carro e item,
  // numa faixa só deles (FAIXA_INICIO e FAIXA_TAMANHO em lembreteRevisao.ts).
  // Entre as duas faixas não existe aviso: id novo sem nome aqui aparece como
  // desconhecido em vez de inflar outro.
  return n >= 1000 && n < 9000 ? "revisao" : "desconhecido";
}
