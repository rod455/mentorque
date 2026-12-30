// Detecta se o app está rodando dentro do wrapper nativo (Capacitor).
// Usado pelo "modo leitor": na versão da loja não oferecemos compra de
// assinatura (política do Google Play Billing) — o Premium é assinado pelo
// site e funciona normalmente no app após o login.
import { APP_STORE_REVIEW_URL, PLAY_STORE_REVIEW_URL } from "@/lib/stores";
import { detectPlatform } from "@/lib/app/platform";
import { comoSair } from "./saidaDoApp.ts";

// A definição saiu daqui em 27/09/2026 e virou `lib/app/capacitorPresente.ts`.
// Ela é regra pura e estava presa atrás dos atalhos de caminho deste arquivo,
// fora do alcance de conferência de linha de comando. O porquê inteiro, e a
// armadilha que a fez sair (carregar o `@capacitor/core` na web publica
// `window.Capacitor`, e esta função decide pela PRESENÇA dele), está escrito lá.
// Reexportado para nenhum chamador precisar mudar.
export { isNativeApp } from "./capacitorPresente.ts";
// E importada também, porque este arquivo a usa (ver `sellsInApp`).
import { isNativeApp } from "./capacitorPresente.ts";
import { destinoDoLinkDeEmail } from "./pontePraApp.ts";

// Origem de produção do app. Precisa bater com `server.url` do
// capacitor.config.ts — é para cá que voltam os links de e-mail (confirmação
// de conta, redefinição de senha), que podem ser abertos em outro aparelho.
export const APP_ORIGIN = "https://mentorque.com.br";

// Retorno do OAuth no app nativo. O esquema vem do `custom_url_scheme` em
// android/app/src/main/res/values/strings.xml (e do CFBundleURLTypes no
// Info.plist do iOS). Precisa estar cadastrado em Supabase → Authentication →
// URL Configuration → Redirect URLs.
export const NATIVE_AUTH_CALLBACK = "mentorque://auth-callback";

// Endereço que o app pede como retorno do login social.
//
// Não pedimos o esquema próprio direto: o GoTrue recusa `mentorque://` na
// validação de Redirect URLs (verificado nos logs — ele descartava e caía no
// Site URL, deixando a sessão no site). Pedimos esta página https, que passa
// na validação, e ela repassa para o app pelo esquema próprio.
export const NATIVE_AUTH_REDIRECT = `${APP_ORIGIN}/auth-bridge`;

type CapacitorGlobal = {
  getPlatform?: () => string;
  Plugins?: {
    Browser?: { open: (o: { url: string }) => Promise<unknown>; close?: () => Promise<unknown> };
    App?: {
      addListener?: (ev: string, cb: (data: { url: string }) => void) => AppListener | Promise<AppListener>;
    };
  };
};

export type AppListener = { remove: () => void };

function capacitor(): CapacitorGlobal | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
}

// Plataforma do wrapper nativo, ou null no navegador. Diferente de
// `detectPlatform()` (que lê o user-agent e responde também na web).
export function nativePlatform(): "ios" | "android" | null {
  const p = capacitor()?.getPlatform?.();
  return p === "ios" || p === "android" ? p : null;
}

