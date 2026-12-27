// O que pode ser dividido por o quê, no funil.
//
// POR QUE ISTO EXISTE (01/09/2026): o relatório do Diretor publicou a tabela
// 17 → 8 → 2 → 2 → 2 como se fosse um funil, e as taxas entre esses degraus
// não significavam nada. Não por erro de conta: por erro de UNIDADE. Os
// eventos do funil não são todos da mesma natureza, e dividir um pelo outro
// mistura coisas que não se dividem.
//
// AS TRÊS NATUREZAS, e a regra que sai de cada uma:
//
//   sessao  → dispara uma vez por sessão, para QUEM ESTIVER LÁ.
//             `abriu_app`, `viu_paywall`, `abriu_trilha`.
//             Contar pessoas distintas numa janela responde "quantos fizeram
//             isso na janela". Dois eventos de sessão se comparam entre si.
//
//   ato     → dispara no INSTANTE em que a coisa acontece, e nunca mais.
//             `cadastro`, `cadastrou_carro`, `iniciou_checkout`, `assinou`.
//             Contar numa janela responde "quantos fizeram isso PELA PRIMEIRA
//             VEZ na janela". Quem já tinha carro cadastrado antes é invisível
//             aqui, para sempre, e isso não é defeito: é o que um ato é.
//
//   tecnico → mede a nossa própria medição, não o comportamento de ninguém.
//             `atribuicao`. Nunca é degrau de funil.
//
// O ERRO CONCRETO QUE ISSO PEGA: dividir `cadastrou_carro` (ato) por
// `abriu_app` (sessão) dá "taxa de ativação". Mas o de cima conta só quem
// cadastrou carro DENTRO da janela, e o de baixo conta TODO MUNDO que abriu,
// inclusive quem cadastrou o carro em julho. É um fluxo de novatos dividido
// por um estoque de todos. O número existe, é calculável, e não quer dizer
// nada.
//
// PARA "QUANTOS TÊM CARRO" existe resposta certa e ela não está aqui: está na
// view `estado_da_base`, que conta ESTADO (quantas contas têm carro hoje),
// não ato. Estado se confere uma a uma; ato, não.
//
// Puro de propósito: sem Supabase, sem rede, conferível por
// scripts/verifica-funil.ts sem subir nada.

export type EventoFunil =
  | "abriu_app"
  | "cadastro"
  | "viu_paywall"
  | "iniciou_checkout"
  | "tentou_assinar"
  | "abriu_trilha"
  | "cadastrou_carro"
  | "comecou_onboarding"
  | "terminou_onboarding"
  | "abriu_cadastro_de_carro"
  | "convite_aviso"
  | "aceitou_convite_aviso"
  | "permissao_aviso_concedida"
  | "permissao_aviso_negada"
  | "viu_aula"
  | "consultou_sintoma"
  | "perguntou_biela"
  | "registrou_servico"
  | "analisou_orcamento"
  | "registrou_abastecimento"
  | "lancou_ganho"
  | "assinou"
  | "renovou"
  | "cancelou"
  | "expirou"
  | "clicou_baixar"
  | "clicou_consultoria"
  // A fila de atalhos do Início (06/10/2026): `origem` leva o nome do atalho.
  | "clicou_atalho"
  // A compra avulsa pelo Stripe (09/11/2026): a folha vista na parede da
  // Biela, o toque num formato (`origem` = produto) e a compra paga, que
  // chega pelo servidor. Ver lib/avulsa/direito.ts.
  | "viu_avulsa"
  | "tentou_avulsa"
  | "comprou_avulsa"
  // O teste de demanda do seguro (16/11/2026, plano de receita): o toque em
  // "Cotar meu seguro" e o "sim, me avise" de quem leu que a parceria está
  // sendo fechada. `origem` = onde estava o botão. `viu_seguro` é o
  // denominador: sem ele, "quantos tocaram" não vira taxa.
  | "viu_seguro"
  | "tocou_seguro"
  | "quer_seguro"
  // A tela do quiz abriu (08/10/2026): `origem` diz se caiu na pergunta ou no
  // "você já respondeu hoje". Nasceu com o conserto do quiz do dia 1.
  | "abriu_quiz"
  // Os desfechos que faltavam (17/10/2026). Ver lib/app/funil.ts.
  | "recusou_convite_aviso"
  | "convite_conta"
  | "aceitou_convite_conta"
  | "recusou_convite_conta"
  | "desistiu_da_compra"
  | "erro_na_compra"
  | "abriu_quiz_saude"
  | "completou_quiz_saude"
  | "informou_km"
  // A data salva e a volta por um aviso (26/12/2026). Ver lib/app/funil.ts.
  | "salvou_data"
  | "abriu_por_aviso"
  // A folha de pedir nota (27/12/2026). Ver lib/app/funil.ts.
  | "pediu_nota"
  | "respondeu_nota"
  | "tocou_avaliar_na_loja"
  | "atribuicao";

