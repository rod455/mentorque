import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { chaveDadosOk } from "@/lib/chaveDados";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { escolherEmail, type Escolha, type PessoaDaJornada } from "@/lib/jornada/decisao";
import { montarMensagem, renderEmail } from "@/lib/jornada/emails";
import { linkDeSaida } from "@/lib/jornada/saida";
import { CUPOM_DA_CAMPANHA, ofertaDoCupom } from "@/lib/email/cupomDisponivel";
import { enviarPush, pushConfigurado } from "@/lib/push/transporte";
import {
  escolherPush,
  JANELA_DO_TETO as JANELA_DO_TETO_APARELHO,
  TEXTOS as TEXTOS_DO_APARELHO,
  type AparelhoDaJornada,
  type EnvioAoAparelho,
} from "@/lib/jornada/aparelho";
import type { Abastecimento, Ganho, ServiceRecord, Vehicle } from "@/lib/app/types";
import { mesAnterior } from "@/lib/app/resumoDoMes";
import { comCalendarioPublicado } from "@/lib/app/calendarioDaPlaca";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// O padrão da Vercel é 10 segundos e a lista não cabe: cada envio respeita o
// limite do Resend (dois por segundo). Sessenta segundos para até 40 envios.
export const maxDuration = 60;

// A jornada de recorrência: o cron diário.
//
// Aprovada pelo dono em 12/09/2026 (docs/agentes/propostas/jornada-de-recorrencia.md).
// Toda manhã, 8h de Brasília (dono, 12/09), lê o estado de cada conta, pergunta à decisão
// pura (lib/jornada/decisao.ts) qual e-mail cabe hoje, monta o texto
// (lib/jornada/emails.ts), manda por e-mail e, onde houver token, por push
// com a mesma mensagem, e grava o envio.
//
// TRÊS TRAVAS, e cada uma responde a um jeito diferente de errar:
//
//   1. O FREIO. Nasceu em ensaio por padrão (JORNADA_ATIVA=sim para enviar);
//      em 12/09 o dono mandou "faça tudo que precisa e deixe funcionando", e
//      o padrão virou ENVIAR, com JORNADA_PAUSADA=sim na Vercel como freio.
//      `?ensaio=1` força o ensaio numa chamada: decide para todo mundo e não
//      manda nada, devolve a lista do que mandaria.
//      O que substitui a cópia de prova antes do disparo, já que ninguém
//      conseguiu mandá-la daqui: na primeira vez que cada e-mail sai para
//      alguém, o dono recebe a mesma cópia, na mesma manhã, e todo dia com
//      envio recebe o resumo do que saiu (para quem, qual chave, qual
//      assunto). O endereço é o FEEDBACK_TO, o mesmo do resumo da Biela.
//   2. A CHAVE DO CRON. A Vercel manda `Authorization: Bearer $CRON_SECRET`;
//      sem ela, ou com a DADOS_CHAVE para uma rodada manual, nada roda.
//   3. A TRAVA NO BANCO. jornada_envios tem índice único (user_id, dia): duas
//      rodadas no mesmo dia não mandam duas vezes, e a decisão lê os envios
//      antes de escolher.
//
// O que fica de fora, de propósito: conta sem e-mail; os endereços do "ocultar
// meu e-mail" da Apple (privaterelay.appleid.com) enquanto o domínio não
// estiver cadastrado no relay dela (JORNADA_APPLE_RELAY=sim libera), porque
// e-mail para eles VOLTA e devolução suja o domínio; e qualquer regra de
// oferta ou preço (não existe nenhuma aqui, e não entra sem o dono).

const FROM = process.env.JORNADA_FROM ?? process.env.WAITLIST_FROM ?? "Mentorque <contato@mentorque.com.br>";
const DONO = process.env.FEEDBACK_TO ?? "contato@mentorque.com.br";
const APPLE_RELAY = "@privaterelay.appleid.com";
const PAUSA_MS = 600; // dois por segundo é o teto do Resend

