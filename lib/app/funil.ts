"use client";

// Eventos de funil (fire-and-forget, nunca bloqueia a UI).
//
// Registra os passos de COMPORTAMENTO: abriu o app, criou conta, viu o
// paywall, iniciou uma compra. Os passos financeiros (assinou, cancelou…)
// nascem nos webhooks, não aqui — a rota recusa se o cliente tentar.
//
// anon_id: identidade anônima do aparelho, criada antes de qualquer login,
// para o funil ligar "abriu → cadastrou" na mesma pessoa. Não identifica
// ninguém fora do app.
import { apiPost } from "./apiBase";
import { APP_VERSION } from "./content";
import { isNativeApp, nativePlatform } from "./wrapper";
import { anonId } from "./anon";
import { variantesAtivas } from "./experimentos";
import { campanhaGuardada, capturaCampanha } from "./campanha";

export type EventoFunil =
  | "abriu_app"
  | "cadastro"
  | "viu_paywall"
  | "iniciou_checkout"
  // A TENTATIVA DE COMPRA DE QUEM NÃO TEM CONTA (18/09/2026, achado do CRO,
  // provado no navegador). `iniciou_checkout` nasce DEPOIS do portão de conta
  // nos seis caminhos do paywall, então ele nunca mediu "quis comprar": mediu
  // "quem já tinha conta começou a pagar". Como o paywall é contado por
  // aparelho e quase todo mundo que chega é convidado, o fundo do funil
  // parecia parado. Este evento é emitido NO portão, antes do desvio, e é o
  // que separa "viu e desistiu" de "quis e foi barrado pela conta".
  // E a volta (26/10/2026): quem passa pela conta e reencontra o paywall grava
  // um segundo `viu_paywall` com origem "pos-conta", fora da regra de um por
  // sessão (components/app/screens/Subscribe.tsx).
  | "tentou_assinar"
  // O CLIQUE NO LINK INTELIGENTE DE DOWNLOAD (19/09/2026). A loja não conta de
  // onde a pessoa veio, então clique de Instagram era invisível: a página
  // /baixar guarda a etiqueta, emite isto e só então manda para a loja certa.
  | "clicou_baixar"
  // O CLIQUE NA CONSULTORIA (19/09/2026). É a ÚNICA porta de "falar com gente"
  // do site inteiro, e ela era cega: o botão leva ao WhatsApp e não emitia
  // nada. Sem isso, "ninguém quer consultoria" e "ninguém acha o botão" são a
  // mesma cara no painel e levam a decisões opostas. Entrou quando o dono
  // perguntou se valia montar atendimento automático por voz: a resposta
  // honesta era que não dava para saber.
  | "clicou_consultoria"
  | "abriu_trilha"
  | "cadastrou_carro"
  // A PRIMEIRA SESSÃO, medida em 01/09/2026. Entre "abriu o app" e
  // "cadastrou o carro" não havia evento nenhum: quem abria e ia embora
  // sumia sem deixar em que tela. Com anúncio pago no ar, a pergunta passou a
  // valer dinheiro, e ela tem dois consertos opostos: ninguém ACHA o
  // formulário, ou acha e DESISTE no meio.
  | "comecou_onboarding"
  | "terminou_onboarding"
  | "abriu_cadastro_de_carro"
  // O PORTÃO DE PERMISSÃO DE AVISO, medido em 11/09/2026. Os cinco momentos
  // de recorrência da 2.4 dependem da mesma permissão do sistema, e até aqui
  // nada dizia se alguém a dava: o CRO apontou que as cinco máquinas podiam
  // estar mudas sem nada no retrato mudar de cor. `origem` carrega de onde
  // veio o pedido (quiz, calendario, carro, perfil, trilha).
  | "convite_aviso"
  | "aceitou_convite_aviso"
  | "permissao_aviso_concedida"
  | "permissao_aviso_negada"
  // VALOR CONSUMADO, medido em 12/09/2026. A revisão de retenção do CRO
  // encontrou 253 pessoas e 11 voltando, e nenhuma régua do que quem voltou
  // FEZ: abrir trilha não é ver aula, abrir a tela de sintomas não é
  // consultar um, e cadastrar carro não é registrar serviço. Sem estes três,
  // "primeiro valor" não tem medida e nenhuma aposta de retenção tem leitura.
  // `origem` carrega o id da aula ou do sintoma; no serviço, "com-valor" ou
  // "sem-valor" (o valor pago é o que alimenta a comparação de preço). Desde
  // 26/10/2026 o `viu_aula` leva no `detalhe` a PORTA por onde a aula abriu
  // (busca, sintoma, inicio...; a lista é `PortaDaAula` em nav.tsx).
  | "viu_aula"
  | "consultou_sintoma"
  // A pergunta feita ao Biela (28/09/2026). Ela vira degrau de funil porque
  // passou a ser a PRIMEIRA ação oferecida a quem não tem carro: sem ela,
  // "a Biela primeiro trouxe mais gente?" não tem como ser respondido.
  // `origem` diz de onde a pessoa chegou ao Biela.
  | "perguntou_biela"
  | "registrou_servico"
  // A análise de orçamento por foto (13/09/2026): é o wedge que os dois
  // projetos de R$ 10 milhões apontam, e a leitura dele é "quem analisou
  // volta e paga?". `origem` diz de onde a pessoa veio (checklist, servico,
  // biela). Só sai quando o modelo devolveu uma análise, legível ou não.
  | "analisou_orcamento"
  // O abastecimento (13/09/2026, caderno de gastos): o lançamento de rotina.
  // A régua nova de retenção é "pessoas com abastecimento em duas semanas
  // seguidas", e ela sai daqui. `origem` diz de onde veio (inicio, historico).
  | "registrou_abastecimento"
  // O dia de trabalho (13/09/2026, modo motorista de aplicativo): a leitura
  // da peça é "quem ligou o interruptor lança o dia em cinco dias de uma
  // semana?". O interruptor mora no estado da conta; o lançamento sai daqui.
  | "lancou_ganho"
  // A fila de atalhos do Início (06/10/2026): `origem` leva o nome do
  // atalho (abastecer, servico, revisoes, orcamento, dia). Nasceu junto com
  // a fila, como condição para ela entrar: fila sem leitura é decoração.
  | "clicou_atalho"
  // A compra avulsa (09/11/2026): a folha na parede da Biela e o toque num
  // formato (`origem` = produto). A compra paga é gravada pelo servidor.
  | "viu_avulsa"
  | "tentou_avulsa"
  // O teste de demanda do seguro (16/11/2026, plano de receita): o toque em
  // "Cotar meu seguro" e o "sim, me avise". `origem` = onde estava o botão.
  | "viu_seguro"
  | "tocou_seguro"
  | "quer_seguro"
  // A tela do quiz abriu (08/10/2026). `origem` é "pergunta" quando a
  // pergunta do dia foi oferecida e "ja-respondeu" quando a tela disse que a
  // pessoa já respondeu hoje. Nasceu com o conserto do quiz do dia 1 (QA,
  // 07/10): sem ele não dava para saber quantos batiam no muro.
  | "abriu_quiz"
  // OS DESFECHOS QUE FALTAVAM (17/10/2026). Três portões gravavam só o sim:
  // o convite de aviso (de 93 convites no calendário, 78 sem rastro nenhum), a
  // folha "Salve sua garagem" (uns 100 aparelhos por semana com carro e sem
  // conta, e nenhum evento da folha) e a folha de compra da loja (16 toques em
  // assinar desde 15/09, 1 compra, e nenhuma desistência registrada). O
  // `detalhe` diz o como: 'botao' quando tocou no "não", 'saiu' quando a tela
  // foi embora sem resposta, e o código do erro na compra que falhou.
  | "recusou_convite_aviso"
  | "convite_conta"
  | "aceitou_convite_conta"
  | "recusou_convite_conta"
  | "desistiu_da_compra"
  | "erro_na_compra"
  // O QUIZ DE SAÚDE E O KM (22/10/2026), da varredura do QA de 21/10. A folha
  // do quiz não salva incompleto (é o que mantém honesto o "baseado no seu
  // quiz"), e por isso desistir no meio não deixava rastro: 322 de 401 carros
  // com zero respostas podiam ser quem nunca abriu ou quem abriu e saiu. Agora
  // `abriu_quiz_saude` menos `completou_quiz_saude`, por aparelho, separa os
  // dois. `informou_km` mede a ressalva do km estimado: a tela de saúde passou
  // a pedir o odômetro ali mesmo, e só o evento diz se alguém responde.
  | "abriu_quiz_saude"
  | "completou_quiz_saude"
  | "informou_km"
  // A DATA SALVA E A VOLTA PELO AVISO (26/12/2026), da revisão dos dados.
  // `salvou_data`: alguém guarda o IPVA? 90 de 1.417 carros tinham a data, e
  // não dava para saber quando nem por qual caminho. `origem` é o tipo (ipva,
  // licenciamento, seguro, cnh) e `detalhe` diz se veio pronta do final da
  // placa ("sugerida") ou foi "digitada". Nunca a data nem o valor.
  // `abriu_por_aviso`: algum lembrete traz gente de volta? `origem` é o nome do
  // aviso (ipva-7, quiz, revisao; lib/app/avisoTocado.ts) e `detalhe`,
  // "lembrete" (do aparelho) ou "push" (do servidor).
  | "salvou_data"
  | "abriu_por_aviso"
  // A FOLHA DE PEDIR NOTA (27/12/2026, pedido do ASO de 15/12). A máquina que
  // existe para produzir avaliação de loja era a única sem rastro: 1.922
  // instalações entre 01/11 e 10/12, nenhuma avaliação nova em 30 dias, e não
  // dava para dizer se o pedido não aparece ou se ninguém toca em avaliar.
  // `origem` em pediu e respondeu é o momento que armou a folha
  // (primeiro-servico, tres-aulas-trilha, biela-util); em tocou, a loja.
  // `detalhe` em respondeu e tocou é a nota, "nota-1" a "nota-5". Nunca o texto.
  | "pediu_nota"
  | "respondeu_nota"
  | "tocou_avaliar_na_loja"
  // Único evento técnico da lista: o desfecho da subida do SDK de atribuição
  // (lib/app/atribuicao.ts). Ele não mede comportamento de ninguém, mede se a
  // nossa própria medição está viva no aparelho.
  | "atribuicao";

