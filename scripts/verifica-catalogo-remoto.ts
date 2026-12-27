// O catálogo remoto de aulas: publicar sem build sem apagar o catálogo bom.
//
// POR QUE ISTO EXISTE (varredura dirigida do QA, 11/11/2026, na data que o dono
// marcou no retorno de 04/11 depois de eu adiar duas vezes). Este é o mecanismo
// que entrega conteúdo novo ao app sem passar por build, revisão da Apple e
// atualização na mão do usuário, e a partir de 11/11 ele carrega UMA AULA POR
// SEMANA, porque o Conteúdo mudou o ritmo. Ele também é o único lugar da casa
// onde um dado vindo da rede SOBREPÕE o que está no binário.
//
// E ele não tinha conferência nenhuma. Nenhum script citava `/api/lessons`,
// `remoteLessons` ou `montarPopulares` antes desta.
//
// O que pode dar errado aqui não é um número torto num relatório: é a tela de
// estudos do motorista ficar vazia, ou texto de aula que ainda não estreou
// viajar pela rede. As duas coisas já aconteceram nesta casa de formas
// parecidas, e as duas estão anotadas nos comentários das regras que esta
// conferência guarda.
//
// O VALIDADOR É EXECUTADO; o resto são asserções de fonte, porque a rota e o
// `remoteLessons.ts` falam com a rede e o node puro não os abre. Asserção de
// fonte prova que a REGRA está escrita, não que ela roda, e por isso cada uma
// diz qual estrago evita.
//
// Rode com: npm run conferir:catalogo-remoto
import { readFileSync } from "node:fs";
import { valido } from "../lib/app/catalogoRemoto.ts";
import { AULAS_DO_SINTOMA } from "../lib/app/conteudo/sintomas.ts";

let falhas = 0;
function conferir(nome: string, condicao: boolean, detalhe = "") {
  if (condicao) return;
  falhas++;
  console.error(`FALHA  ${nome}${detalhe ? `\n       ${detalhe}` : ""}`);
}

const leia = (caminho: string) => readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8");
/** O fonte sem comentário: conferência de texto só vale sobre o que o motor executa. */
const semComentarios = (f: string) => f.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const rota = semComentarios(leia("app/api/lessons/route.ts"));
const cliente = semComentarios(leia("lib/app/remoteLessons.ts"));
const formato = semComentarios(leia("lib/app/catalogoRemoto.ts"));
const tela = semComentarios(leia("components/app/ui.tsx"));

console.log("Catálogo remoto: publica aula sem build sem apagar o catálogo bom?");

