// As páginas de consulta do site: estão ligadas em tudo o que as faz ser
// achadas, e a conta e as datas delas são as do app?
//
// O que protege (25/12/2026):
//   1. página publicada entra no sitemap, no rodapé, no cartão de
//      compartilhamento, no resumo das IAs e fica fora do binário do app;
//   2. fato com validade vencida REPROVA, como nos guias;
//   3. as regras de texto (tamanho no resultado de busca, resposta de verdade no
//      FAQ, sem travessão) valem aqui também;
//   4. as datas do IPVA escritas à mão no FAQ batem com a tabela;
//   5. o aviso ao Bing lê o registro inteiro, e a chave está no ar;
//   6. o clique para a loja é contado, por página e por origem.
//
// Rode com: npm run conferir:paginas
import { existsSync, readFileSync } from "node:fs";
import { PAGINAS_DO_SITE, PAGINA_IPVA } from "../lib/site/paginas.ts";
import { LINKS_DAS_PAGINAS } from "../lib/site/linksDasPaginas.ts";
import { ANO_DO_IPVA, diaMes, ipvaDoAno, NOME_DA_UF, NOME_SEM_CALENDARIO, porData, vencimentos } from "../lib/site/ipvaDoAno.ts";
import { BR_STATES } from "../lib/app/ufs.ts";
import { cliquesParaLoja, paginaDoClique } from "../lib/site/cliquesParaLoja.ts";
import { mudaramHaPouco, paginasComData } from "./indexnow.mjs";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}
const raiz = new URL("..", import.meta.url).pathname;
const leia = (c: string) => readFileSync(raiz + c, "utf8");
const semComentarios = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");
const hoje = new Date().toISOString().slice(0, 10);

