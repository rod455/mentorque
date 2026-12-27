// Quando o sistema recusa o registro de push por um tropeço passageiro, tentar
// de novo na mesma abertura. Puro, e executado por `npm run conferir:push`.
//
// POR QUE (27/12/2026). `SERVICE_NOT_AVAILABLE` é o Google dizendo "agora não",
// e a recomendação dele é repetir com espera crescente. O app só tentava uma vez
// por abertura. No histórico até hoje, 12 aparelhos levaram essa recusa, 6
// voltaram a abrir depois dela, e só 1 teve o token renovado depois do erro
// (app_erros e push_tokens, 27/12, 11h).
//
// Recusa que não é passageira (app sem configuração, conta bloqueada) não se
// repete: insistir nela só gasta bateria.

/** Duas esperas, então três tentativas no máximo por abertura. */
export const ESPERAS_MS = [20_000, 90_000] as const;

const PASSAGEIRO = /SERVICE_NOT_AVAILABLE|INTERNAL_SERVER_ERROR|TIMEOUT|IOException/i;

/** Quanto esperar antes da próxima tentativa, ou null para desistir.
 * `feitas` é quantas repetições já aconteceram nesta abertura. */
export function esperaDoPush(erro: string | null | undefined, feitas: number): number | null {
  if (!PASSAGEIRO.test(erro ?? "")) return null;
  return ESPERAS_MS[feitas] ?? null;
}