// QUEM É A PESSOA, sem cada chamada ter que lembrar de dizer (21/09/2026).
//
// O DEFEITO, medido no banco antes de consertar: dos 18 tipos de evento, só
// QUATRO carregavam `user_id`. `cadastro`, `iniciou_checkout` e `assinou`
// tinham 100%, `viu_paywall` tinha 51%, e os outros catorze tinham ZERO. Entre
// os zerados estão `abriu_app` (471 eventos), `comecou_onboarding` (526),
// `viu_aula`, `consultou_sintoma`, `registrou_servico`: ou seja, tudo que
// descreve alguém USANDO o app.
//
// A CONSEQUÊNCIA, que é o que dói: sem `user_id`, retenção é contada por
// ARMAZENAMENTO DE NAVEGADOR. Quem usou no site e depois instalou o app conta
// como duas chegadas, e a segunda parece alguém que nunca voltou. Com duas
// campanhas de instalação no ar desde 19/09, isso infla o denominador e derruba
// a taxa. A retenção real por pessoa é melhor que a medida, e ninguém sabe
// quanto.
//
// POR QUE ACONTECEU, e é o tipo de coisa que nenhuma revisão pega: a assinatura
// de `funil()` aceita `userId` como OPÇÃO. Quem escreveu `cadastro` e
// `iniciou_checkout` tinha o usuário na mão e passou; quem escreveu `viu_aula`
// não tinha, e não passar era silencioso e parecia certo. Oito das trinta
// chamadas passavam.
//
// O CONSERTO NÃO É PASSAR NAS TRINTA. Isso conserta hoje e volta a quebrar na
// chamada trinta e um. O funil passa a saber sozinho: o AuthProvider avisa aqui
// toda vez que a sessão muda, e cada evento pega daqui quando o chamador não
// disser nada. Chamada nova nasce certa sem o autor precisar saber que isto
// existe.
let usuarioDaSessao: string | null = null;