export type Natureza = "sessao" | "ato" | "tecnico";

/**
 * O ESPAÇO DE IDENTIDADE em que cada evento nasce.
 *
 * POR QUE ISTO ENTROU (05/09/2026). A natureza sozinha não bastava, e o
 * buraco custou uma tarde: o dono cobrou "cada hora você me traz um resultado
 * do funil", e ele estava certo. A régua oficial é `public.identidade`, que
 * usa o `anon_id` do aparelho e só cai no `user_id` quando não há aparelho.
 * Isso é bom para deduplicar, e esconde uma armadilha: DOIS EVENTOS PODEM SER
 * CONTADOS EM ESPAÇOS DIFERENTES sem que a conta acuse nada.
 *
 * O caso real, medido em 05/09 com `funil_canonico`:
 *
 *   iniciou_checkout   3 pessoas    3 aparelhos    3 contas
 *   assinou            1 pessoa     0 aparelhos    1 conta
 *
 * `assinou` vem do webhook do Stripe, que não sabe de aparelho nenhum: a
 * identidade dele é o `user_id`. `iniciou_checkout` acontece no aparelho e a
 * identidade dele é o `anon_id`. Então quem assinou NUNCA aparece dentro de
 * quem iniciou: são duas listas de chaves diferentes que por acaso têm
 * tamanho. Dividir uma pela outra dá 33%, e esse 33% é ficção.
 *
 * A regra que sai disso: só se comparam eventos do MESMO espaço. Quando a
 * cadeia atravessa a fronteira (aparelho vira conta no login), o degrau não
 * vira taxa, vira motivo.
 */
export type Unidade = "aparelho" | "conta";

export const UNIDADE: Record<EventoFunil, Unidade> = {
  // Nascem no aparelho, antes ou depois do login. A identidade é o anon_id.
  abriu_app: "aparelho",
  viu_paywall: "aparelho",
  abriu_trilha: "aparelho",
  comecou_onboarding: "aparelho",
  terminou_onboarding: "aparelho",
  abriu_cadastro_de_carro: "aparelho",
  cadastrou_carro: "aparelho",
  cadastro: "aparelho",
  // O portão de permissão de aviso é do aparelho: a permissão é do sistema.
  convite_aviso: "aparelho",
  aceitou_convite_aviso: "aparelho",
  permissao_aviso_concedida: "aparelho",
  permissao_aviso_negada: "aparelho",
  // Valor consumado (12/09/2026): nasce no aparelho, com ou sem conta.
  viu_aula: "aparelho",
  consultou_sintoma: "aparelho",
  perguntou_biela: "aparelho",
  registrou_servico: "aparelho",
  analisou_orcamento: "aparelho",
  registrou_abastecimento: "aparelho",
  lancou_ganho: "aparelho",
  iniciou_checkout: "aparelho",
  tentou_assinar: "aparelho",
  clicou_baixar: "aparelho",
  clicou_consultoria: "aparelho",
  clicou_atalho: "aparelho",
  viu_avulsa: "aparelho",
  tentou_avulsa: "aparelho",
  // Gravado pelo servidor com a conta E o aparelho de quem foi ao Stripe: a
  // compra avulsa não exige conta.
  comprou_avulsa: "aparelho",
  viu_seguro: "aparelho",
  tocou_seguro: "aparelho",
  quer_seguro: "aparelho",
  abriu_quiz: "aparelho",
  recusou_convite_aviso: "aparelho",
  // A folha da conta só aparece para quem NÃO tem conta: é do aparelho por
  // definição, e o aceite vira conta no passo seguinte (`cadastro`).
  convite_conta: "aparelho",
  aceitou_convite_conta: "aparelho",
  recusou_convite_conta: "aparelho",
  desistiu_da_compra: "aparelho",
  erro_na_compra: "aparelho",
  abriu_quiz_saude: "aparelho",
  completou_quiz_saude: "aparelho",
  informou_km: "aparelho",
  salvou_data: "aparelho",
  abriu_por_aviso: "aparelho",
  pediu_nota: "aparelho",
  respondeu_nota: "aparelho",
  tocou_avaliar_na_loja: "aparelho",
  atribuicao: "aparelho",
  // Nascem no webhook da cobrança, que não tem aparelho. A identidade é o
  // user_id, e por isso eles não se comparam com nada da lista de cima.
  assinou: "conta",
  renovou: "conta",
  cancelou: "conta",
  expirou: "conta",
};

