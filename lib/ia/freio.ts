// O contador e o teto diário das rotas de IA, no molde da /api/leitura.
//
// POR QUE (27/12/2026, pedido da Segurança). Cada chamada é paga, então Biela,
// orçamento, plano de revisões e passo a passo contam antes de chamar.
//
// COMO FUNCIONA. Antes da chamada paga, a rota pede uma VAGA ao banco. A função
// `reservar_chamada_de_ia` conta e grava na mesma transação, uma por vez, então
// dez pedidos juntos não contam zero os dez. Sem vaga, a rota responde o que já
// respondia quando a IA falha. Vaga pedida conta mesmo que a chamada falhe
// depois: o teto é de tentativas pagas, não de respostas boas.
//
// NÃO É REGRA DE PLANO. O limite do gratuito continua onde estava
// (lib/biela/limite.ts, lib/orcamento/analise.ts) e o Premium continua sem
// limite. Isto é o teto da casa inteira num dia, muito acima do uso medido, e
// só existe para um dia fora do comum não virar fatura.
//
// SEM O SQL, TUDO COMO ANTES. Enquanto a função não existir no banco
// (supabase/pendentes/2026-12-27-freio-das-rotas-de-ia.sql), as rotas seguem
// iguais: o deploy pode chegar antes dela sem calar o Biela. Qualquer OUTRO
// erro fecha a porta, porque chamada paga sem contador é conta sem teto.
//
// `npm run conferir:leitura` executa isto (scripts/verifica-freio.ts).
import type { SupabaseClient } from "@supabase/supabase-js";

export type RotaDeIA = "biela" | "orcamento" | "revisoes" | "passo_a_passo";

/**
 * Chamadas por dia (UTC) na casa inteira, por rota.
 *
 * O maior dia da Biela entre 28/10 e 27/12/2026 teve 16 perguntas, e o do
 * orçamento ficou abaixo disso. Subir ou baixar isto é do dono.
 */
export const TETO_POR_DIA: Record<RotaDeIA, number> = {
  biela: 300,
  orcamento: 100,
  revisoes: 100,
  passo_a_passo: 50,
};

export type Vaga =
  | { pode: true; id: string | null }
  | { pode: false; motivo: "teto" | "sem_contador" };

type Banco = Pick<SupabaseClient, "rpc" | "from">;

/** A função ainda não foi criada no banco: PostgREST responde um destes dois. */
const FUNCAO_AUSENTE = new Set(["PGRST202", "42883"]);

/** Só um aviso por instância: teto atingido se repete a cada pedido. */
const avisadas = new Set<string>();

export async function reservarChamada(
  admin: Banco | null,
  o: { rota: RotaDeIA; userId?: string | null; anonId?: string | null; plataforma?: unknown; versao?: unknown },
): Promise<Vaga> {
  if (!admin) return { pode: false, motivo: "sem_contador" };
  const curto = (v: unknown) => (typeof v === "string" ? v.slice(0, 16) : null);
  try {
    const { data, error } = await admin.rpc("reservar_chamada_de_ia", {
      p_rota: o.rota,
      p_teto: TETO_POR_DIA[o.rota],
      p_user_id: o.userId ?? null,
      p_anon_id: o.userId ? null : (o.anonId ?? null),
      p_plataforma: curto(o.plataforma),
      p_versao: curto(o.versao),
    });
    if (error) {
      if (FUNCAO_AUSENTE.has(String(error.code))) {
        console.warn(`[freio] ${o.rota}: a função não existe no banco, sigo sem teto`);
        return { pode: true, id: null };
      }
      console.error(`[freio] ${o.rota}: sem contador, não chamo o modelo`, { motivo: error.message });
      return { pode: false, motivo: "sem_contador" };
    }
    if (typeof data === "string" && data) return { pode: true, id: data };
    await avisar(admin, o.rota);
    return { pode: false, motivo: "teto" };
  } catch (e) {
    console.error(`[freio] ${o.rota}: sem contador, não chamo o modelo`, { motivo: e instanceof Error ? e.message : String(e) });
    return { pode: false, motivo: "sem_contador" };
  }
}

/** Grava quantos tokens a chamada custou. Nunca lança: é medida, não resposta. */
export async function anotarCusto(admin: Banco | null, vaga: Vaga, usage: unknown): Promise<void> {
  if (!admin || !vaga.pode || !vaga.id) return;
  const u = (usage ?? {}) as { input_tokens?: unknown; output_tokens?: unknown };
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null);
  try {
    const { error } = await admin
      .from("chamadas_de_ia")
      .update({ tokens_entrada: n(u.input_tokens), tokens_saida: n(u.output_tokens) })
      .eq("id", vaga.id);
    if (error) console.error("[freio] não gravei o custo", { motivo: error.message });
  } catch (e) {
    console.error("[freio] não gravei o custo", { motivo: e instanceof Error ? e.message : String(e) });
  }
}

/** Teto atingido é notícia: vai para a tabela que o Vigia já lê. */
async function avisar(admin: Banco, rota: RotaDeIA): Promise<void> {
  const chave = `${rota}:${new Date().toISOString().slice(0, 10)}`;
  if (avisadas.has(chave)) return;
  avisadas.add(chave);
  console.error(`[freio] ${rota}: teto do dia atingido na casa inteira`);
  try {
    await admin.from("app_erros").insert({
      tipo: "erro",
      mensagem: `freio de IA: teto do dia atingido em ${rota}`,
      origem: "freio-ia",
      plataforma: "servidor",
    });
  } catch {
    /* o aviso não pode derrubar a resposta */
  }
}
