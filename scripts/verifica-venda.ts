// A compra pendente sobrevive ao login social, e só a ele.
//
// Esta conferência nasce de um defeito real (02/09/2026): o link de venda
// mentorque.com.br/ALE100 levava à tela de entrar, e depois do login com o
// Google a pessoa caía na tela inicial. Sem pagamento e sem cupom. O plano e o
// cupom viviam na MEMÓRIA da página, e login social na web recarrega a página
// inteira: o navegador sai do nosso domínio, vai ao provedor e volta.
//
// O que ela protege, e as duas metades brigam entre si de propósito:
//
//   1. a compra ATRAVESSA uma recarga de página, senão o link não vende
//   2. e não ressuscita depois: consumida, ela some; velha, ela não volta
//
// A segunda metade é o que impede o conserto de virar outro defeito. Uma
// pendência eterna despejaria a pessoa numa tela de pagamento que ela não
// pediu, dias depois, com um cupom que ela já esqueceu.
//
// Rode com: npm run conferir:venda
import { readFileSync } from "node:fs";
import { esqueceVenda, guardaVenda, vendaPendente, veioComprar } from "../lib/app/vendaPendente.ts";
import { googleDaOTeste, opcaoPrincipalDoGoogle } from "../lib/app/opcoesDoGoogle.ts";
import { aindaVale, comoRetomar, VALIDADE_DA_RETOMADA_MS } from "../lib/app/compraARetomar.ts";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}

// Um navegador de mentira, com só a gaveta que a compra pendente usa.
const gaveta = new Map<string, string>();
(globalThis as Record<string, unknown>).window = {
  localStorage: {
    getItem: (k: string) => gaveta.get(k) ?? null,
    setItem: (k: string, v: string) => void gaveta.set(k, v),
    removeItem: (k: string) => void gaveta.delete(k),
  },
};

const CHAVE = "mq-venda-pendente";

// ── 1. o caso do relato: /ALE100, login, pagamento ──────────────────────────
//
// A recarga do login social é simulada do jeito honesto: ninguém guarda nada
// nesta "página", a gaveta já chega escrita pela página ANTERIOR. É o que faz
// esta conferência morder se alguém devolver o plano para a memória: um
// `useRef` não estaria escrito aqui.
{
  gaveta.clear();
  gaveta.set(CHAVE, JSON.stringify({ plano: "monthly", direto: true, cupom: "ALESSANDRO1MES", t: Date.now() - 12_000 }));

  const v = vendaPendente();
  conferir("a compra sobrevive à recarga do login social", v !== null);
  conferir("o plano volta inteiro", v?.plano === "monthly", `veio ${v?.plano}`);
  conferir("o cupom volta inteiro", v?.cupom === "ALESSANDRO1MES", `veio ${v?.cupom}`);
  conferir("o link de venda continua indo DIRETO ao pagamento", v?.direto === true);
}

// ── 2. ida e volta pela nossa própria escrita ───────────────────────────────
{
  gaveta.clear();
  guardaVenda({ plano: "annual", direto: true, cupom: "PREMIUM30" });
  const v = vendaPendente();
  conferir("o que foi guardado é o que volta", v?.plano === "annual" && v?.cupom === "PREMIUM30" && v?.direto === true);
}

// ── 3. o onboarding para no paywall, não no pagamento ───────────────────────
//
// A distinção existe porque são pessoas diferentes: quem clicou no link de
// venda já foi convencido, quem está no onboarding ainda está conhecendo.
{
  gaveta.clear();
  guardaVenda({ plano: "monthly", direto: false });
  const v = vendaPendente();
  conferir("compra do onboarding não é direta", v?.direto === false);
  conferir("e não inventa cupom", v?.cupom === undefined, `veio ${v?.cupom}`);
}

// ── 4. consumida, some ──────────────────────────────────────────────────────
//
// É esta linha que mantém de pé a regra antiga: recarregar a página depois de
// chegar ao pagamento não pode reabrir compra nenhuma.
{
  gaveta.clear();
  guardaVenda({ plano: "annual", direto: true });
  esqueceVenda();
  conferir("compra consumida não volta na recarga", vendaPendente() === null);
}