export const NATUREZA: Record<EventoFunil, Natureza> = {
  abriu_app: "sessao",
  viu_paywall: "sessao",
  abriu_trilha: "sessao",
  cadastro: "ato",
  cadastrou_carro: "ato",
  // Os três da primeira sessão são atos, e de propósito: eles disparam UMA
  // vez por aparelho (dedup em localStorage no app, índice único no banco).
  // Se fossem por sessão, a etapa só cresceria e a taxa viraria ficção.
  comecou_onboarding: "ato",
  terminou_onboarding: "ato",
  abriu_cadastro_de_carro: "ato",
  // O convite mostrado é de sessão (a tela pode aparecer de novo em outra
  // visita); aceitar e a resposta do sistema são atos.
  convite_aviso: "sessao",
  aceitou_convite_aviso: "ato",
  permissao_aviso_concedida: "ato",
  permissao_aviso_negada: "ato",
  // Valor consumado repete de propósito: a mesma pessoa vê dez aulas e
  // registra seis serviços. São de sessão, e "quantas pessoas" sai do
  // distinct do funil_canonico, nunca da contagem de eventos.
  viu_aula: "sessao",
  consultou_sintoma: "sessao",
  perguntou_biela: "sessao",
  registrou_servico: "sessao",
  analisou_orcamento: "sessao",
  registrou_abastecimento: "sessao",
  lancou_ganho: "sessao",
  iniciou_checkout: "ato",
  // DE SESSÃO, e não ato, porque a razão que ele existe para permitir é
  // `viu_paywall` → `tentou_assinar`, e `viu_paywall` é de sessão. Comparar um
  // ato com uma sessão é justamente o erro que o comentário do topo deste
  // arquivo descreve: fluxo de novatos dividido por estoque de todos.
  //
  // E ele NÃO é um ato de verdade: tocar em assinar sem ter conta é coisa que
  // a mesma pessoa faz de novo amanhã, diferente de `cadastro`, que acontece
  // uma vez na vida. Quem emite passa `umaVez` com chave própria, então ele
  // sai no máximo uma vez por sessão, igual ao `viu_paywall`.
  tentou_assinar: "sessao",
  assinou: "ato",
  renovou: "ato",
  cancelou: "ato",
  expirou: "ato",
  clicou_baixar: "sessao",
  clicou_consultoria: "sessao",
  // Repete de propósito: a mesma pessoa abastece três vezes na semana. Quem
  // lê conta por atalho, no `origem`, e "quantas pessoas" sai do distinct.
  clicou_atalho: "sessao",
  // A parede aparece uma vez por sessão; o toque e a compra repetem (a mesma
  // pessoa compra outro pacote na semana seguinte).
  viu_avulsa: "sessao",
  tentou_avulsa: "sessao",
  comprou_avulsa: "ato",
  // O toque repete (a pessoa abre a folha e fecha); o "me avise" é uma vez.
  viu_seguro: "sessao",
  tocou_seguro: "sessao",
  quer_seguro: "ato",
  // Uma por dia por pessoa, no máximo, e repete amanhã: é sessão. Quem lê
  // separa pelo `origem` (pergunta ou ja-respondeu).
  abriu_quiz: "sessao",
  // O convite e a recusa podem voltar em outra sessão; o aceite é ato, como o
  // do aviso. Desistir e errar na loja repetem a cada tentativa.
  recusou_convite_aviso: "sessao",
  convite_conta: "sessao",
  aceitou_convite_conta: "ato",
  recusou_convite_conta: "sessao",
  desistiu_da_compra: "sessao",
  erro_na_compra: "sessao",
  // Abrir a folha do quiz se repete a cada visita; terminar e dar o km são atos.
  abriu_quiz_saude: "sessao",
  completou_quiz_saude: "ato",
  informou_km: "ato",
  // Repetem: são quatro datas por carro, todo ano, e um toque por aviso.
  salvou_data: "sessao",
  abriu_por_aviso: "sessao",
  // A folha volta depois de 30 a 180 dias; responder e ir à loja são atos.
  pediu_nota: "sessao",
  respondeu_nota: "ato",
  tocou_avaliar_na_loja: "ato",
  atribuicao: "tecnico",
};

