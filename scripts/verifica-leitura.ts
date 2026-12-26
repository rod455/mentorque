// O registro por foto: a parte pura e as ligações (26/12/2026).
//
// O que ela protege:
//   1. o KM nunca é salvo depois de uma foto sem a pessoa confirmar;
//   2. a leitura só deixa passar o que faz sentido, e nunca documento, placa
//      ou cartão;
//   3. o FREIO DE CUSTO vem antes da chamada paga, e sem contador não há chamada;
//   4. a IA recebe a foto e o pedido, e mais nada de ninguém;
//   5. a foto e o que estava nela não vão para o banco.
//
// Rode com: npm run conferir:leitura
import { readFileSync } from "node:fs";
import {
  LIMITE_DE_LEITURAS_POR_MES,
  TETO_DE_LEITURAS_POR_DIA,
  kmDoFormulario,
  leuAlgo,
  normalizarLeitura,
  notasDaLeitura,
  podeLer,
  podeSalvarComKm,
  promptDaLeitura,
  semDocumento,
} from "../lib/foto/leitura.ts";
import { MAX_IMAGEM, separaImagem } from "../lib/foto/imagemRecebida.ts";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}
const leia = (caminho: string) => readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8");
// `accept="image/*"` ABRE um comentário para quem procura "/*" em qualquer lugar,
// e engolia metade da tela na primeira versão. Só vale "/*" em começo de linha.
const semComentario = (s: string) => s.replace(/^\s*\{?\/\*[\s\S]*?\*\/\}?/gm, " ").replace(/^\s*\/\/.*$/gm, " ");
const HOJE = "2026-12-26";
const ler = (o: unknown) => normalizarLeitura(o, HOJE);

console.log("Registro por foto: o km é da pessoa, a leitura é podada, o freio vem antes da conta.");

// ── 1. o km ─────────────────────────────────────────────────────────────────
conferir("com foto e sem confirmar, NÃO salva", !podeSalvarComKm({ porFoto: true, confirmado: false }));
conferir("com foto e confirmado, salva", podeSalvarComKm({ porFoto: true, confirmado: true }));
conferir("sem foto, a regra de sempre", podeSalvarComKm({ porFoto: false, confirmado: false }));
{
  const k = kmDoFormulario(98400, 98000);
  conferir("km lido entra no campo, sem aviso", k.km === 98400 && k.origem === "foto" && k.aviso === null);
  conferir("km menor que o registrado avisa", kmDoFormulario(9840, 98000).aviso === "menor");
  conferir("km com dígito a mais avisa", kmDoFormulario(984000, 98000).aviso === "salto");
  conferir("sem km na foto, mostra o último e diz que é o último", kmDoFormulario(undefined, 98000).origem === "ultimo" && kmDoFormulario(undefined, 98000).km === 98000);
  conferir("sem km em lugar nenhum, não inventa", kmDoFormulario(undefined, undefined).km === null);
}