/** Chamado pelo AuthProvider a cada mudança de sessão. Sessão nula limpa. */
export function marcaUsuarioDoFunil(id: string | null): void {
  usuarioDaSessao = id;
}

// Dedup por sessão: reabrir a mesma tela no mesmo pageview não conta de novo.
const enviados = new Set<string>();

// Dedup por APARELHO, para os eventos que só fazem sentido uma vez na vida.
//
// `umaVez` guarda em memória e morre com a sessão, que é o certo para "viu o
// paywall nesta visita". Já "terminou o onboarding" acontece uma vez e ponto:
// contar de novo a cada abertura transformaria a etapa num número que só
// cresce, e a taxa da primeira sessão viraria ficção. Por isso estes gravam a
// marca no localStorage.
//
// Aparelho sem armazenamento cai de volta na dedup por sessão, e isso é
// aceitável: esses ids já não contam como gente (ver lib/app/anon.ts e a
// função public.identidade no banco). O piso de verdade é o índice único
// `funil_eventos_primeira_sessao_unica`, no banco.
const MARCA = "mq-funil-";
function jaFoiNesteAparelho(evento: string): boolean {
  try {
    return window.localStorage.getItem(MARCA + evento) === "1";
  } catch {
    return false;
  }
}
function marcaNesteAparelho(evento: string): void {
  try {
    window.localStorage.setItem(MARCA + evento, "1");
  } catch {
    /* sem armazenamento: a dedup de sessão já segurou o repetido do dia */
  }
}