// ── 5. velha, não ressuscita ────────────────────────────────────────────────
{
  gaveta.clear();
  gaveta.set(CHAVE, JSON.stringify({ plano: "annual", direto: true, cupom: "PREMIUM30", t: Date.now() - 45 * 60 * 1000 }));
  conferir("compra de 45 minutos atrás não empurra pagamento nenhum", vendaPendente() === null);
  conferir("e sai da gaveta ao ser recusada", gaveta.get(CHAVE) === undefined);
}

// ── 5b. E O PISO DA VALIDADE, que faltava ───────────────────────────────────
//
// Achado do Guardião em 03/10/2026, plantando o valor em vez do código. A
// validade era conferida só por cima, pela linha dos 45 minutos, o que prende
// o TETO contra a pendência eterna. Por baixo, `VALIDADE_MS` podia cair para
// 60 segundos sem reprovar nada aqui.
//
// E um minuto não atravessa um login de verdade. O caminho é sair do nosso
// domínio, escolher a conta no Google, às vezes digitar a senha, às vezes
// esperar o código de dois fatores, e voltar. Quem passa de um minuto nisso
// volta para o app sem pagamento e sem cupom, que é literalmente o relato de
// 02/09 que fez este arquivo existir.
//
// Cinco minutos é o piso honesto: folgado para um login lento e muito longe do
// teto de meia hora, então ele não vira uma segunda definição da constante.
{
  gaveta.clear();
  gaveta.set(
    CHAVE,
    JSON.stringify({ plano: "annual", direto: true, cupom: "PREMIUM30", t: Date.now() - 5 * 60 * 1000 }),
  );
  const v = vendaPendente();
  conferir(
    "compra de 5 minutos atrás ainda leva ao pagamento (login lento)",
    v !== null && v.cupom === "PREMIUM30",
    "se isto reprovar, VALIDADE_MS encolheu e o link de venda para de vender para quem demora no login",
  );
}

// ── 6. gaveta vazia ou suja não vira compra ─────────────────────────────────
{
  gaveta.clear();
  conferir("abertura limpa não abre pagamento", vendaPendente() === null);

  gaveta.set(CHAVE, "isto não é json");
  conferir("lixo na gaveta não vira compra", vendaPendente() === null);

  gaveta.set(CHAVE, JSON.stringify({ plano: "vitalicio", direto: true, t: Date.now() }));
  conferir("plano que não existe não vira compra", vendaPendente() === null);

  gaveta.set(CHAVE, JSON.stringify({ plano: "annual", direto: true }));
  conferir("compra sem carimbo de tempo não vira compra", vendaPendente() === null);
}


// ── a volta do login social: "ainda não sei" não é "não tem sessão" ─────────
//
// O DEFEITO, medido em 03/09/2026 com o link do e-mail de lançamento na rua:
// quem clicava DESLOGADO ia para o login, entrava com o Google e voltava para
// a tela inicial, sem passar pelo pagamento. Já logado, o mesmo link
// funcionava. Foi o próprio dono quem isolou os dois casos.
//
// A causa: `user` nasce `null` em duas situações diferentes, "não tem sessão"
// e "ainda não sei". Na volta do login social a página recarrega inteira e a
// sessão é lida de forma assíncrona; nesse intervalo a pessoa ESTÁ logada e o
// `user` ainda é nulo. O código concluía "deslogada" e a empurrava de volta
// para a tela de entrar, e de lá não saía mais: o `back()` do login só roda
// dentro do clique, e na volta ninguém clica.
//
// A conferência é de TEXTO, e é a segunda melhor opção. A primeira seria a
// suíte de navegador, mas ela precisaria de uma sessão do Supabase forjada
// para reproduzir o intervalo. Fica anotado como dívida: a suíte de venda hoje
// confere que o armazenamento sobrevive à recarga e NUNCA confere que o app
// navega para o pagamento depois, e foi exatamente por isso que ela passou
// verde com este defeito de pé.
//
// Sem comentários, pela lição de 03/09: aqui todo comentário cita código, e
// busca sem essa limpeza aprova a explicação do conserto em vez do conserto.
{
  const semComentarios = (f: string) =>
    f.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
  const fonte = semComentarios(readFileSync(new URL("../lib/app/aberturaDoApp.ts", import.meta.url), "utf8"));
  const gancho = fonte.slice(fonte.indexOf("export function usePlanoPendente"), fonte.indexOf("export function useRotaDeAviso"));

  conferir("o gancho pega o `ready` do useAuth", /useAuth\(\)/.test(gancho) && /\bready\b/.test(gancho));
  conferir(
    "e ESPERA a sessão antes de decidir que não há usuário",
    gancho.indexOf("if (!ready) return;") > -1 &&
      gancho.indexOf("if (!ready) return;") < gancho.indexOf("if (!user)"),
    "sem isso, quem volta do login social é mandado de volta ao login e fica preso lá"
  );
  conferir("o `ready` entra nas dependências do efeito", /\[venda, user, ready, view\]/.test(gancho));
}

