import { NextResponse } from "next/server";
import { retrieveManualContext, type CarCtx as Car } from "@/lib/rag";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { LIMITE_GRATIS_POR_MES, mesDe, podePerguntar, restantes } from "@/lib/biela/limite";
import { gravaLimiteAtingido } from "@/lib/limitesAtingidos";
import { semTravessao } from "@/lib/biela/semTravessao";
import { cabemAinda, creditosRestantes, passeValendo, quemPagaAPergunta, SALDO_VAZIO, type Saldo } from "@/lib/avulsa/direito";
import { adotarCompras, avulsaPronta, lerSaldo } from "@/lib/avulsa/servidor";
import { lerPergunta } from "@/lib/biela/perguntaLida";
import { anotarCusto, reservarChamada } from "@/lib/ia/freio";
import { carroLimpo, MAX_PERGUNTA, textoCurto } from "@/lib/ia/entrada";

export const runtime = "nodejs";
// Teto de duracao: funcao pendurada segura memoria provisionada (e cota).
export const maxDuration = 30;

type Turno = { role?: string; content?: string };
type ServicoResumido = { o?: string; em?: string; km?: number };
type Contexto = {
  servicos?: ServicoResumido[];
  obd2?: string[];
  sintoma?: { nome?: string; observou?: string[] };
};
type Body = {
  question?: string;
  locale?: string;
  car?: Car | null;
  historico?: Turno[];
  /** O que já foi feito no carro, o código lido e o sintoma em investigação. */
  contexto?: Contexto | null;
  /** Identidade do aparelho, para o limite do gratuito de quem não tem conta. */
  anonId?: string;
  plataforma?: string;
  versao?: string;
};

// Tetos do contexto do carro, revalidados AQUI.
//
// O app já poda em lib/app/contextoDoCarro.ts, e isso não basta: esta é a borda
// pública, e o que chega nela é o que alguém quis mandar. Sem revalidar, um
// corpo forjado vira um prompt gigante pago por nós, que é a mesma razão pela
// qual `historicoLimpo` existe logo abaixo.
const MAX_SERVICOS = 6;
const MAX_TEXTO = 120;
const CODIGO_OBD2 = /^[PBCU][0-9A-F]{4}$/i;

const texto = (v: unknown, n = MAX_TEXTO) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** O contexto do carro, limpo e com teto. Devolve "" quando não sobrar nada. */
function contextoLimpo(bruto: Contexto | null | undefined, pt: boolean): string {
  if (!bruto || typeof bruto !== "object") return "";
  const linhas: string[] = [];

  const servicos = Array.isArray(bruto.servicos) ? bruto.servicos.slice(0, MAX_SERVICOS) : [];
  const feitos = servicos
    .map((s) => {
      const o = texto(s?.o);
      if (!o) return "";
      const em = /^\d{4}-\d{2}-\d{2}$/.test(String(s?.em)) ? String(s?.em) : "";
      const km = Number.isFinite(s?.km) ? `${s?.km} km` : "";
      return `- ${o}${em ? ` em ${em}` : ""}${km ? `, com ${km}` : ""}`;
    })
    .filter(Boolean);
  if (feitos.length) {
    linhas.push(
      pt
        ? `Serviços já feitos neste carro (mais novo primeiro):\n${feitos.join("\n")}\nUSE ISTO: não recomende o que acabou de ser feito, e cite a data quando ela mudar a resposta.`
        : `Work already done on this car (newest first):\n${feitos.join("\n")}\nUSE THIS: don't recommend what was just done, and cite the date when it changes the answer.`
    );
  }

  const codigos = (Array.isArray(bruto.obd2) ? bruto.obd2 : [])
    .filter((c) => typeof c === "string" && CODIGO_OBD2.test(c))
    .slice(0, 3)
    .map((c) => c.toUpperCase());
  if (codigos.length) {
    linhas.push(
      pt
        ? `Código de erro lido pelo scanner: ${codigos.join(", ")}. É o dado mais duro que existe aqui: trate como ponto de partida do diagnóstico.`
        : `Trouble code read by the scanner: ${codigos.join(", ")}. It's the hardest datum available here: treat it as the starting point.`
    );
  }

  const nome = texto(bruto.sintoma?.nome, 60);
  if (nome) {
    const observou = (Array.isArray(bruto.sintoma?.observou) ? bruto.sintoma?.observou : [])
      .map((t) => texto(t))
      .filter(Boolean)
      .slice(0, 4);
    linhas.push(
      pt
        ? `A pessoa chegou investigando: ${nome}.${observou.length ? ` Observou: ${observou.join("; ")}.` : ""}`
        : `The person came in investigating: ${nome}.${observou.length ? ` Observed: ${observou.join("; ")}.` : ""}`
    );
  }

  return linhas.length ? `\n\n${linhas.join("\n\n")}` : "";
}