// ── 1. a distribuição ───────────────────────────────────────────────────────
conferir("o sitemap lê as páginas do registro", /\.\.\.PAGINAS_DO_SITE\.map\(/.test(semComentarios(leia("app/sitemap.ts"))));
conferir("o cartão de compartilhamento conhece as páginas", /\.\.\.PAGINAS_DO_SITE\]\.find/.test(leia("app/og/[guia]/route.tsx")));
conferir("o rodapé da home e o da /sobre leem a lista", ["components/sections/Footer.tsx", "app/sobre/page.tsx"].every((f) => /LINKS_DAS_PAGINAS\.map/.test(leia(f))));
const llms = leia("lib/site/llms.ts");
conferir("o resumo das IAs lista todas as páginas e todos os guias", /\$\{PAGINAS_DO_SITE\.map/.test(llms) && /\$\{GUIAS\.map/.test(llms));
conferir("não há resumo escrito à mão por cima do gerado", !existsSync(raiz + "public/llms.txt"), "public/llms.txt venceria a rota e envelheceria sozinho, como o de agosto");
const nativo = (leia("scripts/build-native.mjs").match(/const SO_NO_SITE = \[([\s\S]*?)\];/) ?? [])[1] ?? "";
for (const n of ["llms.txt", "llms-full.txt"]) conferir(`${n} está fora do binário do app`, nativo.includes(`"${n}"`));
conferir("a lista de links e o registro são a mesma lista", LINKS_DAS_PAGINAS.map((l) => l.caminho).join() === PAGINAS_DO_SITE.map((p) => p.caminho).join());

// ── 2 e 3. cada página ──────────────────────────────────────────────────────
for (const p of PAGINAS_DO_SITE) {
  const n = p.caminho;
  conferir(`${n}: a página existe`, existsSync(`${raiz}app${n}/page.tsx`));
  conferir(`${n}: está fora do binário do app`, nativo.includes(`"${n.slice(1)}"`));
  conferir(`${n}: o título cabe no resultado`, p.tituloSeo.length <= 65, `${p.tituloSeo.length} caracteres`);
  conferir(`${n}: a descrição cabe no resultado`, p.descricaoSeo.length >= 100 && p.descricaoSeo.length <= 175, `${p.descricaoSeo.length} caracteres`);
  conferir(`${n}: as datas são válidas e não estão no futuro`, p.atualizadoEm >= p.publicadoEm && p.atualizadoEm <= hoje);
  if (p.relerEm) conferir(`${n}: o fato com validade ainda vale (reler em ${p.relerEm.quando})`, p.relerEm.quando > hoje, p.relerEm.porque);
  conferir(`${n}: ao menos 4 perguntas, com resposta de verdade`, p.faq.length >= 4 && p.faq.every((f) => f.r.length >= 100), p.faq.filter((f) => f.r.length < 100).map((f) => f.p).join(" | "));
  conferir(`${n}: sem travessão`, !/[\u2013\u2014]/.test(JSON.stringify(p)));
}

// ── 4. o IPVA ───────────────────────────────────────────────────────────────
{
  const cals = ipvaDoAno();
  conferir("todo estado do ano tem nome, e todo nome tem calendário", cals.map((c) => c.uf).join() === Object.keys(NOME_DA_UF).join(), cals.map((c) => c.uf).join());
  conferir("os 27 estão na página: com data ou na lista de quem não publicou", [...Object.keys(NOME_DA_UF), ...Object.keys(NOME_SEM_CALENDARIO)].sort().join() === [...BR_STATES].sort().join());
  const falta = PAGINA_IPVA.faq.find((f) => /não está na lista/.test(f.p))!.r;
  conferir("o FAQ cita todos os que não publicaram, e a descrição conta os que publicaram", Object.values(NOME_SEM_CALENDARIO).every((n) => falta.includes(n)) && PAGINA_IPVA.descricaoSeo.includes(`${cals.length - 1} estados e no Distrito Federal`), `${cals.length}`);
  conferir("o Pará mostra as três datas do final", vencimentos(cals.find((c) => c.uf === "PA")!, "1") === "05/01, 12/01 ou 19/01/2027", vencimentos(cals.find((c) => c.uf === "PA")!, "1"));
  const sp = cals.find((c) => c.uf === "SP")!;
  const faq = PAGINA_IPVA.faq[0].r;
  for (const [f, em] of Object.entries(sp.porFinal)) {
    conferir(`o FAQ diz ${diaMes(em)} para o final ${f} de SP`, new RegExp(`(final |, | e )${f} em ${diaMes(em)}`, "i").test(faq), faq);
  }
  const faixa = (uf: string) => { const d = Object.values(cals.find((c) => c.uf === uf)!.porFinal).sort(); return [Number(d[0].slice(8)), Number(d[9].slice(8))]; };
  conferir("a resposta de abertura bate com a tabela (SP, RJ e MG)",
    PAGINA_IPVA.resposta.includes(`de ${faixa("SP")[0]} a ${faixa("SP")[1]} de janeiro`) &&
    PAGINA_IPVA.resposta.includes(`de ${faixa("RJ")[0]} de janeiro a ${faixa("RJ")[1]} de fevereiro`) &&
    PAGINA_IPVA.resposta.includes(`de ${faixa("MG")[0]} a ${faixa("MG")[1]} de fevereiro`));
  conferir("o título diz o ano da tabela", PAGINA_IPVA.h1.includes(String(ANO_DO_IPVA)));
  const mg = porData(cals.find((c) => c.uf === "MG")!);
  conferir("finais do mesmo dia saem juntos, em ordem", mg[0].finais === "1 e 2" && mg[4].finais === "9 e 0", JSON.stringify(mg));
  conferir("data única vira 'Todos'", porData(cals.find((c) => c.uf === "GO")!)[0].finais === "Todos");
}
conferir("a calculadora usa a conta do app, e não uma cópia", /import \{ compareFuel[^}]*\} from "@\/lib\/app\/fuelCompare"/.test(leia("components/site/CalculadoraDeCombustivel.tsx")));

// ── 5. o aviso ao Bing ──────────────────────────────────────────────────────
{
  const lidas = paginasComData(raiz);
  const faltam = PAGINAS_DO_SITE.filter((p) => !lidas.some((l: { caminho: string; em: string }) => l.caminho === p.caminho && l.em === p.atualizadoEm));
  conferir("o aviso lê todas as páginas com a data certa", faltam.length === 0, faltam.map((p) => p.caminho).join());
  const guias = [...leia("lib/site/guias/index.ts").matchAll(/^import \{ guia as \w+ \} from "\.(\/[^"]+)";$/gm)].map((m) => m[1]);
  conferir("e todos os guias", guias.length >= 5 && guias.every((g) => lidas.some((l: { caminho: string }) => l.caminho === g)));
  const recorte = mudaramHaPouco([{ caminho: "/a", em: "2026-12-25" }, { caminho: "/b", em: "2026-12-01" }], "2026-12-26");
  conferir("só vai a página que mudou há pouco", recorte.length === 1 && recorte[0].caminho === "/a");
  const chave = (leia("scripts/indexnow.mjs").match(/const CHAVE = "([0-9a-f]{32})"/) ?? [])[1];
  conferir("a chave do aviso está publicada com o conteúdo certo", !!chave && existsSync(`${raiz}public/${chave}.txt`) && leia(`public/${chave}.txt`).trim() === chave);
  conferir("a publicação chama o aviso", /"build": "next build && node scripts\/indexnow\.mjs"/.test(leia("package.json")));
}

// ── 6. o clique para a loja ─────────────────────────────────────────────────
{
  const semLink = ["components/site/GuiaDeSintoma.tsx", "components/site/PaginaDeConsulta.tsx", "app/sobre/page.tsx"].filter((f) => /_STORE_URL/.test(leia(f)));
  conferir("nenhuma página pública tem botão de loja que não conta", semLink.length === 0, semLink.join());
  conferir("o botão emite o evento no toque", /^\s*funil\("clicou_baixar", \{ origem: de,/m.test(leia("components/site/BotoesDasLojas.tsx")) && (leia("components/site/BotoesDasLojas.tsx").match(/onClick=\{\(\) => marcar\(/g) ?? []).length === 2);
  const maior = Math.max(...paginasComData(raiz).map((p: { caminho: string }) => `${p.caminho.slice(1, 17)}-topo:app_store`.length));
  conferir("a origem cabe nos 32 caracteres da coluna", maior <= 32, `${maior}`);
  conferir("a página sai da origem", paginaDoClique("etanol-ou-gasoli-topo:play") === "etanol-ou-gasoli" && paginaDoClique("home-fim:google_play") === "home" && paginaDoClique("play") === "baixar");
  const l = (anon_id: string, criado_em: string, utm: { utm_source?: string; utm_medium?: string } | null) => ({ anon_id, criado_em, origem: "play", extra: utm ? { utm } : null });
  const r = cliquesParaLoja([l("a", "2026-12-24", { utm_source: "bing", utm_medium: "busca" }), l("a", "2026-12-24", { utm_source: "bing", utm_medium: "busca" }), l("b", "2026-12-01", { utm_source: "bing", utm_medium: "busca" }), l("c", "2026-12-24", null)], "2026-12-18");
  conferir("conta aparelho, com o recorte de 7 dias", JSON.stringify(r?.porOrigem) === JSON.stringify([{ nome: "bing / busca", aparelhos7d: 1, aparelhos28d: 2 }, { nome: "(sem origem)", aparelhos7d: 1, aparelhos28d: 1 }]), JSON.stringify(r?.porOrigem));
  conferir("consulta que falhou não vira zero", cliquesParaLoja(null, "2026-12-18") === null);
  conferir("o retrato publica a leitura", /cliquesParaLoja: cliquesParaLoja\(/.test(leia("lib/operacao.ts")));
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) das páginas reprovaram.`);
  process.exit(1);
}
console.log(`Páginas: ${PAGINAS_DO_SITE.length} no ar, no sitemap, no resumo das IAs e no aviso ao Bing, com o clique contado.`);
