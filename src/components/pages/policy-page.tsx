import { Info } from "lucide-react";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import type { PolicyDoc } from "@/data/policies";

export function PolicyPage({ doc }: { doc: PolicyDoc }) {
  return (
    <>
      <PageHeader
        title={doc.title}
        eyebrow={doc.eyebrow}
        description={doc.description}
        crumbs={[{ label: "Home", href: "/" }, { label: doc.title }]}
      >
        <p className="mt-5 text-xs uppercase tracking-[0.18em] text-ink/60">Last updated {doc.updated}</p>
      </PageHeader>

      <Container className="grid grid-cols-1 gap-10 py-10 sm:py-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-ink">On this page</p>
            <ul className="space-y-2.5 border-l border-line">
              {doc.sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="-ml-px block border-l border-transparent pl-4 text-sm text-muted-ink transition-colors hover:border-burgundy hover:text-burgundy"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <article className="max-w-3xl">
          <div className="mb-10 flex items-start gap-3 border border-line bg-ivory p-4 text-sm text-ink/80">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-rose" />
            <p>Demo content written for this frontend preview. It is not legal advice — replace it with your own policy before launch.</p>
          </div>

          <div className="space-y-12">
            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2 className="font-heading text-2xl text-burgundy sm:text-3xl">
                  <span className="mr-3 text-base text-rose-dark">{String(i + 1).padStart(2, "0")}</span>
                  {s.heading}
                </h2>
                <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink/85">
                  {s.paragraphs?.slice(0, s.table ? 0 : undefined).map((p) => <p key={p}>{p}</p>)}
                  {s.table && (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[30rem] border border-line bg-white text-sm">
                        <thead className="bg-ivory text-left text-xs uppercase tracking-[0.14em] text-ink">
                          <tr>
                            {s.table.head.map((h) => (
                              <th key={h} scope="col" className="px-4 py-3 font-semibold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {s.table.rows.map((row) => (
                            <tr key={row[0]}>
                              {row.map((cell, ci) => (
                                <td key={ci} className={ci === 0 ? "px-4 py-3 font-medium text-ink" : "px-4 py-3"}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {s.table && s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
                  {s.bullets && (
                    <ul className="list-disc space-y-2 pl-5 marker:text-rose">
                      {s.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>
      </Container>
    </>
  );
}