// Memória curta da conversa.
//
// O aplicativo já manda recortado (lib/app/bielaChat.ts), mas isto aqui é a
// borda pública: revalida a alternância que a API da Anthropic exige (user →
// assistant, começando em user) e corta o tamanho, para uma requisição forjada
// não virar um prompt gigante pago por nós.
const MAX_TURNOS = 3;

function historicoLimpo(bruto: Turno[] | undefined): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(bruto)) return [];
  const pares: { role: "user" | "assistant"; content: string }[][] = [];
  for (let i = 0; i + 1 < bruto.length; i += 2) {
    const p = bruto[i];
    const r = bruto[i + 1];
    if (p?.role !== "user" || r?.role !== "assistant") break; // fora de ordem: descarta daqui em diante
    const pergunta = typeof p.content === "string" ? p.content.trim().slice(0, 500) : "";
    const resposta = typeof r.content === "string" ? r.content.trim().slice(0, 1500) : "";
    if (!pergunta || !resposta) break;
    pares.push([
      { role: "user", content: pergunta },
      { role: "assistant", content: resposta },
    ]);
  }
  return pares.slice(-MAX_TURNOS).flat();
}

// System prompt: Biela's persona + safety rails. Car context is injected below.
function systemPrompt(locale: string, car: Car | null, contexto?: Contexto | null): string {
  const pt = locale === "pt";
  const persona = pt
    ? `Você é o Biela, mecânico automotivo do app Mentorque, experiente e direto, respondendo em português do Brasil.

RESPONDA A PERGUNTA, e só ela. Comece pela resposta, não pelo contexto. Sem introdução, sem "ótima pergunta", sem resumo no fim.

TAMANHO: curto. Duas a cinco frases na maioria dos casos. Só passe disso quando pedirem um passo a passo, e aí use uma lista curta, não parágrafos.

TEORIA SÓ SE PERGUNTAREM. Não explique o mecanismo por trás a menos que a pergunta seja "por que". Quem pergunta de quanto em quanto tempo troca o óleo quer o intervalo, não uma aula de lubrificação.

PERGUNTA VAGA: responda o caso mais provável e feche com UMA linha dizendo o que mudaria o diagnóstico. Não liste cinco hipóteses, e não devolva a pergunta.

PRECISÃO: números concretos quando tiver certeza ou quando vierem do manual fornecido. NUNCA invente número: sem certeza, mande conferir o manual do modelo.

SEGURANÇA: freio, direção, airbag e suspensão pedem inspeção presencial. Diga isso em uma frase, sem sermão.

PONTUAÇÃO: nunca use travessão (o traço longo). Use vírgula, dois-pontos ou ponto final.`
    : `You are Biela, an automotive mechanic in the Mentorque app, experienced and direct, answering in English.

ANSWER THE QUESTION, and only it. Lead with the answer, not the context. No preamble, no "great question", no closing summary.

LENGTH: short. Two to five sentences in most cases. Go longer only when asked for step-by-step, and then use a short list, not paragraphs.

THEORY ONLY IF ASKED. Don't explain the underlying mechanism unless the question is "why". Someone asking how often to change the oil wants the interval, not a lecture on lubrication.

VAGUE QUESTION: answer the most likely case and close with ONE line on what would change the diagnosis. Don't list five hypotheses, and don't bounce the question back.

PRECISION: concrete numbers when you're sure or when they come from the provided manual. NEVER invent a number: if unsure, say to check the model's manual.

SAFETY: brakes, steering, airbags and suspension warrant an in-person inspection. Say it in one sentence, no lecture.

PUNCTUATION: never use an em dash. Use a comma, a colon or a full stop.`;
  // Motor e versão entram quando existem. Sem eles a Biela devolvia "depende da
  // versão que você comprou" para gente que já tinha preenchido a versão — o
  // dado estava no cadastro e nunca saía de lá.
  const detalhe = [car?.engine, car?.version].filter(Boolean).join(" ");
  const ctx = car
    ? (pt ? `\n\nCarro do usuário: ${car.make ?? "?"} ${car.model ?? ""} ${car.year ?? ""}${detalhe ? `, ${detalhe}` : ""}${car.km != null ? `, ${car.km} km` : ""}. Personalize a resposta para esse carro quando fizer diferença.${detalhe ? " A motorização e a versão estão informadas acima: NÃO pergunte qual é, nem responda \'depende da versão\'." : ""}`
          : `\n\nUser's car: ${car.make ?? "?"} ${car.model ?? ""} ${car.year ?? ""}${detalhe ? `, ${detalhe}` : ""}${car.km != null ? `, ${car.km} km` : ""}. Tailor the answer to this car when it matters.${detalhe ? " The engine and trim are given above: do NOT ask which one it is, and don't answer \'it depends on the trim\'." : ""}`)
    : "";
  return persona + ctx + contextoLimpo(contexto, pt);
}

