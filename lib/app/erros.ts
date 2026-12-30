"use client";

// Coletor de erros do app (fire-and-forget, nunca bloqueia nem quebra a UI).
//
// A Sentinela vigia o Mentorque por fora; isto aqui é a visão de DENTRO: um
// erro de JavaScript ou uma promessa rejeitada no aparelho de um usuário vira
// uma linha em public.app_erros, que o agente de QA lê para achar tela
// quebrada antes de virar avaliação de uma estrela.
//
// Sem fornecedor externo de propósito: o app é quase todo WebView, então o
// window.onerror enxerga o que importa. Crash NATIVO (raro, na casca do
// Capacitor) não passa por aqui — esse aparece nos Android vitals e no App
// Store Connect. Se um dia precisarmos de mais, a troca por Sentry é isolada
// neste arquivo.
import { anonId } from "./anon";
import { apiPost } from "./apiBase";
import { APP_VERSION } from "./content";
import { isNativeApp, nativePlatform } from "./wrapper";
import { fechamentoAnterior } from "./ultimoPasso";
import { aparelhoAtual } from "./aparelho";
import { classeDoErro } from "@/lib/alarmeDeErros";

// Tetos que protegem o servidor de um aparelho em loop de erro: no máximo 10
// envios por sessão e nunca a mesma mensagem duas vezes.
const MAX_POR_SESSAO = 10;
let enviados = 0;
const vistos = new Set<string>();
let ligado = false;

// `desistencia` é a pessoa fechando a folha de login (3.0, 04/10/2026): vai
// para a mesma tabela, porque a testemunha continua valendo (o "cancelado
// depois de escolher a conta" é o sintoma clássico de SHA-1 errado), mas
// com o tipo dizendo o que é. Até a 2.9 tudo entrava como "erro", e quem
// olhava `app_erros` cru via 22 erros onde havia 14; o leitor separava pela
// frase, a origem continuava suja.
function reportar(tipo: "erro" | "promessa" | "fechou" | "desistencia", mensagem: string, stack?: string, origem?: string): void {
  try {
    if (!mensagem || enviados >= MAX_POR_SESSAO) return;
    const chave = mensagem.slice(0, 120);
    if (vistos.has(chave)) return;
    vistos.add(chave);
    enviados += 1;
    void apiPost("/api/erros", {
      tipo,
      mensagem: mensagem.slice(0, 500),
      stack: (stack ?? "").slice(0, 2000),
      origem: (origem ?? (typeof location !== "undefined" ? location.pathname : "")).slice(0, 200),
      plataforma: isNativeApp() ? nativePlatform() ?? "nativo" : "web",
      versao: APP_VERSION,
      // QUEM RELATOU, nem que seja só o aparelho (17/09/2026, recomendação da
      // QA de 16/09). Esta tabela não tinha nenhuma coluna de identidade, e o
      // buraco apareceu em 15/09: dez ocorrências do mesmo erro de push e
      // nenhum jeito de saber se eram dez pessoas ou duas reabrindo o app. As
      // duas leituras pedem reações opostas, e a diferença entre elas é este
      // campo.
      //
      // É o MESMO id do funil, não um novo: nada passa a ser guardado sobre
      // ninguém que já não fosse. Ver lib/app/anon.ts.
      anonId: anonId(),
      // EM QUE APARELHO (27/09/2026). Ver lib/app/aparelho.ts para o porquê e
      // para o limite: modelo e memória só existem de verdade no Android.
      // Descreve o hardware, não a pessoa.
      aparelho: aparelhoAtual(),
    }).catch(() => undefined);
  } catch { /* o coletor jamais pode causar o que coleta */ }
}

/**
 * O login nativo (folha do Google ou da Apple) terminou sem sessão: relata o
 * motivo que o plugin ou o Supabase deram, inclusive quando parece que a
 * pessoa só cancelou.
 *
 * Existe desde 09/09/2026, por uma tela muda: a caixinha do Google abriu no
 * Android, a conta foi escolhida, a caixinha fechou e nada aconteceu. O plugin
 * tinha devolvido algo com "cancel", o app engoliu como escolha da pessoa, e
 * nenhum pedido chegou ao Supabase. Sem este relato, o único lugar onde o
 * motivo existia era o Logcat do aparelho, que ninguém tem à mão. O README do
 * plugin diz que "cancelado depois de escolher a conta" é o sintoma clássico
 * de pacote, SHA-1 ou client id não batendo; a mensagem que ele manda junto é
 * o que separa isso de um cancelamento de verdade.
 *
 * A mensagem do plugin não carrega dado da pessoa (nem e-mail, nem nome).
 */
export function relatarLoginNativo(provedor: "google" | "apple", motivo: string): void {
  // As MESMAS frases que o leitor usa (lib/alarmeDeErros.ts): a classificação
  // nasce na origem, e o leitor continua classificando pela frase as linhas
  // antigas, que não têm o tipo.
  const tipo = classeDoErro(motivo) === "desistencia" ? "desistencia" : "erro";
  reportar(tipo, `login nativo ${provedor}: ${motivo}`, undefined, `login nativo ${provedor}`);
}

/**
 * O registro de push não chegou ao servidor: relata o porquê.
 *
 * Existe desde 12/09/2026, por um silêncio: o dono desligou e ligou os avisos
 * no iPhone, nenhum token apareceu no banco, e o aparelho nem chamou
 * /api/push/registrar. lib/app/push.ts degradava em silêncio de propósito
 * (para embarcar antes das chaves), e de fora era impossível dizer se faltou
 * sessão, permissão do sistema, ou se a Apple recusou o registro. Sem dado da
 * pessoa: só o motivo.
 */
