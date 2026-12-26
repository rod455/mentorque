// PENDENTE, NAO APLICADO (26/12/2026). Espera o sim do dono.
//
// Codigo completo do no "Retrato: linhas legiveis do Play", do fluxo
// "Mentorque | Analista: retrato diário" (n8n). Cole por cima do que esta la,
// DEPOIS de publicar a versao que manda `instalacoesPlayLegivel`. Antes disso
// nao quebra nada: sem o campo, o no faz o que ja fazia.
//
// O que muda: a linha de quem instalou e quem desinstalou entra no MARKETING.
// Conferido por `npm run conferir:legivel`, que roda este arquivo.
// AS LINHAS DO PLAY SAEM LEGIVEIS (04/11/2026, linha do QA de 28/10 na fila).
//
// O /api/dados manda `vitalsLegivel` pronto desde 28/10 (lib/retratoLegivel.ts,
// `linhaDeVitals`), com o estado do coletor (erro, supressao ou dado), o atraso
// CONTADO e o aviso de margem. O "Monta retrato" continuou imprimindo a contagem
// de dias e o pacote cru em JSON, que e a mesma licao da coorte de 28/09 e do
// anuncio de 15/10: conserto na fonte que nao muda o consumidor nao e conserto.
//
// POR QUE UM NO SEPARADO, e nao uma edicao do "Monta retrato": a ferramenta
// que edita o fluxo so troca o codigo INTEIRO de um no, e o daquele tem 12 mil
// caracteres. Reescrever tudo para mudar duas linhas e o tipo de transcricao que
// quebra outra coisa calada. Este no troca so as duas linhas do Play e devolve
// o resto byte a byte. Se um dia o "Monta retrato" for reescrito, leve isto
// para dentro dele e apague este no.
const r = $("Busca dados da operacao").first().json;
const b = r.body ?? r;
const dados = typeof b === "string" ? JSON.parse(b || "{}") : (b ?? {});
const vit = dados.vitalsLegivel;
const item = $input.first().json;
if (!item.payload || !item.payload.content) return [{ json: item }];

const linhas = Buffer.from(item.payload.content, "base64").toString("utf8").split("\n");
let naSecao = false;
if (vit && vit.texto) for (let i = 0; i < linhas.length; i++) {
  if (linhas[i].startsWith("- Play vitals: ")) {
    linhas[i] = "- " + vit.texto;
    naSecao = true;
  } else if (linhas[i].startsWith("- play_console (")) {
    const dia = (linhas[i].match(/^- play_console \(([^)]*)\)/) || [])[1] || "?";
    linhas[i] = "- play_console (" + dia + "): " + vit.texto + " (o pacote bruto esta no JSON do fim)";
  }
}
// Sem serie de crash o "Monta retrato" nao escreve a linha do Play, e e
// justamente quando ela mais importa (coletor falhando). Entra antes das
// avaliacoes, no mesmo lugar.
if (vit && vit.texto && !naSecao) {
  const k = linhas.findIndex(l => l.startsWith("- Avaliacoes nas lojas:"));
  if (k >= 0) linhas.splice(k, 0, "- " + vit.texto);
}
// QUEM ENTRA E QUEM SAI (26/12/2026). `instalacoesPlayLegivel` vem pronto do
// /api/dados (lib/retratoLegivel.ts, `linhaDeInstalacoesDoPlay`). Vai para o
// MARKETING, logo depois dos cadastros, e troca o JSON bruto da fonte.
const ins = dados.instalacoesPlayLegivel;
if (ins && ins.texto) {
  const g = linhas.findIndex(l => l.startsWith("- Gasto de midia 7d:"));
  if (g >= 0) linhas.splice(g, 0, "- " + ins.texto);
  for (let i = 0; i < linhas.length; i++) {
    const m = linhas[i].match(/^- play_downloads \(([^)]*)\)/);
    if (m) linhas[i] = "- play_downloads (" + m[1] + "): " + ins.texto + " (o pacote bruto esta no JSON do fim)";
  }
}
const payload = { ...item.payload, content: Buffer.from(linhas.join("\n"), "utf8").toString("base64") };
return [{ json: { payload } }];
