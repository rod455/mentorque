// A compra avulsa: o que cada produto libera, quem paga cada pergunta, e as
// portas do servidor que não podem vazar.
//
// POR QUE (09/11/2026). O dono decidiu os formatos e os preços em 05/11 e, em
// 08/11, que no Android a compra passa pelo Stripe, fora do app. Um defeito
// aqui não aparece como tela quebrada: aparece como pergunta de graça para
// todo mundo, como crédito comido de quem pagou, ou como um pacote de R$ 1,90
// virando Premium.
//
// Rode com: npm run conferir:avulsa
import { readFileSync } from "node:fs";
import {
  cabemAinda, creditosRestantes, ehProdutoAvulso, oQueACompraLibera, PRODUTOS, quemPagaAPergunta,
  SALDO_VAZIO, TETO_DO_PASSE_POR_DIA, type Saldo,
} from "../lib/avulsa/direito.ts";
import { anonSeguro, filtroDeDono, sessaoAvulsaPaga } from "../lib/avulsa/servidor.ts";
import { voltaDaCompra } from "../lib/app/voltaDaCompra.ts";
import { fraseDaVendaAvulsa } from "../lib/avulsa/leitura.ts";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}
const semComentarios = (f: string) => f.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
const leia = (caminho: string) => semComentarios(readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8"));

console.log("Compra avulsa: produtos, quem paga a pergunta e as portas do servidor.");

// ── os produtos, com os preços do dono (05/11) ─────────────────────────────
{
  conferir("pacote de 2 por R$ 1,90", PRODUTOS.pacote_2.centavos === 190 && PRODUTOS.pacote_2.perguntas === 2);
  conferir("pacote de 10 por R$ 4,90", PRODUTOS.pacote_10.centavos === 490 && PRODUTOS.pacote_10.perguntas === 10);
  conferir("passe de 7 dias por R$ 9,90", PRODUTOS.passe_7d.centavos === 990 && PRODUTOS.passe_7d.dias === 7 && PRODUTOS.passe_7d.perguntas === null);
  conferir("teto de uso justo do passe: 30 por dia", TETO_DO_PASSE_POR_DIA === 30);
  conferir("produto inventado não passa", !ehProdutoAvulso("premium") && !ehProdutoAvulso("toString") && ehProdutoAvulso("pacote_2"));
  const pago = new Date("2026-11-09T12:00:00Z");
  const passe = oQueACompraLibera("passe_7d", pago);
  conferir("o passe vale 7 dias a partir do pagamento", passe.passeAte?.toISOString() === "2026-11-16T12:00:00.000Z" && passe.perguntas === null, String(passe.passeAte?.toISOString()));
  const pacote = oQueACompraLibera("pacote_10", pago);
  conferir("o pacote não dá passe", pacote.passeAte === null && pacote.perguntas === 10);
}

// ── quem paga a pergunta ───────────────────────────────────────────────────
{
  const agora = new Date("2026-11-09T12:00:00Z");
  const base = { premium: false, gratisFeitasNoMes: 0, limiteGratis: 1, saldo: SALDO_VAZIO, agora };
  const comCredito: Saldo = { ...SALDO_VAZIO, creditosComprados: 2, creditosUsados: 0 };
  const comPasse: Saldo = { ...SALDO_VAZIO, passeAte: new Date("2026-11-10T00:00:00Z") };
  const passeVencido: Saldo = { ...SALDO_VAZIO, passeAte: new Date("2026-11-09T11:59:59Z") };

  const d1 = quemPagaAPergunta(base);
  conferir("sem nada comprado, a primeira do mês é grátis", d1.pode && d1.pagoCom === null);
  const d2 = quemPagaAPergunta({ ...base, gratisFeitasNoMes: 1 });
  conferir("sem nada comprado, a segunda é recusada", !d2.pode && d2.motivo === "limite");
  const d3 = quemPagaAPergunta({ ...base, saldo: comCredito });
  conferir("com crédito, a grátis do mês sai antes (o crédito não é comido)", d3.pode && d3.pagoCom === null);
  const d4 = quemPagaAPergunta({ ...base, gratisFeitasNoMes: 1, saldo: comCredito });
  conferir("grátis usada e crédito sobrando: paga com crédito", d4.pode && d4.pagoCom === "credito");
  const d5 = quemPagaAPergunta({ ...base, gratisFeitasNoMes: 1, saldo: { ...comCredito, creditosUsados: 2 } });
  conferir("crédito acabado: recusa", !d5.pode);
  const d6 = quemPagaAPergunta({ ...base, gratisFeitasNoMes: 1, saldo: comPasse });
  conferir("passe valendo: pode, pago com passe", d6.pode && d6.pagoCom === "passe");
  const d7 = quemPagaAPergunta({ ...base, gratisFeitasNoMes: 1, saldo: { ...comPasse, perguntasDoPasseHoje: 30 } });
  conferir("passe no teto do dia: recusa com motivo próprio", !d7.pode && d7.motivo === "teto_do_passe");
  const d8 = quemPagaAPergunta({ ...base, gratisFeitasNoMes: 1, saldo: passeVencido });
  conferir("passe vencido não vale", !d8.pode);
  const d9 = quemPagaAPergunta({ ...base, premium: true, gratisFeitasNoMes: 99, saldo: comCredito });
  conferir("Premium não gasta crédito", d9.pode && d9.pagoCom === null);

  conferir("o saldo diz quantas cabem: grátis + créditos", cabemAinda({ ...base, saldo: comCredito }) === 3);
  conferir("com passe, o saldo é nulo (sem teto a mostrar)", cabemAinda({ ...base, saldo: comPasse }) === null);
  conferir("crédito restante nunca negativo", creditosRestantes({ ...SALDO_VAZIO, creditosComprados: 1, creditosUsados: 5 }) === 0);
}

// ── as portas do servidor ──────────────────────────────────────────────────
{
  conferir("id de aparelho com vírgula ou parêntese não entra no filtro", anonSeguro("a,user_id.eq.x") === null && anonSeguro("abc)") === null);
  conferir("id de aparelho normal entra", anonSeguro("22222222-2222-4222-8222-222222222222") === "22222222-2222-4222-8222-222222222222");
  conferir("sem conta e sem aparelho, não há dono", filtroDeDono(null, null) === null);
  conferir("conta e aparelho entram juntos no filtro", filtroDeDono("00000000-0000-0000-0000-000000000000", "abc") === "user_id.eq.00000000-0000-0000-0000-000000000000,anon_id.eq.abc");
  const paga = { id: "cs_test_123456789", mode: "payment", payment_status: "paid", metadata: { tipo: "avulsa", produto: "pacote_2", anon_id: "abc" } };
  conferir("sessão avulsa paga é reconhecida", sessaoAvulsaPaga(paga));
  conferir("sessão não paga não grava", !sessaoAvulsaPaga({ ...paga, payment_status: "unpaid" }));
  conferir("assinatura não é compra avulsa", !sessaoAvulsaPaga({ ...paga, mode: "subscription" }));
  conferir("produto fora da lista não grava", !sessaoAvulsaPaga({ ...paga, metadata: { ...paga.metadata, produto: "premium" } }));

  const webhook = leia("app/api/stripe/webhook/route.ts");
  const i = webhook.indexOf('session.metadata?.tipo === "avulsa"');
  const j = webhook.indexOf("if (session.subscription)");
  conferir("o webhook separa a avulsa ANTES de tocar na assinatura", i > 0 && j > i);
  const ramo = i > 0 ? webhook.slice(i, j) : "";
  conferir("e o ramo avulso termina sem upsertSubscription", /break;/.test(ramo) && !/upsertSubscription/.test(ramo));
  conferir("e lança quando a compra paga não grava (o Stripe reenvia)", /throw new Error/.test(ramo));

  const biela = leia("app/api/biela/route.ts");
  conferir("a Biela consulta o direito antes de recusar", /quemPagaAPergunta\(/.test(biela) && /decisao \? !decisao\.pode : !podePerguntar/.test(biela));
  conferir("com a avulsa ligada, o grátis conta só a pergunta não paga", /avulsa \? q0\.is\("pago_com", null\) : q0/.test(biela));
  conferir("pago_com só vai no insert com a avulsa ligada (sem a coluna, o insert falharia)", /\.\.\.\(avulsa \? \{ pago_com: pagoCom \} : \{\}\)/.test(biela));
  conferir("a avulsa só liga quando a tabela existe", /avulsa = await avulsaPronta\(admin\)/.test(biela));

  const orc = leia("app/api/orcamento/route.ts");
  conferir("o passe libera o orçamento", /comPasse = passeValendo\(/.test(orc) && /if \(!premium && !comPasse\)/.test(orc));

  const confirmar = leia("app/api/avulsa/confirmar/route.ts");
  conferir("a confirmação só grava sessão DESTA pessoa", /daPessoa/.test(confirmar) && /if \(!daPessoa\) compra = "recusou"/.test(confirmar));
  const checkout = leia("app/api/avulsa/checkout/route.ts");
  conferir("o checkout é pagamento único em real", /mode: "payment"/.test(checkout) && /currency: "brl"/.test(checkout) && /unit_amount: p\.centavos/.test(checkout));
  conferir("o checkout marca a sessão como avulsa", /tipo: "avulsa"/.test(checkout));

  // ── CRÉDITO GASTO CONTINUA GASTO (varredura do QA, 21/11/2026) ────────────
  //
  // A compra era adotada pela conta e o CONSUMO não. A pergunta é gravada com
  // `anon_id: userId ? null : anonId`, um OU outro, então o que foi gasto sem
  // conta carrega só o id do aparelho; num aparelho novo o `lerSaldo` acha a
  // compra pela conta e não acha os gastos por ninguém, e eles voltam a existir.
  // Dez créditos comprados com quatro gastos viram dez de novo.
  //
  // Em teoria hoje: zero compras e zero linhas de consumo no banco em 21/11.
  // Por isso o conserto cabe agora, antes da primeira venda de verdade.
  const servidor = leia("lib/avulsa/servidor.ts");
  conferir(
    "a adoção leva o GASTO junto com a compra",
    /from\("biela_perguntas"\)[\s\S]{0,200}\.update\(\{ user_id: userId \}\)/.test(servidor),
    "adotar só a compra faz o crédito gasto voltar a existir no aparelho seguinte",
  );
  conferir(
    "e leva só o que foi PAGO, nunca a pergunta grátis",
    /\.not\("pago_com", "is", null\)/.test(servidor),
    "adotar a grátis é decisão de produto (hoje ela reseta ao criar conta), não conserto de contabilidade",
  );
  conferir(
    "e só mexe em linha órfã, do aparelho e sem conta",
    /from\("biela_perguntas"\)[\s\S]{0,200}\.eq\("anon_id", a\)[\s\S]{0,60}\.is\("user_id", null\)/.test(servidor),
    "sem os dois filtros a adoção puxaria pergunta de outra conta",
  );
}

// ── a volta do Stripe ──────────────────────────────────────────────────────
{
  const app = voltaDaCompra("?sessao=cs_live_abcdefghij&de=app");
  conferir("no app, volta pelo mentorque://compra com a sessão", app.tipo === "app" && app.url === "mentorque://compra?compra=cs_live_abcdefghij", app.url);
  const web = voltaDaCompra("?sessao=cs_live_abcdefghij&de=web");
  conferir("na web, volta para o /app com a sessão", web.tipo === "web" && web.url === "/app?ir=biela&compra=cs_live_abcdefghij", web.url);
  const torta = voltaDaCompra("?sessao=javascript:alert(1)&de=app");
  conferir("sessão sem forma de sessão do Stripe não passa", torta.url === "mentorque://compra", torta.url);
  const cancelou = voltaDaCompra("?cancelou=1&de=app");
  conferir("cancelado volta avisando", cancelou.cancelou && cancelou.url === "mentorque://compra?compra=cancelou", cancelou.url);
}

// ── o app (09/11/2026) ─────────────────────────────────────────────────────
{
  const folha = readFileSync(new URL("../components/app/CompraAvulsa.tsx", import.meta.url), "utf8");
  const reais = (c: number) => `R$ ${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")}`;
  for (const [id, p] of Object.entries(PRODUTOS)) {
    conferir(`o preço na tela de ${id} é o que o checkout cobra (${reais(p.centavos)})`, new RegExp(`${id}: "${reais(p.centavos).replace("$", "\\$")}"`).test(folha));
  }
  const cliente = leia("lib/app/compraAvulsa.ts");
  conferir("a folha não aparece no iPhone", /return nativePlatform\(\) !== "ios";/.test(cliente) && /if \(!disponivel\) return null;/.test(semComentarios(folha)));
  conferir("no app, o checkout abre FORA da WebView (aba do sistema)", /if \(isNativeApp\(\)\) \{[\s\S]{0,240}openExternal\(data\.url\)/.test(cliente) && !/window\.location[^;]*data\.url[^;]*;[\s\S]{0,40}isNativeApp/.test(cliente));

  // ── O "ABRIU" TEM DE SER VERDADE (varredura do QA, 23/12/2026) ────────────
  //
  // `abrirCheckout` devolvia `true` mesmo quando nada abria, porque
  // `openExternal` era `void` e engolia a falha: o `window.open` devolve `null`
  // em WebView bloqueada e ninguém olhava. Com isso a folha não mostrava o aviso
  // que ela já tem, a rota tinha funcionado (nenhum rastro em `app_erros`) e o
  // `tentou_avulsa` já havia saído no toque. A pessoa tocava, não abria nada,
  // não via nada, e no retrato isso fica idêntico a desinteresse: 19 toques
  // acumulados e zero compras até 23/12.
  //
  // NÃO está provado que é a causa daquele zero (não reproduzi em aparelho), e
  // é por isso que a conferência cobra o caminho honesto, não uma conclusão.
  //
  // E O CONSERTO DE 23/12 MENTIA NOS DOIS RAMOS (revisão do dono de 28/12,
  // consertado em 30/12). Três asserções de texto passaram verdes sobre ele:
  //
  //   1. ramo do plugin, que é o que o Android usa: `return true` saía ANTES de
  //      o plugin responder, então o conserto não cobria o caminho real;
  //   2. ramo sem plugin: `!!window.open(url, "_blank", "noopener,noreferrer")`
  //      é falso SEMPRE, porque com `noopener` o navegador devolve nulo mesmo
  //      quando a aba abre. Isso trocou erro silencioso por alarme falso.
  //
  // Medido em navegador de verdade em 30/12 e fixado em
  // scripts/navegador/avulsa.mjs, que lê o `window.opener` DENTRO da aba nova.
  // A lição que estas linhas carregam: asserção de TEXTO não alcança
  // comportamento de navegador, e aqui foi o texto que passou verde por cima do
  // defeito.
  const wrapper = leia("lib/app/wrapper.ts");
  conferir(
    "openExternal diz se conseguiu abrir",
    /export async function openExternal\(url: string\): Promise<boolean>/.test(wrapper),
    "retorno `void` engole a falha e quem chama não tem como avisar a pessoa",
  );
  conferir(
    "e ESPERA o plugin do navegador antes de dizer que abriu",
    /await browser\.open\(\{ url: saida\.url \}\);\s*\n\s*return true;/.test(wrapper),
    "sem esperar, o Android recebe `true` antes de existir resposta: é o ramo que o aparelho usa",
  );
  conferir(
    "e não usa o retorno do window.open com noopener como \"abriu?\"",
    !/!!window\.open\(/.test(wrapper) && /const aba = window\.open\(/.test(wrapper),
    "com noopener o retorno é nulo mesmo abrindo: usar isso avisa \"não abriu\" depois de abrir",
  );
  conferir(
    "e a aba aberta sem noopener tem o opener anulado na mão",
    /aba\.opener = null;/.test(wrapper),
    "sem noopener e sem anular, a página de destino alcança a aba de trás",
  );
  // A CLÁUSULA NEGATIVA NASCEU FALSO POSITIVO E EU APERTEI (23/12). A primeira
  // versão proibia `openExternal(data.url);` seguido de `return true` em até 60
  // caracteres, e reprovava o código CERTO: o próprio `return
  // openExternal(data.url);` termina assim, e o `return true` do ramo da web vem
  // logo abaixo. O que discrimina é a chamada SEM `return` na frente, que é
  // exatamente o defeito.
  conferir(
    "o checkout do app devolve o que o openExternal disse",
    /const abriu = await openExternal\(data\.url\);/.test(cliente) && /return abriu;/.test(cliente) && !/isNativeApp\(\)\) openExternal\(/.test(cliente),
    "devolver true de qualquer jeito faz a folha calar quando devia avisar",
  );
  // E O QUE NÃO ABRE DEIXA RASTRO (30/12/2026). O conserto de 23/12 fez a folha
  // avisar A PESSOA; não fez a casa saber. Como a rota do servidor funcionou,
  // nada caía em `app_erros`, e no retrato a falha seguia idêntica a
  // desinteresse. Origem própria de propósito: a falha da rota é outra coisa e
  // tem a sua própria contagem.
  conferir(
    "e o que não abriu deixa rastro do lado do aparelho",
    /if \(!abriu\) relatarCheckoutNaoAbriu\(produto\);/.test(cliente) && /relatarCheckoutNaoAbriu/.test(leia("lib/app/erros.ts")),
    "sem rastro do aparelho, tocar e não abrir fica igual a olhar o preço e desistir",
  );
  conferir(
    "e o rastro do aparelho tem origem só dele",
    /"checkout-avulsa-aparelho"/.test(leia("lib/app/erros.ts")) && /ORIGEM_CHECKOUT_APARELHO = "checkout-avulsa-aparelho"/.test(leia("lib/avulsa/leitura.ts")),
    "misturado com a falha da rota, o número deixa de separar as duas causas",
  );
  // A FRASE DO RETRATO TEM DE DIZER O QUE O ZERO NÃO PROVA (30/12/2026). Ela
  // dizia que só "aberta e abandonada" era invisível, escondendo a falha de
  // abrir no aparelho. Foi por ela que o Diretor pendeu para desinteresse em
  // 25/12.
  conferir(
    "o zero de falhas não se vende como abertura que funcionou",
    /NAO prova que a abertura funcionou/.test(leia("lib/avulsa/leitura.ts")),
    "zero sem ressalva de versão convida de novo à conclusão de desinteresse",
  );
  // Lido cru: o tira-comentários come o "//" de dentro de "mentorque://".
  const clienteCru = readFileSync(new URL("../lib/app/compraAvulsa.ts", import.meta.url), "utf8");
  conferir("a volta pelo deep link fecha a aba e confirma", /url\.startsWith\("mentorque:\/\/compra"\)/.test(clienteCru) && /closeExternal\(\)/.test(cliente));
  conferir("a volta para a frente confirma a sessão pendente", /visibilitychange/.test(cliente) && /sessaoPendente\(\)\) void tratar\(null\)/.test(cliente));
  conferir("sessão pendente só sai quando a confirmação respondeu algo final", /data\.compra !== "pendente"\) guardar\(PENDENTE, null\)/.test(cliente));

  const tela = leia("components/app/screens/Biela.tsx");
  const i = tela.indexOf(") : gated ? (");
  conferir("a parede da Biela mostra a folha avulsa junto do Premium", i > 0 && /\{avulsaLigada && <CompraAvulsa /.test(tela.slice(i, i + 300)) && /<LinhaPremium ctx="biela"/.test(tela.slice(i, i + 400)));
  conferir("a folha só liga quando o servidor manda o saldo (sem a tabela, o checkout dá 503)", /if \(typeof data\.creditos === "number"\) \{ setCreditos\(data\.creditos\); setAvulsaLigada\(true\); \}/.test(tela) && !/useState\(true\)[^\n]*\n[^\n]*avulsa/i.test(tela));
  conferir("o teto do passe não vira oferta de compra (quem tem passe não compra de novo)", /recusa\.error === "teto_do_passe"\) setTetoDoPasse\(true\)/.test(tela));

  const rotaFunil = leia("app/api/funil/route.ts");
  conferir("o app pode gravar viu_avulsa e tentou_avulsa", /"viu_avulsa"/.test(rotaFunil) && /"tentou_avulsa"/.test(rotaFunil));
  conferir("e NÃO pode gravar comprou_avulsa (quem grava compra é o servidor)", !/"comprou_avulsa"/.test(rotaFunil));
}

// ── o retrato lê a venda (14/11/2026) ──────────────────────────────────────
// A 3.4 foi a produção com a compra e o retrato não lia nada dela. Executa a
// frase com entradas conhecidas e confere que a operação a publica.
{
  const linha = (janela: string, o: Partial<Record<string, unknown>> = {}) => ({
    janela, podiam_ver: 10, viram: 8, tocaram: 3, toques_por_produto: { pacote_2: 2, passe_7d: 1 },
    compras: 1, compras_por_produto: { pacote_2: 1 }, receita_centavos: 190, recusas: 4, ...o,
  }) as Parameters<typeof fraseDaVendaAvulsa>[0] extends (infer T)[] | null | undefined ? T : never;
  const linhas = [linha("7d"), linha("30d", { compras: 3, receita_centavos: 1170 })];
  const f = fraseDaVendaAvulsa(linhas);
  conferir("a frase diz os degraus da semana", /7 dias: 10 podiam ver os pacotes, 8 viram, 3 tocaram em comprar \(pacote_2 2, passe_7d 1\), 1 compraram \(pacote_2 1\) \(R\$ 1,90\), 4 voltaram/.test(f.texto), f.texto);

  // ── O DEGRAU NÃO SE PROMOVE (conserto do QA, 02/12/2026) ──────────────────
  //
  // A frase dizia "abriram o checkout", que é afirmação sobre o Stripe, e o
  // evento não sustenta: `tentou_avulsa` sai no TOQUE, antes de `abrirCheckout`,
  // e a falha da rota não deixava rastro legível em lugar nenhum. Com 5 toques e
  // 0 compras em 30 dias, a frase antiga convidava "as pessoas não querem
  // pagar", indistinguível de "a página nunca abriu", e as duas pedem decisões
  // opostas.
  //
  // Esta cobra a PALAVRA porque aqui a palavra É o invariante: ela é o nome do
  // degrau, e promovê-la foi o defeito. Diferente da asserção de 28/10 que
  // travava "3 a 5 dias", que era número do mundo de fora e tinha de ser contado.
  conferir(
    "a frase NÃO promove o toque a checkout aberto",
    !/abriram o checkout/.test(f.texto) && /tocaram em comprar/.test(f.texto),
    f.texto,
  );
  conferir(
    "e diz onde está o rastro que separa desinteresse de defeito",
    /app_erros/.test(f.texto) && /checkout-avulsa/.test(f.texto),
    f.texto,
  );
  // O RASTRO CHEGA AO RETRATO DESDE 27/12/2026 (pedido do CRO de 04/12). A
  // ressalva antiga saiu junto com os graus dela, como estava combinado aqui.
  {
    const nenhum = fraseDaVendaAvulsa(linhas, 0).texto;
    const dois = fraseDaVendaAvulsa(linhas, 2).texto;
    conferir("sem leitura dos erros, o zero não autoriza concluir desinteresse",
      /SEM LEITURA hoje, entao zero compra NAO autoriza concluir desinteresse/.test(f.texto), f.texto);
    conferir("com leitura, a contagem sai na frase", /falhou ao abrir, 7 dias: 0 /.test(nenhum) && /falhou ao abrir, 7 dias: 2 /.test(dois), dois);
    conferir("falha com zero compra é defeito nosso", /defeito nosso/.test(dois) && !/defeito nosso/.test(nenhum), nenhum);
    const coletor = leia("lib/operacao.ts");
    const selecao = /from\("app_erros"\)\.select\("([^"]+)"\)/.exec(coletor);
    conferir("o coletor traz a coluna origem", !!selecao && /\borigem\b/.test(selecao[1]), selecao?.[1] ?? "não achei o select");
    conferir("e entrega a contagem à frase", /fraseDaVendaAvulsa\([^;]*checkoutsQueFalharam/.test(coletor), "sem o segundo argumento a frase diz SEM LEITURA para sempre");
  }
  // E quem escreve o rastro. Sem isto a frase manda o leitor a uma mesa vazia.
  const rotaCheckout = leia("app/api/avulsa/checkout/route.ts");
  conferir(
    "o checkout que falha grava em app_erros, não só no console",
    /from\("app_erros"\)\.insert\(/.test(rotaCheckout) && /origem: "checkout-avulsa"/.test(rotaCheckout),
    "falha só no console é falha que nenhuma rodada lê",
  );
  // ESTA NASCEU FROUXA E EU APERTEI NO PLANTIO. A primeira versão pedia
  // `erroDoRastro` seguido, em até 160 caracteres, do `return` com 502. Plantei
  // `if (erroDoRastro) return ... 500` e ela passou VERDE, porque o 502
  // continuava logo abaixo e a regex casava por cima do return novo. O que
  // separa as duas formas é o que o ramo do `erroDoRastro` FAZ: logar ou
  // retornar.
  conferir(
    "e falhar ao gravar o rastro não muda a resposta à pessoa",
    /if \(erroDoRastro\) console\.error\(/.test(rotaCheckout) && !/if \(erroDoRastro\) return/.test(rotaCheckout),
    "quem não pôde pagar não pode receber um erro diferente porque o nosso log falhou",
  );
  conferir("e a receita de 30 dias em reais", /30 dias: .*3 compraram .*\(R\$ 11,70\)/.test(f.texto), f.texto);
  conferir("e a ressalva de quando os eventos passaram a ser medidos", /so medem desde 14\/11 21h50 UTC/.test(f.texto));
  const sem = fraseDaVendaAvulsa(null);
  conferir("sem a view não é zero, é SEM LEITURA", sem.semLeitura && /SEM LEITURA/.test(sem.texto) && !/0 compraram/.test(sem.texto), sem.texto);
  const operacao = leia("lib/operacao.ts");
  conferir("a operação lê a view e publica a frase em vendas.vendaAvulsa", /from\("venda_avulsa_resumo"\)/.test(operacao) && /vendaAvulsa: \{[\s\S]{0,200}fraseDaVendaAvulsa\(/.test(operacao));
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) da compra avulsa reprovaram.`);
  process.exit(1);
}
console.log("Compra avulsa: produtos, regra, servidor e volta conferidos.");
