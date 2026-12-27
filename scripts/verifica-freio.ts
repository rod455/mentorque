// Executa o contador das rotas de IA com um banco de mentira e cobra que toda
// rota que chama o modelo reserve antes. Roda dentro de
// `npm run conferir:leitura`.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { TETO_POR_DIA, anotarCusto, reservarChamada } from "../lib/ia/freio.ts";
import { MAX_PERGUNTA, carroLimpo, listaCurta, textoCurto } from "../lib/ia/entrada.ts";

let falhas = 0;
function conferir(nome: string, ok: boolean, detalhe = "") {
  if (ok) console.log(`  ok  ${nome}`);
  else {
    falhas++;
    console.error(`  FALHA  ${nome}${detalhe ? `\n         ${detalhe}` : ""}`);
  }
}
// O que o freio loga de propósito não é resultado desta conferência.
console.warn = () => {};
const erroDeVerdade = console.error;
const calado = async <T,>(f: () => Promise<T>): Promise<T> => {
  console.error = () => {};
  try { return await f(); } finally { console.error = erroDeVerdade; }
};

type Resposta = { data: unknown; error: { code?: string; message: string } | null };
function banco(resposta: Resposta | (() => never)) {
  const visto = { args: null as Record<string, unknown> | null, avisos: [] as Record<string, unknown>[], custos: [] as { v: Record<string, unknown>; id: unknown }[] };
  const admin = {
    rpc: async (_nome: string, args: Record<string, unknown>) => {
      visto.args = args;
      return typeof resposta === "function" ? resposta() : resposta;
    },
    from: () => ({
      insert: async (l: Record<string, unknown>) => { visto.avisos.push(l); return { error: null }; },
      update: (v: Record<string, unknown>) => ({ eq: async (_c: string, id: unknown) => { visto.custos.push({ v, id }); return { error: null }; } }),
    }),
  };
  return { admin: admin as unknown as Parameters<typeof reservarChamada>[0], visto };
}

console.log("A vaga");
{
  const b = banco({ data: "id-1", error: null });
  const vaga = await reservarChamada(b.admin, { rota: "biela", userId: "u", anonId: "a", versao: "3.7", plataforma: 5 });
  conferir("com vaga, a rota segue e guarda o id", vaga.pode && vaga.id === "id-1", JSON.stringify(vaga));
  conferir("pede com o teto da rota", b.visto.args?.p_teto === TETO_POR_DIA.biela, JSON.stringify(b.visto.args));
  conferir("quem tem conta não leva o id do aparelho junto", b.visto.args?.p_user_id === "u" && b.visto.args?.p_anon_id === null);
  conferir("plataforma que não é texto vira nulo", b.visto.args?.p_plataforma === null && b.visto.args?.p_versao === "3.7");
  await anotarCusto(b.admin, vaga, { input_tokens: 10.4, output_tokens: "x" });
  conferir("o custo cai na linha da vaga", b.visto.custos.length === 1 && b.visto.custos[0].id === "id-1" && b.visto.custos[0].v.tokens_entrada === 10 && b.visto.custos[0].v.tokens_saida === null, JSON.stringify(b.visto.custos));

  const cheio = banco({ data: null, error: null });
  const negada = await calado(() => reservarChamada(cheio.admin, { rota: "orcamento" }));
  await calado(() => reservarChamada(cheio.admin, { rota: "orcamento" }));
  conferir("sem vaga, não chama", !negada.pode && negada.motivo === "teto", JSON.stringify(negada));
  conferir("e avisa uma vez só, sem dado de pessoa", cheio.visto.avisos.length === 1 && cheio.visto.avisos[0].origem === "freio-ia" && !("anon_id" in cheio.visto.avisos[0]), JSON.stringify(cheio.visto.avisos));
  await anotarCusto(cheio.admin, negada, { input_tokens: 1 });
  conferir("vaga negada não grava custo", cheio.visto.custos.length === 0);

  for (const code of ["PGRST202", "42883"]) {
    const v = await reservarChamada(banco({ data: null, error: { code, message: "nao existe" } }).admin, { rota: "biela" });
    conferir(`função ainda não criada (${code}): segue como antes`, v.pode && v.id === null, JSON.stringify(v));
  }
  const quebrado = await calado(() => reservarChamada(banco({ data: null, error: { code: "57014", message: "prazo" } }).admin, { rota: "biela" }));
  conferir("banco com outro erro fecha a porta", !quebrado.pode && quebrado.motivo === "sem_contador", JSON.stringify(quebrado));
  const caiu = await calado(() => reservarChamada(banco(() => { throw new Error("rede"); }).admin, { rota: "biela" }));
  conferir("exceção também fecha, e não derruba a rota", !caiu.pode, JSON.stringify(caiu));
  conferir("sem cliente de serviço, fecha", !(await reservarChamada(null, { rota: "biela" })).pode);
}

