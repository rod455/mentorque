// Gravação de evento de funil que não olha se deu certo.
//
// POR QUE ISTO EXISTE (02/09/2026): é o MESMO defeito encontrado duas vezes,
// em lugares diferentes, com cinco dias de distância.
//
//   26/08  /api/funil fazia `await insert(...)` e respondia ok sem olhar o
//          erro. Evento recusado pelo banco sumia sem rastro e a etapa ficava
//          em zero, parecendo desinteresse de quem usa o app.
//   02/09  o webhook do RevenueCat fazia exatamente a mesma coisa, e ali era
//          pior: o evento perdido é o FINANCEIRO, e como a rota devolve 200 do
//          mesmo jeito, o RevenueCat considera entregue e nunca reenvia.
//
// Achar o mesmo defeito duas vezes é sinal de que ele volta. Anotar "procurar
// esse padrão" num manual é torcida; isto aqui é a regra com dentes.
//
// O QUE ELA PEGA, com a mira estreita de propósito:
//
//   PEGA   → gravação (insert ou upsert) nas tabelas de TABELAS cujo verbo não
//            desestrutura `error`
//   IGNORA → lib/funilServidor.ts, que É o escritor compartilhado do funil (ele
//            olha o erro, tolera duplicado e loga o resto). Passar por ele é a
//            forma recomendada de gravar: quem usa `eventoDeFunil` nem aparece
//            aqui, porque não escreve `from("funil_eventos")`.
//
// POR QUE `subscriptions` ENTROU (02/09/2026): a versão de manhã desta mesma
// conferência mirava só `funil_eventos`, e no MESMO arquivo que ela foi escrita
// para consertar havia três `upsert` em `subscriptions` engolindo erro, três
// linhas acima. `funil_eventos` é medição; `subscriptions` é o que libera o
// Premium. Perder uma medição é ruim; perder uma assinatura paga é um cliente
// que pagou e ficou sem o que comprou, calado, para sempre. A conferência que
// nasce de um padrão precisa mirar onde ele dói mais, não só onde foi visto.
//
// Duas saídas válidas para quem for reprovado: usar `eventoDeFunil`, ou
// desestruturar `error` e decidir o que fazer com ele. Silêncio não é opção.
//
// Se um dia outras tabelas de métrica merecerem a mesma regra, o lugar de
// mexer é a constante TABELAS aqui embaixo.
//
// Rode com: npm run conferir:gravacao
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const RAIZ = process.cwd();
// `components` ENTROU EM 26/12/2026, pelo inventário de alcance (critério 13).
// A varredura olhava `app` e `lib` e não olhava `components`, onde mora a tela
// do paywall. Plantei um `upsert` em `subscriptions` dentro de
// `components/app/screens/Subscribe.tsx`, sem desestruturar `error`, e esta
// conferência ficou VERDE: gravação de assinatura engolindo erro no cliente, que
// é o mesmo estrago desta conferência inteira (a pessoa pagou e fica sem o
// Premium, calada). Medido antes de alargar: ZERO `insert`/`upsert` nessas
// tabelas em `components/` hoje, então zero caso novo e zero falso positivo.
const PASTAS = ["app", "lib", "components"];
const TABELAS = ["funil_eventos", "subscriptions"];
/**
 * Os escritores compartilhados: eles são a solução, não o problema.
 *
 * ISENÇÃO TOTAL VIROU EXIGÊNCIA POSITIVA EM 12/12/2026 (rodada do Guardião que
 * ordenou a dívida por estrago). Estes dois arquivos saíam da varredura, e eles
 * são justamente por onde TODA gravação passa. Plantei
 * `const { } = await admin.from("subscriptions").upsert({` dentro do
 * `subscriptionSync.ts` e esta conferência ficou VERDE: o escritor por onde
 * passa toda assinatura paga pode parar de olhar o erro, e quem ela protege são
 * os outros arquivos.
 *
 * O estrago é o pior do catálogo e está escrito na mensagem de falha abaixo: a
 * pessoa pagou e fica sem o Premium, calada, para sempre. Com um só arquivo
 * cego, são TODAS as assinaturas, não uma rota.
 *
 * A regra da casa sobre isenção já estava escrita na `conferir:segredo`, de
 * 18/10: "exceção em conferência é buraco, então cada uma tem o motivo escrito
 * e vale só para o par (arquivo, forma). E ela NÃO basta." Aqui a isenção
 * bastava. Agora os dois arquivos são conferidos ao contrário: em vez de
 * pulados, eles TÊM de olhar o erro e fazer alguma coisa com ele.
 */
const ISENTOS = [join("lib", "funilServidor.ts"), join("lib", "subscriptionSync.ts")];

