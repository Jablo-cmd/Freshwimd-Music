import Link from "next/link";
import { ExternalLink, GraduationCap } from "lucide-react";
import { site } from "@/content/site";
import { buttonVariants } from "@/components/ui/button";
import { Section } from "@/components/site/section";

/** "We also teach" cross-promotion. The Piano Nuggets link appears once `site.pianoNuggetsUrl` is set. */
export function LessonsCallout({ tone }: { tone?: "soft" }) {
  return (
    <Section tone={tone}>
      <div className="flex flex-col gap-6 rounded-sm border border-line bg-surface-soft p-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-5">
          <GraduationCap className="mt-1 size-8 shrink-0 text-amber" aria-hidden="true" />
          <div>
            <h2 className="display text-3xl">We also teach music.</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted">
              Fresh Wind Music offers piano, keyboard, music theory and music production lessons for beginners and developing musicians.
              {site.pianoNuggetsUrl && " Learn piano online with our Piano Nuggets lessons too."}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link href="/music-lessons" className={buttonVariants({ variant: "primary" })}>Explore music lessons</Link>
          {site.pianoNuggetsUrl && (
            <a href={site.pianoNuggetsUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
              Piano Nuggets <ExternalLink className="size-4" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}
