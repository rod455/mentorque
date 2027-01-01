import type { Locale } from "@/lib/i18n";
import type { Severity, SystemKey, Vehicle } from "./types";
import { tradutor } from "./conteudo/base";
import { aulas } from "./conteudo/aulas";
import { consultoria } from "./conteudo/consultoria";
import { equipamentos } from "./conteudo/equipamentos";
import { servicos } from "./conteudo/servicos";
import { sintomas } from "./conteudo/sintomas";
import { veiculos } from "./conteudo/veiculos";


// All app copy + mocked catalog data, resolved per locale so every screen is
// bilingual. Per-model depth is intentionally generic (the exact model-year
// detail is where Premium / consulting adds value).

// Versão do app: aparece no rodapé do Perfil, viaja em CADA evento do funil,
// em cada erro capturado e em cada mensagem de suporte.
//
// Ela ficou parada em "1.2.0" durante a 1.3 e a 1.4 inteiras, e isso não é
// cosmético: em 29/08, tentando descobrir se um iPhone estava rodando a 1.4
// com o SDK de atribuição, o funil respondeu "1.2.0" para todo mundo e não
// serviu para nada. Um campo que mente é pior que um campo ausente, porque a
// gente confia nele.
//
// Por isso `npm run conferir` agora reprova se este número divergir do
// versionName do Android e do MARKETING_VERSION do iOS (scripts/verifica-versoes.mjs).
export const APP_VERSION = "3.7.0";

export function formatBRL(n: number): string {
  return "R$ " + Math.round(n).toLocaleString("pt-BR");
}

// Earliest plausible purchase date for a model year. Brazilian cars launch in
// the second half of the previous calendar year, so we floor at Jan 1 of
// (year - 1) — generous enough to allow the real launch window while blocking
// impossible dates (e.g. a 2025 model "bought" years earlier).
export function minPurchaseDate(year: number): string {
  return `${year - 1}-01-01`;
}

// As duas regras de data de uma aula moram num arquivo folha, sem imports, para
// poderem ser exercitadas pelo `npm run conferir:agenda` no node puro. Aqui
// ficam reexportadas para quem já as importava daqui.
export { isNewLesson, lessonPublicada } from "./regrasDeConteudo";

// Months since an ISO date (yyyy-mm-dd), or null if unset/invalid.
export function monthsSinceDate(iso?: string, now = new Date()): number | null {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return null;
  return Math.max(0, (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth()));
}

// Human "1 ano e 2 meses" / "1 year and 2 months" from a month count.
export function formatMonths(n: number, locale: Locale): string {
  const y = Math.floor(n / 12);
  const m = n % 12;
  const pt = locale === "pt";
  const yr = y > 0 ? `${y} ${y === 1 ? (pt ? "ano" : "year") : pt ? "anos" : "years"}` : "";
  const mo = m > 0 ? `${m} ${m === 1 ? (pt ? "mês" : "month") : pt ? "meses" : "months"}` : "";
  if (yr && mo) return `${yr} ${pt ? "e" : "and"} ${mo}`;
  return yr || mo || (pt ? "menos de 1 mês" : "less than 1 month");
}

// "Make Model Year" label for a vehicle.
export function vehicleLabel(v: Vehicle | null, fallback = "—"): string {
  if (!v) return fallback;
  return `${v.make} ${v.model} ${v.year}`;
}

// Short display name for a vehicle: the user's nickname if set, else the model.
export function carName(v: Vehicle | null, fallback = "—"): string {
  if (!v) return fallback;
  return v.nickname || v.model;
}

