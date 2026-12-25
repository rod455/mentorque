import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { jsonLd } from "@/lib/jsonLd";
import { LINKS_DOS_GUIAS } from "@/lib/site/guias/links";
import { PAGINAS_DO_SITE, type PaginaDoSite } from "@/lib/site/paginas";
import { BotoesDasLojas } from "./BotoesDasLojas";

// A moldura das páginas de consulta (lib/site/paginas.ts): barra com as lojas,
// a resposta na primeira frase, a ferramenta, o texto, as perguntas e os links
// internos. O miolo é de cada página; o que se repete mora aqui para as regras
// de busca (canonical, datas, dado estruturado) valerem por construção.

const SITE = "https://www.mentorque.com.br";

/** "2026-12-25" vira "25 de dezembro de 2026". */
export function porExtenso(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(a, m - 1, d)));
}

export function metadataDaPagina(p: PaginaDoSite): Metadata {
  return {
    title: p.tituloSeo,
    description: p.descricaoSeo,
    keywords: p.palavras,
    alternates: { canonical: p.caminho },
    openGraph: {
      type: "article",
      title: p.h1,
      description: p.descricaoSeo,
      url: p.caminho,
      publishedTime: p.publicadoEm,
      modifiedTime: p.atualizadoEm,
      images: [{ url: `/og${p.caminho}`, width: 1200, height: 630, alt: p.h1 }],
    },
  };
}

export function PaginaDeConsulta({
  pagina: p,
  ferramenta,
  children,
  convite,
  aplicativoWeb = true,
}: {
  pagina: PaginaDoSite;
  ferramenta?: ReactNode;
  children: ReactNode;
  convite: { titulo: string; texto: string };
  /** A página tem uma ferramenta que roda ali: declara `WebApplication`. */
  aplicativoWeb?: boolean;
}) {
  const url = `${SITE}${p.caminho}`;
  const slug = p.caminho.slice(1);
  const dados = jsonLd([
    {
      "@type": "Article",
      "@id": `${url}#artigo`,
      headline: p.h1,
      description: p.descricaoSeo,
      inLanguage: "pt-BR",
      datePublished: p.publicadoEm,
      dateModified: p.atualizadoEm,
      mainEntityOfPage: url,
      image: `${SITE}/og${p.caminho}`,
      author: { "@id": `${SITE}/#org` },
      publisher: { "@id": `${SITE}/#org` },
      isPartOf: { "@id": `${SITE}/#site` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Mentorque", item: SITE },
        { "@type": "ListItem", position: 2, name: p.h1, item: url },
      ],
    },
    ...(aplicativoWeb
      ? [{
          "@type": "WebApplication",
          "@id": `${url}#ferramenta`,
          name: p.h1,
          url,
          description: p.descricaoSeo,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          inLanguage: "pt-BR",
          offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
          publisher: { "@id": `${SITE}/#org` },
        }]
      : []),
    {
      "@type": "FAQPage",
      mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.p, acceptedAnswer: { "@type": "Answer", text: f.r } })),
    },
  ]);
  const outras = PAGINAS_DO_SITE.filter((o) => o.caminho !== p.caminho);

  return (
    <div className="min-h-screen bg-graphite text-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: dados }} />

      <header className="sticky top-0 z-40 border-b border-white/5 bg-graphite/95 px-5 py-3 backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Mentorque">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/mark.svg" alt="" className="h-7 w-7" />
            <span className="hidden font-display text-sm font-semibold text-cream/80 sm:inline">Mentorque</span>
          </Link>
          <BotoesDasLojas origem={`${slug.slice(0, 16)}-topo`} compacto />
        </div>
      </header>

      <main className="px-5 sm:px-8">
        <section className="mx-auto max-w-3xl pb-6 pt-12">
          <p className="font-display text-xs font-semibold uppercase tracking-widest text-amber">{p.rotulo}</p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight sm:text-5xl">{p.h1}</h1>
          <p className="mt-3 text-sm text-cream/45">
            Publicado em <time dateTime={p.publicadoEm}>{porExtenso(p.publicadoEm)}</time>
            {p.atualizadoEm !== p.publicadoEm && (
              <>
                {" · "}Atualizado em <time dateTime={p.atualizadoEm}>{porExtenso(p.atualizadoEm)}</time>
              </>
            )}
          </p>
          <p className="mt-5 text-lg leading-relaxed text-cream/80">{p.resposta}</p>
        </section>

        {ferramenta && <section className="mx-auto max-w-3xl py-4">{ferramenta}</section>}

        {children}

        <section className="mx-auto max-w-3xl py-10">
          <div className="rounded-2xl bg-graphite-800 p-6 ring-1 ring-white/5 sm:p-8">
            <h2 className="font-serif text-2xl font-bold">{convite.titulo}</h2>
            <p className="mt-3 leading-relaxed text-cream/75">{convite.texto}</p>
            <div className="mt-6">
              <BotoesDasLojas origem={`${slug.slice(0, 16)}-fim`} />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl py-10">
          <h2 className="font-serif text-3xl font-bold">Perguntas frequentes</h2>
          <div className="mt-7 space-y-3">
            {p.faq.map((f) => (
              <details key={f.p} className="group rounded-2xl bg-graphite-800 ring-1 ring-white/5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-[15px] font-semibold text-cream [&::-webkit-details-marker]:hidden">
                  <h3 className="font-display text-[15px] font-semibold">{f.p}</h3>
                  <span aria-hidden className="text-amber transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="px-5 pb-4 text-sm leading-relaxed text-cream/70">{f.r}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-3xl py-10">
          <h2 className="font-serif text-2xl font-bold">Veja também</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {[...outras.map((o) => ({ caminho: o.caminho, rotulo: o.chamada })), ...LINKS_DOS_GUIAS].map((o) => (
              <li key={o.caminho}>
                <a href={o.caminho} className="block rounded-2xl bg-graphite-800 p-4 font-display text-sm font-semibold text-cream ring-1 ring-white/5 transition-colors hover:ring-amber/30">
                  {o.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="mt-6 border-t border-white/5 px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-3xl text-sm text-cream/50">
          <p className="leading-relaxed">
            Conteúdo do Mentorque, com a fonte e a data de cada informação de fora. Achou um dado desatualizado? Escreva para contato@mentorque.com.br.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/" className="underline underline-offset-4 hover:text-cream">Mentorque</Link>
            <a href="/sobre" className="underline underline-offset-4 hover:text-cream">Sobre</a>
            <a href="/privacidade" className="underline underline-offset-4 hover:text-cream">Privacidade</a>
            <a href="/termos" className="underline underline-offset-4 hover:text-cream">Termos</a>
          </p>
        </div>
      </footer>
    </div>
  );
}

/** Um bloco de texto da página, com título. */
export function Secao({ titulo, children, id }: { titulo: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="mx-auto max-w-3xl scroll-mt-20 py-8">
      <h2 className="font-serif text-3xl font-bold">{titulo}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-cream/75">{children}</div>
    </section>
  );
}
