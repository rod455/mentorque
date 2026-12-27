// Executa as quatro leituras do retrato com entradas conhecidas e confere que
// o SQL pendente e o coletor falam os mesmos nomes. Roda dentro de
// `npm run conferir:legivel`.
import { readFileSync } from "node:fs";
import { etiqueta, lerAulas, lerConviteDeConta, lerFunilPorSemana, lerVersoes } from "../lib/leiturasDoRetrato.ts";

let falhas = 0;
function conferir(nome: string, ok: boolean, detalhe = "") {
  if (ok) console.log(`  ok  ${nome}`);
  else {
    falhas++;
    console.error(`  FALHA  ${nome}${detalhe ? `\n         ${detalhe}` : ""}`);
  }
}
const leia = (c: string) => readFileSync(new URL(`../${c}`, import.meta.url), "utf8");

console.log("O retrato é público, e estas etiquetas vêm do aparelho");
conferir("etiqueta comum passa", etiqueta("vid-manual-habitos") === "vid-manual-habitos" && etiqueta("3.4") === "3.4");
conferir("e-mail não passa", etiqueta("alguem@exemplo.com") === "fora-do-padrao", etiqueta("alguem@exemplo.com"));
conferir("frase, link e vazio não passam", ["oi tudo bem", "https://x.y/z", "", null, "a".repeat(61)].every((v) => etiqueta(v) === "fora-do-padrao"));

console.log("Aulas");
{
  const r = lerAulas([
    { corte: "total", chave: "total", eventos: "10", aparelhos: "4" },
    { corte: "aula", chave: "aula-b", eventos: 2, aparelhos: 1 },
    { corte: "aula", chave: "aula-a", eventos: 8, aparelhos: 4 },
    { corte: "porta", chave: "sintoma", eventos: 3, aparelhos: 2 },
  ]);
  const t = r.linhas.join("\n");
  conferir("total, aula e porta saem", /10 aberturas em 4 aparelhos/.test(t) && /aula-a 8\/4; aula-b 2\/1/.test(t) && /sintoma 3\/2/.test(t), t);
  conferir("e avisa que as partes não somam", /nao somam o total/.test(t), t);
  conferir("sem resposta é SEM LEITURA", lerAulas(null).semLeitura && lerAulas([]).semLeitura);
}

console.log("Funil por semana");
{
  const linhas = [
    { semana: "2026-12-14", evento: "abriu_app", pessoas: 50 },
    { semana: "2026-12-14", evento: "cadastro", pessoas: 9 },
    { semana: "2026-12-21", evento: "abriu_app", pessoas: 20 },
  ];
  const r = lerFunilPorSemana(linhas, new Date("2026-12-27T14:00:00Z"));
  conferir("a mais nova vem primeiro e marcada como aberta", /^Semana de 21\/12 \(semana ainda aberta/.test(r.linhas[0]), r.linhas[0]);
  conferir("a fechada não leva a marca", /^Semana de 14\/12: 50 abriram/.test(r.linhas[1]) && /9 criaram conta/.test(r.linhas[1]), r.linhas[1]);
  const depois = lerFunilPorSemana(linhas, new Date("2026-12-28T03:00:00Z"));
  conferir("segunda, 0h de Brasília, a semana fecha", !/ainda aberta/.test(depois.linhas.join("\n")), depois.linhas[0]);
  conferir("e diz que não é taxa de conversão", /nao e taxa de conversao/.test(r.linhas.join("\n")));
  conferir("sem resposta é SEM LEITURA", lerFunilPorSemana(null, new Date()).semLeitura);
}

console.log("Convite de conta e versões");
{
  const r = lerConviteDeConta([
    { semana: "2026-12-14", evento: "convite_conta", detalhe: "carro", eventos: 12, aparelhos: 10 },
    { semana: "2026-12-14", evento: "aceitou_convite_conta", detalhe: "carro", eventos: 3, aparelhos: 3 },
  ]);
  conferir("viram, aceitaram e recusaram na mesma linha", /carro: 10 viram, 3 aceitaram, 0 recusaram/.test(r.linhas[0]), r.linhas[0]);
  conferir("lista vazia é zero lido, nulo é SEM LEITURA", !lerConviteDeConta([]).semLeitura && lerConviteDeConta(null).semLeitura);
  const v = lerVersoes([
    { plataforma: "android", versao: "3.4", aparelhos: 75 },
    { plataforma: "android", versao: "3.6", aparelhos: 25 },
    { plataforma: "web", versao: "3.7", aparelhos: 1 },
  ]);
  conferir("a parte de cada versão é por plataforma", /android, 100 aparelhos: 3\.4 75 \(75 por 100\), 3\.6 25 \(25 por 100\)/.test(v.linhas[0]) && /web, 1 aparelhos/.test(v.linhas[1]), v.linhas.join("\n"));
}

console.log("O coletor chama o que o banco declara");
{
  const sql = leia("supabase/pendentes/2026-12-27-leituras-do-retrato.sql");
  const operacao = leia("lib/operacao.ts");
  for (const f of ["aulas_vistas", "funil_etapas_por_semana", "convite_de_conta_por_semana", "aparelhos_por_versao"]) {
    conferir(`${f} existe dos dois lados`, sql.includes(`function public.${f}(`) && operacao.includes(`rpc("${f}"`));
    conferir(`${f} fechada para o público`, new RegExp(`revoke all on function public\\.${f}\\(integer\\) from public, anon, authenticated`).test(sql));
  }
  // A view pendente é cópia da oficial. Se uma mudar sozinha, aplicar a
  // pendente desfaz a outra.
  const view = (s: string) => /create or replace view public\.retencao_coortes[\s\S]*?order by 1 desc;/.exec(s)?.[0] ?? "";
  conferir("a view pendente é igual à oficial", !!view(sql) && view(sql) === view(leia("supabase/uso_views.sql")));
}

console.log("O nó do n8n põe as frases no retrato");
{
  const codigo = leia("docs/dados/n8n-retrato-leituras.js");
  const roda = (dados: unknown, retrato: string) => {
    const f = new Function("$", "$input", "Buffer", codigo);
    const item = { payload: { sha: "x", content: Buffer.from(retrato, "utf8").toString("base64") } };
    const r = f(() => ({ first: () => ({ json: { body: dados } }) }), { first: () => ({ json: item }) }, Buffer);
    return Buffer.from(r[0].json.payload.content, "base64").toString("utf8");
  };
  const RETRATO = "# Retrato\n## VENDAS\n- venda ação\n\n## Fontes externas (x)\n- a";
  const com = roda({ versoesLegivel: { linhas: ["V1", "V2"] }, erros7d: { porOrigem: [{ origem: "checkout-avulsa", total: 2 }] } }, RETRATO);
  conferir("a seção entra antes das fontes externas", com === "# Retrato\n## VENDAS\n- venda ação\n\n## LEITURAS POR SEMANA, VERSAO, AULA E ORIGEM\n- V1\n- V2\n- Erros em 7 dias por origem: checkout-avulsa 2\n\n## Fontes externas (x)\n- a", com);
  conferir("sem os campos novos, o retrato sai igual", roda({}, RETRATO) === RETRATO);
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) das leituras do retrato reprovaram.`);
  process.exit(1);
}
console.log("\nAs leituras do retrato estão de pé.");
