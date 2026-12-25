"use client";

import { useState } from "react";
import { ANO_DO_IPVA, diaMes, ipvaDoAno, NOME_DA_UF } from "@/lib/site/ipvaDoAno";

// Estado e final da placa, e a data. Só o último número: a página não pede a
// placa inteira porque não precisa dela, e não consulta base nenhuma.

const CALS = ipvaDoAno();
const FINAIS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const caixa = "h-12 w-full min-w-0 rounded-xl bg-graphite-700 px-3 text-base text-cream ring-1 ring-white/10";

export function ConsultaDoIpva() {
  const [uf, setUf] = useState("SP");
  const [final, setFinal] = useState("");
  const c = CALS.find((x) => x.uf === uf);
  const em = c && final ? c.porFinal[final] : null;
  return (
    <div className="rounded-2xl bg-graphite-800 p-5 ring-1 ring-white/5 sm:p-7" data-consulta-ipva>
      <div className="grid grid-cols-2 gap-3">
        <label className="block min-w-0">
          <span className="mb-1.5 block text-sm text-cream/70">Estado</span>
          <select value={uf} onChange={(e) => setUf(e.target.value)} className={caixa}>
            {CALS.map((x) => (<option key={x.uf} value={x.uf}>{NOME_DA_UF[x.uf]}</option>))}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="mb-1.5 block text-sm text-cream/70">Final da placa</span>
          <select value={final} onChange={(e) => setFinal(e.target.value)} className={caixa}>
            <option value="">Escolha</option>
            {FINAIS.map((f) => (<option key={f} value={f}>{f}</option>))}
          </select>
        </label>
      </div>
      <div aria-live="polite" className="mt-5 rounded-xl bg-graphite-700/60 p-5" data-resultado>
        {c && em ? (
          <>
            <p className="font-serif text-2xl font-bold text-amber">Vence em {diaMes(em)}/{ANO_DO_IPVA}</p>
            <p className="mt-2 text-sm leading-relaxed text-cream/75">{NOME_DA_UF[uf]}, placa com final {final}: {c.regra}.</p>
            {c.porPenultimo && (
              <p className="mt-2 text-sm leading-relaxed text-cream/75" data-penultimo>
                Penúltimo número de 4 a 6: {diaMes(c.porPenultimo[final][0])}. De 7 a 9: {diaMes(c.porPenultimo[final][1])}.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm leading-relaxed text-cream/60">Escolha o último número da placa para ver a data.</p>
        )}
      </div>
    </div>
  );
}