// ── O PORTÃO DO ONBOARDING DEIXA PASSAR QUEM VEIO COMPRAR ──────────────────
//
// O defeito de 05/09/2026, que sobreviveu ao conserto de 02/09 porque era em
// outro lugar. Todo o tratamento do link de venda mora em `usePlanoPendente`,
// que é chamado dentro do Shell. E o Shell só nasce quando `s.onboarded` é
// verdadeiro. Num aparelho novo, que é o de qualquer pessoa para quem esse
// link é mandado, nascia o OnboardingFlow: o plano e o cupom nunca eram lidos
// da URL, e a pessoa fazia cinco páginas de apresentação até cair no Início.
//
// O rastro que provou, no minuto do teste do dono: `comecou_onboarding` com
// utm_campaign = ale100, e o `viu_paywall` seguinte com origem "direto", que é
// o paywall aberto por conta própria. Se a venda pendente tivesse guiado a
// navegação, seria "onb-monthly", ou seria o checkout, que nem emite o evento.
{
  const semComentarios2 = (f: string) =>
    f.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
  const portao = semComentarios2(readFileSync(new URL("../app/app/page.tsx", import.meta.url), "utf8"));

  conferir(
    "o portão do onboarding pergunta se a pessoa veio comprar",
    /veioComprar\(\)/.test(portao),
    "sem isto o link de venda vira apresentação de cinco páginas em aparelho novo"
  );
  conferir(
    "e quem já é premium também passa direto",
    /s\.premium/.test(portao),
    "onboarded é recalculado como `onboarded && vehicles.length > 0`, então quem paga e ainda não " +
      "cadastrou carro voltaria a ver as cinco páginas de venda depois de pagar"
  );
  // A TELA DE LOGIN PRECISA SE FECHAR SOZINHA quando a sessão chega.
  //
  // O DEFEITO (07/09/2026): a pessoa toca em "entrar com Google" no app do
  // Android, faz todo o processo, e volta para A MESMA TELA pedindo login.
  // Parece que falhou, e não falhou: em seis segundos a conta nasceu, o funil
  // gravou o `cadastro` COM a conta ligada, e a nuvem recebeu o carro dela.
  // Quem não percebeu o login foi a tela.
  //
  // A causa: no app nativo o login social devolve `deferred`, porque abre o
  // navegador do sistema e volta na hora. A tela recebia isso e parava; a
  // sessão chegava depois, pelo deep link, sem ninguém olhando. NA WEB nunca
  // apareceu, porque lá a volta do provedor recarrega a página e a tela é
  // remontada do zero. Defeito que só existe onde não há recarga.
  {
    const tela = semComentarios2(readFileSync(new URL("../components/app/screens/Auth.tsx", import.meta.url), "utf8"));
    conferir(
      "a tela de login lê a sessão",
      /useAuth\(\)/.test(tela) && /\buser\b/.test(tela.split("useAuth()")[0] + tela.split("useAuth()")[1]?.slice(0, 200)),
      "sem ler `user` ela não tem como saber que o login aconteceu"
    );
    conferir(
      "a tela de login se fecha quando a sessão aparece",
      /if\s*\(\s*user[^)]*\)\s*back\(\)/.test(tela),
      "o login social nativo devolve `deferred` e a tela para; sem este efeito ela fica pedindo login " +
        "para quem já entrou, que é indistinguível de o login ter falhado"
    );
  }

  conferir(
    "e a pergunta vem ANTES de escolher o onboarding",
    portao.indexOf("veioComprar()") > -1 &&
      portao.indexOf("veioComprar()") < portao.lastIndexOf("OnboardingFlow"),
    "perguntar depois do return não muda nada"
  );

  // ── O PORTÃO DE CONTA DENTRO DO PAYWALL (18/09/2026) ──────────────────────
  //
  // O achado do CRO, provado por ele no navegador: os seis caminhos de compra
  // desviavam para o login ANTES de emitir evento, então quem não tem conta
  // sumia sem rastro, e o zero de `iniciou_checkout` não separava "não quis"
  // de "foi barrado pela conta". Pior: a pessoa criava a conta e voltava para
  // a tela inicial, tendo que achar o paywall de novo sozinha, enquanto o
  // mecanismo que resolve isso já existia e era usado só pelo link de venda.
  //
  // Conferência de texto porque o alvo é um componente de tela com seis
  // caminhos assíncronos que dependem de loja. O elo que ela cobra é o que,
  // quando faltou, deixou o defeito de pé: o portão ser UM só, e ele fazer as
  // três coisas.
  {
    const paywall = semComentarios2(readFileSync(new URL("../components/app/screens/Subscribe.tsx", import.meta.url), "utf8"));

    conferir(
      "o portão de conta do paywall é um só",
      (paywall.match(/if \(!user\) return paraLogin\(/g) ?? []).length === 6,
      `achei ${(paywall.match(/if \(!user\) return paraLogin\(/g) ?? []).length} de 6; ` +
        "portão copiado é portão que esquece uma das três coisas em um dos caminhos",
    );
    conferir(
      "nenhum caminho desvia para o login sem passar por ele",
      !/if \(!user\) \{[^}]*go\(\{ name: "auth" \}\)/.test(paywall),
      "era assim que os seis estavam, e era por isso que a tentativa não existia",
    );
    conferir(
      "o portão REGISTRA a tentativa de quem não tem conta",
      /const paraLogin = [\s\S]{0,200}funil\("tentou_assinar", \{[^}]*\}\)/.test(paywall),
      "sem isto o fundo do funil continua parecendo parado",
    );
    // UMA VEZ POR SESSÃO, e não a cada toque. É o que torna a razão
    // `viu_paywall` → `tentou_assinar` legítima: os dois passam a ser eventos
    // de sessão, medidos pela mesma régua. Sem o `umaVez`, quem toca em três
    // botões vira três tentativas e a razão passa de um.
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
    conferir(
      "e uma vez por sessão, como o viu_paywall",
      /^[ \t]*funil\("tentou_assinar", \{ umaVez: true, chave: "tentou_assinar"/m.test(paywall),
      "natureza declarada como 'sessao' em lib/funilCorreto.ts exige a marca aqui",
    );
    conferir(
      "e GUARDA a compra para devolver a pessoa depois do login",
      /guardaVenda\(\{ plano, direto: false \}\)/.test(paywall),
    );
    // `direto: false` não é detalhe de estilo: é o que separa navegação de
    // cobrança. Com `true`, quem criasse a conta cairia direto no pagamento,
    // e isso é decisão do dono, não de uma rodada de CRO.
    conferir(
      "e NUNCA com `direto: true`, que mandaria direto ao pagamento",
      !/guardaVenda\(\{[^}]*direto: true[^}]*\}\)/.test(paywall),
      "de dentro do app a pessoa volta ao paywall e escolhe de novo; ir ao checkout é do link de venda",
    );
    conferir(
      "o evento novo está na lista fechada da rota",
      /"tentou_assinar"/.test(semComentarios2(readFileSync(new URL("../app/api/funil/route.ts", import.meta.url), "utf8"))),
      "sem estar na lista, a rota recusa com evento_invalido e o registro some",
    );
  }

  // E a função em si responde pelas duas fontes: a URL de quem acabou de
  // clicar, e o armazenamento de quem está voltando do login com a URL limpa.
  esqueceVenda();
  conferir("sem link e sem pendência, não veio comprar", veioComprar() === false);
  guardaVenda({ plano: "monthly", direto: true, cupom: "ALESSANDRO1MES" });
  conferir("com pendência guardada, veio comprar", veioComprar() === true, "é o caso da volta do login social");
  esqueceVenda();
  conferir("consumida a pendência, deixa de valer", veioComprar() === false);
}