function hojeEmBrasilia(agora = new Date()): string {
  return agora.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

// Quem pode chamar, e o que cada um vê.
//
// A Vercel manda `Authorization: Bearer $CRON_SECRET` QUANDO a variável
// existe. Sem ela, a chamada do cron chega sem cabeçalho nenhum, e uma porta
// que exigisse a chave rejeitaria o próprio cron: a jornada ficaria muda
// para sempre sem ninguém saber. Por isso, sem CRON_SECRET, a chamada do cron
// da Vercel (agente `vercel-cron`) passa, como no resumo da Biela. Repetir a
// chamada não manda nada dobrado: a decisão lê os envios e o banco tem o
// índice único. O que fica só para quem tem chave é a LISTA (e-mail
// mascarado, carro no assunto); sem chave a resposta traz só os números.
function quemChama(req: Request): "chave" | "cron" | "ninguem" {
  if (chaveDadosOk(req)) return "chave";
  const segredo = process.env.CRON_SECRET;
  if (segredo) return req.headers.get("authorization") === `Bearer ${segredo}` ? "cron" : "ninguem";
  return /vercel-cron/i.test(req.headers.get("user-agent") ?? "") ? "cron" : "ninguem";
}

type Estado = {
  vehicles?: Vehicle[];
  services?: ServiceRecord[];
  abastecimentos?: Abastecimento[];
  motoristaDeApp?: boolean;
  ganhos?: Ganho[];
  activeVehicleId?: string | null;
  quiz?: { respostas?: number; ultimoDia?: string | null } | null;
  name?: string | null;
  state?: string | null;
  city?: string | null;
};

type Manual = { make: string; model: string; year_from: number | null; year_to: number | null };

// Marca e modelo bastam, e o ano fica de fora de propósito: a tabela guarda
// um ano por manual (Gol 2015, 2018, 2021, 2024), e a Biela responde para um
// Gol 2016 com o manual mais próximo. Exigir o ano exato aqui diria "sem
// manual" para quase todo mundo que tem.
function temManualPara(manuais: Manual[], v: Vehicle | null): boolean {
  if (!v) return false;
  const make = v.make.trim().toLowerCase();
  const model = v.model.trim().toLowerCase();
  return manuais.some((m) => {
    const mm = m.model.trim().toLowerCase();
    return m.make.trim().toLowerCase() === make && (model.startsWith(mm) || mm.startsWith(model));
  });
}

/** Lê tudo de que a decisão precisa, para todas as contas. */
/**
 * Quantos resgates do cupom da campanha já viraram assinatura nossa.
 *
 * Decide se o e-mail do dia 2 sai COM a oferta do mês por nossa conta. Lido
 * uma vez por rodada, e não por pessoa: é a mesma resposta para todo mundo, e
 * uma consulta por pessoa seria trabalho por nada.
 *
 * Falhar aqui devolve o teto cheio de propósito (a oferta PARA de sair), e não
 * zero: na dúvida entre oferecer demais e oferecer de menos, a que machuca é a
 * primeira, porque entrega preço cheio para quem leu "por nossa conta".
 */
async function resgatesDoCupom(admin: SupabaseClient): Promise<number> {
  const { count, error } = await admin
    .from("subscriptions")
    .select("user_id", { count: "exact", head: true })
    .eq("cupom", CUPOM_DA_CAMPANHA);
  if (error) {
    console.error("[jornada] nao consegui contar resgates do cupom, a oferta nao sai hoje:", error.message);
    return Number.MAX_SAFE_INTEGER;
  }
  return count ?? 0;
}

// TODAS AS LINHAS, EM PÁGINAS (15/10/2026).
//
// A API do Supabase devolve no máximo 1.000 linhas por consulta, peça o que
// pedir, e não avisa que cortou. Em 15/10 o histórico de 90 dias de
// `jornada_envios` tinha 955 linhas: a 1.001ª seria a primeira que este cron
// deixaria de ver, e o que ele não vê ele manda de novo (o único índice único
// da tabela é um envio por pessoa por DIA, não por chave). O mesmo teto já
// tinha escondido metade das aberturas no retrato. Aqui a leitura vai em
// páginas até a última vir incompleta.
const PAGINA = 1000;
async function todasAsLinhas<T>(
  pagina: (de: number, ate: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<{ data: T[]; error: { message: string } | null }> {
  const todas: T[] = [];
  for (let de = 0; ; de += PAGINA) {
    const { data, error } = await pagina(de, de + PAGINA - 1);
    if (error) return { data: todas, error };
    todas.push(...(data ?? []));
    if (!data || data.length < PAGINA) return { data: todas, error: null };
  }
}

// QUEM JÁ TEVE E-MAIL DEVOLVIDO NÃO RECEBE MAIS E-MAIL (15/10/2026).
//
// Em 15/10, 15 das 18 pessoas com devolução tinham seguido recebendo, 31
// envios depois da primeira volta. Cada devolução nova conta contra o
// domínio no Gmail, e a devolução subiu de 1% para 9% em quatro semanas
// enquanto a abertura caía de 13% para 3%. O push continua: ele não passa
// pelo e-mail. Para voltar a mandar a alguém, apague o evento `bounced` dele.
async function quemTeveDevolucao(admin: SupabaseClient): Promise<Set<string>> {
  const { data: voltas, error } = await admin.from("email_eventos").select("id_externo").eq("tipo", "bounced").limit(1000);
  if (error) throw new Error(`banco: ${error.message}`);
  const ids = [...new Set((voltas ?? []).map((v) => v.id_externo as string))];
  if (!ids.length) return new Set();
  const { data: donos, error: erroDonos } = await admin.from("jornada_envios").select("user_id").in("email_id", ids);
  if (erroDonos) throw new Error(`banco: ${erroDonos.message}`);
  return new Set((donos ?? []).map((d) => d.user_id as string));
}

// QUEM RECEBEU 5 E-MAILS E NÃO ABRIU NENHUM SAI DO E-MAIL (15/10/2026).
//
// Decisão do dono, depois da investigação da entrega: 68% dos envios de 30
// dias iam para quem nunca abriu nada, e o Gmail decide para onde mandar pelo
// engajamento de quem recebe. A regra mora na view `jornada_sem_engajamento`
// (supabase/jornada_sem_engajamento.sql): conta só envio com id do Resend, e
// clique vale como abertura. O push continua. Quem abrir ou clicar algum
// e-mail antigo sai da view sozinho e volta a receber.
async function quemNaoAbre(admin: SupabaseClient): Promise<Set<string>> {
  const { data, error } = await todasAsLinhas<{ user_id: string }>((de, ate) =>
    admin.from("jornada_sem_engajamento").select("user_id").order("user_id").range(de, ate),
  );
  if (error) throw new Error(`banco: ${error.message}`);
  return new Set(data.map((l) => l.user_id));
}

async function carregarPessoas(admin: SupabaseClient, hoje: string): Promise<{ pessoas: PessoaDaJornada[]; comToken: Set<string> }> {
  const oferta = ofertaDoCupom(await resgatesDoCupom(admin));
  const { data: lista, error: erroUsers } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (erroUsers) throw new Error(`auth: ${erroUsers.message}`);

  const desde = new Date(`${hoje}T12:00:00Z`);
  desde.setUTCDate(desde.getUTCDate() - 90);
  const [estados, saidas, envios, manuais, tokens] = await Promise.all([
    admin.from("user_state").select("user_id, data, updated_at"),
    admin.from("jornada_saidas").select("user_id"),
    todasAsLinhas<{ user_id: string; chave: string; dia: string }>((de, ate) =>
      admin.from("jornada_envios").select("user_id, chave, dia").gte("dia", desde.toISOString().slice(0, 10)).order("id").range(de, ate),
    ),
    admin.from("manuals").select("make, model, year_from, year_to"),
    admin.from("push_tokens").select("user_id"),
  ]);
  for (const r of [estados, saidas, envios, manuais, tokens]) if (r.error) throw new Error(`banco: ${r.error.message}`);

  const estadoDe = new Map<string, { data: Estado; updated_at: string }>();
  for (const e of estados.data ?? []) estadoDe.set(e.user_id, { data: (e.data ?? {}) as Estado, updated_at: e.updated_at });
  const saiu = new Set((saidas.data ?? []).map((s) => s.user_id as string));
  const enviosDe = new Map<string, { chave: string; dia: string }[]>();
  for (const e of envios.data ?? []) {
    const l = enviosDe.get(e.user_id) ?? [];
    l.push({ chave: e.chave, dia: e.dia });
    enviosDe.set(e.user_id, l);
  }
  // `user_id` é anulável desde 15/09/2026 (o token pode ser do aparelho). Sem
  // o filtro, um `null` entraria neste conjunto: hoje não casaria com ninguém,
  // mas é lixo esperando alguém comparar errado.
  const comToken = new Set((tokens.data ?? []).map((t) => t.user_id as string | null).filter((id): id is string => !!id));
  const listaDeManuais = (manuais.data ?? []) as Manual[];

  const pessoas: PessoaDaJornada[] = [];
  for (const u of lista.users) {
    if (!u.email) continue;
    const estado = estadoDe.get(u.id);
    const d = estado?.data ?? {};
    // A data estimada que o estado já publicou vira a certa ANTES de decidir o
    // e-mail (25/12/2026): o servidor alcança quem ainda tem o app antigo.
    const veiculos = (Array.isArray(d.vehicles) ? d.vehicles : [])
      .filter((v) => v && !v.soldAt)
      .map((v) => comCalendarioPublicado(v, d.state, hojeEmBrasilia(new Date())));
    const servicos = Array.isArray(d.services) ? d.services : [];
    const atividadeEstado = estado ? hojeEmBrasilia(new Date(estado.updated_at)) : null;
    const atividadeQuiz = d.quiz?.ultimoDia ?? null;
    const ultimaAtividade = [atividadeEstado, atividadeQuiz].filter((x): x is string => !!x).sort().pop() ?? null;
    const principal = veiculos.find((v) => v.id === d.activeVehicleId) ?? veiculos[0] ?? null;
    const meta = (u.user_metadata ?? {}) as { full_name?: string; name?: string };
    pessoas.push({
      userId: u.id,
      email: u.email,
      nome: d.name ?? meta.full_name ?? meta.name ?? null,
      contaCriadaEm: hojeEmBrasilia(new Date(u.created_at)),
      veiculos,
      carroPrincipalId: d.activeVehicleId ?? null,
      servicos,
      abastecimentos: Array.isArray(d.abastecimentos) ? d.abastecimentos : [],
      motoristaDeApp: d.motoristaDeApp === true,
      ganhos: Array.isArray(d.ganhos) ? d.ganhos : [],
      quizRespostas: d.quiz?.respostas ?? 0,
      ultimaAtividade,
      temManual: temManualPara(listaDeManuais, principal),
      uf: d.state ?? null,
      cidade: d.city ?? null,
      saiu: saiu.has(u.id),
      envios: enviosDe.get(u.id) ?? [],
      ofertaDoCupom: oferta,
    });
  }
  return { pessoas, comToken };
}

// O id do e-mail no Resend volta daqui, e a etiqueta vai junto.
//
// POR QUE OS DOIS (19/09/2026). O webhook de eventos (/api/email/eventos) diz
// "o e-mail X foi aberto", e sem guardar o id do envio esse X não liga em nada.
// A ETIQUETA resolve a outra metade: com ela dá para dizer QUAL e-mail ninguém
// abre (`d2`, `vencida-oil`, `mes`), em vez de só "os e-mails vão mal". O
// Resend só aceita letra, número, hífen e sublinhado em etiqueta, então os dois
// pontos da chave viram hífen.
type EnvioFeito = { id: string | null; erro: string | null };

async function enviarEmail(
  chave: string,
  para: string,
  m: { assunto: string; html: string; text: string },
  sairUrl: string,
  etiqueta: string,
): Promise<EnvioFeito> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${chave}` },
      body: JSON.stringify({
        from: FROM,
        to: [para],
        subject: m.assunto,
        html: m.html,
        text: m.text,
        tags: [{ name: "chave", value: etiqueta.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 80) }],
        headers: {
          "List-Unsubscribe": `<${sairUrl}>, <mailto:contato@mentorque.com.br?subject=Sair>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }),
    });
    if (res.ok) {
      const corpo = (await res.json().catch(() => ({}))) as { id?: string };
      return { id: typeof corpo.id === "string" ? corpo.id : null, erro: null };
    }
    return { id: null, erro: `${res.status} ${await res.text().catch(() => "")}`.slice(0, 300) };
  } catch (err) {
    return { id: null, erro: String(err).slice(0, 300) };
  }
}