// A cópia das telas + a montagem do conteúdo.
//
// O CATÁLOGO NÃO MORA MAIS AQUI. Aulas, sintomas, equipamentos, veículos,
// serviços e consultoria viraram módulos em ./conteudo/, e este arquivo os
// compõe. Eram 1.700 linhas de DADOS misturadas com o texto da interface, e as
// duas coisas mudam por motivos diferentes: um modelo de carro novo por ano,
// uma frase reescrita por semana.
//
// O que sobrou aqui é a cópia, seção por seção, com o nome da seção igual ao
// da tela que a usa (`quiz`, `profile`, `subscribe`...). Para achar um texto,
// procure pelo nome da tela.
//
// `Content` continua sendo o tipo inferido deste retorno, então nada mudou
// para quem consome: `c.quiz.titulo` é o mesmo `c.quiz.titulo`.
export function getContent(locale: Locale) {
  const T = tradutor(locale);

  const cat = {
    ...veiculos(T),
    ...sintomas(T),
    ...aulas(T),
    ...servicos(T, locale),
    ...equipamentos(T),
    ...consultoria(T),
  };
  return {
    ...cat,

    // O ajuste de foto (components/app/AjusteDeFoto.tsx): a pessoa escolhe qual
    // pedaço da foto fica, como no WhatsApp. Serve ao carro e ao perfil.
    recorte: {
      titulo: T("Ajuste a foto", "Adjust the photo"),
      dica: T("Arraste para posicionar. Aproxime com dois dedos ou pela barra.", "Drag to position. Pinch or use the bar to zoom."),
      zoom: T("Aproximar", "Zoom"),
      confirmar: T("Usar esta foto", "Use this photo"),
    },
    common: {
      free: T("Grátis", "Free"),
      premium: "Premium",
      consulting: T("Consultoria", "Consulting"),
      locked: "Premium",
      back: T("Voltar", "Back"),
      save: T("Salvar", "Save"),
      cancel: T("Cancelar", "Cancel"),
      edit: T("Editar", "Edit"),
      delete: T("Excluir", "Delete"),
      share: T("Compartilhar", "Share"),
      seeAll: T("Ver tudo", "See all"),
      add: T("Adicionar", "Add"),
      km: "km",
      of: T("de", "of"),
      unlock: T("Destravar com Premium", "Unlock with Premium"),
    },

    nav: {
      home: T("Início", "Home"),
      cars: T("Meus Carros", "My Cars"),
      carsShort: T("Carros", "Cars"),
      // A aba "Problemas" virou "Biela" em 04/10/2026 (aposta `aba-biela`):
      // o chat é o uso real do produto e não tinha aba; a tela de sintomas
      // continua inteira, pelo atalho dentro do Biela e pelos problemas comuns
      // do Início.
      problems: T("Biela", "Biela"),
      history: T("Calendário", "Calendar"),
      studies: T("Estudos", "Studies"),
      profile: T("Perfil", "Profile"),
    },

    // 0.0 — Início (dashboard)
    home: {
      morning: T("Bom dia", "Good morning"),
      afternoon: T("Boa tarde", "Good afternoon"),
      evening: T("Boa noite", "Good evening"),
      driver: T("motorista", "driver"),
      // A PRIMEIRA TELA DE QUEM NÃO TEM CARRO VIROU UMA PERGUNTA (28/09/2026).
      //
      // Ela dizia "Vamos cadastrar o seu primeiro carro", com o botão grande
      // indo para o formulário e um "Explorar sem cadastrar" em 13px e 60% de
      // opacidade. Ou seja: a primeira coisa que o app pedia era trabalho, e a
      // saída era um sussurro.
      //
      // O QUE OS NÚMEROS DIZIAM DESSA ORDEM: cinco em seis que abrem o
      // formulário nas lojas não terminam; `comecou_onboarding` é a ÚLTIMA ação
      // de 78,7% na web (contra base de 54,9% da plataforma); e é a mesma tela
      // onde se concentram os fechamentos do app. Era o maior vazamento do
      // produto, e estava na porta de entrada.
      //
      // A troca é de ORDEM, não de recurso: perguntar primeiro, e pedir o carro
      // depois da resposta, como quem melhora o que a pessoa acabou de receber.
      // O carro deixa de ser o preço da entrada. Ver `bielaSemCarro` no bloco
      // do Biela, que é a outra metade disto.
      // O INÍCIO TEM UMA AÇÃO PRIMÁRIA, COM OU SEM CARRO (04/10/2026, aposta
      // `inicio-pergunta-unica` do caderno). Até aqui o herói mudava de
      // promessa quando existia carro ("O que vamos cuidar hoje?" /
      // "Diagnosticar um problema"); agora a pergunta é a porta para todo
      // mundo, com três atalhos que abrem o Biela já preenchido. O carro vira
      // o segundo bloco, não o preço da entrada. O Premium continua na tela,
      // no fim, e no Perfil.
      heroChips: [
        { label: T("Barulho", "Noise"), seed: T("Começou um barulho quando eu freio", "A noise started when I brake") },
        { label: T("Luz do painel", "Dashboard light"), seed: T("Acendeu uma luz amarela no painel", "A yellow light came on in the dashboard") },
        { label: T("Cheiro", "Smell"), seed: T("Cheiro de queimado depois de dirigir", "Burnt smell after driving") },
      ],
      secService: T("Registrar serviço", "Log a service"),
      secServiceSub: T("Oficina, peça, valor", "Shop, part, price"),
      secLearn: T("Aprender", "Learn"),
      secLearnSub: T("Aulas para quem não é mecânico", "Lessons for non-mechanics"),
      // O INÍCIO EM OITO BLOCOS (06/10/2026, docs/design/limpeza-visual-nubank.md):
      // a fila de atalhos abaixo da pergunta, a linha do carro, UMA pendência,
      // os gastos do mês e o "Descubra mais" no fim. Card virou linha.
      atalhos: {
        abastecer: T("Abastecer", "Fuel up"),
        servico: T("Serviço", "Service"),
        revisoes: T("Revisões", "Services"),
        orcamento: T("Orçamento", "Quote"),
        dia: T("Meu dia", "My day"),
      },
      carState: T("{km} km · Saúde {score}%", "{km} km · Health {score}%"),
      carStateNoKm: T("Saúde {score}% · sem km informado", "Health {score}% · no mileage yet"),
      kmPendTitle: T("Atualizar a quilometragem", "Update the mileage"),
      kmPendSub: T("Último valor {km} km, há mais de um mês. Toque para informar.", "Last value {km} km, over a month ago. Tap to update."),
      gastosTitle: T("Gastos do mês", "This month's spend"),
      gastosSub: T("Combustível {c} · serviços {s}", "Fuel {c} · services {s}"),
      gastosFechado: T("{mes} fechou em {valor}", "{mes} closed at {valor}"),
      descubraTitle: T("Descubra mais", "Discover more"),
      descubraPopular: T("O que mais gente vê", "Most viewed"),
      problemasVerTodos: T("Ver todos os problemas comuns", "See all common problems"),
      heroTitleEmpty: T("O que está acontecendo com o seu carro?", "What's going on with your car?"),
      heroCtaEmpty: T("Perguntar para o Biela", "Ask Biela"),
      heroSecEmpty: T("Ou cadastrar meu carro →", "Or add my car →"),
      heroTitle: T("O que vamos cuidar hoje?", "What shall we care for today?"),
      heroCta: T("Diagnosticar um problema", "Diagnose a problem"),
      searchPh: T("Buscar problemas ou serviços", "Search problems or services"),
      premiumTitle: T("Teste o Premium grátis", "Try Premium free"),
      premiumSub: T("Toque para começar", "Tap to start"),
      // O BLOCO DO PREMIUM NO INÍCIO (06/10/2026, pedido do dono: "o usuário
      // entender o que está perdendo"). Três linhas, cada uma o que a pessoa
      // GANHA, com o que fica de fora no gratuito como contexto, e cada uma
      // com o seu `ctx` no paywall, para `viu_paywall` dizer qual puxa mais.
      premiumBlocoSub: T("O que fica de fora no gratuito", "What the free plan leaves out"),
      premiumBiela: T("O Biela sem limite de perguntas", "Biela with no question limit"),
      premiumBielaSub: T("No gratuito é uma por mês", "The free plan gives one a month"),
      premiumRevisoes: T("Plano de revisão completo do {carro}", "Full service plan for your {carro}"),
      premiumRevisoesSub: T("Intervalos pelo manual, custo estimado e aviso antes de vencer", "Manual intervals, estimated cost and a heads-up before it's due"),
      premiumHistorico: T("Histórico sem limite e relatório de gastos", "Unlimited history and spending report"),
      premiumHistoricoSub: T("No gratuito cabem {n} serviços; gráficos e PDF só no Premium", "The free plan holds {n} services; charts and PDF are Premium"),
      updateTitle: T("Versão nova disponível", "New version available"),
      updateSub: T("Atualize para receber as melhorias", "Update to get the latest improvements"),
      updateCta: T("Atualizar", "Update"),
      kmAskTitle: T("Hora de atualizar o km", "Time to update the mileage"),
      kmAskBody: T("Faz um mês desde a última atualização. O último valor foi {km} km. Quanto marca o painel hoje?", "It's been a month since the last update. The last value was {km} km. What does the dash show today?"),
      kmAskPh: T("km atual: {km}", "current km: {km}"),
      kmAskSave: T("Salvar km", "Save mileage"),
      kmAskLater: T("Agora não", "Not now"),
      kmAskLower: T("O valor informado ({novo} km) é menor que o registrado ({atual} km). O km só anda para frente; confira o painel.", "The value entered ({novo} km) is lower than the recorded one ({atual} km). Mileage only goes up; check the dash."),
      kmAskInvalid: T("Digite o km em números, ex.: 45300.", "Type the mileage in numbers, e.g. 45300."),
      kmAskDone: T("Km atualizado!", "Mileage updated!"),
      quickTitle: T("Ações rápidas", "Quick actions"),
      qDiagnose: T("Diagnosticar", "Diagnose"),
      qService: T("Registrar serviço", "Log service"),
      qRevisions: T("Plano de revisão", "Service plan"),
      qStudies: T("Aprender", "Learn"),
      yourCar: T("Seu carro", "Your car"),
      switchCar: T("Trocar de carro", "Switch car"),
      viewCar: T("Abrir", "Open"),
      forYouTitle: T("Para você", "For you"),
      newBadge: T("Novo", "New"),
      pinnedTitle: T("Fixados", "Pinned"),
      revisionsCard: T("Próximas revisões", "Upcoming service"),
      completeCarCard: T("Informe o km do carro", "Set the car's mileage"),
      completeCarWhy: T("Com o km, o calendário nasce", "With the mileage, the calendar comes alive"),
      estimadoPeloKm: T("Estimado. Confirme a última troca", "Estimated. Confirm the last service"),
      // O convite de aviso logo depois do onboarding (12/09/2026): motivo
      // concreto, e o carro pelo nome quando já existe.
      conviteAvisoTitulo: T("Quer que a gente avise a próxima revisão do {carro}?", "Want a heads-up before the {carro}'s next service?"),
      conviteAvisoTituloSemCarro: T("Quer que a gente avise quando o seu carro precisar de algo?", "Want a heads-up when your car needs something?"),
      conviteAvisoCorpo: T(
        "Revisão vencendo, km para atualizar, a pergunta do dia. Um aviso por vez, nada além disso.",
        "A service coming due, mileage to update, the daily question. One notification at a time, nothing else."
      ),
      forYouSub: T("Baseado no seu nível e no seu carro", "Based on your level and your car"),
      memoriesTitle: T("Memórias", "Memories"),
      seeAll: T("Ver todas", "See all"),
      addMemories: T("Adicionar memórias", "Add memories"),
      addMemoriesSub: T("Registre os momentos que viveu com o carro", "Log the moments you've lived with your car"),
    },

    // Anúncios (somente usuários free) — house ads até plugar a rede
    ads: {
      badge: T("Anúncio", "Ad"),
      rewardedHint: T("Assista para continuar", "Watch to continue"),
      closeIn: T("Fechar em {s}s", "Close in {s}s"),
      rewardIn: T("Liberando em {s}s…", "Unlocking in {s}s…"),
      unlocked: T("Liberado! 🎉", "Unlocked! 🎉"),
      cont: T("Continuar", "Continue"),
      houseTitle: T("Cansado de anúncios?", "Tired of ads?"),
      houseBody: T("Assine o Premium e use o Mentorque sem interrupções, com o Biela ilimitado e todos os recursos.", "Go Premium and use Mentorque without interruptions, with unlimited Biela and every feature."),
      houseCta: T("Conhecer o Premium", "See Premium"),
    },

    // Tela de retorno (app volta do segundo plano sem carro cadastrado)
    welcomeBack: {
      title: T("Adicione seu primeiro carro à garagem", "Add your first car to the garage"),
      sub: T("Falta pouco pra começar: cadastre seu carro e eu te ajudo a cuidar dele.", "You're almost there: add your car and I'll help you care for it."),
      bullets: [
        { icon: "diagnose", label: T("Diagnóstico rápido de problemas", "Fast problem diagnosis") },
        { icon: "calendar", label: T("Plano de revisão personalizado", "Personalized service plan") },
        { icon: "clock", label: T("Histórico completo do seu carro", "Your car's full history") },
      ],
      cta: T("Cadastrar meu carro", "Add my car"),
      later: T("Faço isso depois", "I'll do it later"),
    },

    // Convite a criar conta logo depois de cadastrar o primeiro carro, para
    // quem está como convidado. O momento é escolhido: a pessoa acabou de
    // digitar marca, modelo, ano e km, e é aí que ela mais sente que tem algo
    // a perder. Convidar antes disso é pedir cadastro por nada.
    salvarGaragem: {
      title: T("Salve sua garagem", "Save your garage"),
      body: T(
        "Seu {carro} está guardado só neste aparelho. Criando sua conta, ele fica salvo e volta no celular novo, no tablet ou no navegador.",
        "Your {carro} is stored on this device only. Create your account and it comes back on a new phone, on a tablet or in the browser.",
      ),
      cta: T("Criar minha conta", "Create my account"),
      later: T("Agora não", "Not now"),
    },

    // Tela de busca (aberta pela barra da Home)
    search: {
      ph: T("Buscar problemas ou serviços", "Search problems or services"),
      title: T("Buscar no catálogo", "Search the catalog"),
      hint: T("Digite pelo menos 2 caracteres para encontrar problemas e serviços.", "Type at least 2 characters to find problems and services."),
      empty: T("Não achamos esse assunto. Pergunte ao Biela", "We couldn't find that. Ask Biela"),
      askBiela: T("Perguntar ao Biela sobre “{q}”", "Ask Biela about “{q}”"),
      problemTag: T("Problema", "Problem"),
      serviceTag: T("Serviço", "Service"),
    },

    // Shared Premium labels across screens.
    premium: {
      badge: "Premium",
      recommended: T("Recomendado para o seu carro", "Recommended for your car"),
      recoReason: T("comum em {car} com mais de {km}", "common on {car} over {km}"),
      lastService: T("Última revisão: {t}", "Last service: {t}"),
      monthsAgo: T("há {n} meses", "{n} months ago"),
      never: T("sem revisão registrada", "no service logged"),
      saved: T("Você já economizou ~{v} evitando serviços desnecessários", "You've saved ~{v} avoiding unnecessary work"),
      projection: T("Se nada for feito, você pode gastar {low}–{high} nos próximos 6 meses.", "If nothing is done, you could spend {low}–{high} in the next 6 months."),
      priorityNow: T("Faça agora", "Do it now"),
      prioritySoon: T("Nos próximos 3 meses", "In the next 3 months"),
      priorityWatch: T("Apenas acompanhe", "Just keep an eye on it"),
      shopSuggests: T("O que a maioria das oficinas costuma sugerir", "What most shops tend to suggest"),
      questionBefore: T("O que você pode questionar antes de autorizar", "What to question before you approve"),
      regionalTitle: T("Comparativo na sua região", "Comparison in your area"),
      remainingLife: T("Vida útil restante", "Remaining life"),
      actionOrder: T("Ordem sugerida de ações", "Suggested order of actions"),
      lockedCauses: T("Assine o Premium para ver todas as causas e preços detalhados para o seu {car}.", "Subscribe to see all causes and detailed prices for your {car}."),
      lockedSystem: T("Detalhamento completo disponível no Premium.", "Full breakdown available on Premium."),
      chartsTitle: T("Relatório de gastos", "Spending report"),
      perYear: T("Gasto por ano", "Spend per year"),
      perKm: T("Gasto médio por km", "Average spend per km"),
      preventive: T("Preventivo", "Preventive"),
      corrective: T("Corretivo", "Corrective"),
      upgrade: T("Upgrade", "Upgrade"),
      suggestedParts: T("Peças comuns para este serviço", "Common parts for this service"),
      compareQuotes: T("Comparar orçamentos", "Compare quotes"),
      exportPdf: T("Exportar em PDF", "Export as PDF"),
      vsAverage: T("Este serviço está na média para o seu modelo.", "This service is in line with the average for your model."),
      startHere: T("Comece por aqui", "Start here"),
    },

    // Contextual paywalls ({car} replaced by the active model).
    paywalls: {
      generic: { title: T("Desbloqueie o Premium", "Unlock Premium"), benefits: [] as string[] },
      cars: {
        title: T("Cuide de mais carros", "Care for more cars"),
        benefits: [T("Carros ilimitados na sua garagem", "Unlimited cars in your garage"), T("Diagnósticos avançados para cada um", "Advanced diagnostics for each"), T("Saúde detalhada e economia estimada", "Detailed health and estimated savings")],
      },
      symptomCauses: {
        title: T("Veja todas as causas do seu {car}", "See every cause for your {car}"),
        benefits: [T("Causas ranqueadas por probabilidade", "Causes ranked by likelihood"), T("Faixas de preço detalhadas por peça", "Detailed price ranges per part"), T("O que questionar antes de autorizar", "What to question before you approve")],
      },
      symptomReco: {
        title: T("Recomendações para o seu {car}", "Recommendations for your {car}"),
        benefits: [T("Sintomas comuns no seu modelo/ano/km", "Symptoms common on your model/year/km"), T("Prioridade do que olhar primeiro", "Priority of what to check first")],
      },
      orcamento: {
        title: T("Analise quantos orçamentos quiser", "Analyze as many quotes as you want"),
        benefits: [T("Sem limite de fotos de orçamento por mês", "No monthly limit on quote photos"), T("Cada linha explicada e comparada com a sua região", "Every line explained and compared with your region"), T("As perguntas certas antes de aprovar", "The right questions before you approve")],
      },
      checklist: {
        title: T("Checklists completos e em PDF", "Complete checklists, in PDF"),
        benefits: [T("Checklist específico para o sintoma + modelo", "Symptom + model specific checklist"), T("Ilimitados e exportáveis em PDF", "Unlimited and PDF-exportable"), T("Compare vários orçamentos", "Compare multiple quotes")],
      },
      health: {
        title: T("Saúde detalhada do seu {car}", "Detailed health for your {car}"),
        benefits: [T("Saúde por sistema, peça a peça", "Health per system, part by part"), T("Projeção de custos dos próximos 6 meses", "6-month cost projection"), T("Recomendações priorizadas", "Prioritized recommendations")],
      },
      systemDetail: {
        title: T("Detalhe completo por componente", "Full component-level detail"),
        benefits: [T("Vida útil restante estimada", "Estimated remaining life"), T("Ordem sugerida de ações", "Suggested order of actions")],
      },
      history: {
        title: T("Histórico ilimitado + relatórios", "Unlimited history + reports"),
        benefits: [T("Serviços ilimitados por carro", "Unlimited services per car"), T("Filtros avançados e gráficos de gasto", "Advanced filters and spending charts"), T("Relatório para valorizar na venda", "A report to boost resale value")],
      },
      parts: {
        title: T("Registre peças ilimitadas", "Log unlimited parts"),
        benefits: [T("Peças ilimitadas por serviço", "Unlimited parts per service"), T("Classifique preventivo/corretivo/upgrade", "Tag preventive/corrective/upgrade"), T("Sugestão automática de peças", "Automatic parts suggestions")],
      },
      exportPdf: {
        title: T("Exporte um relatório bonito", "Export a polished report"),
        benefits: [T("PDF pronto para oficina ou venda", "PDF ready for the shop or resale"), T("Comparativo com a média do modelo", "Comparison with the model average")],
      },
      revisions: {
        title: T("Revisões personalizadas do seu {car}", "Personalized service for your {car}"),
        benefits: [T("Lista de itens por modelo/ano/motor", "Item list by model/year/engine"), T("Alertas inteligentes pelo seu histórico", "Smart alerts from your history"), T("Custo estimado da próxima revisão", "Estimated cost of the next service")],
      },
      learn: {
        title: T("Biblioteca completa e trilhas", "Full library and tracks"),
        benefits: [T("Todos os vídeos e artigos", "All videos and articles"), T("Trilhas por modelo do seu carro", "Tracks by your car's model"), T("Sequência recomendada e certificados", "Recommended sequence and certificates")],
      },
    } as Record<string, { title: string; benefits: string[] }>,

    splash: {
      cards: [
        { icon: "car", title: T("Cadastre seu carro", "Add your car"), body: T("Sua garagem digital: modelo, ano, km e foto.", "Your digital garage: model, year, mileage and photo.") },
        { icon: "diagnose", title: T("Entenda sintomas e evite gastos", "Understand symptoms, avoid overspending"), body: T("Descubra causas prováveis e o preço justo antes da oficina.", "See likely causes and the fair price before the shop.") },
        { icon: "clock", title: T("Tenha o histórico completo", "Keep the full history"), body: T("Todo serviço, peça e nota do seu veículo em um só lugar.", "Every service, part and receipt of your vehicle in one place.") },
      ],
      start: T("Começar", "Get started"),
      next: T("Continuar", "Continue"),
      // Variante B do experimento onboarding-curto (12/09/2026): duas páginas
      // em vez de três, a dor e como resolve, e a prova social fica de fora.
      curto: {
        cards: [
          { icon: "diagnose", title: T("Carro dá prejuízo em silêncio", "Cars cost you quietly"), body: T("Revisão que atrasa vira conserto. Orçamento sem base vira preço alto. Quase todo mundo descobre isso tarde demais.", "A late service becomes a repair. A quote with no reference becomes a high price. Most people find out too late.") },
          { icon: "calendar", title: T("Aqui o carro tem calendário e preço justo", "Here your car gets a calendar and fair prices"), body: T("Cadastre o carro e ele ganha as próximas revisões com data, o preço de cada serviço na sua região e o Biela para tirar dúvidas.", "Add your car and it gets upcoming services with dates, the price of each service in your region and Biela to answer questions.") },
        ],
      },
      // Página 4 — prova social
      social: {
        title: T("Amado por motoristas de todo o Brasil", "Loved by drivers everywhere"),
        sub: T("Avaliações e histórias reais", "Real reviews and stories"),
        // NÚMEROS MEDIDOS, não inventados (04/10/2026, decisão do dono: "pode
        // alterar tudo que sugeriu"). Antes: "4,8", "10.000+" e "5.000+", que
        // nenhum instrumento sustentava. De onde cada um saiu, e são pisos:
        //   rating: 12 avaliações nas duas lojas, todas 5 estrelas
        //     (tabela lojas_avaliacoes, 04/10);
        //   stat1: 178 consultas de sintoma gravadas no funil desde 13/09,
        //     quando o evento nasceu (o app fazia isso antes, sem contar);
        //   stat2: 254 aparelhos Android com o app instalado em 25/09
        //     (relatório do Play), sem contar iPhone.
        // Quando os números crescerem, troca-se aqui, com a data e a fonte.
        rating: "5,0",
        ratingNote: T("nas avaliações das lojas", "in store reviews"),
        stat1: "170+",
        stat1Label: T("diagnósticos feitos", "diagnoses run"),
        stat2: "250+",
        stat2Label: T("motoristas", "drivers"),
        // DOIS DEPOIMENTOS REAIS (04/10/2026, decisão do dono: "aproveitar
        // somente 2, esses 2 reais, e o restante mantém"). São trechos LITERAIS
        // de avaliações públicas da App Store BR, 5 estrelas, com o apelido de
        // quem escreveu: aminoru (13/09/2026, "Aprendizado") e munizluiz
        // (04/09/2026, "Bastante Útil"). Trecho corta, nunca troca palavra; a
        // versão em inglês é tradução e está marcada como tal pelo "via App
        // Store". Os dois primeiros continuam como estavam.
        quotes: [
          // OS QUATRO SÃO REAIS (06/10/2026). Até aqui os dois primeiros eram
          // inventados ("Marina S." e "Carlos E."), contra a regra de 04/10 de
          // nenhum depoimento inventado. Entraram dois do Google Play, literais
          // (docs/lojas/respostas.md): Triplyze, 06/09, sem a segunda frase,
          // que dizia "grátis para 1 carro" e o grátis dá 2; e Luana David,
          // 04/09, inteira.
          { quote: T("Me fez economizar quase 40% quando tive um problema no carro.", "It saved me almost 40% when I had a problem with my car."), name: "Triplyze, via Google Play" },
          { quote: T("Aplicativo sensacional para estudos e identificação de problemas no carro.", "Sensational app for learning and identifying problems with the car."), name: "Luana David, via Google Play" },
          { quote: T("Eu não conheço nada sobre carro e mecânica, e com os vídeos do app tenho aprendido cada vez mais.", "I know nothing about cars and mechanics, and with the app's videos I've been learning more and more."), name: "aminoru, via App Store" },
          { quote: T("Consegui economizar. Muito bom para gerenciar revisões e troca de óleo e coisas do tipo.", "I managed to save money. Great for managing services, oil changes and things like that."), name: "munizluiz, via App Store" },
        ],
      },
      // Última página no Android (11/09/2026): em vez do plano, o carro.
      carro: {
        title: T("Cadastre o seu primeiro carro", "Add your first car"),
        sub: T("Marca, modelo e ano. Um minuto, e o app começa a trabalhar para ele.", "Make, model and year. One minute, and the app starts working for it."),
        cta: T("Cadastrar meu primeiro carro", "Add my first car"),
      },
      // Página 5 — monte seu teste
      trial: {
        notNow: T("Agora não", "Not now"),
        title: T("Monte seu teste", "Build your trial"),
        bullets: [
          T("Aproveite seus primeiros {n} dias, grátis", "Enjoy your first {n} days, free"),
          T("Cancele quando quiser pelo app", "Cancel anytime in the app"),
          T("Diagnóstico rápido e soluções na hora", "Fast diagnosis, instant solutions"),
          T("Informações detalhadas e confiáveis", "Detailed, reliable information"),
        ],
        freeLabel: T("Grátis", "Free"),
        freeDays: T("{n} dias", "{n} days"),
        monthlyLabel: T("1 mês", "1 month"),
        monthlyPrice: "R$ 29,90",
        fineAnnual: T("{n} dias grátis, depois R$ 239,90/ano (R$ 19,99/mês)", "{n} days free, then R$ 239.90/yr (R$ 19.99/mo)"),
        fineMonthly: T("R$ 29,90/mês, cancele quando quiser", "R$ 29.90/mo, cancel anytime"),
        // Versão com o preço em destaque (formato Bloom)
        finePrefix: T("{n} dias grátis, depois", "{n} days free, then"),
        finePrice: "R$ 239,90",
        fineSuffix: T("/ano (R$ 19,99/mês)", "/yr (R$ 19.99/mo)"),
        fineMonthlyPrice: "R$ 29,90",
        fineMonthlySuffix: T("/mês, cancele quando quiser", "/mo, cancel anytime"),
        // O botão diz o que o clique faz, por plano: quem escolheu o anual vê o
        // teste grátis que acabou de montar; quem escolheu o mensal sabe que a
        // cobrança é imediata. Achado da rodada do CRO de 23/08.
        cta: T("Continuar", "Continue"),
        ctaAnnual: T("Começar teste grátis", "Start free trial"),
        ctaMonthly: T("Assinar agora", "Subscribe now"),
      },
    },

    cars: {
      title: T("Meus Carros", "My Cars"),
      // O aviso de "cadastrou e sumiu", dois dias depois do cadastro. Curto,
      // com o que existe de concreto (os pontos de atenção do carro dela), e
      // sem cobrança. Ver lib/app/lembreteCarroParado.ts.
      avisoParadoTitulo: T("Seu {carro} está cadastrado", "Your {carro} is registered"),
      avisoParadoCorpo: T(
        "Ele tem {n} pontos de atenção para a idade dele. Dois minutos e você sabe o que fazer primeiro.",
        "It has {n} attention points for its age. Two minutes and you know what to do first."
      ),
      avisoParadoCorpoUm: T(
        "Ele tem 1 ponto de atenção para a idade dele. Dois minutos e você sabe o que fazer primeiro.",
        "It has 1 attention point for its age. Two minutes and you know what to do first."
      ),
      avisoParadoCorpoSemPontos: T(
        "Registre a última revisão e o app avisa a próxima no dia certo.",
        "Log the last service and the app reminds you of the next one on the right day."
      ),
      // O convite de aviso logo depois do cadastro do carro.
      conviteAvisoTitulo: T("Quer que a gente avise?", "Want us to remind you?"),
      conviteAvisoCorpo: T(
        "Quando o {carro} precisar de algo, como revisão vencendo ou km para atualizar, você recebe um aviso. Nada além disso.",
        "When your {carro} needs something, like a service coming due or mileage to update, you get a notification. Nothing else."
      ),
      emptyTitle: T("Sua garagem está vazia", "Your garage is empty"),
      emptyBody: T("Adicione seu primeiro carro para começar.", "Add your first car to get started."),
      add: T("Adicionar carro", "Add car"),
      // Quem já usou os 2 carros do plano grátis tocava no "+" esperando um
      // formulário e caía no paywall sem uma palavra. Botão que não diz o que
      // faz transforma oferta em emboscada, e quem bate primeiro nesta parede
      // é justamente quem tem vários carros (3 das 8 avaliações de setembro
      // são de empresa, usando o app para frota). O destino continua o mesmo:
      // o que muda é a pessoa saber antes de tocar.
      addLimite: T("Adicionar carro (Premium)", "Add car (Premium)"),
      limiteAviso: T(
        "O plano grátis guarda {n} carros. Para adicionar outro, o próximo passo é o Premium.",
        "The free plan holds {n} cars. To add another, the next step is Premium."
      ),
      health: T("Saúde", "Health"),
      noKm: T("km não informado", "mileage not set"),
      alertOverdue: T("Revisão vencida", "Service overdue"),
      alertPending: T("Serviço pendente", "Service pending"),
      ok: T("Tudo em dia", "All up to date"),
      soldSection: T("Carros que já tive", "Cars I used to have"),
      nameCar: T("Nome do carro", "Car name"),
      nameCarPh: T("Ex.: meu Fusquinha", "e.g. my little Bug"),
    },

    addCar: {
      title: T("Adicionar carro", "Add car"),
      editTitle: T("Editar carro", "Edit car"),
      car: T("Carro", "Car"),
      moto: T("Moto", "Motorcycle"),
      make: T("Marca", "Make"),
      makePh: T("Digite ou escolha a marca", "Type or pick the make"),
      carField: T("Carro (marca e modelo)", "Car (make and model)"),
      carFieldPh: T("Digite a marca ou o modelo (ex.: Onix, Volks...)", "Type the make or model (e.g. Onix, VW...)"),
      manualEntry: T("Não encontrou? Digitar manualmente", "Can't find it? Enter manually"),
      backToSearch: T("← Voltar para a busca", "← Back to search"),
      noCarMatch: T("Nenhum carro encontrado.", "No car found."),
      // A TELA COM O BOTÃO "MOTO" ESCOLHIDO (27/09/2026).
      //
      // Existe porque ela dizia "carro" do título até a mensagem de busca
      // vazia, mesmo com Moto marcado. Quem escolhia Moto, digitava "Titan" e
      // lia "Nenhum CARRO encontrado" tinha toda a razão de entender que moto
      // não cabia aqui, e foi o que chegou pelo suporte. O seletor funcionava;
      // o texto desmentia o seletor.
      titleMoto: T("Adicionar moto", "Add motorcycle"),
      editTitleMoto: T("Editar moto", "Edit motorcycle"),
      motoField: T("Moto (marca e modelo)", "Motorcycle (make and model)"),
      motoFieldPh: T("Digite a marca ou o modelo (ex.: Titan, Biz...)", "Type the make or model (e.g. Titan, Biz...)"),
      noMotoMatch: T("Nenhuma moto encontrada.", "No motorcycle found."),
      model: T("Modelo", "Model"),
      modelPh: T("Digite o modelo", "Type the model"),
      year: T("Ano", "Year"),
      yearPh: T("Selecione o ano", "Select the year"),
      engine: T("Versão / motor (opcional, recomendado)", "Version / engine (optional, recommended)"),
      enginePh: T("ex.: 1.0 Turbo", "e.g. 1.0 Turbo"),
      version: T("Versão exata", "Exact version"),
      versionPh: T("ex.: LTZ, Highline", "e.g. LTZ, Highline"),
      versionPremium: T("Ultrapersonalização é um recurso Premium.", "Ultra-personalization is a Premium feature."),
      plate: T("Placa (opcional)", "Plate (optional)"),
      platePh: "ABC-1D23",
      km: T("KM atual", "Current mileage"),
      kmPh: T("ex.: 45000", "e.g. 45000"),
      photo: T("Foto ou avatar (opcional)", "Photo or avatar (optional)"),
      avatarLabel: T("Selecione um avatar", "Pick an avatar"),
      chooseAvatar: T("Escolher avatar ou foto", "Choose avatar or photo"),
      changeAvatar: T("Trocar avatar ou foto", "Change avatar or photo"),
      removePhoto: T("Remover", "Remove"),
      addPhoto: T("Adicionar foto", "Add photo"),
      changePhoto: T("Trocar foto", "Change photo"),
      needModel: T("Escolha marca, modelo e ano.", "Pick make, model and year."),
      // Variante B do cadastro em duas etapas (12/09/2026).
      curtoDepois: T("Km, motor e foto você completa depois, na tela do carro.", "Mileage, engine and photo can come later, on the car's screen."),
      curtoDepoisMoto: T("Km, motor e foto você completa depois, na tela da moto.", "Mileage, engine and photo can come later, on the motorcycle's screen."),
      // Aviso de carro repetido. Não é erro: quem tem dois iguais de verdade
      // confirma e segue. O texto diz o que já existe, para a pessoa reconhecer
      // o carro dela em vez de decidir no escuro.
      duplicadoTitulo: T("Esse carro já está na garagem", "This car is already in your garage"),
      duplicadoTituloMoto: T("Essa moto já está na garagem", "This motorcycle is already in your garage"),
      duplicadoCorpo: T(
        "Você já tem {carro} cadastrado. Se for outro veículo igual, pode cadastrar assim mesmo. Se for o mesmo, cancele e use o que já existe.",
        "You already have {carro} saved. If this is a second, identical vehicle, go ahead. If it is the same one, cancel and use the existing car.",
      ),
      duplicadoSeguir: T("Cadastrar assim mesmo", "Add it anyway"),
      duplicadoCancelar: T("Cancelar", "Cancel"),
    },

    carHub: {
      km: T("km atual", "current km"),
      editKm: T("Atualizar km", "Update km"),
      updateKmTitle: T("Atualizar quilometragem", "Update mileage"),
      // A barra "Diagnóstico do carro" (12/09/2026): cinco dados e o que cada
      // um destrava. Some quando os cinco existem.
      diagnostico: {
        titulo: T("Diagnóstico do {carro}: {n} de {total}", "{carro} check-up: {n} of {total}"),
        sub: T("Cada dado destrava uma parte", "Each detail unlocks a part"),
        km: T("O km atual do painel", "Current mileage"),
        kmGanho: T("Destrava o calendário por km", "Unlocks the mileage calendar"),
        compra: T("Quando você comprou o carro", "When you bought the car"),
        compraGanho: T("Destrava as revisões por tempo", "Unlocks the time-based schedule"),
        quiz: T("O quiz de saúde, dois minutos", "The health quiz, two minutes"),
        quizGanho: T("Destrava a nota de saúde e as recomendações", "Unlocks the health score and recommendations"),
        motor: T("A versão ou o motor", "The version or engine"),
        motorGanho: T("O Biela responde com o manual certo", "Biela answers with the right manual"),
        foto: T("Uma foto do carro", "A photo of the car"),
        fotoGanho: T("A garagem com a sua cara", "Your garage, your look"),
        datas: T("As datas do carro (IPVA, seguro, CNH)", "The car's dates (tax, insurance, license)"),
        datasGanho: T("Aviso 30, 7 e 1 dia antes de vencer", "A heads-up 30, 7 and 1 day before"),
      },
      health: T("Saúde", "Health"),
      // O HUB COM A GRAMÁTICA DE TELA DE PRODUTO (06/10/2026): número grande
      // (a saúde; sem quiz, o km), atalhos, pendências numa linha com
      // contagem, e os produtos em linhas com seta.
      saudeSemQuiz: T("Responda o quiz de dois minutos para ver a saúde", "Take the two-minute quiz to see the health score"),
      pendenciasLinha: T("{n} dado(s) faltando: {lista}", "{n} missing: {lista}"),
      pendenciasFechar: T("Mostrar menos", "Show less"),
      registrosLinha: T("{n} registros · {valor} em 12 meses", "{n} entries · {valor} in 12 months"),
      // A oferta do primeiro dia (16/11/2026, lib/app/ofertaPrimeiroDia.ts).
      // Cada promessa aqui é linha da tabela do Premium; nada a mais.
      ofertaTitulo: T("Experimente o Premium por 7 dias, de graça", "Try Premium free for 7 days"),
      ofertaCorpo: T("Plano de revisão feito para o seu {carro}, Biela sem limite e o custo de cada km. Cancele antes do 7º dia e não paga nada.", "A service plan made for your {carro}, unlimited Biela and the cost of every km. Cancel before day 7 and pay nothing."),
      ofertaCta: T("Começar 7 dias grátis", "Start 7 free days"),
      ofertaNao: T("Agora não", "Not now"),
      // O ESTADO VAZIO DIZ O PRÓXIMO PASSO, não o vazio (09/10/2026).
      //
      // Antes era "Nenhum serviço registrado ainda": uma constatação de
      // ausência, que não diz o que fazer nem o que a pessoa ganha fazendo. Do
      // lado cheio, a MESMA linha mostra "N registros · R$ X em 12 meses", que
      // é o ganho que os usuários nomeiam sozinhos nas avaliações (controle
      // dos gastos, economizar na oficina). O app sabia entregar e não
      // prometia.
      //
      // A promessa é a que a linha cheia cumpre, e só ela: somar o gasto de 12
      // meses. Nada de número inventado. Medido em 09/10: 175 das 212 contas
      // têm carro e só 21 têm serviço registrado.
      semRegistros: T(
        "Registre o primeiro serviço e o app soma quanto o carro custou em 12 meses",
        "Log the first service and the app adds up what the car cost over 12 months"
      ),
      cards: {
        health: T("Saúde do carro", "Car health"),
        healthSub: T("Como está seu veículo hoje", "How your vehicle is doing"),
        problem: T("Estou com um problema", "I have a problem"),
        problemSub: T("Sintomas e diagnósticos", "Symptoms & diagnosis"),
        history: T("Calendário do carro", "Car calendar"),
        historySub: T("O que já foi feito e o que vem", "What's done and what's next"),
        revisions: T("Próximas revisões", "Upcoming service"),
        revisionsSub: T("O que vem por km e tempo", "What's due by km and time"),
        learn: T("Aprenda mecânica", "Learn mechanics"),
        learnSub: T("Conteúdo para este carro", "Content for this car"),
        settings: T("Configurações do carro", "Car settings"),
        settingsSub: T("Dados, exportar, excluir", "Data, export, delete"),
      },
    },

    symptomsUi: {
      title: T("O que está acontecendo com seu", "What's going on with your"),
      titleCar: T("Será que precisamos levar seu {car} para a oficina?", "Should we take your {car} to the shop?"),
      titleNoCar: T("Devemos ir para a oficina?", "Should we go to the shop?"),
      searchPh: T("Descreva o problema (ex: barulho ao frear, luz do motor)", "Describe the problem (e.g. noise when braking, engine light)"),
      none: T("Nenhum sintoma encontrado.", "No symptoms found."),
      browseBySystem: T("Ou explore por sistema", "Or browse by system"),
      common: T("Sintomas comuns", "Common symptoms"),
      commonTitle: T("Problemas comuns", "Common problems"),
      commonSubCar: T("Os que mais aparecem no seu {car} e em carros em geral", "Most common on your {car} and cars in general"),
      commonSubCars: T("Os que mais aparecem nos seus carros e em geral", "Most common on your cars and in general"),
      commonSub: T("Os problemas que mais aparecem nos carros", "The problems that show up most on cars"),
      systemProblems: T("Problemas de {system}", "{system} problems"),
      notListed: T("Não é nenhum desses?", "None of these?"),
      askBielaAbout: T("Perguntar ao Biela sobre isso", "Ask Biela about it"),
      askBielaQ: T("Perguntar ao Biela sobre \"{q}\"", "Ask Biela about \"{q}\""),
      talkToBiela: T("Falar com o Biela", "Talk to Biela"),
      anamneseTitle: T("Antes do diagnóstico, me conta:", "Before the diagnosis, tell me:"),
      anamneseSub: T("Responda pra afinar o diagnóstico do Biela.", "Answer to sharpen Biela's diagnosis."),
      yes: T("Sim", "Yes"),
      no: T("Não", "No"),
      diagnoseWithBiela: T("Aprofundar diagnóstico com o Biela", "Deepen the diagnosis with Biela"),
      // O preço vem de PRECO_NA_TELA (o mesmo que o checkout cobra), nunca daqui.
      bielaSemAssinatura: T("1 pergunta grátis por mês. Se precisar de mais, resolva este problema por {preco}, sem assinatura.", "1 free question a month. Need more? Solve this problem for {preco}, no subscription."),
      detailIntro: T("Veja o que pode ser, a urgência e quanto deve custar, e chegue na oficina sabendo o que pedir.", "See what it could be, how urgent it is and what it should cost, and walk into the shop knowing what to ask."),
      testesTitle: T("Confira você mesmo, antes de ir", "Check it yourself, before you go"),
      testesSub: T("Leva minutos, não precisa de ferramenta e já estreita o problema.", "Takes minutes, needs no tools, and narrows the problem down."),
      testesEntao: T("O que isso quer dizer", "What that means"),
      aulaTitle: T("Para entender de vez", "To really understand it"),
      aulaSub: T("A aula que explica este sintoma, com calma e sem pressa de oficina.", "The lesson that explains this symptom, calmly and with no workshop rush."),
      causes: T("Possíveis causas", "Possible causes"),
      urgency: T("Nível de urgência", "Urgency level"),
      price: T("Faixa de preço estimada", "Estimated price range"),
      priceNote: T("varia por região e oficina", "varies by region and shop"),
      regionSet: T("Informar minha região", "Set my region"),
      regionEdit: T("editar", "edit"),
      regionFor: T("Faixa ajustada para {r}", "Range adjusted for {r}"),
      regionForState: T("Faixa ajustada pela média de {r}", "Range adjusted to the {r} average"),
      regionTitle: T("Sua região", "Your region"),
      regionSub: T("Cidades grandes têm faixa de preço própria; nas demais usamos a média do estado.", "Big cities get their own price band; elsewhere we use the state average."),
      regionState: T("Estado", "State"),
      regionStatePh: T("Selecione o estado", "Select the state"),
      regionCity: T("Cidade", "City"),
      regionCityPh: T("ex.: Campinas", "e.g. Campinas"),
      regionSave: T("Salvar região", "Save region"),
      observe: T("O que observar", "What to look for"),
      genChecklist: T("Itens principais a serem avaliados pela oficina", "Key items the shop should assess"),
      knowIt: T("Já sei o que é", "I know what it is"),
      recoNudge: T("Assine o Premium para ver recomendações personalizadas para o seu carro.", "Subscribe to see personalized recommendations for your car."),
      detailedPrice: T("Preço detalhado por peça", "Detailed price per part"),
      km80: T("80.000 km", "80,000 km"),
    },

    // 2.2.E — Códigos OBD2
    fuelCompare: {
      title: T("Etanol ou Gasolina?", "Ethanol or Gasoline?"),
      forCar: T("Cálculo para o seu {car}", "Calculated for your {car}"),
      noCar: T("Cadastre seu carro para um cálculo mais preciso, por enquanto, usamos valores médios.", "Add your car for a more precise result, for now we use average values."),
      intro: T(
        "A famosa \"regra dos 70%\" é só o ponto de partida: o número certo depende do rendimento do SEU carro e do SEU motor. Preencha os preços do posto e a gente faz a conta certa.",
        "The famous \"70% rule\" is just a starting point: the right number depends on YOUR car's mileage and engine. Enter the pump prices and we'll do the real math."
      ),
      pricesTitle: T("Preços no posto (R$/litro)", "Pump prices (R$/liter)"),
      gasPrice: T("Gasolina comum", "Regular gasoline"),
      ethPrice: T("Etanol", "Ethanol"),
      pricePh: T("ex.: 6,09", "e.g. 6.09"),
      consumptionTitle: T("Consumo do seu carro (km/l)", "Your car's mileage (km/l)"),
      consumptionSub: T("Se souber, informe: deixa o cálculo exato. Não sabe? Deixe em branco que estimamos pelo motor.", "If you know it, fill it in: makes the math exact. Don't know? Leave blank and we'll estimate from the engine."),
      gasKmL: T("Na gasolina", "On gasoline"),
      ethKmL: T("No etanol", "On ethanol"),
      kmlPh: T("ex.: 11,5", "e.g. 11.5"),
      engineTitle: T("Sobre o seu motor", "About your engine"),
      engineSub: T("Só usamos isto quando falta algum consumo: motores turbo e de alta compressão aproveitam melhor o etanol.", "Only used when a km/l is missing: turbo and high-compression engines make better use of ethanol."),
      turboQ: T("O motor é turbo de fábrica?", "Is the engine factory-turbocharged?"),
      turboYes: T("Turbo de fábrica", "Factory turbo"),
      turboNo: T("Aspirado (sem turbo)", "Naturally aspirated"),
      compQ: T("Taxa de compressão acima de 12:1?", "Compression ratio above 12:1?"),
      compHint: T("Está na ficha técnica do carro, uma busca rápida por \"taxa de compressão {car}\" resolve.", "It's in the car's spec sheet, a quick search for \"{car} compression ratio\" finds it."),
      compYes: T("Acima de 12:1", "Above 12:1"),
      compNo: T("Até 12:1 / não sei", "Up to 12:1 / not sure"),
      resultEth: T("Abasteça com ETANOL", "Fill up with ETHANOL"),
      resultGas: T("Abasteça com GASOLINA", "Fill up with GASOLINE"),
      resultPending: T("Abasteça com ***", "Fill up with ***"),
      pendingHint: T("Preencha os preços do posto acima para ver o veredito.", "Fill in the pump prices above to see the verdict."),
      ratioLine: T("O etanol está custando {ratio}% do preço da gasolina.", "Ethanol is costing {ratio}% of the gasoline price."),
      thresholdLine: T("No seu carro, ele compensa quando custa menos de {threshold}%.", "In your car, it pays off below {threshold}%."),
      estimatedNote: T("Consumo no etanol estimado pelo perfil do motor (≈ {kml} km/l). Informe os consumos reais para afinar a conta.", "Ethanol mileage estimated from the engine profile (≈ {kml} km/l). Enter real figures to sharpen the math."),
      costKm: T("Custo por km", "Cost per km"),
      costKmGas: T("Gasolina", "Gasoline"),
      costKmEth: T("Etanol", "Ethanol"),
      savings: T("Economia de ~{pct}% por km rodado", "~{pct}% cheaper per km driven"),
      redo: T("Vale refazer a conta a cada abastecimento, os preços mudam de posto para posto.", "Worth redoing at every fill-up: prices change from station to station."),
    },

    obd2: {
      title: T("Códigos OBD2", "OBD2 codes"),
      entryTitle: T("Códigos OBD2", "OBD2 codes"),
      entrySub: T("Descubra o que a luz do painel está dizendo", "Find out what that dashboard light means"),
      intro: T(
        "Todo carro fabricado a partir de ~2010 no Brasil tem uma porta OBD2. Quando algo sai do normal, o carro grava um código de falha: é ele que acende a luz da injeção no painel. Lendo o código, você sai do achismo e descobre exatamente onde investigar.",
        "Every car made since ~2008 has an OBD2 port. When something goes off-spec, the car stores a fault code: that's what turns on the check-engine light. Reading the code takes out the guesswork and tells you exactly where to look."
      ),
      howToRead: T(
        "Como ler: a primeira letra indica a área (P = motor/câmbio, C = chassi, B = carroceria, U = rede elétrica). Os números detalham o sistema e a falha específica.",
        "How to read: the first letter is the area (P = powertrain, C = chassis, B = body, U = network). The digits pinpoint the system and the specific fault."
      ),
      toolTitle: T("Ferramenta necessária", "Tool you'll need"),
      toolBody: T(
        "Um scanner OBD2. Os de tomada Bluetooth (tipo ELM327) custam a partir de ~R$ 30 e funcionam com apps gratuitos no celular. É só plugar na porta (geralmente embaixo do volante), parear e ler os códigos.",
        "An OBD2 scanner. Bluetooth dongles (ELM327-style) start at ~$10 and work with free phone apps. Plug it into the port (usually under the steering wheel), pair it and read the codes."
      ),
      scanCta: T("Como escanear corretamente com o seu leitor", "How to scan correctly with your reader"),
      scanTitle: T("Como usar seu scanner OBD2", "How to use your OBD2 scanner"),
      scanIntro: T(
        "Ler os códigos do carro é mais simples do que parece: são 2 minutos entre plugar o leitor e ter a resposta na tela do celular. Veja onde fica a porta, como conectar e o que fazer com o resultado.",
        "Reading your car's codes is simpler than it looks: about 2 minutes from plugging the reader to seeing the answer on your phone. Here's where the port is, how to connect and what to do with the result."
      ),
      whereTitle: T("Onde fica a porta OBD2", "Where the OBD2 port is"),
      whereBody: T(
        "Na grande maioria dos carros, a porta fica embaixo do painel, do lado do motorista: perto da coluna da direção, na altura dos joelhos. Em alguns modelos ela vem escondida atrás de uma tampinha plástica ou perto da caixa de fusíveis. É um conector trapezoidal de 16 pinos.",
        "In most cars the port sits under the dash on the driver's side: near the steering column, at knee height. In some models it hides behind a small plastic cover or near the fuse box. It's a 16-pin trapezoid connector."
      ),
      stepsTitle: T("Passo a passo da leitura", "Reading, step by step"),
      scanSteps: [
        T("Com o carro desligado, encaixe o leitor na porta OBD2 até firmar.", "With the car off, plug the reader into the OBD2 port until it's snug."),
        T("Ligue a ignição SEM dar partida (painel aceso). Alguns leitores também funcionam com o motor ligado.", "Turn the ignition ON without starting (dash lights on). Some readers also work with the engine running."),
        T("No celular, ative o Bluetooth e abra o app do leitor (ex.: Torque, Car Scanner, ELM327). Pareie com o dispositivo, o PIN costuma ser 1234 ou 0000.", "On your phone, enable Bluetooth and open the reader app (e.g. Torque, Car Scanner, ELM327). Pair with the device, the PIN is usually 1234 or 0000."),
        T("Toque em \"Ler códigos\" (ou \"Diagnóstico\") e aguarde alguns segundos.", "Tap \"Read codes\" (or \"Diagnostics\") and wait a few seconds."),
        T("Anote os códigos que aparecerem (ex.: P0300) e consulte o significado logo abaixo. Evite apagar os códigos antes de resolver a causa, a luz volta e você perde o histórico.", "Note the codes that appear (e.g. P0300) and look up their meaning below. Avoid clearing codes before fixing the cause, the light comes back and you lose the history."),
      ],
      searchTitle: T("Consultar um código", "Look up a code"),
      searchPh: T("Digite o código: ex.: P0300", "Type the code, e.g. P0300"),
      system: T("Sistema", "System"),
      meaning: T("O que significa", "What it means"),
      notFound: T("Não temos esse código na tabela, mas o Biela conhece todos.", "That code isn't in our table, but Biela knows them all."),
      deepen: T("Aprofunde sobre o que pode ser", "Dig into what it could be"),
      deepenSeed: T(
        "Meu scanner OBD2 mostrou o código {code} ({meaning}). O que pode ser, o que devo verificar primeiro e é seguro rodar assim?",
        "My OBD2 scanner shows code {code} ({meaning}). What could it be, what should I check first, and is it safe to drive?"
      ),
      deepenSeedUnknown: T(
        "Meu scanner OBD2 mostrou o código {code}. O que esse código significa, o que pode ser e o que devo verificar primeiro?",
        "My OBD2 scanner shows code {code}. What does it mean, what could it be and what should I check first?"
      ),
      codes: [
        { code: "P0100", meaning: T("Circuito do sensor de fluxo de ar (MAF) com falha", "Mass air flow (MAF) sensor circuit fault"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0101", meaning: T("Sensor de fluxo de ar (MAF) fora da faixa", "Mass air flow (MAF) sensor out of range"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0102", meaning: T("Sinal baixo do sensor de fluxo de ar (MAF)", "Mass air flow (MAF) low input"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0113", meaning: T("Sensor de temperatura do ar de admissão com sinal alto", "Intake air temp sensor high input"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0117", meaning: T("Sensor de temperatura do motor com sinal baixo", "Engine coolant temp sensor low input"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0118", meaning: T("Sensor de temperatura do motor com sinal alto", "Engine coolant temp sensor high input"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0120", meaning: T("Sensor de posição da borboleta (TPS) com falha", "Throttle position sensor (TPS) fault"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0128", meaning: T("Motor demora a esquentar (provável válvula termostática)", "Engine slow to warm up (likely thermostat)"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0130", meaning: T("Sonda lambda (sensor de O2) com falha: banco 1", "O2 sensor fault: bank 1"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0135", meaning: T("Aquecedor da sonda lambda com falha: banco 1", "O2 sensor heater fault: bank 1"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0141", meaning: T("Aquecedor da sonda lambda pós-catalisador com falha", "Downstream O2 sensor heater fault"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0171", meaning: T("Mistura pobre: banco 1 (ar demais ou combustível de menos)", "System too lean: bank 1"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0172", meaning: T("Mistura rica: banco 1 (combustível demais)", "System too rich: bank 1"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0300", meaning: T("Falhas de combustão aleatórias (misfire) em vários cilindros", "Random/multiple cylinder misfire"), system: T("Motor", "Engine"), level: "high" },
        { code: "P0301", meaning: T("Falha de combustão (misfire) no cilindro 1", "Cylinder 1 misfire"), system: T("Motor", "Engine"), level: "high" },
        { code: "P0302", meaning: T("Falha de combustão (misfire) no cilindro 2", "Cylinder 2 misfire"), system: T("Motor", "Engine"), level: "high" },
        { code: "P0303", meaning: T("Falha de combustão (misfire) no cilindro 3", "Cylinder 3 misfire"), system: T("Motor", "Engine"), level: "high" },
        { code: "P0304", meaning: T("Falha de combustão (misfire) no cilindro 4", "Cylinder 4 misfire"), system: T("Motor", "Engine"), level: "high" },
        { code: "P0325", meaning: T("Sensor de detonação (knock) com falha", "Knock sensor fault"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0335", meaning: T("Sensor de rotação do virabrequim com falha", "Crankshaft position sensor fault"), system: T("Motor", "Engine"), level: "high" },
        { code: "P0340", meaning: T("Sensor de fase do comando de válvulas com falha", "Camshaft position sensor fault"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0401", meaning: T("Fluxo insuficiente na válvula EGR", "EGR insufficient flow"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0420", meaning: T("Catalisador com eficiência abaixo do mínimo: banco 1", "Catalyst efficiency below threshold: bank 1"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0430", meaning: T("Catalisador com eficiência abaixo do mínimo: banco 2", "Catalyst efficiency below threshold: bank 2"), system: T("Motor", "Engine"), level: "medium" },
        { code: "P0440", meaning: T("Falha no sistema de vapores de combustível (EVAP)", "EVAP system fault"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0442", meaning: T("Pequeno vazamento no sistema EVAP (confira a tampa do tanque)", "EVAP small leak (check the gas cap)"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0455", meaning: T("Grande vazamento no sistema EVAP (tampa do tanque solta?)", "EVAP large leak (loose gas cap?)"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0500", meaning: T("Sensor de velocidade do veículo com falha", "Vehicle speed sensor fault"), system: T("Elétrica", "Electrical"), level: "medium" },
        { code: "P0505", meaning: T("Sistema de marcha lenta com falha", "Idle control system fault"), system: T("Motor", "Engine"), level: "low" },
        { code: "P0562", meaning: T("Tensão do sistema baixa (bateria/alternador)", "System voltage low (battery/alternator)"), system: T("Elétrica", "Electrical"), level: "medium" },
        { code: "P0563", meaning: T("Tensão do sistema alta (regulador do alternador)", "System voltage high (alternator regulator)"), system: T("Elétrica", "Electrical"), level: "medium" },
        { code: "P0601", meaning: T("Erro de memória na central do motor (ECU)", "ECU internal memory error"), system: T("Elétrica", "Electrical"), level: "high" },
        { code: "P0605", meaning: T("Erro na memória ROM da central (ECU)", "ECU ROM error"), system: T("Elétrica", "Electrical"), level: "high" },
        { code: "P0620", meaning: T("Circuito de controle do alternador com falha", "Alternator control circuit fault"), system: T("Elétrica", "Electrical"), level: "medium" },
        { code: "P0700", meaning: T("Falha registrada na central do câmbio automático", "Transmission control system fault"), system: T("Câmbio", "Transmission"), level: "medium" },
        { code: "P0715", meaning: T("Sensor de rotação da turbina do câmbio com falha", "Transmission turbine speed sensor fault"), system: T("Câmbio", "Transmission"), level: "medium" },
        { code: "C0035", meaning: T("Sensor de velocidade da roda dianteira esquerda com falha (ABS)", "Left front wheel speed sensor fault (ABS)"), system: T("Freios", "Brakes"), level: "high" },
        { code: "C0040", meaning: T("Sensor de velocidade da roda dianteira direita com falha (ABS)", "Right front wheel speed sensor fault (ABS)"), system: T("Freios", "Brakes"), level: "high" },
        { code: "U0100", meaning: T("Sem comunicação com a central do motor (ECM)", "Lost communication with ECM"), system: T("Elétrica", "Electrical"), level: "high" },
        { code: "U0121", meaning: T("Sem comunicação com o módulo do ABS", "Lost communication with ABS module"), system: T("Freios", "Brakes"), level: "high" },
      ] as { code: string; meaning: string; system: string; level: Severity }[],
    },
    auth: {
      signInTitle: T("Entrar", "Sign in"),
      signUpTitle: T("Criar conta", "Create account"),
      subtitle: T("Salve sua garagem e acesse de qualquer aparelho.", "Save your garage and access it from any device."),
      name: T("Nome", "Name"),
      namePh: T("Como podemos te chamar?", "What should we call you?"),
      email: T("E-mail", "Email"),
      emailPh: T("voce@email.com", "you@email.com"),
      password: T("Senha", "Password"),
      passwordPh: T("mínimo 6 caracteres", "at least 6 characters"),
      google: T("Continuar com o Google", "Continue with Google"),
      apple: T("Continuar com a Apple", "Continue with Apple"),
      socialNote: T("Rápido e sem precisar de senha", "Fast, no password needed"),
      or: T("ou", "or"),
      orEmail: T("ou entre com e-mail", "or use your e-mail"),
      forgot: T("Esqueci minha senha", "Forgot my password"),
      // 17/09/2026: ESTE TEXTO MENTIA, e a QA achou na varredura de login.
      //
      // Ele dizia "Enviamos um link para redefinir sua senha", e não existe
      // nenhuma tela para redefinir senha no app nem no site: há exatamente um
      // `updateUser` no repositório inteiro, e ele grava NOME no login social.
      // O link chega e funciona, só que ele cria uma sessão, e a senha antiga
      // continua sendo a única válida.
      //
      // Enquanto a redefinição de verdade não existe (proposta em
      // docs/agentes/propostas/recuperar-senha-nao-recupera.md), o texto passa
      // a dizer o que de fato acontece. Descrever um recurso que não existe é
      // o que vira avaliação de uma estrela, porque a pessoa conclui que o app
      // está quebrado em vez de concluir que falta o recurso.
      // 20/09/2026: A REDEFINIÇÃO PASSOU A EXISTIR, e o texto volta a prometer
      // o que acontece. O que o comentário acima descreve foi consertado: o
      // link agora abre a tela de senha nova (components/app/NovaSenha.tsx),
      // nos dois caminhos, web e app das lojas.
      resetSent: T(
        "Enviamos um link para o seu e-mail. Ao abrir, você escolhe uma senha nova.",
        "We sent a link to your email. Open it and choose a new password.",
      ),
      // A tela de senha nova, nos dois modos.
      newPasswordTitle: T("Escolha uma senha nova", "Choose a new password"),
      newPasswordBody: T(
        "Você chegou pelo link do e-mail. Defina a senha que vai usar da próxima vez.",
        "You arrived through the email link. Set the password you will use next time.",
      ),
      changePasswordTitle: T("Trocar a senha", "Change your password"),
      changePasswordBody: T(
        "Confirme a senha de hoje e escolha a nova.",
        "Confirm your current password and choose a new one.",
      ),
      currentPassword: T("Senha atual", "Current password"),
      currentPasswordWrong: T("A senha atual não confere.", "That current password is not right."),
      newPassword: T("Senha nova", "New password"),
      repeatPassword: T("Repita a senha nova", "Repeat the new password"),
      passwordTooShort: T("A senha precisa de 6 caracteres ou mais.", "The password needs 6 characters or more."),
      passwordsDiffer: T("As duas senhas não são iguais.", "The two passwords do not match."),
      savePassword: T("Salvar senha", "Save password"),
      saving: T("Salvando…", "Saving…"),
      passwordDoneTitle: T("Senha trocada", "Password changed"),
      passwordDoneBody: T(
        "Pronto. Use a senha nova na próxima vez que entrar, em qualquer aparelho.",
        "Done. Use the new password next time you sign in, on any device.",
      ),
      passwordDoneCta: T("Continuar", "Continue"),
      // A saída de quem o e-mail não alcança (20/09/2026), pedida pelo dono
      // depois de ele mesmo cair na tela "Confira seu e-mail" e ela não dizer
      // o que fazer. O spam vem primeiro porque resolve a maioria dos casos
      // sem ninguém precisar escrever para nós.
      // A TELA PRÓPRIA DE RECUPERAÇÃO (20/09/2026), pedida pelo dono. Antes o
      // toque disparava o envio na própria tela de login, e quem não tinha
      // digitado o e-mail levava um erro vermelho pedindo de volta o que ia
      // fazer. Agora é um passo de cada vez, com confirmação explícita.
      forgotTitle: T("Esqueci minha senha", "Forgot my password"),
      forgotBody: T(
        "Digite o e-mail da sua conta. Enviamos um link para você escolher uma senha nova.",
        "Type your account email. We will send a link for you to choose a new password.",
      ),
      forgotSend: T("Enviar instruções", "Send instructions"),
      backToSignIn: T("Voltar para entrar", "Back to sign in"),
      resetSentTitle: T("Instruções enviadas", "Instructions sent"),
      // O endereço aparece por extenso de propósito: é o que deixa a pessoa
      // perceber na hora que digitou errado, em vez de esperar um e-mail que
      // nunca vai chegar.
      resetSentBody: T(
        "Enviamos as instruções para {email}. Abra o link e escolha a senha nova.",
        "We sent the instructions to {email}. Open the link and choose your new password.",
      ),
      checkSpam: T("Confira também a caixa de spam.", "Check your spam folder too."),
      didNotArrive: T("Não chegou?", "Didn't arrive?"),
      didNotArriveTitle: T("O e-mail não chegou", "The email didn't arrive"),
      didNotArriveBody: T(
        "Conte para a gente e resolvemos. A mensagem já vai escrita; é só enviar.",
        "Tell us and we will sort it out. The message is already written, just send it.",
      ),
      // Já escritas porque quem está travado na porta não quer redigir nada.
      msgConfirmacaoNaoChegou: T(
        "O e-mail de confirmação de conta não chegou.",
        "The account confirmation email did not arrive.",
      ),
      msgSenhaNaoChegou: T(
        "O e-mail para redefinir a senha não chegou.",
        "The password reset email did not arrive.",
      ),
      resetNeedEmail: T("Digite seu e-mail acima primeiro.", "Enter your e-mail above first."),
      tagline: T("Salve sua garagem e cuide do seu carro de qualquer aparelho.", "Save your garage and care for your car from any device."),
      // Para quem chegou aqui tocando em assinar. A conta é o passo que falta,
      // e dizer isso é o que evita a pessoa achar que foi parada à toa.
      taglineAssinar: T(
        "Falta só a conta para começar seu teste grátis. É ela que guarda sua assinatura em qualquer aparelho.",
        "Just one account away from starting your free trial. It keeps your subscription on any device."
      ),
      // Para quem chegou do convite "Salve sua garagem" (16/10/2026). A folha
      // já disse o que a conta resolve; aqui a frase responde "e agora?", que
      // é a pergunta de quem apertou um botão escrito "Criar minha conta" e
      // caiu numa tela. Diz o que vai ser pedido, sem prometer número de
      // toques: no Google a pessoa ainda escolhe a conta na folha do sistema.
      taglineGaragem: T(
        "Criar a conta é o passo que salva sua garagem. Pode ser com o Google, com a Apple ou com e-mail e senha.",
        "Creating the account is the step that saves your garage. Use Google, Apple, or e-mail and password."
      ),
      toSignUp: T("Não tem conta? Criar conta", "No account? Create one"),
      toSignIn: T("Já tem conta? Entrar", "Have an account? Sign in"),
      submitSignIn: T("Entrar", "Sign in"),
      submitSignUp: T("Criar conta", "Create account"),
      working: T("Aguarde...", "Please wait..."),
      confirmTitle: T("Confira seu e-mail 📬", "Check your email 📬"),
      confirmBody: T("Enviamos um link de confirmação para {email}. Clique nele para ativar sua conta.", "We sent a confirmation link to {email}. Click it to activate your account."),
      guestNote: T("Você pode continuar como convidado: seus dados ficam salvos neste aparelho.", "You can keep using it as a guest: your data stays on this device."),
      account: T("Conta", "Account"),
      signedInAs: T("Conectado como", "Signed in as"),
      signOut: T("Sair da conta", "Sign out"),
      createOrSignIn: T("Entrar ou criar conta", "Sign in or create account"),
      syncNote: T("Sincronize sua garagem entre aparelhos.", "Sync your garage across devices."),
      errInvalid: T("E-mail ou senha inválidos.", "Invalid email or password."),
      errGeneric: T("Algo deu errado. Tente de novo.", "Something went wrong. Try again."),
    },
    equipmentUi: {
      cardTitle: T("Kit do motorista", "Driver's kit"),
      cardSub: T("Equipamentos úteis para o dia a dia", "Handy gear for everyday driving"),
      title: T("Equipamentos úteis", "Useful equipment"),
      intro: T("Ferramentas e itens que ajudam a diagnosticar, socorrer e cuidar do carro.", "Tools and items that help you diagnose, rescue and care for your car."),
      essential: T("Essencial", "Essential"),
      bielaCta: T("Não sabe qual comprar? Pergunte ao Biela.", "Not sure which to buy? Ask Biela."),
      bielaSeed: T("Quais equipamentos e ferramentas você recomenda eu ter para o meu carro?", "What equipment and tools do you recommend I keep for my car?"),
      howTo: T("Como usar", "How to use"),
      howToSteps: T("Passo a passo", "Step by step"),
      howToSafety: T("Cuidados de segurança", "Safety notes"),
    },

    // A análise de orçamento por foto (13/09/2026). Os textos falam em
    // "entender" e "perguntar", nunca em "enganar": é a regra dos dois
    // projetos e da nossa ficha. O limite (2 por mês) é decisão do dono.
    orcamento: {
      title: T("Entenda o orçamento", "Understand the quote"),
      entrada: T("Tirar foto do orçamento e entender cada linha", "Snap the quote and understand every line"),
      entradaCurta: T("Analisar orçamento por foto", "Analyze a quote photo"),
      entradaSub: T("O Biela explica para que serve cada item e o que perguntar antes de aprovar.", "Biela explains what each item is for and what to ask before approving."),
      intro: T("Tire uma foto do orçamento da oficina, ou escolha uma da galeria. O Biela lê cada linha, explica para que serve, compara com a faixa da sua região quando houver referência e monta as perguntas para você fazer antes de aprovar.", "Take a photo of the shop's quote, or pick one from the gallery. Biela reads every line, explains what it's for, compares with your region's range when there is a reference and lists the questions to ask before approving."),
      camera: T("Tirar foto", "Take a photo"),
      galeria: T("Da galeria", "From gallery"),
      fotoPronta: T("Foto pronta. Dá para ler as letras? Se não der, tire outra.", "Photo ready. Can you read the text? If not, take another."),
      exemploTitulo: T("Exemplo de como fica", "Example of the result"),
      exemploItem: T("Pastilhas de freio dianteiras", "Front brake pads"),
      exemploExplica: T("São elas que apertam o disco e param o carro. Gastam com o uso, e trocar faz parte.", "They grip the disc and stop the car. They wear with use, and replacing them is normal."),
      exemploPergunta: T("Os discos foram medidos? Qual é a marca da pastilha?", "Were the discs measured? What brand are the pads?"),
      destaque: T("Recebeu um orçamento da oficina?", "Got a quote from the shop?"),
      destaqueSub: T("Tire uma foto e entenda cada item antes de aprovar.", "Take a photo and understand each item before approving."),
      analisar: T("Analisar orçamento", "Analyze quote"),
      analisando: T("O Biela está lendo o orçamento...", "Biela is reading the quote..."),
      gratisRestantes: T("{n} análises grátis restantes neste mês", "{n} free analyses left this month"),
      gratisUltima: T("Última análise grátis deste mês", "Last free analysis this month"),
      limite: T("Você usou as {n} análises grátis deste mês. Com o Premium, analise quantos orçamentos quiser.", "You used this month's {n} free analyses. With Premium, analyze as many quotes as you want."),
      limiteCta: T("Analisar sem limite", "Analyze without limits"),
      falhou: T("Não deu para analisar agora. Tente de novo em instantes; se a foto estiver escura ou tremida, tire outra.", "Couldn't analyze right now. Try again in a moment; if the photo is dark or blurry, take another."),
      ilegivel: T("Não encontrei um orçamento legível nesta foto. Tente com mais luz, o papel inteiro na tela e sem sombra.", "I couldn't find a readable quote in this photo. Try with more light, the whole sheet in frame and no shadow."),
      naoEhPainel: T("Esta foto parece do painel, e não de um orçamento. Conte ao Biela qual luz acendeu e o que o carro está fazendo.", "This photo looks like the dash, not a quote. Tell Biela which light came on and what the car is doing."),
      naoEhCarro: T("Esta foto parece do carro, e não de um orçamento. O Biela ainda não vê fotos de peças: conte a ele o que está acontecendo.", "This photo looks like the car, not a quote. Biela can't look at photos of parts yet: tell it what's going on."),
      contarAoBiela: T("Contar ao Biela", "Tell Biela"),
      entradaBielaSub: T("O papel ou a mensagem da oficina com os preços", "The shop's paper or message with the prices"),
      resumo: T("O que este orçamento faz", "What this quote does"),
      itens: T("Linha a linha", "Line by line"),
      total: T("Total lido", "Total read"),
      oficina: T("Oficina", "Shop"),
      faixa: T("Na sua região: {min} a {max}", "In your region: {min} to {max}"),
      faixaSemRegiao: T("Referência: {min} a {max}", "Reference: {min} to {max}"),
      somaDoServico: T("Serviço completo: {valor}", "Whole service: {valor}"),
      posicao: { abaixo: T("abaixo da faixa", "below the range"), dentro: T("dentro da faixa", "within the range"), acima: T("acima da faixa", "above the range") },
      atencao: T("Vale perguntar", "Worth asking"),
      perguntas: T("Perguntas para fazer na oficina", "Questions to ask the shop"),
      alerta: T("Item de segurança", "Safety item"),
      salvar: T("Salvar no histórico", "Save to history"),
      perguntarBiela: T("Perguntar mais ao Biela", "Ask Biela more"),
      bielaSeed: T("Sobre este orçamento:", "About this quote:"),
      outra: T("Analisar outro orçamento", "Analyze another quote"),
      aviso: T("O Biela explica e sugere perguntas; ele não sabe se o serviço é necessário sem ver o carro. As faixas são referência, não tabela. Uma IA lê a foto, e o Mentorque não guarda a imagem.", "Biela explains and suggests questions; it can't tell if the work is needed without seeing the car. Ranges are a reference, not a price list. An AI reads the photo, and Mentorque does not keep the image."),
      tipo: { peca: T("peça", "part"), servico: T("serviço", "service"), mao_de_obra: T("mão de obra", "labor"), outro: T("outro", "other") },
    },

    // As datas do carro (13/09/2026, peça 2 da rotina): IPVA, licenciamento,
    // seguro e CNH, no calendário de revisões, no Início a 30 dias, e como
    // aviso 30, 7 e 1 dia antes. Onde entra e por quê: docs/agentes/propostas/
    // rotina-do-carro.md.
    // A pesquisa curta (16/11/2026, plano de receita; lib/pesquisa/perguntas.ts).
    // As chaves das opções são as mesmas que a rota aceita e o banco guarda.
    pesquisa: {
      titulo: T("4 perguntas rápidas para melhorar o app", "4 quick questions to improve the app"),
      sub: T("Leva 30 segundos. Ajuda a decidir o que fazer a seguir no Mentorque.", "Takes 30 seconds. Helps us decide what to build next."),
      abrir: T("Responder", "Answer"),
      agoraNao: T("Agora não", "Not now"),
      perguntas: {
        sentir: T("Se o Mentorque deixasse de existir amanhã, como você se sentiria?", "If Mentorque disappeared tomorrow, how would you feel?"),
        gasto: T("Quanto você gastou com o carro (oficina e peças) nos últimos 3 meses?", "How much did you spend on your car (shop and parts) in the last 3 months?"),
        seguro: T("Seu carro tem seguro?", "Is your car insured?"),
        preco: T("Para resolver um problema do carro com a Biela, sem limite por 7 dias, quanto você pagaria?", "To solve a car problem with Biela, unlimited for 7 days, how much would you pay?"),
      },
      opcoes: {
        sentir: { muito: T("Muito decepcionado", "Very disappointed"), pouco: T("Um pouco decepcionado", "Somewhat disappointed"), nada: T("Não faria diferença", "Wouldn't matter") },
        gasto: { nada: T("Nada", "Nothing"), ate500: T("Até R$ 500", "Up to R$ 500"), ate2000: T("De R$ 500 a R$ 2.000", "R$ 500 to R$ 2,000"), mais: T("Mais de R$ 2.000", "Over R$ 2,000") },
        seguro: { sim: T("Sim", "Yes"), nao: T("Não", "No"), naosei: T("Não sei", "Not sure") },
        preco: { nada: T("Não pagaria", "Wouldn't pay"), ate5: T("Até R$ 5", "Up to R$ 5"), ate10: T("Até R$ 10", "Up to R$ 10"), ate20: T("Até R$ 20", "Up to R$ 20"), mais: T("Mais de R$ 20", "Over R$ 20") },
      },
      livre: T("O que faria você pagar pelo app? (opcional)", "What would make you pay for the app? (optional)"),
      enviar: T("Enviar", "Send"),
      enviando: T("Enviando…", "Sending…"),
      erro: T("Não consegui enviar agora. Tente de novo em instantes.", "Couldn't send right now. Please try again shortly."),
      obrigado: T("Obrigado! Sua resposta já está com a gente.", "Thanks! We've got your answer."),
    },

    datasDoCarro: {
      titulo: T("Datas do carro", "Car dates"),
      sub: T("Informe uma vez. O app avisa 30, 7 e 1 dia antes.", "Set them once. The app warns 30, 7 and 1 day before."),
      tipos: { ipva: T("IPVA", "Vehicle tax"), licenciamento: T("Licenciamento", "Registration"), seguro: T("Seguro", "Insurance"), cnh: T("CNH do motorista", "Driver's license") },
      informar: T("Informar", "Set"),
      venceEm: T("vence em {n} dias", "due in {n} days"),
      venceAmanha: T("vence amanhã", "due tomorrow"),
      venceHoje: T("vence hoje", "due today"),
      venceu: T("venceu há {n} dias", "overdue by {n} days"),
      valor: T("Valor (opcional, R$)", "Amount (optional, R$)"),
      valorPh: T("ex.: 1200", "e.g. 1200"),
      data: T("Vence em", "Due on"),
      salvar: T("Salvar", "Save"),
      remover: T("Remover esta data", "Remove this date"),
      salvo: T("Data guardada. Você recebe aviso 30, 7 e 1 dia antes, com os avisos ligados.", "Date saved. You'll get a heads-up 30, 7 and 1 day before, with notifications on."),
      homeTitulo: T("{tipo} do {carro} {quando}", "{carro} {tipo} {quando}"),
      homeSub: T("Toque para ver todas as datas", "Tap to see every date"),
      homeSubValor: T("{valor} · toque para ver todas as datas", "{valor} · tap to see every date"),
      avisoTitulo: T("{tipo} do {carro} vence em {n} dias", "{carro} {tipo} due in {n} days"),
      avisoAmanha: T("{tipo} do {carro} vence amanhã", "{carro} {tipo} due tomorrow"),
      avisoCorpo: T("Abra o Mentorque para ver o valor e as outras datas.", "Open Mentorque to see the amount and the other dates."),
      avisoCorpoEstimada: T("Data estimada pelo final da placa. Confira no Detran e ajuste no app.", "Date estimated from the plate's last digit. Check with the DMV and adjust in the app."),
      // Pelo final da placa (13/09/2026): estado e final uma vez, e o app
      // sugere IPVA e licenciamento pelo calendário do estado. Estimada
      // quando o calendário do ano ainda não saiu.
      placaTitulo: T("Pelo final da placa", "From the plate's last digit"),
      placaSub: T("Informe o estado e o final da placa. O app sugere a data pelo calendário do estado.", "Set the state and the plate's last digit. The app suggests the date from the state calendar."),
      uf: T("Estado", "State"),
      ufSelecione: T("Selecione", "Select"),
      finalDaPlaca: T("Final da placa", "Plate's last digit"),
      finalPh: T("ex.: 3", "e.g. 3"),
      sugerir: T("Sugerir a data", "Suggest the date"),
      sugestaoExata: T("Final {final} em {uf}: vence {data}, pelo calendário de {ano}.", "Digit {final} in {uf}: due {data}, per the {ano} calendar."),
      sugestaoEstimada: T("Final {final} em {uf}: costuma vencer perto de {data}. O calendário de {ano} ainda não saiu; a data é estimada pelo de {base}. Confira e ajuste se mudar.", "Digit {final} in {uf}: usually due around {data}. The {ano} calendar is not out yet; the date is estimated from {base}. Check and adjust if it changes."),
      faltaPenultimo: T("Em {uf}, a data também muda com o penúltimo número da placa. Esta é a mais cedo; com a placa inteira no cadastro do carro, o app acerta o dia.", "In {uf}, the date also depends on the plate's second-to-last digit. This is the earliest one; with the full plate on the car, the app gets the exact day."),
      semCalendario: T("Ainda não temos o calendário de {uf} para isto. Informe a data pelo site do Detran ou da Fazenda.", "We don't have the {uf} calendar for this yet. Enter the date from the DMV or tax site."),
      linhaSugestao: T("Pela placa: {data}{estimada}", "From the plate: {data}{estimada}"),
      estimadaCurta: T(" (estimada)", " (estimated)"),
      usar: T("Usar", "Use"),
      estimadaLinha: T("estimada pela placa", "estimated from the plate"),
      ufsCobertas: T("Calendários que o app já conhece: {ufs}.", "Calendars the app already knows: {ufs}."),
    },

    // O resumo do mês (13/09/2026, peça 3 da rotina): o card no Início na
    // primeira semana do mês, para quem teve lançamento no mês fechado.
    resumoDoMes: {
      titulo: T("{mes} do {carro}: {valor}", "{carro} in {mes}: {valor}"),
      sub: T("Combustível {combustivel} · serviços {servicos} · toque para ver o histórico", "Fuel {combustivel} · services {servicos} · tap to see the history"),
      // Com o modo motorista ligado e ganho no mês (peça 4).
      subMotorista: T("Ganhou {ganhou} · sobrou {sobrou} · {lucro} por km", "Earned {ganhou} · kept {sobrou} · {lucro} per km"),
    },

    // O modo motorista de aplicativo (13/09/2026, peça 4 da rotina). O card
    // do Início troca "custo do carro" por "hoje: ganhou, custou, sobrou".
    // Nunca inventa custo: sem dois abastecimentos, diz que falta.
    motorista: {
      perfilRotulo: T("Trabalho com o carro por aplicativo", "I drive for an app with this car"),
      perfilSub: T("O Início mostra o que o dia rendeu", "Home shows what the day earned"),
      cardTitulo: T("Hoje com o {carro}", "Today with the {carro}"),
      cardConta: T("Ganhou {ganhou} · custou {custou} · sobrou {sobrou}", "Earned {ganhou} · cost {custou} · kept {sobrou}"),
      cardSemCusto: T("Ganhou {ganhou} · {km} km · registre dois abastecimentos e o custo aparece", "Earned {ganhou} · {km} km · log two fill-ups and the cost shows up"),
      cardVazioTitulo: T("Quanto o {carro} rendeu hoje?", "How much did the {carro} earn today?"),
      cardVazioSub: T("Lance o que recebeu e os km. A conta do dia sai na hora.", "Log what you received and the km. The day's math comes back at once."),
      cardCta: T("Lançar o dia", "Log the day"),
      cardCtaAbasteci: T("Abasteci", "Filled up"),
      titulo: T("O dia de trabalho", "The work day"),
      intro: T("O que o aplicativo pagou e quantos km você rodou. Só isso.", "What the app paid and how many km you drove. That's it."),
      valor: T("Recebido no dia (R$)", "Received today (R$)"),
      valorPh: T("ex.: 240", "e.g. 240"),
      km: T("Km rodados no dia", "Km driven today"),
      kmPh: T("ex.: 180", "e.g. 180"),
      data: T("Data", "Date"),
      salvar: T("Salvar o dia", "Save the day"),
      valorInvalido: T("Digite o que recebeu, em reais.", "Type what you received."),
      kmInvalido: T("Digite os km rodados, em números.", "Type the km driven in numbers."),
      devolucaoTitulo: T("Registrado. O dia do {carro}:", "Saved. The {carro}'s day:"),
      sobrou: T("sobrou", "kept"),
      ganhouCustou: T("Ganhou {ganhou} · custou {custou}", "Earned {ganhou} · cost {custou}"),
      lucroPorKm: T("{valor} de lucro por km", "{valor} profit per km"),
      custoPorKm: T("Custo por km: {valor} ({detalhe})", "Cost per km: {valor} ({detalhe})"),
      soCombustivel: T("só combustível, sem reserva de manutenção ainda", "fuel only, no maintenance reserve yet"),
      comReserva: T("combustível {combustivel} + reserva de manutenção {reserva}", "fuel {combustivel} + maintenance reserve {reserva}"),
      semCusto: T("Ganhou {ganhou} em {km} km. O custo aparece depois de dois abastecimentos registrados.", "Earned {ganhou} over {km} km. The cost shows up after two logged fill-ups."),
      mes: T("Este mês: ganhou {ganhou}, sobrou {sobrou}", "This month: earned {ganhou}, kept {sobrou}"),
      pronto: T("Pronto", "Done"),
      verHistorico: T("Ver no histórico", "See in history"),
      apagar: T("Apagar este dia", "Delete this day"),
      apagado: T("Dia apagado.", "Day deleted."),
      naoEncontrado: T("Esse dia não está mais aqui.", "That day is no longer here."),
      linha: T("Dia de trabalho", "Work day"),
      linhaKm: T("{km} km rodados", "{km} km driven"),
      semCarro: T("Cadastre o carro para lançar o dia.", "Add the car to log the day."),
    },

    // O registro por foto (26/12/2026): cupom, bomba, nota da oficina ou
    // painel, num botão só. O km da foto SEMPRE pede a confirmação da pessoa.
    // Ver lib/foto/leitura.ts e components/app/LerFoto.tsx.
    leitura: {
      titulo: T("Preencher com uma foto", "Fill it in with a photo"),
      subAbastecimento: T("O cupom, a bomba ou o painel. Você confere antes de salvar.", "The receipt, the pump or the dash. You check before saving."),
      subServico: T("A nota da oficina ou o painel. Você confere antes de salvar.", "The shop invoice or the dash. You check before saving."),
      camera: T("Tirar foto", "Take a photo"),
      galeria: T("Da galeria", "From gallery"),
      outra: T("Faltou algo? Fotografe também o painel ou o cupom.", "Missing something? Snap the dash or the receipt too."),
      lendo: T("Lendo a foto...", "Reading the photo..."),
      privacidade: T("Uma IA lê a foto, e o Mentorque não guarda a imagem. Se aparecer CPF ou cartão, cubra antes.", "An AI reads the photo, and Mentorque does not keep the image. If an ID or card number shows, cover it first."),
      li: T("Li na foto: {campos}. Confira abaixo.", "Read from the photo: {campos}. Check below."),
      campos: { valor: T("valor", "amount"), litros: T("litros", "liters"), combustivel: T("combustível", "fuel"), data: T("data", "date"), km: T("km", "mileage"), oficina: T("oficina", "shop"), servicos: T("serviços", "services"), itens: T("itens", "items") },
      nada: T("Não encontrei os dados nesta foto. Tente com mais luz e o papel inteiro, ou preencha à mão.", "I couldn't find the details in this photo. Try with more light and the whole sheet, or fill it in by hand."),
      falhou: T("Não deu para ler agora. Tente de novo ou preencha à mão.", "Couldn't read it right now. Try again or fill it in by hand."),
      limite: T("Você já leu {n} fotos neste mês, que é o máximo. Dá para preencher à mão.", "You've read {n} photos this month, which is the maximum. You can fill it in by hand."),
      ehServico: T("Esta foto parece uma nota de oficina.", "This photo looks like a shop invoice."),
      irServico: T("Registrar como serviço", "Log it as a service"),
      ehAbastecimento: T("Esta foto parece de um abastecimento.", "This photo looks like a fill-up."),
      irAbastecimento: T("Registrar como abastecimento", "Log it as a fill-up"),
      kmDaFoto: T("Li {km} km na foto. Está certo?", "I read {km} km in the photo. Is that right?"),
      kmUltimo: T("A foto não mostra o km. {km} é o último que você informou: confira no painel.", "The photo doesn't show the mileage. {km} is the last one you gave: check the dash."),
      kmFalta: T("A foto não mostra o km. Digite o que está no painel.", "The photo doesn't show the mileage. Type what the dash shows."),
      kmMenor: T("É menor que o último registrado ({atual} km).", "It's lower than the last one recorded ({atual} km)."),
      kmSalto: T("É bem maior que o último registrado ({atual} km). Veja se não sobrou um número.", "It's much higher than the last one recorded ({atual} km). Check for an extra digit."),
      kmConfirmar: T("Confirmar {km} km", "Confirm {km} km"),
      kmConfirmado: T("Km confirmado", "Mileage confirmed"),
      kmAntes: T("Confirme o km para salvar.", "Confirm the mileage to save."),
    },

    // O caderno de gastos (13/09/2026): o abastecimento em três toques, com
    // custo por km na hora. Onde entra e por quê: docs/agentes/propostas/
    // rotina-do-carro.md. Grátis, por decisão do dono.
    combustivel: {
      cardTitulo: T("Custo do carro", "Car cost"),
      cardSemana: T("Esta semana: {valor}", "This week: {valor}"),
      cardPorKm: T("{valor} por km", "{valor} per km"),
      cardFaltaUm: T("Mais um abastecimento e o custo por km aparece", "One more fill-up and cost per km shows up"),
      cardPorKmPremium: T("custo por km no Premium", "cost per km with Premium"),
      cardVazioTitulo: T("Quanto o {carro} custa por km?", "How much does the {carro} cost per km?"),
      cardVazioSub: T("Registre o próximo abastecimento em três toques. O km entra no calendário de graça.", "Log the next fill-up in three taps. The mileage feeds the calendar for free."),
      cardCta: T("Abasteci", "I filled up"),
      cardCtaVazio: T("Registrar abastecimento", "Log a fill-up"),
      titulo: T("Abastecimento", "Fill-up"),
      intro: T("Valor, litros e o km do painel. Só isso.", "Amount, liters and the dash mileage. That's it."),
      valor: T("Valor pago (R$)", "Amount paid (R$)"),
      valorPh: T("ex.: 180", "e.g. 180"),
      litros: T("Litros (opcional)", "Liters (optional)"),
      litrosPh: T("ex.: 32,5", "e.g. 32.5"),
      km: T("Km do painel", "Dash mileage"),
      kmPh: T("último: {km} km", "last: {km} km"),
      data: T("Data", "Date"),
      combustivel: T("Combustível", "Fuel"),
      tipos: { gasolina: T("Gasolina", "Gasoline"), etanol: T("Etanol", "Ethanol"), diesel: T("Diesel", "Diesel"), gnv: T("GNV", "CNG"), outro: T("Outro", "Other") },
      salvar: T("Salvar abastecimento", "Save fill-up"),
      kmMenor: T("O km informado ({novo}) é menor que o registrado ({atual}). O km só anda para frente; confira o painel.", "The mileage entered ({novo}) is lower than the recorded one ({atual}). Mileage only goes up; check the dash."),
      valorInvalido: T("Digite o valor pago, em reais.", "Type the amount paid."),
      kmInvalido: T("Digite o km do painel, em números.", "Type the dash mileage in numbers."),
      devolucaoTitulo: T("Registrado. O {carro} hoje:", "Saved. Your {carro} today:"),
      porKm: T("por km", "per km"),
      consumo: T("{n} km por litro", "{n} km per liter"),
      mes: T("Este mês em combustível: {valor}", "Fuel this month: {valor}"),
      primeiro: T("Primeiro abastecimento guardado. O próximo destrava o custo por km e o consumo.", "First fill-up saved. The next one unlocks cost per km and consumption."),
      // O custo por km e o consumo são Premium desde 17/10/2026 (decisão do
      // dono); registrar e o gasto do mês continuam grátis. Ver
      // docs/agentes/propostas/o-que-sai-do-gratis.md.
      primeiroGratis: T("Primeiro abastecimento guardado. Do próximo em diante, o Premium mostra o custo por km e o consumo.", "First fill-up saved. From the next one on, Premium shows cost per km and consumption."),
      porKmPremium: T("Ver o custo por km e o consumo do {carro}", "See the {carro}'s cost per km and consumption"),
      kmCarimbado: T("O km do calendário foi atualizado para {km}.", "The calendar mileage was updated to {km}."),
      pronto: T("Pronto", "Done"),
      verHistorico: T("Ver no histórico", "See in history"),
      apagar: T("Apagar este abastecimento", "Delete this fill-up"),
      apagado: T("Abastecimento apagado.", "Fill-up deleted."),
      naoEncontrado: T("Esse abastecimento não está mais aqui.", "That fill-up is no longer here."),
      linha: T("Abastecimento", "Fill-up"),
      linhaLitros: T("{n} L", "{n} L"),
      faixaMes: T("Este mês: combustível {combustivel} · serviços {servicos}", "This month: fuel {combustivel} · services {servicos}"),
      semCarro: T("Cadastre o carro para registrar abastecimentos.", "Add the car to log fill-ups."),
    },

    checklist: {
      title: T("O que verificar", "What to check"),
      intro: T(
        "Estas são as áreas que têm relação com este problema: é aqui que a oficina deve olhar. Se sugerirem serviços fora desta lista, pergunte o motivo antes de aprovar.",
        "These are the areas related to this problem, this is where the shop should look. If they suggest work outside this list, ask why before approving."
      ),
      notes: T("Anotações do orçamento", "Quote notes"),
      notesPh: T("ex.: trocar só as dianteiras", "e.g. front pads only"),
      total: T("Valor total do orçamento (R$)", "Total quote (R$)"),
      totalPh: T("ex.: 480", "e.g. 480"),
      shop: T("Oficina", "Shop"),
      shopPh: T("Nome da oficina", "Shop name"),
      city: T("Cidade", "City"),
      saveToHistory: T("Salvar no histórico", "Save to history"),
      share: T("Compartilhar", "Share"),
      pdf: T("Exportar PDF / WhatsApp", "Export PDF / WhatsApp"),
      premiumNudge: T("Quer checklists completos, ilimitados e em PDF? Assine o Premium.", "Want complete, unlimited checklists in PDF? Subscribe."),
      lockedItems: T("Itens específicos (espessura mínima, tolerâncias) no Premium.", "Specific items (min thickness, tolerances) on Premium."),
    },

    health: {
      title: T("Saúde do seu", "Health of your"),
      scoreLabel: T("Saúde", "Health"),
      // Estado vazio: sem carro cadastrado a tela devolvia só o título.
      noCarTitle: T("Cadastre um carro para ver a saúde dele", "Add a car to see its health"),
      noCarBody: T(
        "A partir da marca, do ano e da quilometragem, o Mentorque calcula uma nota de saúde por sistema, motor, freios, suspensão, pneus e elétrica, e mostra o que está vencido.",
        "From the make, year and mileage, Mentorque computes a health score per system, engine, brakes, suspension, tires and electrical, and shows what's overdue."
      ),
      noCarCta: T("Cadastrar meu carro", "Add my car"),
      noCarBrowse: T("Antes disso, explore os problemas comuns", "Or browse common problems first"),
      attention: T("Pontos de atenção", "Points of attention"),
      allGood: T("Nenhum ponto crítico no momento. Continue registrando os serviços.", "Nothing critical right now. Keep logging services."),
      systemsTitle: T("Sistemas", "Systems"),
      seeRevisions: T("Ver próximas revisões", "See upcoming service"),
      quizCta: T("Fazer o Quiz de Saúde do carro", "Take the car Health Quiz"),
      quizCtaSub: T("10 perguntas para ter um diagnóstico mais preciso", "10 questions for a more accurate diagnosis"),
      quizRedo: T("Refazer o quiz de saúde", "Retake the health quiz"),
      quizBasedOn: T("Diagnóstico baseado no seu quiz", "Diagnosis based on your quiz"),
      quizProvisional: T("Provisório: faça o quiz para o cálculo real", "Provisional: take the quiz for the real score"),
      // A ressalva do km estimado (21/10/2026, varredura do QA). O cálculo cai
      // para "idade vezes 12.000" quando o odômetro não foi informado, e esse
      // componente tem o maior peso do risco. Sem esta linha a tela afirmava
      // "baseado no seu quiz" sobre um número que a pessoa nunca deu.
      quizKmEstimado: T(
        "A quilometragem foi estimada pela idade do carro. Informe o odômetro para o risco ficar real.",
        "Mileage was estimated from the car's age. Enter the odometer to make the risk figure real.",
      ),
      quizKmInformar: T("Informar o km agora", "Enter the mileage now"),
      quizKmPh: T("Km do painel hoje", "Odometer reading today"),
      quizKmSalvar: T("Salvar", "Save"),
      quizKmInvalido: T("Digite o km em números, ex.: 45300.", "Type the mileage in numbers, e.g. 45300."),
      quizTitle: T("Quiz de Saúde", "Health Quiz"),
      quizIntro: T("Responda com sinceridade: quanto mais preciso, melhor o diagnóstico.", "Answer honestly, the more accurate, the better the diagnosis."),
      quizSubmit: T("Ver resultado", "See result"),
      quizProgress: T("{a} de {b} respondidas", "{a} of {b} answered"),
      quizNow: T("Estado atual (VHS)", "Current condition (VHS)"),
      quizRisk: T("Risco futuro (VRI)", "Future risk (VRI)"),
      quizNowInfo: T(
        "VHS (Vehicle Health Score) mede o estado do carro HOJE: é a média ponderada das suas respostas do quiz com o histórico de manutenção. De 0 a 100%: quanto mais alto, melhor o estado atual.",
        "VHS (Vehicle Health Score) measures the car's condition TODAY: a weighted average of your quiz answers and the maintenance history. From 0 to 100%, the higher, the better."
      ),
      quizRiskInfo: T(
        "VRI (Vehicle Risk Index) estima o risco de problemas no FUTURO, olhando idade, quilometragem e a robustez do conjunto motor/câmbio. De 0 a 100: aqui, quanto MENOR o número, melhor.",
        "VRI (Vehicle Risk Index) estimates the risk of FUTURE problems, based on age, mileage and the robustness of the engine/transmission combo. From 0 to 100: here, the LOWER, the better."
      ),
      statusLabels: { ok: T("Em dia", "Up to date"), attention: T("Atenção", "Attention"), overdue: T("Verificar", "Check it") },
      systemLabels: {
        engine: T("Motor", "Engine"),
        brakes: T("Freios", "Brakes"),
        suspension: T("Suspensão", "Suspension"),
        tires: T("Pneus", "Tires"),
        electrical: T("Elétrica", "Electrical"),
      } as Record<SystemKey, string>,
      findings: {
        no_km: T("Informe o km atual para planejar melhor.", "Set the current mileage for better planning."),
        oil_overdue: T("Troca de óleo atrasada (~{n} km além do intervalo).", "Oil change overdue (~{n} km past the interval)."),
        oil_due_soon: T("Troca de óleo próxima (em ~{n} km).", "Oil change coming up (in ~{n} km)."),
        oil_unknown: T("Sem registro de troca de óleo.", "No oil change on record."),
        // Dizem POR QUE venceu. "Revisão periódica recomendada", sozinho, não
        // dava ao dono como conferir se procedia — e procedia pouco.
        revision_overdue_km: T("Revisão periódica vencida (~{n} km desde a última).", "Periodic service overdue (~{n} km since the last one)."),
        revision_overdue_time: T("Revisão periódica vencida por tempo ({n} meses desde a última).", "Periodic service overdue by time ({n} months since the last one)."),
        system_no_history: T("{s}: sem histórico registrado.", "{s}: no service on record."),
      } as Record<string, string>,
    },

    systemDetail: {
      state: T("Estado atual", "Current state"),
      recommendations: T("Recomendações", "Recommendations"),
      related: T("Histórico relacionado", "Related history"),
      addRelated: T("Adicionar serviço relacionado", "Add related service"),
      noHistory: T("Nenhum serviço registrado para este sistema.", "No services logged for this system."),
      lastAt: T("último em", "last at"),
      never: T("sem registro", "no record"),
    },

    // Pergunta que aparece ao entrar numa conta que já tem garagem, quando o
    // aparelho tem carros cadastrados como convidado.
    importar: {
      title: T("Levar para a sua conta?", "Add to your account?"),
      body: T(
        "Estes carros foram cadastrados neste aparelho antes de você entrar na conta. Marque os que são seus.",
        "These cars were added on this device before you signed in. Check the ones that are yours."
      ),
      aviso: T(
        "O que não for marcado não vai para a sua conta.",
        "Anything left unchecked will not be added to your account."
      ),
      servico: T("serviço no histórico", "service logged"),
      servicos: T("serviços no histórico", "services logged"),
      semServico: T("sem histórico", "no history"),
      importar: T("Levar os marcados", "Add the checked ones"),
      confirmar: T("Confirmar", "Confirm"),
      importarNenhum: T("Não levar nenhum", "Do not add any"),
      // O carro do aparelho é o mesmo que a conta já tem: a pessoa escolhe.
      repetido: T("A sua conta já tem este carro. O que fazer?", "Your account already has this car. What should we do?"),
      juntar: T("Juntar num só", "Merge into one"),
      juntarExplica: T(
        "O que foi feito neste aparelho entra no carro da conta. Nada é apagado.",
        "What was done on this device goes into the account's car. Nothing is deleted."
      ),
      soDaConta: T("Só o da conta", "Keep the account's"),
      soDaContaExplica: T(
        "O que foi feito neste aparelho não vai.",
        "What was done on this device is not added."
      ),
      soDoAparelho: T("Só o deste aparelho", "Keep this device's"),
      soDoAparelhoExplica: T(
        "O carro da conta sai, com o histórico dele.",
        "The account's car is removed, along with its history."
      ),
    },

    // Quiz diário. O tom aqui decide se a pessoa volta amanhã: a explicação
    // ensina, nunca corrige; errar não leva bronca; e a sequência é celebrada
    // sem virar chantagem ("não perca sua sequência!" é a frase que faz alguém
    // desinstalar em vez de voltar).
    quiz: {
      titulo: T("Pergunta do dia", "Question of the day"),
      abrirHome: T("Pergunta do dia", "Question of the day"),
      // O chip da barra de cima. Curto porque divide a linha com o carro e o sininho.
      chipTitulo: T("Quiz Diário", "Daily Quiz"),
      abrirHomeSub: T("Um minuto. Vale a sequência.", "One minute. Keeps your streak."),
      acertou: T("Acertou!", "Correct!"),
      errou: T("Não é essa", "Not this one"),
      // Depois de errar, o rótulo da opção certa. "A resposta é" e não "o
      // correto seria": a segunda soa como professor corrigindo prova.
      aRespostaE: T("A resposta é:", "The answer is:"),
      verAula: T("Ver a aula completa", "See the full lesson"),
      seguir: T("Seguir", "Continue"),
      // Sequência.
      sequenciaUm: T("1 dia seguido", "1 day in a row"),
      sequenciaN: T("{n} dias seguidos", "{n} days in a row"),
      sequenciaComecou: T("Sua sequência começou hoje", "Your streak starts today"),
      recorde: T("Seu recorde: {n}", "Your best: {n}"),
      recordeNovo: T("Novo recorde!", "New best!"),
      perdaoUsado: T(
        "Você faltou ontem e a sequência foi mantida. Todo mundo tem direito a um dia por semana.",
        "You missed yesterday and your streak was kept. Everyone gets one day a week."
      ),
      // Estatística do dia. Só aparece quando há gente suficiente; a tela
      // simplesmente omite a frase quando não há.
      placarCertos: T("{p}% acertaram hoje", "{p}% got it right today"),
      placarPoucos: T("Você foi um dos primeiros hoje", "You were one of the first today"),
      // Já respondeu.
      suaResposta: T("sua resposta", "your answer"),
      verAnteriores: T("Ver perguntas anteriores", "See earlier questions"),
      // Calendário do quiz.
      historicoTitulo: T("Perguntas anteriores", "Earlier questions"),
      historicoVazio: T(
        "As perguntas que você responder ficam guardadas aqui, e as que passaram continuam disponíveis.",
        "The questions you answer are kept here, and the ones you missed stay available."
      ),
      historicoLegendaAcerto: T("acertou", "correct"),
      historicoLegendaErro: T("errou", "wrong"),
      historicoLegendaAberto: T("em aberto", "unanswered"),
      historicoEscolhaDia: T("Toque num dia para ver ou responder", "Tap a day to see it or answer"),
      historicoDiaAberto: T("Você não respondeu neste dia", "You didn't answer on this day"),
      // A frase que evita a decepção de responder o passado esperando sequência.
      historicoSemSequencia: T(
        "Responder um dia que passou conta como estudo, mas não muda a sua sequência.",
        "Answering a past day counts as study, but doesn't change your streak."
      ),
      historicoForaDeAlcance: T("Fora do período disponível", "Outside the available period"),
      // A cerca do arquivo: grátis volta 7 dias, Premium volta tudo.
      historicoPremium: T(
        "No grátis, o calendário guarda 7 dias. Com o Premium, você volta em todas as perguntas desde o início.",
        "The free plan keeps 7 days. With Premium, you can go back to every question since the start."
      ),
      // O resumo é montado em duas metades justamente por causa da concordância:
      // "2 respondidas, 1 certas" está errado, e uma frase única não tem como
      // acertar os dois números ao mesmo tempo.
      historicoRespondidaUma: T("1 respondida", "1 answered"),
      historicoRespondidasN: T("{n} respondidas", "{n} answered"),
      historicoCertaUma: T("1 certa", "1 correct"),
      historicoCertasN: T("{n} certas", "{n} correct"),
      jaRespondeuTitulo: T("Você já respondeu hoje", "You've answered today"),
      jaRespondeuCorpo: T("A próxima sai amanhã. Vale a pena não perder.", "The next one is tomorrow. Worth not missing."),
      // Convite para ligar o aviso, mostrado depois de responder.
      // A frase é a do dono, palavra por palavra (07/09/2026). A anterior
      // ("Quer o de amanhã no celular?") economizava duas palavras e pagava
      // com a única que importa: o "de amanhã" sozinho não diz de quê.
      avisoTitulo: T("Quer receber a pergunta de amanhã?", "Want tomorrow's question?"),
      avisoCorpo: T(
        "A gente manda um aviso quando a pergunta do dia sair. Nada além disso.",
        "We'll send one notification when the day's question is out. Nothing else."
      ),
      // O CORPO DE QUEM ACABOU DE COMEÇAR (25/12/2026, aposta
      // `o-convite-do-quiz-nomeia-o-que-a-pessoa-acabou-de-fazer`).
      //
      // Medido no banco em 25/12: dos 470 convites na origem `quiz` desde
      // 19/10, **465 foram para alguém com 0 ou 1 dia de quiz**, e só 5 viram o
      // argumento da sequência abaixo. Ou seja: a casa escreveu um bom
      // argumento e ele alcança 1 de cada 100.
      //
      // E o portão do carro, com o MESMO componente e as MESMAS travas, aceita
      // ~45 de cada 100 contra ~10 aqui. A diferença que dá para ler no fonte é
      // que o `<CarHub />` passa texto próprio e interpola o nome do carro,
      // falando da coisa que a pessoa acabou de criar, e o `<Quiz />` caía no
      // texto genérico.
      //
      // O TÍTULO NÃO MUDA, DE PROPÓSITO: "Quer receber a pergunta de amanhã?" é
      // frase do dono, palavra por palavra, de 07/09/2026, e ele já trocou uma
      // pior por ela com o motivo escrito. Trocar a frase dele é decisão dele,
      // não desta cadeira. O que muda é o corpo, que era genérico para 99% de
      // quem lê.
      // CORRIGIDO EM 01/01/2027, pela revisão do dono de 28/12. A frase dizia
      // "Você acabou de responder a primeira", e este ramo atende QUALQUER um
      // com sequência abaixo de 2, o que inclui quem já respondeu antes e
      // perdeu a sequência. Para essa pessoa a frase era falsa.
      //
      // O TAMANHO, medido antes de consertar: dos 470 convites na origem `quiz`
      // desde 19/10, 5 foram para alguém com 2 ou mais dias de quiz no
      // histórico, ou seja no máximo 1 em cada 100 lia a frase falsa. Pequeno,
      // e frase falsa não tem tamanho aceitável quando o conserto é trocar duas
      // palavras.
      //
      // O conserto NÃO foi acrescentar estado ao componente (ele só recebe
      // `sequencia`, e saber "já respondeu antes" pediria outra informação):
      // foi escrever uma frase VERDADEIRA para o ramo inteiro. Quem chega aqui
      // acabou de responder a do dia, seja a primeira ou a quinta.
      avisoCorpoPrimeira: T(
        "Você respondeu a de hoje. A de amanhã sai de manhã, e o aviso é o que impede ela de passar batido. Nada além disso.",
        "You answered today's. Tomorrow's comes out in the morning, and the reminder is what keeps it from slipping by. Nothing else."
      ),
      // Depois de 2+ dias de sequência o convite muda de argumento: aí a
      // pessoa tem algo a perder, e falar disso é honesto em vez de genérico.
      avisoCorpoSequencia: T(
        "Você está com {n} dias seguidos. O aviso é o que evita perder a sequência por esquecimento.",
        "You're on {n} days in a row. The reminder is what keeps a forgotten day from breaking it."
      ),
      avisoSim: T("Quero o aviso", "Yes, remind me"),
      avisoNao: T("Agora não", "Not now"),
      // Texto do aviso que sai na bandeja do celular. Curto porque a bandeja
      // corta, e sem ameaça porque notificação que cobra vira notificação
      // desligada.
      avisoPushTitulo: T("Pergunta do dia", "Question of the day"),
      avisoPushCorpo: T("A de hoje já saiu. Um minuto e a sequência continua.", "Today's is out. One minute keeps your streak going."),
      // Faixa no calendário.
      faixaResponder: T("Responda a pergunta do dia", "Answer today's question"),
      faixaFeito: T("Pergunta de hoje: feita", "Today's question: done"),
      // Com a sequência no selo da direita, o subtítulo ficou livre para dizer
      // o que interessa depois de responder: existe uma amanhã.
      faixaFeitoSub: T("A próxima sai amanhã", "The next one is tomorrow"),
      // A primeira vez. Dois textos porque são dois momentos: quem acabou de
      // cadastrar o carro merece a ligação com o que acabou de fazer; quem não
      // cadastrou recebe no dia seguinte e precisa de um convite que funcione
      // sem esse gancho.
      primeiroComCarro: T(
        "Carro na garagem. Enquanto você está aqui, uma pergunta rápida:",
        "Car in the garage. While you're here, a quick question:"
      ),
      primeiroSemCarro: T(
        "Toda manhã tem uma pergunta nova sobre carro. Esta é a de estreia:",
        "Every morning there's a new question about cars. Here's your first:"
      ),
      // Desde 08/10/2026 a resposta do onboarding não abre a sequência: ela
      // nasce no primeiro quiz do dia, que está esperando logo ali.
      primeiroFecho: T(
        "É só isso: uma por dia, um minuto. A pergunta de hoje já está esperando, e errar não quebra a sequência.",
        "That's it: one a day, one minute. Today's question is already waiting, and getting it wrong doesn't break your streak."
      ),
      primeiroIrAoQuiz: T("Responder a de hoje", "Answer today's"),
    },

    // Sino do cabeçalho. Todo aviso aqui é derivado do estado atual do app
    // (ver lib/app/avisos.ts), então os textos falam de coisa que a pessoa
    // ainda pode resolver. Nada de "você perdeu": aviso que só informa perda é
    // cobrança.
    avisos: {
      titulo: T("Avisos", "Alerts"),
      abrir: T("Abrir avisos", "Open alerts"),
      dispensar: T("Dispensar aviso", "Dismiss alert"),
      vazioTitulo: T("Nada por aqui", "All clear"),
      vazioCorpo: T(
        "Revisão perto do prazo, cobrança chegando ou aula nova aparecem nesta lista.",
        "Service coming due, an upcoming charge or a new lesson show up in this list."
      ),
      // Dois pontos, e não "no {carro}": o nome vem do apelido que a pessoa
      // deu, e apelido não combina com preposição fixa. "Revisão vencida no A
      // moto" é o tipo de frase que denuncia o modelo de texto.
      revisaoVencidaTitulo: T("Revisão vencida: {carro}", "Service overdue: {carro}"),
      revisaoVencidaCorpo: T("1 item passou do prazo.", "1 item is past due."),
      revisaoVencidaCorpoN: T("{n} itens passaram do prazo.", "{n} items are past due."),
      revisaoPertoTitulo: T("Revisão chegando: {carro}", "Service coming up: {carro}"),
      revisaoPertoCorpo: T("1 item está perto do prazo.", "1 item is close to due."),
      revisaoPertoCorpoN: T("{n} itens estão perto do prazo.", "{n} items are close to due."),
      assinaturaTituloHoje: T("Sua assinatura renova hoje", "Your subscription renews today"),
      assinaturaTitulo1: T("Sua assinatura renova amanhã", "Your subscription renews tomorrow"),
      assinaturaTituloN: T("Sua assinatura renova em {dias} dias", "Your subscription renews in {dias} days"),
      assinaturaCorpo: T(
        "A cobrança entra nessa data. Dá para cancelar antes no seu perfil.",
        "The charge goes through on that date. You can cancel before then in your profile."
      ),
      versaoTitulo: T("Versão nova na loja", "New version in the store"),
      versaoCorpo: T("Atualize para pegar as correções.", "Update to get the fixes."),
      aulaTitulo: T("Aula nova: {titulo}", "New lesson: {titulo}"),
      aulaCorpo: T("Toque para abrir.", "Tap to open."),
      aulaCorpoN: T("E mais {n} novas em Estudos.", "And {n} more in Learn."),
    },

    // Volta do checkout. Textos escritos para NÃO mandar tentar de novo: o
    // pagamento pode já ter entrado, e foi assim que um cliente quase pagou
    // duas vezes em 25/08.
    checkout: {
      confirmandoTitulo: T("Confirmando seu pagamento", "Confirming your payment"),
      confirmandoCorpo: T(
        "Leva alguns segundos. Pode deixar esta tela aberta, não precisa pagar de novo.",
        "This takes a few seconds. You can leave this screen open, there's no need to pay again."
      ),
      liberadoTitulo: T("Premium liberado", "Premium unlocked"),
      liberadoCorpo: T(
        "Tudo certo, o acesso já está valendo nesta conta e em qualquer aparelho onde você entrar.",
        "All set. Your access is live on this account and on any device where you sign in."
      ),
      liberadoBotao: T("Começar", "Get started"),
      // Bloco das lojas, só no navegador. Duas coisas ao mesmo tempo: quem
      // pagou pelo site ainda não tem o app instalado, e quem já tem pode estar
      // com ele aberto em segundo plano desde antes da compra. O aviso de
      // fechar e abrir é para as versões que já estão nas lojas, anteriores à
      // reconferência automática ao voltar para o app.
      liberadoAppTitulo: T("Leve no celular", "Take it on your phone"),
      liberadoAppCorpo: T(
        "Entre com o mesmo e-mail e o Premium vem junto. Se o app já estiver aberto no celular, feche e abra de novo para o acesso aparecer.",
        "Sign in with the same email and Premium comes with it. If the app is already open on your phone, close it and open it again for the access to show up."
      ),
      liberadoAppAndroid: T("Baixar para Android", "Get it on Android"),
      liberadoAppApple: T("Baixar para iPhone", "Get it for iPhone"),
      demorouTitulo: T("Ainda confirmando", "Still confirming"),
      demorouCorpo: T(
        "O pagamento pode já ter entrado, então NÃO pague de novo. O acesso costuma aparecer em alguns minutos, e você vai receber o recibo por e-mail. Se não liberar, fale com a gente com o e-mail da compra em mãos.",
        "The payment may already have gone through, so do NOT pay again. Access usually appears within a few minutes and you'll get the receipt by email. If it doesn't unlock, contact us with the purchase email at hand."
      ),
      demorouBotao: T("Entendi", "Got it"),
    },

    history: {
      title: T("Calendário do carro", "Car calendar"),
      // A comparação com a região, logo depois de registrar um serviço com
      // valor. Faixa de referência, e a tela diz isso. Ver lib/app/precos.ts.
      comparacaoTitulo: T("{servico} na sua região", "{servico} in your area"),
      comparacaoTituloSemRegiao: T("{servico}: quanto costuma custar", "{servico}: what it usually costs"),
      comparacaoFaixa: T(
        "Em {regiao}, costuma ficar entre {min} e {max}.",
        "In {regiao}, it usually runs between {min} and {max}."
      ),
      comparacaoFaixaSemRegiao: T(
        "No Brasil, costuma ficar entre {min} e {max}. Informe seu estado no Perfil para a faixa da sua região.",
        "In Brazil, it usually runs between {min} and {max}. Set your state in the Profile for your area's range."
      ),
      comparacaoDentro: T("Você pagou {valor}: dentro da faixa.", "You paid {valor}: within the range."),
      comparacaoAbaixo: T(
        "Você pagou {valor}: abaixo da faixa. Bom negócio, ou vale conferir o que foi feito.",
        "You paid {valor}: below the range. A good deal, or worth checking what was done."
      ),
      comparacaoAcima: T(
        "Você pagou {valor}: acima da faixa. Pode ser peça original ou carro mais caro de manter; na próxima, vale pedir dois orçamentos.",
        "You paid {valor}: above the range. Could be original parts or a pricier car to maintain; next time, get two quotes."
      ),
      comparacaoNota: T(
        "Faixa de referência do Mentorque. Ela vai virar dado real com os registros de todo mundo, sem nome nem placa.",
        "Mentorque reference range. It will become real data from everyone's records, with no names or plates."
      ),
      // "Calendário do seu Golfinho": o título nomeia o carro ativo (pedido
      // do dono, 27/08). Com o seletor na barra de cima, o título é a
      // confirmação de qual carro a tela inteira está mostrando. Duas formas
      // por causa do gênero: "do seu" carro, "da sua" moto.
      titleCar: T("Calendário do seu {carro}", "Your {carro} calendar"),
      titleMoto: T("Calendário da sua {carro}", "Your {carro} calendar"),
      none: T("Nenhum serviço registrado ainda.", "No services logged yet."),
      add: T("Adicionar serviço", "Add service"),
      all: T("Todos", "All"),
      noCarTitle: T("Calendário vazio", "Empty calendar"),
      noCarBody: T("Cadastre seu carro para ter as informações!", "Add your car to see the info here!"),
      addCar: T("Cadastrar carro", "Add car"),
      // Convite do Premium para quem JÁ registrou serviços: a promessa
      // (relatório de gastos) só faz sentido com histórico na mão, e por isso
      // só aparece do segundo serviço em diante, longe do pedido de nota na
      // loja que acontece no primeiro. Rodada de 23/08.
      upsellHistorico: T(
        "Veja quanto já gastou com o carro e guarde histórico sem limite",
        "See how much you have spent and keep unlimited history",
      ),
      // O CALENDÁRIO COM A GRAMÁTICA DE TELA DE PRODUTO (06/10/2026,
      // docs/design/limpeza-visual-nubank.md): número grande em cima, atalhos,
      // filtros, linha do tempo. E o aviso do limite do grátis chega aos 18
      // registros, não como surpresa no 21.
      dozeMeses: T("Gastos em 12 meses", "Spend in 12 months"),
      porMes: T("{valor} por mês", "{valor} per month"),
      semGastoAinda: T("Registre um serviço ou um abastecimento e o total aparece aqui.", "Log a service or a fill-up and the total shows up here."),
      limiteProximo: T("Faltam {n} registros para o limite do grátis", "{n} entries left on the free limit"),
      limiteProximoSub: T("O Premium guarda o histórico sem limite", "Premium keeps unlimited history"),
      limiteCheio: T("Você chegou ao limite de {n} serviços do grátis", "You reached the free limit of {n} services"),
    },

    addService: {
      title: T("Adicionar serviço", "Add service"),
      noCarBody: T("Cadastre seu carro para registrar o serviço realizado.", "Add your car to log the service you had done."),
      editTitle: T("Editar serviço", "Edit service"),
      type: T("Tipo de serviço", "Service type"),
      services: T("Serviços realizados", "Services done"),
      servicesHint: T("Digite ou escolha: dá pra adicionar vários de uma vez.", "Type or pick: you can add several at once."),
      servicePh: T("Ex.: troca de óleo, pastilha de freio…", "e.g. oil change, brake pads…"),
      subsystem: T("Subsistema", "Subsystem"),
      systemGeneral: T("Geral", "General"),
      needService: T("Adicione ao menos um serviço.", "Add at least one service."),
      classify: T("Classificação", "Classification"),
      date: T("Data", "Date"),
      km: T("KM", "Mileage"),
      kmPh: T("ex.: 45000", "e.g. 45000"),
      shop: T("Oficina", "Shop"),
      shopPh: T("Nome da oficina", "Shop name"),
      total: T("Valor total (R$)", "Total (R$)"),
      totalPh: T("ex.: 250", "e.g. 250"),
      parts: T("Peças trocadas", "Parts replaced"),
      addPart: T("Adicionar peça", "Add part"),
      partName: T("Nome da peça", "Part name"),
      partValue: T("Valor", "Value"),
      notes: T("Observações", "Notes"),
      notesPh: T("ex.: feito na concessionária", "e.g. done at the dealership"),
      photo: T("Anexar foto da nota (opcional)", "Attach receipt photo (optional)"),
    },

    serviceDetail: {
      parts: T("Peças trocadas", "Parts replaced"),
      notes: T("Observações", "Notes"),
      photo: T("Foto da nota", "Receipt photo"),
      deleteConfirm: T("Excluir este serviço do histórico?", "Delete this service from the history?"),
      at: T("aos", "at"),
    },

    revisions: {
      title: T("Próximas revisões", "Upcoming service"),
      byKm: T("Baseadas no km atual", "Based on current mileage"),
      byTime: T("Baseadas no tempo", "Based on time"),
      none: T("Sem revisões pendentes. Mantenha o km atualizado.", "Nothing pending. Keep the mileage updated."),
      needKm: T("Informe o km atual para calcular as revisões.", "Set the current mileage to compute upcoming service."),
      setKm: T("Informar km", "Set mileage"),
      setPurchase: T("Quando você comprou o carro?", "When did you buy the car?"),
      setPurchaseCta: T("Informar data de compra", "Set purchase date"),
      planTitle: T("Plano do Biela para o seu {car}", "Biela's plan for your {car}"),
      planLoading: T("Biela está montando seu plano com o manual e seu histórico...", "Biela is building your plan from the manual and your history..."),
      fromManual: T("do manual", "from the manual"),
      general: T("geral", "general"),
      basedOn: T("Baseado no manual, no seu histórico, no km e no tempo de uso.", "Based on the manual, your history, mileage and time owned."),
      ownedFor: T("Você tem esse carro há {n}", "You've owned this car for {n}"),
      // Versão curta para o cartão do carro, que divide uma linha com o
      // percentual de saúde. A longa cabia enquanto o valor era "3 anos"; com
      // "menos de 1 mês" ela passou da borda no Android de 360px (relatado com
      // foto pelo dono em 30/08). Ao lado do ícone de calendário, a frase curta
      // diz a mesma coisa.
      ownedForShort: T("Com você há {n}", "Yours for {n}"),
      remind: T("Add. ao calendário", "Add to calendar"),
      reminded: T("Adicionado ao calendário", "Added to calendar"),
      didIt: T("Já fiz esse serviço", "I already did this"),
      statusLabels: { overdue: T("Vencida", "Overdue"), soon: T("Em breve", "Soon"), ok: T("Em dia", "OK"), unknown: T("A confirmar", "To confirm") },
      // O aviso de revisão vencida, um item por vez, às 9h do dia seguinte.
      // Sem cobrança: diz o que venceu e o que dá para fazer com isso.
      vencidaAvisoTitulo: T("{item} do {carro} venceu", "{item} on your {carro} is overdue"),
      vencidaAvisoCorpo: T(
        "Passou do prazo do manual. Toque para ver o que fazer e quanto costuma custar na sua região.",
        "Past the manual's interval. Tap to see what to do and what it usually costs in your area."
      ),
      ruleLabels: {
        oil: T("Troca de óleo", "Oil change"),
        airfilter: T("Filtro de ar", "Air filter"),
        brakes: T("Freios", "Brakes"),
        brakefluid: T("Fluido de freio", "Brake fluid"),
        timing: T("Correia/corrente", "Timing belt/chain"),
        tires: T("Pneus (rodízio/troca)", "Tires (rotation/replace)"),
        battery: T("Bateria", "Battery"),
      } as Record<string, string>,
      // Convite a cadastrar a última revisão, mostrado quando o plano está
      // rodando em estimativa (nenhum registro de serviço). Dispensável com X,
      // por veículo, e some sozinho quando o primeiro serviço é cadastrado.
      baseTitulo: T("Sabe quando foi a última revisão?", "Know when the last service was?"),
      baseCorpo: T(
        "Cadastre a última troca de óleo ou revisão, mesmo que de forma aproximada. A partir dela o plano passa a contar com as suas datas, em vez de estimativas.",
        "Log your last oil change or service, even roughly. From then on the plan runs on your real dates instead of estimates.",
      ),
      baseCta: T("Cadastrar última revisão", "Log last service"),
      overdueKm: T("vencida há {n} km", "{n} km overdue"),
      inKm: T("em {n} km", "in {n} km"),
      monthsAgo: T("última há {n} meses", "last done {n} months ago"),
      estCost: T("Custo estimado", "Estimated cost"),
      nudge: T("Assine o Premium para a lista completa de itens e o custo estimado do seu {car}.", "Subscribe for the full item list and estimated cost for your {car}."),
      // Prévia borrada do plano Premium (o que o assinante realmente recebe)
      previewTitle: T("Com o Premium, o plano do seu {car} fica assim", "With Premium, your {car}'s plan looks like this"),
      previewCta: T("Ver meu plano completo", "See my full plan"),
      // Bloco "Próximos serviços" na aba Histórico
      upcomingTitle: T("Próximos serviços", "Upcoming service"),
      nextInMonths: T("{n} meses para a próxima revisão por tempo", "{n} months until the next time-based service"),
      nextInOneMonth: T("1 mês para a próxima revisão por tempo", "1 month until the next time-based service"),
      nextThisMonth: T("Revisão por tempo vence este mês", "Time-based service is due this month"),
      nextOverdue: T("Revisão por tempo vencida há {n} meses", "Time-based service overdue by {n} months"),
      nextKmHint: T("Atualize o km para saber se precisa fazer antes.", "Update the mileage to see if it's needed sooner."),
      remindersTitle: T("No seu calendário", "On your calendar"),
      remindersEmpty: T("Nada agendado. Adicione em Próximas revisões.", "Nothing scheduled. Add from Upcoming service."),
      // Cada item do calendário passou a dizer QUANDO cai, em data e em km.
      // Antes era só o nome da regra e um botão "já fiz", que responde à
      // pergunta errada: quem abre ali quer saber quando precisa fazer.
      planPara: T("Prevista para {data}", "Due {data}"),
      planVencidaData: T("Estava prevista para {data}", "Was due {data}"),
      planEmKm: T("ou em {n} km", "or in {n} km"),
      planSoKm: T("Prevista em {n} km", "Due in {n} km"),
      planPassouKm: T("e o km já passou {n}", "and the mileage is {n} past"),
      planManualAmbos: T("a cada {meses} meses ou {km} km, segundo o manual", "every {meses} months or {km} km, per the manual"),
      planManualMeses: T("a cada {meses} meses, segundo o manual", "every {meses} months, per the manual"),
      planManualKm: T("a cada {km} km, segundo o manual", "every {km} km, per the manual"),
      planDesdeCompra: T("contado desde a compra do carro", "counted from when you bought the car"),
      planKmEstimado: T("km estimado: não há registro da última vez", "mileage estimated: no record of the last one"),
      planAvisamos: T("Avisamos você nesse dia", "We'll remind you that day"),
      planAvisoTitulo: T("{item} do seu {carro}", "{item} on your {carro}"),
      planAvisoCorpo: T("É hoje, segundo o plano do seu carro. Vale ligar para a oficina.", "It's due today, per your car's plan. Worth calling the shop."),
      planAvisosDesligados: T("Ligue as notificações no Perfil para ser avisado", "Turn notifications on in your profile to be reminded"),
      // A sugestão de resolver tudo numa ida só. O custo de levar o carro não
      // é o serviço, é o dia sem carro.
      visitaTitulo: T("Leve tudo numa visita só", "One trip, everything done"),
      visitaCorpo: T(
        "{lista} caem por perto. Levando no dia {data} você resolve tudo de uma vez.",
        "{lista} fall close together. Going on {data} settles them all at once.",
      ),
      visitaCorpoVencida: T(
        "{lista} já estão em cima da hora. Uma ida só resolve as duas.",
        "{lista} are already due. A single trip settles both.",
      ),
      visitaE: T("e", "and"),
      seeAllRevisions: T("Ver próximas revisões", "See upcoming service"),
      previewItems: [
        { item: T("Óleo e filtro: intervalo do seu motor", "Oil and filter: your engine's interval"), when: T("a cada 10.000 km ou 12 meses", "every 10,000 km or 12 months"), note: T("O manual do seu carro pede óleo 5W30 sintético; a oficina costuma oferecer o mineral, mais barato e fora de especificação.", "Your manual calls for 5W30 synthetic; shops often push cheaper mineral oil, out of spec."), cost: "R$ 210–390" },
        { item: T("Correia dentada: ponto crítico do seu motor", "Timing belt: critical point on your engine"), when: T("faltam ~18.000 km", "~18,000 km to go"), note: T("Neste motor a correia arrebenta sem aviso e danifica as válvulas. Não passe do intervalo.", "On this engine the belt snaps without warning and damages the valves. Don't exceed the interval."), cost: "R$ 780–1.600" },
        { item: T("Velas de ignição: pelo seu histórico", "Spark plugs: from your history"), when: T("previsto para os próximos 4 meses", "expected in the next 4 months"), note: T("Você registrou consumo alto: trocar as velas antes do previsto costuma resolver.", "You logged high consumption: replacing the plugs early usually fixes it."), cost: "R$ 160–320" },
      ],
      smartAlert: T("Pelo seu histórico, os freios devem pedir atenção nos próximos 10.000 km.", "Based on your history, brakes should need attention within the next 10,000 km."),
      cost: {
        oil: "R$ 180–350", airfilter: "R$ 60–140", brakes: "R$ 300–700", brakefluid: "R$ 120–260",
        timing: "R$ 600–1.500", tires: "R$ 800–2.000", battery: "R$ 350–700",
      } as Record<string, string>,
    },

    learn: {
      title: T("Estudos", "Studies"),
      searchPh: T("O que você quer aprender?", "What do you want to learn?"),
      forYourCar: T("Para o seu {car}", "For your {car}"),
      forYourCarSub: T("Selecionado pelo seu carro e pela saúde dele", "Picked for your car and its health"),
      tracks: T("Explorar por tema", "Browse by topic"),
      // Trilhas guiadas (cursos com ordem e progresso)
      coursesTitle: T("Trilhas", "Tracks"),
      coursesSub: T("Sequências com começo, meio e fim", "Sequences with a start, middle and end"),
      // Trilhas em linha (06/10/2026): cinco à vista, o resto atrás do toque.
      coursesAll: T("Ver todas as trilhas ({n})", "See all tracks ({n})"),
      coursesLess: T("Mostrar menos", "Show less"),
      courseProgress: T("{n} de {total} aulas", "{n} of {total} lessons"),
      // A trilha em ritmo: uma aula por dia, às 9h, como aviso. Ver
      // lib/app/ritmoDaTrilha.ts e a tela da trilha.
      ritmoTitulo: T("Uma aula por dia", "One lesson a day"),
      ritmoCorpo: T(
        "Às 9h, a próxima aula desta trilha chega como aviso. Cinco minutos, no seu ritmo.",
        "At 9am, the next lesson in this track arrives as a notification. Five minutes, at your pace."
      ),
      ritmoLigar: T("Quero", "Yes, please"),
      ritmoLigado: T("Ligado nesta trilha", "On for this track"),
      ritmoParar: T("Parar", "Stop"),
      ritmoTroca: T("Você já recebe outra trilha assim. Ligar esta troca a outra.", "You already get another track this way. Turning this on replaces it."),
      ritmoAvisoTitulo: T("Aula {n} de {total}: {aula}", "Lesson {n} of {total}: {aula}"),
      ritmoAvisoCorpo: T("{trilha}. Cinco minutos, no seu ritmo.", "{trilha}. Five minutes, at your pace."),
      courseStart: T("Começar", "Start"),
      courseContinue: T("Continuar", "Continue"),
      courseDoneBadge: T("Concluída", "Completed"),
      courseLessonCtx: T("Aula {n} de {total}", "Lesson {n} of {total}"),
      courseNext: T("Próxima aula", "Next lesson"),
      courseNextUp: T("A seguir na trilha", "Next in this track"),
      completeAndNext: T("Concluir e ir para a próxima", "Complete and go to the next"),
      relatedTitle: T("Continue por aqui", "Keep going"),
      courseLevels: { iniciante: T("Iniciante", "Beginner"), intermediario: T("Intermediário", "Intermediate"), avancado: T("Avançado", "Advanced") },
      courseDoneTitle: T("Trilha concluída! 🏁", "Track completed! 🏁"),
      courseDoneBody: T("Você fechou \"{t}\": todas as aulas concluídas. Já sabe mais do que a maioria dos donos de carro.", "You finished \"{t}\": every lesson done. You now know more than most car owners."),
      courseDoneCta: T("Ver outras trilhas", "See other tracks"),
      // Convite do Premium no momento em que a pessoa ACABOU de concluir uma
      // trilha: valor sentido primeiro, pedido depois (timing do pedido,
      // skill besci). Mapeado como oportunidade na rodada de 23/08.
      courseDoneUpsell: T(
        "Continue: trilhas completas e sem limite no Premium",
        "Keep going: full, unlimited tracks with Premium",
      ),
      recommended: T("Recomendados para o seu carro", "Recommended for your car"),
      all: T("Todos os conteúdos", "All content"),
      empty: T("Nada por aqui ainda.", "Nothing here yet."),
      searchEmpty: T("Nenhum conteúdo encontrado.", "No content found."),
      video: T("Vídeo", "Video"),
      article: T("Artigo", "Article"),
      checklist: T("Checklist", "Checklist"),
      need: T("Você vai precisar", "You'll need"),
      steps: T("Passo a passo", "Step by step"),
      level: T("Nível", "Level"),
      levels: { iniciante: T("Iniciante", "Beginner"), avancado: T("Avançado", "Advanced"), mecanico: T("Mecânico", "Mechanic") },
      levelLoading: T("Biela está adaptando os passos...", "Biela is adapting the steps..."),
      forYourCarCount: T("{n} conteúdos escolhidos pro seu carro", "{n} picks for your car"),
      safety: T("Dicas de segurança", "Safety tips"),
      complete: T("Marcar como concluído", "Mark as complete"),
      completed: T("Concluído", "Completed"),
      saveLater: T("Salvar para ver depois", "Save for later"),
      savedLabel: T("Salvo", "Saved"),
      pin: T("Fixar na Home", "Pin to Home"),
      pinned: T("Fixado na Home", "Pinned to Home"),
      savedTitle: T("Salvos", "Saved"),
      savedSub: T("Conteúdos que você guardou para ver depois.", "Content you saved for later."),
      viewSaved: T("Ver salvos", "View saved"),
      savedEmpty: T("Nada salvo ainda. Toque em \"Salvar para ver depois\" em qualquer conteúdo.", "Nothing saved yet. Tap \"Save for later\" on any content."),
    },
    biela: {
      cardTitle: T("Fala com o Biela", "Chat with Biela"),
      cardSub: T("Seu mecânico de IA: tira qualquer dúvida", "Your AI mechanic: ask anything"),
      title: T("Biela", "Biela"),
      contextPrefix: T("Sobre seu", "About your"),
      symptomsLink: T("Ver sintomas comuns, com causas e faixa de preço", "See common symptoms, with causes and price range"),
      // O botão de sintomas no cabeçalho do chat (06/10/2026): a tela de
      // sintomas é a tela 2 da aba Biela, alcançável sempre, não só no começo.
      sintomasAtalho: T("Sintomas comuns", "Common symptoms"),
      intro: T("Oi! Sou o Biela 🐻 Manjo tudo de mecânica. Me conta o que está acontecendo com o seu carro que eu te ajudo: pode perguntar de barulho, revisão, orçamento, o que for.", "Hi! I'm Biela 🐻 I know cars inside out. Tell me what's going on and I'll help: noises, service, quotes, anything."),
      inputPh: T("Pergunte ao Biela...", "Ask Biela..."),
      send: T("Enviar", "Send"),
      // O CONVITE QUE PEDE O CARRO DEPOIS DA RESPOSTA (28/09/2026).
      //
      // É a outra metade da troca de ordem do Início (ver `heroTitleEmpty`).
      // Aparece só para quem NÃO tem carro na garagem, e só depois de uma
      // resposta: até ali a pessoa não recebeu nada, e pedir cadastro antes de
      // entregar é exatamente o que fazia cinco em seis irem embora.
      //
      // O texto não diz "cadastre para continuar", porque não é verdade: ela
      // continua podendo perguntar. Ele diz o que MUDA se ela cadastrar, e o
      // que muda é real (a rota do Biela usa marca, modelo, ano, motorização e
      // o manual daquele carro quando existe).
      semCarroTitulo: T("Essa resposta serve para qualquer carro", "This answer fits any car"),
      semCarroCorpo: T(
        "Me diga qual é o seu e eu respondo pelo manual dele, com o que já foi feito e o que está vencendo.",
        "Tell me which one is yours and I'll answer from its manual, with what's been done and what's due.",
      ),
      semCarroCta: T("Cadastrar meu carro", "Add my car"),
      novaConversa: T("Nova conversa", "New chat"),
      thinking: T("Biela está pensando...", "Biela is thinking..."),
      suggestions: [
        T("Que barulho pode ser esse ao frear?", "What could this braking noise be?"),
        T("Quando devo trocar a correia?", "When should I change the belt?"),
        T("Esse orçamento está caro?", "Is this quote expensive?"),
        T("Como faço a revisão em dia?", "How do I keep service up to date?"),
      ],
      disclaimer: T("O Biela orienta, mas não substitui uma inspeção presencial em itens de segurança (freio, direção, airbag).", "Biela guides you, but doesn't replace an in-person inspection for safety items (brakes, steering, airbags)."),
      // 15/09/2026: o Biela entrou no gratuito com cinco perguntas por mês, e
      // os dois textos abaixo estavam errados para o mundo novo. O "hoje" do
      // saldo virou "neste mês", que é a janela que o servidor conta, e o
      // "recurso Premium" virou o que de fato acontece: as grátis acabaram.
      // Texto que diz uma janela e código que conta outra é reclamação certa.
      freeLeft: T("{n} perguntas grátis restantes neste mês", "{n} free questions left this month"),
      // O singular existe desde 05/11/2026, quando o grátis passou a ser UMA
      // pergunta: "1 perguntas grátis restantes" seria o primeiro texto que a
      // pessoa lê no Biela.
      freeLeftUm: T("1 pergunta grátis restante neste mês", "1 free question left this month"),
      freeOver: T("Suas perguntas grátis deste mês acabaram. No Premium a conversa com o Biela não tem limite.", "You've used your free questions this month. With Premium, chatting with Biela has no limit."),
      premiumCta: T("Conversar sem limites", "Chat without limits"),
      // A compra avulsa (09/11/2026): preços do dono de 05/11, em
      // lib/avulsa/direito.ts. O valor aparece aqui por extenso porque a
      // folha não consulta preço em lugar nenhum: o checkout cobra o mesmo
      // número, e conferir:avulsa cobra que os dois batem.
      // 16/11/2026, plano de receita: o passe vira o produto do MOMENTO do
      // problema ("Resolver este problema") e vem primeiro; os pacotes ficam
      // como a opção menor. Preço e o que libera não mudaram (direito.ts).
      avulsaTitulo: T("Sem assinatura: pague só por este problema", "No subscription: pay only for this problem"),
      avulsaPacote2: T("2 perguntas", "2 questions"),
      avulsaPacote10: T("10 perguntas", "10 questions"),
      avulsaPasse: T("Resolver este problema", "Solve this problem"),
      avulsaPasseSub: T("7 dias de Biela sem limite. Pergunte tudo e confira o orçamento da oficina antes de pagar.", "7 days of unlimited Biela. Ask everything and check the shop's quote before you pay."),
      avulsaOuPerguntas: T("Ou só algumas perguntas", "Or just a few questions"),
      avulsaPacoteSub: T("Sem prazo para usar", "No deadline to use them"),
      avulsaAbrindo: T("Abrindo o pagamento…", "Opening checkout…"),
      avulsaErro: T("Não consegui abrir o pagamento agora. Tente de novo em instantes.", "Couldn't open checkout right now. Please try again shortly."),
      avulsaConfirmando: T("Confirmando seu pagamento…", "Confirming your payment…"),
      avulsaConfirmada: T("Pronto, compra confirmada. Pode perguntar.", "Done, purchase confirmed. Go ahead and ask."),
      avulsaCancelada: T("Compra cancelada. Nada foi cobrado.", "Purchase cancelled. You were not charged."),
      avulsaPendente: T("O pagamento ainda não foi confirmado. Se você pagou, ele aparece aqui em alguns minutos.", "Payment not confirmed yet. If you paid, it will show up here in a few minutes."),
      restantesComCompra: T("{n} perguntas restantes", "{n} questions left"),
      restanteComCompraUm: T("1 pergunta restante", "1 question left"),
      passeAte: T("Passe ativo até {data}", "Pass active until {data}"),
      tetoDoPasse: T("Você chegou ao teto de 30 perguntas por dia do passe. Amanhã libera de novo.", "You've reached the pass limit of 30 questions per day. It resets tomorrow."),
      offlineNote: T("(Respondendo em modo básico, a IA completa com os manuais está sendo conectada.)", "(Answering in basic mode, the full AI with manuals is being connected.)"),
    },

    carSettings: {
      title: T("Configurações do carro", "Car settings"),
      data: T("Dados do carro", "Car data"),
      purchaseDate: T("Data de compra", "Purchase date"),
      purchaseHint: T("Ajuda a calcular revisões por tempo de uso.", "Helps compute time-based service."),
      notSet: T("Não informada", "Not set"),
      export: T("Exportar histórico em PDF", "Export history as PDF"),
      shareLink: T("Compartilhar link do histórico", "Share history link"),
      // Vendi o carro (arquivar mantendo o histórico)
      soldTitle: T("Não tenho mais este carro", "I no longer have this car"),
      soldCta: T("Marcar como vendido", "Mark as sold"),
      soldSheetTitle: T("Vendeu ou se desfez do carro?", "Sold or parted with the car?"),
      soldSheetBody: T("Ele sai da sua garagem e para de gerar revisões e alertas, mas todo o histórico, as notas e as memórias ficam guardados.", "It leaves your garage and stops generating service alerts, but the whole history, receipts and memories stay saved."),
      soldWhen: T("Quando foi?", "When was it?"),
      soldSave: T("Confirmar", "Confirm"),
      soldBadge: T("Vendido", "Sold"),
      soldOn: T("Vendido em {d}", "Sold on {d}"),
      unsoldCta: T("Voltei a ter este carro", "I have this car again"),
      danger: T("Zona de risco", "Danger zone"),
      deleteCar: T("Excluir carro", "Delete car"),
      deleteNote: T("Excluir apaga tudo para sempre. Se você só vendeu o carro, use \"Marcar como vendido\" acima.", "Deleting erases everything permanently. If you just sold the car, use \"Mark as sold\" above."),
      deleteConfirm: T("Isso apagará todo o histórico deste carro. Deseja continuar?", "This will erase all history for this car. Continue?"),
    },

    // Pedido de nota. A pergunta não cita a loja: mencioná-la antes da resposta
    // induz a nota, e é o que separa "perguntar" de "colher elogio".
    feedback: {
      pergunta: T("Como está sendo usar o Mentorque?", "How's Mentorque working out for you?"),
      subtitulo: T("Sua resposta chega direto para quem faz o app.", "Your answer goes straight to the people who build the app."),
      estrelaLabel: T("Dar nota {n} de 5", "Rate {n} out of 5"),
      depois: T("Agora não", "Not now"),

      // Nota 4 ou 5
      obrigadoTitulo: T("Que bom saber 🧡", "Great to hear 🧡"),
      obrigadoCorpo: T(
        "Se der um minuto, uma avaliação na loja ajuda outras pessoas a encontrarem o app.",
        "If you have a minute, a store review helps other people find the app."
      ),
      irParaLoja: T("Avaliar na App Store", "Review on the App Store"),
      // Cada loja pelo nome dela. Um rótulo só, dizendo "App Store", mandaria
      // metade dos usuários para uma loja que o aparelho deles não tem.
      irParaLojaPlay: T("Avaliar na Google Play", "Review on Google Play"),
      irParaLojaGenerico: T("Avaliar o app", "Rate the app"),
      // Desktop: sem loja no aparelho, mas a pessoa TEM conta numa das duas —
      // ela escolhe qual avaliar pelo navegador.
      escolhaLoja: T("Avaliar o app:", "Rate the app:"),
      lojaAndroid: T("Android", "Android"),
      lojaIphone: T("iPhone", "iPhone"),

      // Nota 1 a 3
      contaTitulo: T("O que deu errado?", "What went wrong?"),
      contaCorpo: T(
        "Escreva do seu jeito. Lemos tudo, e o que dá para consertar entra na fila.",
        "Write it however you like. We read everything, and what can be fixed gets queued."
      ),
      placeholder: T("O que te incomodou?", "What bothered you?"),
      emailLabel: T("Seu e-mail (opcional, para respondermos)", "Your email (optional, so we can reply)"),
      enviar: T("Enviar", "Send"),
      enviando: T("Enviando…", "Sending…"),
      enviado: T("Recebemos. Obrigado por escrever.", "Got it. Thanks for writing."),
      erro: T("Não deu para enviar. Tente de novo em instantes.", "Couldn't send. Try again in a moment."),
      // Continua disponível para quem deu nota baixa: esconder a loja de quem
      // está insatisfeito é o que a Apple trata como manipulação da avaliação.
      lojaMesmoAssim: T("Prefiro avaliar na loja", "I'd rather review on the store"),

      // Polegares na resposta do Biela
      bielaUtil: T("Resposta útil", "Helpful answer"),
      bielaInutil: T("Resposta ruim", "Poor answer"),
      // O 👎 sozinho só conta tristeza. O motivo é o que diz onde consertar.
      bielaPorQue: T("O que faltou?", "What was missing?"),
      bielaErrada: T("Errada", "Wrong"),
      bielaIncompleta: T("Não respondeu", "Didn't answer"),
      bielaConfusa: T("Confusa", "Confusing"),
      bielaComentario: T("Quer detalhar? (opcional)", "Want to add detail? (optional)"),
      bielaObrigado: T("Obrigado, isso ajuda o Biela a melhorar.", "Thanks, this helps Biela improve."),
    },

    profile: {
      title: T("Perfil", "Profile"),
      guest: T("Convidado", "Guest"),
      name: T("Seu nome", "Your name"),
      namePh: T("Como podemos te chamar?", "What should we call you?"),
      plan: T("Plano atual", "Current plan"),
      free: T("Plano gratuito", "Free plan"),
      premium: "Premium",
      renew: T("Renova em", "Renews on"),
      subscribe: T("Assinar Premium", "Subscribe to Premium"),
      manage: T("Gerenciar assinatura", "Manage subscription"),
      // Retenção pré-cancelamento (Android, assinatura da Play)
      manageStore: T("Gerenciar na Google Play", "Manage on Google Play"),
      saveTitle: T("Antes de você ir…", "Before you go…"),
      saveBody: T("Que tal ficar pagando menos? 2 meses do plano mensal com 30% de desconto, direto na sua conta da Play.", "How about staying for less? 2 months of the monthly plan at 30% off, right on your Play account."),
      saveCta: T("Aceitar {preco}/mês por 2 meses", "Take {preco}/mo for 2 months"),
      saveCtaNoPrice: T("Aceitar 30% off por 2 meses", "Take 30% off for 2 months"),
      saveNo: T("Quero cancelar mesmo assim", "I still want to cancel"),
      saveDone: T("Oferta aplicada! Obrigado por ficar. 💛", "Offer applied! Thanks for staying. 💛"),
      myCars: T("Meus carros", "My cars"),
      carsCount: T("{n} carro(s) cadastrado(s)", "{n} car(s) registered"),
      consulting: T("Consultoria e conteúdos exclusivos", "Consulting & exclusive content"),
      language: T("Idioma", "Language"),
      preferences: T("Preferências", "Preferences"),
      // O rótulo virou "Notificações" (pedido do dono, 28/08): o interruptor
      // passou a cobrir o lembrete do quiz, o aviso de cobrança e o push, e
      // "avisar antes de cobrar" descrevia só um deles.
      notifications: T("Notificações", "Notifications"),
      notificationsSub: T("Pergunta do dia e aviso antes de cobrar", "Daily question and a heads-up before charging"),
      // Ligar responde na tela (12/09/2026): quando sai o próximo aviso.
      avisosLigadosHoje: T("Avisos ligados. O próximo sai hoje às 9h", "Notifications on. The next one goes out today at 9am"),
      avisosLigadosAmanha: T("Avisos ligados. O próximo sai amanhã às 9h", "Notifications on. The next one goes out tomorrow at 9am"),
      // No navegador a linha aparece, mas sem interruptor: toggle que não
      // agenda nada é a promessa falsa que já nos mordeu (fim-do-lembrete-
      // falso, no caderno de experimentos).
      notificationsWeb: T("Disponível no aplicativo do celular", "Available in the mobile app"),
      // Quando o SISTEMA já negou: a folha de permissão só aparece uma vez;
      // depois disso, ligar o interruptor abre os ajustes do aparelho, e este
      // texto explica o que aconteceu (curto de propósito: a linha trunca).
      notifBloqueado: T("Bloqueado no aparelho: libere nos ajustes", "Blocked by the device: allow it in settings"),
      // Aviso que sai 2 dias antes do fim do teste. Escrito para ser honesto,
      // não para segurar: diz que a cobrança vem e onde cancelar. Texto de
      // retenção ("não perca seu acesso") no único momento em que a pessoa
      // confia no app é o que faz ela cancelar ali mesmo.
      avisoTesteTitulo: T("Seu teste grátis acaba em 2 dias", "Your free trial ends in 2 days"),
      avisoTesteCorpo: T(
        "Depois disso a cobrança entra automaticamente. Se não quiser continuar, dá para cancelar agora mesmo no app, em Perfil.",
        "After that the charge goes through automatically. If you'd rather not continue, you can cancel right now in the app, under Profile."
      ),
      units: T("Unidades", "Units"),
      metric: T("Métrico", "Metric"),
      imperial: T("Imperial", "Imperial"),
      location: T("Localização", "Location"),
      // Informações
      info: T("Informações", "Information"),
      about: T("Sobre o app", "About the app"),
      talkToUs: T("Fale com a gente", "Talk to us"),
      privacy: T("Política de privacidade", "Privacy policy"),
      // Fica no Perfil, e não só no paywall: quem já assina não passa mais pela
      // tela de compra, e era justamente o assinante — a pessoa com um contrato
      // em vigor — que ficava sem caminho nenhum para reler o que assinou.
      terms: T("Termos de uso", "Terms of use"),
      privacyFull: T("Ler a política completa", "Read the full policy"),
      adPrivacy: T("Preferências de anúncios", "Ad preferences"),
      rate: T("Avaliar o Mentorque", "Rate Mentorque"),
      version: T("Mentorque v{v}", "Mentorque v{v}"),
      aboutTitle: T("Sobre o Mentorque", "About Mentorque"),
      aboutBody: T(
        "O Mentorque é o seu copiloto para cuidar do carro com confiança: organize sua garagem, entenda sintomas, acompanhe revisões e aprenda mecânica no seu ritmo, tudo em português.\n\nNossa missão é deixar o cuidado com o carro simples, econômico e sem depender de achismo na oficina.",
        "Mentorque is your copilot to care for your car with confidence: organize your garage, understand symptoms, track services and learn mechanics at your pace, all in one place.\n\nOur mission is to make car care simple, affordable and free of guesswork at the shop."
      ),
      privacyTitle: T("Política de privacidade", "Privacy policy"),
      privacyBody: T(
        "Levamos sua privacidade a sério. Os dados da sua garagem ficam no seu aparelho e, se você criar uma conta, são sincronizados de forma segura para você acessar de outros dispositivos.\n\nNão vendemos seus dados e não usamos ferramentas de análise de terceiros. Suas perguntas ao Biela e os dados do carro são enviados a provedores de IA para gerar a resposta, sem o seu nome ou e-mail. Se você tocar em 👍 ou 👎 numa resposta, guardamos aquela pergunta e aquela resposta para melhorar o Biela, também sem o seu nome, e apagamos depois de 90 dias.\n\nNa versão gratuita do app Android exibimos anúncios do Google AdMob, que usa o identificador de publicidade do aparelho. Pedimos seu consentimento antes do primeiro anúncio e você pode rever a escolha em Preferências de anúncios. Assinantes Premium não veem anúncios.\n\nVocê pode excluir sua conta e seus dados a qualquer momento aqui no Perfil.",
        "We take your privacy seriously. Your garage data stays on your device and, if you create an account, is securely synced so you can access it from other devices.\n\nWe don't sell your data and use no third-party analytics. Your prompts to Biela and your car details are sent to AI providers to generate the answer, without your name or email. If you tap 👍 or 👎 on an answer, we store that question and answer to improve Biela, also without your name, and delete it after 90 days.\n\nIn the free Android app we show Google AdMob ads, which use your device's advertising identifier. We ask for your consent before the first ad and you can change it under Ad preferences. Premium subscribers see no ads.\n\nYou can delete your account and data at any time here in Profile."
      ),
      signOut: T("Sair", "Sign out"),
      reset: T("Apagar os dados deste aparelho", "Erase this device's data"),
      demo: "Demo",
      downgrade: T("Voltar ao grátis (demo)", "Back to free (demo)"),
      account: T("Detalhes da conta", "Account details"),
      email: T("E-mail", "Email"),
      emailPh: T("seu@email.com", "you@email.com"),
      stateLabel: T("Seu estado", "Your state"),
      stateSelect: T("Selecione", "Select"),
      notSet: T("Não informado", "Not set"),
      cancelPlan: T("Cancelar assinatura", "Cancel subscription"),
      cancelConfirm: T("Cancelar a assinatura? Você continua Premium até o fim do período já pago.", "Cancel the subscription? You keep Premium until the end of the paid period."),
      canceledNote: T("Assinatura cancelada. Você segue Premium até o fim do período.", "Subscription canceled. You stay Premium until the end of the period."),
      activeUntil: T("Premium ativo · renova em {d}", "Premium active · renews {d}"),
      expiresOn: T("Sua assinatura expira em {d}", "Your subscription expires on {d}"),
      reactivate: T("Continuar aproveitando tudo", "Keep enjoying everything"),
      seePlans: T("Ver planos", "See plans"),
      perksTitle: T("Seus benefícios", "Your benefits"),
      perksFreeTitle: T("Com o Premium você desbloqueia", "Premium unlocks"),
      perks: [
        T("Sintomas com todas as causas e preço por peça", "Symptoms with all causes and per-part pricing"),
        T("Saúde por sistema + projeção de custo", "Per-system health + cost projection"),
        T("Plano de revisão do seu modelo", "Maintenance plan for your model"),
        T("Histórico e relatórios ilimitados", "Unlimited history and reports"),
        T("Biblioteca de aulas completa", "Full lesson library"),
      ],
      driverDefault: T("Motorista", "Driver"),
      changePhoto: T("Trocar foto de perfil", "Change profile photo"),
      // A escolha entre câmera e galeria, que no Android precisa ser NOSSA: a
      // ponte do Capacitor só sabe abrir um dos dois, nunca oferecer os dois
      // (BridgeWebChromeClient.onShowFileChooser). No iPhone o próprio sistema
      // já pergunta, e lá esta folha não aparece.
      photoSheetTitle: T("Foto de perfil", "Profile photo"),
      photoCamera: T("Tirar uma foto", "Take a photo"),
      photoGallery: T("Escolher da galeria", "Choose from gallery"),
      accountTitle: T("Conta", "Account"),
      connectedWith: T("Conectado com {p}", "Connected with {p}"),
      changePassword: T("Trocar senha", "Change password"),
      passwordSent: T("Link enviado ✓", "Link sent ✓"),
      deleteAccount: T("Excluir conta", "Delete account"),
      deleteConfirm: T("Tem certeza? Isso apaga sua conta e todos os seus dados. Não dá pra desfazer.", "Are you sure? This deletes your account and all your data, it can't be undone."),
      // Login card (login-only, sem convidado)
      save: {
        title: T("Salve sua garagem", "Save your garage"),
        body: T("Entre para manter sua garagem e histórico seguros em qualquer aparelho.", "Sign in to keep your garage and history safe on any device."),
        cta: T("Entrar no Mentorque", "Sign in to Mentorque"),
      },
      // Card "Desbloqueie o Premium" em destaque (compacto)
      unlock: {
        title: T("Desbloqueie o Premium", "Unlock Premium"),
        body: T("Garagem ilimitada, conteúdos exclusivos e diagnóstico ilimitado com o Biela.", "Unlimited garage, exclusive content and unlimited diagnosis with Biela."),
        cta: T("Ver planos Premium", "See Premium plans"),
        benefits: [
          T("Garagem ilimitada", "Unlimited garage"),
          T("Conteúdos exclusivos para o seu carro", "Exclusive content for your car"),
          T("Diagnóstico ilimitado com o Biela", "Unlimited diagnosis with Biela"),
        ],
      },
      support: {
        title: T("Dúvidas ou sugestões?", "Questions or suggestions?"),
        subtitle: T("Fale direto com a gente", "Talk to us directly"),
        doubt: T("Dúvida", "Question"),
        suggestion: T("Sugestão", "Suggestion"),
        bug: "Bug",
        messagePh: T("Escreva sua mensagem aqui...", "Write your message here..."),
        // Obrigatório desde 10/10/2026: sem e-mail não há como responder, e
        // chegaram dúvidas que ficaram sem resposta por isso.
        emailPh: T("Seu e-mail, para a gente responder", "Your email, so we can reply"),
        emailRequired: T("Precisamos de um e-mail válido para responder você.", "We need a valid email to reply to you."),
        send: T("Enviar mensagem", "Send message"),
        sending: T("Enviando...", "Sending..."),
        empty: T("Escreva uma mensagem antes de enviar.", "Write a message before sending."),
        sent: T("Mensagem enviada! Obrigado: respondemos em breve. 🐻", "Message sent! Thanks: we'll reply soon. 🐻"),
        error: T("Não deu pra enviar agora. Tente de novo em instantes.", "Couldn't send right now. Please try again shortly."),
      },
      disclaimer: T(
        "Este app é independente e não possui vínculo com montadoras ou entidades oficiais. Marcas e modelos são citados apenas para fins informativos.",
        "This app is independent and not affiliated with automakers or official entities. Brands and models are cited for informational purposes only."
      ),
    },

    gamification: {
      // Level card (no Perfil)
      cardTitle: T("Sua jornada", "Your journey"),
      phaseLabel: T("SUA FASE", "YOUR PHASE"),
      next: T("Próximo: {phase}", "Next: {phase}"),
      pointsShort: "pts",
      toNext: T("Faltam {n} pts para {phase}", "{n} pts to {phase}"),
      maxLevel: T("Você chegou ao topo! 🏆", "You reached the top! 🏆"),
      howBtn: T("Como funciona?", "How it works?"),
      acervoBtn: T("Seu acervo", "Your collection"),

      // Fases (badges)
      phases: {
        aprendiz: { name: T("Aprendiz", "Beginner"), desc: T("O começo. Você acabou de chegar.", "The start. You just arrived.") },
        piloto: { name: T("Piloto", "Driver"), desc: T("Você pegou o ritmo dos primeiros cuidados.", "You're getting the hang of caring.") },
        cuidador: { name: T("Cuidador", "Caretaker"), desc: T("Cuidar do carro já virou rotina.", "Caring for your car is now routine.") },
        mecanico: { name: T("Mecânico de Garagem", "Garage Mechanic"), desc: T("Você domina o histórico e as revisões.", "You master history and services.") },
        mestre: { name: T("Mestre da Garagem", "Garage Master"), desc: T("Cuidado impecável, ano após ano.", "Flawless care, year after year.") },
        lenda: { name: T("Lenda Mentorque", "Mentorque Legend"), desc: T("Cuidado raro. O topo do Mentorque.", "Rare care. The top of Mentorque.") },
      } as Record<string, { name: string; desc: string }>,

      // "Como funciona?" — fases + atividades
      howTitle: T("Como as fases funcionam", "How phases work"),
      howIntro: T("Cada fase reflete o quanto você cuida do carro. Você avança conforme cuida.", "Each phase reflects how much you care for your car. You advance as you care."),
      phasesTitle: T("As fases", "The phases"),
      advanceTitle: T("O que faz você avançar", "What moves you forward"),
      activities: [
        { emoji: "🚗", label: T("Adicionar um carro à garagem", "Add a car to your garage"), pts: "+20" },
        { emoji: "🧾", label: T("Registrar um serviço no histórico", "Log a service in your history"), pts: "+15" },
        { emoji: "🪪", label: T("Completar seu perfil", "Complete your profile"), pts: "+15" },
        { emoji: "🔍", label: T("Fazer um diagnóstico de sintoma", "Run a symptom diagnosis"), pts: "+10" },
        { emoji: "📚", label: T("Concluir uma aula nos Estudos", "Finish a lesson in Studies"), pts: "+15" },
        { emoji: "💬", label: T("Tirar uma dúvida com o Biela", "Ask Biela a question"), pts: "+10" },
        { emoji: "✅", label: T("Manter a revisão em dia", "Keep your service on time"), pts: "+25" },
        { emoji: "🏅", label: T("Desbloquear um marco", "Unlock a milestone"), pts: "+5" },
      ],
      noRushTitle: T("Sem pressa", "No rush"),
      noRushBody: T("Sua fase mais alta fica sempre salva. Mesmo longe por um tempo, você não perde o nível.", "Your highest phase is always saved. Away for a while? You keep your level."),
      gotIt: T("Entendi", "Got it"),

      // "Seu acervo" — marcos & momentos
      acervoTitle: T("Seu acervo", "Your collection"),
      acervoIntro: T("Marcos e momentos da sua jornada cuidando do carro.", "Milestones and moments from your car-care journey."),
      tabMarcos: T("Marcos", "Milestones"),
      tabMomentos: T("Momentos", "Moments"),
      earnedCount: T("{n} de {total} conquistados", "{n} of {total} earned"),
      mark: T("Marcar", "Mark"),
      marked: T("Feito ✓", "Done ✓"),
      // Momentos (experiências com foto)
      momentsIntro: T("Momentos que você viveu com o carro. Registre e adicione uma foto.", "Moments you lived with your car. Register and add a photo."),
      tapToRegister: T("Toque para registrar", "Tap to register"),
      addPhoto: T("Adicionar foto", "Add photo"),
      changePhoto: T("Trocar foto", "Change photo"),
      photoSub: T("Adicione uma foto desse momento (opcional).", "Add a photo of this moment (optional)."),
      markLived: T("Marcar como vivido", "Mark as lived"),
      livedBadge: T("Vivido ✓", "Lived ✓"),
      removeMoment: T("Remover do acervo", "Remove from collection"),
      milestones: {
        // Marcos — cuidado / uso
        welcome: { title: T("Bem-vindo a bordo", "Welcome aboard"), desc: T("Você começou a cuidar do seu carro com o Mentorque.", "You started caring for your car with Mentorque.") },
        firstCar: { title: T("Primeiro carro", "First car"), desc: T("Você cadastrou seu primeiro carro na garagem.", "You registered your first car in the garage.") },
        named: { title: T("Batizou o carro", "You named it"), desc: T("Deu um apelido carinhoso pro seu carro.", "Gave your car a nickname.") },
        profileDone: { title: T("Perfil completo", "Complete profile"), desc: T("Nome, e-mail e estado preenchidos.", "Name, email and state all set.") },
        firstService: { title: T("Primeiro registro", "First log"), desc: T("Você registrou o primeiro serviço no histórico.", "You logged your first service in the history.") },
        fiveServices: { title: T("Cinco serviços", "Five services"), desc: T("Cinco serviços registrados. Histórico ganhando forma!", "Five services logged. Your history is taking shape!") },
        garageFull: { title: T("Garagem cheia", "Full garage"), desc: T("Três ou mais carros na sua garagem.", "Three or more cars in your garage.") },
        tenServices: { title: T("Histórico de mestre", "Master history"), desc: T("Dez serviços registrados. Cuidado exemplar!", "Ten services logged. Exemplary care!") },
        supporter: { title: T("Apoiador Premium", "Premium supporter"), desc: T("Você desbloqueou o Premium e apoia o projeto.", "You unlocked Premium and support the project.") },
        firstMonth: { title: T("Um mês juntos", "One month together"), desc: T("Um mês cuidando do carro por aqui.", "A month of caring for your car here.") },
        firstYear: { title: T("Um ano juntos", "One year together"), desc: T("Um ano de estrada ao lado do Mentorque.", "A year on the road with Mentorque.") },
        // Marcos — o motorista marca
        onTime: { title: T("Revisão em dia", "Service on time"), desc: T("Fez a revisão dentro do prazo recomendado.", "Did the service within the recommended window.") },
        streak: { title: T("Sequência de cuidados", "Care streak"), desc: T("Vários cuidados seguidos, sem deixar passar.", "Several cares in a row, nothing slipping.") },
        explorer: { title: T("Explorador dos Estudos", "Studies explorer"), desc: T("Concluiu aulas e aprendeu sobre o seu carro.", "Finished lessons and learned about your car.") },
        diagnostician: { title: T("Bom de diagnóstico", "Sharp diagnostician"), desc: T("Investigou sintomas e resolveu problemas.", "Investigated symptoms and solved problems.") },
        comeback: { title: T("Você voltou", "You're back"), desc: T("Retomou os cuidados depois de um tempo longe.", "Back to caring after some time away.") },
        // Momentos — experiências (com foto)
        firstTrip: { title: T("Primeira viagem", "First trip"), desc: T("Sua primeira viagem de verdade com ele.", "Your first real trip together.") },
        roadTrip: { title: T("Pegou a estrada", "Hit the road"), desc: T("Encarou uma viagem longa de carro.", "Took on a long road trip.") },
        firstWash: { title: T("Primeira lavagem", "First wash"), desc: T("Deixou ele brilhando pela primeira vez.", "Made it shine for the first time.") },
        nightDrive: { title: T("Rolê à noite", "Night drive"), desc: T("Uma volta noturna, só você e o carro.", "A night drive, just you and the car.") },
        rain: { title: T("Encarou a chuva", "Braved the rain"), desc: T("Dirigiu com firmeza no tempo fechado.", "Drove steady through the rain.") },
        sunset: { title: T("Pôr do sol na estrada", "Sunset on the road"), desc: T("Aquela vista de tirar o fôlego pela janela.", "That breathtaking view through the window.") },
        fullTank: { title: T("Tanque cheio, mundo aberto", "Full tank, open road"), desc: T("Aquele sentimento de tanque cheio e liberdade.", "That full-tank feeling of freedom.") },
        accessory: { title: T("Primeiro upgrade", "First upgrade"), desc: T("Um acessório ou melhoria nova pro carro.", "A new accessory or upgrade for the car.") },
      } as Record<string, { title: string; desc: string }>,
    },

    subscribe: {
      title: T("Assine o Mentorque", "Subscribe to Mentorque"),
      intro: T("Destrave tudo para cuidar do seu carro com confiança.", "Unlock everything to care for your car with confidence."),
      benefits: [
        T("Diagnósticos avançados", "Advanced diagnostics"),
        T("Checklists ilimitados para oficina", "Unlimited shop checklists"),
        T("Histórico ilimitado de serviços", "Unlimited service history"),
        T("Conteúdo exclusivo para o seu carro", "Exclusive content for your car"),
        T("Ultrapersonalização (motor + versão)", "Ultra-personalization (engine + version)"),
        T("Consultoria com a equipe e o creator", "Consulting with the team and creator"),
      ],
      monthly: { name: T("Mensal", "Monthly"), price: "R$ 29,90", note: T("por mês", "per month") },
      annual: { name: T("Anual", "Annual"), price: "R$ 239,90", note: T("por ano", "per year"), save: T("economia de 33%", "save 33%") },
      cta: T("Assinar agora", "Subscribe now"),
      working: T("Abrindo o pagamento...", "Opening checkout..."),
      checkoutError: T("Não foi possível iniciar o pagamento. Tente novamente.", "Couldn't start checkout. Please try again."),
      needLogin: T("Entre na sua conta para assinar.", "Sign in to subscribe."),
      later: T("Talvez depois", "Maybe later"),
      terms: T("Termos e política de privacidade", "Terms & privacy policy"),
      restore: T("Restaurar compra", "Restore purchase"),
      loadingIap: T("Carregando os planos…", "Loading plans…"),
      privacyLink: T("Política de Privacidade", "Privacy Policy"),
      termsLink: T("Termos de Uso", "Terms of Use"),
      // Ficha da assinatura exibida no fluxo de compra do app da Apple.
      //
      // A diretriz 3.1.2(c) exige que título, duração e preço estejam VISÍVEIS
      // dentro do app, junto dos links para os termos e a privacidade. O preço
      // vem da própria Apple (`product.priceString`), então o que fica aqui é o
      // nome e o prazo — o resto o paywall preenche.
      iapProduct: T("Mentorque Premium", "Mentorque Premium"),
      iapAnnualLength: T("Assinatura de 12 meses, renovação automática", "12-month subscription, auto-renewing"),
      iapMonthlyLength: T("Assinatura de 1 mês, renovação automática", "1-month subscription, auto-renewing"),
      iapRenewNote: T(
        "A renovação é automática, pela sua conta Apple, salvo cancelamento até 24 horas antes do fim do período. Gerencie em Ajustes → Assinaturas.",
        "Renews automatically through your Apple account unless cancelled at least 24 hours before the end of the period. Manage in Settings → Subscriptions."
      ),
      // O mesmo aviso, para quem comprou pela Play. Cada loja tem a sua conta e
      // o seu lugar de cancelar — mandar um usuário Android para "Ajustes →
      // Assinaturas" do iPhone é instrução para um aparelho que ele não tem.
      iapRenewNotePlay: T(
        "A renovação é automática, pela sua conta do Google Play, salvo cancelamento até 24 horas antes do fim do período. Gerencie na Play Store → Pagamentos e assinaturas.",
        "Renews automatically through your Google Play account unless cancelled at least 24 hours before the end of the period. Manage in Play Store → Payments and subscriptions."
      ),
      // Paywall com teste grátis
      trialTitle: T("Experimente o Premium", "Try Premium"),
      trialDays: 7,
      bullets: [
        T("Cancele a qualquer momento", "Cancel anytime"),
        T("Diagnóstico rápido e soluções na hora", "Fast diagnosis, instant solutions"),
        T("Informações detalhadas sobre o seu carro", "Detailed info about your car"),
      ],
      // Os mesmos dois depoimentos reais do onboarding (04/10/2026): trechos
      // literais de avaliações públicas da App Store BR, com o apelido de quem
      // escreveu. Antes eram dois inventados.
      testimonials: [
        { quote: T("Consegui economizar. Muito bom para gerenciar revisões e troca de óleo e coisas do tipo.", "I managed to save money. Great for managing services, oil changes and things like that."), name: "munizluiz, via App Store" },
        { quote: T("Eu não conheço nada sobre carro e mecânica, e com os vídeos do app tenho aprendido cada vez mais.", "I know nothing about cars and mechanics, and with the app's videos I've been learning more and more."), name: "aminoru, via App Store" },
      ],
      knowTitle: T("Conheça o Mentorque Premium", "Meet Mentorque Premium"),
      ltd: "Ltd",
      // A TABELA DIZ O QUE O CÓDIGO FAZ (17/10/2026). Duas linhas mentiam para
      // menos: o Biela aparecia trancado com 5 perguntas grátis, e o plano de
      // revisão aparecia trancado existindo no grátis (o Premium tem o feito
      // por IA). E os lembretes diziam "Ltd" sem limite nenhum no código.
      // Junto entraram os limites novos da decisão do dono de 17/10: 3
      // perguntas ao Biela por mês, a segunda consulta de sintoma com a causa
      // mais provável, e o custo por km só no Premium. `nota` troca o "Ltd"
      // pelo limite quando ele cabe na célula.
      features: [
        { icon: "clock", label: T("Registrar serviços e abastecimentos", "Log services and fill-ups"), free: "check" },
        { icon: "calendar", label: T("Lembretes de revisão", "Service reminders"), free: "check" },
        { icon: "spark", label: T("Perguntas ao Biela", "Questions to Biela"), free: "ltd", nota: T("1/mês", "1/mo") },
        { icon: "diagnose", label: T("Todas as causas de cada sintoma", "Every cause of each symptom"), free: "ltd" },
        { icon: "gauge", label: T("Custo por km e consumo", "Cost per km and consumption"), free: "lock" },
        { icon: "gauge", label: T("Saúde por sistema", "Per-system health"), free: "ltd" },
        { icon: "book", label: T("Plano de revisão feito para o seu carro", "Service plan made for your car"), free: "ltd" },
        { icon: "book", label: T("Biblioteca de aulas completa", "Full lesson library"), free: "ltd" },
      ] as { icon: string; label: string; free: "check" | "ltd" | "lock"; nota?: string }[],
      // Era um interruptor "Lembrar antes do teste terminar" que NÃO agendava
      // aviso nenhum (estado morto na tela). Prometer aviso e não avisar é o
      // caminho curto para a cobrança surpresa e a avaliação de uma estrela.
      // Virou a informação verdadeira que responde ao mesmo medo: o controle
      // do cancelamento está com a pessoa, e ela sabe onde. Quando existir
      // notificação local de verdade no app, o lembrete volta como recurso.
      reminder: T(
        "Cancele quando quiser pelo Perfil, sem falar com ninguém.",
        "Cancel anytime from your Profile, no need to talk to anyone.",
      ),
      trialCta: T("Começar {n} dias grátis", "Start {n}-day free trial"),
      // `{preco}` é substituído por quem desenha a tela: na web pelo preço do
      // Stripe, no app da loja pelo `priceString` que a própria loja devolve.
      //
      // Estava escrito à mão ("R$ 239,90") e isso punha DOIS preços diferentes
      // na mesma tela assim que a loja cobrasse outro valor — o cartão do plano
      // dizendo um, a letra miúda dizendo outro. Além de confundir, é o tipo de
      // contradição que a revisão da Apple trata como preço incorreto (3.1.2(c)).
      trialFine: T("Após o período grátis, {preco} cobrado anual. Cancele quando quiser.", "After the free trial, {preco} billed yearly. Cancel anytime."),
      trialFineMonthly: T("Após o período grátis, {preco} por mês. Cancele quando quiser.", "After the free trial, {preco} per month. Cancel anytime."),
      // Para quem a loja NÃO oferece o teste (já assinou antes): a tela não
      // promete o que a folha do Google não vai dar (18/10/2026).
      ctaSemTeste: T("Assinar o Premium", "Subscribe to Premium"),
      fineSemTeste: T("{preco} cobrado anual, a partir de hoje. Cancele quando quiser.", "{preco} billed yearly, starting today. Cancel anytime."),
      fineSemTesteMonthly: T("{preco} por mês, a partir de hoje. Cancele quando quiser.", "{preco} per month, starting today. Cancel anytime."),
      planAnnual: T("Anual", "Yearly"),
      planAnnualPrice: T("R$ 239,90/ano", "R$ 239.90/yr"),
      planAnnualNote: T("R$ 19,99/mês", "R$ 19.99/mo"),
      planBadge: T("Melhor preço", "Best value"),
      planMonthly: T("Mensal", "Monthly"),
      planMonthlyPrice: T("R$ 29,90/mês", "R$ 29.90/mo"),
      // Pop-up de saída do paywall — oferta de 10% de desconto
      exitTitle: T("Desbloqueie o Mentorque Premium com 10% de desconto 🔥", "Unlock Mentorque Premium with 10% off 🔥"),
      exitSub: T("Desbloqueie os recursos premium hoje mesmo por um preço especial. Válido somente para hoje!", "Unlock premium features today at a special price. Today only!"),
      exitExpires: T("Oferta expira em", "Offer expires in"),
      exitBadge: T("10% OFF", "10% OFF"),
      exitPrice: T("R$ 215,91/ano", "R$ 215.91/yr"),
      exitCta: T("Continuar", "Continue"),
      exitFine: T("Cobrança de R$ 215,91 por ano, cancelamento a qualquer momento.", "Billed R$ 215.91 per year, cancel anytime."),
      // Oferta final (tela cheia) — 25% OFF após rejeitar a primeira
      exit2Ribbon: T("OFERTA ÚNICA 🔥", "ONE-TIME OFFER 🔥"),
      exit2Title: "25% OFF 🎉",
      exit2Warn: T("Se sair, perderá esta oferta!", "Leave now and you lose this offer!"),
      exit2Best: T("NOSSA MELHOR OFERTA!", "OUR BEST OFFER!"),
      exit2Old: "R$ 239,90",
      exit2Price: T("R$ 179,90/ano", "R$ 179.90/yr"),
      exit2Fine: T("Cobrança de R$ 179,90 por ano, cancelamento a qualquer momento.", "Billed R$ 179.90 per year, cancel anytime."),
      exit2Cta: T("Aproveitar a oferta", "Claim the offer"),
      exit2Skip: T("Desperdiçar esta oferta única", "Waste this one-time offer"),
      exit2Agree: T("Ao continuar, você concorda com nossos", "By continuing, you agree to our"),
      // Modo leitor (app da loja) — sem compra dentro do app
      readerTitle: T("Assinatura indisponível neste app", "Subscription not available in this app"),
      readerBody: T("O Mentorque Premium não está disponível para compra nesta versão do aplicativo. Se você já é assinante, entre na sua conta e todos os recursos serão liberados automaticamente.", "Mentorque Premium can't be purchased in this version of the app. If you're already a subscriber, sign in and everything unlocks automatically."),
      readerOk: T("Entendi", "Got it"),
      // O corpo manda "entre na sua conta" — e a tela precisa ter esse caminho.
      // Sem ele o texto pedia uma coisa impossível de fazer dali.
      readerSignIn: T("Entrar na minha conta", "Sign in to my account"),
      readerRefresh: T("Já sou assinante: atualizar", "I'm already a subscriber: refresh"),
      readerChecking: T("Conferindo…", "Checking…"),
      readerNotFound: T("Não encontramos uma assinatura ativa nesta conta.", "We couldn't find an active subscription on this account."),
      compareTitle: T("Free vs Premium", "Free vs Premium"),
      colFree: T("Grátis", "Free"),
      colPremium: "Premium",
      compare: [
        { label: T("Carros", "Cars"), free: T("Até 2", "Up to 2"), premium: T("Ilimitados", "Unlimited") },
        { label: T("Diagnósticos", "Diagnostics"), free: T("Básicos", "Basic"), premium: T("Avançados e personalizados", "Advanced & personalized") },
        { label: T("Checklist p/ oficina", "Shop checklist"), free: T("Básico", "Basic"), premium: T("Completo + PDF", "Full + PDF") },
        { label: T("Histórico de serviços", "Service history"), free: T("Até 20", "Up to 20"), premium: T("Ilimitado + relatórios", "Unlimited + reports") },
        { label: T("Saúde do carro", "Car health"), free: T("Genérica", "Generic"), premium: T("Por sistema + projeção", "Per system + projection") },
        { label: T("Conteúdo", "Content"), free: T("Limitado", "Limited"), premium: T("Completo + trilhas", "Full + tracks") },
        { label: T("Exportar PDF / preços", "Export PDF / prices"), free: "—", premium: "✓" },
      ] as { label: string; free: string; premium: string }[],
    },

    // Live recalls / complaints / safety (NHTSA) — used by SafetyPanel.
    safety: {
      title: T("Recalls e segurança", "Recalls & safety"),
      source: T("Fonte: NHTSA · mercado dos EUA", "Source: NHTSA · US market"),
      loading: T("Consultando a NHTSA…", "Checking NHTSA…"),
      noMatch: T("Sem dados da NHTSA para este modelo (catálogo dos EUA). Fonte nacional em breve.", "No NHTSA data for this model (US catalog). A local source is coming soon."),
      recallsTitle: T("Recalls", "Recalls"),
      recallsNone: T("Nenhum recall em aberto encontrado.", "No open recalls found."),
      recallsFound: T("{n} recall(s) encontrado(s)", "{n} recall(s) found"),
      remedy: T("Solução", "Remedy"),
      complaintsTitle: T("Reclamações de donos", "Owner complaints"),
      complaintsCount: T("{n} reclamações registradas na NHTSA", "{n} complaints filed with NHTSA"),
      ratingTitle: T("Nota de segurança", "Safety rating"),
      ratingOverall: T("Geral", "Overall"),
      ratingFront: T("Colisão frontal", "Front crash"),
      ratingSide: T("Colisão lateral", "Side crash"),
      ratingRollover: T("Capotamento", "Rollover"),
    },
  };
}

export type Content = ReturnType<typeof getContent>;
