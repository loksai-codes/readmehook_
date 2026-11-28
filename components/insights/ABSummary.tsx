import type { ReactNode } from 'react';
import { CountUp } from '@/components/ui/CountUp';
import { VARIANT_STYLE, VariantPill } from '@/components/ui/variantStyle';
import { formatRate, LOW_SAMPLE_PER_ARM, type Verdict } from '@/lib/advice/verdict';
import type { HeroLayout } from '@/lib/flagsmith/variants';
import type { ArmCounterMap } from '@/lib/telemetry/counters';
import { GrowBar } from './GrowBar';

const A: HeroLayout = 'architecture_first';
const B: HeroLayout = 'quickstart_first';

function copyRate(c: { views: number; clones: number }): number | null {
  return c.views > 0 ? Math.min(1, c.clones / c.views) : null;
}

/**
 * The confidence label comes from the existing verdict, never from raw rates: below 30 visitors
 * per arm it's too early, and a leader is only named with Flagsmith's win probability (FR-10.3).
 */
function confidence(v: Verdict): { label: string; tone: string } {
  if (v.lowSample)
    return {
      label: `Low confidence · under ${LOW_SAMPLE_PER_ARM} visitors per arm`,
      tone: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
    };
  if (v.leader)
    return {
      label: `${VARIANT_STYLE[v.leader].letter} leads · Flagsmith win probability`,
      tone: 'border-accent/30 bg-accent/10 text-accent',
    };
  return {
    label: 'No call yet · needs Flagsmith win probability',
    tone: 'border-white/15 bg-white/[0.05] text-zinc-300',
  };
}

/**
 * Big-number tiles (exposures, copy rate per variant, relative lift of B over A) and an A-vs-B copy
 * rate bar. Copy rate = unique visitors who copied the clone command / unique visitors who viewed.
 */
export function ABSummary({ counters, verdict }: { counters: ArmCounterMap; verdict: Verdict }) {
  const a = counters[A];
  const b = counters[B];
  const rateA = copyRate(a);
  const rateB = copyRate(b);
  const lift = rateA && rateB !== null ? (rateB - rateA) / rateA : null;
  const exposures = verdict.totalViews;
  const conf = confidence(verdict);
  const scale = Math.max(0.05, rateA ?? 0, rateB ?? 0);

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Exposures" sub={`unique visitors · A ${a.views} · B ${b.views}`}>
          <CountUp value={exposures} label="exposures" />
        </Tile>
        <Tile label={<VariantPill variant={A} />} sub={`copy rate · ${a.clones} of ${a.views}`} accent={VARIANT_STYLE[A].text}>
          {rateA === null ? '–' : <CountUp value={rateA} label="copy rate, variant A" format="percent" />}
        </Tile>
        <Tile label={<VariantPill variant={B} />} sub={`copy rate · ${b.clones} of ${b.views}`} accent={VARIANT_STYLE[B].text}>
          {rateB === null ? '–' : <CountUp value={rateB} label="copy rate, variant B" format="percent" />}
        </Tile>
        <Tile label="Lift (B vs A)" sub={lift === null ? 'needs copies in A first' : 'relative change in copy rate'}>
          {lift === null ? '–' : <CountUp value={lift} label="relative lift of B over A" format="signedPercent" />}
        </Tile>
      </dl>

      <figure className="rounded-2xl border border-white/[0.08] bg-panel/80 p-5 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <figcaption className="text-sm font-medium text-zinc-100">Copy rate · A vs B</figcaption>
          <span className={`rounded-full border px-2.5 py-1 font-mono text-[11px] ${conf.tone}`}>{conf.label}</span>
        </div>
        <div
          className="mt-4 space-y-3"
          role="img"
          aria-label={`Copy rate: variant A ${formatRate(rateA)}, variant B ${formatRate(rateB)}. ${conf.label}`}
        >
          {[
            { v: A, rate: rateA, n: a.views },
            { v: B, rate: rateB, n: b.views },
          ].map((row, i) => (
            <div key={row.v} className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_3.5rem] sm:grid-cols-[12rem_minmax(0,1fr)_3.5rem] items-center gap-3">
              <span className="truncate font-mono text-xs text-zinc-300">
                <span className={VARIANT_STYLE[row.v].text}>{VARIANT_STYLE[row.v].letter}</span> ·{' '}
                {VARIANT_STYLE[row.v].name.toLowerCase()}
              </span>
              <span className="relative block h-3 overflow-hidden rounded-full bg-white/[0.05]">
                <GrowBar fraction={(row.rate ?? 0) / scale} color={VARIANT_STYLE[row.v].hex} delay={i * 0.12} />
              </span>
              <span className="text-right font-mono text-xs text-zinc-100 tabular-nums">{formatRate(row.rate)}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-400">
          Live counters, not a significance test. The primary metric is developer intent (copy or GitHub click),
          shown in the table below.
        </p>
      </figure>
    </div>
  );
}

function Tile({
  label,
  sub,
  accent = 'text-zinc-50',
  children,
}: {
  label: ReactNode;
  sub: string;
  accent?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-panel/80 p-4 backdrop-blur sm:p-5">
      <dt className="font-mono text-xs text-zinc-400">{label}</dt>
      <dd className={`mt-3 font-display text-4xl font-semibold tracking-[-0.04em] sm:text-5xl ${accent}`}>{children}</dd>
      <dd className="mt-2 truncate font-mono text-[11px] text-zinc-400">{sub}</dd>
    </div>
  );
}