export function relatarPush(motivo: string): void {
  reportar("erro", `push: ${motivo}`, undefined, "push");
}

/**
 * O checkout da compra avulsa NÃO ABRIU no aparelho (30/12/2026).
 *
 * POR QUE ESTE RELATO EXISTE. Em 23/12 eu achei que `openExternal` engolia toda
 * falha, e consertei o retorno. O que o conserto NÃO resolveu é a medição: a
 * rota do servidor tinha funcionado, então nada caía em `app_erros` com origem
 * `checkout-avulsa`, e no retrato a pessoa que tocou e não conseguiu abrir ficava
 * IDÊNTICA a quem olhou o preço e desistiu. As duas pedem decisões opostas.
 *
 * O servidor não pode ver isto: a falha acontece depois da resposta dele, no
 * aparelho. Por isso o rastro nasce aqui, com origem PRÓPRIA
 * (`checkout-avulsa-aparelho`), para não se misturar com a falha da rota, que é
 * outra coisa e já tem a sua contagem.
 *
 * Sem dado da pessoa: só o produto e o motivo, como os outros relatos.
 */
export function relatarCheckoutNaoAbriu(produto: string, motivo = "openExternal devolveu falso"): void {
  reportar("erro", `checkout avulso nao abriu no aparelho: ${motivo}`, `produto ${produto}`, "checkout-avulsa-aparelho");
}

/**
 * A sessão anterior morreu em uso? Então relata, com o passo em que estava.
 *
 * Este é o único relato que nasce de uma AUSÊNCIA: ninguém viu o erro, porque
 * quando o app fecha o JavaScript vai junto. A migalha de lib/app/ultimoPasso.ts
 * é o que sobra, e é ela que diz em cima de qual passo o app desapareceu.
 *
 * Chamar na abertura, ANTES do primeiro `passo()` desta sessão, senão a
 * migalha nova apaga a antiga e o fechamento some.
 */
export function relatarFechamentoAnterior(): void {
  try {
    const f = fechamentoAnterior();
    if (!f) return;
    // SÓ NO APP DAS LOJAS, e a razão é que a premissa da migalha não vale na
    // web. Ela mede "o processo morreu enquanto a pessoa usava", e no app isso
    // é defeito. No navegador é rotina: fechar a aba, fechar o navegador,
    // deslizar ele para fora da lista de recentes. Nenhum desses deixa o
    // JavaScript rodar, e todos deixam a migalha quente.
    //
    // Medido em 07/09/2026: dos seis relatos que a migalha produziu desde que
    // subiu, SEIS eram da web e ZERO do Android, que é a plataforma que ela foi
    // construída para vigiar. Dois deles vieram depois do conserto do
    // `pagehide`, o que mostra que não era um buraco a tapar e sim a premissa
    // errada para aquela plataforma.
    //
    // O preço de calar na web é nenhum: nunca houve um relato de lá que fosse
    // o defeito. O ganho é a `app_erros` voltar a ser sinal, que é a tabela
    // onde o QA procura o crash do Android.
    if (!isNativeApp()) return;
    // A mensagem fica ESTÁVEL (sem os segundos) de propósito: é ela que agrupa
    // no "top" de /api/erros, e um número no meio faria cada fechamento virar
    // uma linha única, escondendo justamente a repetição que prova o defeito.
    // O tempo vai no campo do rastro.
    // O `como` entra no RASTRO, nunca na mensagem: a mensagem agrupa no top de
    // /api/erros e precisa continuar estável (ver acima).
    reportar("fechou", `app fechou sozinho em: ${f.nome}`, `${f.segundos}s depois do passo (${f.como})`, f.nome);
  } catch {
    /* o coletor jamais pode causar o que coleta */
  }
}

/**
 * A tela quebrou e o AppBoundary segurou.
 *
 * ESTE É O ERRO QUE MAIS IMPORTA E O ÚNICO QUE NÃO CHEGAVA AQUI. Erro dentro
 * do render é capturado pelo boundary, e boundary que captura NÃO deixa o erro
 * chegar no `window.onerror`: para o navegador não houve erro nenhum. Então a
 * pessoa via "Algo travou por aqui" e a `app_erros` não ganhava uma linha.
 *
 * Descoberto em 04/09/2026 investigando por que a web tinha 16 onboardings
 * começados e nenhum terminado. A resposta "não há erro registrado" tinha sido
 * usada como prova de que o problema era de produto, e ela não provava nada:
 * ninguém estava olhando.
 */
export function relatarQuebraDeTela(erro: unknown, componente?: string): void {
  const e = erro as { message?: string; stack?: string } | undefined;
  reportar("erro", `tela quebrou: ${e?.message ?? String(erro ?? "sem motivo")}`, e?.stack, componente);
}

/** Liga os ouvintes globais de erro. Chamar uma vez, na montagem do app. */
export function vigiarErros(): void {
  if (ligado || typeof window === "undefined") return;
  ligado = true;
  window.addEventListener("error", (e) => {
    const err = (e as ErrorEvent).error as { stack?: string } | undefined;
    const onde = (e as ErrorEvent).filename ? `${(e as ErrorEvent).filename}:${(e as ErrorEvent).lineno}` : undefined;
    reportar("erro", (e as ErrorEvent).message ?? "erro sem mensagem", err?.stack, onde);
  });
  window.addEventListener("unhandledrejection", (e) => {
    const r = (e as PromiseRejectionEvent).reason as { message?: string; stack?: string } | undefined;
    reportar("promessa", r?.message ?? String((e as PromiseRejectionEvent).reason ?? "rejeição sem motivo"), r?.stack);
  });
}
