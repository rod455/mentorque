// O funil só publica taxa quando a taxa quer dizer alguma coisa.
//
// Esta conferência nasce de um caso real (01/09/2026): o relatório do Diretor
// publicou 17 → 8 → 2 → 2 → 2 como se fosse um funil, com taxa entre os
// degraus. As contas estavam certas e os números não queriam dizer nada, por
// erro de UNIDADE: `abriu_app` dispara uma vez por sessão para quem estiver
// lá, e `cadastrou_carro` dispara no instante do ato e nunca mais. O de cima
// é estoque de todos, o de baixo é fluxo de novatos.
//
// O que ela protege:
//   1. ato dividido por evento de sessão não vira taxa, vira motivo
//   2. janela que começa antes de os dois serem mensuráveis não vira taxa
//   3. zero no degrau de cima é SEM MEDIÇÃO, não é 0%
//   4. a tabela MEDIDO_DESDE não pode ser mais nova que o primeiro evento
//      realmente gravado (essa parte é auditada contra o banco pelo Analista;
//      aqui a gente garante que a tabela existe e cobre todo evento)
//
// Rode com: npm run conferir:funil
import {
  CADEIA_ATO,
  CADEIA_PRIMEIRA_SESSAO,
  CADEIA_SESSAO,
  MEDIDO_DESDE,
  NATUREZA,
  UNIDADE,
  FONTE_MELHOR,
  RESSALVAS,
  degrau,
  degrausDaCadeia,
  janelaDaCadeia,
  janelaValida,
  podeComparar,
  plataformasDaTaxa,
  plataformasDe,
  SO_NA_PLATAFORMA,
  type EventoFunil,
} from "../lib/funilCorreto.ts";
import { readFileSync } from "node:fs";
import { varianteDe } from "../lib/app/sorteio.ts";
import { comTentativas, transitorio } from "../lib/transitorio.ts";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}

const HOJE = "2026-09-01";
const CEDO = "2026-08-04"; // 28 dias antes, a janela que o /api/dados usa

// ── o caso real: o 17 → 2 que virou "taxa de ativação" ─────────────────────
{
  const d = degrau("abriu_app", "cadastrou_carro", 17, 2, CEDO);
  conferir("ato sobre sessão NÃO vira taxa", d.taxa === null, `taxa saiu: ${d.taxa}`);
  conferir("e o motivo diz por quê, com as duas naturezas", /ATO|SESS/i.test(d.motivo ?? ""), d.motivo ?? "(sem motivo)");
  conferir("o motivo nomeia os dois eventos", (d.motivo ?? "").includes("cadastrou_carro") && (d.motivo ?? "").includes("abriu_app"), d.motivo ?? "");
}

// ── dois de sessão se comparam ──────────────────────────────────────────────
{
  const d = degrau("abriu_app", "viu_paywall", 17, 8, HOJE);
  conferir("sessão com sessão vira taxa", d.taxa === 47.1, `taxa=${d.taxa}`);
  conferir("taxa boa não carrega motivo", d.motivo === null, String(d.motivo));
}

// ── dois atos se comparam ───────────────────────────────────────────────────
//
// O par aqui era `iniciou_checkout → assinou`, e ele ERA a demonstração de que
// ato com ato vira taxa. Deixou de servir em 05/09/2026, quando entrou a regra
// do espaço de identidade: aqueles dois são atos, sim, mas um é contado por
// aparelho e o outro por conta. O exemplo agora é um par que fica do mesmo
// lado da fronteira, e o par antigo virou o caso de teste da trava nova.
{
  const d = degrau("cadastro", "iniciou_checkout", 2, 1, HOJE);
  conferir("ato com ato vira taxa", d.taxa === 50, `taxa=${d.taxa}`);
}

// ── a janela curta demais ───────────────────────────────────────────────────
{
  // cadastrou_carro só é mensurável desde 23/08; uma janela que abre em 04/08
  // daria 19 dias a mais de contagem para o degrau de cima.
  const d = degrau("abriu_trilha", "viu_paywall", 10, 3, CEDO);
  conferir("janela anterior ao instrumento NÃO vira taxa", d.taxa === null, `taxa=${d.taxa}`);
  conferir("e o motivo mostra as duas datas", (d.motivo ?? "").includes(CEDO) && (d.motivo ?? "").includes(d.validoDesde), d.motivo ?? "");

  const ok = degrau("abriu_trilha", "viu_paywall", 10, 3, "2026-08-25");
  conferir("a mesma comparação vale na janela certa", ok.taxa === 30, `taxa=${ok.taxa}`);
}

// ── zero em cima é SEM MEDIÇÃO, não 0% ─────────────────────────────────────
{
  const d = degrau("abriu_app", "viu_paywall", 0, 0, HOJE);
  conferir("degrau de cima vazio não vira 0%", d.taxa === null, `taxa=${d.taxa}`);
  conferir("e o motivo diz SEM MEDIÇÃO", /SEM MEDI/i.test(d.motivo ?? ""), d.motivo ?? "");
}

// ── evento técnico nunca é degrau ───────────────────────────────────────────
{
  const c = podeComparar("abriu_app", "atribuicao");
  conferir("atribuicao não é degrau de funil", c.ok === false);
  conferir("e o motivo diz que ela mede a medição", !c.ok && /medi/i.test(c.motivo), !c.ok ? c.motivo : "");
}