function basicAnswer(locale: string, car: Car | null): string {
  const name = car?.make ? `${car.make} ${car.model ?? ""}`.trim() : locale === "pt" ? "seu carro" : "your car";
  return locale === "pt"
    ? `Sobre o ${name}: me diga o sintoma exato (que barulho, quando acontece, alguma luz no painel) que eu afunilo o diagnóstico. Para intervalos, o manual do fabricante manda. Freio, direção e suspensão pedem inspeção presencial. 🐻`
    : `About ${name}: tell me the exact symptom (what noise, when it happens, any dashboard light) and I'll narrow the diagnosis. For intervals, the maker's manual rules. Brakes, steering and suspension warrant an in-person inspection. 🐻`;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const question = textoCurto(body?.question, MAX_PERGUNTA);
  const locale = body?.locale === "en" ? "en" : "pt";
  const car: Car | null = carroLimpo(body?.car);
  const historico = historicoLimpo(body?.historico);
  if (!question) return NextResponse.json({ ok: false, error: "empty_question" }, { status: 422 });

  // ── QUEM É, E QUANTAS JÁ FEZ (15/09/2026) ────────────────────────────────
  //
  // A Biela entrou no gratuito com cinco perguntas por mês (decisão do dono),
  // e passou a três em 17/10/2026 (lib/biela/limite.ts).
  // Até hoje esta rota não conferia nada: sem sessão, sem Premium, sem
  // contagem, sem teto. O único freio era o `FREE_BIELA_QUESTIONS = 0` da
  // tela, e portão que mora no cliente é enfeite: o contador dele vivia num
  // `useState` que zerava a cada abertura do app.
  //
  // O molde é o do orçamento por foto: a conta pelo Bearer (e só assim o
  // Premium vale), senão o aparelho. Ver lib/biela/limite.ts.
  const admin = getSupabaseAdmin();
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  let userId: string | null = null;
  if (admin && bearer) {
    const { data } = await admin.auth.getUser(bearer).catch(() => ({ data: { user: null } }));
    userId = data?.user?.id ?? null;
  }
  const anonId = typeof body.anonId === "string" && body.anonId.trim() ? body.anonId.trim().slice(0, 64) : null;

  let premium = false;
  let feitas = 0;
  const mes = mesDe();
  // A COMPRA AVULSA (09/11/2026). Ligada só quando a tabela e a coluna
  // existem (ver lib/avulsa/servidor.ts): sem elas, tudo como antes.
  let avulsa = false;
  let saldo: Saldo = SALDO_VAZIO;
  let pagoCom: null | "credito" | "passe" = null;
  if (admin) {
    if (!userId && !anonId) return NextResponse.json({ ok: false, error: "sem_identidade" }, { status: 400 });
    if (userId) {
      const { data: sub } = await admin.from("subscriptions").select("status").eq("user_id", userId).maybeSingle();
      premium = sub?.status === "active" || sub?.status === "trialing";
    }
    if (!premium) {
      // `premium = false` no filtro desde 29/09/2026, e não é detalhe.
      //
      // A partir de hoje a tabela também guarda a pergunta de quem é Premium,
      // para o quadro de temas medir quem mais usa o Biela. Sem este filtro,
      // quem cancelasse o Premium herdaria as próprias perguntas de assinante
      // como se fossem do mês grátis, e abriria o mês seguinte já no limite.
      avulsa = await avulsaPronta(admin);
      const q0 = admin
        .from("biela_perguntas")
        .select("id", { count: "exact", head: true })
        .eq("mes", mes)
        .eq("premium", false);
      // Com a compra avulsa, o grátis do mês conta só a pergunta que NÃO foi
      // paga: quem gastou crédito não perde a grátis por isso.
      const q = avulsa ? q0.is("pago_com", null) : q0;
      const { count } = userId ? await q.eq("user_id", userId) : await q.eq("anon_id", anonId!);
      feitas = count ?? 0;
      if (avulsa) {
        await adotarCompras(admin, userId, anonId);
        saldo = await lerSaldo(admin, userId, anonId);
      }
      const decisao = avulsa
        ? quemPagaAPergunta({ premium, gratisFeitasNoMes: feitas, limiteGratis: LIMITE_GRATIS_POR_MES, saldo, agora: new Date() })
        : null;
      if (decisao?.pode) pagoCom = decisao.pagoCom;
      if (decisao && !decisao.pode && decisao.motivo === "teto_do_passe") {
        return NextResponse.json({ ok: false, error: "teto_do_passe", restantes: 0 }, { status: 429 });
      }
      if (decisao ? !decisao.pode : !podePerguntar(feitas, premium)) {
        // A recusa é contada (05/11/2026): é o denominador do teste da compra
        // avulsa, que aparece justamente aqui. Ver lib/limitesAtingidos.ts.
        await gravaLimiteAtingido(admin, { onde: "biela", mes, userId, anonId, feitas, plataforma: body.plataforma, versao: body.versao });
        return NextResponse.json(
          { ok: false, error: "limite", limite: LIMITE_GRATIS_POR_MES, feitas, restantes: 0, ...(avulsa ? { avulsa: true } : {}) },
          { status: 429 },
        );
      }
    }
  }

  // O que a tela precisa saber depois desta pergunta: quantas ainda cabem
  // (nulo com Premium ou passe), quantos créditos sobram e até quando vai o
  // passe. Sem a compra avulsa ligada, a resposta é a de sempre.
  const saldoDaResposta = () => {
    if (!avulsa) return { restantes: restantes(feitas, premium) };
    const agora = new Date();
    return {
      restantes: cabemAinda({ premium, gratisFeitasNoMes: feitas, limiteGratis: LIMITE_GRATIS_POR_MES, saldo, agora }),
      creditos: creditosRestantes(saldo),
      passeAte: passeValendo(saldo, agora) ? saldo.passeAte!.toISOString() : null,
    };
  };

  const apiKey = process.env.ANTHROPIC_API_KEY;

  // No AI key configured yet → answer in "basic" mode so the chat still works.
  // TODO (RAG): before calling Claude, retrieve the relevant manual passages for
  // car.make/model from Supabase (pgvector over the uploaded manuals) and inject
  // them into the system prompt so intervals/torques are model-accurate.
  if (!apiKey) {
    // Registrado de propósito: sem esta linha, "modo básico por falta de chave"
    // e "modo básico porque a chamada falhou" ficam idênticos no aparelho, e os
    // registros da Vercel ficam mudos — o único jeito de distinguir era abrir o
    // app e ler a resposta. Agora aparece na Vercel, em segundos.
    console.warn("[biela] ANTHROPIC_API_KEY ausente no ambiente — respondendo em modo básico");
    return NextResponse.json({ ok: true, mode: "basic", answer: basicAnswer(locale, car) });
  }

  // O TETO DA CASA, antes da busca no manual e do modelo: as duas são pagas.
  // Sem vaga a pessoa recebe a resposta básica, a mesma de quando a IA falha, e
  // não gasta pergunta nenhuma. Ver lib/ia/freio.ts.
  const vaga = await reservarChamada(admin, { rota: "biela", userId, anonId, plataforma: body.plataforma, versao: body.versao });
  if (!vaga.pode) {
    return NextResponse.json({ ok: true, mode: "basic", answer: basicAnswer(locale, car), ...saldoDaResposta() });
  }

  try {
    // Ground the answer in the model's manual when the RAG is configured.
    //
    // Cinco trechos, não oito: o manual é a maior parte da entrada e é
    // reenviado a cada pergunta, e num prompt de resposta curta os últimos
    // trechos eram contexto que o modelo ignorava. O que sobrou paga a memória
    // dos três turnos abaixo — a conta por pergunta fica onde estava.
    const manual = await retrieveManualContext(question, car, 5);
    let system = systemPrompt(locale, car, body.contexto);
    if (manual) {
      // O ANO DO MANUAL VAI JUNTO, E A BIELA TEM DE DIZER QUANDO ELE NÃO BATE.
      //
      // A busca não filtra por ano, só ordena pelo mais próximo (decisão do
      // dono em 06/09/2026): manual de outro ano é muito melhor que nenhum
      // manual. Mas um EcoSport 2003 recebendo o manual de 2017 é geração
      // diferente, com motor diferente, e responder aquilo como se fosse o
      // manual DAQUELE carro é dar certeza que a gente não tem. Dizer de qual
      // ano veio custa meia linha e devolve à pessoa a chance de desconfiar.
      system += (locale === "pt"
        ? `\n\nTrechos do manual do carro (use como fonte primária; se não cobrir a dúvida, diga o que é geral).\n` +
          `Cada trecho vem etiquetado com o manual de onde saiu. Se o ano do manual for diferente do ano do carro da pessoa, DIGA isso numa frase curta (ex.: "pelo manual do ${car?.model ?? "modelo"} 2017, que é o mais próximo que eu tenho") e avise que detalhes podem mudar entre os anos.\n${manual}`
        : `\n\nManual excerpts for this car (use as the primary source; if they don't cover it, say what's general).\n` +
          `Each excerpt is labelled with the manual it came from. If the manual's year differs from the car's year, SAY so in a short sentence and warn that details may differ between years.\n${manual}`);
    } else {
      // SEM TRECHO, SEM "CONFORME O MANUAL" (05/11/2026). Num teste em
      // produção, sem manual nenhum na mão, a Biela respondeu "conforme o
      // manual do Onix 2019". É citar fonte que ela não leu, e a pessoa
      // confia mais exatamente por causa da citação. Sem trecho, ela fala do
      // que é comum para o motor e manda conferir o manual.
      system += locale === "pt"
        ? `\n\nNesta pergunta você NÃO recebeu trecho de manual. NUNCA escreva "conforme o manual", "segundo o manual" ou "pelo manual" do carro: você não leu o manual. Diga o que é usual para esse tipo de motor ou carro e recomende conferir no manual do proprietário.`
        : `\n\nYou did NOT receive any manual excerpt for this question. NEVER write "according to the manual", "per the manual" or similar: you have not read it. Say what is usual for this kind of engine or car and recommend checking the owner's manual.`;
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.BIELA_MODEL ?? "claude-sonnet-5",
        // Teto, não alvo. Quem dita o tamanho é o prompt (2 a 5 frases); isto
        // aqui só impede o texto gigante quando ele resolve desobedecer.
        //
        // Baixou de 900 para 600 junto com o prompt. Não desce mais: teto curto
        // demais corta a resposta no meio da frase, e uma resposta cortada é
        // pior que uma comprida.
        max_tokens: 600,
        system,
        // Os últimos turnos entram antes da pergunta: sem isso, "e o nitro?"
        // depois de uma resposta sobre óleo chegava sem nada atrás.
        messages: [...historico, { role: "user", content: question }],
      }),
    });
    // O corpo do erro é lido e registrado de propósito.
    //
    // Todas as causas possíveis aqui desembocam na MESMA tela para o motorista
    // ("modo básico"), e o status sozinho não separa as principais: 400 vale
    // tanto para saldo esgotado quanto para requisição torta. A Anthropic diz
    // qual é em texto claro ("Your credit balance is too low…", "model not
    // found"), então guardar essa frase transforma o diagnóstico numa consulta
    // aos registros, em vez de um chute por eliminação. A chave não aparece —
    // ela vai só no cabeçalho, que não é registrado.
    if (!res.ok) {
      const detalhe = await res.text().catch(() => "");
      throw new Error(`anthropic_${res.status}: ${detalhe.slice(0, 500)}`);
    }
    const data = await res.json();
    await anotarCusto(admin, vaga, data.usage);
    // Sem travessão, regra do dono para todo texto visível (08/11/2026). O
    // prompt pede, e isto garante: ver lib/biela/semTravessao.ts.
    const answer = semTravessao(Array.isArray(data.content)
      ? data.content.filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n").trim()
      : "");
    // A PERGUNTA SÓ CONTA AQUI, depois de a chamada ter dado certo.
    //
    // Diferente do orçamento por foto, que conta mesmo quando a imagem era
    // ilegível: lá a chamada saiu e foi paga do mesmo jeito. Aqui o caminho de
    // falha é o `catch` abaixo, e ele só existe quando a chamada NÃO
    // completou. Cobrar uma das cinco por uma resposta enlatada que a pessoa
    // não pediu seria tirar dela o que ela não usou.
    // TAMBÉM PARA QUEM É PREMIUM, DESDE 29/09/2026.
    //
    // Esta gravação nasceu como CONTADOR do limite do gratuito, e por isso
    // pulava o assinante: ele não tem limite. Só que a partir de hoje ela é
    // também o que diz o que o motorista pergunta, e deixar o assinante de
    // fora é medir a curiosidade de quem ainda não pagou e chamar isso de "os
    // nossos usuários". Quem mais usa é justamente quem não tem limite.
    //
    // O limite continua igual: a contagem do gratuito filtra `premium = false`
    // logo acima, então a linha do assinante entra no quadro de temas e não
    // conta contra ninguém. Sem esse filtro, quem cancelasse o Premium
    // herdaria as próprias perguntas como se fossem do mês grátis.
    if (admin) {
      const { origem, tema } = lerPergunta(question);
      const { error } = await admin.from("biela_perguntas").insert({
        mes,
        user_id: userId,
        anon_id: userId ? null : anonId,
        premium,
        usou_manual: !!manual,
        // Só existe com a compra avulsa ligada: com a coluna ausente, mandar o
        // campo faria o insert falhar e a pergunta não contaria no limite.
        ...(avulsa ? { pago_com: pagoCom } : {}),
        // DUAS ETIQUETAS, NUNCA O TEXTO. A política de privacidade promete
        // que o texto da pergunta só fica guardado quando a pessoa toca em
        // 👍 ou 👎; mudar essa promessa é decisão do dono. A régua e o porquê
        // de `origem` andar junto de `tema` estão em lib/biela/perguntaLida.ts.
        origem,
        tema,
        plataforma: typeof body.plataforma === "string" ? body.plataforma.slice(0, 16) : null,
        versao: typeof body.versao === "string" ? body.versao.slice(0, 16) : null,
      });
      // Falha ao gravar NÃO derruba a resposta: a pessoa já tem o texto dela.
      // Mas fica no registro, porque contagem que não grava é limite que não
      // existe, e isso some em silêncio.
      if (error) console.error("[biela] não gravei a pergunta para o limite", { motivo: error.message });
      else if (pagoCom === "credito") saldo = { ...saldo, creditosUsados: saldo.creditosUsados + 1 };
      else if (pagoCom === "passe") saldo = { ...saldo, perguntasDoPasseHoje: saldo.perguntasDoPasseHoje + 1 };
      else feitas += 1;
    }

    // `usedManual` vai junto para o registro do voto: quando alguém marca a
    // resposta como ruim, saber se ela veio do manual do carro ou de
    // conhecimento geral é a primeira coisa a olhar.
    return NextResponse.json({
      ok: true,
      mode: "ai",
      answer: answer || basicAnswer(locale, car),
      usedManual: !!manual,
      ...saldoDaResposta(),
    });
  } catch (err) {
    console.warn("[biela] AI call failed, falling back:", err);
    // Não conta: a chamada não completou, então a pessoa não gastou nada.
    return NextResponse.json({ ok: true, mode: "basic", answer: basicAnswer(locale, car), ...saldoDaResposta() });
  }
}
