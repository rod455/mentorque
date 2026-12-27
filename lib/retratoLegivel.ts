// O que pode e o que NÃO pode ser lido no retrato diário.
//
// POR QUE ISTO EXISTE (28/09/2026), e a frase é do dono: "estamos a mais de um
// mês medindo semana a semana e até hoje temos partes que não estão mensuradas
// corretamente".
//
// Ele está certo, e a causa não é descuido de quem escreve. É que o retrato
// publica NÚMERO onde deveria publicar "ainda não dá para ler", e número com
// cara de resultado é lido como resultado. A história inteira em cinco dias:
//
//   23/09  o QA provou pelo histórico do git que duas medidas do retrato não
//          podiam ser lidas, e consertou NA FONTE: as views de coorte ganharam
//          `semana_fechada`, `janela_fechada`, `d1_7_fechada` e `d8_30_fechada`;
//   25/09  dois dias depois, o CRO escreveu "coorte de 14/09 FECHADA, zero
//          voltando em 1 a 7 dias". A `d1_7_fechada` daquela coorte era FALSE;
//   28/09  o relatório do Diretor abriu com "a última coorte fechada voltou
//          ZERO", e a régua de retenção virou a métrica da operação em cima
//          disso.
//
// As colunas existiam nos três dias. O que faltou foi elas chegarem a quem lê:
// o retrato imprime as quatro coortes exatamente iguais, sem dizer qual está
// madura. **Conserto na fonte que não muda o consumidor não é conserto**, e
// esta casa aprendeu isso três vezes na mesma semana.
//
// A REGRA QUE FICA: quando uma janela não fechou, o lugar do número é ocupado
// pelo MOTIVO, não por um zero. Zero é uma afirmação sobre o mundo; "a janela
// fecha em 14/10" é uma afirmação sobre a nossa medição, e só a segunda é
// verdade hoje. Quem quiser o número cru continua tendo: ele viaja ao lado,
// marcado como piso.
//
// Puro de propósito, sem nenhuma dependência: `npm run conferir:legivel` abre
// isto no node e planta defeito. A montagem do TEXTO do retrato mora no n8n;
// o que esta casa controla é o que sai por `/api/dados`, e é aqui.

/** Uma linha do retrato: a frase pronta, e se ela é resultado ou piso. */
export type LinhaDoRetrato = {
  /** A frase pronta para o retrato imprimir, já com a ressalva dentro. */
  texto: string;
  /** Falso quando alguma janela da linha ainda não fechou. */
  legivel: boolean;
  /** Por que não dá para ler, quando não dá. Vazio quando dá. */
  motivo: string;
};