// ── a fonte do cadastro viaja junto com a taxa ─────────────────────────────
//
// O evento `cadastro` só dispara para conta criada há menos de 7 dias, e esse
// buraco NENHUM build conserta: a conta de 08/08 continua velha demais, hoje e
// sempre. Por isso a contagem sai de auth.users. Quem lê a taxa precisa saber
// disso na mesma linha, senão vai comparar com um número do evento e achar que
// um dos dois está errado.
{
  const d = degrau("cadastro", "iniciou_checkout", 4, 2, HOJE);
  conferir("a taxa sai", d.taxa === 50);
  conferir(
    "e a fonte de verdade vem junto, porque ela não some com janela boa",
    d.ressalvas.some((r) => r.includes("auth.users")),
    JSON.stringify(d.ressalvas),
  );
  conferir("o cadastro declara que tem fonte melhor que o evento", !!FONTE_MELHOR.cadastro);
  conferir(
    "e a declaração explica o buraco dos 7 dias",
    (FONTE_MELHOR.cadastro ?? "").includes("7 dias"),
    FONTE_MELHOR.cadastro ?? "",
  );
  // Ressalva e fonte melhor são listas diferentes e as duas viajam.
  conferir("RESSALVAS existe mesmo vazia, para não sumir a ideia", typeof RESSALVAS === "object");
}

// ── ATO NÃO RESPONDE "QUANTOS TÊM" ─────────────────────────────────────────
//
// O caso, de 05/09/2026: eu publiquei uma tabela com "cadastrou_carro: 2" e,
// na mesma resposta, "10 veículos cadastrados". O dono leu as duas juntas e
// perguntou como é que 2 vira 10. As duas estavam certas: 2 é quantos
// aparelhos cadastraram DENTRO da janela, 10 é quantos veículos as contas TÊM
// hoje, somados desde antes de o instrumento existir.
//
// A regra já estava escrita em prosa aqui e em supabase/estado_da_base.sql. O
// que faltava era ela viajar GRUDADA no degrau: prosa não acompanha a tabela
// que alguém cola numa resposta.
{
  const d = degrau("abriu_cadastro_de_carro", "cadastrou_carro", 10, 2, "2026-09-03");
  conferir("a taxa do formulário sai", d.taxa === 20, `taxa=${d.taxa} motivo=${d.motivo}`);
  conferir(
    "e ela viaja com o aviso de que ato não é estoque",
    d.ressalvas.some((r) => r.includes("estado_da_base")),
    JSON.stringify(d.ressalvas),
  );
  conferir("o cadastrou_carro declara que tem fonte melhor", !!FONTE_MELHOR.cadastrou_carro);
  conferir(
    "e a declaração diz que é ATO e aponta para onde está o estoque",
    /ATO/.test(FONTE_MELHOR.cadastrou_carro ?? "") && (FONTE_MELHOR.cadastrou_carro ?? "").includes("estado_da_base"),
    FONTE_MELHOR.cadastrou_carro ?? "",
  );
}

// ── a tabela cobre todo evento, senão a regra tem buraco ───────────────────
{
  const eventos = Object.keys(NATUREZA) as EventoFunil[];
  const semData = eventos.filter((e) => !MEDIDO_DESDE[e]);
  conferir("todo evento declara desde quando é mensurável", semData.length === 0, semData.join(", "));
  const dataRuim = eventos.filter((e) => !/^\d{4}-\d{2}-\d{2}$/.test(MEDIDO_DESDE[e]));
  conferir("toda data está em aaaa-mm-dd", dataRuim.length === 0, dataRuim.join(", "));
}

// ── as cadeias publicadas são internamente comparáveis ─────────────────────
{
  for (const [nome, cadeia] of [["sessão", CADEIA_SESSAO], ["ato", CADEIA_ATO], ["primeira sessão", CADEIA_PRIMEIRA_SESSAO]] as const) {
    const naturezas = new Set(cadeia.map((e) => NATUREZA[e]));
    conferir(`a cadeia de ${nome} tem uma natureza só`, naturezas.size === 1, [...naturezas].join(", "));
  }
  const todos = [...CADEIA_SESSAO, ...CADEIA_ATO, ...CADEIA_PRIMEIRA_SESSAO];
  conferir("nenhum evento técnico entrou numa cadeia", todos.every((e) => NATUREZA[e] !== "tecnico"));

  const degraus = degrausDaCadeia(CADEIA_ATO, new Map([["cadastro", 4], ["iniciou_checkout", 2], ["assinou", 1]]), HOJE);
  conferir("a cadeia de ato produz um degrau a menos que os eventos", degraus.length === CADEIA_ATO.length - 1);

  // O PRIMEIRO degrau vira taxa; o SEGUNDO não pode virar, e é resultado, não
  // falta. `assinou` chega pelo webhook da cobrança e é contado por conta,
  // enquanto `iniciou_checkout` acontece no aparelho e é contado por anon_id.
  conferir("cadastro → checkout vira taxa (os dois no aparelho)", degraus[0].taxa === 50, `taxa=${degraus[0].taxa}`);
  conferir("checkout → assinou NÃO vira taxa", degraus[1].taxa === null, `taxa saiu: ${degraus[1].taxa}`);
  conferir(
    "e o motivo fala em aparelho e conta",
    /APARELHO/.test(degraus[1].motivo ?? "") && /CONTA/.test(degraus[1].motivo ?? ""),
    degraus[1].motivo ?? "(sem motivo)",
  );
}

