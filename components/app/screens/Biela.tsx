"use client";

import { useEffect, useRef, useState } from "react";
import { apiPost, apiUrl } from "@/lib/app/apiBase";
import { anonId } from "@/lib/app/anon";
import { getBrowserSupabase } from "@/lib/supabaseBrowser";
import { carregarConversa, historicoParaIA, idConversa, limparConversa, salvarConversa, type Msg } from "@/lib/app/bielaChat";
import { pedirFeedback } from "@/lib/app/feedbackPrompt";
import { useI18n } from "@/lib/i18n";
import { activeVehicle, servicesFor, usePrototype } from "@/lib/app/store";
import { contextoDoCarro } from "@/lib/app/contextoDoCarro";
import { codigosConsultados } from "@/lib/app/obd2Consultados";
import { sintomaEmFoco } from "@/lib/app/sintomaEmFoco";
import { APP_VERSION, vehicleLabel } from "@/lib/app/content";
import { useNav } from "@/lib/app/nav";
import { funil } from "@/lib/app/funil";
import { isNativeApp, nativePlatform } from "@/lib/app/wrapper";
import { confirmarCompra, escutarVoltaDaCompra, jaComprouAqui, sessaoPendente, type SaldoAvulso } from "@/lib/app/compraAvulsa";
import { CompraAvulsa } from "../CompraAvulsa";
import { Button } from "@/components/ui/Button";
import { AppHeader, Chip, Icon, LinhaPremium, useContent } from "../ui";

// A conversa com a Biela.
//
// MOROU DENTRO DE Learn.tsx: o chat com a IA, trezentas linhas, escondido no
// fim de um arquivo chamado "Estudos". Era a coisa menos encontrável do
// repositório, e é uma das mais caras de operar (chama API, guarda conversa,
// tem limite por assinatura).

// A BIELA NO GRATUITO (15/09/2026, decisão do dono: "vamos colocar o biela no
// free para as pessoas utilizarem", cinco por mês).
//
// O NÚMERO NÃO MORA MAIS AQUI, e essa é a mudança que importa. Até hoje era
// `const FREE_BIELA_QUESTIONS = 0` com um `useState(0)` contando do lado de
// cá, e isso só funcionava porque o número era zero: contador em estado de
// React zera a cada abertura do app, então "cinco por mês" seria "cinco por
// abertura". Quem conta é o servidor (lib/biela/limite.ts e a tabela
// biela_perguntas), e a tela só mostra o que ele responder.
//
// `restantes` nasce nulo, que aqui significa "ainda não perguntei ao
// servidor", e não "acabou". Enquanto for nulo a tela deixa perguntar: a
// recusa de verdade vem do 429 da rota, que é quem tem a contagem. Tratar
// desconhecido como esgotado trancaria a Biela para todo mundo na primeira
// abertura, que é o defeito mais caro que esta tela poderia ter.

// Id anônimo do aparelho — o mesmo que o Perfil já usa nas mensagens de
// suporte. Serve só para agrupar votos do mesmo celular; não identifica conta.
function aparelhoId(): string {
  if (typeof window === "undefined") return "—";
  try {
    let id = window.localStorage.getItem("mentorque-uid");
    if (!id) { id = crypto?.randomUUID?.() ?? String(Math.random()).slice(2); window.localStorage.setItem("mentorque-uid", id); }
    return id;
  } catch { return "—"; }
}