// ── OS IDENTIFICADORES DA PLAY BATEM COM O QUE O APP PROCURA ────────────────
//
// POR QUE ISTO EXISTE (27/09/2026). O dono decidiu ligar a venda no Android, e
// a trava é só a chave no build: o código está pronto há semanas. O trabalho
// que sobra é digitar nomes no painel da Google Play, e é aí que esta ligação
// costuma quebrar.
//
// O MODO DE FALHA, e ele é traiçoeiro: se uma oferta for criada com id
// diferente do que o app procura, o RevenueCat devolve a lista de pacotes
// VAZIA. O paywall abre sem preço e sem botão, que é **visualmente idêntico ao
// modo leitor**. Não dá erro, não gera relato, e a conclusão natural de quem
// olha é "a chave não pegou" — investigando o lugar errado.
//
// A defesa possível daqui é modesta e vale: garantir que exista UM lugar onde
// os nomes estão escritos para copiar, e que esse lugar não se afaste do
// código. Renomear uma oferta no `Subscribe.tsx` sem atualizar o documento (ou
// o contrário) passa a reprovar.
//
// O QUE ELA NÃO ALCANÇA, e isso se diz: o painel da Play. Se o nome estiver
// certo aqui e errado lá, só o roteiro de aparelho pega, e é por isso que ele
// está escrito no fim do documento.
{
  const leia = (caminho: string) => readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8");
  const doc = leia("docs/lojas/venda-no-android.md");
  const subscribe = leia("components/app/screens/Subscribe.tsx");
  const perfil = leia("components/app/screens/Profile.tsx");
  const compras = leia("lib/app/purchases.ts");

  // As ofertas do Google que o app procura pelo nome, e onde cada uma é pedida.
  const ofertas: [string, string, string][] = [
    ["exit10", "Subscribe.tsx", subscribe],
    ["exit25", "Subscribe.tsx", subscribe],
    ["save30", "Profile.tsx", perfil],
  ];
  for (const [id, onde, fonte] of ofertas) {
    conferir(
      `a oferta ${id} continua sendo pedida em ${onde}`,
      new RegExp(`googleOffer\\([^)]*"${id}"\\)`).test(fonte),
      "se o código parou de pedir, o documento está mandando criar oferta que ninguém usa"
    );
    // NA LINHA DA TABELA, e não em qualquer lugar do documento. A primeira
    // versão desta linha só perguntava se o nome aparecia no texto, e não
    // mordeu o defeito plantado: trocar a linha da TABELA deixava o nome vivo
    // na prosa do roteiro de aparelho, três seções abaixo. A tabela é a que
    // alguém copia para o painel da Play; a prosa não.
    conferir(
      `e a TABELA do documento manda criar a oferta ${id}`,
      new RegExp("^\\|\\s*`" + id + "`\\s*\\|", "m").test(doc),
      "sem o nome na tabela de identificadores, ele é digitado de memória no painel da Play e sai diferente"
    );
  }

  // Os dois tipos de pacote do RevenueCat. Se alguém trocar por identificador
  // próprio no código, o offering montado pelo documento para de casar.
  for (const tipo of ["MONTHLY", "ANNUAL"]) {
    conferir(
      `o app continua procurando o pacote ${tipo}`,
      subscribe.includes(`"${tipo}"`) || perfil.includes(`"${tipo}"`),
      "o documento manda arrastar o plano base para esse tipo no offering"
    );
  }

  // A chave é o interruptor, e o documento inteiro se apoia nisso.
  conferir(
    "a venda no Android continua dependendo SÓ da chave",
    /NEXT_PUBLIC_REVENUECAT_ANDROID_KEY/.test(leia("lib/app/wrapper.ts")),
    "se o interruptor mudar de lugar, o passo 3 do documento passa a mandar configurar coisa nenhuma"
  );

  // A compra de OFERTA é comprada pela opção dela, com purchaseSubscriptionOption.
  conferir(
    "a oferta é comprada com purchaseSubscriptionOption",
    /purchaseSubscriptionOption/.test(subscribe) && /purchaseSubscriptionOption/.test(compras),
    "a oferta de saída precisa ser comprada pela opção dela"
  );

  // O BOTÃO PRINCIPAL ESCOLHE A OPÇÃO, NO ANDROID (18/10/2026).
  //
  // O comentário que morava aqui dizia que o `purchasePackage` nunca escolhe
  // uma oferta do desenvolvedor sozinho. O pedido do Play de 25/09 provou o
  // contrário: o botão do mensal vendeu a `save30`, a oferta de retenção. A
  // regra agora é explícita, e esta conferência cobra a regra e quem a usa.
  const op = (id: string, base = false) => ({ id, productId: "annual100", isBasePlan: base });
  const pacote = (...ids: [string, boolean?][]) => ({ identifier: "$rc_annual", product: { subscriptionOptions: ids.map(([i, b]) => op(i, !!b)) } });
  const comTudo = pacote(["annual", true], ["annual:exit10"], ["annual:exit25"], ["annual:teste7"]);
  const semTeste = pacote(["annual", true], ["annual:exit10"], ["annual:exit25"]);
  conferir("com o teste disponível, o botão compra o teste", opcaoPrincipalDoGoogle(comTudo)?.id === "annual:teste7", String(opcaoPrincipalDoGoogle(comTudo)?.id));
  conferir("sem o teste, compra o plano cheio, nunca o desconto", opcaoPrincipalDoGoogle(semTeste)?.id === "annual", String(opcaoPrincipalDoGoogle(semTeste)?.id));
  conferir("sem opções do Google, devolve nulo (o iPhone segue com purchasePackage)", opcaoPrincipalDoGoogle({ identifier: "x", product: {} }) === null);
  conferir("a tela sabe que o teste existe", googleDaOTeste(comTudo) === true && googleDaOTeste(semTeste) === false && googleDaOTeste({ identifier: "x" }) === null);
  conferir(
    "a compra principal do Android usa a opção escolhida",
    /nativePlatform\(\) === "android" \? opcaoPrincipalDoGoogle\(pkg\) : null/.test(subscribe) &&
      /opcao\s*\?\s*await p\?\.purchaseSubscriptionOption\(\{ subscriptionOption: opcao \}\)/.test(subscribe),
    "sem isso, o RevenueCat escolhe a opção mais barata, e foi assim que o mensal saiu com a oferta de retenção",
  );
  conferir(
    "e a tela não promete teste a quem a loja não vai dar",
    /semTeste \? sub\.ctaSemTeste : sub\.trialCta/.test(subscribe),
  );
}