// ── A FRONTEIRA ENTRE APARELHO E CONTA ─────────────────────────────────────
//
// O caso real de 05/09/2026, medido com `funil_canonico` na janela de 01/09:
//
//   iniciou_checkout   3 pessoas   3 aparelhos   3 contas
//   assinou            1 pessoa    0 aparelhos   1 conta
//
// A régua oficial (`public.identidade`) usa anon_id com user_id de reserva, e
// é isso que faz a armadilha ser invisível: os dois números existem, os dois
// são plausíveis, e a divisão dá 33%. Só que quem assinou não está, e nunca
// vai estar, dentro da lista de quem iniciou: são chaves de espaços
// diferentes. Antes desta regra, esse 33% saía impresso.
{
  const d = degrau("iniciou_checkout", "assinou", 3, 1, HOJE);
  conferir("aparelho sobre conta NÃO vira taxa", d.taxa === null, `taxa saiu: ${d.taxa}`);
  conferir("o motivo nomeia os dois eventos", (d.motivo ?? "").includes("iniciou_checkout") && (d.motivo ?? "").includes("assinou"), d.motivo ?? "");
  conferir("e explica que são listas de chaves diferentes", /chaves diferentes/.test(d.motivo ?? ""), d.motivo ?? "");

  // A trava é simétrica: não adianta inverter a ordem para escapar dela.
  const invertido = podeComparar("assinou", "cadastro");
  conferir("a trava vale nos dois sentidos", invertido.ok === false, JSON.stringify(invertido));

  // E não pode ser tão zelosa a ponto de recusar o que é legítimo.
  conferir("dois eventos de aparelho continuam comparáveis", podeComparar("cadastro", "iniciou_checkout").ok === true);
  conferir("dois eventos de conta continuam comparáveis", podeComparar("assinou", "cancelou").ok === true);

  const semUnidade = (Object.keys(NATUREZA) as EventoFunil[]).filter((e) => !UNIDADE[e]);
  conferir("todo evento declara em que espaço de identidade nasce", semUnidade.length === 0, semUnidade.join(", "));
}

// ── a janela válida é a mais restritiva ────────────────────────────────────
{
  conferir(
    "janelaValida pega a data mais nova entre os eventos",
    janelaValida(["abriu_app", "cadastrou_carro"]) === "2026-08-23",
    janelaValida(["abriu_app", "cadastrou_carro"]),
  );
}

// ── a janela encurta em vez de recusar tudo ────────────────────────────────
//
// Recusar seria honesto e inútil: pedir 28 dias hoje abre antes de os eventos
// existirem, e jogar fora o funil inteiro por causa dos dias que não existem é
// trocar um número errado por nenhum número.
{
  const j = janelaDaCadeia([...CADEIA_SESSAO, ...CADEIA_ATO], CEDO);
  conferir("janela curta demais é ENCURTADA, não recusada", j.desde === "2026-08-22", j.desde);
  conferir("e o encurtamento é declarado", j.encurtada === true);
  conferir("com aviso que mostra as duas datas", (j.aviso ?? "").includes(CEDO) && (j.aviso ?? "").includes("2026-08-22"), j.aviso ?? "");

  // E com a janela já encurtada, a taxa SAI.
  const d = degrau("abriu_app", "viu_paywall", 18, 7, j.desde);
  conferir("com a janela encurtada a taxa sai", d.taxa === 38.9, `taxa=${d.taxa} motivo=${d.motivo}`);

  const folgada = janelaDaCadeia(CADEIA_SESSAO, "2026-08-25");
  conferir("janela que já cabe não é mexida", folgada.desde === "2026-08-25" && !folgada.encurtada);
  conferir("e não inventa aviso", folgada.aviso === null, String(folgada.aviso));
}

// ── a cadeia da primeira sessão ────────────────────────────────────────────
//
// Ela existe para separar dois consertos OPOSTOS: quem nunca chega ao
// formulário (problema de descoberta) e quem chega e desiste (problema de
// formulário). Se ela deixar de ser comparável, volta a ser caixa preta.
{
  conferir(
    "a cadeia da primeira sessão NÃO começa por abriu_app",
    !CADEIA_PRIMEIRA_SESSAO.includes("abriu_app"),
    "abriu_app é de sessão: abrir a cadeia com ele é fluxo sobre estoque outra vez",
  );
  conferir(
    "ela abre por comecou_onboarding",
    CADEIA_PRIMEIRA_SESSAO[0] === "comecou_onboarding",
    CADEIA_PRIMEIRA_SESSAO[0],
  );
  conferir(
    "ela termina em cadastrou_carro",
    CADEIA_PRIMEIRA_SESSAO[CADEIA_PRIMEIRA_SESSAO.length - 1] === "cadastrou_carro",
  );
  conferir(
    "ela tem o degrau que separa 'não achou' de 'desistiu'",
    CADEIA_PRIMEIRA_SESSAO.includes("abriu_cadastro_de_carro"),
  );

  const pessoas = new Map<EventoFunil, number>([
    ["comecou_onboarding", 100],
    ["terminou_onboarding", 60],
    ["abriu_cadastro_de_carro", 30],
    ["cadastrou_carro", 24],
  ]);
  const ds = degrausDaCadeia(CADEIA_PRIMEIRA_SESSAO, pessoas, "2026-09-01");
  conferir("os três degraus saem com taxa", ds.every((d) => d.taxa !== null), JSON.stringify(ds.map((d) => d.motivo)));
  conferir("e as taxas conferem", ds.map((d) => d.taxa).join(",") === "60,50,80", ds.map((d) => d.taxa).join(","));

  // Antes da 1.6 chegar aos aparelhos, a janela de 28 dias abre antes do
  // instrumento: é SEM MEDIÇÃO, e tem que dizer isso em vez de mostrar zero.
  const cedo = degrausDaCadeia(CADEIA_PRIMEIRA_SESSAO, new Map(), CEDO);
  conferir("antes do instrumento, nenhum degrau inventa taxa", cedo.every((d) => d.taxa === null));
  conferir("e todos trazem motivo", cedo.every((d) => !!d.motivo), JSON.stringify(cedo.map((d) => d.motivo)));
}

