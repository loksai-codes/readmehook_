import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { CopyButton } from '@/components/ui/CopyButton';
import { ABSummary } from '@/components/insights/ABSummary';
import { ArmTable } from '@/components/insights/ExperimentViews';
import { VerdictPanel } from '@/components/insights/VerdictPanel';
import { Notice } from '@/components/ui/Notice';
import { audit, type AuditCheck } from '@/lib/advice/audit';
import { exportHeroMarkdown } from '@/lib/advice/export';
import { cardPath, cardUrl } from '@/lib/advice/share';
import { armStats, STAGE2_MIN_VIEWS, verdict } from '@/lib/advice/verdict';
import { flagsmithExperimentUrl } from '@/lib/flagsmith/links';
import { loadRepoForPage } from '@/lib/github/load';
import { parseReadme } from '@/lib/parser';
import { siteUrl } from '@/lib/site';
import { readRepoCounters } from '@/lib/telemetry/counters';

type Props = PageProps<'/r/[owner]/[repo]/stats'>;

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { owner, repo } = await params;
  return {
    title: `README audit · ${decodeURIComponent(owner)}/${decodeURIComponent(repo)} · ReadmeHook`,
    robots: { index: false },
  };
}

/** FR-8.1 / FR-8.2: the creator's page. Not part of the experiment: no evaluation, no telemetry. */
export default function StatsPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 pt-8 pb-12 sm:px-6 sm:pt-12">
      <Suspense fallback={<p className="font-mono text-sm text-zinc-400">Loading audit…</p>}>
        <Stats params={params} />
      </Suspense>
    </main>
  );
}

async function Stats({ params }: Pick<Props, 'params'>) {
  await connection();
  const { owner: rawOwner, repo: rawRepo } = await params;
  const load = await loadRepoForPage(decodeURIComponent(rawOwner), decodeURIComponent(rawRepo));
  if (!load.ok) return <Notice title={load.title} body={load.body} />;

  const { meta } = load.snapshot;
  const parsed = parseReadme(load.snapshot);
  const checks = audit(parsed, meta);
  const markdown = exportHeroMarkdown(meta, parsed, cardUrl(siteUrl(), meta.owner, meta.repo));
  const failing = checks.filter((c) => !c.passed).length;
  const counters = await readRepoCounters(meta.fullName);

  return (
    <>
      <header>
        <Link
          href={cardPath(meta.owner, meta.repo)}
          className="rounded-sm font-mono text-sm text-zinc-400 transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          ← {meta.fullName}
        </Link>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-zinc-50 sm:text-5xl">README audit</h1>
        <p className="mt-2 text-base text-zinc-400">
          {failing === 0
            ? 'All three first-screen checks pass'
            : `${failing} of 3 first-screen checks need work. Each one comes with Markdown you can paste`}
        </p>
      </header>

      <Stage2 counters={counters} />

      <ol className="mt-8 space-y-4" aria-label="Audit checks">
        {checks.map((check) => (
          <AuditCard key={check.id} check={check} />
        ))}
      </ol>

      <section aria-labelledby="export-title" className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="export-title" className="font-display text-xl font-semibold tracking-tight text-zinc-100">
              Optimized README hero
            </h2>
            <p className="mt-1 text-sm text-zinc-400">Title, pitch, badges, quickstart and a visual, ready for the top of your README</p>
          </div>
          <CopyButton text={markdown} label="Copy optimized README hero" />
        </div>
        <div className="mt-4 max-h-[28rem] overflow-auto rounded-2xl border border-white/[0.08] bg-black/50">
          <CodeBlock code={markdown} lang="markdown" />
        </div>
      </section>
    </>
  );
}

/** FR-8.3 Stage 2: live per-variant results for this repo once it has enough views. */
function Stage2({ counters }: { counters: Awaited<ReturnType<typeof readRepoCounters>> }) {
  if (!counters) return null;
  const arms = armStats(counters);
  const v = verdict(arms);
  if (v.totalViews < STAGE2_MIN_VIEWS) {
    return (
      <div className="mt-8 rounded-2xl border border-white/[0.08] bg-panel/80 p-5 backdrop-blur">
        <p className="font-mono text-xs text-accent">{'// live results'}</p>
        <p className="mt-2 text-sm text-zinc-300">
          Live A/B results for this card appear after {STAGE2_MIN_VIEWS} visitors ({v.totalViews} so far)
        </p>
        <span className="relative mt-3 block h-1.5 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-accent"
            style={{ width: `${Math.min(1, v.totalViews / STAGE2_MIN_VIEWS) * 100}%` }}
          />
        </span>
      </div>
    );
  }
  return (
    <section aria-labelledby="stage2-title" className="mt-8 space-y-4">
      <h2 id="stage2-title" className="font-display text-xl font-semibold tracking-tight text-zinc-100">
        Live results for this card
      </h2>
      <ABSummary counters={counters} verdict={v} />
      <div className="rounded-2xl border border-white/[0.08] bg-panel/80 p-5 backdrop-blur">
        <VerdictPanel verdict={v} resultsUrl={flagsmithExperimentUrl()} />
      </div>
      <ArmTable arms={arms} caption="Visitors, developer intent and bounce rate per variant for this repo" />
    </section>
  );
}

function AuditCard({ check }: { check: AuditCheck }) {
  return (
    <li className="rounded-2xl border border-white/[0.08] bg-panel/80 p-5 backdrop-blur">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${check.passed ? 'bg-accent shadow-[0_0_10px_#00E58F]' : 'bg-amber-400 shadow-[0_0_10px_rgb(251_191_36/0.7)]'}`}
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium text-zinc-100">
            <span className="sr-only">{check.passed ? 'Passed: ' : 'Needs work: '}</span>
            {check.title}
          </h3>
          <p className="mt-1 text-sm text-zinc-400">{check.detail}</p>
        </div>
        {check.snippet ? <CopyButton text={check.snippet} label="Copy snippet" /> : null}
      </div>
      {check.snippet ? (
        <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.08] bg-black/40">
          <CodeBlock code={check.snippet} lang="markdown" />
        </div>
      ) : null}
    </li>
  );
}