/**
 * O que cada escritor compartilhado tem de ter, lido do fonte dele.
 * A forma é a gravação com `error` desestruturado E uma decisão sobre o erro
 * logo depois: desestruturar e ignorar é o mesmo silêncio com mais letras.
 */
const EXIGIDO = [
  {
    arquivo: join("lib", "funilServidor.ts"),
    grava: /const \{ error \} = await admin\.from\("funil_eventos"\)\.insert\(/,
    decide: /if \(error && error\.code !== DUPLICADO\) \{[\s\S]{0,160}console\.warn/,
    porque: "o escritor do funil engolindo erro deixa TODA etapa em zero, e nao uma rota",
  },
  {
    arquivo: join("lib", "subscriptionSync.ts"),
    grava: /const \{ error \} = await admin\.from\("subscriptions"\)\.upsert\(/,
    decide: /if \(error\) \{\s*throw new Error\(/,
    porque: "o escritor da assinatura engolindo erro perde TODA assinatura paga, calada",
  },
];

/** Os verbos que GRAVAM. Leitura (`select`) não tem o que perder em silêncio. */
const VERBOS = [".insert(", ".upsert("];

function arquivos(dir) {
  const saida = [];
  let entradas;
  try {
    entradas = readdirSync(join(RAIZ, dir));
  } catch {
    return saida;
  }
  for (const nome of entradas) {
    const rel = join(dir, nome);
    if (statSync(join(RAIZ, rel)).isDirectory()) saida.push(...arquivos(rel));
    else if (/\.(ts|tsx)$/.test(nome)) saida.push(rel);
  }
  return saida;
}

const achados = [];

for (const alvo of PASTAS.flatMap(arquivos)) {
  if (ISENTOS.includes(alvo)) continue;
  const texto = readFileSync(join(RAIZ, alvo), "utf8");

  for (const tabela of TABELAS) {
    const marca = `from("${tabela}")`;
    let i = texto.indexOf(marca);
    while (i !== -1) {
      // A gravação inteira cabe numa janela curta: `.insert(` vem logo depois
      // do `from(...)`, e o `const { error } =` logo antes.
      const depois = texto.slice(i, i + 60);
      if (VERBOS.some((v) => depois.includes(v))) {
        const antes = texto.slice(Math.max(0, i - 140), i);
        const olhaOErro = /\{\s*error\b/.test(antes);
        if (!olhaOErro) {
          achados.push({
            arquivo: alvo,
            linha: texto.slice(0, i).split("\n").length,
            tabela,
          });
        }
      }
      i = texto.indexOf(marca, i + 1);
    }
  }
}

// ── OS ESCRITORES COMPARTILHADOS, CONFERIDOS AO CONTRÁRIO ──────────────────
const faltas = [];
for (const e of EXIGIDO) {
  let texto;
  try {
    texto = readFileSync(join(RAIZ, e.arquivo), "utf8");
  } catch {
    faltas.push(`${e.arquivo} não existe mais, e a isenção dele continuava escrita aqui`);
    continue;
  }
  if (!e.grava.test(texto)) faltas.push(`${e.arquivo}: a gravação não desestrutura \`error\` (${e.porque})`);
  else if (!e.decide.test(texto)) faltas.push(`${e.arquivo}: desestrutura \`error\` e não decide nada com ele (${e.porque})`);
}
if (faltas.length) {
  console.error(`\nEscritor compartilhado sem olhar o erro (${faltas.length} ocorrência(s)).`);
  console.error("Estes arquivos são isentos da varredura porque são a forma RECOMENDADA");
  console.error("de gravar. Isenção sem contrapartida é buraco: com um deles cego, o");
  console.error("silêncio vale para todas as gravações da casa de uma vez.\n");
  for (const f of faltas) console.error(`  ${f}`);
  console.error("");
  process.exit(1);
}

if (achados.length) {
  console.error(`\nGravação sem olhar o erro (${achados.length} ocorrência(s)).`);
  console.error("Em funil_eventos, o erro descartado deixa a etapa em zero parecendo");
  console.error("comportamento de quem usa o app. Em subscriptions é pior: a pessoa");
  console.error("pagou e fica sem o Premium, calada. Já aconteceu três vezes.\n");
  for (const a of achados) {
    console.error(`  ${a.arquivo}:${a.linha}  (${a.tabela})`);
  }
  console.error("\nConserto: use o escritor compartilhado da tabela (eventoDeFunil");
  console.error("ou upsertSubscription), ou desestruture `error` e decida o que");
  console.error("fazer com ele. Silêncio não é opção.\n");
  process.exit(1);
}

console.log("Gravação: funil e assinatura olham se o banco aceitou.");
