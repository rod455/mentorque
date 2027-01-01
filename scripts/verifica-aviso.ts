// Aviso que promete uma tela tem de abrir aquela tela.
//
// Esta conferência nasce de um relato do dono (03/09/2026): o lembrete das 9h
// diz "responda a pergunta do dia", a pessoa toca, e o app abre no Início. O
// aviso fez a parte difícil, que é trazer a pessoa de volta, e jogou fora o
// resultado no último passo.
//
// A causa era uma AUSÊNCIA, e é por isso que esta conferência é do jeito que
// é: não havia ouvinte de toque em lugar nenhum do app, e os avisos não
// carregavam destino. Nada estava errado, só faltava tudo. Conferência de
// lógica pura não pega ausência de ligação, então aqui vão os dois tipos:
//
//   1. a lógica da rota pendente, exercitada de verdade (é código sem import,
//      justamente para o node conseguir abrir);
//   2. as LIGAÇÕES, conferidas no texto dos arquivos. Conferir código lendo
//      texto é grosseiro e a gente sabe: o que salva é que cada asserção
//      aponta para um elo que, quando faltou, deixou o defeito de pé. Se o elo
//      mudar de forma, esta conferência reprova e alguém vem aqui reescrever a
//      asserção, que é bem melhor do que o silêncio de hoje.
//
// O que ela NÃO alcança: o comportamento do aparelho de verdade. Se o
// Capacitor mudar o nome do evento, ou o Android parar de entregar o `extra`,
// só o toque num celular na mão descobre. Por isso o roteiro de toque continua
// no checklist de release.
//
// Rode com: npm run conferir:aviso
import { manhasDoQuiz, quandoSaiOProximo } from "../lib/app/manhasDoQuiz.ts";
import { anotaRota, aoAnotarRota, esqueceRota, nomeDeRota, rotaPendente } from "../lib/app/rotaPendente.ts";
import { nomeDoAviso } from "../lib/app/avisoTocado.ts";
import { avisosDasDatas } from "../lib/app/datasDoCarro.ts";
import { espelhaOAparelho } from "../lib/app/espelhoDoAviso.ts";
import { quandoAvisarCarroParado } from "../lib/app/carroParado.ts";
import { proximoAvisoDeVencida } from "../lib/app/revisaoVencida.ts";
import { proximaAulaDaTrilha, quandoAvisarTrilha } from "../lib/app/ritmoDaTrilha.ts";
import { QUIZ_ZERADO } from "../lib/app/quiz/sequencia.ts";
import { existsSync, readFileSync } from "node:fs";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}

/**
 * O arquivo SEM COMENTÁRIOS, e isto não é capricho: é um defeito que esta
 * conferência já deixou passar, na primeira vez em que foi provada.
 *
 * O teste era procurar `rota: "quiz"` no lembreteQuiz.ts. Tirei essa linha do
 * código de propósito, para ver a conferência gritar, e ela aprovou: o
 * COMENTÁRIO logo acima explica o conserto citando `rota: "quiz"`, e o texto
 * do comentário satisfazia a busca. Ou seja, a conferência estava conferindo a
 * documentação do conserto, não o conserto. Neste repositório, onde os
 * comentários explicam o porquê e citam código o tempo todo, isso ia acontecer
 * em qualquer conferência de texto que alguém escrevesse depois.
 *
 * A limpeza é grosseira (um `//` dentro de um texto entre aspas leva o resto da
 * linha junto), e serve mesmo assim: ela só pode fazer uma asserção reprovar à
 * toa, nunca passar à toa, e reprovar à toa traz alguém aqui olhar.
 */