export function BielaChatScreen({ seed }: { seed?: string }) {
  const c = useContent();
  const { locale } = useI18n();
  const { s } = usePrototype();
  const { go } = useNav();
  const v = activeVehicle(s);
  // Uma conversa por carro: quem tem um só nunca percebe, e quem tem dois não
  // vê resposta sobre o Argo pendurada acima de uma pergunta sobre o outro.
  const idChat = idConversa(v?.id);
  // A saudação é sempre remontada aqui (fica fora do que é gravado), então ela
  // acompanha o idioma atual.
  const abertura = (): Msg[] => [{ role: "biela", text: c.biela.intro }];
  const [msgs, setMsgs] = useState<Msg[]>(() => [...abertura(), ...carregarConversa(idChat)]);
  const [input, setInput] = useState(seed ?? "");
  const [busy, setBusy] = useState(false);
  const [restantes, setRestantes] = useState<number | null>(null);
  // A compra avulsa (09/11/2026): créditos de pacote, validade do passe, o
  // teto de 30 por dia do passe e o aviso da volta do Stripe.
  const [creditos, setCreditos] = useState(0);
  const [passeAte, setPasseAte] = useState<string | null>(null);
  const [tetoDoPasse, setTetoDoPasse] = useState(false);
  const [avisoCompra, setAvisoCompra] = useState<string | null>(null);
  // A folha só aparece quando o SERVIDOR diz que a compra está ligada (o
  // campo `creditos` na resposta, ou `avulsa` no 429). Sem a tabela no banco,
  // o checkout responde 503, e mostrar os pacotes seria vender um botão que
  // dá erro. A web recebe esta tela no push, antes de qualquer SQL.
  const [avulsaLigada, setAvulsaLigada] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [motivoDe, setMotivoDe] = useState<number | null>(null); // índice da resposta esperando motivo
  const [comentario, setComentario] = useState("");
  const relogio = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Grava a cada mudança. `msgs.slice(1)` tira a saudação; o recorte das 15
  // últimas interações é feito lá dentro.
  useEffect(() => {
    salvarConversa(idChat, msgs.slice(1), s.vehicles.map((x) => x.id));
  }, [msgs, idChat, s.vehicles]);

  // Trocar de carro com a tela montada não acontece hoje (não há seletor de
  // veículo aqui), mas se um dia houver, a conversa recarrega em vez de ser
  // gravada no carro errado. `pular` evita o retrabalho na primeira montagem,
  // onde o useState já leu o mesmo dado.
  const pular = useRef(true);
  useEffect(() => {
    if (pular.current) { pular.current = false; return; }
    setMsgs([...abertura(), ...carregarConversa(idChat)]);
    setMotivoDe(null);
    setComentario("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idChat]);

  const gated = !s.premium && restantes !== null && restantes <= 0;

  // A VOLTA DA COMPRA. O saldo que o servidor devolve manda na tela: com
  // passe, `restantes` vem nulo e a parede some; com crédito, vem o número.
  const aplicarSaldo = (r: SaldoAvulso | null) => {
    if (!r?.ligada) return;
    setAvulsaLigada(true);
    setRestantes(typeof r.restantes === "number" ? r.restantes : null);
    setCreditos(r.creditos ?? 0);
    setPasseAte(r.passeAte ?? null);
    if (r.passeAte) setTetoDoPasse(false);
  };
  useEffect(() => {
    const parar = escutarVoltaDaCompra((r) => {
      if (r === "cancelou") { setAvisoCompra(c.biela.avulsaCancelada); return; }
      aplicarSaldo(r);
      if (r?.compra === "gravou" || r?.compra === "ja_existia") setAvisoCompra(c.biela.avulsaConfirmada);
      else if (r?.compra === "pendente") setAvisoCompra(c.biela.avulsaPendente);
    });
    // Quem já comprou neste aparelho abre a tela sabendo o saldo; quem nunca
    // comprou não gasta uma chamada por abertura.
    if (jaComprouAqui() && !sessaoPendente()) void confirmarCompra(null).then(aplicarSaldo);
    return parar;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // O 👍 ARMA o pedido de nota; quem dispara é o silêncio.
  //
  // Perguntar na hora do polegar interromperia alguém no meio de um problema no
  // carro — o pior momento possível para pedir estrelas. Trinta segundos sem
  // pergunta nova é o sinal de que a conversa acabou bem.
  //
  // O 👎 fica guardado só na tela por ora: ele é o melhor material para corrigir
  // a Biela, mas mandar cada polegar para baixo por e-mail encheria a caixa.
  const desarmar = () => {
    if (relogio.current) { clearTimeout(relogio.current); relogio.current = null; }
  };
  // Sair da tela cancela: a folha não deve pular numa tela onde o momento não
  // aconteceu.
  useEffect(() => desarmar, []);

  const novaConversa = () => {
    desarmar();
    limparConversa(idChat);
    setMsgs(abertura());
    setMotivoDe(null);
    setComentario("");
    setInput("");
  };

  // Manda o voto para /api/biela-voto, que guarda o par pergunta+resposta.
  // Falhar aqui não pode atrapalhar ninguém: quem tocou no polegar já seguiu a
  // vida, e uma mensagem de erro por causa disso seria pior que o silêncio.
  //
  // Devolve o id da linha gravada, para o motivo completar a MESMA linha.
  const registrar = async (i: number, voto: "up" | "down", motivo?: string, comentario?: string): Promise<string | null> => {
    const msg = msgs[i];
    if (!msg?.pergunta) return null;
    try {
      const r = await apiPost("/api/biela-voto", {
        voto, motivo, comentario,
        pergunta: msg.pergunta, resposta: msg.text,
        carro: v ? `${v.make} ${v.model} ${v.year}` : undefined,
        comManual: msg.comManual, modo: msg.modo, locale,
        plataforma: isNativeApp() ? (nativePlatform() ?? "nativo") : "web",
        versao: APP_VERSION, aparelho: aparelhoId(),
      });
      const j = (await r.json().catch(() => null)) as { id?: string } | null;
      return typeof j?.id === "string" ? j.id : null;
    } catch {
      return null;
    }
  };

  // Completa a linha já gravada (motivo, comentário ou voto desfeito). Sem id,
  // cai no registro inteiro, que é o comportamento de antes da 3.0.
  const completar = (i: number, campos: { voto?: "up" | "down"; motivo?: string; comentario?: string }) => {
    const id = msgs[i]?.votoId;
    if (!id) { void registrar(i, campos.voto ?? "down", campos.motivo, campos.comentario); return; }
    void apiPost("/api/biela-voto", { id, ...campos }).catch(() => undefined);
  };

  const votar = (i: number, v: "up" | "down") => {
    setMsgs((m) => m.map((msg, j) => (j === i ? { ...msg, voto: v } : msg)));
    desarmar();
    if (v === "down") {
      // O 👎 GRAVA NO TOQUE (3.0, 04/10/2026). Até a 2.9 o voto negativo só ia
      // junto com o motivo, e quem tocava e fechava não deixava rastro: 24
      // votos em seis semanas, todos positivos, e isso não era aprovação, era
      // o funil da nossa própria tela. Agora o toque grava, e o motivo, se
      // vier, completa a mesma linha pelo id.
      setMotivoDe(i);
      if (msgs[i]?.votoId) { completar(i, { voto: "down" }); return; }
      void registrar(i, "down").then((id) => {
        if (id) setMsgs((m) => m.map((msg, j) => (j === i ? { ...msg, votoId: id } : msg)));
      });
      return;
    }
    // Voltar para 👍 fecha o "O que faltou?".
    //
    // Sem isto, quem tocasse 👎 e se arrependesse ficava com a pergunta de
    // motivo aberta embaixo de um polegar para cima — a tela dizia duas coisas
    // contrárias ao mesmo tempo, e um toque no motivo teria gravado um voto
    // negativo que a pessoa já tinha desfeito.
    setMotivoDe((atual) => (atual === i ? null : atual));
    setComentario("");
    if (msgs[i]?.votoId) completar(i, { voto: "up" });
    else void registrar(i, "up").then((id) => {
      if (id) setMsgs((m) => m.map((msg, j) => (j === i ? { ...msg, votoId: id } : msg)));
    });
    relogio.current = setTimeout(() => {
      relogio.current = null;
      // Meia pergunta escrita não é fim de conversa, é alguém formulando —
      // e interromper aí é pior do que interromper logo.
      if (inputRef.current?.value.trim()) return;
      pedirFeedback(s, "biela-util");
    }, 30_000);
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  // Campo cresce conforme o texto (inclusive quando já vem preenchido pelo seed).
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 180) + "px";
  }, [input, gated]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy || gated) return;
    // A PERGUNTA VIRA DEGRAU DE FUNIL (28/09/2026), e ela precisou virar porque
    // a Biela passou a ser a primeira ação oferecida a quem não tem carro. Sem
    // este evento, "a Biela primeiro trouxe mais gente?" não teria resposta: o
    // app inteiro não media uma única pergunta feita a ela.
    //
    // `origem` separa quem chegou SEM carro (o caminho novo) de quem já tem,
    // que é a comparação que interessa. De sessão, como os outros eventos de
    // valor consumado: a mesma pessoa pergunta cinco vezes por mês.
    funil("perguntou_biela", { umaVez: true, origem: v ? "com-carro" : "sem-carro" });
    desarmar(); // ainda está resolvendo algo: o próximo 👍 arma de novo
    setInput("");
    // Recortado ANTES de empilhar a pergunta nova: `historicoParaIA` só junta
    // pares fechados, e a pergunta que acabou de sair ainda não tem resposta.
    const historico = historicoParaIA(msgs);
    setMsgs((m) => [...m, { role: "user", text }]);
    setBusy(true);
    try {
      const sb = getBrowserSupabase();
      const token = sb ? (await sb.auth.getSession()).data.session?.access_token : undefined;
      const res = await apiPost("/api/biela", {
        question: text,
        locale,
        historico,
        // A identidade é o que o limite conta. A conta pelo Bearer (e só assim
        // o Premium vale), o aparelho pelo anonId de quem ainda não abriu
        // conta, que é justamente quem esta mudança veio atender.
        anonId: anonId(),
        plataforma: isNativeApp() ? nativePlatform() ?? "nativo" : "web",
        versao: APP_VERSION,
        car: v ? { make: v.make, model: v.model, year: v.year, km: v.odometerKm, engine: v.engine, version: v.version } : null,
        // O QUE JÁ FOI FEITO NO CARRO, e o que a pessoa acabou de consultar.
        //
        // Antes daqui a Biela sabia QUAL é o carro e não sabia nada do que
        // aconteceu com ele: respondia "pode ser bateria" para quem trocou a
        // bateria há três meses, com a informação guardada na tela ao lado. O
        // recorte e os tetos moram em lib/app/contextoDoCarro.ts.
        contexto: contextoDoCarro({
          servicos: v ? servicesFor(s, v.id) : [],
          veiculo: v,
          obd2: codigosConsultados(),
          sintoma: sintomaEmFoco(),
        }),
      }, token ? { authorization: `Bearer ${token}` } : {});
      // 429: as cinco do mês acabaram. A pergunta que a pessoa digitou fica na
      // tela (ela não some do nada) e a folha do Premium toma o lugar do campo.
      if (res.status === 429) {
        const recusa = (await res.json().catch(() => ({}))) as { error?: string; avulsa?: boolean };
        if (recusa.avulsa) setAvulsaLigada(true);
        if (recusa.error === "teto_do_passe") setTetoDoPasse(true);
        else setRestantes(0);
        setBusy(false);
        return;
      }
      const data = await res.json();
      setAvisoCompra(null);
      if (typeof data.restantes === "number") setRestantes(data.restantes);
      else if (data.restantes === null && data.passeAte) setRestantes(null);
      if (typeof data.creditos === "number") { setCreditos(data.creditos); setAvulsaLigada(true); }
      if ("passeAte" in data) setPasseAte(data.passeAte ?? null);
      setMsgs((m) => [...m, {
        role: "biela", text: data.answer, note: data.mode === "ai" ? undefined : c.biela.offlineNote,
        pergunta: text, modo: data.mode, comManual: data.usedManual,
      }]);
    } catch (e) {
      // No app, mostra o motivo real da falha junto do aviso. Sem isto a tela
      // ficava idêntica para "sem internet", "endereço errado" e "navegador
      // bloqueou" — e cada diagnóstico custava um build inteiro.
      const detalhe = isNativeApp()
        ? ` · ${apiUrl("/api/biela")} → ${e instanceof Error ? e.message : String(e)}`
        : "";
      setMsgs((m) => [...m, { role: "biela", text: fallbackAnswer(v, locale), note: c.biela.offlineNote + detalhe, pergunta: text, modo: "offline" }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <AppHeader
        title={c.biela.title}
        subtitle={v ? `${c.biela.contextPrefix} ${vehicleLabel(v)}${v.odometerKm != null ? " · " + v.odometerKm.toLocaleString() + " km" : ""}` : undefined}
        action={
          msgs.length > 1 ? (
            <button
              onClick={novaConversa}
              aria-label={c.biela.novaConversa}
              title={c.biela.novaConversa}
              className="grid h-9 w-9 place-items-center rounded-full bg-graphite-700 text-cream/70 hover:text-cream"
            >
              <Icon name="plus" className="h-4 w-4" />
            </button>
          ) : undefined
        }
      />

      {/* Conversa.
          `mt-auto` no miolo encosta as mensagens embaixo enquanto elas cabem na
          tela, como em qualquer conversa — antes a saudação ficava colada no
          topo e sobrava um vão até as sugestões. Quando passam da altura, o
          `mt-auto` deixa de ter efeito e a rolagem volta ao normal (é por isso
          que não dá para usar `justify-end`, que corta o começo). */}
      <div ref={scrollRef} className="flex flex-1 flex-col overflow-y-auto pb-2">
        <div className="mt-auto space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex items-end gap-2"}>
            {m.role === "biela" && (
              <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-graphite-800 ring-1 ring-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/biela/biela-idle.png" alt="" className="h-full w-full object-contain" />
              </span>
            )}
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-amber text-graphite" : "bg-graphite-800 text-cream/90 ring-1 ring-white/5"}`}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.note && <p className="mt-1.5 text-[11px] italic text-cream/45">{m.note}</p>}
              {m.role === "biela" && i > 0 && (
                <div className="mt-2 border-t border-white/5 pt-2">
                  <div className="flex gap-1">
                    {([["up", "\u{1F44D}", c.feedback.bielaUtil], ["down", "\u{1F44E}", c.feedback.bielaInutil]] as const).map(([opcao, icone, rotulo]) => (
                      <button
                        key={opcao}
                        onClick={() => votar(i, opcao)}
                        aria-label={rotulo}
                        aria-pressed={m.voto === opcao}
                        className={`rounded-lg px-2 py-1 text-sm transition-colors ${m.voto === opcao ? "bg-amber/20" : "opacity-45 hover:opacity-100"}`}
                      >
                        {icone}
                      </button>
                    ))}
                  </div>

                  {/* O motivo é o que transforma "resposta ruim" em conserto. */}
                  {motivoDe === i && (
                    <div className="mt-2">
                      <p className="text-xs text-cream/50">{c.feedback.bielaPorQue}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {([["errada", c.feedback.bielaErrada], ["incompleta", c.feedback.bielaIncompleta], ["confusa", c.feedback.bielaConfusa]] as const).map(([chave, rotulo]) => (
                          <button
                            key={chave}
                            onClick={() => { completar(i, { voto: "down", motivo: chave, comentario: comentario.trim() || undefined }); setMotivoDe(null); setComentario(""); }}
                            className="rounded-full bg-graphite-700 px-2.5 py-1 text-xs text-cream/80 ring-1 ring-white/10 hover:bg-graphite-600"
                          >
                            {rotulo}
                          </button>
                        ))}
                      </div>
                      <input
                        value={comentario}
                        onChange={(e) => setComentario(e.target.value)}
                        placeholder={c.feedback.bielaComentario}
                        className="mt-2 w-full rounded-lg bg-graphite-900 px-2.5 py-1.5 text-xs text-cream placeholder:text-cream/30 ring-1 ring-white/10 focus:outline-none focus:ring-amber/40"
                      />
                    </div>
                  )}
                  {m.voto === "down" && motivoDe !== i && (
                    <p className="mt-1.5 text-xs text-cream/40">{c.feedback.bielaObrigado}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-sm text-cream/50">
            <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-graphite-800 ring-1 ring-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/biela/biela-idle.png" alt="" className="h-full w-full object-contain" />
            </span>
            {c.biela.thinking}
          </div>
        )}
        </div>
      </div>

      {/* O CONVITE A CADASTRAR O CARRO, DEPOIS DA RESPOSTA (28/09/2026).
          É a outra metade da troca de ordem do Início: perguntar primeiro,
          pedir o carro depois de entregar. Três condições, e cada uma tem
          motivo:
            `!v`             quem já tem carro não precisa ser convidado;
            `msgs.length>1`  antes da primeira resposta a pessoa não recebeu
                             nada, e convidar ali é o pedágio de volta;
            `!gated`         quem bateu no limite do mês recebe a oferta do
                             Premium, e dois convites empilhados viram ruído.
          Não bloqueia: ela pode continuar perguntando sem cadastrar nada. */}
      {!v && msgs.length > 1 && !gated && (
        <div className="mb-2 rounded-2xl bg-teal/10 p-4 ring-1 ring-teal/25">
          <p className="font-display text-sm font-semibold text-cream">{c.biela.semCarroTitulo}</p>
          <p className="mt-1 text-sm leading-relaxed text-cream/75">{c.biela.semCarroCorpo}</p>
          <Button className="mt-3 w-full" onClick={() => go({ name: "addCar", origem: "biela" })}>
            {c.biela.semCarroCta}
          </Button>
        </div>
      )}

      {/* Sugestões (só no início) */}
      {msgs.length <= 1 && !gated && (
        <div className="mb-2 flex flex-wrap gap-2">
          {c.biela.suggestions.map((sug) => (
            <Chip key={sug} onClick={() => ask(sug)}>{sug}</Chip>
          ))}
        </div>
      )}

      {/* A TELA DE SINTOMAS CONTINUA A UM TOQUE (04/10/2026). A aba
          "Problemas" virou "Biela", e os sintomas (causas, urgência, faixa de
          preço regional, testes caseiros) seguem inteiros: este é o caminho
          até eles a partir do chat, e os problemas comuns do Início são o
          outro. Some depois da primeira pergunta, que é quando o chat já é a
          tela. */}
      {msgs.length <= 1 && (
        <button
          onClick={() => go({ name: "symptoms" })}
          className="mb-2 flex w-full items-center gap-3 rounded-2xl bg-graphite-800 px-4 py-3 text-left ring-1 ring-white/[0.06] hover:ring-white/15"
        >
          <Icon name="diagnose" className="h-5 w-5 shrink-0 text-coral" />
          <span className="text-sm font-medium text-cream">{c.biela.symptomsLink}</span>
          <span className="ml-auto text-cream/40">›</span>
        </button>
      )}

      {/* Orçamento por foto (13/09/2026): antes do portão do Premium de
          propósito, porque o gratuito tem duas análises por mês, e "esse
          orçamento está caro?" é uma das sugestões desta tela há semanas. */}
      {msgs.length <= 1 && (
        <button
          onClick={() => go({ name: "orcamento", origem: "biela" })}
          className="mb-2 flex w-full items-center gap-3 rounded-2xl bg-amber/10 px-4 py-3 text-left ring-1 ring-amber/25 hover:ring-amber/50"
        >
          {/* Papel no lugar da câmera, e uma linha dizendo O QUE fotografar
              (26/12/2026): 6 das 8 análises do mês saíram desta porta e 7 das 8
              não eram orçamento. */}
          <span className="text-xl">🧾</span>
          <span className="min-w-0">
            <span className="block text-sm font-medium text-cream">{c.orcamento.entradaCurta}</span>
            <span className="block text-xs text-cream/60">{c.orcamento.entradaBielaSub}</span>
          </span>
        </button>
      )}

      {tetoDoPasse ? (
        <p className="mb-2 rounded-2xl bg-graphite-800/60 p-3.5 text-center text-sm text-cream/80 ring-1 ring-white/10" data-teto-do-passe>
          {c.biela.tetoDoPasse}
        </p>
      ) : gated ? (
        <div className="mb-2">
          {avulsaLigada && <CompraAvulsa aviso={avisoCompra} />}
          <LinhaPremium ctx="biela" titulo={c.biela.premiumCta} sub={c.biela.freeOver} />
        </div>
      ) : (
        <>
          {/* Quantas sobraram, e SÓ depois de o servidor ter respondido uma vez
              (`restantes` nulo é "não perguntei ainda", não "zero"). Dizer o
              saldo é metade do ponto de a Biela ser grátis: quem não sabe que
              tem não usa. */}
          {avisoCompra && (
            <p className="mb-1.5 text-center text-xs text-amber" role="status" data-aviso-compra>{avisoCompra}</p>
          )}
          {!s.premium && passeAte && (
            <p className="mb-1.5 text-center text-xs text-cream/50" data-passe-ate>
              {c.biela.passeAte.replace("{data}", new Date(passeAte).toLocaleDateString(locale === "pt" ? "pt-BR" : "en-US", { day: "2-digit", month: "2-digit" }))}
            </p>
          )}
          {!s.premium && !passeAte && restantes !== null && (
            <p className="mb-1.5 text-center text-xs text-cream/50">
              {creditos > 0
                ? (restantes === 1 ? c.biela.restanteComCompraUm : c.biela.restantesComCompra.replace("{n}", String(restantes)))
                : (restantes === 1 ? c.biela.freeLeftUm : c.biela.freeLeft.replace("{n}", String(restantes)))}
            </p>
          )}
          <div className="mb-2 flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }}
              rows={1}
              placeholder={c.biela.inputPh}
              className="max-h-44 flex-1 resize-none overflow-y-auto rounded-xl bg-graphite-800 px-3.5 py-3 text-cream ring-1 ring-white/10 outline-none placeholder:text-cream/40 focus:ring-amber"
            />
            <button
              onClick={() => ask(input)}
              disabled={busy || !input.trim()}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber text-graphite disabled:opacity-40"
              aria-label={c.biela.send}
            >
              <Icon name="explore" className="h-5 w-5 rotate-90" />
            </button>
          </div>
        </>
      )}
      <p className="pb-1 text-center text-[11px] text-cream/40">{c.biela.disclaimer}</p>
    </div>
  );
}

// Client-side safety net when the API is unreachable.
function fallbackAnswer(v: ReturnType<typeof activeVehicle>, locale: string): string {
  const car = v ? `${v.make} ${v.model} ${v.year}` : locale === "pt" ? "seu carro" : "your car";
  return locale === "pt"
    ? `Boa pergunta! Sobre o ${car}: o caminho seguro é começar pelo manual do fabricante e pelos sintomas exatos (barulho, quando acontece, luz no painel). Se for item de segurança (freio, direção), não arrisque: leve a uma oficina de confiança. Me dá mais detalhes que eu te ajudo a afunilar.`
    : `Great question! About ${car}: the safe path is to start with the maker's manual and the exact symptoms (noise, when it happens, dashboard light). For safety items (brakes, steering), don't risk it: take it to a trusted shop. Give me more detail and I'll help narrow it down.`;
}