const mascara = (email: string) => {
  const [u, d] = email.split("@");
  return `${u.slice(0, 2)}…@${d ?? ""}`;
};

export async function GET(req: Request) {
  const chamador = quemChama(req);
  if (chamador === "ninguem") return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: false, error: "banco_nao_configurado" }, { status: 501 });

  const url = new URL(req.url);
  const ensaioForcado = url.searchParams.get("ensaio") === "1";
  const pausada = process.env.JORNADA_PAUSADA === "sim";
  const ativa = !pausada && !ensaioForcado;
  const relayLiberado = process.env.JORNADA_APPLE_RELAY === "sim";
  const limite = Math.min(40, Math.max(1, Number(url.searchParams.get("limite") ?? 40) || 40));
  const chaveResend = process.env.RESEND_API_KEY ?? null;
  const hoje = hojeEmBrasilia();

  let pessoas: PessoaDaJornada[];
  let comToken: Set<string>;
  let devolvidos: Set<string>;
  let naoAbrem: Set<string>;
  try {
    ({ pessoas, comToken } = await carregarPessoas(admin, hoje));
    devolvidos = await quemTeveDevolucao(admin);
    naoAbrem = await quemNaoAbre(admin);
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err).slice(0, 200) }, { status: 502 });
  }

  const candidatos: { userId: string; email: string; chave: string; familia: string; motivo: string; assunto: string; push: boolean }[] = [];
  const erros: { userId: string; chave: string; erro: string }[] = [];
  const escolhas: { p: PessoaDaJornada; e: Escolha }[] = [];
  // Chaves que já saíram para alguém antes de hoje: a primeira vez de cada
  // uma rende uma cópia para o dono.
  const chavesJaVistas = new Set<string>();
  for (const p of pessoas) for (const env of p.envios) if (env.dia < hoje) chavesJaVistas.add(env.chave);
  const copiasParaODono: { chave: string; assunto: string; html: string; text: string }[] = [];
  let puladosAppleRelay = 0;
  let puladosDevolvidos = 0;
  let puladosSemAbrir = 0;
  const semEmail = (id: string) => devolvidos.has(id) || naoAbrem.has(id);
  const contaPulo = (id: string) => {
    if (devolvidos.has(id)) puladosDevolvidos++;
    else puladosSemAbrir++;
  };
  for (const p of pessoas) {
    // Sem e-mail e sem push não há canal nenhum: sai da fila antes do corte
    // das 40 por dia, senão ocupa vaga de quem ainda recebe.
    if (semEmail(p.userId) && !comToken.has(p.userId)) {
      contaPulo(p.userId);
      continue;
    }
    let e: Escolha | null = null;
    try {
      e = escolherEmail(p, hoje);
    } catch (err) {
      erros.push({ userId: p.userId, chave: "?", erro: `decisao: ${String(err).slice(0, 120)}` });
    }
    if (e) escolhas.push({ p, e });
  }

  let enviados = 0;
  let pushEnviados = 0;
  for (const { p, e } of escolhas.slice(0, limite)) {
    let mensagem;
    try {
      mensagem = montarMensagem(e, p, hoje);
    } catch (err) {
      erros.push({ userId: p.userId, chave: e.chave, erro: `texto: ${String(err).slice(0, 120)}` });
      continue;
    }
    candidatos.push({ userId: p.userId, email: mascara(p.email), chave: e.chave, familia: e.familia, motivo: e.motivo, assunto: mensagem.assunto, push: comToken.has(p.userId) });
    if (!ativa) continue;
    if (!relayLiberado && p.email.toLowerCase().endsWith(APPLE_RELAY)) {
      puladosAppleRelay++;
      continue;
    }

    if (!chaveResend) {
      erros.push({ userId: p.userId, chave: e.chave, erro: "resend_nao_configurado" });
      break;
    }
    const sairUrl = linkDeSaida(p.userId);
    if (!sairUrl) {
      erros.push({ userId: p.userId, chave: e.chave, erro: "sem_segredo_para_o_link_de_sair" });
      break;
    }
    const canais: string[] = [];
    const pronto = renderEmail(mensagem, sairUrl);
    const pulaEmail = semEmail(p.userId);
    if (pulaEmail) contaPulo(p.userId);
    const envio: EnvioFeito = pulaEmail ? { id: null, erro: null } : await enviarEmail(chaveResend, p.email, pronto, sairUrl, e.chave);
    let emailId: string | null = null;
    if (pulaEmail) {
      // sem e-mail: só o push, mais abaixo
    } else if (envio.erro) erros.push({ userId: p.userId, chave: e.chave, erro: `email: ${envio.erro}` });
    else {
      enviados++;
      emailId = envio.id;
      canais.push("email");
      if (!chavesJaVistas.has(e.chave) && !copiasParaODono.some((c) => c.chave === e.chave)) {
        copiasParaODono.push({ chave: e.chave, assunto: pronto.assunto, html: pronto.html, text: pronto.text });
      }
    }

    if (comToken.has(p.userId)) {
      try {
        const r = await enviarPush(admin, { userId: p.userId }, mensagem.push);
        if (r.enviados > 0) { pushEnviados += r.enviados; canais.push("push"); }
      } catch (err) {
        erros.push({ userId: p.userId, chave: e.chave, erro: `push: ${String(err).slice(0, 120)}` });
      }
    }

    if (canais.length) {
      const { error } = await admin.from("jornada_envios").insert({ user_id: p.userId, chave: e.chave, dia: hoje, canais, email_id: emailId });
      if (error) erros.push({ userId: p.userId, chave: e.chave, erro: `registro: ${error.message.slice(0, 120)}` });
    }
    await new Promise((r) => setTimeout(r, PAUSA_MS));
  }

  // O dono vê o que saiu: uma cópia de cada e-mail que saiu pela primeira vez
  // e o resumo do dia. Só em modo envio e só quando aconteceu alguma coisa.
  let copiasEnviadas = 0;
  let resumoEnviado = false;
  if (ativa && chaveResend && (enviados > 0 || erros.length > 0)) {
    for (const c of copiasParaODono) {
      const { erro } = await enviarEmail(chaveResend, DONO, { assunto: `[cópia da jornada: ${c.chave}] ${c.assunto}`, html: c.html, text: c.text }, "https://www.mentorque.com.br", "copia-ao-dono");
      if (!erro) copiasEnviadas++;
      await new Promise((r) => setTimeout(r, PAUSA_MS));
    }
    const linhas = candidatos.map((c) => `<li>${c.email} · <b>${c.chave}</b> · ${c.assunto}${c.push ? " · push" : ""}</li>`).join("");
    const linhasDeErro = erros.map((x) => `<li>${x.chave}: ${x.erro}</li>`).join("");
    const resumoHtml = `<p>Jornada de ${hoje}: <b>${enviados}</b> e-mail(s) enviado(s), ${pushEnviados} push, ${puladosAppleRelay} pulado(s) por e-mail oculto da Apple, ${puladosDevolvidos} sem e-mail por devolução anterior, ${puladosSemAbrir} sem e-mail por 5 sem abrir, ${erros.length} erro(s).</p><ul>${linhas}</ul>${linhasDeErro ? `<p>Erros:</p><ul>${linhasDeErro}</ul>` : ""}<p>Para pausar: JORNADA_PAUSADA=sim na Vercel. Manual em docs/jornada.md.</p>`;
    const resumoText = `Jornada de ${hoje}: ${enviados} e-mail(s), ${pushEnviados} push, ${puladosAppleRelay} pulado(s) por e-mail oculto da Apple, ${puladosDevolvidos} sem e-mail por devolução anterior, ${puladosSemAbrir} sem e-mail por 5 sem abrir, ${erros.length} erro(s).\n` + candidatos.map((c) => `- ${c.email} · ${c.chave} · ${c.assunto}`).join("\n");
    const { erro } = await enviarEmail(chaveResend, DONO, { assunto: `Jornada de hoje: ${enviados} e-mail(s), ${erros.length} erro(s)`, html: resumoHtml, text: resumoText }, "https://www.mentorque.com.br", "resumo-ao-dono");
    resumoEnviado = !erro;
  }

  // ── a jornada de quem BAIXOU o app e não criou conta (15/09/2026) ─────────
  //
  // Freio PRÓPRIO, e é de propósito que ele não é o mesmo do e-mail. Mandar
  // mensagem a cliente é alçada do dono (CLAUDE.md), e esta jornada fala com
  // gente que a outra nunca alcançou: enquanto JORNADA_APARELHO não for "sim",
  // ela roda inteira, calcula, aparece no JSON e no resumo, e NÃO MANDA NADA.
  // O dono lê o que sairia antes de qualquer coisa sair.
  //
  // JORNADA_PAUSADA continua valendo por cima das duas: é o freio de mão.
  const aparelhoLiberado = process.env.JORNADA_APARELHO === "sim";
  const aparelhoAtiva = ativa && aparelhoLiberado;
  const aparelho = await jornadaDoAparelho(admin, hoje, aparelhoAtiva, limite);

  return NextResponse.json({
    ok: true,
    hoje,
    modo: ativa ? "envio" : "ensaio",
    puladosAppleRelay,
    puladosDevolvidos,
    puladosSemAbrir,
    copiasParaODono: copiasEnviadas,
    resumoParaODono: resumoEnviado,
    contas: pessoas.length,
    escolhidos: escolhas.length,
    limite,
    enviados,
    pushEnviados,
    push: pushConfigurado(),
    candidatos: chamador === "chave" ? candidatos : candidatos.length,
    erros: chamador === "chave" ? erros : erros.length,
    aparelhos: {
      modo: aparelhoAtiva ? "envio" : aparelhoLiberado ? "ensaio (jornada pausada)" : "ensaio (JORNADA_APARELHO não está 'sim')",
      ...aparelho,
      candidatos: chamador === "chave" ? aparelho.candidatos : aparelho.candidatos.length,
    },
  });
}

