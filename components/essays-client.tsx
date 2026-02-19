"use client";

import { useMemo, useState } from "react";
import { EssayDrawer } from "@/components/essay-drawer";
import { MorphTable } from "@/components/morph-table";
import type { Essay } from "@/lib/essays";

function formatDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function EssaysClient({ essays }: { essays: Essay[] }) {
  const [selectedEssayId, setSelectedEssayId] = useState<string | null>(null);

  const selectedEssay = useMemo(
    () => essays.find((essay) => essay.id === selectedEssayId) ?? null,
    [essays, selectedEssayId],
  );

  return (
    <main className="w-full space-y-10 pt-10 pb-12 sm:pt-14 sm:pb-14">
      <header className="section-lane">
        <h1 className="text-2xl font-semibold tracking-tight">
          Yianni Apostolo <span className="text-muted-foreground">(yianster)</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Writing about work, craft, technology, and the systems that shape how we think.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <a
            className="rounded-full border border-border px-3 py-1.5 transition-colors hover:bg-muted/60"
            href="https://x.com/theyianster"
            target="_blank"
            rel="noopener noreferrer"
          >
            X / @theyianster
          </a>
          <a
            className="rounded-full border border-border px-3 py-1.5 transition-colors hover:bg-muted/60"
            href="https://linkedin.com/in/yapostolo"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn / yapostolo
          </a>
          <a
            className="rounded-full border border-border px-3 py-1.5 transition-colors hover:bg-muted/60"
            href="https://instagram.com/theyianster"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram / @theyianster
          </a>
        </div>
      </header>

      <header className="section-lane">
        <h2 className="text-2xl font-semibold tracking-tight">Essays</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A running collection of thoughts, questions, and observations.
        </p>
      </header>

      <section className="full-bleed">
        <MorphTable>
          <div className="overflow-x-auto overflow-y-visible">
            <table className="minimal-table table-content-width text-sm">
              <tbody>
                {essays.map((essay) => (
                  <tr
                    key={essay.id}
                    data-hover-row="true"
                    role="button"
                    tabIndex={0}
                    aria-pressed={selectedEssayId === essay.id}
                    className={`cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${selectedEssayId === essay.id ? "bg-muted/30" : ""}`}
                    onClick={() => setSelectedEssayId(essay.id)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      setSelectedEssayId(essay.id);
                    }}
                  >
                    <td className="px-4 py-4 sm:py-5">
                      <p className="font-medium">{essay.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{essay.subheading}</p>
                    </td>
                    <td className="w-[10.5rem] px-4 py-4 text-right align-top text-xs tabular-nums text-muted-foreground sm:py-5">
                      <span className="whitespace-nowrap">{formatDate(essay.date)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </MorphTable>
      </section>

      <EssayDrawer
        open={!!selectedEssay}
        onClose={() => setSelectedEssayId(null)}
        title={selectedEssay?.title ?? "Essay"}
      >
        {selectedEssay ? (
          <article className="mx-auto w-full max-w-3xl space-y-6 py-3">
            <p className="text-sm text-muted-foreground">{selectedEssay.subheading}</p>
            <div
              className="essay-content rounded-2xl border border-border/60 bg-card p-6 sm:p-7"
              dangerouslySetInnerHTML={{ __html: selectedEssay.bodyHtml }}
            />
          </article>
        ) : null}
      </EssayDrawer>
    </main>
  );
}
