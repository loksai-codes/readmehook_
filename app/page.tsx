import type { CSSProperties, ReactNode } from 'react';
import { HeroPreview } from '@/components/landing/HeroPreview';
import { Reveal } from '@/components/landing/Reveal';
import { RepoUrlForm } from '@/components/ui/RepoUrlForm';

const HEADLINE = ['Would', 'a', 'developer', 'clone', 'your', 'repo', 'in', '5 seconds?'];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-10 pb-20 sm:px-6 sm:pt-16 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:pt-8">
        {/* Preview sits left on desktop; below the form on phones so the form stays first. */}
        <div className="order-2 lg:order-1">
          <HeroPreview />
        </div>

        <div className="order-1 lg:order-2">
          <p
            className="rh-fade-up inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.07] px-3 py-1 font-mono text-xs text-accent"
            style={{ '--d': '0ms' } as CSSProperties}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_#00E58F]" />
            live A/B test for your README hero
          </p>
          {/* Words animate in with CSS at first paint, so the LCP element never waits on hydration. */}
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-zinc-50 sm:text-6xl lg:text-[4.25rem]">
            {HEADLINE.map((word, i) => (
              <span key={i}>
                <span
                  className={`rh-word ${word === 'clone' ? 'text-accent [text-shadow:0_0_28px_rgb(0_229_143/0.45)]' : ''}`}
                  style={{ '--i': i } as CSSProperties}
                >
                  {word}
                </span>
                {i < HEADLINE.length - 1 ? ' ' : null}
              </span>
            ))}
          </h1>
          <p
            className="rh-fade-up mt-5 max-w-xl text-lg leading-relaxed text-pretty text-zinc-300"
            style={{ '--d': '320ms' } as CSSProperties}
          >
            Paste a public GitHub repo. Get a shareable landing card, and a live A/B test of which hero makes visitors
            copy the clone command.
          </p>
          <div className="rh-fade-up mt-8 max-w-xl" style={{ '--d': '420ms' } as CSSProperties}>
            <RepoUrlForm />
          </div>
          <p className="rh-fade-up mt-1 pl-4 font-mono text-xs text-zinc-400" style={{ '--d': '520ms' } as CSSProperties}>
            No sign-up · works with any public repo
          </p>
        </div>
      </section>

      <section aria-labelledby="how" className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-6">
        <h2 id="how" className="font-mono text-xs text-zinc-400">
          <span className="text-accent">{'//'}</span> how it works
        </h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          <Step n={1} title="Paste" icon={<PasteIcon />} delay={0}>
            Drop in any public GitHub URL. ReadmeHook reads the README and pulls out the quickstart, diagram and demo.
          </Step>
          <Step n={2} title="Share" icon={<ShareIcon />} delay={0.08}>
            Post your card link on Discord or X. Every visitor gets one hero, decided on the server, so there&apos;s no
            flicker.
          </Step>
          <Step n={3} title="Learn which hero wins" icon={<ChartIcon />} delay={0.16}>
            Copies and GitHub clicks are tracked per variant. Your stats page shows how each hero performs.
          </Step>
        </ol>
      </section>

      <section aria-label="Powered by Flagsmith" className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-6">
        <Reveal>
          <div className="rh-edge flex flex-col items-start gap-4 rounded-2xl bg-panel/80 px-6 py-5 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/30 bg-accent/10"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-accent" strokeWidth="1.8">
                  <path d="M5 21V4m0 0h11l-2 4 2 4H5" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium text-zinc-100">Powered by Flagsmith experiments</p>
                <p className="mt-0.5 text-sm text-zinc-400">
                  Variants are assigned and exposures recorded by Flagsmith; its results page is the source of truth.
                </p>
              </div>
            </div>
            <p className="font-mono text-xs text-zinc-400">
              flag <span className="text-accent">repo_hero_layout</span>
            </p>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

function Step({
  n,
  title,
  icon,
  delay,
  children,
}: {
  n: number;
  title: string;
  icon: ReactNode;
  delay: number;
  children: ReactNode;
}) {
  return (
    <li>
      <Reveal delay={delay} className="h-full">
        <div className="group h-full rounded-2xl border border-white/[0.07] bg-panel/70 p-6 backdrop-blur transition-colors hover:border-accent/40">
          <div className="flex items-center justify-between">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-accent transition-[box-shadow] group-hover:shadow-[0_0_24px_-4px_rgb(0_229_143/0.6)]"
            >
              {icon}
            </span>
            <span className="font-mono text-xs text-zinc-400">0{n}</span>
          </div>
          <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-zinc-50">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{children}</p>
        </div>
      </Reveal>
    </li>
  );
}

const iconProps = {
  viewBox: '0 0 24 24',
  className: 'h-5 w-5 fill-none stroke-current',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function PasteIcon() {
  return (
    <svg {...iconProps}>
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M9 4V3h6v1M9 11h6M9 15h4" />
    </svg>
  );
}
function ShareIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" />
    </svg>
  );
}
