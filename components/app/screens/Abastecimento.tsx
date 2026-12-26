"use client";

import { useState } from "react";
import { consumoKmPorLitro, custoPorKm, devolucao, gastoDoMes, kmValido } from "@/lib/app/combustivel";
import { carName, formatBRL } from "@/lib/app/content";
import { funil } from "@/lib/app/funil";
import { useNav } from "@/lib/app/nav";
import { abastecimentosFor, activeVehicle, usePrototype } from "@/lib/app/store";
import type { Combustivel } from "@/lib/app/types";
import { kmDoFormulario, podeSalvarComKm, type KmDoFormulario, type LeituraDaFoto } from "@/lib/foto/leitura";
import { Button } from "@/components/ui/Button";
import { ConfirmarKm, LerFoto } from "../LerFoto";
import { AppHeader, Card, Chip, inputCls, useContent } from "../ui";

// O abastecimento em três toques (caderno de gastos, 13/09/2026).
//
// Valor, litros (opcional) e km do painel. Ao salvar, a devolução na hora:
// custo por km, consumo e o mês, como a comparação de preço faz no serviço.
// É o momento de valor da peça, e é ele que puxa o próximo lançamento. O km
// carimba o odômetro no store, então quem abastece pelo app não recebe a
// pergunta mensal de km. Onde a peça entra e por quê:
// docs/agentes/propostas/rotina-do-carro.md.

const TIPOS: Combustivel[] = ["gasolina", "etanol", "diesel", "gnv", "outro"];

/** R$ com centavos: custo por km precisa deles (R$ 0,62). */
export const brlCentavos = (n: number) => "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const hoje = () => new Date().toISOString().slice(0, 10);

// Sem km na foto, o campo fica VAZIO, e não com o último km: quem abastece
// rodou desde então, e um toque em "confirmar" gravaria o tanque no km velho e
// zeraria o custo por km. O último aparece só como exemplo, dentro do campo.
const kmDoAbastecimento = (lido: number | undefined, atual: number | undefined): KmDoFormulario =>
  lido == null ? { km: null, origem: null, aviso: null } : kmDoFormulario(lido, atual);

/** Número da leitura do jeito que se digita aqui: "180,5". */
const digitado = (n: number | undefined) => (n == null ? "" : String(n).replace(".", ","));