/**
 * Desde quando cada evento é MENSURÁVEL, ou seja, desde quando o código que o
 * dispara está no ar. Declarado à mão de propósito: é uma afirmação sobre o
 * mundo, e alguém tem que assinar embaixo.
 *
 * A conferência `conferir:funil` audita esta tabela contra o banco: se
 * existir evento gravado ANTES da data declarada, a declaração está errada e
 * a conferência reprova. O banco não pode declarar sozinho, porque "primeiro
 * evento visto" não é "passou a ser mensurável": um evento pode ficar semanas
 * no ar sem ninguém disparar.
 */
export const MEDIDO_DESDE: Record<EventoFunil, string> = {
  abriu_app: "2026-08-22",
  cadastro: "2026-08-22",
  viu_paywall: "2026-08-22",
  iniciou_checkout: "2026-08-22",
  tentou_assinar: "2026-09-18",
  abriu_trilha: "2026-08-23",
  cadastrou_carro: "2026-08-23",
  assinou: "2026-08-22",
  renovou: "2026-08-22",
  cancelou: "2026-08-22",
  expirou: "2026-08-22",
  atribuicao: "2026-08-30",
  clicou_baixar: "2026-09-19",
  clicou_consultoria: "2026-09-19",
  // A fila de atalhos do Início: no ar na web em 06/10; nas lojas, com a 3.1.
  clicou_atalho: "2026-10-06",
  // A compra avulsa: servidor em 09/11; a folha só nas lojas com a 3.4.
  viu_avulsa: "2026-11-09",
  tentou_avulsa: "2026-11-09",
  comprou_avulsa: "2026-11-09",
  // O teste do seguro: na web em 16/11; nas lojas, com a 3.6.
  viu_seguro: "2026-11-16",
  tocou_seguro: "2026-11-16",
  quer_seguro: "2026-11-16",
  // A tela do quiz: na web em 08/10; nas lojas, com a 3.2.
  abriu_quiz: "2026-10-08",
  // Os desfechos: no ar na web em 17/10; nas lojas, com a 3.2.
  recusou_convite_aviso: "2026-10-17",
  convite_conta: "2026-10-17",
  aceitou_convite_conta: "2026-10-17",
  recusou_convite_conta: "2026-10-17",
  desistiu_da_compra: "2026-10-17",
  erro_na_compra: "2026-10-17",
  // O quiz de saúde e o km: no ar na web em 22/10; nas lojas, com a 3.3.
  abriu_quiz_saude: "2026-10-22",
  completou_quiz_saude: "2026-10-22",
  informou_km: "2026-10-22",
  // No ar na web em 27/12, no mesmo dia em que o banco passou a aceitar os
  // dois. Nas lojas, só com a 3.7; `abriu_por_aviso` só existe em aparelho.
  salvou_data: "2026-12-27",
  abriu_por_aviso: "2026-12-27",
  // ACERTAR NO DIA EM QUE FOR AO AR: a data vale a partir da migração
  // funil_eventos_pedido_de_nota. Nas lojas, só com a 3.7.
  pediu_nota: "2026-12-28",
  respondeu_nota: "2026-12-28",
  tocou_avaliar_na_loja: "2026-12-28",
  // Vão no ar com a 1.6. Até a versão chegar aos aparelhos, a cadeia da
  // primeira sessão fica sem medição, e o funil DIZ isso em vez de mostrar
  // zero. Quando a 1.6 estiver publicada, esta data continua valendo: ela
  // marca quando o instrumento passou a existir, não quando alguém o usou.
  comecou_onboarding: "2026-09-01",
  terminou_onboarding: "2026-09-01",
  abriu_cadastro_de_carro: "2026-09-01",
  // Vão no ar com a 2.4. Mesma regra da 1.6: a data marca quando o
  // instrumento passou a existir, não quando alguém o usou.
  convite_aviso: "2026-09-11",
  aceitou_convite_aviso: "2026-09-11",
  permissao_aviso_concedida: "2026-09-11",
  permissao_aviso_negada: "2026-09-11",
  // Valor consumado: no ar na web em 12/09; nas lojas, com a 2.5.
  viu_aula: "2026-09-12",
  consultou_sintoma: "2026-09-12",
  // A Biela como porta de entrada (28/09/2026): no ar na web hoje; nas
  // lojas, com a 2.9.
  perguntou_biela: "2026-09-28",
  registrou_servico: "2026-09-12",
  // Orçamento por foto: no ar na web em 13/09; nas lojas, com a 2.6.
  analisou_orcamento: "2026-09-13",
  registrou_abastecimento: "2026-09-13",
  lancou_ganho: "2026-09-13",
};

/**
 * Eventos com uma trava a mais, além da natureza. Aqui a contagem é
 * estruturalmente incompleta e nenhuma janela conserta.
 */
export type Plataforma = "android" | "ios" | "web";