/**
 * A jornada dos aparelhos sem conta: quem recebe push hoje, e manda.
 *
 * Separada da de cima porque não compartilha nada com ela: outro público
 * (aparelho, não conta), outro canal (só push, porque não há e-mail), outra
 * tabela de envios e outro freio. O que ela compartilha é a data e a regra de
 * nunca dois no mesmo dia.
 *
 * O ESTADO DE QUEM NÃO TEM CONTA MORA NO APARELHO. Aqui só existem os eventos
 * do funil, e é com eles que a decisão é tomada. Ver lib/jornada/aparelho.ts.
 */
async function jornadaDoAparelho(
  admin: SupabaseClient,
  hoje: string,
  ativa: boolean,
  limite: number,
): Promise<{ aparelhos: number; escolhidos: number; enviados: number; candidatos: { anonId: string; chave: string; motivo: string; titulo: string }[]; erros: string[] }> {
  const erros: string[] = [];
  const candidatos: { anonId: string; chave: string; motivo: string; titulo: string }[] = [];

  // Só aparelho com token E sem conta. Quem criou conta depois é atendido pela
  // jornada de cima, pelo e-mail, e o filtro aqui é o que impede o abraço
  // duplo no mesmo dia.
  const { data: tokens, error: erroTokens } = await admin
    .from("push_tokens")
    .select("anon_id")
    .is("user_id", null)
    .not("anon_id", "is", null);
  if (erroTokens) return { aparelhos: 0, escolhidos: 0, enviados: 0, candidatos, erros: [`tokens: ${erroTokens.message.slice(0, 120)}`] };

  const anons = [...new Set((tokens ?? []).map((t) => t.anon_id as string))];
  if (!anons.length) return { aparelhos: 0, escolhidos: 0, enviados: 0, candidatos, erros };

  const desde = new Date(`${hoje}T12:00:00Z`);
  desde.setUTCDate(desde.getUTCDate() - JANELA_DO_TETO_APARELHO - 1);
  const [eventos, envios] = await Promise.all([
    admin.from("funil_eventos").select("anon_id, evento, criado_em").in("anon_id", anons),
    admin.from("jornada_envios_aparelho").select("anon_id, chave, dia").in("anon_id", anons).gte("dia", desde.toISOString().slice(0, 10)),
  ]);
  for (const r of [eventos, envios]) if (r.error) return { aparelhos: anons.length, escolhidos: 0, enviados: 0, candidatos, erros: [`banco: ${r.error.message.slice(0, 120)}`] };

  // O dia de cada evento, no fuso de Brasília, que é o mesmo de `hoje`.
  const porAparelho = new Map<string, Record<string, string>>();
  for (const e of eventos.data ?? []) {
    const id = e.anon_id as string;
    if (!id) continue;
    const dia = hojeEmBrasilia(new Date(e.criado_em as string));
    const atual = porAparelho.get(id) ?? {};
    const anterior = atual[e.evento as string];
    if (!anterior || dia > anterior) atual[e.evento as string] = dia;
    porAparelho.set(id, atual);
  }
  const enviosDe = new Map<string, EnvioAoAparelho[]>();
  for (const e of envios.data ?? []) {
    const l = enviosDe.get(e.anon_id as string) ?? [];
    l.push({ chave: e.chave as string, dia: e.dia as string });
    enviosDe.set(e.anon_id as string, l);
  }

  const escolhas: { ap: AparelhoDaJornada; chave: string; motivo: string }[] = [];
  for (const anonId of anons) {
    const ap: AparelhoDaJornada = {
      anonId,
      plataforma: "android",
      eventos: porAparelho.get(anonId) ?? {},
      envios: enviosDe.get(anonId) ?? [],
    };
    const e = escolherPush(ap, hoje);
    if (e) escolhas.push({ ap, chave: e.chave, motivo: e.motivo });
  }

  let enviados = 0;
  for (const { ap, chave, motivo } of escolhas.slice(0, limite)) {
    const texto = TEXTOS_DO_APARELHO[chave];
    if (!texto) {
      erros.push(`${chave}: sem texto`);
      continue;
    }
    candidatos.push({ anonId: `${ap.anonId.slice(0, 8)}…`, chave, motivo, titulo: texto.titulo });
    if (!ativa) continue;
    try {
      // Sem rota no toque de propósito: a lista de ROTAS_DO_TOQUE é fechada e
      // não tem destino de criar conta. O toque abre o app, onde o convite de
      // salvar a garagem já espera. Abrir a lista é mudança de cliente, ou
      // seja, build, e fica para quando houver um.
      const r = await enviarPush(admin, { anonId: ap.anonId }, { titulo: texto.titulo, corpo: texto.corpo });
      if (r.enviados > 0) {
        enviados += r.enviados;
        const { error } = await admin.from("jornada_envios_aparelho").insert({ anon_id: ap.anonId, chave, dia: hoje });
        if (error) erros.push(`${chave}: registro: ${error.message.slice(0, 120)}`);
      }
    } catch (err) {
      erros.push(`${chave}: push: ${String(err).slice(0, 120)}`);
    }
  }

  return { aparelhos: anons.length, escolhidos: escolhas.length, enviados, candidatos, erros };
}

