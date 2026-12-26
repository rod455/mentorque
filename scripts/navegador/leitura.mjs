// O registro por foto, da foto até o registro salvo (26/12/2026).
//
// A IA não roda aqui: a resposta de /api/leitura é simulada, e o que se prova
// é a TELA. A pergunta principal: existe caminho que salve o km da foto sem a
// pessoa confirmar?
import { abrirApp, controlesForaDaTela, dia, garagem } from "./base.mjs";

export const nome = "leitura";
export const sobre = "serviço e abastecimento por foto: o km só entra com o toque da pessoa";

const CUPOM = { tipo: "abastecimento", data: dia(-1), valor: 187.4, litros: 32.15, combustivel: "etanol", servicos: [], itens: [] };
const PAINEL = { tipo: "painel", km: 98400, servicos: [], itens: [] };
const NOTA = { tipo: "servico", data: dia(-3), km: 98300, valor: 640, oficina: "Auto Center Prova", servicos: ["oil", "brakes"], itens: [{ descricao: "Troca de óleo 5w30", valor: 280 }] };

const QUIZ = { ultimoDia: dia(0), sequencia: 1, recorde: 1, perdaoEm: null, respostas: 1, acertos: 1 };

export async function rodar({ nav, ok }) {
  const app = await abrirApp(nav, { sessao: garagem({ quiz: QUIZ }) });
  const { pg } = app;
  let resposta = { status: 200, corpo: {} };
  await pg.route("**/api/leitura", (r) => r.fulfill({ status: resposta.status, contentType: "application/json", body: JSON.stringify(resposta.corpo) }));
  const foto = { name: "cupom.png", mimeType: "image/png", buffer: await pg.screenshot({ type: "png" }) };
  const fotografar = async (leitura, status = 200) => {
    resposta = { status, corpo: status === 200 ? { ok: true, leitura } : { error: "x" } };
    await pg.locator('[data-arquivo="galeria"]').setInputFiles(foto);
    await pg.waitForTimeout(1500);
  };
  const campo = (rotulo) => pg.locator("label", { hasText: rotulo }).locator("input");
  const salvar = () => pg.getByRole("button", { name: /Salvar abastecimento/i }).click();
  const quantos = async () => (await app.sessaoGravada())?.abastecimentos?.length ?? 0;

  // 1. Cupom sem km, depois painel.
  await pg.locator('[data-atalho="abastecer"]').first().click();
  await pg.waitForTimeout(800);
  ok("a tela oferece câmera e galeria", (await pg.locator('[data-foto="camera"]').count()) === 1 && (await pg.locator('[data-foto="galeria"]').count()) === 1);
  ok("nenhum controle fora da tela", (await controlesForaDaTela(pg)).length === 0, (await controlesForaDaTela(pg)).join("; "));
  await fotografar(CUPOM);
  ok("o cupom preenche valor e litros", (await campo("Valor pago").inputValue()) === "187,4" && (await campo("Litros").inputValue()) === "32,15");
  ok("sem km na foto, o campo fica vazio", (await campo("Km do painel").inputValue()) === "");
  await fotografar(PAINEL);
  ok("a foto do painel traz o km sem apagar o valor", (await campo("Km do painel").inputValue()) === "98400" && (await campo("Valor pago").inputValue()) === "187,4");
  await salvar();
  await pg.waitForTimeout(400);
  ok("SEM confirmar o km, não salva", /Confirme o km para salvar/.test(await app.corpo()) && (await quantos()) === 0);
  await pg.getByRole("button", { name: /Confirmar 98\.400 km/i }).click();
  await campo("Km do painel").fill("98401");
  await salvar();
  await pg.waitForTimeout(400);
  ok("mexer no km desfaz a confirmação", (await quantos()) === 0);
  await pg.getByRole("button", { name: /Confirmar 98\.401 km/i }).click();
  await salvar();
  await pg.waitForTimeout(800);
  const s = await app.sessaoGravada();
  ok("confirmado, salva com o que a foto trouxe", s?.abastecimentos?.[0]?.km === 98401 && s.abastecimentos[0].valor === 187.4 && s.abastecimentos[0].combustivel === "etanol" && s.vehicles[0].odometerKm === 98401);
  await app.fechar();

  // 2. Nota de oficina na tela de abastecimento: vai para o serviço sem reler.
  const app2 = await abrirApp(nav, { sessao: garagem({ quiz: QUIZ }) });
  const p2 = app2.pg;
  let leituras = 0;
  await p2.route("**/api/leitura", (r) => { leituras++; return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, leitura: NOTA }) }); });
  await p2.locator('[data-atalho="abastecer"]').first().click();
  await p2.waitForTimeout(800);
  await p2.locator('[data-arquivo="galeria"]').setInputFiles(foto);
  await p2.waitForTimeout(1500);
  await p2.getByRole("button", { name: /Registrar como serviço/i }).click();
  await p2.waitForTimeout(800);
  const botao = p2.getByRole("button", { name: /^Salvar$/i });
  ok("a nota abre o serviço preenchido, com uma leitura só", leituras === 1 && (await p2.locator('input[value="Auto Center Prova"]').count()) === 1 && (await p2.locator('input[value="640"]').count()) === 1 && (await p2.locator('input[value="98300"]').count()) === 1);
  ok("e o Salvar fica desligado até confirmar o km", await botao.isDisabled());
  await p2.getByRole("button", { name: /Confirmar 98\.300 km/i }).click();
  await botao.click();
  await p2.waitForTimeout(800);
  const s2 = await app2.sessaoGravada();
  ok("salva os dois serviços com o km confirmado", s2?.services?.length === 2 && s2.services.every((x) => x.km === 98300) && s2.services.some((x) => x.total === 640));
  await app2.fechar();

  // 3. Quando não dá: o formulário continua de pé.
  const app3 = await abrirApp(nav, { sessao: garagem({ quiz: QUIZ }) });
  for (const [status, frase] of [[503, /Não deu para ler agora/], [429, /Você já leu 30 fotos/]]) {
    await app3.pg.unroute("**/api/leitura").catch(() => undefined);
    await app3.pg.route("**/api/leitura", (r) => r.fulfill({ status, contentType: "application/json", body: '{"error":"x"}' }));
    if (status === 503) { await app3.pg.locator('[data-atalho="servico"]').first().click(); await app3.pg.waitForTimeout(800); }
    await app3.pg.locator('[data-arquivo="galeria"]').setInputFiles(foto);
    await app3.pg.waitForTimeout(1500);
    ok(`resposta ${status} vira aviso, e dá para preencher à mão`, frase.test(await app3.corpo()) && /Serviços realizados/i.test(await app3.corpo()));
  }
  await app3.fechar();
}
