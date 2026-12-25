"use client";

import { useState } from "react";
import { compareFuel, energyRatio, engineFactorK } from "@/lib/app/fuelCompare";

// A calculadora de etanol ou gasolina do SITE.
//
// A conta é a MESMA do app (lib/app/fuelCompare.ts), importada e não copiada:
// duas contas divergem, e a pessoa que usar as duas veria respostas diferentes.
// Nada sai do aparelho e nada é guardado.

const num = (s: string): number | undefined => {
  const n = parseFloat(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
const pct = (n: number) => `${(n * 100).toFixed(0)}%`;
const reais = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Campo({ rotulo, valor, aoMudar, dica, id }: { rotulo: string; valor: string; aoMudar: (v: string) => void; dica: string; id: string }) {
  return (
    <label htmlFor={id} className="block min-w-0">
      <span className="mb-1.5 block text-sm text-cream/70">{rotulo}</span>
      <input
        id={id}
        value={valor}
        inputMode="decimal"
        autoComplete="off"
        placeholder={dica}
        onChange={(e) => aoMudar(e.target.value.replace(/[^\d.,]/g, "").slice(0, 7))}
        className="h-12 w-full min-w-0 rounded-xl bg-graphite-700 px-4 text-base text-cream ring-1 ring-white/10 placeholder:text-cream/35"
      />
    </label>
  );
}

export function CalculadoraDeCombustivel() {
  const [etanol, setEtanol] = useState("");
  const [gasolina, setGasolina] = useState("");
  const [kmEtanol, setKmEtanol] = useState("");
  const [kmGasolina, setKmGasolina] = useState("");
  const [turbo, setTurbo] = useState(false);

  const r = compareFuel({ ethPrice: num(etanol) ?? 0, gasPrice: num(gasolina) ?? 0, ethKmL: num(kmEtanol), gasKmL: num(kmGasolina), turbo });
  const medido = !!(num(kmEtanol) && num(kmGasolina));
  const ponto = r?.threshold ?? energyRatio() * engineFactorK(turbo, false);
  const teto = num(gasolina) ? num(gasolina)! * ponto : null;

  return (
    <div className="rounded-2xl bg-graphite-800 p-5 ring-1 ring-white/5 sm:p-7" data-calculadora>
      <p className="font-display text-sm font-semibold text-cream">Preço do litro no posto</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Campo id="preco-etanol" rotulo="Etanol (R$)" valor={etanol} aoMudar={setEtanol} dica="0,00" />
        <Campo id="preco-gasolina" rotulo="Gasolina (R$)" valor={gasolina} aoMudar={setGasolina} dica="0,00" />
      </div>

      <details className="mt-4 rounded-xl bg-graphite-700/50 px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-cream/80">Sei o consumo do meu carro (deixa a conta exata)</summary>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Campo id="consumo-etanol" rotulo="No etanol (km/l)" valor={kmEtanol} aoMudar={setKmEtanol} dica="0,0" />
          <Campo id="consumo-gasolina" rotulo="Na gasolina (km/l)" valor={kmGasolina} aoMudar={setKmGasolina} dica="0,0" />
        </div>
        <label className="mt-3 flex items-center gap-2.5 text-sm text-cream/70">
          <input type="checkbox" checked={turbo} onChange={(e) => setTurbo(e.target.checked)} className="h-5 w-5 accent-amber" />
          Não sei o consumo, mas o motor é turbo de fábrica
        </label>
      </details>

      <div aria-live="polite" className="mt-5 rounded-xl bg-graphite-700/60 p-5" data-resultado>
        {r ? (
          <>
            <p className="font-serif text-2xl font-bold text-amber">{r.ethanolWins ? "Compensa abastecer com etanol" : "Compensa abastecer com gasolina"}</p>
            <p className="mt-2 text-sm leading-relaxed text-cream/75">
              O etanol está custando {pct(r.priceRatio)} do preço da gasolina. {medido ? "No seu carro" : "Pela estimativa"}, ele compensa abaixo de {pct(ponto)}
              {teto ? `, ou seja, até ${reais(teto)} o litro com a gasolina a esse preço` : ""}.
            </p>
            {r.gasCostKm && r.ethCostKm && (
              <p className="mt-2 text-sm text-cream/75">
                Custo por km: {reais(r.ethCostKm)} no etanol e {reais(r.gasCostKm)} na gasolina.
              </p>
            )}
            {!medido && <p className="mt-2 text-xs text-cream/50">Estimativa pela energia de cada combustível. Com o consumo real dos dois, a conta sai exata.</p>}
          </>
        ) : (
          <p className="text-sm leading-relaxed text-cream/60">Digite os dois preços para ver a resposta. Nada do que você digita sai do seu aparelho.</p>
        )}
      </div>
    </div>
  );
}