// A chave de dedup é `evento:origem` por padrão, e isso é PROPOSITAL onde a
// origem faz parte do que está sendo contado (abriu_trilha conta uma vez por
// trilha, cadastrou_carro uma vez por tipo de cadastro). Onde a origem é só o
// contexto de ENTRADA da mesma tela, contar por origem infla a etapa: quem
// chega ao paywall pelo onboarding e volta a ele pela Biela vira duas pessoas
// na leitura do funil. Esses casos passam `chave` e deduplicam por evento.

// A etiqueta de campanha guardada no aparelho. É ela que liga anúncio a
// cadastro e a assinatura: sem UTM no evento, mídia paga vira chute.
//
// Quem guarda é lib/app/campanha.ts, montado no layout RAIZ desde 03/09/2026.
// Antes disso a captura vivia só na /landing, e clique pago que caísse na home
// ou direto no app perdia a campanha na chegada. Só existe na web (LP e app web
// dividem a mesma origem); no app da loja a atribuição de instalação é outro
// capítulo.
function utmGuardada(): Record<string, string> | null {
  // LÊ DA URL, e não só do armazenamento, e isso conserta um defeito medido em
  // 03/09/2026: o primeiro evento da visita saía SEM ETIQUETA.
  //
  // A captura mora no layout raiz e guarda a campanha num efeito. O `abriu_app`
  // sai de um efeito lá dentro do Shell. E no React o efeito do FILHO roda
  // antes do efeito do PAI, então na primeira visita a ordem real era: dispara
  // `abriu_app`, e só depois guarda a campanha. O evento que atribui a chegada
  // era justamente o único que saía sem ela.
  //
  // `capturaCampanha` resolve os dois casos de uma vez e é idempotente: se a
  // URL trouxer etiqueta, ela guarda e devolve; se não trouxer, devolve o que
  // já estava guardado. Assim a etiqueta não depende mais de quem roda primeiro,
  // que é uma garantia que a árvore de componentes não consegue dar.
  try {
    return capturaCampanha(window.location.search);
  } catch {
    return campanhaGuardada();
  }
}

export function funil(
  evento: EventoFunil,
  o?: { userId?: string | null; origem?: string; umaVez?: boolean; chave?: string; umaVezPorAparelho?: boolean; detalhe?: string },
): void {
  try {
    if (typeof window === "undefined") return;
    if (o?.umaVezPorAparelho) {
      if (jaFoiNesteAparelho(evento)) return;
      // A marca vai ANTES do envio, de propósito. Marcar só depois de
      // confirmar exigiria esperar a resposta, e este caminho é
      // fire-and-forget por decisão: métrica não pode segurar a tela. O risco
      // aceito é perder um evento quando a rede cai na hora exata; o risco
      // recusado é contar a mesma pessoa toda semana e achar que a etapa
      // cresceu.
      marcaNesteAparelho(evento);
    }
    if (o?.umaVez) {
      const k = o?.chave ?? `${evento}:${o?.origem ?? ""}`;
      if (enviados.has(k)) return;
      enviados.add(k);
    }
    void apiPost("/api/funil", {
      evento,
      anonId: anonId(),
      // O que o chamador disser ganha; o `undefined` de quem não disse nada cai
      // na sessão. `null` explícito continua sendo "não identifique", que é o
      // que o `clicou_baixar` da página pública precisa.
      userId: o?.userId !== undefined ? o.userId : usuarioDaSessao,
      plataforma: isNativeApp() ? nativePlatform() ?? "nativo" : "web",
      versao: APP_VERSION,
      origem: o?.origem ?? null,
      detalhe: o?.detalhe ?? null,
      utm: utmGuardada(),
      // Os testes A/B que esta pessoa está vendo: é o carimbo que permite
      // ler conversão por variante (view experimentos_resultados).
      exp: variantesAtivas(),
    }).catch(() => undefined);
  } catch {
    // métricas nunca podem quebrar o app
  }
}