// iPad. O Google Sign-In nativo é apresentado em popover no iPad e derruba o
// app; lá o login social cai no caminho por navegador. O iPadOS 13+ se anuncia
// como "Macintosh" no user-agent, daí a segunda checagem.
export function isIPad(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

// A WebView do wrapper só empurra para o navegador do sistema quando o host
// muda (Capacitor: `Bridge.launchIntent`). Ou seja, um link para
// `mentorque.com.br/privacidade` abriria a landing — com os planos e o
// checkout do Stripe — DENTRO do app da loja, o que viola a política de
// pagamentos do Google Play. Por isso qualquer saída do app passa por aqui,
// que usa o plugin Browser (aba do sistema) quando disponível.
//
// Exceção: a loja da Apple no iPhone não vai pela aba (ficaria a página da
// ficha carregando dentro do app, caso do dono em 12/09); vai pelo esquema
// `itms-apps://`, que abre o app da App Store. A regra é pura, em
// lib/app/saidaDoApp.ts.
/**
 * Abre fora do app. Devolve FALSO quando não deu para abrir.
 *
 * O RETORNO É O CONSERTO (varredura do QA, 23/12/2026), e ele importa porque
 * aqui passa dinheiro. Antes isto era `void` e engolia toda falha: o
 * `browser.open` que rejeita cai no `window.open`, cujo retorno ninguém olhava,
 * e o `window.open` do fim também não era olhado. Em WebView ele devolve `null`
 * quando é bloqueado, e aí NADA acontece.
 *
 * O estrago medido no caminho da compra avulsa: `abrirCheckout` devolvia `true`
 * de qualquer jeito, então a folha não mostrava o erro que ela já tem escrito, a
 * rota tinha funcionado (logo, nenhum rastro em `app_erros`) e o
 * `tentou_avulsa` já havia saído no toque. A pessoa toca, não abre nada, não vê
 * aviso nenhum, e no retrato isso fica idêntico a quem olhou o preço e
 * desistiu. Em 23/12 são 19 toques acumulados e ZERO compras.
 *
 * O teste que separa era tocar em comprar num Android de verdade. O dono tocou
 * em 24/12 e a primeira venda entrou, da 3.4.0, que NÃO leva este conserto: ou
 * seja, a venda prova que o caminho funciona em pelo menos um aparelho, e não
 * prova nem desmente o modo de falha em todos os outros.
 *
 * O CONSERTO DE 23/12 MENTIA NOS DOIS RAMOS, e quem apontou foi a revisão do
 * dono de 28/12 (30/12/2026):
 *
 *   1. No ramo do plugin, que é JUSTAMENTE o que o Android usa, o `return true`
 *      saía antes de o plugin responder. Agora a promessa é esperada.
 *   2. No ramo sem plugin, `noopener` faz o navegador devolver NULO mesmo quando
 *      a aba abre, então `!!window.open(...)` era falso SEMPRE. Isso trocou um
 *      erro silencioso por um alarme falso: avisava "não consegui abrir o
 *      pagamento" depois de abrir.
 *
 * Quem só quer abrir um link pode continuar ignorando o retorno; agora ele
 * ignora uma promessa, e o `void` na chamada diz isso.
 */
export async function openExternal(url: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const saida = comoSair(url, nativePlatform());
  const browser = capacitor()?.Plugins?.Browser;
  if (browser && saida.pelaAba) {
    // ESPERA O PLUGIN (30/12/2026). Enquanto isto não era esperado, o Android
    // recebia `true` antes de existir resposta, e a falha caía num `window.open`
    // que ninguém olhava. `abrirCheckout` já é `async`, então esperar não custa
    // nada a quem chama.
    try {
      await browser.open({ url: saida.url });
      return true;
    } catch {
      return abrirAba(saida.url);
    }
  }
  return abrirAba(saida.url);
}

/**
 * Abre uma aba e diz se abriu, SEM abrir mão da proteção contra a aba de trás.
 *
 * `noopener` devolve nulo mesmo quando a aba abre, então o retorno dele não
 * serve para saber nada. Abrir sem a palavra e anular o `opener` na mão dá as
 * duas coisas. Medido em navegador de verdade em 30/12/2026, lendo o
 * `window.opener` DENTRO da aba nova: com `noopener` o retorno é nulo e a aba vê
 * `opener=null`; sem `noopener` e anulando na mão, o retorno é o objeto e a aba
 * vê `opener=null` do mesmo jeito. A diferença que sobra é o `noreferrer`: o
 * destino passa a receber o cabeçalho de origem, que no nosso caso é o Stripe
 * recebendo que viemos do nosso próprio site.
 */
function abrirAba(url: string): boolean {
  const aba = window.open(url, "_blank");
  if (!aba) return false;
  try {
    aba.opener = null;
  } catch {
    /* navegador que não deixa anular: a aba abriu do mesmo jeito */
  }
  return true;
}

// Fecha a aba do sistema aberta por `openExternal` (fim do fluxo de OAuth).
export function closeExternal(): void {
  const browser = capacitor()?.Plugins?.Browser;
  void browser?.close?.().catch(() => undefined);
}

// Assina os deep links recebidos pelo app (`mentorque://…`). Devolve uma
// função de limpeza; no navegador não faz nada.
export function onDeepLink(handler: (url: string) => void): () => void {
  const app = capacitor()?.Plugins?.App;
  if (!app?.addListener) return () => undefined;
  const sub = app.addListener("appUrlOpen", (data) => handler(data.url));
  return () => {
    if (sub && "remove" in sub) (sub as AppListener).remove();
    else void (sub as Promise<AppListener>)?.then?.((h) => h.remove());
  };
}

// URL de retorno para os links enviados por e-mail (confirmação de conta,
// redefinição de senha). Sempre https e absoluta: esses links podem ser
// abertos em outro aparelho, onde o deep link não resolveria.
//
// TODO LINK DE E-MAIL VOLTA PELA PONTE (20/09/2026).
//
// Primeiro passo, de manhã: isto devolvia `${APP_ORIGIN}/app` inclusive DENTRO
// do app das lojas, e o efeito era o defeito que já mordeu esta casa no login
// social — o link abria o NAVEGADOR, a sessão nascia lá, e o app no celular
// continuava deslogado. Passou a devolver a ponte quando `isNativeApp()`.
//
// Segundo passo, depois de o dono provar o fluxo no aparelho: "em vez de mandar
// para a web, quero que sempre direcione para o app que o usuário tem. Vamos
// utilizar o mínimo possível do aplicativo web."
//
// O `isNativeApp()` saiu daqui porque ele responde a pergunta ERRADA. Ele diz
// de onde o pedido SAIU, e quem pede pelo site também pode ter o app instalado.
// Quem sabe onde a pessoa quer terminar é o APARELHO QUE ABRE O LINK, e quem
// pergunta isso a ele é a ponte (lib/app/pontePraApp.ts): computador segue para
// a web, celular tenta o app com a web de reserva.
//
// A ponte é uma página https comum que passa na validação de Redirect URL do
// GoTrue (ele RECUSA `mentorque://`) e repassa query e fragmento inteiros para
// o esquema próprio. Não é caminho novo: 38 das 42 contas do banco entraram por
// ela, no login social.
//
// FORA DE PRODUÇÃO O RETORNO CONTINUA LOCAL. A ponte é um endereço fixo de
// produção, e mandar o link de um `localhost:3000` ou de uma prévia da Vercel
// para lá tiraria o teste de dentro do que está sendo testado.
//
// DENTRO DO APP O DESTINO É SEMPRE A PONTE (26/10/2026). O app das lojas é
// servido em `https://localhost`, e a pergunta só pelo endereço o tratava como
// teste local: o link pedia `https://localhost/app`, o Supabase recusava e
// mandava a pessoa para o site. O porquê inteiro está em `destinoDoLinkDeEmail`
// (lib/app/pontePraApp.ts), que é pura para a conferir:login executar.
export function emailRedirectUrl(): string {
  if (typeof window === "undefined") return NATIVE_AUTH_REDIRECT;
  return destinoDoLinkDeEmail({
    hostname: window.location.hostname,
    origin: window.location.origin,
    nativo: isNativeApp(),
    ponte: NATIVE_AUTH_REDIRECT,
  });
}

// Chave pública do RevenueCat da loja onde o app está rodando.
//
// São variáveis de BUILD: entram no pacote na hora do `build:native` e não são
// lidas em tempo de execução. Compilar sem elas gera um app que abre normal e
// simplesmente não vende — o que já custou três diagnósticos no iOS.
//
// A ausência da chave é o interruptor do modo leitor. É assim que o Android
// atravessou o lançamento inteiro sem vender, e é assim que ele passa a vender
// no dia em que a chave existir: sem tocar em nenhuma tela.
const CHAVES_IAP: Record<string, string> = {
  ios: process.env.NEXT_PUBLIC_REVENUECAT_IOS_KEY ?? "",
  android: process.env.NEXT_PUBLIC_REVENUECAT_ANDROID_KEY ?? "",
};

export function iapKey(): string {
  const p = nativePlatform();
  return p ? CHAVES_IAP[p] ?? "" : "";
}

// Onde o app pode VENDER assinatura.
//
// Web: checkout do Stripe. App de loja: só onde houver chave de compra interna
// — Apple IAP no iPhone, Play Billing no Android. Sem chave, aquela loja fica
// em "modo leitor": não vende e não convida para assinar, que é o que a
// política do Play exige de quem não usa o Play Billing.
//
// Era `nativePlatform() === "ios"` fixo. Virou uma pergunta sobre a chave para
// o Android poder entrar sem mexer em tela nenhuma: com a chave no build, o
// paywall, o banner de upgrade e o botão do house ad voltam sozinhos.
//
// Antes disso a checagem era `isNativeApp()`, herdada de quando os dois apps
// eram modo leitor. Com a venda ligada no iOS, aquela checagem escondia TODO o
// Premium no iPhone.
export function sellsInApp(): boolean {
  return !isNativeApp() || !!iapKey();
}

// Link da loja para "avaliar o app". Na web cai no site.
//
// Os endereços moram em lib/stores.ts: o id da Apple já aparecia escrito à mão
// aqui e na landing, e id errado só se descobre quando alguém toca no botão e
// cai numa App Store dizendo que o app não existe — foi o que aconteceu
// enquanto ele era `id0000000000`.
//
// As duas fichas estão publicadas. A da Apple abre direto na caixa de nota
// (`?action=write-review`); a da Play não tem equivalente e abre a ficha, com o
// formulário de avaliação logo abaixo da descrição — ver lib/stores.ts.
export function storeListingUrl(): string {
  const platform = effectiveStorePlatform();
  if (platform === "android") return PLAY_STORE_REVIEW_URL;
  if (platform === "ios") return APP_STORE_REVIEW_URL;
  return "https://www.mentorque.com.br";
}

// Loja que faz sentido para ESTE aparelho, dentro ou fora do wrapper.
//
// `nativePlatform()` só responde no app empacotado; na web mobile ela devolve
// null e o convite de avaliação mandava a pessoa para o site — um beco. O
// user-agent diz a plataforma do aparelho mesmo no navegador, então um iPhone
// na web vai para a App Store e um Android para a Play. Desktop continua null:
// lá não existe loja para apontar.
export function effectiveStorePlatform(): "ios" | "android" | null {
  const nativa = nativePlatform();
  if (nativa) return nativa;
  const ua = detectPlatform();
  return ua === "other" ? null : ua;
}

/**
 * Está rodando na máquina de quem desenvolve?
 *
 * Serve para uma coisa só: liberar o Premium sem Stripe configurado, para dar
 * para andar pelas telas pagas em desenvolvimento. É por isso que a checagem é
 * de HOST e não de variável de ambiente — variável a gente esquece ligada, e
 * "esqueci ligado" aqui significa dar Premium de graça em produção.
 */
export function isLocalDev(): boolean {
  return typeof window !== "undefined" && /^(localhost|127\.0\.0\.1|\[::1\])/.test(window.location.hostname);
}