// Uma cópia de prova para um endereço, com uma pessoa de exemplo. Não toca em
// conta nenhuma nem grava envio. É o primeiro passo do roteiro: imagem
// quebrada e texto torto não têm conserto depois de enviados.
//
//   POST { "teste": "voce@exemplo.com", "chave": "d2", "comCarro": true }
//
// Chaves com item: "vencida:oil", "chegando:oil", "preco", "vence:ipva" e
// "mes" (o mês fechado; "mes:2026-08" escolhe outro).
export async function POST(req: Request) {
  if (!chaveDadosOk(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const chaveResend = process.env.RESEND_API_KEY;
  if (!chaveResend) return NextResponse.json({ ok: false, error: "resend_nao_configurado" }, { status: 501 });
  const body = await req.json().catch(() => ({}));
  const para = typeof body?.teste === "string" && body.teste.includes("@") ? body.teste.trim() : "";
  const chave = typeof body?.chave === "string" ? body.chave : "";
  if (!para || !chave) return NextResponse.json({ ok: false, error: "diga_teste_e_chave" }, { status: 400 });

  const hoje = hojeEmBrasilia();
  const comCarro = body?.comCarro !== false;
  const [familia, item] = chave.split(":");
  const mes = familia === "mes" ? item || mesAnterior(hoje) : "";
  const emDias = (dias: number) => new Date(Date.UTC(+hoje.slice(0, 4), +hoje.slice(5, 7) - 1, +hoje.slice(8, 10) + dias)).toISOString().slice(0, 10);
  const carro: Vehicle = {
    id: "v1", type: "car", make: "Volkswagen", model: "Gol", year: 2016, engine: "1.0", odometerKm: 84300, kmUpdatedAt: "2026-07-10T12:00:00Z", purchaseDate: "2024-03-10", createdAt: "2026-09-05T12:00:00Z",
    datas: familia === "vence" ? { [item || "ipva"]: { em: emDias(12), valor: 1200 } } : undefined,
  };
  const servico: ServiceRecord = { id: "s1", vehicleId: "v1", type: "oil", date: familia === "mes" ? `${mes}-18` : hoje, km: 84300, total: 280, parts: [] };
  const abastecimentos: Abastecimento[] = familia === "mes"
    ? [
        { id: "a1", vehicleId: "v1", date: `${mes}-05`, km: 83600, valor: 180, litros: 30, combustivel: "gasolina" },
        { id: "a2", vehicleId: "v1", date: `${mes}-21`, km: 84000, valor: 200, litros: 33, combustivel: "gasolina" },
      ]
    : [];
  const pessoa: PessoaDaJornada = {
    userId: "00000000-0000-0000-0000-000000000000",
    email: para,
    nome: "Rodrigo",
    contaCriadaEm: hoje,
    veiculos: comCarro ? [carro] : [],
    carroPrincipalId: comCarro ? "v1" : null,
    servicos: comCarro && (familia === "preco" || familia === "mes") ? [servico] : [],
    abastecimentos: comCarro ? abastecimentos : [],
    quizRespostas: 0,
    ultimaAtividade: null,
    temManual: true,
    uf: "SP",
    cidade: "Campinas",
    saiu: false,
    envios: [],
  };
  const escolha: Escolha = {
    chave: familia === "preco" ? "preco:s1" : familia === "mes" ? `mes:${mes}` : chave,
    familia: /^d\d+$/.test(chave) ? "cadencia" : familia === "sazonal" ? "sazonal" : familia === "mes" ? "resumo" : "gatilho",
    motivo: "cópia de prova",
    carro: comCarro ? carro : null,
    item: familia === "vencida" || familia === "chegando" || familia === "vence" ? item : familia === "mes" ? mes : undefined,
    servico: familia === "preco" ? servico : undefined,
  };
  let mensagem;
  try {
    mensagem = montarMensagem(escolha, pessoa, hoje);
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err).slice(0, 200) }, { status: 400 });
  }
  const sairUrl = linkDeSaida(pessoa.userId) ?? "https://www.mentorque.com.br";
  const { erro } = await enviarEmail(chaveResend, para, renderEmail(mensagem, sairUrl), sairUrl, `teste-${chave}`);
  return NextResponse.json(erro ? { ok: false, erro } : { ok: true, teste: para, chave: escolha.chave, assunto: mensagem.assunto, push: mensagem.push });
}