// ── A LISTA DE EVENTOS MORA EM QUATRO LUGARES ──────────────────────────────
//
// Esta é a armadilha mais cara do funil, e ela já mordeu: um evento novo
// declarado no app e esquecido na rota é recusado com 400, e a métrica some em
// silêncio. Esquecido no `check` do banco, o insert é recusado. Esquecido na
// NATUREZA, o funil não sabe se pode dividir.
//
// A conferência lê os quatro arquivos e exige que digam a mesma coisa.
{
  const ler = (caminho: string) => readFileSync(new URL(caminho, import.meta.url), "utf8");
  const nomes = (texto: string, re: RegExp) =>
    new Set([...texto.matchAll(re)].map((m) => m[1]));

  const tipoApp = ler("../lib/app/funil.ts");
  const rota = ler("../app/api/funil/route.ts");
  // Sem os comentários (26/12/2026): eles citam nomes entre aspas, e um evento
  // que só existisse num comentário contava como aceito pelo banco.
  const sql = ler("../supabase/funil_eventos.sql").replace(/--.*$/gm, " ");

  // O tipo do app: as alternativas da união EventoFunil.
  //
  // SEM OS COMENTÁRIOS ANTES DE CORTAR (14/11/2026). Esta linha cortava no
  // primeiro ";" depois do tipo, e havia um ";" DENTRO de um comentário no meio
  // da união ("o id da aula ou do sintoma; no serviço"). A conferência lia 16
  // eventos de uns 40 e ficava verde: tudo o que vinha depois do comentário
  // nunca foi conferido contra o banco. Foi assim que `viu_avulsa` e
  // `tentou_avulsa` foram ao ar na 3.4 com o insert recusado pelo check, e as
  // oportunidades de venda sumiram caladas no primeiro dia.
  const tipoSemComentario = tipoApp.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
  const inicioTipo = tipoSemComentario.indexOf("export type EventoFunil");
  const bloco = tipoSemComentario.slice(inicioTipo, tipoSemComentario.indexOf(";", inicioTipo));
  const noApp = nomes(bloco, /\|\s*"([a-z_]+)"/g);

  const blocoRota = rota.slice(rota.indexOf("EVENTOS_DO_APP"), rota.indexOf("]);", rota.indexOf("EVENTOS_DO_APP")));
  const naRota = nomes(blocoRota, /"([a-z_]+)"/g);

  const blocoSql = sql.slice(sql.indexOf("check (evento in ("), sql.indexOf("))", sql.indexOf("check (evento in (")));
  const noBanco = nomes(blocoSql, /'([a-z_]+)'/g);

  const naRegra = new Set(Object.keys(NATUREZA));

  conferir("o app declara os três eventos da primeira sessão", ["comecou_onboarding", "terminou_onboarding", "abriu_cadastro_de_carro"].every((e) => noApp.has(e)), [...noApp].join(", "));

  const faltandoNaRota = [...noApp].filter((e) => !naRota.has(e));
  conferir(
    "todo evento do app é aceito pela rota /api/funil",
    faltandoNaRota.length === 0,
    faltandoNaRota.length ? `${faltandoNaRota.join(", ")} seriam recusados com 400 e a métrica sumiria em silêncio` : "",
  );

  const faltandoNoBanco = [...noApp].filter((e) => !noBanco.has(e));
  conferir(
    "todo evento do app cabe no check do banco",
    faltandoNoBanco.length === 0,
    faltandoNoBanco.length ? `${faltandoNoBanco.join(", ")} teriam o insert recusado` : "",
  );

  // OS EVENTOS DO SERVIDOR TAMBÉM (14/11/2026). `comprou_avulsa`, `assinou`,
  // `renovou` não passam pelo tipo do app: quem grava é o servidor. A régua
  // canônica (NATUREZA) tem todos, então é contra ela que o check do banco se
  // confere por inteiro.
  const regraForaDoBanco = [...naRegra].filter((e) => !noBanco.has(e));
  conferir(
    "todo evento da régua canônica cabe no check do banco (inclusive os do servidor)",
    regraForaDoBanco.length === 0,
    regraForaDoBanco.length ? `${regraForaDoBanco.join(", ")} teriam o insert recusado pelo banco` : "",
  );
  conferir("a leitura do tipo do app pega a união inteira", noApp.size >= 35, `li ${noApp.size} eventos`);

  // O ARQUIVO QUE O DONO VAI RODAR DIZ A MESMA COISA (26/12/2026). Ele troca a
  // lista inteira do check: um nome a menos ali e um evento que já funciona
  // passa a ser recusado calado.
  const pendente = ler("../supabase/pendentes/2026-12-26-datas-e-avisos.sql").replace(/--.*$/gm, " ");
  const noPendente = nomes(pendente, /'([a-z_]+)'/g);
  const diferenca = [...noBanco].filter((e) => !noPendente.has(e)).concat([...noPendente].filter((e) => !noBanco.has(e)));
  conferir("o SQL pendente tem a mesma lista de eventos do funil_eventos.sql", diferenca.length === 0, diferenca.join(", "));

  const faltandoNaRegra = [...noApp].filter((e) => !naRegra.has(e));
  conferir(
    "todo evento do app tem natureza declarada",
    faltandoNaRegra.length === 0,
    faltandoNaRegra.length ? `${faltandoNaRegra.join(", ")}: o funil não saberia se pode dividir` : "",
  );
}