// ── 2. a leitura ────────────────────────────────────────────────────────────
{
  const cupom = ler({ tipo: "abastecimento", data: "2026-12-24", km: null, valor: 187.4, litros: 32.15, combustivel: "gasolina", oficina: "Posto X", servicos: ["oil"], itens: [{ descricao: "x" }] });
  conferir("cupom de combustível: valor, litros, tipo e data", cupom?.valor === 187.4 && cupom.litros === 32.15 && cupom.combustivel === "gasolina" && cupom.data === "2026-12-24", JSON.stringify(cupom));
  conferir("cupom não traz km que não estava lá, nem oficina, nem serviço", cupom?.km === undefined && cupom?.oficina === undefined && cupom?.servicos.length === 0 && cupom?.itens.length === 0);
  conferir("valor e litros em texto brasileiro viram número", (() => { const l = ler({ tipo: "abastecimento", valor: "R$ 1.187,40", litros: "232,15" }); return l?.valor === 1187.4 && l.litros === 232.15; })());
  conferir("preço por litro lido como litros é descartado", ler({ tipo: "abastecimento", valor: 187.4, litros: 5.83 })?.litros === undefined);
  conferir("data no futuro some", ler({ tipo: "abastecimento", valor: 100, data: "2026-12-27" })?.data === undefined);
  conferir("data que não existe some", ler({ tipo: "abastecimento", valor: 100, data: "2026-02-31" })?.data === undefined);
  conferir("data em outro formato some", ler({ tipo: "abastecimento", valor: 100, data: "24/12/2026" })?.data === undefined);
  conferir("valor zero, negativo ou absurdo some", [0, -5, 900000].every((valor) => ler({ tipo: "abastecimento", valor })?.valor === undefined));

  const nota = ler({ tipo: "servico", data: "2026-11-02", km: 97500, valor: 640, oficina: "Auto Center Prova CNPJ 12.345.678/0001-90", servicos: ["oil", "oil", "brakes", "toString", "inventado"], itens: [{ descricao: "Troca de óleo 5w30", valor: 280 }, { descricao: "Cliente CPF 123.456.789-09 placa ABC1D23" }, { descricao: "" }] });
  conferir("nota: km, total, serviços conhecidos sem repetir", nota?.km === 97500 && nota.valor === 640 && nota.servicos.join() === "oil,brakes", JSON.stringify(nota));
  conferir("a oficina passa sem o CNPJ", nota?.oficina === "Auto Center Prova CNPJ", nota?.oficina);
  conferir("CPF e placa não passam nos itens", !/\d{3}\.\d{3}|ABC1D23/.test(JSON.stringify(nota?.itens)), JSON.stringify(nota?.itens));
  conferir("as observações levam as linhas com valor", /Troca de óleo 5w30: R\$ 280/.test(notasDaLeitura(nota!)));
  conferir("cartão mascarado e placa antiga somem", semDocumento("Visa **** **** **** 4242 ABC-1234 fim") === "Visa fim", semDocumento("Visa **** **** **** 4242 ABC-1234 fim"));

  const painel = ler({ tipo: "painel", km: 98400, valor: 12.5, data: "2026-12-26", litros: 3 });
  conferir("painel só responde o km", painel?.km === 98400 && painel.valor === undefined && painel.data === undefined && painel.litros === undefined);
  conferir("km fracionado ou impossível não passa inteiro", ler({ tipo: "painel", km: 98400.7 })?.km === 98401 && ler({ tipo: "painel", km: 5_000_000 })?.km === undefined);
  conferir("foto de outra coisa vira nenhum, sem campo nenhum", (() => { const l = ler({ tipo: "nenhum", km: 5, valor: 9 }); return l?.tipo === "nenhum" && !leuAlgo(l) && l.km === undefined; })());
  conferir("painel sem número não conta como leitura", !leuAlgo(ler({ tipo: "painel" })!));
  conferir("tipo desconhecido, lista ou texto não viram leitura", ler({ tipo: "rg" }) === null && ler([]) === null && ler("oi") === null && ler(null) === null);
}

