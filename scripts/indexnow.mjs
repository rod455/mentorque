// Avisa o Bing (e quem mais lê o IndexNow) das páginas que mudaram.
//
// POR QUE (25/12/2026). O índice do Bing é o que alimenta a busca do ChatGPT e o
// Copilot, e ninguém o avisava de página nova: ele descobria pelo sitemap,
// quando passasse. No Amigo Oculto Já!, que tem este aviso desde o começo, o
// ChatGPT e o Bing trouxeram mais gente do que o Google.
//
// COMO. Roda depois do `next build`, só na publicação de produção da Vercel, e
// manda as páginas com `atualizadoEm` nos últimos três dias. São três, e não um,
// porque o aviso sai antes de a publicação entrar no ar: a publicação seguinte
// repete e encontra a página pronta. Mandar página parada seria pedir para ser
// ignorado, e o protocolo diz isso.
//
// NUNCA DERRUBA O BUILD: buscador fora do ar não é motivo para o site não subir.
//
// A chave é pública por definição do protocolo: ela prova que quem avisa também
// publica no domínio, e por isso mora num arquivo aberto em public/.
//
// À mão: node scripts/indexnow.mjs --tudo   (manda todas as páginas)
//        node scripts/indexnow.mjs --ensaio (só mostra o que mandaria)
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const CHAVE = "02c580c536a03fd86b22928fac24fb56";
const HOST = "www.mentorque.com.br";
const RAIZ = new URL("..", import.meta.url).pathname;
const DIAS = 3;

/** Caminho e data de cada guia e de cada página, lidos do registro como texto. */
export function paginasComData(raiz = RAIZ) {
  const pasta = join(raiz, "lib/site/guias");
  const fontes = readdirSync(pasta)
    .filter((f) => f.endsWith(".ts") && !["tipos.ts", "index.ts", "links.ts"].includes(f))
    .map((f) => readFileSync(join(pasta, f), "utf8"));
  fontes.push(readFileSync(join(raiz, "lib/site/paginas.ts"), "utf8"));
  return fontes.flatMap((t) =>
    [...t.matchAll(/^  caminho:\s*"([^"]+)"[\s\S]*?^  atualizadoEm:\s*"(\d{4}-\d{2}-\d{2})"/gm)].map((m) => ({ caminho: m[1], em: m[2] })),
  );
}

export function mudaramHaPouco(paginas, hoje, dias = DIAS) {
  const desde = new Date(`${hoje}T00:00:00Z`).getTime() - dias * 86400000;
  return paginas.filter((p) => new Date(`${p.em}T00:00:00Z`).getTime() >= desde);
}

async function avisar() {
  const tudo = process.argv.includes("--tudo");
  const ensaio = process.argv.includes("--ensaio");
  if (!tudo && !ensaio && process.env.VERCEL_ENV !== "production") {
    console.log("[indexnow] fora da produção: nada a avisar");
    return;
  }
  const todas = paginasComData();
  const mudaram = tudo ? todas : mudaramHaPouco(todas, new Date().toISOString().slice(0, 10));
  if (!mudaram.length) {
    console.log("[indexnow] nenhuma página mudou nos últimos dias");
    return;
  }
  const urlList = [...(tudo ? ["/", "/sobre"] : []), ...mudaram.map((p) => p.caminho)].map((c) => `https://${HOST}${c}`);
  if (ensaio) {
    console.log(urlList.join("\n"));
    return;
  }
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: CHAVE, keyLocation: `https://${HOST}/${CHAVE}.txt`, urlList }),
    signal: AbortSignal.timeout(10000),
  });
  console.log(`[indexnow] ${urlList.length} página(s) avisada(s), resposta ${r.status}`);
}

if (process.argv[1]?.endsWith("indexnow.mjs")) {
  avisar().catch((e) => console.log(`[indexnow] não deu para avisar: ${e.message}`));
}