// ── no Android, o onboarding termina no cadastro do carro (11/09/2026) ─────
//
// Pedido do dono: a última página é "Cadastrar meu primeiro carro" e o toque
// abre o formulário. A ligação tem três elos que podem sumir um sem o outro:
// o onboarding grava o destino e sai com origem "carro"; a abertura consome o
// destino e vai para o formulário; o Shell chama o gancho. Sem qualquer um
// dos três, a pessoa toca em "Cadastrar" e cai na Home, que é exatamente o
// que o experimento não pode ter. A suíte de navegador roda como web e não
// alcança o Android, então a ligação é conferida no texto.
{
  const sem = (f: string) => f.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
  const onboarding = sem(readFileSync(new URL("../components/app/OnboardingFlow.tsx", import.meta.url), "utf8"));
  const abertura = sem(readFileSync(new URL("../lib/app/aberturaDoApp.ts", import.meta.url), "utf8"));
  const shell = sem(readFileSync(new URL("../components/app/Shell.tsx", import.meta.url), "utf8"));
  conferir(
    "o onboarding do Android termina no carro: grava o destino e sai com origem 'carro'",
    /nativePlatform\(\)\s*===\s*"android"/.test(onboarding) && /"mentorque-onboarding-destino",\s*"addCar"/.test(onboarding) && /sair\("carro"\)/.test(onboarding),
    "sem o destino gravado, 'Cadastrar meu primeiro carro' leva à Home",
  );
  conferir(
    "a abertura consome o destino e abre o formulário do carro",
    // Desde 12/09/2026 o gancho navega para qualquer destino da lista fechada
    // de lib/app/destinoDoLink.ts (os e-mails da jornada usam o mesmo bolso), e
    // "addCar" está nela; a conferência do destino fica em conferir:jornada.
    /"mentorque-onboarding-destino"/.test(abertura) && /destinoValido\(d\)[\s\S]{0,40}go\(\{ name: d \}\)/.test(abertura) && /"addCar"/.test(readFileSync(new URL("../lib/app/destinoDoLink.ts", import.meta.url), "utf8")),
  );
  conferir("o Shell chama o gancho do destino", /useDestinoDoOnboarding\(\)/.test(shell));
  conferir(
    "o botão da última página diz o que faz",
    /splash\.carro\.cta/.test(onboarding),
    "regra da casa: um controle diz exatamente o que vai acontecer",
  );
}

