import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { chaveDadosOk, negada } from "@/lib/chaveDados";
import { comTentativas, transitorio } from "@/lib/transitorio";

export const runtime = "nodejs";
// Teto de duracao: funcao pendurada segura memoria provisionada (e cota).
export const maxDuration = 10;

// Funil da operação (tabela public.funil_eventos — ver supabase/funil_eventos.sql).
//
// POST: grava eventos de COMPORTAMENTO vindos do app. A lista é fechada de
// propósito: os eventos financeiros (assinou/renovou/cancelou/expirou) só
// nascem nos webhooks do RevenueCat e do Stripe, confirmados pela loja —
// nenhum fetch fabrica conversão.
//
// GET: agregados sem PII (a visão semanal + o retrato das assinaturas), a
// fonte dos relatórios dos agentes e de qualquer painel.
const EVENTOS_DO_APP = new Set([
  "abriu_app", "cadastro", "viu_paywall", "iniciou_checkout",
  // A tentativa de compra de quem NÃO tem conta (18/09/2026). Ver
  // lib/app/funil.ts: sem ela o zero de `iniciou_checkout` não separa "não
  // quis" de "foi barrado pela conta".
  "tentou_assinar",
  // O clique no link inteligente de download (19/09/2026). Vem do SITE, não do
  // app das lojas, e é o único caso em que isso é o esperado: a página /baixar
  // existe justamente para o clique de rede social deixar rastro antes de a
  // pessoa sumir dentro da loja, que não conta de onde ela veio.
  "clicou_baixar",
  // O clique na consultoria (19/09/2026). Também vem do SITE, pelo mesmo
  // motivo do de cima: o botão manda a pessoa para o WhatsApp e ela some da
  // nossa medição no instante seguinte. O evento é o último rastro que fica.
  "clicou_consultoria",
  // Primeira ação de valor: é o que separa "criou conta" de "experimentou
  // de verdade" (ativação real na skill de análise).
  "abriu_trilha", "cadastrou_carro",
  // Desfecho da inicialização do SDK de atribuição (ok | sem-plugin | erro na
  // origem). É o único evento técnico da lista: sem ele, o SDK falhando em
  // silêncio é indistinguível do SDK funcionando. Ver lib/app/atribuicao.ts.
  "atribuicao",
  // A primeira sessão, medida em 01/09/2026: entre abrir o app e cadastrar o
  // carro não havia degrau nenhum, e quem ia embora sumia sem dizer de onde.
  // Deduplicados por aparelho no cliente e por índice único no banco.
  "comecou_onboarding", "terminou_onboarding", "abriu_cadastro_de_carro",
  // O portão de permissão de aviso (11/09/2026): os cinco momentos de
  // recorrência da 2.4 dependem dele, e sem estes quatro ninguém saberia se
  // alguém deu a permissão. Ver lib/app/funil.ts.
  "convite_aviso", "aceitou_convite_aviso", "permissao_aviso_concedida", "permissao_aviso_negada",
  // Valor consumado (12/09/2026): aula vista, sintoma consultado, serviço
  // registrado. Ver lib/app/funil.ts.
  "viu_aula", "consultou_sintoma", "registrou_servico",
  // A Biela como porta de entrada (28/09/2026). Ver lib/app/funil.ts.
  "perguntou_biela",
  // Orçamento por foto (13/09/2026). Ver lib/app/funil.ts.
  "analisou_orcamento",
  // Caderno de gastos (13/09/2026). Ver lib/app/funil.ts.
  "registrou_abastecimento",
  // Modo motorista de aplicativo (13/09/2026). Ver lib/app/funil.ts.
  "lancou_ganho",
  // A fila de atalhos do Início (06/10/2026): `origem` é o nome do atalho.
  // Sem ele a fila não tem leitura, e foi condição para ela entrar.
  "clicou_atalho",
  // A compra avulsa (09/11/2026). `comprou_avulsa` NÃO entra aqui: quem grava
  // a compra paga é o servidor, nunca o app.
  "viu_avulsa", "tentou_avulsa",
  // O teste de demanda do seguro (16/11/2026): o toque e o "me avise".
  "viu_seguro", "tocou_seguro", "quer_seguro",
  // A tela do quiz (08/10/2026): `origem` é pergunta ou ja-respondeu.
  "abriu_quiz",
  // Os desfechos que faltavam (17/10/2026): a recusa do convite de aviso, os
  // três degraus da folha "Salve sua garagem" e o que acontece na folha de
  // compra da loja. Ver lib/app/funil.ts.
  "recusou_convite_aviso",
  "convite_conta", "aceitou_convite_conta", "recusou_convite_conta",
  "desistiu_da_compra", "erro_na_compra",
  // O quiz de saúde e o km (22/10/2026): quem abre a folha do quiz e não
  // termina, e o km dado na tela de saúde. Ver lib/app/funil.ts.
  "abriu_quiz_saude", "completou_quiz_saude", "informou_km",
  // A data do carro salva e a volta por um aviso (26/12/2026). Ver lib/app/funil.ts.
  "salvou_data", "abriu_por_aviso",
  // A folha de pedir nota (27/12/2026): apareceu, respondeu, foi à loja.
  "pediu_nota", "respondeu_nota", "tocou_avaliar_na_loja",
]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const corta = (v: unknown, n: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null);

export async function POST(req: Request) {
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "not_configured" }, { status: 501 });

  let b: Record<string, unknown> | undefined;
  try { b = (await req.json()) as Record<string, unknown>; } catch { /* abaixo */ }
  const evento = typeof b?.evento === "string" ? b.evento : "";
  if (!EVENTOS_DO_APP.has(evento)) return NextResponse.json({ error: "evento_invalido" }, { status: 400 });

  const userId = typeof b?.userId === "string" && UUID_RE.test(b.userId) ? b.userId : null;

  // UTM da campanha (guardada no aparelho): só as chaves conhecidas, cortadas.
  // É o que liga anúncio a cadastro e a assinatura.
  //
  // `gclid` e `fbclid` entraram em 03/09/2026 e são de outra natureza: a UTM é
  // para a NOSSA leitura, e o id de clique é o que permite DEVOLVER a conversão
  // para o anunciante quando a venda acontecer. São mais compridos que uma UTM,
  // por isso o corte deles é maior.
  let utm: Record<string, string> | null = null;
  if (b?.utm && typeof b.utm === "object") {
    const bruto = b.utm as Record<string, unknown>;
    const limpo: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "v", "em"]) {
      const val = corta(bruto[k], 80);
      if (val) limpo[k] = val;
    }
    for (const k of ["gclid", "fbclid"]) {
      const val = corta(bruto[k], 200);
      if (val) limpo[k] = val;
    }
    if (Object.keys(limpo).length) utm = limpo;
  }

  // Testes A/B em curso no aparelho (carimbo dos experimentos): no máximo 6
  // pares, chaves e valores curtos. É o que permite ler conversão por
  // variante sem tabela nova (view experimentos_resultados).
  let exp: Record<string, string> | null = null;
  if (b?.exp && typeof b.exp === "object" && !Array.isArray(b.exp)) {
    const bruto = b.exp as Record<string, unknown>;
    const limpo: Record<string, string> = {};
    for (const k of Object.keys(bruto).slice(0, 6)) {
      const chave = k.trim().slice(0, 32);
      const val = corta(bruto[k], 16);
      if (chave && val) limpo[chave] = val;
    }
    if (Object.keys(limpo).length) exp = limpo;
  }

  // O COMO de um desfecho (17/10/2026): 'botao', 'saiu', o código do erro da
  // loja. Curto e só com letra, número, hífen e sublinhado, porque vem do
  // aparelho e vira coluna de leitura.
  const detalhe = corta(b?.detalhe, 24);
  const detalheLimpo = detalhe && /^[a-z0-9_-]+$/i.test(detalhe) ? detalhe.toLowerCase() : null;

  const extra = utm || exp || detalheLimpo
    ? { ...(utm ? { utm } : {}), ...(exp ? { exp } : {}), ...(detalheLimpo ? { detalhe: detalheLimpo } : {}) }
    : null;

  // TENTA DE NOVO quando a ponte engasga (14/09/2026). Seis eventos de seis
  // pessoas foram perdidos entre 12 e 14/09 com "Gateway Timeout" e "Bad
  // Gateway": a requisicao chegava aqui e morria no caminho do banco. O
  // cliente e fire-and-forget e marca `umaVezPorAparelho` ANTES de enviar,
  // entao o evento perdido nao volta nunca mais naquele aparelho. Recusa do
  // banco (chave repetida, evento fora da lista) NAO tenta de novo: a regra
  // de quem e quem esta em lib/transitorio.ts, conferida por conferir:funil.
  const linha = {
    evento,
    anon_id: corta(b?.anonId, 64),
    user_id: userId,
    plataforma: corta(b?.plataforma, 16),
    versao: corta(b?.versao, 16),
    origem: corta(b?.origem, 32),
    extra,
  };
  const { error, status } = await comTentativas(() => admin.from("funil_eventos").insert(linha));
  // O erro do insert era descartado e a rota respondia ok do mesmo jeito. Um
  // evento recusado pelo banco (a restrição `evento in (...)` é o caso real:
  // a lista daqui e a de lá são mantidas à mão em arquivos diferentes) some
  // sem deixar rastro, e a etapa fica em zero parecendo comportamento das
  // pessoas. O cliente é fire-and-forget e ignora a resposta, então isto não
  // muda nada para quem usa o app: serve para a falha aparecer no log.
  if (error) {
    // `passageiro: true` quer dizer que as tres tentativas foram embora na
    // ponte; `false` e recusa do banco, e ai o conserto e outro (lista de
    // eventos, chave repetida).
    console.error("[funil] insert recusado", { evento, motivo: error.message, passageiro: transitorio({ error, status }) });
    return NextResponse.json({ error: "insert_falhou" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  if (!chaveDadosOk(req)) return negada();
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "not_configured" }, { status: 501 });

  const [{ data: semanas }, { data: subs }] = await Promise.all([
    admin.from("funil_semana").select("*").limit(12),
    admin.from("subscriptions").select("status, cancel_at_period_end, plan"),
  ]);
  const ativas = (subs ?? []).filter((s) => s.status === "active");
  return NextResponse.json({
    semanas: semanas ?? [],
    assinaturas: {
      ativas: ativas.length,
      cancelando: ativas.filter((s) => s.cancel_at_period_end).length,
      anuais: ativas.filter((s) => s.plan === "annual").length,
      mensais: ativas.filter((s) => s.plan === "monthly").length,
    },
  });
}