/**
 * Onde um evento CONSEGUE acontecer. Ausente = em todas.
 *
 * POR QUE ISTO EXISTE (28/09/2026), e o motivo é que três instrumentos
 * diferentes erraram do mesmo jeito em três dias seguidos:
 *
 *   26/09  a anomalia do quiz gritava "28 no Android contra 2 no iPhone",
 *          que com denominador vira 24,1% contra 14,3% sobre 116 respostas
 *          e 14, ou seja, o tamanho das plataformas e não o comportamento;
 *   28/09  o Vigia alertou "22 erros em 7 dias" com 11 sendo DOIS aparelhos
 *          em loop, num dia com 50 aparelhos ativos;
 *   28/09  o relatório do Diretor disse "28 de ~367 veem o convite de
 *          aviso", e 337 daqueles 367 estavam na WEB, onde o convite NÃO
 *          PODE existir: `podeConvidar()` começa com `notificacoesDisponiveis()`,
 *          que é `isNativeApp() && nativePlatform() !== null`.
 *
 * Nenhum dos três foi descuido de quem escreveu. Foi a régua que permitiu, e
 * por isso o conserto é aqui e não em cada leitor. **Dividir um evento preso a
 * uma plataforma por um denominador que inclui as outras é sempre ficção.**
 *
 * Tirando a web daquele denominador: 47 de 446 aparelhos nativos, 10,5%. E o
 * achado que estava escondido no meio é a diferença entre as duas lojas, 27,6%
 * no iPhone contra 9,4% no Android.
 *
 * A LISTA SÓ CARREGA FATO PERMANENTE DE PLATAFORMA, e essa fronteira é o que
 * impede o arquivo de apodrecer. Notificação não existe em navegador e não vai
 * passar a existir para nós; `clicou_baixar` mora em `components/site/`, que a
 * loja não serve. Já "o Android não vende" é CONFIGURAÇÃO (a ausência da chave
 * do RevenueCat no build), muda no dia em que a chave entrar, e por isso está
 * na ressalva de `viu_paywall`, em prosa, e não aqui.
 *
 * Conferida contra o banco em 28/09: os eventos de aviso e `atribuicao` têm
 * ZERO registro em web desde sempre; `clicou_baixar` tem 108 em web e zero nas
 * duas lojas.
 */
export const SO_NA_PLATAFORMA: Partial<Record<EventoFunil, Plataforma[]>> = {
  // `podeConvidar` para em `notificacoesDisponiveis()` no navegador.
  convite_aviso: ["android", "ios"],
  aceitou_convite_aviso: ["android", "ios"],
  permissao_aviso_concedida: ["android", "ios"],
  permissao_aviso_negada: ["android", "ios"],
  recusou_convite_aviso: ["android", "ios"],
  // Aviso no aparelho só existe no app das lojas.
  abriu_por_aviso: ["android", "ios"],
  // A folha de compra da loja só existe no app; na web quem cobra é o Stripe,
  // com a página dele.
  desistiu_da_compra: ["android", "ios"],
  erro_na_compra: ["android", "ios"],
  // A AppsFlyer é plugin nativo: `iniciarAtribuicao` não faz nada na web.
  atribuicao: ["android", "ios"],
  // Moram em components/site e components/sections, que são páginas do site.
  clicou_baixar: ["web"],
  clicou_consultoria: ["web"],
};

/** As plataformas em que este evento pode acontecer (todas, se não houver trava). */
export function plataformasDe(e: EventoFunil): Plataforma[] {
  return SO_NA_PLATAFORMA[e] ?? ["android", "ios", "web"];
}

/**
 * O denominador honesto para uma taxa entre dois eventos.
 *
 * Devolve as plataformas em que os DOIS podem acontecer. Contar o de baixo
 * fora disso infla o denominador com gente que nunca teve como aparecer em
 * cima, e o resultado é um número que parece medida e não é.
 */
export function plataformasDaTaxa(de: EventoFunil, para: EventoFunil): Plataforma[] {
  const a = plataformasDe(de);
  return plataformasDe(para).filter((p) => a.includes(p));
}

