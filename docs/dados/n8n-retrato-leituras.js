// APLICADO em 27/12/2026. Codigo do no "Retrato: leituras da fila", do fluxo
// "Mentorque | Analista: retrato diário", entre "Retrato: fontes com erro e
// venda avulsa" e "Commita no repositorio". Conferido por
// `npm run conferir:legivel`, que roda este arquivo.
//
// As frases vem prontas do /api/dados (lib/leiturasDoRetrato.ts). Este no so
// escolhe o lugar e devolve o resto byte a byte. Se o /api/dados ainda for o
// antigo, os campos nao vem e o retrato sai igual.
const r = $("Busca dados da operacao").first().json;
const b = r.body ?? r;
const dados = typeof b === "string" ? JSON.parse(b || "{}") : (b ?? {});
const item = $input.first().json;
if (!item.payload || !item.payload.content) return [{ json: item }];
const linhas = Buffer.from(item.payload.content, "base64").toString("utf8").split("\n");

const novas = [];
for (const campo of ["funilPorSemanaLegivel", "conviteDeContaLegivel", "versoesLegivel", "aulasLegivel"]) {
  const l = dados[campo];
  if (l && Array.isArray(l.linhas)) for (const t of l.linhas) novas.push("- " + t);
}
const po = dados.erros7d && dados.erros7d.porOrigem;
if (Array.isArray(po)) {
  novas.push("- Erros em 7 dias por origem: " + (po.length ? po.map((o) => o.origem + " " + o.total).join(", ") : "nenhum"));
}
if (!novas.length) return [{ json: item }];

const bloco = ["", "## LEITURAS POR SEMANA, VERSAO, AULA E ORIGEM", ...novas];
const k = linhas.findIndex((l) => l.startsWith("## Fontes externas"));
if (k > 0) linhas.splice(k - 1, 0, ...bloco); else linhas.push(...bloco);
const payload = { ...item.payload, content: Buffer.from(linhas.join("\n"), "utf8").toString("base64") };
return [{ json: { payload } }];