console.log("A entrada tem tamanho");
conferir("pergunta cortada no teto", textoCurto("a".repeat(MAX_PERGUNTA + 50), MAX_PERGUNTA).length === MAX_PERGUNTA);
conferir("o que não é texto vira vazio", textoCurto({ a: 1 }) === "" && textoCurto(null) === "");
conferir("lista cortada em itens e em tamanho", listaCurta(["abc", "", 3, "def", "ghi"], 4, 2).join() === "ab,de", listaCurta(["abc", "", 3, "def", "ghi"], 4, 2).join());
{
  const c = carroLimpo({ make: "Fiat", model: "Uno", year: "2012", km: "abc", extra: "x".repeat(9999) });
  conferir("carro só com campos conhecidos", c?.make === "Fiat" && c?.year === 2012 && c?.km === null && !("extra" in (c ?? {})), JSON.stringify(c));
  conferir("sem marca nem modelo não é carro", carroLimpo({ year: 2012 }) === null && carroLimpo([1]) === null);
}

console.log("Toda rota que chama o modelo conta antes");
{
  const rotas: string[] = [];
  const anda = (dir: string) => {
    for (const nome of readdirSync(new URL(`../${dir}`, import.meta.url))) {
      const c = `${dir}/${nome}`;
      if (statSync(new URL(`../${c}`, import.meta.url)).isDirectory()) anda(c);
      else if (/\.tsx?$/.test(nome)) rotas.push(c);
    }
  };
  anda("app/api");
  const semComentarios = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const pagas = rotas.map((r) => [r, semComentarios(readFileSync(new URL(`../${r}`, import.meta.url), "utf8"))] as const).filter(([, s]) => s.includes("api.anthropic.com"));
  conferir("acha as rotas de IA", pagas.length >= 5, pagas.map(([r]) => r).join(", "));
  for (const [r, s] of pagas) {
    // A leitura por foto tem contador próprio, em leituras_de_foto, cobrado por
    // `conferir:leitura`.
    if (r === "app/api/leitura/route.ts") continue;
    const reserva = s.indexOf("await reservarChamada(");
    const chamada = s.indexOf("api.anthropic.com");
    conferir(`${r} reserva antes de chamar`, reserva > 0 && reserva < chamada);
    conferir(`${r} para quando não há vaga`, /if \(!vaga\.pode\)[\s\S]{0,400}?return /.test(s.slice(reserva, chamada)));
    conferir(`${r} anota o custo`, /await anotarCusto\(admin, vaga, /.test(s.slice(chamada)));
  }
  const sql = readFileSync(new URL("../supabase/pendentes/2026-12-27-freio-das-rotas-de-ia.sql", import.meta.url), "utf8");
  for (const r of Object.keys(TETO_POR_DIA)) conferir(`o banco aceita a rota ${r}`, new RegExp(`rota in \\([^)]*'${r}'`).test(sql));
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) do freio de IA reprovaram.`);
  process.exit(1);
}
console.log("\nO freio das rotas de IA está de pé.");