// ── 1. O PISO: PACOTE TORTO NÃO SOBREPÕE O CATÁLOGO DO BINÁRIO ──────────────
//
// Esta é a seção que protege a tela do motorista. O app nasce com o catálogo
// dentro do binário, e o remoto só SOBREPÕE. Se a validação aceitasse lixo, o
// lixo viraria o catálogo e ficaria GRAVADO no aparelho, porque o pacote vai
// para o `localStorage`: o estrago sobreviveria ao fim da rede.
//
// DESDE 27/12/2026 O VALIDADOR É EXECUTADO. Até ali ele morava em módulo "use
// client" e esta seção só lia o texto dele: em 21/11 um `if (true) return true`
// na primeira linha passou verde. Agora mora em lib/app/catalogoRemoto.ts.
{
  const texto = { pt: "a", en: "a" };
  const aula = { id: "x", title: texto, track: "carros", type: "article", need: [], steps: [], safety: [] };
  const bom = { version: "1", lessons: [aula] };
  const trilha = { id: "t", title: texto, goal: texto, order: ["x"] };
  const aceita: [string, unknown][] = [
    ["o pacote antigo, só com aulas", bom],
    ["o pacote inteiro", { ...bom, courses: [trilha], populares: ["x"], aulasDoSintoma: { cel: ["x"] } }],
    ["campo que esta versão não conhece", { ...bom, novidade: 1 }],
  ];
  const recusa: [string, unknown][] = [
    ["nada", null],
    ["texto", "oi"],
    ["sem versão", { lessons: [aula] }],
    ["nenhuma aula: a tela de estudos ficaria vazia", { version: "1", lessons: [] }],
    ["aula sem id", { version: "1", lessons: [{ ...aula, id: "" }] }],
    ["aula sem título em inglês", { version: "1", lessons: [{ ...aula, title: { pt: "a" } }] }],
    // Os três que a tela lê direto: sem eles o app caía ao abrir a aula.
    ["aula sem need", { version: "1", lessons: [{ ...aula, need: undefined }] }],
    ["aula sem steps", { version: "1", lessons: [{ ...aula, steps: undefined }] }],
    ["aula sem safety", { version: "1", lessons: [{ ...aula, safety: undefined }] }],
    ["corpo que não é lista", { version: "1", lessons: [{ ...aula, body: "a" }] }],
    ["uma aula torta entre boas", { version: "1", lessons: [aula, { ...aula, steps: null }] }],
    ["trilha sem ordem", { ...bom, courses: [{ ...trilha, order: undefined }] }],
    ["trilhas que não são lista", { ...bom, courses: {} }],
    ["populares com número", { ...bom, populares: [1] }],
    ["ligação de sintoma que não é lista", { ...bom, aulasDoSintoma: { cel: "x" } }],
    ["ligação de sintoma em lista solta", { ...bom, aulasDoSintoma: ["x"] }],
  ];
  for (const [nome, p] of aceita) conferir(`o validador aceita ${nome}`, valido(p) === true);
  for (const [nome, p] of recusa) conferir(`o validador recusa ${nome}`, !valido(p), "pacote torto fica gravado no aparelho e sobrevive ao fim da rede");
  conferir(
    "e quem fala com a rede usa ESTE validador",
    /import \{ valido,[^}]*\} from "\.\/catalogoRemoto";/.test(cliente) && !/function valido/.test(cliente),
    "uma segunda cópia da régua deixaria esta conferência executando a que ninguém usa",
  );
  conferir("a tabela de verdade passa no validador", valido({ ...bom, aulasDoSintoma: AULAS_DO_SINTOMA }) === true);
  conferir(
    "a tabela do sintoma viaja na rota e entra na versão",
    /const aulasDoSintoma = AULAS_DO_SINTOMA;/.test(rota) && /\{ version, count: lessons\.length, lessons, courses, populares, aulasDoSintoma \}/.test(rota),
    "sem viajar, aula publicada pela rede fica sem o card do sintoma até a build seguinte",
  );
  conferir(
    "e a tela usa a tabela da rede quando ela vem",
    /symptoms: base\.symptoms\.map\(\(x\) => \(\{ \.\.\.x, aulas: ligacoes\[x\.id\] \}\)\)/.test(tela),
  );
  conferir(
    "e a validação vale também para o que já está guardado",
    /const p = JSON\.parse\(cru\);[\s\S]{0,120}if \(valido\(p\)\)[\s\S]{0,120}removeItem\(CHAVE\)/.test(cliente),
    "pacote gravado por uma versão anterior do app precisa passar pela mesma régua, senão o lixo antigo fica para sempre",
  );
  conferir(
    "pacote recusado na rede não substitui o que está em memória",
    /if \(!valido\(p\)\) return;/.test(cliente),
    "aceitar e só depois conferir já teria trocado o catálogo bom",
  );
}

// ── 2. AULA AGENDADA NÃO VIAJA, E O CORTE É NOS DOIS LADOS ──────────────────
//
// O corte do SERVIDOR é o que vale, porque o relógio do aparelho não é
// confiável e porque o texto da aula não pode trafegar antes de estrear (quem
// abrisse a resposta da rota leria o conteúdo). O corte do APARELHO não é
// redundância: o catálogo do binário não passa por servidor nenhum, então se um
// build sair entre escrever a aula e a data dela, ela viaja DENTRO do app.
{
  conferir(
    "o servidor não manda aula agendada",
    /if \(!lessonPublicada\(a\)\) continue;/.test(rota),
    "sem isto o texto da aula de estreia futura fica disponível na rota para quem abrir",
  );
  conferir(
    "e o aparelho filtra de novo, que é a única defesa do catálogo embutido",
    /p\.lessons\.filter\(\(a\) => lessonPublicada\(a\)\)/.test(cliente),
    "o embutido não passa por servidor: sem este filtro, aula escrita antes da data aparece no app que a carregou no binário",
  );
}