export function AbastecimentoScreen({ origem, id, leitura }: { origem?: string; id?: string; leitura?: LeituraDaFoto }) {
  const c = useContent();
  const t = c.combustivel;
  const { s, addAbastecimento, removeAbastecimento } = usePrototype();
  const { go, back, root } = useNav();
  const v = activeVehicle(s);
  const lista = v ? abastecimentosFor(s, v.id) : [];
  const existente = id ? (s.abastecimentos ?? []).find((a) => a.id === id) ?? null : null;

  const ultimoTipo = lista[0]?.combustivel ?? "gasolina";
  // A foto lida na tela de serviço, quando ela era de um abastecimento.
  const kmInicial = leitura ? kmDoAbastecimento(leitura.km, v?.odometerKm) : null;
  const [valor, setValor] = useState(digitado(leitura?.valor));
  const [litros, setLitros] = useState(digitado(leitura?.litros));
  const [km, setKm] = useState(kmInicial?.km != null ? String(kmInicial.km) : "");
  const [data, setData] = useState(leitura?.data ?? hoje());
  const [tipo, setTipo] = useState<Combustivel>(leitura?.combustivel ?? ultimoTipo);
  // Depois de uma foto o km pede confirmação, sempre (lib/foto/leitura.ts).
  const [kmDaFoto, setKmDaFoto] = useState<KmDoFormulario | null>(kmInicial);
  const [kmConfirmado, setKmConfirmado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState<ReturnType<typeof devolucao> | null>(null);
  const [kmSalvo, setKmSalvo] = useState<number | null>(null);
  const [apagado, setApagado] = useState(false);

  const numero = (txt: string) => Number(txt.replace(/\./g, "").replace(",", "."));

  // Só o que a foto trouxe entra; o que a pessoa já digitou fica. O km de uma
  // foto anterior (o painel) não se perde quando a segunda (o cupom) não o tem.
  const preencher = (l: LeituraDaFoto) => {
    if (l.valor != null) setValor(digitado(l.valor));
    if (l.litros != null) setLitros(digitado(l.litros));
    if (l.combustivel) setTipo(l.combustivel);
    if (l.data) setData(l.data);
    if (l.km != null || !km) {
      const k = kmDoAbastecimento(l.km, v?.odometerKm);
      setKmDaFoto(k);
      setKm(k.km != null ? String(k.km) : "");
      setKmConfirmado(false);
    } else if (!kmDaFoto) {
      // O km foi digitado antes da foto: continua o dela, e pede o mesmo toque.
      setKmDaFoto({ km: null, origem: null, aviso: null });
      setKmConfirmado(false);
    }
    setErro(null);
  };

  const salvar = () => {
    if (!v) return;
    if (!podeSalvarComKm({ porFoto: !!kmDaFoto, confirmado: kmConfirmado })) { setErro(c.leitura.kmAntes); return; }
    const val = numero(valor);
    if (!Number.isFinite(val) || val <= 0) { setErro(t.valorInvalido); return; }
    const kmN = parseInt(km.replace(/\D/g, ""), 10);
    const motivo = kmValido(kmN, v.odometerKm);
    if (motivo === "invalido") { setErro(t.kmInvalido); return; }
    if (motivo === "menor") { setErro(t.kmMenor.replace("{novo}", kmN.toLocaleString("pt-BR")).replace("{atual}", (v.odometerKm ?? 0).toLocaleString("pt-BR"))); return; }
    const lit = litros.trim() ? numero(litros) : undefined;
    const rec = { vehicleId: v.id, date: data || hoje(), km: kmN, valor: Math.round(val * 100) / 100, combustivel: tipo, ...(lit && lit > 0 ? { litros: Math.round(lit * 100) / 100 } : {}) };
    addAbastecimento(rec);
    // A devolução usa a lista com o lançamento novo já dentro.
    const agora = [{ ...rec, id: "novo" }, ...lista];
    setSalvo({ custoPorKm: custoPorKm(agora), consumo: consumoKmPorLitro(agora), mes: gastoDoMes(agora), lancamentos: agora.length });
    setKmSalvo(kmN);
    setErro(null);
    funil("registrou_abastecimento", { origem: origem ?? "direto", ...(kmDaFoto ? { detalhe: "foto" } : {}) });
  };

  if (!v) {
    return (
      <div>
        <AppHeader title={t.titulo} />
        <Card className="mt-2 text-center">
          <p className="text-sm text-cream/60">{t.semCarro}</p>
          <Button className="mt-4" onClick={() => go({ name: "addCar" })}>{c.history.addCar}</Button>
        </Card>
      </div>
    );
  }

  // Ver e apagar um lançamento existente.
  if (id) {
    return (
      <div>
        <AppHeader title={t.titulo} subtitle={carName(v)} />
        {apagado ? (
          <Card className="mt-2 text-center"><p className="text-sm text-cream/70">{t.apagado}</p></Card>
        ) : !existente ? (
          <Card className="mt-2 text-center"><p className="text-sm text-cream/70">{t.naoEncontrado}</p></Card>
        ) : (
          <Card className="mt-2">
            <p className="font-display text-lg text-cream">{formatBRL(existente.valor)}</p>
            <p className="mt-1 text-sm text-cream/70">
              {t.tipos[existente.combustivel]}{existente.litros ? ` · ${t.linhaLitros.replace("{n}", existente.litros.toLocaleString("pt-BR"))}` : ""} · {existente.km.toLocaleString("pt-BR")} km · {existente.date}
            </p>
            <Button variant="ghost" className="mt-4 w-full" onClick={() => { removeAbastecimento(existente.id); setApagado(true); }}>{t.apagar}</Button>
          </Card>
        )}
        <Button variant="secondary" className="mt-4 w-full" onClick={back}>{t.pronto}</Button>
      </div>
    );
  }

  if (salvo) {
    return (
      <div>
        <AppHeader title={t.titulo} subtitle={carName(v)} />
        <Card className="mt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-cream/45">{t.devolucaoTitulo.replace("{carro}", carName(v))}</p>
          {/* O CUSTO POR KM E O CONSUMO SÃO PREMIUM (17/10/2026, decisão do
              dono). Registrar e o gasto do mês continuam grátis: é o hábito
              que traz a pessoa de volta, e 7 dos 15 aparelhos que
              registraram voltaram em outro dia. A conta pronta é o que se
              vende. O número fica borrado, para dar para ver que existe. */}
          {salvo.custoPorKm != null && s.premium ? (
            <p className="mt-2 font-display text-3xl text-cream">{brlCentavos(salvo.custoPorKm)} <span className="text-base text-cream/55">{t.porKm}</span></p>
          ) : salvo.custoPorKm != null ? (
            <button onClick={() => go({ name: "subscribe", ctx: "combustivel" })} className="mt-2 block w-full text-left">
              <span aria-hidden className="block select-none font-display text-3xl text-cream blur-[6px]">R$ 0,00 <span className="text-base">{t.porKm}</span></span>
              <span className="mt-1 block text-xs font-medium text-amber">{t.porKmPremium.replace("{carro}", carName(v))} ›</span>
            </button>
          ) : (
            <p className="mt-2 text-sm text-cream/85">{s.premium ? t.primeiro : t.primeiroGratis}</p>
          )}
          {salvo.consumo != null && s.premium && <p className="mt-1 text-sm text-cream/70">{t.consumo.replace("{n}", salvo.consumo.toLocaleString("pt-BR"))}</p>}
          <p className="mt-1 text-sm text-cream/70">{t.mes.replace("{valor}", formatBRL(salvo.mes))}</p>
          {kmSalvo != null && <p className="mt-2 text-xs text-teal/90">{t.kmCarimbado.replace("{km}", kmSalvo.toLocaleString("pt-BR"))}</p>}
        </Card>
        <div className="mt-4 space-y-2.5">
          <Button size="lg" className="w-full" onClick={() => root({ name: "home" })}>{t.pronto}</Button>
          <Button variant="ghost" className="w-full" onClick={() => root({ name: "history" })}>{t.verHistorico}</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AppHeader title={t.titulo} subtitle={carName(v)} />
      <p className="text-sm text-cream/60">{t.intro}</p>

      <div className="mt-4">
        <LerFoto para="abastecimento" jaLida={leitura} onLido={preencher} onOutroTipo={(l) => go({ name: "addService", leitura: l })} />
      </div>

      <div className="mt-4 space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs text-cream/55">{t.valor}</span>
          <input value={valor} inputMode="decimal" onChange={(e) => setValor(e.target.value)} placeholder={t.valorPh} className={inputCls} />
        </label>
        <div>
          <label className="block">
            <span className="mb-1 block text-xs text-cream/55">{t.km}</span>
            <input value={km} inputMode="numeric" onChange={(e) => { setKm(e.target.value.replace(/\D/g, "")); setKmConfirmado(false); }} placeholder={t.kmPh.replace("{km}", (v.odometerKm ?? 0).toLocaleString("pt-BR"))} className={inputCls} />
          </label>
          {kmDaFoto && <ConfirmarKm km={km} atual={v.odometerKm} info={kmDaFoto} confirmado={kmConfirmado} onConfirmar={() => { setKmConfirmado(true); setErro(null); }} />}
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-cream/55">{t.litros}</span>
          <input value={litros} inputMode="decimal" onChange={(e) => setLitros(e.target.value)} placeholder={t.litrosPh} className={inputCls} />
        </label>
        <div>
          <span className="mb-1 block text-xs text-cream/55">{t.combustivel}</span>
          <div className="flex flex-wrap gap-2">
            {TIPOS.map((k) => (
              <Chip key={k} active={tipo === k} onClick={() => setTipo(k)}>{t.tipos[k]}</Chip>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-cream/55">{t.data}</span>
          <input type="date" value={data} max={hoje()} onChange={(e) => setData(e.target.value)} className={inputCls} />
        </label>
      </div>

      {erro && <p className="mt-3 text-xs text-red-300/90">{erro}</p>}

      <div className="mt-5 flex gap-2">
        <Button variant="ghost" className="flex-1" onClick={back}>{c.common.cancel}</Button>
        <Button className="flex-1" onClick={salvar}>{t.salvar}</Button>
      </div>
    </div>
  );
}