export const RESSALVAS: Partial<Record<EventoFunil, string>> = {
  // ESTA FRASE DIZIA O CONTRÁRIO ATÉ 02/10/2026, E ESTAVA ERRADA.
  //
  // O que estava escrito: "no Android o paywall APARECE e não tem botão de
  // compra (modo leitor, sem a chave do RevenueCat no build)". Eu escrevi isso
  // em 28/09 e repeti em três lugares, inclusive na linha do paywall no
  // retrato diário, onde virou a explicação oficial do `iniciou_checkout` zero.
  //
  // O QUE OS DADOS DIZEM: o Android tem `iniciou_checkout` com origem
  // `loja-monthly` e `loja-annual` desde 23/09, nas versões 2.7 e 2.8. Esse
  // evento é emitido DEPOIS do `if (!pkg) return` do `buyNative`
  // (components/app/screens/Subscribe.tsx), e `pkg` só existe quando o plugin
  // configurou com chave. Ou seja: a chave está no build desde a 2.7, o botão
  // existe, e em 25/09 uma compra de Play foi concluída de verdade.
  //
  // A LIÇÃO, e é a mesma da semana de 28/09 com o sinal trocado: ressalva é
  // afirmação sobre o mundo e envelhece como qualquer outra. Esta nasceu certa
  // (o Android foi modo leitor por semanas), ninguém avisou que tinha caído, e
  // ela passou a EXPLICAR um zero que já não existia. Ressalva sem data de
  // validade nem dono vira a mentira mais difícil de achar, porque todo mundo
  // a repete achando que está sendo cuidadoso.
  viu_paywall:
    "a maior parte das exibições vem do Android. O Android VENDE desde a 2.7 (há `iniciou_checkout` de loja desde 23/09 e uma compra concluída em 25/09), então o denominador não é mais estrutural; o que ainda não bate é a venda de loja chegar ao banco, conferido em vendas.lojaConferida",
};

/**
 * Eventos cuja contagem NÃO deve sair do evento, porque existe uma tabela que
 * já guarda o fato melhor.
 *
 * A regra, e ela vale para além do funil: quando existe uma tabela com o fato
 * gravado, contar a tabela ganha do evento. Evento é para o que não deixa
 * rastro em lugar nenhum.
 *
 * O caso que criou a regra (01/09/2026): o evento `cadastro` só dispara para
 * conta criada há menos de 7 dias. É uma trava deliberada e bem pensada, mas
 * ela deixa um buraco que NENHUM build conserta: a conta criada em 08/08
 * continua velha demais para o evento disparar, hoje e sempre. O evento
 * contava 1 cadastro na janela; `auth.users` contava 2, e 7 no total. O
 * evento continua existindo porque carrega o que a tabela não sabe:
 * plataforma e a UTM da campanha.
 */
export const FONTE_MELHOR: Partial<Record<EventoFunil, string>> = {
  cadastro:
    "contado em auth.users (função contas_criadas_desde), não no evento: o evento só dispara para conta com menos de 7 dias e perde tudo que veio antes do instrumento",
  // ENTROU EM 05/09/2026, e a falta dele custou uma confusão na cara do dono.
  //
  // Eu publiquei uma tabela com "cadastrou_carro: 2" e, na mesma resposta,
  // "10 veículos cadastrados". Ele leu as duas linhas juntas e perguntou como
  // é que 2 vira 10. As duas estavam certas e respondiam perguntas diferentes:
  // 2 é quantos aparelhos cadastraram carro DESDE 03/09, e 10 é quantos
  // veículos as 7 contas TÊM hoje, somados desde que o app existe.
  //
  // A regra já estava escrita em prosa no topo deste arquivo e em
  // supabase/estado_da_base.sql. O que faltava era ela viajar GRUDADA no
  // degrau, como a do cadastro já viajava. Prosa não acompanha a tabela que
  // alguém cola numa resposta; ressalva acompanha.
  cadastrou_carro:
    "isto é ATO, e conta só quem cadastrou DENTRO da janela. Para quantos TÊM carro hoje, some as contas em estado_da_base: o ato não enxerga quem cadastrou antes do instrumento (23/08/2026) nem quem usa como convidado, sem conta",
};

export type Comparacao =
  | { ok: true }
  | { ok: false; motivo: string };

/**
 * Estes dois degraus podem virar uma taxa?
 *
 * A regra é uma só: só se comparam eventos da MESMA natureza. Não é preciosismo,
 * é o que impede o relatório de publicar fluxo dividido por estoque.
 */