function semComentarios(fonte: string): string {
  // O `/*` SÓ ABRE COMENTÁRIO QUANDO VEM DEPOIS DE ESPAÇO ou de começo de
  // linha, e essa exigência é conserto de um defeito desta função, encontrado
  // em 07/09/2026 ao conferir a foto de perfil.
  //
  // O Perfil tem `accept="image/*"`. Sem a exigência, aquele `/*` no meio da
  // palavra abria um comentário que só fechava no `*/` seguinte, em outro
  // lugar do arquivo, e TUDO no meio sumia da conferência. O sintoma foi uma
  // asserção nova reprovando em código correto, o que é o lado bom de errar:
  // trouxe alguém aqui olhar. O lado ruim é o que já estava acontecendo calado,
  // porque as asserções que caíam naquele trecho apagado não conferiam nada.
  //
  // Em código de verdade um bloco de comentário sempre começa em espaço ou no
  // início da linha, então a exigência não perde comentário nenhum.
  return fonte.replace(/(^|\s)\/\*[\s\S]*?\*\//g, "$1 ").replace(/\/\/.*$/gm, " ");
}

const leia = (caminho: string) => semComentarios(readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8"));

// ── a lógica da rota pendente ───────────────────────────────────────────────
{
  esqueceRota();
  conferir("sem toque, não há rota pendente", rotaPendente() === null);

  conferir("quiz é uma rota conhecida", nomeDeRota("quiz") === "quiz");
  conferir("rota inventada é ignorada", nomeDeRota("checkout") === null);
  conferir("aviso sem destino é ignorado", nomeDeRota(undefined) === null);
  conferir("destino que não é texto é ignorado", nomeDeRota({ rota: "quiz" }) === null);

  // O payload de um push vem de fora do app. Um nome desconhecido não pode
  // derrubar nada nem empurrar o app para lugar nenhum.
  anotaRota("../../admin");
  conferir("payload estranho não vira rota", rotaPendente() === null);

  anotaRota("quiz");
  conferir("toque no aviso do quiz anota a rota", rotaPendente() === "quiz");

  esqueceRota();
  conferir("consumida uma vez, a rota não volta", rotaPendente() === null);
}

// ── o app fechado: o toque chega ANTES de a tela existir ────────────────────
//
// É o caso normal, não o raro: a pessoa toca no aviso com o app fechado. A
// anotação acontece primeiro e o roteador assina depois, então assinar TEM de
// consumir o que já está lá. Foi por isto que a rota é guardada em vez de só
// ser anunciada.
{
  esqueceRota();
  anotaRota("quiz");
  const ouvido: { rota: string | null } = { rota: null };
  const cancelar = aoAnotarRota(() => { ouvido.rota = rotaPendente(); });
  // Assinar não avisa sozinho; quem assina consome na hora também. Simula o
  // gancho: consome ao assinar e continua ouvindo.
  const naAssinatura = rotaPendente();
  conferir("quem assina depois do toque ainda encontra a rota", naAssinatura === "quiz");
  esqueceRota();

  // E o app JÁ ABERTO: o toque chega com o roteador de pé, e aí o aviso é que
  // acorda quem estava ouvindo.
  anotaRota("quiz");
  conferir("com o app aberto, o toque avisa quem está ouvindo", ouvido.rota === "quiz");
  cancelar();
  esqueceRota();

  ouvido.rota = null;
  anotaRota("quiz");
  conferir("depois de cancelar, ninguém é mais avisado", ouvido.rota === null);
  esqueceRota();
}

// ── as ligações que faltavam ────────────────────────────────────────────────
{
  const notificacoes = leia("lib/app/notificacoes.ts");
  const lembrete = leia("lib/app/lembreteQuiz.ts");
  const abertura = leia("lib/app/aberturaDoApp.ts");
  const shell = leia("components/app/Shell.tsx");
  const push = leia("lib/app/push.ts");
  // O transporte saiu da rota para lib/push/transporte.ts em 12/09/2026 (a
  // jornada de e-mail e push usa o mesmo caminho); é lá que a rota viaja.
  const rotaEnviar = leia("lib/push/transporte.ts");

  // 1. o aviso local carrega destino
  conferir(
    "o aviso agendado leva o destino no `extra`",
    /extra:\s*\{\s*rota:/.test(notificacoes),
    "sem `extra` o toque chega ao app sem dizer de onde veio"
  );
  conferir(
    "o lembrete do quiz pede a rota do quiz",
    /rota:\s*"quiz"/.test(lembrete),
    "era exatamente isto que faltava: o aviso abria o app no Início"
  );

  // 2. alguém ESCUTA o toque, dos dois lados
  conferir("há ouvinte de toque no aviso local", /addListener\(\s*"localNotificationActionPerformed"/.test(notificacoes));
  conferir("há ouvinte de toque no push", /addListener\(\s*"pushNotificationActionPerformed"/.test(push));

  // 3. o app liga os ouvintes na abertura e CONSOME a rota
  conferir("a abertura liga o ouvinte do aviso local", /ouvirToqueEmAviso\(\)/.test(abertura));
  conferir("a abertura liga o ouvinte do push", /ouvirToqueEmPush\(\)/.test(abertura));
  conferir(
    "a rota pendente vira navegação",
    /rotaPendente\(\)/.test(abertura) && /go\(\{\s*name:\s*"quiz"\s*\}\)/.test(abertura)
  );
  conferir(
    "esquece a rota ANTES de navegar",
    abertura.indexOf("esqueceRota()") < abertura.indexOf('go({ name: "quiz" })'),
    "esquecer depois faria o quiz reabrir sozinho a cada remontagem"
  );

  // 4. e o gancho está montado de verdade. Gancho que ninguém chama é código
  //    morto que parece conserto.
  conferir("o Shell chama o gancho", /useRotaDeAviso\(\)/.test(shell));

  // 5. o push do servidor sabe mandar destino
  conferir("o envio de push aceita rota", /data:\s*\{\s*rota\s*\}/.test(rotaEnviar), "FCM: o destino vai no `data`");
  conferir("o envio para o iPhone leva a rota ao lado do `aps`", /aps:.*\.\.\.\(rota/.test(rotaEnviar));

  // 5b. O REGISTRO DO TOKEN NÃO CALA (12/09/2026: avisos ligados no iPhone do
  //     dono, token nenhum no banco, e nenhum jeito de saber por quê).
  const erros = leia("lib/app/erros.ts");
  conferir("existe relatarPush", /export function relatarPush\(/.test(erros));
  conferir("o registro recusado pelo sistema vira relato", /addListener\(\s*"registrationError"[\s\S]{0,200}relatarPush\(/.test(push), "o motivo da Apple só existia no console do Xcode");
  // 15/09/2026: "sem sessão" DEIXOU de ser saída sem registro. O aparelho
  // virou dono possível do token (decisão do dono, depois de o Vigia mostrar
  // que no Android ninguém tem conta), então quem não tem sessão agora
  // registra pelo anon_id. A única saída silenciosa que sobrou é o aparelho
  // sem identidade nenhuma, e a intenção desta linha continua a mesma: nenhum
  // caminho sai daqui sem dizer por quê. O comportamento novo tem a sua
  // própria conferência em npm run conferir:push.
  conferir("aparelho sem dono nenhum vira relato", /if \(!dono\) \{[\s\S]{0,300}relatarPush\(/.test(push));
  conferir("permissão do sistema não concedida vira relato", /permissao !== "granted"[\s\S]{0,200}relatarPush\(/.test(push));
  conferir("register() que lança vira relato", /catch \(e\) \{[\s\S]{0,300}relatarPush\(`register\(\)/.test(push));

  // 5c. NO IPHONE, O TOKEN DA APPLE PRECISA SER REPASSADO AO PLUGIN.
  //     O plugin só escuta a notificação capacitorDidRegisterForRemoteNotifications
  //     (PushNotificationsPlugin.swift), e quem a publica é o AppDelegate do
  //     app. Sem isso, register() resolve, a Apple entrega o token, e o
  //     plugin nunca dispara "registration". Foi o silêncio de 12/09/2026:
  //     desde o primeiro build com push (28/08) nenhum iPhone gravou token.
  const appDelegate = leia("ios/App/App/AppDelegate.swift");
  conferir(
    "o AppDelegate repassa o token da Apple ao plugin",
    /didRegisterForRemoteNotificationsWithDeviceToken[\s\S]{0,200}\.capacitorDidRegisterForRemoteNotifications/.test(appDelegate),
    "sem o post, o token morre no AppDelegate e o registro cala para sempre"
  );
  conferir(
    "o AppDelegate repassa a recusa da Apple ao plugin",
    /didFailToRegisterForRemoteNotificationsWithError[\s\S]{0,200}\.capacitorDidFailToRegisterForRemoteNotifications/.test(appDelegate)
  );
  // E o plugin tem que estar no pacote do iPhone. O Codemagic roda `cap sync
  // ios`, que regenera este arquivo, mas o que está no repositório é o que
  // se lê; se divergir do includePlugins, alguém vai se enganar.
  const pacote = leia("ios/App/CapApp-SPM/Package.swift");
  conferir("o pacote do iPhone inclui o plugin de push", /CapacitorPushNotifications/.test(pacote), "rode `npx cap update ios` e commite o Package.swift");

  // 6. A PONTE DA PERMISSÃO É ATRAVESSADA NUM LUGAR SÓ.
  //
  // `checkPermissions` desce até `com.getcapacitor.Bridge.getPermissionStates`,
  // que no Capacitor 8.5.0 desreferencia `plugin.getPluginHandle()` sem checar
  // nulo. Handle nulo ali é NullPointerException no fio principal, ou seja,
  // MORTE DO PROCESSO, e nenhum `try/catch` de JavaScript pega isso. Aconteceu
  // com um cliente na 1.6, registrado nos Android vitals em 02/09/2026.
  //
  // Cada chamada nova é um bilhete de rifa nesse sorteio, e o caminho do quiz
  // já tirou dois de uma vez. Por isso existe UMA função guardando a resposta
  // (`estadoDaPermissao`), e é ela que pode perguntar. A conferência olha o
  // arquivo SEM COMENTÁRIOS de propósito: este bloco aqui cita o nome da
  // chamada, e sem a limpeza a própria explicação reprovaria o conserto.
  const notif = leia("lib/app/notificacoes.ts");
  const travessias = (notif.match(/plugin\.checkPermissions\(\)/g) ?? []).length;
  conferir(
    "a permissão é perguntada ao sistema num lugar só",
    travessias === 1,
    `${travessias} chamadas a plugin.checkPermissions(); todas devem passar por estadoDaPermissao()`
  );
  conferir(
    "a resposta guardada é esquecida ao voltar para o app",
    /visibilitychange/.test(notif) && /permissao = null/.test(notif),
    "sem isso, quem liberar a permissão nos ajustes continua sendo tratado como negado"
  );
}

// ── o interruptor do Perfil diz a verdade sobre o aparelho ────────────────
//
// DOIS PEDIDOS DO DONO (07/09/2026), no mesmo minuto e pela mesma causa:
// "quando o usuário ativa, precisa ir para configurações, ele que está
// querendo receber" e "o toggle deve refletir as configurações do aparelho,
// se estiver ligado, não pode mostrar desligado".
//
// O QUE ELE VIU: ligou o interruptor e nada aconteceu. Nem folha de permissão,
// nem ajustes, nem aviso. O relato veio junto de "a Luana não recebeu nada do
// quiz hoje", que era outra coisa (ela criou a conta 12:03, depois das 9h, e o
// primeiro lembrete possível dela é amanhã).
//
// O DEFEITO REAL que apareceu no meio: a preferência guardada aqui e a
// permissão do sistema podiam discordar em silêncio. Com o interruptor ligado
// e a permissão ausente, TODO agendamento desistia sem dizer nada, porque
// `sincronizarLembreteQuiz` sai fora sem permissão. Interruptor ligado, nada
// agendado, nada na tela.
{
  const perfil = semComentarios(leia("components/app/screens/Profile.tsx"));

  conferir(
    "o Perfil pergunta ao sistema qual é a permissão de verdade",
    /permissaoConcedida\(\)/.test(perfil),
    "sem consultar o sistema, o interruptor mostra a preferência guardada, que pode estar mentindo"
  );
  conferir(
    "ligar sem permissão leva aos ajustes do aparelho",
    /if\s*\(\s*!ok\s*\)\s*abrirAjustesDeAvisos\(\)/.test(perfil),
    "antes só ia para os ajustes quando o sistema já tinha negado de vez; nos outros nãos o toque " +
      "não fazia nada visível e a pessoa ficava sem saber o que fazer"
  );
  conferir(
    "a tela reconfere a permissão ao voltar dos ajustes",
    /visibilitychange/.test(perfil),
    "liberar a permissão acontece FORA do app e voltar de lá não remonta a tela: sem isto quem libera " +
      "continua vendo bloqueado até fechar e abrir o app"
  );

  // E o convite do pós-quiz não pode ter o beco sem saída que o Perfil tinha.
  const convite = leia("components/app/ConviteDeAviso.tsx");
  conferir(
    "dizer sim no convite do quiz leva aos ajustes quando não vira permissão",
    /abrirAjustesDeAvisos\(\)/.test(convite),
    "o convite aparece para quem o sistema já negou (o podeConvidar não distingue, de propósito), " +
      "e sem isto o cartão sumia sem nada acontecer: a pessoa disse sim e o app não respondeu"
  );

  // O CORPO DE QUEM ACABOU DE COMEÇAR (25/12/2026). Medido no banco: dos 470
  // convites na origem `quiz` desde 19/10, 465 foram para alguém com 0 ou 1 dia
  // de quiz, então o argumento da sequência alcançava 1 de cada 100 e os outros
  // 99 liam o texto genérico. Estes graus seguram as três coisas que importam:
  // o corpo novo existe, ele vale SÓ no quiz (o carro passa o dele e não pode
  // ser atropelado), e o argumento da sequência continua ganhando quando há
  // sequência, porque ele é o melhor dos dois quando se aplica.
  const conteudoQuiz = leia("lib/app/content.ts");
  conferir(
    "existe um corpo de convite para quem acabou de responder a primeira",
    /avisoCorpoPrimeira: T\(/.test(conteudoQuiz) && /Você respondeu a de hoje/.test(conteudoQuiz),
  );
  conferir(
    "o corpo novo vale só no momento quiz",
    /momento === "quiz" \? q\.avisoCorpoPrimeira : q\.avisoCorpo/.test(convite),
    "sem o recorte por momento, o calendário também trocaria de texto, e ele não foi medido",
  );
  conferir(
    "e a sequência continua ganhando do corpo novo quando existe sequência",
    /comSequencia \? q\.avisoCorpoSequencia[\s\S]{0,80}momento === "quiz"/.test(convite),
    "o argumento da sequência é mais forte que o da primeira resposta, então ele vem antes no ternário",
  );
  // A FRASE DO RAMO TEM DE SER VERDADEIRA PARA O RAMO INTEIRO (01/01/2027,
  // revisão do dono de 28/12). Este ramo atende qualquer sequência abaixo de 2,
  // o que inclui quem já respondeu antes e perdeu a sequência: "a primeira" era
  // falso para essa pessoa. Medido antes de consertar: 5 dos 470 convites na
  // origem `quiz`, no máximo 1 em cada 100. Este grau impede a volta da frase.
  conferir(
    "o corpo novo não afirma que é a PRIMEIRA resposta da pessoa",
    !/acabou de responder a primeira/.test(conteudoQuiz) && !/your first one/.test(conteudoQuiz),
    "o ramo vale para sequência < 2, que inclui quem respondeu antes e perdeu a sequência",
  );
  conferir(
    "o título do dono NÃO foi trocado",
    /avisoTitulo: T\("Quer receber a pergunta de amanhã\?"/.test(conteudoQuiz),
    "é frase do dono palavra por palavra (07/09/2026); trocá-la é decisão dele, não desta cadeira",
  );
}

// ── o espelho: quando o interruptor segue o aparelho, e quando não ─────────
//
// A regra exercitada DE VERDADE, e não lida como texto, porque ela já errou
// uma vez neste mesmo dia. A primeira versão seguia o sistema nos dois
// sentidos e deixava desligar impossível: o toque desligava, o efeito rodava
// de novo, via "concedida" e religava na cara da pessoa. Nenhuma conferência
// de texto pegaria isso; esta pega no primeiro caso de baixo.
{
  // SEM PERMISSÃO: ligado é mentira, porque nada é agendado sem permissão.
  const semPermissaoLigado = espelhaOAparelho({ concedida: false, ligadoNoApp: true, sistemaAntes: true });
  conferir("sem permissão, o interruptor desliga", semPermissaoLigado.ligar === false);
  conferir("sem permissão, a linha diz bloqueado", semPermissaoLigado.bloqueado);

  const semPermissaoDesligado = espelhaOAparelho({ concedida: false, ligadoNoApp: false, sistemaAntes: false });
  conferir(
    "sem permissão e já desligado, não mexe em nada",
    semPermissaoDesligado.ligar === null,
    "regravar a sessão a cada olhada é escrita à toa"
  );

  // PRIMEIRA OLHADA com permissão: a discordância aqui é resto de estado
  // velho, não decisão de ninguém. É o caso do pedido do dono.
  const primeira = espelhaOAparelho({ concedida: true, ligadoNoApp: false, sistemaAntes: null });
  conferir(
    "com permissão, o interruptor não mostra desligado na primeira olhada",
    primeira.ligar === true,
    "era o pedido: se estiver ligado no aparelho, não pode mostrar desligado"
  );
  conferir("com permissão, a linha não diz bloqueado", !primeira.bloqueado);

  // DEPOIS: com permissão, desligado é ESCOLHA, e o app não discute com ela.
  // ESTE É O CASO QUE A PRIMEIRA VERSÃO QUEBRAVA.
  const desligouAqui = espelhaOAparelho({ concedida: true, ligadoNoApp: false, sistemaAntes: true });
  conferir(
    "com permissão, quem desliga no app CONTINUA desligado",
    desligouAqui.ligar === null,
    "seguir o sistema nos dois sentidos religa sozinho e deixa desligar impossível"
  );

  // A PESSOA LIGOU NOS AJUSTES e voltou: aí ela pediu, fora do app.
  const ligouNosAjustes = espelhaOAparelho({ concedida: true, ligadoNoApp: false, sistemaAntes: false });
  conferir(
    "quem liga a permissão nos ajustes volta com o interruptor ligado",
    ligouNosAjustes.ligar === true,
    "é o único jeito de distinguir isto de 'acabei de desligar aqui': os dois retratos são iguais " +
      "sem a memória do que o sistema disse antes"
  );

  const jaLigado = espelhaOAparelho({ concedida: true, ligadoNoApp: true, sistemaAntes: true });
  conferir("com permissão e já ligado, não mexe em nada", jaLigado.ligar === null);
}

// ── a foto de perfil, e o toque na câmera ──────────────────────────────────
//
// DOIS RELATOS DO DONO no aparelho da Luana (07/09/2026), com a segunda 1.8 já
// instalada: a foto do Google não apareceu, e tocar na câmera abriu a tela de
// arquivos recentes em vez de perguntar entre câmera e galeria.
//
// Os dois são de Android e nenhum tem suíte que alcance: o WebView do aparelho
// não existe aqui, e a decisão entre câmera e seletor mora em código Java do
// Capacitor. O que dá para cobrar é que as três ligações que os consertam não
// sumam, porque cada uma delas, quando faltou, deixou o defeito de pé.
{
  const perfil = semComentarios(leia("components/app/screens/Profile.tsx"));

  conferir(
    "a foto de perfil não é pedida com referrer",
    /referrerPolicy="no-referrer"/.test(perfil),
    "o Android serve a página de https://localhost e manda esse Referer na busca da foto; " +
      "no iPhone o esquema é capacitor:// e não vai Referer nenhum, que é onde a foto sempre funcionou"
  );
  conferir(
    "foto que não carrega vira a inicial do nome",
    /onError=\{\(\) => setFotoFalhou\(true\)\}/.test(perfil) && /!fotoFalhou/.test(perfil),
    "sem isto o `<img>` quebrado desenha um buraco vazio, que é o que o dono viu: parece defeito " +
      "de desenho e não conta nada a ninguém"
  );
  conferir(
    "existe um campo com `capture` para a câmera",
    /capture="environment"/.test(perfil),
    "é a única palavra que o BridgeWebChromeClient do Capacitor lê para abrir a câmera em vez do " +
      "seletor de arquivos; sem ela não há como oferecer a câmera no Android"
  );
  conferir(
    "a escolha entre câmera e galeria só aparece no Android",
    /nativePlatform\(\) === "android"\) setEscolhendoFoto\(true\)/.test(perfil),
    "no iPhone o WKWebView já pergunta sozinho: pôr a nossa folha lá trocaria uma pergunta do " +
      "sistema, que a pessoa reconhece, por uma nossa"
  );
}

// ── cadastrou o carro e sumiu: um aviso dois dias depois ──────────────────
//
// 10/09/2026. É onde a coorte morre (1 em 8 volta na primeira semana), e até
// aqui nada do app falava com quem cadastrava o carro e não fazia mais nada.
// A regra é pura e as perguntas são as de sempre: quando avisa, quando NÃO
// avisa (fez algo, passou a hora, carro de antes), e se alguém chama.
{
  const dia = (s: string) => new Date(s);
  const carro = { createdAt: "2026-09-10T15:30:00" };
  const base = { veiculo: carro, servicosDoCarro: [], quiz: undefined };

  const quando = quandoAvisarCarroParado({ ...base, agora: dia("2026-09-10T16:00:00") });
  conferir("dois dias depois do cadastro, às 9h", !!quando && quando.getDate() === 12 && quando.getHours() === 9 && quando.getMinutes() === 0);
  conferir(
    "quem registrou um serviço no carro não recebe",
    quandoAvisarCarroParado({ ...base, servicosDoCarro: [{ id: "s", vehicleId: "v", type: "oil", date: "2026-09-10", km: 1, parts: [] }], agora: dia("2026-09-10T16:00:00") }) === null
  );
  conferir(
    "quem respondeu o quiz alguma vez não recebe",
    quandoAvisarCarroParado({ ...base, quiz: { ...QUIZ_ZERADO, respostas: 1 }, agora: dia("2026-09-10T16:00:00") }) === null
  );
  conferir(
    "passou a hora e não voltou: silêncio, nada de amanhã",
    quandoAvisarCarroParado({ ...base, agora: dia("2026-09-12T09:30:00") }) === null
  );
  conferir("carro de antes desta versão (sem data) não recebe", quandoAvisarCarroParado({ ...base, veiculo: {}, agora: dia("2026-09-10T16:00:00") }) === null);
  conferir("sem carro, nada", quandoAvisarCarroParado({ ...base, veiculo: null, agora: dia("2026-09-10T16:00:00") }) === null);

  const store = leia("lib/app/store.tsx");
  conferir("o cadastro carimba a data do carro", /createdAt:\s*v\.createdAt \?\? new Date\(\)\.toISOString\(\)/.test(store), "sem a data, a regra devolve null para todo carro e o aviso nunca existe");
  const abertura = leia("lib/app/aberturaDoApp.ts");
  conferir("a abertura sincroniza o aviso do carro parado", /sincronizarLembreteCarroParado\(\{/.test(abertura), "regra escrita e não chamada é o defeito silencioso de sempre");
  const cars = leia("components/app/screens/Cars.tsx");
  conferir("o cadastro do carro pede o convite de aviso", /pedirConviteNoCarro\(\)/.test(cars));
  conferir("e a garagem mostra o convite com o texto do carro", /<ConviteDeAviso[\s\S]*momento="carro"/.test(cars) && /conviteAvisoCorpo/.test(cars));
}

// ── revisão vencida vira aviso, um item por vez, sem repetir em 30 dias ────
//
// 10/09/2026. A situação "overdue" existia desde agosto e só ordenava aulas.
{
  const agora = new Date("2026-09-10T15:00:00");
  const r = proximoAvisoDeVencida({ vencidos: ["v1:oil", "v1:brakes"], avisados: {}, agora });
  conferir("o primeiro vencido é avisado às 9h de amanhã", !!r && r.chave === "v1:oil" && r.quando.getDate() === 11 && r.quando.getHours() === 9);
  const r2 = proximoAvisoDeVencida({ vencidos: ["v1:oil", "v1:brakes"], avisados: { "v1:oil": "2026-09-01" }, agora });
  conferir("item avisado há menos de 30 dias cede a vez ao próximo", !!r2 && r2.chave === "v1:brakes");
  const r3 = proximoAvisoDeVencida({ vencidos: ["v1:oil"], avisados: { "v1:oil": "2026-08-01" }, agora });
  conferir("depois de 30 dias o mesmo item volta a avisar", !!r3 && r3.chave === "v1:oil");
  conferir("todos avisados há pouco: nada", proximoAvisoDeVencida({ vencidos: ["v1:oil"], avisados: { "v1:oil": "2026-09-09" }, agora }) === null);
  conferir("sem vencido, nada", proximoAvisoDeVencida({ vencidos: [], avisados: {}, agora }) === null);

  const abertura = leia("lib/app/aberturaDoApp.ts");
  conferir("a abertura sincroniza o aviso de revisão vencida", /sincronizarLembreteRevisaoVencida\(\{/.test(abertura));
  const vencida = leia("lib/app/lembreteRevisaoVencida.ts");
  // PRESENÇA VIROU USO (varredura do Guardião em 24/10/2026). Esta linha pedia
  // que `computeUpcoming(` e a palavra `"overdue"` aparecessem no arquivo, em
  // qualquer lugar. Plantada a chamada com o resultado DESCARTADO e uma lista
  // fixa no lugar, as duas menções continuam lá e o aviso de revisão vencida
  // passa a sair para carro em dia. Verde, saída 0.
  //
  // Mandar alguém à oficina sem necessidade é mensagem a cliente errada, e o
  // custo dela é confiança: quem recebe um aviso falso desliga os avisos.
  conferir(
    "o aviso nasce da saúde do carro: o overdue FILTRA o que computeUpcoming devolveu",
    /computeUpcoming\(v, o\.servicos, agora\)\s*\n?\s*\.filter\(\([^)]*\) => [^)]*\.status === "overdue"\)/.test(vencida),
    "calcular a saúde e avisar de qualquer jeito manda à oficina quem está em dia, com as duas menções intactas",
  );
  conferir("o dia do agendamento é marcado, senão reagenda para amanhã todo dia", /marcar\(proximo\.chave/.test(vencida));
}

// ── a trilha em ritmo: uma aula por dia, às 9h, a próxima não vista ────────
//
// 10/09/2026. As trilhas eram uma lista; agora têm horário e próximo passo.
{
  const aulas = [{ id: "a" }, { id: "b" }, { id: "c" }] as never[];
  const trilha = { id: "t", order: ["a", "b", "c"] } as never;
  const p1 = proximaAulaDaTrilha(trilha, aulas, []);
  conferir("sem nada visto, a primeira aula é a 1 de 3", !!p1 && (p1.aula as { id: string }).id === "a" && p1.n === 1 && p1.total === 3);
  const p2 = proximaAulaDaTrilha(trilha, aulas, ["a", "c"]);
  conferir("a próxima é a primeira NÃO vista, e a conta é das vistas", !!p2 && (p2.aula as { id: string }).id === "b" && p2.n === 3);
  conferir("trilha concluída não tem próxima", proximaAulaDaTrilha(trilha, aulas, ["a", "b", "c"]) === null);
  conferir("antes das 9h, avisa hoje às 9h", quandoAvisarTrilha(new Date("2026-09-10T07:00:00")).getDate() === 10);
  conferir("depois das 9h, avisa amanhã às 9h", quandoAvisarTrilha(new Date("2026-09-10T09:00:01")).getDate() === 11);

  conferir("trilha é uma rota conhecida", nomeDeRota("trilha") === "trilha");
  const abertura = leia("lib/app/aberturaDoApp.ts");
  conferir("a abertura sincroniza o aviso da trilha", /sincronizarLembreteTrilha\(\{/.test(abertura));
  conferir("o toque no aviso da trilha abre a trilha", /r === "trilha"[\s\S]{0,120}name: "course"/.test(abertura));
  const learn = leia("components/app/screens/Learn.tsx");
  conferir("a tela da trilha tem o interruptor do ritmo", /setTrilhaEmRitmo\(courseId\)/.test(learn) && /setTrilhaEmRitmo\(null\)/.test(learn));
  conferir("dizer 'quero' sem permissão leva aos ajustes quando não vira permissão", /pedirPermissao\(\)[\s\S]{0,200}abrirAjustesDeAvisos\(\)/.test(learn));
  const store = leia("lib/app/store.tsx");
  conferir("a trilha em ritmo sobrevive ao login (está no merge)", /trilhaEmRitmo: cloud\.trilhaEmRitmo \?\? local\.trilhaEmRitmo/.test(store));
}

// ── o aviso tem a cara do Mentorque, não o "i" do sistema ─────────────────
//
// 11/09/2026, foto do aparelho da Luana: o aviso do quiz saía com o ícone
// genérico de informação, porque o plugin cai em android.R.drawable.ic_dialog_info
// quando não acha o drawable configurado. Três coisas têm de bater e nenhuma
// dá erro de compilação quando falta: o nome no config, o mesmo nome no
// agendamento, e o arquivo PNG nas cinco densidades. Nome certo sem arquivo
// volta ao "i" em silêncio; por isso a conferência abre a pasta.
{
  const config = leia("capacitor.config.ts");
  const notif = leia("lib/app/notificacoes.ts");
  const manifesto = readFileSync(new URL("../android/app/src/main/AndroidManifest.xml", import.meta.url), "utf8");
  const NOME_PEQUENO = "ic_stat_mentorque";
  const NOME_GRANDE = "ic_aviso_mentorque";
  conferir("o config do plugin aponta o ícone pequeno e a cor", new RegExp(`smallIcon:\\s*"${NOME_PEQUENO}"`).test(config) && /iconColor:\s*"#F2A623"/.test(config));
  conferir("cada aviso agendado leva os dois ícones", new RegExp(`smallIcon:\\s*"${NOME_PEQUENO}"`).test(notif) && new RegExp(`largeIcon:\\s*"${NOME_GRANDE}"`).test(notif));
  conferir("o push do Firebase usa o mesmo ícone e a mesma cor", /default_notification_icon[\s\S]{0,80}@drawable\/ic_stat_mentorque/.test(manifesto) && /default_notification_color[\s\S]{0,80}@color\/amber/.test(manifesto));
  for (const d of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
    for (const nome of [NOME_PEQUENO, NOME_GRANDE]) {
      conferir(
        `o drawable ${nome} existe em ${d}`,
        existsSync(new URL(`../android/app/src/main/res/drawable-${d}/${nome}.png`, import.meta.url)),
        "nome configurado sem arquivo volta ao 'i' genérico em silêncio",
      );
    }
  }
}

// ── o portão de permissão é medido, em todos os lugares onde ele é pedido ──
//
// 11/09/2026, achado do CRO: os cinco momentos de recorrência da 2.4 dependem
// da mesma permissão do sistema e nenhum evento dizia se alguém a dava. Três
// lugares pedem a permissão (o convite, o interruptor do Perfil, o "Quero"
// da trilha) e os três têm de relatar o desfecho; um lugar mudo é uma
// máquina que parece desligada no retrato sem estar.
{
  const convite = leia("components/app/ConviteDeAviso.tsx");
  const perfil = leia("components/app/screens/Profile.tsx");
  const learn = leia("components/app/screens/Learn.tsx");
  const desfecho = /funil\(\s*\w+\s*\?\s*"permissao_aviso_concedida"\s*:\s*"permissao_aviso_negada"/;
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
  conferir("o convite relata que apareceu e que foi aceito", /if \(r\) funil\("convite_aviso"/.test(convite) && /^[ \t]*funil\("aceitou_convite_aviso"/m.test(convite));
  conferir("o convite relata o desfecho da permissão", desfecho.test(convite));
  conferir("o interruptor do Perfil relata o desfecho da permissão", desfecho.test(perfil) && /origem: "perfil"/.test(perfil));
  conferir("o 'Quero' da trilha relata o desfecho da permissão", desfecho.test(learn) && /origem: "trilha"/.test(learn));
}

// ── os desfechos que faltavam (17/10/2026) ──────────────────────────────────
// Três portões gravavam só o sim. O convite de aviso (78 de 93 convites no
// calendário sem rastro), a folha "Salve sua garagem" (a maior quebra do
// produto, sem evento nenhum) e a folha de compra da loja (16 toques, 1
// compra, nenhuma desistência registrada). Cada um tem de gravar o não.
{
  const convite = leia("components/app/ConviteDeAviso.tsx");
  const garagem = leia("components/app/SalveSuaGaragem.tsx");
  const paywall = leia("components/app/screens/Subscribe.tsx");
  conferir("o convite de aviso grava a recusa no botão", /^[ \t]*funil\("recusou_convite_aviso",[^)]*detalhe: "botao"/m.test(convite) && /onClick=\{recusar\}/.test(convite));
  conferir("e grava quando a tela vai embora sem resposta", /^[ \t]*funil\("recusou_convite_aviso",[^)]*detalhe: "saiu"/m.test(convite));
  conferir("a folha da conta grava que apareceu, o sim e o não",
    /^[ \t]*funil\("convite_conta"/m.test(garagem) && /^[ \t]*funil\("aceitou_convite_conta"/m.test(garagem) && /^[ \t]*funil\("recusou_convite_conta"/m.test(garagem));
  const desfechos = (paywall.match(/relataDesfechoDaLoja\(err,/g) ?? []).length;
  conferir("as três compras do paywall gravam desistência e erro da loja", desfechos === 3, `${desfechos} de 3 caminhos de compra`);
  conferir("e a desistência e o erro são eventos diferentes",
    /compraCancelada\(err\)\) funil\("desistiu_da_compra"/.test(paywall) && /else funil\("erro_na_compra"/.test(paywall));
}

// ── o convite ao terminar o onboarding (12/09/2026) ─────────────────────────
{
  const pedido = leia("lib/app/pedidoDeAviso.ts");
  const onboarding = leia("components/app/OnboardingFlow.tsx");
  const home = leia("components/app/screens/Home.tsx");
  conferir("existe o momento 'onboarding' do pedido de aviso", /"onboarding"/.test(pedido) && /pedirConviteNoOnboarding/.test(pedido));
  conferir("sair do onboarding no app das lojas deixa a marca do convite", /isNativeApp\(\)\) pedirConviteNoOnboarding\(\)/.test(onboarding));
  conferir("o Início consome a marca e faz o convite com motivo concreto", /consumirConviteNoOnboarding\(\)/.test(home) && /momento="onboarding"/.test(home) && /conviteAvisoTitulo/.test(home));
}

// ── o quiz cobre três manhãs (aprovado pelo dono em 12/09/2026) ─────────────
{
  const as8 = new Date("2026-09-12T08:00:00");
  const as10 = new Date("2026-09-12T10:00:00");
  const semResposta = manhasDoQuiz(QUIZ_ZERADO, as8);
  conferir("sem resposta, às 8h: três manhãs, começando hoje", semResposta.length === 3 && semResposta[0].getDate() === 12 && semResposta[2].getDate() === 14, semResposta.map((d) => d.toISOString()).join(" "));
  conferir("todas às 9h", semResposta.every((d) => d.getHours() === 9 && d.getMinutes() === 0));
  const respondeu = { ...QUIZ_ZERADO, ultimoDia: "2026-09-12", respostas: 1, historico: [{ dia: "2026-09-12", perguntaId: "x", escolha: 0, acertou: true }] };
  const depois = manhasDoQuiz(respondeu, as8);
  conferir("respondeu hoje: o de hoje sai da lista, a primeira é amanhã", depois[0].getDate() === 13 && depois.length === 3, depois.map((d) => d.toISOString()).join(" "));
  conferir("às 10h sem resposta, a primeira é amanhã", manhasDoQuiz(QUIZ_ZERADO, as10)[0].getDate() === 13);
  conferir("a confirmação diz 'hoje' antes das 9h e 'amanhã' depois", quandoSaiOProximo(QUIZ_ZERADO, as8) === "hoje" && quandoSaiOProximo(QUIZ_ZERADO, as10) === "amanha");
  const lembrete = leia("lib/app/lembreteQuiz.ts");
  const notificacoes = leia("lib/app/notificacoes.ts");
  const perfil = leia("components/app/screens/Profile.tsx");
  // PRESENÇA VIROU USO (24/10/2026). Pedia `manhasDoQuiz(` e `AVISOS_DO_QUIZ[i]`
  // no arquivo. Plantados dois defeitos, os dois verdes: `quando: manhas[0]`
  // para todos os ids (os TRÊS avisos chegam no mesmo instante) e
  // `quando: new Date()` (chegam agora, de madrugada se for o caso). Cada
  // manhã calculada e nenhuma usada.
  //
  // Três notificações de uma vez é o jeito mais rápido de alguém desligar os
  // avisos para sempre, e aí a trilha inteira para de alcançar a pessoa.
  conferir(
    "o agendador usa CADA manhã para o seu aviso, não a mesma para os três",
    /agendar\(\{ id: AVISOS_DO_QUIZ\[i\][^}]*quando: manhas\[i\]/.test(lembrete) &&
      /quizDoDia2: 6/.test(notificacoes) &&
      /quizDoDia3: 7/.test(notificacoes),
    "mesma hora para os três ids dispara três avisos juntos, e a pessoa desliga os avisos",
  );
  conferir("desligar cancela os três", /for \(const id of AVISOS_DO_QUIZ\) await cancelar\(id\)/.test(lembrete) && /for \(const id of AVISOS_DO_QUIZ\) await cancelar\(id\)/.test(perfil));
  conferir("ligar avisos responde na tela com o próximo horário", /avisosLigadosHoje/.test(perfil) && /avisosLigadosAmanha/.test(perfil) && /ligadoAgora \?\? p\.notificationsSub/.test(perfil));
}

// ── qual aviso trouxe a pessoa (26/12/2026) ─────────────────────────────────
//
// O nome sai do id. A tabela de nomes e a de ids moram em arquivos diferentes
// (notificacoes.ts não abre no node), então quem garante que as duas dizem a
// mesma coisa é daqui: id novo sem nome reprova.
{
  const notif = leia("lib/app/notificacoes.ts");
  const bloco = notif.slice(notif.indexOf("export const AVISO = {"), notif.indexOf("} as const;", notif.indexOf("export const AVISO = {")));
  const ids = [...bloco.matchAll(/^\s*([a-zA-Z0-9]+): (\d+),/gm)].map((m) => [m[1], Number(m[2])] as const);
  const esperado: Record<string, string> = { fimDoTeste: "fim-do-teste", quizDoDia: "quiz", quizDoDia2: "quiz", quizDoDia3: "quiz", carroParado: "carro-parado", revisaoVencida: "revisao-vencida", trilha: "trilha", datasDoCarro: "ipva-30" };
  conferir("achei os ids em AVISO", ids.length === Object.keys(esperado).length, ids.map((x) => x[0]).join(", "));
  for (const [chave, id] of ids) conferir(`AVISO.${chave} (${id}) tem nome no funil`, nomeDoAviso(id) === esperado[chave], nomeDoAviso(id));
  const datas = { ipva: { em: "2027-06-10" }, licenciamento: { em: "2027-07-10" }, seguro: { em: "2027-08-10" }, cnh: { em: "2027-09-10" } };
  const avisos = avisosDasDatas({ datas }, 8, new Date("2027-01-01T12:00:00"));
  conferir("os doze avisos de data saem com o tipo e a antecedência certos", avisos.length === 12 && avisos.every((a) => nomeDoAviso(a.id) === `${a.tipo}-${a.diasAntes}`), avisos.map((a) => `${a.id}:${nomeDoAviso(a.id)}`).join(" "));
  const rev = leia("lib/app/lembreteRevisao.ts");
  conferir("a faixa dos lembretes de revisão é a mesma", /FAIXA_INICIO = 1000;/.test(rev) && /FAIXA_TAMANHO = 8000;/.test(rev) && nomeDoAviso(1000) === "revisao" && nomeDoAviso(8999) === "revisao");
  conferir("id que não existe não infla ninguém", [0, -1, 20, 999, 9000, "x", null, undefined].every((x) => nomeDoAviso(x) === "desconhecido"));
  conferir("o toque no lembrete é contado, com o nome", /anotaRota\(dado\?\.notification\?\.extra\?\.rota\);\s*funil\("abriu_por_aviso", \{ origem: nomeDoAviso\(dado\?\.notification\?\.id\), detalhe: "lembrete" \}\);/.test(notif));
  conferir("o toque no push também, e só com destino nosso", /^\s*funil\("abriu_por_aviso", \{ origem: nomeDeRota\(dado\?\.notification\?\.data\?\.rota\) \?\? "sem-destino", detalhe: "push" \}\);/m.test(leia("lib/app/push.ts")));
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) de aviso reprovaram.`);
  process.exit(1);
}
console.log("Aviso: o toque no lembrete abre a tela que o lembrete prometeu.");
