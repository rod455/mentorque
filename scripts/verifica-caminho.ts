// O site não leva ao /app; o /app continua existindo.
//
// DECISÃO DO DONO (12/09/2026): "quero que exista o /app mas só consiga
// acessar se digitar completamente. Tire todas as rotas que levam até lá, mas
// continua existindo a rota." Antes disso, por algumas horas do mesmo dia,
// houve uma porteira que fechava o /app para quem não tinha conta; saiu no
// mesmo dia, por esta decisão.
//
// Dois lados, os dois precisam valer:
//   1. nenhuma página nem seção do site aponta para "/app" (link, botão,
//      redirecionamento, texto de idioma). Quem chega lá, chega digitando.
//   2. a rota existe e abre sem porteira: a página do app renderiza o
//      onboarding ou o Shell, e não uma tela de "baixe o app".
//
// Ficam de fora, de propósito: os atalhos de venda em next.config.mjs
// (/ALE100 e afins levam a /app?assinar=) e o botão do e-mail de lançamento
// (lib/email), porque não estão em página nenhuma do site: são links que o
// dono manda na conversa para quem já foi convencido. E tudo
// dentro de app/app, app/api, components/app e lib/app, que é o app falando de
// si mesmo.
//
// Rode com: npm run conferir:caminho
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}
const raiz = new URL("../", import.meta.url).pathname;
const semComentarios = (f: string) => f.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
const leia = (caminho: string) => readFileSync(join(raiz, caminho), "utf8");

function arquivos(dir: string, acc: string[] = []): string[] {
  const abs = join(raiz, dir);
  if (!existsSync(abs)) return acc;
  for (const nome of readdirSync(abs)) {
    const rel = join(dir, nome);
    if (statSync(join(raiz, rel)).isDirectory()) arquivos(rel, acc);
    // `.jsx` entrou em 20/12/2026 junto com a raiz de `components/`: os mascotes
    // moram em `.jsx` e são renderizados em página do site.
    else if (/\.(tsx?|jsx|mjs)$/.test(nome)) acc.push(rel);
  }
  return acc;
}

console.log("Caminho: o site não leva ao /app; o /app existe para quem digita.");

// ── 1. o site não aponta para o /app ─────────────────────────────────────────
// O ALCANCE, E ELE CRESCEU EM 20/12/2026 (rodada do Guardião que atacou a
// dívida pela ordem de estrago).
//
// A lista tinha `components/sections`, `components/site`, `lib/site`, `lib/i18n`
// e `app` sem `app/app` e `app/api`. Faltavam três superfícies do site que são
// renderizadas por páginas de verdade:
//
//   · `components/lp`, que é a LANDING DE TRÁFEGO PAGO (`app/landing/page.tsx`);
//   · `components/legal`, que é privacidade e termos;
//   · os arquivos soltos na raiz de `components/` (o `Header.tsx` entre eles,
//     que aparece em toda página do site).
//
// Plantei `<a href="/app">Abrir o app</a>` dentro de `components/lp` e esta
// conferência ficou VERDE: a decisão do dono de 12/09 ("tire todas as rotas que
// levam até lá") quebrada no lugar onde cai o clique pago, sem reprovar.
//
// É a ISENÇÃO POR CONSTRUÇÃO: a conferência varre um diretório e não varre o
// irmão onde a mesma regra vale. Mesma forma da `conferir:travessao` em 21/11
// (varria `lib/email` e não `lib/jornada`). MEDIDO ANTES DE ALARGAR: com as três
// dentro, a varredura acusa ZERO casos hoje e zero falsos positivos, e o zero
// foi conferido com plantio.
const doSite = [
  ...arquivos("components/sections"),
  ...arquivos("components/site"),
  ...arquivos("components/lp"),
  ...arquivos("components/legal"),
  ...arquivos("components").filter((a) => /^components\/[^/]+\.(tsx?|jsx)$/.test(a)),
  ...arquivos("lib/site"),
  ...arquivos("lib/i18n"),
  ...arquivos("app").filter((a) => !/^app\/(app|api)\//.test(a)),
];
conferir("o varredor encontrou o site", doSite.length > 20, `só ${doSite.length} arquivos; a lista de pastas envelheceu?`);

// Um "/app" como destino: precedido de aspas, crase, parêntese ou "=", e
// seguido de fim de rota. "apps.apple.com/br/app/" e "android/app" não casam.
const destino = /["'`(=]\/app(?=[?"'`#/\s)]|$)/m;
for (const a of doSite) {
  const fonte = semComentarios(leia(a));
  const m = fonte.match(destino);
  conferir(`${a} não leva ao /app`, !m, m ? `encontrado: ${m[0]}` : "");
}

// ── 2. a rota existe e abre sem porteira ─────────────────────────────────────
conferir("a rota /app existe", existsSync(join(raiz, "app/app/page.tsx")));
const pagina = semComentarios(leia("app/app/page.tsx"));
conferir("a página do app abre o onboarding ou o Shell", /<OnboardingFlow/.test(pagina) && /<Shell/.test(pagina));
conferir("e não tem porteira", !/porteira|BaixeOApp|hostname/i.test(pagina), "a porteira de 12/09 saiu no mesmo dia, por decisão do dono");
conferir("a tela 'baixe o app' não existe mais", !existsSync(join(raiz, "components/app/BaixeOApp.tsx")));

if (falhas) {
  console.error(`\n${falhas} conferência(s) do caminho reprovaram.`);
  process.exit(1);
}
console.log(`Caminho: ${doSite.length} arquivos do site sem link para o /app; a rota segue aberta.`);