export function podeComparar(de: EventoFunil, para: EventoFunil): Comparacao {
  const nDe = NATUREZA[de];
  const nPara = NATUREZA[para];
  if (nDe === "tecnico" || nPara === "tecnico") {
    return { ok: false, motivo: `${nDe === "tecnico" ? de : para} mede a nossa medição, não o comportamento de ninguém` };
  }
  if (nDe !== nPara) {
    const ato = nDe === "ato" ? de : para;
    const sessao = nDe === "sessao" ? de : para;
    return {
      ok: false,
      motivo: `${ato} é um ATO (conta quem fez na janela) e ${sessao} é de SESSÃO (conta todo mundo que passou). Dividir um pelo outro é fluxo sobre estoque`,
    };
  }
  // A PLATAFORMA (28/09/2026). Dividir um evento preso a uma plataforma por um
  // denominador que inclui as outras enche o de baixo com gente que nunca teve
  // como aparecer em cima. Foi assim que "28 de ~367 veem o convite" nasceu,
  // com 337 daqueles 367 na web, onde o convite não pode existir.
  //
  // Sem interseção nenhuma a taxa é impossível; com interseção parcial ela é
  // possível SÓ ali, e é isso que o motivo manda fazer.
  {
    const comuns = plataformasDaTaxa(de, para);
    if (comuns.length === 0) {
      return {
        ok: false,
        motivo: `${de} acontece em ${plataformasDe(de).join("/")} e ${para} em ${plataformasDe(para).join("/")}: não existe plataforma onde os dois possam acontecer, então não existe taxa`,
      };
    }
    // O QUE DECIDE É A DIFERENÇA ENTRE OS DOIS, e não a trava em si. Esta
    // distinção saiu de um defeito na primeira versão desta regra, pego pela
    // conferência antes de subir: ela recusava `aceitou_convite_aviso` contra
    // `permissao_aviso_concedida`, que são os DOIS nativos. Taxa entre dois
    // eventos presos às MESMAS plataformas é legítima: ela simplesmente vive
    // ali dentro, e o denominador não tem excesso nenhum.
    //
    // O que não pode é os conjuntos DIFERIREM, e nos dois sentidos: com o
    // de baixo mais largo, o denominador enche de quem não podia aparecer em
    // cima (foi o "28 de ~367" do relatório de 28/09); com o de cima mais
    // largo, o numerador conta gente que o denominador nunca viu, e a taxa
    // pode até passar de 100%.
    const pDe = plataformasDe(de);
    const pPara = plataformasDe(para);
    if (pDe.length !== pPara.length || !pDe.every((p) => pPara.includes(p))) {
      const largo = pDe.length > pPara.length ? de : para;
      return {
        ok: false,
        motivo: `${de} acontece em ${pDe.join("/")} e ${para} em ${pPara.join("/")}. Os dois lados não cobrem a mesma população, e a taxa só vale RECORTADA em ${comuns.join("/")}: fora dali ${largo} conta gente que o outro lado não tinha como ter`,
      };
    }
  }

  if (UNIDADE[de] !== UNIDADE[para]) {
    const aparelho = UNIDADE[de] === "aparelho" ? de : para;
    const conta = UNIDADE[de] === "conta" ? de : para;
    return {
      ok: false,
      motivo: `${aparelho} é contado por APARELHO (identidade = anon_id) e ${conta} por CONTA (identidade = user_id, porque vem do webhook e não tem aparelho). São duas listas de chaves diferentes: quem está numa nunca aparece dentro da outra, e a taxa entre elas é ficção`,
    };
  }
  return { ok: true };
}

/** A data a partir da qual TODOS estes eventos já eram mensuráveis. */
export function janelaValida(eventos: EventoFunil[]): string {
  return eventos
    .map((e) => MEDIDO_DESDE[e])
    .reduce((a, b) => (a > b ? a : b), "0000-00-00");
}

export type Janela = {
  /** O começo que vai ser realmente usado. */
  desde: string;
  /** Foi preciso encurtar? */
  encurtada: boolean;
  /** O que dizer a quem lê, ou null quando a janela pedida coube inteira. */
  aviso: string | null;
};

/**
 * A janela honesta para uma cadeia, encurtada quando preciso.
 *
 * RECUSAR SERIA HONESTO E INÚTIL. Pedir 28 dias hoje abre em 04/08, e os
 * eventos só existem desde 22/08: a taxa mediria calendário. Mas o dado de
 * 22/08 em diante é bom, e jogar fora o funil inteiro por causa dos dezoito
 * dias que não existem é trocar um número errado por nenhum número. Então a
 * janela encolhe até onde ela é verdadeira, e o encolhimento vem escrito.
 */
export function janelaDaCadeia(cadeia: EventoFunil[], desdePedido: string): Janela {
  const minimo = janelaValida(cadeia);
  if (desdePedido >= minimo) return { desde: desdePedido, encurtada: false, aviso: null };
  return {
    desde: minimo,
    encurtada: true,
    aviso: `janela encurtada de ${desdePedido} para ${minimo}: antes disso estes eventos ainda não eram medidos, e a série seria mais curta do que parece`,
  };
}