// ── A COMPRA RETOMADA DEPOIS DA CONTA (26/10/2026) ──────────────────────────
//
// O dono decidiu que quem toca em assinar sem conta tem a compra reaberta
// depois do login. A suíte de navegador `pos-conta` prova o botão do site; os
// da loja e das ofertas de saída só existem no aparelho, então a decisão de
// QUAL passo reabrir é conferida aqui, botão por botão. Errar aqui é abrir a
// folha do anual para quem tocou no mensal, ou uma oferta que a pessoa não
// pediu.
{
  const casos: [string, "annual" | "monthly", string][] = [
    ["loja-monthly", "monthly", "loja:monthly"],
    ["loja-annual", "annual", "loja:annual"],
    ["web-monthly", "monthly", "site:monthly"],
    ["web-annual", "annual", "site:annual"],
    ["web-exit10", "annual", "oferta10"],
    ["web-exit25", "annual", "oferta25"],
    ["oferta-exit10", "annual", "oferta10"],
    ["oferta-exit25", "annual", "oferta25"],
    ["um-botao-que-nao-existe", "annual", "nada"],
  ];
  for (const [origem, plano, espera] of casos) {
    const r = comoRetomar({ origem, plano });
    const obtido = !r ? "nada" : "plano" in r ? `${r.tipo}:${r.plano}` : r.tipo;
    conferir(`o botão ${origem} retoma ${espera}`, obtido === espera, `retomou ${obtido}`);
  }
  const agora = 1_800_000_000_000;
  conferir("a retomada de agora vale", aindaVale({ origem: "loja-annual", plano: "annual", t: agora }, agora));
  conferir("a retomada passa da validade e deixa de valer", !aindaVale({ origem: "loja-annual", plano: "annual", t: agora - VALIDADE_DA_RETOMADA_MS - 1 }, agora));
  conferir("relógio voltando não ressuscita retomada", !aindaVale({ origem: "loja-annual", plano: "annual", t: agora + 60_000 }, agora));
  conferir("a validade é curta: no máximo meia hora", VALIDADE_DA_RETOMADA_MS <= 30 * 60 * 1000);
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) da compra pendente reprovaram.`);
  process.exit(1);
}
console.log(
  "Compra pendente: atravessa o login social, e some depois de usada ou velha.\n" +
    "Venda no Android: os identificadores do documento batem com os que o app procura."
);
