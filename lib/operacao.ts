import { alarmeDeErros, classeDoErro, contaDeErros, linhaDeErros } from "./alarmeDeErros";
import { cliquesParaLoja, type CliqueDeLoja } from "@/lib/site/cliquesParaLoja";
import { ETIQUETA_DESDE, lerPergunta, linhaDePerguntas, quadroDeTemas } from "./biela/perguntaLida";
import { ORIGEM_VENDA_SEM_CONTA, conferenciaDaLoja, linhaDeVendaSemConta, rcComTestes } from "./loja/vendaSemConta";
import { ehCortesia, ehVendaDeLoja } from "./assinaturaOrigem";
import { cicloVencido, linhaDeCiclosVencidos } from "./ciclo";
import { CHAVE_DO_ENVIO_DE_SAIDA } from "./email/saida";
import { CUPOM_DA_CAMPANHA, linhaDoCupom } from "./email/cupomDisponivel";
import { linhaDeMotivos } from "./email/motivoDaSaida";
import { FONTES_DE_GASTO, linhaDeGasto, type DiaDeGasto } from "./midiaLegivel";
import { linhaDaEscada, montaEscada } from "./aquisicao";
import { avisoDeColeta, frescorDasFontes } from "./frescorDasFontes";
import {
  CADEIA_ATO,
  CADEIA_PRIMEIRA_SESSAO,
  CADEIA_SESSAO,
  NATUREZA,
  degrausDaCadeia,
  janelaDaCadeia,
  type EventoFunil,
} from "./funilCorreto";
import { getSupabaseAdmin, getSupabaseAdminComPrazo } from "@/lib/supabaseAdmin";
import { ORCAMENTO_DA_ROTA_MS, PRAZO_POR_CONSULTA_MS, cabeMaisUma, foiOPrazo } from "@/lib/prazo";
import { linhaDeAnuncio, linhaDeAtivacao, linhaDeInstalacoesDoPlay, linhaDeRetencao, linhaDeVitals, type PacoteDeInstalacoes } from "./retratoLegivel";
import { comTentativas, transitorio } from "@/lib/transitorio";
import { ORIGEM_CHECKOUT_AVULSA, fraseDaVendaAvulsa, type LinhaVendaAvulsa } from "@/lib/avulsa/leitura";
import {
  etiqueta, lerAulas, lerConviteDeConta, lerFunilPorSemana, lerVersoes,
  type LinhaDaSemana, type LinhaDaVersao, type LinhaDeAula, type LinhaDoConvite,
} from "./leiturasDoRetrato";

// O agregado da operação num lugar só: alimenta a rota /api/dados (que o
// Analista de Dados coleta todo dia) e o painel /painel (que o Rodrigo abre
// quando quiser). Só agregados: nada de e-mail, nome ou id de usuário.

export type DadosOperacao = Awaited<ReturnType<typeof coletarDadosOperacao>>;