/** Soma dias a uma data ISO (yyyy-mm-dd), sem fuso no meio. */
export function maisDias(iso: string, dias: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  const t = Date.UTC(a, (m ?? 1) - 1, d ?? 1) + dias * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

// AS CONTAS DAS JANELAS, e elas são do QA (23/09/2026), não minhas.
//
// A semana da coorte fecha em coorte+7. A janela de 7 dias de CADA PESSOA
// fecha em coorte+14, porque a última pessoa entra em coorte+6 e o filtro é
// `< cadastrado_em + 8 days`. A de 8 a 30 fecha em coorte+37.
export const FECHA_SEMANA = 7;
export const FECHA_D1_7 = 14;
export const FECHA_D8_30 = 37;

/**
 * A linha de RETENÇÃO de uma coorte.
 *
 * Em 28/09 as quatro coortes do retrato tinham `d8_30_fechada = false`, e as
 * quatro apareciam com "0 em 8 a 30 dias". Quatro zeros que não medem nada,
 * publicados com a mesma cara de quatro zeros que mediriam.
 *
 * AS DUAS JANELAS SE SOBREPÕEM, E A FRASE NÃO DIZIA (11/12/2026).
 *
 * As duas colunas vêm de `supabase/uso_views.sql` e são dois `exists`
 * INDEPENDENTES sobre janelas de tempo disjuntas: `voltaram_d1_7` procura um
 * `abriu_app` entre o cadastro e o oitavo dia, `voltaram_d8_30` entre o oitavo
 * e o trigésimo primeiro. Quem voltou nas DUAS janelas é contado nas duas, logo
 * as colunas se sobrepõem como conjuntos de gente e NÃO SE SOMAM.
 *
 * A frase dava os dois números lado a lado sem dizer isso, e convidava as duas
 * leituras erradas: somar (coorte de 02/11, 22 mais 23 de 103, "44 por 100
 * voltam em 30 dias", que é TETO) ou usar só a primeira coluna e chamar de
 * retenção (22 de 103, 21 por 100, que é PISO). O certo é uma faixa entre o
 * maior dos dois e a soma, e é isso que a frase passa a dizer.
 *
 * Eu, o CRO, publiquei o piso como retenção em 20/11 e concluí dali que "nada
 * do que está no app faz a pessoa voltar sozinha". A primeira parte estava
 * certa e era da primeira janela; a conclusão era forte demais para o que eu
 * havia medido. Por isso a ressalva vai na FRASE e não só no meu mapa: quem lê
 * o retrato tem de receber o limite junto com o número.
 *
 * O conserto de verdade é a coluna de UNIÃO na view, `voltaram_d1_30` (escrita
 * em 27/12/2026). Com ela, a faixa vira número. Sem ela, a ressalva continua:
 * o código pode chegar antes do banco, e ausência não vira zero.
 */
export function linhaDeRetencao(c: {
  coorte: string;
  cadastrados: number;
  voltaram_d1_7: number;
  voltaram_d8_30: number;
  d1_7_fechada?: boolean | null;
  d8_30_fechada?: boolean | null;
  voltaram_d1_30?: number | null;
}): LinhaDoRetrato {
  const abertas: string[] = [];
  const d1 = c.d1_7_fechada === true
    ? `${c.voltaram_d1_7} voltaram em 1 a 7 dias`
    : `1 a 7 dias AINDA NAO DA PARA LER (fecha em ${maisDias(c.coorte, FECHA_D1_7)}; hoje sao ${c.voltaram_d1_7}, PISO)`;
  if (c.d1_7_fechada !== true) abertas.push("1 a 7 dias");

  const d2 = c.d8_30_fechada === true
    ? `${c.voltaram_d8_30} em 8 a 30 dias`
    : `8 a 30 dias AINDA NAO DA PARA LER (fecha em ${maisDias(c.coorte, FECHA_D8_30)}; hoje sao ${c.voltaram_d8_30}, PISO)`;
  if (c.d8_30_fechada !== true) abertas.push("8 a 30 dias");

  // A faixa só sai quando as DUAS janelas estão lidas: com uma aberta, o piso
  // e o teto misturariam número com chão, que é o defeito que esta função
  // existe para evitar.
  const lidas = c.d1_7_fechada === true && c.d8_30_fechada === true && c.cadastrados > 0;
  const faixa =
    lidas && typeof c.voltaram_d1_30 === "number"
      ? `. Volta em 30 dias: ${c.voltaram_d1_30} de ${c.cadastrados} ` +
        `(${Math.round((c.voltaram_d1_30 / c.cadastrados) * 100)} por 100), cada pessoa contada uma vez`
      : lidas
      ? `. AS DUAS JANELAS SE SOBREPOEM e NAO SE SOMAM (quem voltou nas duas conta nas duas): ` +
        `volta em 30 dias fica ENTRE ${Math.max(c.voltaram_d1_7, c.voltaram_d8_30)} e ` +
        `${c.voltaram_d1_7 + c.voltaram_d8_30} de ${c.cadastrados} ` +
        `(${Math.round((Math.max(c.voltaram_d1_7, c.voltaram_d8_30) / c.cadastrados) * 100)} a ` +
        `${Math.round(((c.voltaram_d1_7 + c.voltaram_d8_30) / c.cadastrados) * 100)} por 100), ` +
        `e a view nao da a uniao`
      : "";
  return {
    texto: `Retencao, coorte ${c.coorte}: ${c.cadastrados} cadastrados, ${d1}, ${d2}${faixa}`,
    legivel: abertas.length === 0,
    motivo: abertas.length ? `janela(s) em aberto: ${abertas.join(" e ")}` : "",
  };
}

/**
 * A linha de ATIVAÇÃO de uma coorte.
 *
 * Mesmo caso: em 28/09 a coorte de 21/09 saía como "2 de 51", com a janela
 * aberta, ao lado de "6 de 11" da coorte de 07/09, que está fechada. Lidas
 * juntas, sugerem uma queda de 55% para 4%. A primeira não é uma taxa.
 */
export function linhaDeAtivacao(c: {
  coorte: string;
  cadastrados: number;
  ativados_7d: number;
  janela_fechada?: boolean | null;
}): LinhaDoRetrato {
  const fechada = c.janela_fechada === true;
  return {
    texto: fechada
      ? `Ativacao, coorte ${c.coorte}: ${c.ativados_7d} de ${c.cadastrados} fizeram algo de valor alem do carro em 7 dias (regua de 17/10, comparavel desde a coorte de 28/09)`
      : `Ativacao, coorte ${c.coorte}: AINDA NAO DA PARA LER (a janela fecha em ${maisDias(c.coorte, FECHA_D1_7)}; hoje sao ${c.ativados_7d} de ${c.cadastrados}, PISO)`,
    legivel: fechada,
    motivo: fechada ? "" : `a janela de 7 dias fecha em ${maisDias(c.coorte, FECHA_D1_7)}`,
  };
}

/**
 * A linha da RECEITA DE ANÚNCIO.
 *
 * POR QUE ELA EXISTE (14/10/2026). Em 07/10 o QA achou, aplicando a regra do
 * dono ("antes de publicar um zero, pergunte quem escreve aquele número"), que
 * o retrato publicava `AdMob 7d: 0.00 USD de receita de anuncio` enquanto o
 * pacote bruto do próprio coletor trazia `porDia: []` e a nota "sem linhas do
 * app do Mentorque no periodo". O coletor é honesto; a frase impressa perdia a
 * ressalva no caminho e afirmava zero medido onde não houve medição.
 *
 * A ironia é que o `play_console`, no MESMO retrato, trata a situação idêntica
 * do jeito certo e diz com todas as letras "NAO E ZERO MEDIDO". Duas fontes, a
 * mesma ausência, dois tratamentos.
 *
 * Foi recomendado em 07/10 e continuava igual em 14/10, uma semana depois. O
 * conserto do renderizador é do Analista e mora no n8n, mas a frase pronta é
 * nossa, pelo mesmo caminho que a de coorte tomou em 28/09: ela nasce aqui,
 * sai por `/api/dados`, a conferência cobra, e o painel só imprime.
 *
 * A DIFERENÇA QUE ELA GUARDA: zero com linhas é receita medida de R$ 0,00
 * (anúncio servido e ninguém clicou, resposta legítima); zero SEM linhas é
 * "a fonte não publicou nada no período", que não é resultado. Juntar as duas
 * é o mesmo erro que fazia cupom de 100% virar receita sumida.
 */
export function linhaDeAnuncio(a: {
  /** Ganhos da janela, na moeda do pacote. */
  ganhos7d?: number | null;
  moeda?: string | null;
  /** Quantas linhas por dia a fonte devolveu. Vazio = não publicou nada. */
  porDia?: unknown[] | null;
  /** A nota que o coletor escreve quando sabe que não houve linha. */
  nota?: string | null;
}): LinhaDoRetrato {
  const moeda = String(a.moeda ?? "USD").toUpperCase();
  const linhas = Array.isArray(a.porDia) ? a.porDia.length : 0;
  // `typeof number` e não `Number(...)`: `Number(null)` é 0, e campo ausente
  // virando zero medido é a confusão que esta função existe para impedir.
  const temNumero = typeof a.ganhos7d === "number" && Number.isFinite(a.ganhos7d);

  if (linhas === 0) {
    const nota = (a.nota ?? "").trim();
    return {
      texto:
        `AdMob 7d: NAO E ZERO MEDIDO (a fonte nao publicou linha nenhuma no periodo` +
        `${nota ? `: ${nota}` : ""})`,
      legivel: false,
      motivo: nota || "a fonte nao devolveu linha nenhuma no periodo",
    };
  }
  if (!temNumero) {
    return {
      texto: `AdMob 7d: NAO DA PARA LER (a fonte devolveu ${linhas} dia(s) e nenhum valor de ganho)`,
      legivel: false,
      motivo: "a fonte devolveu dias sem o campo de ganho",
    };
  }
  return {
    texto: `AdMob 7d: ${a.ganhos7d!.toFixed(2)} ${moeda} de receita de anuncio (${linhas} dia(s) com linha)`,
    legivel: true,
    motivo: "",
  };
}

/**
 * A linha do VITALS DO PLAY (crash e ANR do processo nativo).
 *
 * POR QUE ELA EXISTE (28/10/2026, varredura do QA). Este é o ÚNICO instrumento
 * da casa que mede o processo nativo do Android: a migalha de fechamento mede o
 * JavaScript, e quando o app morre o JavaScript morre junto. E ele passou por
 * três estados sem o retrato dizer uma palavra sobre nenhum, porque a linha
 * legível nunca existiu e o dado só vivia no JSON bruto:
 *
 *   · de 22/08 a 17/10, SUPRIMIDO: o Play não publica vitals abaixo de um
 *     mínimo de usuários distintos, e ninguém via isso;
 *   · em 18, 19 e 20/10, VIVO, com dado de verdade (crashRate 0 em 50, 70 e 60
 *     usuários distintos nos dias 13, 14 e 15/10). Três dias de dado novo, o
 *     primeiro da história do app, e ninguém leu;
 *   · de 21 a 31/10, ERRO: "Bad request - please check your parameters". ONZE
 *     dias quebrado sem ninguém notar (contados nos pacotes do retrato em
 *     04/11; a primeira versão deste comentário dizia oito, que era a conta
 *     até a rodada acabar);
 *   · desde 01/11, VIVO outra vez, com sete dias de série. **E ninguém
 *     consertou nada**: o fluxo do n8n não é editado desde 25/10 (lido na API
 *     em 04/11 às 11h15 UTC) e continua pedindo o fim da janela em hoje menos
 *     quatro. Quem voltou foi a frescura da Play, que alcançou a janela.
 *
 * Os três primeiros são invisíveis pelo mesmo motivo, e é o motivo que esta
 * função remove. Mesma estrada da linha de coorte (28/09) e da do AdMob
 * (14/10): a frase nasce aqui, sai por `/api/dados`, a conferência cobra, e o
 * painel só imprime.
 *
 * E A DATA DA LINHA VIAJA JUNTO, que é a parte fácil de errar: o pacote
 * coletado em 20/10 traz o dia 15/10. Publicar o número sem a data dele faria
 * o leitor achar que é de hoje.
 *
 * O QUE MUDOU EM 04/11, e é um erro meu corrigido: até aqui esta função
 * imprimia "a API atrasa de 3 a 5 dias" como se fosse constante, e a asserção
 * da conferência cobrava essa frase LITERAL. Não é constante: em 21 a 31/10 o
 * atraso foi de nove dias, e nunca foi de três. Agora o atraso é CONTADO da
 * linha mais nova contra hoje, e a asserção cobra a contagem em vez da frase.
 */
export type VitalsDoPlay = {
  crash?: { estado?: string | null; motivo?: string | null; linhas?: number | null } | null;
  anr?: { estado?: string | null; motivo?: string | null; linhas?: number | null } | null;
  crashPorDia?: { dia?: string | null; metricas?: { crashRate?: number | null; distinctUsers?: number | null } | null }[] | null;
  nota?: string | null;
  /**
   * Até onde a Play disse que tem dado, por conjunto (04/11/2026). Ausente: o
   * pacote é do coletor antigo, que pedia até hoje menos 4. Presente com `crash`
   * nulo: a pergunta de frescura não respondeu e o pedido foi pelo recuo de
   * hoje menos 6.
   */
  frescor?: { crash?: string | null; anr?: string | null } | null;
};

/**
 * Dias entre o dia da linha (YYYY-MM-DD) e hoje, pelo calendário UTC.
 *
 * Em UTC dos dois lados de propósito: o dia da Play é um dia de calendário sem
 * hora, e usar o fuso local faria a mesma linha contar um dia a mais ou a menos
 * segundo a hora em que o retrato roda. Devolve `null` quando a data não
 * parseia, porque contar em cima de lixo seria pior que não contar.
 */
function diasAtras(dia: string, hoje: Date): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dia.trim());
  if (!m) return null;
  const daLinha = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const deHoje = Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), hoje.getUTCDate());
  if (!Number.isFinite(daLinha) || !Number.isFinite(deHoje)) return null;
  return Math.round((deHoje - daLinha) / 86400000);
}