// ── 3. O ESPALHAMENTO, QUE É UM DEFEITO JÁ PAGO ────────────────────────────
//
// A primeira versão da rota enumerava campo por campo e esqueceu `need`,
// `steps` e `safety`. Chegavam `undefined` no aparelho e TODA aula derrubava o
// app ao abrir. O espalhamento faz campo novo entrar sozinho no payload.
{
  conferir(
    "a rota espalha a aula inteira antes de trocar os campos de texto",
    /saida\.push\(\{\s*\.\.\.a,/.test(rota),
    "enumerar campo a campo foi o que fez toda aula derrubar o app; campo novo em Lesson tem que entrar sozinho",
  );
  conferir(
    "e o tipo do payload é DERIVADO do tipo da aula, não escrito à mão",
    /Omit<Aula, "title" \| "body" \| "need" \| "steps" \| "safety" \| "stepsByLevel">/.test(formato),
    "tipo escrito à mão deixa campo novo sumir calado em vez de virar erro de compilação",
  );
}

// ── 4. AS AULAS MAIS VISTAS SÃO MEDIDA, NÃO FATIA DO BANCO ─────────────────
//
// O achado de código desta varredura. `montarPopulares` lia `funil_eventos` com
// `.limit(5000)` e SEM ORDEM, e um limite sem ordem devolve um pedaço escolhido
// pelo banco. Enquanto couber no teto, tanto faz; passando dele, "o que mais
// gente acessa" no Início passa a ser o ranking de uma fatia arbitrária, sem
// aviso nenhum. É a doença de 28/10, quando uma janela de oito dias fabricou um
// salto que por semana de calendário não existia.
//
// TAMANHO MEDIDO NO BANCO EM 12/11: 716 eventos de `viu_aula` em 30 dias, de 338
// aparelhos em 61 aulas, contra o teto de 5.000. Isto CORRIGE a estimativa que eu
// publiquei em 11/11 ("mil a mil e quatrocentos", somada das semanas do retrato,
// que se sobrepõem e inflam). Desarmado pelo volume, com folga de sete vezes. O
// que muda a conta é o ritmo novo de uma aula por semana.
{
  conferir(
    "a leitura das mais vistas é ordenada, senão o teto devolve fatia arbitrária",
    /\.order\("criado_em", \{ ascending: false \}\)[\s\S]{0,40}\.limit\(5000\)/.test(rota),
    "limite sem ordem = ranking de um pedaço que o banco escolhe; com a ordem, passar do teto é uma definição honesta (os 5.000 mais recentes)",
  );
  conferir(
    "sem banco, as mais vistas voltam VAZIAS e não inventam aula",
    /if \(!admin\) return \[\];/.test(rota) && /if \(error \|\| !data\) return \[\];/.test(rota),
    "ausência de medida virando lista escolhida à mão é o zero estrutural desta casa",
  );
  conferir(
    "e conta APARELHOS distintos por aula, não eventos",
    /porAula\.get\(r\.origem\)!\.add\(r\.anon_id \?\? ""\)/.test(rota),
    "contar eventos deixaria uma pessoa que reabre a mesma aula dez vezes decidir o ranking de todo mundo",
  );
}

// ── 5. O INTERRUPTOR DESLIGA DE VERDADE ────────────────────────────────────
//
// Desligar o remoto sem apagar o guardado deixaria o aparelho que já baixou
// seguindo com um catálogo que a casa decidiu não usar mais. Foi por isto que o
// interruptor existiu durante o envio à App Store.
{
  conferir(
    "desligar o remoto apaga o pacote guardado no aparelho",
    /if \(!REMOTO_LIGADO\)[\s\S]{0,200}removeItem\(CHAVE\)/.test(cliente),
    "sem isto, quem já baixou continua com o catálogo que desligamos",
  );
  conferir(
    "e o instantâneo também respeita o interruptor",
    /if \(!REMOTO_LIGADO \|\| typeof window === "undefined"\) return null;/.test(cliente),
    "o interruptor tem que valer em todos os caminhos de leitura, não só na assinatura",
  );
}

// ── 6. A VERSÃO É RESUMO DO CONTEÚDO, E O APP NÃO REESCREVE À TOA ──────────
{
  conferir(
    "a versão é hash do próprio conteúdo",
    /createHash\("sha1"\)\.update\(JSON\.stringify\(\{ lessons, courses, populares, aulasDoSintoma \}\)\)/.test(rota),
    "versão que não deriva do conteúdo faz o app reescrever o catálogo sem motivo, ou pior, não reescrever quando devia",
  );
  conferir(
    "e o app pula a regravação quando a versão não mudou",
    /if \(memoria\?\.version === p\.version\) return;/.test(cliente),
    "sem isto cada abertura reescreve o localStorage com o mesmo pacote",
  );
}

if (falhas) {
  console.error(`\n${falhas} conferência(s) do catálogo remoto reprovaram.`);
  process.exit(1);
}
console.log(
  "Catálogo remoto: pacote torto não sobrepõe o embutido, aula agendada não viaja,\n" +
    "as mais vistas saem de leitura ordenada e o interruptor apaga o que guardou.",
);