export async function coletarDadosOperacao() {
  // Com prazo em cada consulta e orçamento para a rota inteira (21/10/2026):
  // o Vigia desiste em 30 s, e uma conexão travada até o banco fazia a rota
  // esperar até os 60 s do teto, calada. Regra e números em lib/prazo.ts.
  const admin = getSupabaseAdminComPrazo();
  if (!admin) return null;

  // Os tempos de cada consulta (14/09/2026). A rota levava uns 8 segundos
  // num dia normal e estourou o teto de 15 nas manhãs de 12, 13 e 14/09 sem
  // que ninguém soubesse QUAL consulta pesava. Vai no JSON e no log da
  // Vercel quando passa de 5 segundos: é a evidência para o próximo conserto.
  //
  // O que os logs da Supabase mostraram em 14/09: as consultas levam
  // milissegundos no Postgres, mas a camada de API (PostgREST) devolvia 504
  // para 4 a 8 das 12 consultas disparadas de uma vez ("Timed out acquiring
  // connection from connection pool"), e a rota seguia com aquelas seções
  // VAZIAS, sem dizer nada: "série de uso vazia", "funil sem dados". Por
  // isso: no máximo 3 consultas por vez, até 3 tentativas com pausa quando a
  // API responde 503/504, e o erro de cada consulta vai em `falhas`, para o
  // retrato e o Vigia enxergarem buraco em vez de zero.
  const t0 = Date.now();
  const tempos: Record<string, number> = {};
  const falhas: Record<string, string> = {};
  const POR_VEZ = 3;
  type Resposta = { data: unknown; error: { message?: string; code?: string } | null; status?: number };
  // A regra de "vale tentar de novo" mora em lib/transitorio.ts e vale para o
  // /api/funil tambem: uma ponte, uma regra.
  const medir = async <T extends Resposta>(nome: string, fabrica: () => PromiseLike<T>): Promise<T> => {
    const inicio = Date.now();
    // Orçamento esgotado: a consulta nem começa, e vira buraco declarado.
    if (!cabeMaisUma(t0, inicio)) {
      falhas[nome] = `sem tempo: a rota passou de ${ORCAMENTO_DA_ROTA_MS / 1000} s e esta consulta nem começou`;
      return { data: null, count: null, error: { message: falhas[nome] }, status: 0 } as unknown as T;
    }
    const r = await comTentativas(fabrica, { pausaMs: 300 });
    tempos[nome] = Date.now() - inicio;
    if (r.error && foiOPrazo(r)) falhas[nome] = `prazo de ${PRAZO_POR_CONSULTA_MS / 1000} s esgotado sem resposta do banco`;
    else if (r.error) falhas[nome] = `${r.status ?? ""} ${r.error.code ?? ""} ${r.error.message ?? ""}${transitorio(r) ? " (passageiro, tentou 3x)" : ""}`.trim();
    return r;
  };
  // Poucas por vez: é a pilha da API que engasga, não o banco.
  const emFila = async <T,>(tarefas: (() => Promise<T>)[]): Promise<T[]> => {
    const saida: T[] = new Array(tarefas.length);
    let proxima = 0;
    const trabalhador = async () => {
      while (proxima < tarefas.length) {
        const i = proxima++;
        saida[i] = await tarefas[i]();
      }
    };
    await Promise.all(Array.from({ length: Math.min(POR_VEZ, tarefas.length) }, trabalhador));
    return saida;
  };

  const d14 = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const d7 = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const d30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const d10dias = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [
    { data: semanas }, { data: subs }, { data: cadastros }, { data: erros }, { data: metricas },
    { data: usoDiario }, { data: usoSemanal }, { data: coortes },
    { data: ativacao }, { data: assCoortes }, { data: porCampanha },
    { data: conferencia }, { data: emailResumo },
  ] = await emFila([
    () => medir("funil_semana", () => admin.from("funil_semana").select("*").limit(12)),
    // `origem` separa venda de cortesia desde 15/10/2026 (lib/assinaturaOrigem.ts).
    // `stripe_subscription_id` continua na leitura como reserva para linha sem
    // origem: antes dela, "sem Stripe" era o único jeito de ver cortesia.
    () => medir("subscriptions", () => admin.from("subscriptions").select("status, cancel_at_period_end, plan, stripe_subscription_id, origem, cupom, current_period_end")),
    () => medir("cadastros", () => admin.from("funil_eventos").select("criado_em, plataforma").eq("evento", "cadastro").gte("criado_em", d14)),
    () => medir("app_erros", () => admin.from("app_erros").select("criado_em, tipo, mensagem, plataforma, versao, anon_id, origem").gte("criado_em", d7).limit(2000)),
    // SEM filtro de data: o frescor precisa enxergar fonte parada há muito
    // tempo, e a janela de 10 dias fazia a fonte morta SUMIR em vez de
    // gritar. O recorte de 10 dias continua existindo, mas em memória,
    // depois de calcular há quanto tempo cada uma parou.
    () => medir("metricas_diarias", () => admin.from("metricas_diarias").select("dia, fonte, dados").order("dia", { ascending: false }).limit(400)),
    () => medir("uso_diario", () => admin.from("uso_diario").select("*").limit(14)),
    () => medir("uso_semanal", () => admin.from("uso_semanal").select("*").limit(8)),
    () => medir("retencao_coortes", () => admin.from("retencao_coortes").select("*").limit(8)),
    () => medir("ativacao_coortes", () => admin.from("ativacao_coortes").select("*").limit(8)),
    () => medir("assinaturas_coortes", () => admin.from("assinaturas_coortes").select("*").limit(12)),
    () => medir("cadastros_por_campanha", () => admin.from("cadastros_por_campanha").select("*").limit(20)),
    // A conferência entre a fonte da verdade e a medição. Ver a view em
    // supabase/funil_eventos.sql: ela existe porque as duas divergiram e
    // ninguém percebeu até alguém perguntar na mão.
    () => medir("assinaturas_conferencia", () => admin.from("assinaturas_conferencia").select("veredito")),
    // O QUE ACONTECE COM O E-MAIL DEPOIS DE SAIR (19/09/2026). A jornada manda
    // até 6 por pessoa em 30 dias e a gente só sabia que saíram. Entregue,
    // aberto e clicado chegam pelo webhook do Resend (/api/email/eventos), e
    // aqui viram taxa por chave: é assim que se descobre QUAL e-mail ninguém
    // abre, em vez de "os e-mails vão mal".
    //
    // SOMADO NO BANCO DESDE 15/10/2026 (supabase/email_resumo_30d.sql). Até
    // ali esta rota puxava as LINHAS de envios e eventos com `.limit(5000)`, e
    // a API do Supabase devolve no máximo 1.000 por consulta: com 2.019
    // eventos em 30 dias, o retrato publicava cerca de metade das aberturas,
    // calado. Uma linha por chave não chega perto do teto.
    () => medir("email_resumo_30d", () => admin.from("email_resumo_30d").select("*")),
  ]);
  tempos.paralelo = Date.now() - t0;
  const { data: experimentos } = await medir("experimentos", () => admin.from("experimentos_resultados").select("*").limit(120));
  // A porta única das anomalias (supabase/anomalias-da-operacao.sql). A régua
  // mora no banco pelo mesmo motivo do funil_canonico: consulta escrita à mão
  // em cada leitor produz um número diferente por leitor.
  const { data: anomalias } = await medir("anomalias", () => admin.rpc("anomalias_da_operacao", { p_dias: 14 }));
  // DE ONDE SAIU CADA CLIQUE PARA A LOJA (25/12/2026): por origem de chegada
  // (Bing, ChatGPT, Instagram) e por página. É a leitura semanal da mídia
  // orgânica. São dezenas de cliques por mês, longe do teto de 1.000 linhas.
  const d28 = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString();
  const { data: cliquesDeLoja } = await medir("cliques_para_loja", () =>
    admin.from("funil_eventos").select("criado_em, anon_id, origem, extra").eq("evento", "clicou_baixar").gte("criado_em", d28).limit(1000),
  );
  // A venda avulsa, degrau por degrau (14/11/2026). Ver lib/avulsa/leitura.ts.
  const { data: vendaAvulsaLinhas } = await medir("venda_avulsa_resumo", () => admin.from("venda_avulsa_resumo").select("*"));
  // O DENOMINADOR DOS ALARMES (28/09/2026), pela mesma porta e pelo mesmo
  // motivo. O Vigia mandou "Erros no app dispararam: 22 em 7 dias (mais
  // comum: 11x em 6 aparelhos)". Os dois números estavam certos e o alarme
  // estava errado: faltava o de baixo. Eram 262 aparelhos Android ativos na
  // mesma janela, e os 11 relatos eram DOIS aparelhos em loop.
  //
  // A janela é 7, igual à de `erros7d`, de propósito: denominador de outra
  // janela é pior que nenhum, porque parece certo.
  const { data: ativos } = await medir("aparelhos_ativos", () => admin.rpc("aparelhos_ativos", { p_dias: 7 }));

  // O QUE O MOTORISTA PERGUNTA AO BIELA (29/09/2026), a pedido do dono:
  // "vamos começar a usar as perguntas, relevante para conseguirmos entender
  // melhor nossos usuários".
  //
  // Duas fontes, e elas medem coisas diferentes de propósito:
  //
  //   `biela_perguntas` traz as ETIQUETAS (origem e tema) de TODA pergunta,
  //   desde 29/09. É o quadro que vai crescer, e não guarda texto nenhum.
  //
  //   `biela_votos` traz o texto das perguntas em que a pessoa tocou no
  //   polegar, que é o único lugar onde ele fica guardado hoje (a política de
  //   privacidade promete exatamente isso). A etiqueta é derivada AQUI, na
  //   leitura, e só a etiqueta sai da rota: o texto do cliente não viaja para
  //   o retrato nem para o repositório. É o histórico que existia antes de a
  //   gravação começar, e é o que permite ler alguma coisa hoje em vez de
  //   daqui a um mês.
  // Uma de cada vez, e não em `emFila`: as duas devolvem colunas diferentes, e
  // o `emFila` infere UM tipo só para a lista inteira. Forçar as duas no mesmo
  // molde só para economizar uma ida ao banco é trocar clareza por nada: as
  // duas consultas são pequenas e a rota já tem o `tempos` para provar isso.
  const { data: bielaEtiquetas } = await medir("biela_perguntas", () =>
    admin.from("biela_perguntas").select("origem, tema, premium, criado_em").gte("criado_em", d30).limit(3000),
  );
  const { data: bielaVotos } = await medir("biela_votos", () =>
    admin.from("biela_votos").select("voto, pergunta, criado_em").limit(500),
  );

  // VENDA DE LOJA QUE CHEGOU SEM CONTA (02/10/2026).
  //
  // Zero é o normal. Qualquer número acima de zero significa que alguém pagou
  // na Apple ou na Play e NÃO recebeu o Premium, e por isso esta linha não tem
  // limiar: diferente de erro de app, onde a régua é razão, venda perdida não
  // tem denominador que a torne aceitável.
  //
  // A janela é 30 dias, e não 7, porque o caso de 25/09 passou cinco dias sem
  // ninguém saber. Quem acha isso em 7 dias é sorte de calendário.
  const { count: vendasSemConta } = await medir("vendas_sem_conta", () =>
    admin
      .from("app_erros")
      .select("id", { count: "exact", head: true })
      .eq("origem", ORIGEM_VENDA_SEM_CONTA)
      .gte("criado_em", d30),
  );

  // QUATRO LEITURAS PEDIDAS NA FILA (27/12/2026). Função que ainda não existe
  // no banco cai em `falhas` e a linha sai SEM LEITURA, em vez de zero.
  const { data: aulasLidas } = await medir("aulas_vistas", () => admin.rpc("aulas_vistas", { p_dias: 30 }));
  const { data: funilSemanal } = await medir("funil_etapas_por_semana", () => admin.rpc("funil_etapas_por_semana", { p_semanas: 8 }));
  const { data: conviteSemanal } = await medir("convite_de_conta_por_semana", () => admin.rpc("convite_de_conta_por_semana", { p_semanas: 8 }));
  const { data: versoesLidas } = await medir("aparelhos_por_versao", () => admin.rpc("aparelhos_por_versao", { p_dias: 7 }));

  // POR QUE AS PESSOAS CANCELAM (02/10/2026), a pedido do dono: "um e-mail
  // para comunicar quem cancelar a assinatura, com uma pesquisa de satisfação e
  // perguntando os principais motivos, para a gente continuar evoluindo".
  //
  // Guarda TODO clique, inclusive os seis seguidos de um antivírus que abre
  // todos os links da mensagem. A varredura é descartada NA LEITURA, por
  // `respostasLegiveis`, onde dá para olhar o conjunto. Regra e porquê em
  // lib/email/motivoDaSaida.ts.
  const { data: motivosDeSaida } = await medir("saida_motivos", () =>
    admin.from("saida_motivos").select("user_id, motivo, criado_em").gte("criado_em", d30).limit(2000),
  );

  // A quebra do funil (28 dias, pessoas distintas): quantos por cento passam
  // de cada etapa para a seguinte, e onde está a maior perda. É o mapa de
  // prioridade dos testes A/B do CRO.
  //
  // A CADEIA ÚNICA DE SEIS DEGRAUS FOI DESFEITA EM 01/09/2026, e o motivo é
  // de unidade, não de conta. `abriu_app` e `viu_paywall` disparam uma vez por
  // SESSÃO, para quem estiver lá; `cadastro`, `iniciou_checkout` e `assinou`
  // disparam no INSTANTE do ato e nunca mais. Dividir um ato por um evento de
  // sessão é dividir fluxo de novatos por estoque de todos: sai um número
  // calculável que não quer dizer nada, e foi assim que o relatório de 31/08
  // publicou 17 → 8 → 2 → 2 → 2 como se fosse funil.
  //
  // Agora são dois trechos comparáveis por dentro, e cada degrau que não pode
  // virar taxa carrega o MOTIVO em vez de um número. A regra mora em
  // lib/funilCorreto.ts, que é puro e conferível por `npm run conferir:funil`.
  //
  // A pergunta "quantos têm carro", que a etapa `ativacao` tentava responder,
  // mudou de lugar: ela é ESTADO e está em `estadoDaBase`, conferível conta a
  // conta, sem depender de o evento existir na época.
  const { data: estadoDaBase } = await medir("estado_da_base", () => admin.from("estado_da_base").select("*").maybeSingle());

  const desde28 = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  // A janela pedida é 28 dias, mas ela encolhe até onde os eventos existem.
  // Recusar tudo seria honesto e inútil: trocaria um número errado por número
  // nenhum. O encolhimento vai escrito em `janela.aviso`.
  const janela = janelaDaCadeia([...CADEIA_SESSAO, ...CADEIA_ATO], desde28);
  const { data: etapas } = await medir("funil_etapas", () => admin.rpc("funil_etapas", { p_desde: janela.desde }));
  const porEtapa = new Map<EventoFunil, number>(
    ((etapas ?? []) as { evento: string; pessoas: number }[])
      .filter((e) => e.evento in NATUREZA)
      .map((e) => [e.evento as EventoFunil, Number(e.pessoas)]),
  );
  // CADASTRO NÃO SAI DO EVENTO. O evento só dispara para conta criada há menos
  // de 7 dias, e esse buraco nenhum build conserta: a conta de 08/08 continua
  // velha demais, hoje e sempre. `auth.users` tem a data de nascimento do fato
  // gravada, e ainda dá para tirar as três contas do próprio time, que
  // inflariam qualquer taxa. Na janela de hoje: o evento dizia 1, a tabela diz
  // 2. A regra geral está em FONTE_MELHOR, em lib/funilCorreto.ts.
  const { data: contasDeFora } = await medir("contas_criadas_desde", () => admin.rpc("contas_criadas_desde", { p_desde: janela.desde }));
  if (typeof contasDeFora === "number") porEtapa.set("cadastro", contasDeFora);
  const comPerdidos = (d: ReturnType<typeof degrausDaCadeia>[number]) => ({
    ...d,
    perdidos: d.taxa === null ? null : Math.max(0, d.antes - d.depois),
  });
  // A primeira sessão tem janela própria: os eventos dela nasceram em 01/09 e
  // só chegam aos aparelhos com a 1.6. Misturar com a janela dos outros faria
  // a cadeia parecer vazia em vez de nova.
  const janelaPrimeira = janelaDaCadeia(CADEIA_PRIMEIRA_SESSAO, desde28);
  const { data: etapasPrimeira } = await medir("funil_etapas_primeira", () => admin.rpc("funil_etapas", { p_desde: janelaPrimeira.desde }));
  const porEtapaPrimeira = new Map<EventoFunil, number>(
    ((etapasPrimeira ?? []) as { evento: string; pessoas: number }[])
      .filter((e) => e.evento in NATUREZA)
      .map((e) => [e.evento as EventoFunil, Number(e.pessoas)]),
  );
  // ── O que aconteceu com os e-mails da jornada (19/09/2026) ───────────────
  // A soma por chave vem pronta do banco (view `email_resumo_30d`); aqui só
  // entram as taxas e a ordem.
  type LinhaDeEmail = { chave: string; enviados: number; com_id: number; sem_eventos: number; entregues: number; abertos: number; clicados: number; problemas: number };
  const linhasDeEmail = ((emailResumo ?? []) as LinhaDeEmail[]).map((l) => ({
    chave: l.chave,
    enviados: Number(l.enviados),
    comId: Number(l.com_id),
    semEventos: Number(l.sem_eventos),
    entregues: Number(l.entregues),
    abertos: Number(l.abertos),
    clicados: Number(l.clicados),
    problemas: Number(l.problemas),
  }));
  const taxa = (parte: number, todo: number) => (todo > 0 ? Math.round((parte / todo) * 1000) / 10 : null);
  const resumoDeEmail = {
    enviados: linhasDeEmail.reduce((a, c) => a + c.enviados, 0),
    // Envio SEM id do Resend é envio anterior a 19/09/2026, quando o id passou
    // a ser guardado. Ele nunca vai ter evento, e contá-lo no denominador
    // afundaria a taxa para sempre.
    semId: linhasDeEmail.reduce((a, c) => a + (c.enviados - c.comId), 0),
    semEventos: linhasDeEmail.reduce((a, c) => a + c.semEventos, 0),
    porChave: linhasDeEmail
      .map(({ semEventos: _semEventos, ...c }) => ({
        ...c,
        taxaAbertura: taxa(c.abertos, c.comId),
        taxaClique: taxa(c.clicados, c.comId),
      }))
      .sort((a, b) => b.enviados - a.enviados),
  };

  const quebraFunil = [
    ...degrausDaCadeia(CADEIA_SESSAO, porEtapa, janela.desde),
    ...degrausDaCadeia(CADEIA_ATO, porEtapa, janela.desde),
    ...degrausDaCadeia(CADEIA_PRIMEIRA_SESSAO, porEtapaPrimeira, janelaPrimeira.desde),
  ].map(comPerdidos);

  // QUEM É ASSINANTE, E POR QUE A CONTA ESTAVA ERRADA AQUI.
  //
  // Este arquivo filtrava só `status === "active"`. O app (lib/app/store.tsx) e
  // o /api/stripe/sync contam `active` E `trialing`, porque em teste o cartão
  // já foi dado e a pessoa já tem Premium na mão. Duas definições de assinante
  // no mesmo produto, e a mais estreita era justamente a que alimentava o
  // painel: em 02/09/2026 o painel dizia 2 assinaturas enquanto 4 contas
  // tinham Premium. É o mesmo erro de unidade do funil, em outro lugar.
  //
  // E não basta somar: as três coisas abaixo são diferentes e virariam mentira
  // se ficassem num número só.
  //
  //   pagantes  → venda com cobrança, no Stripe ou numa loja de app (`active`)
  //   emTeste   → `trialing`: vale como assinante, mas ainda não é receita
  //   cortesias → liberadas na mão (o revisor das lojas) ou PROMOTIONAL no
  //               RevenueCat. Nunca foram receita e não entram em venda.
  //
  // ATÉ 15/10/2026 a cortesia era "sem Stripe", e a primeira venda da Play
  // (25/09) aparecia no painel como "0 pagando, 1 cortesia". Agora quem decide
  // é a `origem` que o escritor grava. Regra em lib/assinaturaOrigem.ts.
  const assinantes = (subs ?? []).filter((s) => s.status === "active" || s.status === "trialing");
  const cortesias = assinantes.filter((s) => ehCortesia(s));
  const vendidas = assinantes.filter((s) => !ehCortesia(s));
  const emTeste = vendidas.filter((s) => s.status === "trialing");
  const pagantes = vendidas.filter((s) => s.status === "active");
  // O que o painel chamava de "ativas": mantido com o mesmo nome para não
  // quebrar leitura de fora, mas agora com a definição que o app usa.
  const ativas = assinantes;

  const cadastrosPorDia: Record<string, number> = {};
  for (const c of cadastros ?? []) {
    const dia = String(c.criado_em).slice(0, 10);
    cadastrosPorDia[dia] = (cadastrosPorDia[dia] ?? 0) + 1;
  }

  const errosPorMensagem: Record<string, number> = {};
  // ALÉM DO TOTAL, QUANDO FOI A ÚLTIMA VEZ E EM QUANTOS APARELHOS (19/09/2026).
  //
  // O DEFEITO QUE ISSO CONSERTA: o Vigia diz "um erro está se repetindo: 10x"
  // lendo só este total de 7 dias, no presente. O erro do push parou em 15/09,
  // quando a 2.6 levou o conserto, e o alarme continuou saindo todo dia até
  // 19/09 porque as ocorrências velhas seguiam dentro da janela. Alarme que
  // repete sobre coisa já consertada é o jeito mais rápido de ensinar o dono a
  // ignorar o Vigia, e aí o próximo alarme de verdade passa batido.
  //
  // `ultimo` é o que responde "ainda está acontecendo?"; `aparelhos` é o que
  // separa dez pessoas de uma reabrindo o app (a coluna nasceu em 17/09); e
  // `versoes` diz se o erro só existe em versão velha, que é o caso quando o
  // conserto já saiu e a base ainda não atualizou.
  const detalhe: Record<string, { total: number; ultimo: string; aparelhos: Set<string>; versoes: Set<string> }> = {};
  for (const e of erros ?? []) {
    const m = String(e.mensagem).slice(0, 120);
    const d = (detalhe[m] ??= { total: 0, ultimo: "", aparelhos: new Set(), versoes: new Set() });
    d.total += 1;
    const quando = String(e.criado_em ?? "");
    if (quando > d.ultimo) d.ultimo = quando;
    if (e.anon_id) d.aparelhos.add(String(e.anon_id));
    if (e.versao) d.versoes.add(String(e.versao));
    errosPorMensagem[m] = (errosPorMensagem[m] ?? 0) + 1;
  }
  const topErros = Object.entries(detalhe)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5)
    .map(([mensagem, d]) => ({
      mensagem,
      total: d.total,
      ultimo: d.ultimo.slice(0, 10),
      aparelhos: d.aparelhos.size,
      versoes: [...d.versoes].sort(),
    }));

  // POR ORIGEM (CRO, 04/12). O `top` agrupa por mensagem e mostra cinco, então
  // um rastro raro e importante, como o checkout que não abriu, sumia nele.
  // Sem `erros` a contagem é nula, nunca zero.
  const porOrigem = !erros
    ? null
    : Object.entries(
        erros.reduce<Record<string, number>>((acc, e) => {
          const o = e.origem ? etiqueta(e.origem) : "sem-origem";
          acc[o] = (acc[o] ?? 0) + 1;
          return acc;
        }, {}),
      )
        .sort((a, b) => b[1] - a[1])
        .map(([origem, total]) => ({ origem, total }));
  const checkoutsQueFalharam = erros ? erros.filter((e) => e.origem === ORIGEM_CHECKOUT_AVULSA).length : null;

  // O frescor sai de TODAS as linhas; a série exibida, só dos últimos 10 dias.
  const hoje = new Date().toISOString().slice(0, 10);
  const frescor = frescorDasFontes(metricas ?? [], hoje);

  // A LEITURA DOS ERROS, PRONTA, COM A DECISÃO DE ALARME DENTRO (29/09/2026).
  //
  // Por que a decisão sai daqui e não do nó do Vigia: em 28/09 a casa provou
  // que alarme é razão e não contagem, pôs o denominador no banco e no retrato,
  // e o Vigia continuou disparando em `total >= 20`. A régua que fica só na
  // fonte não chega a quem lê. Regra e porquê em lib/alarmeDeErros.ts.
  //
  // `piorDefeito` é o primeiro do `top` que É defeito: sem isso o e-mail
  // apontaria para "Google Sign-In cancelled by user", que é a pessoa
  // desistindo do login, e mandaria o dono caçar um defeito que não existe.
  const contagemDeErros = contaDeErros(
    (erros ?? []) as { mensagem?: string | null; anon_id?: string | null }[],
  );
  const ativosPorPlataforma = ((ativos ?? []) as { plataforma: string; aparelhos: number }[]).reduce(
    (acc, l) => ({ ...acc, [l.plataforma]: Number(l.aparelhos) }),
    {} as Record<string, number>,
  );
  const piorDefeito = topErros.find((t) => classeDoErro(t.mensagem) === "defeito") ?? null;

  // O QUADRO DO BIELA, e ele sai em DUAS metades que não se somam.
  //
  // `quadro` são as etiquetas gravadas desde 29/09: vai crescer e é o que
  // vale daqui para a frente. `votos` é o histórico, derivado na hora do texto
  // que só existe onde a pessoa tocou no polegar. As duas medem populações
  // diferentes (toda pergunta contra só quem votou), então somá-las seria
  // exatamente o erro que a régua do funil passou a recusar em 28/09.
  //
  // O TEXTO DO CLIENTE NÃO SAI DAQUI. `lerPergunta` recebe a frase e devolve
  // duas etiquetas; a frase morre nesta função.
  const quadroDoBiela = quadroDeTemas(
    (bielaEtiquetas ?? []) as { origem?: string | null; tema?: string | null }[],
  );
  const votosDoBiela = (bielaVotos ?? []) as { voto?: string | null; pergunta?: string | null }[];
  const quadroDosVotos = quadroDeTemas(votosDoBiela.map((v) => lerPergunta(v.pergunta)));

  const porFonte: Record<string, { dia: string; dados: Record<string, unknown> }[]> = {};
  for (const m of metricas ?? []) {
    if (m.dia < d10dias) continue;
    (porFonte[m.fonte] ??= []).push({ dia: m.dia, dados: (m.dados ?? {}) as Record<string, unknown> });
  }

  tempos.total = Date.now() - t0;
  if (tempos.total > 5000) console.warn("dados: consulta lenta", JSON.stringify(tempos));
  if (Object.keys(falhas).length) console.warn("dados: consulta com erro", JSON.stringify(falhas));

  return {
    geradoEm: new Date().toISOString(),
    // Quanto cada consulta levou, em ms, e qual falhou (14/09/2026). Seção
    // com erro aqui é BURACO, não zero: quem lê o retrato confere isto antes
    // de escrever "sem dados".
    tempos,
    falhas,
    funilSemanas: semanas ?? [],
    assinaturas: {
      ativas: ativas.length,
      cancelando: ativas.filter((s) => s.cancel_at_period_end).length,
      anuais: ativas.filter((s) => s.plan === "annual").length,
      mensais: ativas.filter((s) => s.plan === "monthly").length,
      // A quebra que impede o número de cima de virar mentira. Sem ela, uma
      // cortesia do revisor e um teste grátis de sete dias entram na mesma
      // linha que um cliente pagante, e "assinaturas" deixa de dizer receita.
      pagantes: pagantes.length,
      emTeste: emTeste.length,
      cortesias: cortesias.length,
      // Quantas vendas nasceram de um cupom. Em 02/09/2026 eram TODAS, e o
      // número importa por um motivo que não é vaidade: cupom de 100% adia a
      // primeira cobrança em um mês inteiro, então venda com cupom entra no
      // MRR hoje e no caixa só depois. Sem esta linha, "3 assinaturas" e
      // "R$ 0,00 recebidos" parecem contradição, e não são.
      comCupom: vendidas.filter((s) => !!s.cupom).length,
      cupons: Object.entries(
        vendidas.reduce<Record<string, number>>((acc, s) => {
          if (s.cupom) acc[String(s.cupom)] = (acc[String(s.cupom)] ?? 0) + 1;
          return acc;
        }, {}),
      )
        .sort((a, b) => b[1] - a[1])
        .map(([codigo, total]) => ({ codigo, total })),
      // Assinatura de verdade que a medição não registrou (ou registrou duas
      // vezes). Zero é o normal; qualquer outro número é o painel avisando que
      // ele mesmo está mentindo, em vez de esperar alguém perguntar.
      desencontros: ((conferencia ?? []) as { veredito: string }[]).filter(
        (c) => c.veredito !== "ok" && c.veredito !== "cortesia, nao e venda",
      ).length,
    },
    cadastrosPorDia,
    erros7d: {
      total: (erros ?? []).length,
      top: topErros,
      porOrigem,
      // POR APARELHO, E COM O DE BAIXO (28/09/2026). Sem isto o leitor tem
      // "6 aparelhos" e nenhuma forma de saber se é 6 de 262 ou 6 de 6. A
      // regra que isto serve está em supabase/aparelhos-ativos.sql, e é a
      // mesma que virou régua no funil: alarme é sempre uma razão, nunca uma
      // contagem.
      aparelhosComErro: contagemDeErros.aparelhos,
      aparelhosAtivos: ativosPorPlataforma,
      // DESISTÊNCIA NÃO É DEFEITO (29/09/2026). Dos 16 aparelhos com "erro" em
      // 7 dias, SETE eram gente fechando a tela de login do Google. Contados
      // junto, o alarme mede a nossa própria instrumentação: separados, são 9
      // aparelhos com defeito de verdade.
      porClasse: contagemDeErros.porClasse,
      aparelhosComDefeito: contagemDeErros.porClasse.defeito.aparelhos,
      // A FRASE PRONTA e a DECISÃO, pelo mesmo motivo das coortes: mandar o
      // número cru obriga quem lê a lembrar da ressalva, e em cinco dias
      // ninguém lembrou cinco vezes.
      linha: linhaDeErros(contagemDeErros, ativosPorPlataforma, hoje),
      alarme: alarmeDeErros(contagemDeErros, ativosPorPlataforma, hoje, piorDefeito),
    },
    // E-MAIL DA JORNADA, 30 dias: o que saiu e o que aconteceu depois.
    //
    // As taxas são sobre ENVIADOS, e a de clique é sobre enviados também (e não
    // sobre abertos), porque abertura de e-mail é medida por imagem carregada e
    // quem bloqueia imagem some do denominador. Ler clique/aberto infla a taxa
    // exatamente nas listas mais técnicas. `semEventos` é o aviso honesto: se
    // todos os envios estiverem aí, o webhook não está ligado e as taxas
    // abaixo são zero por falta de instrumento, não por falta de leitor.
    email30d: resumoDeEmail,
    // A régua de uso: pessoas distintas (não aberturas), retenção por coorte
    // de cadastro e frequência. Definições na skill do time
    // (docs/agentes/skills/analise-da-operacao.md).
    uso: {
      porDia: usoDiario ?? [],
      porSemana: usoSemanal ?? [],
      coortes: coortes ?? [],
      // AS LINHAS PRONTAS, COM A RESSALVA DENTRO (28/09/2026).
      //
      // As views ganharam as colunas de maturidade em 23/09 e elas nunca
      // chegaram a quem lê: em 25 e 28/09 duas rodadas publicaram coorte
      // aberta como resultado. O texto do retrato é montado no n8n, então
      // mandar a COLUNA não bastava: alguém tem que lembrar de imprimir. A
      // frase pronta não depende de ninguém lembrar.
      //
      // Onde a janela não fechou, o lugar do número é ocupado pelo motivo. A
      // regra e o porquê estão em lib/retratoLegivel.ts.
      linhasRetencao: ((coortes ?? []) as Parameters<typeof linhaDeRetencao>[0][]).map(linhaDeRetencao),
      linhasAtivacao: ((ativacao ?? []) as Parameters<typeof linhaDeAtivacao>[0][]).map(linhaDeAtivacao),
      // Ativação real: % da coorte que fez a primeira ação de valor
      // (abriu trilha ou cadastrou carro) em até 7 dias do cadastro.
      ativacao: ativacao ?? [],
    },
    // O QUE O MOTORISTA PERGUNTA AO BIELA (29/09/2026).
    //
    // `quadro` e `linha` vêm das etiquetas gravadas na rota, sem texto nenhum.
    // `votos` é o histórico que existe porque a política de privacidade já
    // permitia guardar a pergunta de quem toca no polegar; a etiqueta dele é
    // derivada na leitura e o texto não viaja.
    //
    // `semNegativo` é o aviso mais importante desta seção: em seis semanas
    // NENHUM 👎 foi registrado, e isso não quer dizer que ninguém desgostou.
    // A tela só grava o voto negativo depois que a pessoa escolhe um motivo
    // (components/app/screens/Biela.tsx), então quem toca no polegar para
    // baixo e fecha não deixa rastro. Ler "24 de 24 positivos" como aprovação
    // é ler o funil da nossa própria tela.
    biela: {
      etiquetaDesde: ETIQUETA_DESDE,
      quadro: quadroDoBiela,
      linha: linhaDePerguntas(quadroDoBiela, hoje),
      // SÓ AS QUE TÊM ETIQUETA. As linhas anteriores a 29/09 não foram
      // classificadas, e contá-las aqui faria "50 do gratuito" parecer o
      // recorte novo quando 49 delas são do mundo velho.
      premium: {
        com: ((bielaEtiquetas ?? []) as { premium?: boolean; origem?: string | null }[]).filter((p) => p.origem && p.premium).length,
        sem: ((bielaEtiquetas ?? []) as { premium?: boolean; origem?: string | null }[]).filter((p) => p.origem && !p.premium).length,
      },
      votos: {
        total: votosDoBiela.length,
        positivos: votosDoBiela.filter((v) => v.voto === "up").length,
        negativos: votosDoBiela.filter((v) => v.voto === "down").length,
        semNegativo:
          votosDoBiela.length > 0 && votosDoBiela.every((v) => v.voto !== "down")
            ? "NENHUM voto negativo registrado. Ate a 2.9 a tela so gravava o 👎 depois que a pessoa escolhia um motivo, entao 👎 sem motivo nao deixava rastro; desde a 3.0 o toque grava. Enquanto a base estiver em versoes antigas, isto NAO e aprovacao de 100%."
            : "",
        quadro: quadroDosVotos,
      },
    },
    // Vendas: coorte mensal de quem assinou e o que aconteceu depois.
    vendas: {
      assinaturasCoortes: assCoortes ?? [],
      // A VENDA DE LOJA QUE NÃO VIROU PREMIUM (02/10/2026). Zero é o normal e
      // é dito como normal; acima de zero é dinheiro no chão, com o
      // `app_user_id` guardado em `app_erros` para recuperar no painel do
      // RevenueCat. Regra e frase em lib/loja/vendaSemConta.ts.
      semConta: vendasSemConta ?? 0,
      linhaSemConta: linhaDeVendaSemConta(vendasSemConta ?? 0),
      // A SUBTRAÇÃO QUE FALTAVA (02/10/2026). A venda perdida de 25/09 esteve
      // visível no retrato por oito dias, em dois números impressos a poucas
      // linhas um do outro: a fonte `revenuecat` dizia `active_subscriptions:
      // 1` e as assinaturas do banco eram todas do Stripe. Ninguém comparou,
      // porque comparar era trabalho de quem lê.
      //
      // `assinaturasDeLoja` conta as ativas com origem de loja (Apple, Google
      // ou outra). Até 15/10 era "sem Stripe", o que somava cortesia. Comparar
      // com o total esconderia o buraco: as do Stripe tapariam a conta.
      assinaturasDeLoja: ativas.filter((s) => ehVendaDeLoja(s)).length,
      // CICLO VENCIDO COM STATUS ATIVO (02/10/2026). O conserto do `renovou`
      // de 01/10 e teoria em producao, e os tres assinantes sairam em 02/10,
      // entao as duas renovacoes que iam prova-lo nao vao acontecer. Nao da
      // para fabricar uma renovacao; da para garantir que a proxima nao passe
      // em silencio. Regra em lib/ciclo.ts.
      ciclosVencidos: linhaDeCiclosVencidos(
        ativas
          .filter((s) => cicloVencido(s.current_period_end as string | null, hoje))
          .map((s) => ({ fim: s.current_period_end as string | null })),
      ),
      // POR QUE CANCELARAM (02/10/2026). A casa sabia QUE os três assinantes
      // saíram em 02/10 e não sabia POR QUÊ, e enquanto isso não existir toda
      // conversa sobre churn é palpite.
      //
      // O denominador é a contagem de e-mails de saída ENVIADOS, pela chave em
      // `jornada_envios`: "3 disseram que ficou caro" não diz se é 3 de 4 ou 3
      // de 300. É a mesma regra do alarme de erros, e é por isso que o número
      // de baixo vem da mesma fonte que marca o envio, e não de uma contagem
      // paralela. Abaixo do mínimo, o lugar do ranking é ocupado pelo motivo de
      // não dar para ler. Regra em lib/email/motivoDaSaida.ts.
      // O CUPOM DA CAMPANHA (03/10/2026). A oferta do mês por nossa conta sai
      // sozinha dos e-mails quando o teto de 25 acaba, e sem esta linha esse
      // dia passaria em silêncio: a decisão que o dono reservou para si
      // (criar cupom novo ou encerrar) chegaria como surpresa. Regra em
      // lib/email/cupomDisponivel.ts.
      cupomDaCampanha: linhaDoCupom(
        (subs ?? []).filter((s) => String(s.cupom ?? "") === CUPOM_DA_CAMPANHA).length,
      ),
      porQueCancelaram: linhaDeMotivos(
        (motivosDeSaida ?? []) as Parameters<typeof linhaDeMotivos>[0],
        linhasDeEmail.find((c) => c.chave === CHAVE_DO_ENVIO_DE_SAIDA)?.enviados ?? 0,
      ),
      // SÓ VENDA DE LOJA CONTA DO LADO DO BANCO (15/10/2026). Até aqui o
      // número era "ativa sem Stripe", e cortesia dada na mão também é ativa sem
      // Stripe: uma cortesia mais uma venda de loja perdida davam o mesmo total
      // que uma venda presente, o alarme dizia "batem" e quem pagou ficava sem
      // Premium em silêncio. Achado do QA em 14/10. Agora o lado do banco é a
      // `origem` que o webhook do RevenueCat grava; linha sem origem não conta
      // como loja, e o erro, se houver, é o alarme gritar, nunca calar.
      // Com os testes grátis do RevenueCat somados (12/11/2026): o banco conta
      // quem está no teste como assinante, então o outro lado também tem de
      // contar. Ver `rcComTestes`.
      lojaConferida: conferenciaDaLoja(
        rcComTestes(((porFonte.revenuecat ?? [])[0]?.dados ?? {}) as { active_subscriptions?: number; active_trials?: number }),
        ativas.filter((s) => ehVendaDeLoja(s)).length,
      ),
      // A compra avulsa pelo Stripe (14/11/2026): os degraus e a frase pronta.
      // Sem isto, os agentes só veriam venda indo ao banco na mão.
      vendaAvulsa: {
        janelas: (vendaAvulsaLinhas ?? []) as LinhaVendaAvulsa[],
        ...fraseDaVendaAvulsa((vendaAvulsaLinhas ?? null) as LinhaVendaAvulsa[] | null, checkoutsQueFalharam),
      },
    },
    // Marketing: de onde vieram os cadastros dos últimos 28 dias (UTM da LP).
    // Cruzado com o gasto de meta_ads/google_ads, vira CAC por campanha.
    marketing: { cadastrosPorCampanha: porCampanha ?? [], cliquesParaLoja: cliquesParaLoja((cliquesDeLoja ?? null) as CliqueDeLoja[] | null, d7) },
    // Testes A/B em curso: eventos e pessoas por experimento e variante
    // (caderno em docs/agentes/experimentos.md).
    experimentos: experimentos ?? [],
    // Onde o funil quebra (28 dias): taxa de passagem etapa a etapa, em dois
    // trechos comparáveis por dentro. Degrau com `taxa: null` traz `motivo`:
    // é SEM MEDIÇÃO com a razão escrita, nunca um zero mudo.
    quebraFunil,
    // A janela realmente usada, e o aviso quando ela precisou encurtar.
    janelaDoFunil: janela,
    // ESTADO da base, que é o que "ativação" sempre quis dizer e o evento não
    // sabia responder. Conferível conta a conta. Cobre só quem tem CONTA:
    // convidado guarda o carro no aparelho e não aparece aqui, e escrever
    // "dos usuários" em cima deste número é mentira.
    estadoDaBase: estadoDaBase ?? null,
    // ANOMALIAS: padrões que valem investigação, contados no servidor.
    //
    // POR QUE ISTO ENTROU (07/09/2026). Duas coisas graves ficaram semanas
    // invisíveis, e nenhuma precisava de dado novo. O Android nunca teve um
    // evento com conta, em toda a história, e ninguém viu porque o relatório
    // olhava o total, onde a web cobre o buraco. E quem responde a pergunta do
    // dia costuma sumir, o que a nossa migalha de fechamento não consegue
    // acusar: ela só fala na abertura SEGUINTE, então um defeito ruim o
    // bastante para a pessoa desistir a deixa muda para sempre.
    //
    // Esta lista não prova nada sozinha. O valor dela é ser contável e
    // comparável entre plataformas: "some no Android e não no iPhone" é
    // achado; "some em todas" é gente terminando o que veio fazer.
    anomalias: anomalias ?? [],
    // Fontes externas coletadas pelo Analista (metricas_diarias): para cada
    // fonte, o pacote mais recente e a série dos últimos 10 dias.
    fontesExternas: porFonte,
    // A IDADE de cada fonte, da mais parada para a mais fresca, e uma frase
    // para quem só lê uma linha. Sem isto, pacote de nove dias atrás era
    // publicado como se fosse de hoje (ver lib/frescorDasFontes.ts).
    frescorDasFontes: frescor,
    avisoDeColeta: avisoDeColeta(frescor),
    // O GASTO DE ANÚNCIO COM A JANELA DENTRO DA FRASE (02/10/2026).
    //
    // Em 24/09 o agente de Mídia leu "uns R$ 20 por dia" de um total de oito
    // datas cujo dinheiro estava todo nas primeiras, e propôs uma ação de R$ 640
    // por mês sobre uma campanha que tinha parado naquele dia. O total estava
    // certo; a janela escondia a parada. A frase pronta diz o ritmo das duas
    // pontas, a data da leitura (plataforma revisa dia fechado para baixo) e,
    // quando o ritmo despenca, que isso parece parada e não economia. Regra em
    // lib/midiaLegivel.ts.
    gastoLegivel: FONTES_DE_GASTO.map((f) => {
      const pacote = (porFonte[f] ?? [])[0];
      const dados = (pacote?.dados ?? {}) as { porDia?: DiaDeGasto[] };
      return { fonte: f, ...linhaDeGasto(f, dados.porDia ?? [], pacote?.dia ?? "sem coleta") };
    }),
    // A RECEITA DE ANÚNCIO, COM A AUSÊNCIA DECLARADA (14/10/2026).
    //
    // Achado do QA em 07/10 e ainda igual em 14/10: o retrato publicava
    // "AdMob 7d: 0.00 USD de receita de anuncio" enquanto o pacote do próprio
    // coletor trazia `porDia: []` e a nota "sem linhas do app do Mentorque no
    // periodo". Zero sem linha nenhuma não é receita medida de R$ 0,00, e o
    // `play_console` no mesmo retrato já dizia isso certo ("NAO E ZERO
    // MEDIDO"). Mesma estrada da linha de coorte em 28/09: a frase pronta sai
    // daqui, e o painel só imprime. Regra em lib/retratoLegivel.ts.
    anuncioLegivel: (() => {
      const pacote = (porFonte["admob"] ?? [])[0];
      const d = (pacote?.dados ?? {}) as Parameters<typeof linhaDeAnuncio>[0];
      return linhaDeAnuncio(d);
    })(),
    // O VITALS DO PLAY, COM O ESTADO DO COLETOR DECLARADO (28/10/2026).
    //
    // Achado do QA: este é o único instrumento que mede o processo NATIVO do
    // Android, e ele passou por três estados sem o retrato dizer nada, porque
    // a linha legível nunca existiu. Suprimido de 22/08 a 17/10; VIVO em 18,
    // 19 e 20/10, com o primeiro dado de crash da história do app, que ninguém
    // leu; e com ERRO de requisição de 21 a 31/10, onze dias sem ninguém notar.
    // Erro não é supressão: o primeiro é conserto nosso. Regra em
    // lib/retratoLegivel.ts.
    //
    // A série voltou em 01/11 SEM NINGUÉM CONSERTAR NADA (o fluxo do n8n não é
    // editado desde 25/10): quem voltou foi a frescura da Play. É por isso que
    // a linha agora conta o atraso e avisa quando a margem do pedido acaba.
    // Desde 04/11 o coletor pergunta a frescura antes e manda o dia em
    // `dados.frescor`; a linha usa isso para não gritar margem à toa.
    vitalsLegivel: (() => {
      const pacote = (porFonte["play_console"] ?? [])[0];
      const d = (pacote?.dados ?? {}) as Parameters<typeof linhaDeVitals>[0];
      return linhaDeVitals(d, new Date());
    })(),
    // QUEM ENTRA E QUEM SAI, NA MESMA FRASE (26/12/2026). O número já era
    // coletado e só existia no JSON bruto. Quem imprime é o n8n; o trecho
    // pronto está em docs/dados/n8n-retrato-linhas-do-play.js, NÃO aplicado.
    instalacoesPlayLegivel: linhaDeInstalacoesDoPlay((porFonte["play_downloads"] ?? []).map((p) => p?.dados as PacoteDeInstalacoes)),
    aulasLegivel: lerAulas(aulasLidas as LinhaDeAula[] | null),
    funilPorSemanaLegivel: lerFunilPorSemana(funilSemanal as LinhaDaSemana[] | null, new Date()),
    conviteDeContaLegivel: lerConviteDeConta(conviteSemanal as LinhaDoConvite[] | null),
    versoesLegivel: lerVersoes(versoesLidas as LinhaDaVersao[] | null),
    // A ESCADA DA AQUISIÇÃO, COM UM DONO POR DEGRAU (03/10/2026).
    //
    // Nasceu de uma noite em que a casa misturou as quatro fontes e publicou
    // seis números errados. Cada degrau diz quem é o dono legítimo dele, e
    // devolve "NAO SEI" com o motivo quando o dono não foi coletado, em vez de
    // tomar emprestado o número de outro. As três recusas viajam junto, porque
    // regra que mora longe do número não chega na hora em que ele é lido.
    aquisicao: (() => {
      const pacotes: Record<string, unknown> = {};
      for (const f of Object.keys(porFonte)) pacotes[f] = (porFonte[f] ?? [])[0]?.dados;
      const escada = montaEscada(pacotes);
      return { ...escada, linhas: linhaDaEscada(escada) };
    })(),
  };
}

export async function resumoAvaliacoes() {
  const admin = getSupabaseAdmin();
  if (!admin) return null;

  const { data } = await admin
    .from("lojas_avaliacoes")
    .select("loja, nota, titulo, texto, autor, versao, coletado_em")
    .order("coletado_em", { ascending: false })
    .limit(500);

  const linhas = data ?? [];
  const porNota: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
  const porLoja: Record<string, number> = {};
  let soma = 0;
  for (const l of linhas) {
    porNota[String(l.nota)] = (porNota[String(l.nota)] ?? 0) + 1;
    porLoja[l.loja] = (porLoja[l.loja] ?? 0) + 1;
    soma += l.nota ?? 0;
  }
  return {
    total: linhas.length,
    media: linhas.length ? Math.round((soma / linhas.length) * 10) / 10 : null,
    porNota,
    porLoja,
    recentes: linhas.slice(0, 10).map((l) => ({
      loja: l.loja,
      nota: l.nota,
      titulo: l.titulo,
      texto: l.texto ? String(l.texto).slice(0, 300) : null,
      autor: l.autor,
      versao: l.versao,
    })),
  };
}