// ── 3. o freio e a imagem ───────────────────────────────────────────────────
conferir("o limite é por mês e para todos", podeLer(LIMITE_DE_LEITURAS_POR_MES - 1, 0) === "ok" && podeLer(LIMITE_DE_LEITURAS_POR_MES, 0) === "limite");
conferir("o teto da casa vale mesmo para quem nunca leu", podeLer(0, TETO_DE_LEITURAS_POR_DIA) === "teto");
conferir("a imagem aceita data URL e recusa tipo e tamanho errados",
  separaImagem(`data:image/jpeg;base64,${"a".repeat(200)}`)?.tipo === "image/jpeg" &&
  separaImagem(`data:application/pdf;base64,${"a".repeat(200)}`) === null &&
  separaImagem("a".repeat(MAX_IMAGEM + 1)) === null && separaImagem(undefined) === null);
{
  const rota = semComentario(leia("app/api/leitura/route.ts"));
  const chamada = rota.indexOf("api.anthropic.com");
  conferir("sem contador, a rota sai ANTES do modelo", /if \(daPessoa\.error \|\| daCasa\.error \|\| daPessoa\.count == null \|\| daCasa\.count == null\) \{[\s\S]{0,260}return NextResponse\.json\(\{ error: "sem_contador" \}, \{ status: 503 \}\);/.test(rota) && rota.indexOf("sem_contador") < chamada);
  conferir("o limite é aplicado, não só citado", /const veredito = podeLer\(daPessoa\.count, daCasa\.count\);\s*if \(veredito !== "ok"\) \{[\s\S]{0,300}return NextResponse/.test(rota));
  const reserva = rota.indexOf('.insert(');
  conferir("a reserva vem antes da chamada paga", reserva > 0 && reserva < chamada && /if \(reserva\.error \|\| !reserva\.data\) \{[\s\S]{0,200}return NextResponse/.test(rota));

  // ── 4. o que sai para a IA ──
  const corpo = rota.slice(chamada, rota.indexOf("if (!res.ok)"));
  conferir("a IA não recebe conta, aparelho nem carro", !/userId|anonId|bearer|b\.(?!hoje)|car\b/.test(corpo), corpo.slice(0, 200));

  // ── 5. o que fica no banco ──
  const gravado = rota.match(/\.(insert|update)\(\{[^}]*\}\)/g) ?? [];
  conferir("achei as duas gravações", gravado.length === 2, String(gravado.length));
  conferir("a foto e o que estava nela não vão para o banco", gravado.every((g) => !/imagem|valor|litros|oficina|itens|data:|\.km\s*[,}]/.test(g)), gravado.join("\n"));
  const colunas = [...leia("supabase/leituras_de_foto.sql").matchAll(/^ {2}([a-z_]+)\s+(?:uuid|text|integer|boolean|timestamptz)/gm)].map((m) => m[1]);
  for (const g of gravado) {
    for (const [, campo] of g.matchAll(/(?:\{|, )([a-z_]+)(?=:|,| \})/g)) conferir(`a coluna ${campo} existe no SQL`, colunas.includes(campo), colunas.join(", "));
  }
}
{
  const p = promptDaLeitura();
  conferir("o pedido proíbe estimar e copiar documento", /Nunca estime/.test(p) && /NUNCA copie nome de pessoa, CPF/.test(p));
  conferir("o pedido separa o km do parcial", /parcial \(trip/.test(p));
  conferir("o pedido não carrega travessão", !/[\u2013\u2014]/.test(p));
}

// ── 6. as telas ─────────────────────────────────────────────────────────────
{
  const ab = semComentario(leia("components/app/screens/Abastecimento.tsx"));
  const sv = semComentario(leia("components/app/screens/History.tsx"));
  conferir("abastecimento: salvar para no km sem confirmar, antes de gravar", /if \(!podeSalvarComKm\(\{ porFoto: !!kmDaFoto, confirmado: kmConfirmado \}\)\) \{ setErro\(c\.leitura\.kmAntes\); return; \}/.test(ab) && ab.indexOf("podeSalvarComKm({") < ab.indexOf("addAbastecimento(rec)"));
  conferir("serviço: o botão só liga com o km confirmado", /const kmOk = podeSalvarComKm\(/.test(sv) && /const valid = [^;]*&& kmOk;/.test(sv) && /if \(!valid\) return;/.test(sv));
  for (const [n, t] of [["abastecimento", ab], ["serviço", sv]] as const) {
    conferir(`${n}: mexer no km desfaz a confirmação`, /setKm\(e\.target\.value\.replace\([^)]*\)\); setKmConfirmado\(false\); \}/.test(t));
    conferir(`${n}: o registro por foto é marcado no funil`, /kmDaFoto \? \{ detalhe: "foto" \}/.test(t));
  }
  const cartao = semComentario(leia("components/app/LerFoto.tsx"));
  conferir("o cartão não grava nada", !/addService|addAbastecimento|updateVehicle|localStorage/.test(cartao));
  const inputs = cartao.match(/<input [^>]*type="file"[^>]*/g) ?? [];
  conferir("câmera e galeria são dois campos (no Android, `capture` abre só a câmera)", inputs.length === 2 && inputs.filter((i) => /capture=/.test(i)).length === 1);
  conferir("a foto sai reduzida", /resizeImage\(file, 1600/.test(cartao));
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) do registro por foto reprovaram.`);
  process.exit(1);
}
console.log(`Registro por foto: ${LIMITE_DE_LEITURAS_POR_MES} por mês por pessoa, ${TETO_DE_LEITURAS_POR_DIA} por dia na casa, km só com o toque da pessoa.`);