export function linhaDeVitals(v: VitalsDoPlay, hoje: Date = new Date()): LinhaDoRetrato {
  const estado = String(v.crash?.estado ?? "").trim();
  const motivo = String(v.crash?.motivo ?? "").trim();

  // ERRO é diferente de SUPRIMIDO, e confundir os dois é o que deixou o coletor
  // onze dias quebrado: "o Play não publica para nós" soa definitivo e vira
  // paisagem, enquanto "a nossa requisição está malformada" é conserto nosso.
  if (estado === "erro") {
    return {
      texto: `Vitals do Play: COLETOR FALHANDO${motivo ? ` (${motivo})` : ""}. Nao e supressao do Play, e erro da nossa requisicao.`,
      legivel: false,
      motivo: motivo || "o coletor devolveu erro",
    };
  }

  const dias = Array.isArray(v.crashPorDia) ? v.crashPorDia : [];
  if (estado !== "ok" || dias.length === 0) {
    const nota = String(v.nota ?? "").trim();
    return {
      texto:
        "Vitals do Play: NAO E ZERO MEDIDO (o Play nao publicou vitals no periodo; ele suprime abaixo de um minimo de usuarios distintos)" +
        `${nota ? `: ${nota}` : ""}`,
      legivel: false,
      motivo: nota || "o Play nao publicou vitals no periodo",
    };
  }

  // A linha mais recente, pela data, e não a última do array: ordem de array é
  // promessa de quem montou, e já mordeu esta casa em 04/10 na leitura do Play.
  const comData = dias.filter((d) => typeof d?.dia === "string" && d.dia);
  if (comData.length === 0) {
    return {
      texto: "Vitals do Play: NAO DA PARA LER (o coletor trouxe linhas sem data)",
      legivel: false,
      motivo: "linhas sem data",
    };
  }
  const maisNova = comData.reduce((a, b) => (String(a.dia) >= String(b.dia) ? a : b));
  const taxa = maisNova.metricas?.crashRate;
  const usuarios = maisNova.metricas?.distinctUsers;
  // `typeof number` e não `Number(...)`: campo ausente virando zero medido é a
  // confusão que esta família de funções existe para impedir.
  if (typeof taxa !== "number" || !Number.isFinite(taxa)) {
    return {
      texto: `Vitals do Play: NAO DA PARA LER (a linha de ${maisNova.dia} veio sem taxa de crash)`,
      legivel: false,
      motivo: "linha sem taxa de crash",
    };
  }
  const quantos = typeof usuarios === "number" && Number.isFinite(usuarios) ? `${usuarios} usuarios distintos` : "usuarios distintos nao informados";

  // O ATRASO É CONTADO, e o aviso de margem é o que faltava em 28/10.
  //
  // O pedido do coletor pede o fim da janela em HOJE MENOS 4. Quando a frescura
  // da Play fica mais velha que isso, a API não devolve menos linhas: ela
  // RECUSA o pedido inteiro, e perde-se a semana toda. Foi o que aconteceu de
  // 21 a 31/10 (`timeline_spec.end_date field should be at most the current
  // freshness 2026-10-19`, execução 9214 do n8n em 28/10).
  //
  // No estado saudável a linha mais nova fica a cinco dias, porque o fim da
  // janela é hoje-4 e a Play publica com um dia de folga. Passar de cinco quer
  // dizer que a frescura escorregou e o próximo pedido pode não voltar: é o
  // único aviso automático que temos antes de a série sumir de novo.
  //
  // DESDE 04/11 O COLETOR PERGUNTA A FRESCURA ANTES (nós "Play: frescor do
  // crash" e "do ANR"), e o aviso muda de sentido. Pedido feito pela frescura
  // nunca passa do que a Play tem, então atraso deixa de ser risco da série e
  // passa a ser só a Play atrasando: dizer MARGEM ZERO aí seria alarme falso, e
  // alarme falso ensina a ignorar alarme. Sem a frescura, o pedido recua para
  // hoje menos 6, e o normal passa a ser sete dias.
  // E A TRANQUILIZAÇÃO TEM DE SER MERECIDA (achado do QA em 11/11/2026).
  //
  // A frase acima, de 04/11, diz "atraso aqui e da Play e nao risco de perder a
  // serie" sempre que a frescura vem preenchida. Medido nos pacotes do retrato
  // em 11/11, ela estava consolando sobre um instrumento parado:
  //
  //   pacote   linhas   a Play diz ter ate   entregou ate
  //   04/11      8          04/11               03/11
  //   06/11      7          05/11               03/11
  //   08/11      6          07/11               05/11
  //   10/11      4          09/11               05/11
  //   11/11      3          10/11               05/11
  //
  // A frescura DECLARADA andou seis dias e o dado ENTREGUE não andou nenhum: o
  // mais novo está preso em 05/11 desde o pacote de 07/11. A janela desliza, os
  // dias velhos caem atrás e nada entra na frente, então as linhas vazam (8, 7,
  // 6, 5, 4, 3) e em três dias a série fica vazia. Aí a função cai no ramo de
  // supressão e o retrato diria "o Play não publicou", quando na verdade a série
  // sangrou enquanto a linha repetia todo dia que não havia risco.
  //
  // O conserto não precisa de memória entre dias: o buraco aparece num pacote
  // só, comparando o que a Play DIZ ter com o que ela ENTREGOU. Gap de até um
  // dia é a folga normal de publicação; acima disso são dias pedidos que não
  // vieram, e aí não se tranquiliza ninguém.
  //
  // A CONTA DE LINHAS VAI NA FRASE SEMPRE, porque é ela que mostra a sangria. Um
  // número de crash sozinho, sem dizer de quantos dias ele é, foi o que deixou
  // esta fonte invisível por 35 dias até 03/10.
  const atraso = diasAtras(String(maisNova.dia), hoje);
  const temCampoFrescor = v.frescor != null && typeof v.frescor === "object";
  const frescor = temCampoFrescor ? String(v.frescor?.crash ?? "").trim() : "";
  const limite = temCampoFrescor ? 7 : 5;
  const pedido = temCampoFrescor ? "hoje menos 6 (a pergunta de frescura nao respondeu)" : "hoje menos 4";
  const buraco = frescor ? diasAtras(String(maisNova.dia), new Date(`${frescor}T12:00:00Z`)) : null;
  const serie = `a serie tem ${comData.length} dia(s)`;
  const sobreAtraso =
    atraso == null
      ? "sem contar o atraso (a data da linha nao parseou)"
      : frescor
        ? buraco != null && buraco > 1
          ? `${atraso} dias atras, e A PLAY DIZ TER MAIS DO QUE ENTREGA: ela informou dado ate ${frescor}, o coletor pediu ate la e ${buraco} dia(s) do fim da janela NAO vieram. Isso nao e a Play atrasando, sao dias faltando, e ${serie}`
          : `${atraso} dias atras; a Play informou dado ate ${frescor} e entregou ate o fim, entao atraso aqui e da Play e nao risco de perder a serie; ${serie}`
        : atraso > limite
          ? `${atraso} dias atras, e isso e MARGEM ZERO: o coletor pede o fim da janela em ${pedido} e a Play recusa o pedido INTEIRO quando a frescura dela passa disso, que foi o que tirou a serie do ar de 21 a 31/10`
          : `${atraso} dias atras, que e o normal desta fonte (a API atrasa, NAO e hoje)${temCampoFrescor ? `; pedido pelo recuo de ${pedido}` : ""}; ${serie}`;
  return {
    texto:
      `Vitals do Play: o dado mais novo e de ${maisNova.dia}, ${sobreAtraso}. ` +
      `Crash em ${taxa}% dos ${quantos}. Mede o processo NATIVO, nao a migalha de fechamento.`,
    legivel: true,
    motivo: "",
  };
}