export type Degrau = {
  de: EventoFunil;
  para: EventoFunil;
  antes: number;
  depois: number;
  taxa: number | null;
  /** Quando null, diz POR QUE não dá para calcular. Nunca fica em silêncio. */
  motivo: string | null;
  /** A partir de quando esta comparação é honesta. */
  validoDesde: string;
  /** Ressalvas dos eventos envolvidos, mesmo quando a taxa saiu. */
  ressalvas: string[];
};

/**
 * Um degrau do funil, com a taxa OU o motivo de ela não existir.
 *
 * `desde` é o começo da janela que foi consultada. Se ela abre antes de os
 * dois eventos serem mensuráveis, a taxa não sai: o degrau de baixo teria
 * dias a mais de contagem que o de cima, e a divisão inventaria uma perda que
 * é só calendário.
 */
export function degrau(
  de: EventoFunil,
  para: EventoFunil,
  antes: number,
  depois: number,
  desde: string,
): Degrau {
  const validoDesde = janelaValida([de, para]);
  const ressalvas = [de, para]
    .flatMap((e) => [RESSALVAS[e], FONTE_MELHOR[e]])
    .filter((r): r is string => !!r);
  const base = { de, para, antes, depois, validoDesde, ressalvas };

  const comp = podeComparar(de, para);
  if (!comp.ok) return { ...base, taxa: null, motivo: comp.motivo };

  if (desde < validoDesde) {
    return {
      ...base,
      taxa: null,
      motivo: `a janela começa em ${desde}, mas os dois só são mensuráveis desde ${validoDesde}: a taxa mediria calendário, não comportamento`,
    };
  }
  if (antes <= 0) {
    return { ...base, taxa: null, motivo: "sem ninguém no degrau de cima: não existe taxa, e zero aqui é SEM MEDIÇÃO" };
  }
  return { ...base, taxa: Math.round((depois / antes) * 1000) / 10, motivo: null };
}

/**
 * A cadeia que o relatório publica. Repare no que ela NÃO é: uma fila única
 * de seis degraus. São dois trechos, porque no meio a natureza muda, e o
 * lugar certo de dizer isso é aqui, não numa nota de rodapé.
 */
export const CADEIA_SESSAO: EventoFunil[] = ["abriu_app", "viu_paywall"];

/**
 * A cadeia do ato, e ela ATRAVESSA UMA FRONTEIRA no último degrau.
 *
 * `cadastro` e `iniciou_checkout` acontecem no aparelho; `assinou` chega pelo
 * webhook da cobrança, que não sabe de aparelho nenhum. O último degrau
 * portanto não vira taxa, e isso é resultado, não falta: até 05/09/2026 ele
 * virava, e publicava uma conversão de checkout para assinatura que dividia
 * duas listas de chaves diferentes.
 *
 * Ele continua na cadeia de propósito. Tirar `assinou` daqui esconderia o
 * degrau; deixá-lo faz o relatório imprimir o MOTIVO no lugar do número, que
 * é a única saída honesta enquanto o evento não carregar o aparelho junto.
 */
export const CADEIA_ATO: EventoFunil[] = ["cadastro", "iniciou_checkout", "assinou"];

/**
 * A PRIMEIRA SESSÃO, que até 01/09/2026 era uma caixa preta.
 *
 * Entre "abriu o app" e "cadastrou o carro" não havia degrau nenhum: quem
 * abria e ia embora sumia sem dizer de onde. E os dois consertos possíveis são
 * opostos. Se as pessoas não CHEGAM ao formulário, o problema é de descoberta
 * e de motivo; se chegam e DESISTEM, o problema é o formulário. Escolher entre
 * os dois sem medir é chute caro, ainda mais com anúncio pago rodando.
 *
 * Todos atos, um por aparelho, então se comparam entre si. Repare que
 * `abriu_app` NÃO abre esta cadeia: ele é de sessão, e seria fluxo sobre
 * estoque de novo. Quem abre é `comecou_onboarding`, que marca o aparelho que
 * viu o app pela primeira vez.
 */
export const CADEIA_PRIMEIRA_SESSAO: EventoFunil[] = [
  "comecou_onboarding",
  "terminou_onboarding",
  "abriu_cadastro_de_carro",
  "cadastrou_carro",
];

/** Todos os degraus de uma cadeia, em ordem. */
export function degrausDaCadeia(
  cadeia: EventoFunil[],
  pessoasPorEvento: Map<EventoFunil, number>,
  desde: string,
): Degrau[] {
  return cadeia.slice(0, -1).map((de, i) => {
    const para = cadeia[i + 1];
    return degrau(de, para, pessoasPorEvento.get(de) ?? 0, pessoasPorEvento.get(para) ?? 0, desde);
  });
}