// ── valor consumado (12/09/2026): os três eventos SAEM das telas ────────────
{
  const sem = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
  const aula = sem(readFileSync(new URL("../components/app/screens/Content.tsx", import.meta.url), "utf8"));
  const sintoma = sem(readFileSync(new URL("../components/app/screens/Symptoms.tsx", import.meta.url), "utf8"));
  const servico = sem(readFileSync(new URL("../components/app/screens/History.tsx", import.meta.url), "utf8"));
  // ÂNCORA DE 28/11/2026 (varredura da rodada 10 do Guardião). A asserção de
  // emissão de evento citava só a chamada, e chamada citada não é chamada que
  // acontece: `void 0 && funil("x", ...)` deixa o texto inteiro no arquivo e o
  // evento nunca sai. Provado cego na `conferir:baixar` em 21/11 e medido lado a
  // lado nesta: com a asserção antiga o plantio saía 0, com esta sai 1.
  //
  // `^[ \t]*` com a bandeira /m exige a chamada como COMANDO POR SI. Onde ela é
  // expressão de propósito (`if (r) funil(...)`, `else funil(...)`,
  // `await funil(...)`), a âncora é o começo da expressão, e isso foi medido caso
  // a caso lendo o consumidor: 15 das 18 citações da casa eram comando por si.
  conferir("abrir uma aula emite viu_aula com o id da aula", /^[ \t]*funil\("viu_aula",\s*\{[^}]*origem: id/m.test(aula));
  conferir("abrir um sintoma emite consultou_sintoma com o id", /^[ \t]*funil\("consultou_sintoma",\s*\{[^}]*origem: id/m.test(sintoma));
  conferir("salvar um serviço novo emite registrou_servico dizendo se tem valor", /funil\("registrou_servico",\s*\{[^}]*com-valor/.test(servico) && /if \(!editing\) funil\("registrou_servico"/.test(servico));
}

// ── testes A/B: todo id ligado no código está registrado no caderno ───────
{
  const codigo = readFileSync(new URL("../lib/app/experimentos.ts", import.meta.url), "utf8");
  const caderno = readFileSync(new URL("../docs/agentes/experimentos.md", import.meta.url), "utf8");
  const ids = [...codigo.matchAll(/^\s*"([a-z0-9-]+)":\s*\[/gm)].map((m) => m[1]);
  for (const id of ids) {
    conferir(`o experimento "${id}" está no caderno com estado ABERTO`, new RegExp(`## \\[${id}\\][^\n]*\n- Estado: ABERTO`).test(caderno), "teste ligado sem registro é aprendizado nenhum (manual do CRO)");
  }

  // Dois testes ao mesmo tempo têm que ser sorteios independentes. Em
  // 12/09/2026 o hash sem mistura final dava a MESMA variante nos dois para
  // 100% dos aparelhos: quem via o onboarding curto era exatamente quem via
  // o cadastro curto, e a leitura de um carregava o efeito do outro.
  const anons = Array.from({ length: 4000 }, (_, i) => `aparelho-${i}-${(i * 2654435761) >>> 0}`);
  const sorteio = (id: string) => anons.map((a) => varianteDe(id, a, ["a", "b"]));
  const x = sorteio("teste-x");
  const y = sorteio("teste-y");
  const bDeX = x.filter((v) => v === "b").length / anons.length;
  const iguais = x.filter((v, i) => v === y[i]).length / anons.length;
  conferir("um teste A/B divide os aparelhos perto de 50/50", bDeX > 0.45 && bDeX < 0.55, `b = ${(bDeX * 100).toFixed(1)}%`);
  conferir("dois testes ao mesmo tempo são sorteios independentes (concordância perto de 50%)", iguais > 0.45 && iguais < 0.55, `concordância = ${(iguais * 100).toFixed(1)}%`);
  for (const id of ids) {
    const s = sorteio(id).filter((v) => v === "b").length / anons.length;
    conferir(`o experimento "${id}" divide perto de 50/50`, s > 0.45 && s < 0.55, `b = ${(s * 100).toFixed(1)}%`);
  }
}

// ── 6. o evento não pode se perder na ponte (14/09/2026) ────────────────────
//
// O Diretor achou seis `comecou_onboarding` de seis pessoas recusados entre
// 12 e 14/09 com "Gateway Timeout" e "Bad Gateway". O cliente é
// fire-and-forget e marca o aparelho ANTES de enviar: o evento perdido não
// volta. O que esta parte protege é a LINHA entre engasgo da ponte (tenta de
// novo) e recusa do banco (não tenta, seria repetir o erro três vezes).
{
  const erro = (o: { message?: string; code?: string; status?: number }) =>
    ({ error: { message: o.message, code: o.code }, status: o.status });

  // Os dois casos REAIS dos registros da Vercel, escritos como vieram.
  conferir('"Gateway Timeout" é passageiro (caso real de 12 e 13/09)', transitorio(erro({ message: "Gateway Timeout" })));
  conferir('"Bad Gateway" é passageiro (caso real de 14/09)', transitorio(erro({ message: "Bad Gateway" })));
  conferir("fila de conexão cheia é passageira", transitorio(erro({ code: "PGRST003", message: "Timed out acquiring connection from connection pool" })));
  conferir("504 e 502 são passageiros", transitorio(erro({ status: 504, message: "x" })) && transitorio(erro({ status: 502, message: "x" })));
  conferir("conexão caída é passageira", transitorio(erro({ message: "fetch failed" })));

  // E o outro lado: recusa do banco NÃO pode virar três tentativas.
  conferir("chave repetida NÃO é passageira (a dedup funcionando)", !transitorio(erro({ code: "23505", message: 'duplicate key value violates unique constraint "funil_eventos_cadastro_unico"' })));
  conferir("evento fora da lista NÃO é passageiro", !transitorio(erro({ code: "23514", message: 'new row for relation "funil_eventos" violates check constraint "funil_eventos_evento_check"' })));
  conferir("sem erro nenhum não é passageiro", !transitorio({ error: null, status: 201 }) && !transitorio(null));

  // A repetição em si: quantas vezes chamou, e parou quando devia.
  const roda = async (respostas: { error: { message?: string; code?: string } | null; status?: number }[]) => {
    let chamadas = 0;
    const r = await comTentativas(() => { const i = Math.min(chamadas++, respostas.length - 1); return Promise.resolve(respostas[i]); }, { dormir: async () => undefined });
    return { chamadas, r };
  };
  const ok = { error: null, status: 201 };
  const engasgo = { error: { message: "Gateway Timeout" }, status: 504 };
  const recusa = { error: { code: "23505", message: "duplicate key" }, status: 409 };

  const primeira = await roda([ok]);
  conferir("passando de primeira, chama uma vez só", primeira.chamadas === 1, `chamou ${primeira.chamadas}`);
  const naSegunda = await roda([engasgo, ok]);
  conferir("engasgou e passou na segunda: duas chamadas e sem erro", naSegunda.chamadas === 2 && !naSegunda.r.error, `chamou ${naSegunda.chamadas}`);
  const semPassar = await roda([engasgo]);
  conferir("engasgo sempre: para em três tentativas e devolve o erro", semPassar.chamadas === 3 && !!semPassar.r.error, `chamou ${semPassar.chamadas}`);
  const recusou = await roda([recusa]);
  conferir("recusa do banco: uma chamada só, sem insistir", recusou.chamadas === 1, `chamou ${recusou.chamadas}`);

  // As ligações: a rota usa a regra, e usa a FÁBRICA (promessa já começada
  // não dá para repetir).
  const rota = readFileSync(new URL("../app/api/funil/route.ts", import.meta.url), "utf8");
  conferir("a rota do funil tenta de novo o insert", /const \{ error, status \} = await comTentativas\(\(\) => admin\.from\("funil_eventos"\)\.insert\(linha\)\)/.test(rota));
  conferir("e o registro diz se foi engasgo ou recusa", /passageiro: transitorio\(\{ error, status \}\)/.test(rota));
  conferir("o /api/dados usa a MESMA regra, sem cópia local", /comTentativas\(fabrica/.test(readFileSync(new URL("../lib/operacao.ts", import.meta.url), "utf8")));
}

// ── O EVENTO SABE QUEM É A PESSOA? (21/09/2026) ────────────────────────────
//
// Medido no banco antes de existir esta conferência: dos 18 tipos de evento,
// catorze chegavam com `user_id` NULO em 100% das linhas, incluindo
// `abriu_app` (471) e `comecou_onboarding` (526). Sem isso, retenção é contada
// por armazenamento de navegador: quem usou no site e depois instalou o app
// vira duas pessoas, e a segunda parece alguém que nunca voltou.
//
// A causa era a assinatura: `userId` é OPÇÃO de `funil()`, e não passar era
// silencioso. Oito das trinta chamadas passavam. Por isso o conserto não foi
// passar nas trinta (isso quebra de novo na trinta e um): o funil pergunta
// sozinho, e estas três asserções guardam as três peças dessa ligação.
{
  const funilTs = readFileSync(new URL("../lib/app/funil.ts", import.meta.url), "utf8");
  const authTsx = readFileSync(new URL("../lib/app/auth.tsx", import.meta.url), "utf8");

  conferir(
    "o evento cai na sessão quando o chamador não diz quem é",
    /userId:\s*o\?\.userId\s*!==\s*undefined\s*\?\s*o\.userId\s*:\s*usuarioDaSessao/.test(funilTs),
    "com `?? null` no lugar, toda chamada que esquecer o userId volta a gravar anônimo",
  );

  conferir(
    "e `null` explícito continua significando 'não identifique'",
    /o\?\.userId\s*!==\s*undefined/.test(funilTs),
    "usando `??`, o null da página pública seria trocado pela sessão sem ninguém pedir",
  );

  conferir(
    "o AuthProvider avisa o funil a cada mudança de sessão",
    /marcaUsuarioDoFunil\(user\?\.id\s*\?\?\s*null\)/.test(authTsx) && /from "\.\/funil"/.test(authTsx),
    "sem este aviso a peça existe e nunca é preenchida, que é pior que não ter",
  );
}

// ── A PLATAFORMA NO DENOMINADOR (28/09/2026) ────────────────────────────────
//
// POR QUE ESTA SEÇÃO EXISTE. Em três dias, três instrumentos diferentes
// erraram do mesmo jeito, e nenhum por descuido de quem escreveu:
//
//   26/09  a anomalia do quiz, "28 no Android contra 2 no iPhone", que com
//          denominador vira 24,1% contra 14,3% e some;
//   28/09  o Vigia, "22 erros em 7 dias", com 11 sendo DOIS aparelhos em loop;
//   28/09  o relatório do Diretor, "28 de ~367 veem o convite de aviso", com
//          337 daqueles 367 na WEB, onde o convite não pode existir.
//
// O terceiro é o que esta régua passa a impedir: `podeConvidar()` começa com
// `notificacoesDisponiveis()`, que é `isNativeApp() && nativePlatform()`. O
// denominador honesto são 446 aparelhos nativos, não 783.
{
  // A lista bate com o mundo: conferida contra o banco em 28/09.
  conferir("o convite de aviso é marcado como nativo", plataformasDe("convite_aviso").join("/") === "android/ios");
  conferir("o clique de baixar é marcado como web", plataformasDe("clicou_baixar").join("/") === "web");
  conferir("a atribuição é marcada como nativa", plataformasDe("atribuicao").join("/") === "android/ios");
  conferir(
    "evento sem trava vale em todas",
    plataformasDe("cadastrou_carro").join("/") === "android/ios/web",
    "marcar de menos esconde plataforma; marcar de mais recusa taxa legítima",
  );

  // A TAXA QUE O DIRETOR PUBLICOU JÁ ERA RECUSÁVEL ANTES DESTA REGRA, e isso
  // é o achado maior: `comecou_onboarding` é ATO e `convite_aviso` é de
  // SESSÃO, então a régua a recusava desde sempre por fluxo sobre estoque. Ela
  // foi publicada assim mesmo. Ou seja, o problema não era só a régua não
  // saber de plataforma: era ninguém passar a taxa pela régua antes de
  // escrever. Guardado aqui para a régua nova não levar crédito que não é dela.
  {
    const r = podeComparar("comecou_onboarding", "convite_aviso");
    conferir(
      "onboarding → convite de aviso é recusado",
      r.ok === false,
      "é a taxa de 28/09 do relatório do Diretor, 28 de ~367",
    );
    conferir(
      "e a recusa mais antiga (ato contra sessão) vem primeiro",
      r.ok === false && /ATO|SESSÃO/.test(r.motivo),
      r.ok === false ? r.motivo : "veio ok",
    );
  }

  // O MESMO DEFEITO num par que chega até a regra nova: os dois são de sessão
  // e por aparelho, e só a plataforma difere.
  {
    const r = podeComparar("viu_aula", "convite_aviso");
    conferir(
      "denominador mais largo que o numerador é recusado",
      r.ok === false,
      "viu_aula acontece nas três plataformas e o convite só nas duas lojas: somar a web infla o de baixo",
    );
    conferir(
      "e o motivo diz onde a taxa VALE",
      r.ok === false && /RECORTADA em android\/ios/.test(r.motivo),
      r.ok === false ? r.motivo : "veio ok",
    );
  }

  // E A REGRA NÃO PODE VIRAR UM MURO. Este par é o que mais interessa no
  // convite, e os DOIS são nativos: a taxa vive dentro das duas lojas e é
  // legítima. A primeira versão desta regra recusava, porque olhava a trava em
  // vez de olhar a DIFERENÇA entre as travas; esta conferência pegou antes de
  // subir.
  conferir(
    "aceitou → permissão concedida continua valendo (os dois são nativos)",
    podeComparar("aceitou_convite_aviso", "permissao_aviso_concedida").ok === true,
    "taxa entre dois eventos presos às MESMAS plataformas é legítima: ela vive ali dentro",
  );
  conferir(
    "e dois eventos sem trava nenhuma continuam comparáveis",
    podeComparar("viu_aula", "consultou_sintoma").ok === true,
  );

  // Sem interseção nenhuma não existe taxa, e o motivo tem que dizer isso.
  {
    const r = podeComparar("clicou_baixar", "convite_aviso");
    conferir("web contra nativo não vira taxa nenhuma", r.ok === false);
    conferir(
      "e o motivo diz que não existe plataforma em comum",
      r.ok === false && /não existe plataforma/.test(r.motivo),
      r.ok === false ? r.motivo : "veio ok",
    );
  }

  conferir("a interseção de dois nativos são as duas lojas", plataformasDaTaxa("convite_aviso", "atribuicao").join("/") === "android/ios");
  conferir("a interseção de web com nativo é vazia", plataformasDaTaxa("clicou_baixar", "convite_aviso").length === 0);

  // A FRONTEIRA QUE IMPEDE O ARQUIVO DE APODRECER: a lista só carrega fato
  // PERMANENTE de plataforma. "O Android não vende" é configuração (a ausência
  // da chave do RevenueCat no build) e cai no dia em que a chave entrar, então
  // mora na ressalva em prosa. Misturar os dois faria a régua mentir no dia da
  // virada, e ninguém iria lembrar de vir aqui.
  conferir(
    "o paywall NÃO é marcado como preso a plataforma",
    SO_NA_PLATAFORMA.viu_paywall === undefined,
    "o modo leitor do Android é configuração, não plataforma: vai na ressalva, senão a régua mente no dia em que a chave entrar",
  );
  // ESTA ASSERÇÃO COBRAVA "modo leitor" ATÉ 02/10/2026, e o mundo virou.
  //
  // Ela existia para garantir que a ressalva explicasse o `iniciou_checkout`
  // zero do Android. Só que o Android passou a VENDER na 2.7: há
  // `iniciou_checkout` com origem `loja-monthly` e `loja-annual` desde 23/09 e
  // uma compra de Play concluída em 25/09. A ressalva seguiu dizendo "não tem
  // botão de compra" e virou a explicação oficial de um zero que já não
  // existia.
  //
  // A LIÇÃO, e é por isso que esta nota é longa: conferência que exige um TEXTO
  // fixo envelhece junto com o texto. O que ela tem de cobrar é que a ressalva
  // continue existindo e continue apontando para onde se confere o fato, não
  // que ela repita uma frase. Por isso agora o que se exige é a ausência da
  // afirmação velha e a presença do lugar onde a verdade é medida.
  conferir(
    "a ressalva do paywall não afirma mais o modo leitor do Android",
    !/modo leitor|não tem botão de compra|nao tem botao de compra/i.test(RESSALVAS.viu_paywall ?? ""),
    `${RESSALVAS.viu_paywall}; o Android vende desde a 2.7 e a frase virou explicação de um zero que não existe mais`,
  );
  conferir(
    "e ela aponta para onde o fato é conferido hoje",
    /lojaConferida/.test(RESSALVAS.viu_paywall ?? ""),
    "sem apontar para a conferência, a ressalva vira opinião que ninguém sabe como contestar",
  );
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) de funil reprovaram.`);
  process.exit(1);
}
console.log(
  "Funil: taxa só sai quando os dois degraus são da mesma natureza, a janela cobre os dois\n" +
    "e existe plataforma em que os dois possam acontecer.",
);