/** O que o coletor grava em `play_downloads`: o mês corrente, dia a dia. */
export type PacoteDeInstalacoes = {
  ok?: boolean;
  dias?: { dia?: unknown; instalacoes?: unknown; desinstalacoes?: unknown; ativos?: unknown }[];
};

/**
 * INSTALAÇÃO E DESINSTALAÇÃO DO PLAY, NA MESMA FRASE (26/12/2026).
 *
 * Achado da revisão dos dados: o coletor grava a desinstalação desde outubro, e
 * o retrato só a mostrava dentro do JSON bruto do fim. Em dezembro foram 825
 * desinstalações para 1.032 instalações, oito para cada dez, e nenhum
 * relatório diário disse. Instalação sozinha parece crescimento.
 *
 * RECEBE VÁRIOS PACOTES porque o arquivo do Play é MENSAL: no dia 3 de janeiro
 * o pacote mais novo tem três dias, e a semana está no anterior. Dia repetido
 * vale o do pacote mais novo, que vem primeiro.
 *
 * `null` não é zero: dia sem a coluna sai da conta E aparece na frase.
 */
export function linhaDeInstalacoesDoPlay(pacotes: (PacoteDeInstalacoes | null | undefined)[], hoje: Date = new Date()): LinhaDoRetrato {
  const nome = "Instalacoes do Play (Android)";
  const ehNumero = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
  const porDia = new Map<string, { instalacoes: unknown; desinstalacoes: unknown; ativos: unknown }>();
  for (const p of pacotes) {
    for (const d of p?.dias ?? []) {
      if (typeof d?.dia !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d.dia) || porDia.has(d.dia)) continue;
      porDia.set(d.dia, { instalacoes: d.instalacoes, desinstalacoes: d.desinstalacoes, ativos: d.ativos });
    }
  }
  const ultimo = [...porDia.keys()].sort().at(-1);
  if (!ultimo) return { texto: `${nome}: SEM LEITURA (nenhum dia no pacote do coletor). Isto nao e zero.`, legivel: false, motivo: "sem dias" };

  const semana = (fim: string) => {
    const dias = Array.from({ length: 7 }, (_, i) => porDia.get(maisDias(fim, -i))).filter((d) => d && ehNumero(d.instalacoes) && ehNumero(d.desinstalacoes)) as { instalacoes: number; desinstalacoes: number }[];
    return { n: dias.length, inst: dias.reduce((s, d) => s + d.instalacoes, 0), des: dias.reduce((s, d) => s + d.desinstalacoes, 0) };
  };
  const agora = semana(ultimo);
  if (agora.n === 0) return { texto: `${nome}: NAO DA PARA LER, os 7 dias ate ${ultimo} vieram sem as duas colunas. Isto nao e zero.`, legivel: false, motivo: "sem colunas" };
  const antes = semana(maisDias(ultimo, -7));
  const cada100 = (s: { inst: number; des: number }) => (s.inst > 0 ? `${Math.round((s.des / s.inst) * 100)} saidas para cada 100 entradas` : "sem entrada para dividir");
  const base = porDia.get(ultimo)?.ativos;
  const atraso = diasAtras(ultimo, hoje);
  const saldo = agora.inst - agora.des;
  return {
    texto:
      `${nome}, 7 dias ate ${ultimo}${atraso != null ? ` (${atraso} dias atras: a Play atrasa)` : ""}: ` +
      `${agora.inst} instalaram e ${agora.des} desinstalaram, ${cada100(agora)}, saldo ${saldo >= 0 ? "+" : ""}${saldo}` +
      `${agora.n < 7 ? ` [so ${agora.n} de 7 dias com dado]` : ""}. ` +
      `${antes.n === 7 ? `Nos 7 anteriores: ${antes.inst} e ${antes.des}, ${cada100(antes)}. ` : ""}` +
      `${ehNumero(base) ? `Aparelhos com o app: ${base}. ` : ""}` +
      `Quem sai nem sempre entrou nesta semana: e fluxo contra fluxo, NAO retencao.`,
    legivel: agora.n === 7,
    motivo: agora.n === 7 ? "" : `so ${agora.n} de 7 dias`,
  };
}
