import type { CSSProperties, ReactNode } from 'react';
import { CopyCommandButton } from '@/components/telemetry/CopyCommandButton';
import { GitHubCta } from '@/components/telemetry/GitHubCta';
import { CountUp } from '@/components/ui/CountUp';
import { Magnetic } from '@/components/ui/Magnetic';
import type { HeroLayout } from '@/lib/flagsmith/variants';
import { homepageLink } from '@/lib/github/homepage';
import { languageColor } from '@/lib/github/languages';
import type { RepoMeta } from '@/lib/github/types';

const MAX_TOPICS = 8;
const CHIP =
  'inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[13px]';

/**
 * Shared chrome, identical for every variant (FR-4.2, CLAUDE.md rule 7): name, tagline, stats,
 * topics, homepage, the clone box and the GitHub CTA. Only `children` (the hero block) differs.
 */
export function HeroShell({
  meta,
  cloneCommand,
  variant,
  children,
}: {
  meta: RepoMeta;
  cloneCommand: string;
  variant: HeroLayout;
  children: ReactNode;
}) {
  const homepage = homepageLink(meta.homepage);
  const topics = meta.topics.slice(0, MAX_TOPICS);
  const langColor = meta.language ? languageColor(meta.language) : null;

  return (
    <div className="relative isolate overflow-x-clip">
      {/* Soft accent light behind the title; decorative only. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(45%_55%_at_50%_0%,rgb(0_229_143/0.12),transparent_75%)]"
      />
      <article className="mx-auto w-full max-w-4xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10" data-variant={variant}>
        <div className="rh-edge rounded-2xl bg-panel/80 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06),0_40px_80px_-40px_rgb(0_0_0/0.95)] backdrop-blur-xl">
          <header className="px-5 pt-6 pb-6 sm:px-8 sm:pt-8">
            <div className="flex items-center gap-2.5 text-sm text-zinc-400">
              <span
                aria-hidden="true"
                className="rounded-full bg-[conic-gradient(from_210deg,#00E58F,#0ea5e9,#00E58F)] p-[2px] shadow-[0_0_14px_-2px_rgb(0_229_143/0.55)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny avatar from GitHub's CDN */}
                <img
                  src={meta.avatarUrl}
                  alt=""
                  width={28}
                  height={28}
                  className="block h-7 w-7 rounded-full border-2 border-ink bg-zinc-800"
                />
              </span>
              <span className="font-mono">{meta.owner}</span>
            </div>

            <h1 className="mt-3 font-display text-[2.1rem] leading-[1.05] font-semibold tracking-[-0.04em] break-words text-zinc-50 sm:text-[3.25rem]">
              {meta.repo}
            </h1>
            {meta.description ? (
              <p className="mt-3 max-w-2xl text-lg leading-relaxed text-pretty text-zinc-300 sm:text-xl">
                {meta.description}
              </p>
            ) : null}

            <ul className="mt-5 flex flex-wrap items-center gap-2 text-sm text-zinc-300" aria-label="Repository details">
              <li className={CHIP}>
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-amber-300">
                  <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
                </svg>
                <CountUp value={meta.stars} label="stars" />
              </li>
              {meta.language && langColor ? (
                <li className={CHIP}>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: langColor, boxShadow: `0 0 8px ${langColor}` }}
                  />
                  {meta.language}
                </li>
              ) : null}
              {homepage ? (
                <li className="min-w-0">
                  <a
                    href={homepage.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${CHIP} max-w-full text-zinc-300 transition-colors hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none`}
                  >
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 fill-zinc-400">
                      <path d="M7.775 3.275a.75.75 0 0 0 1.06 1.06l1.25-1.25a2 2 0 1 1 2.83 2.83l-2.5 2.5a2 2 0 0 1-2.83 0 .75.75 0 0 0-1.06 1.06 3.5 3.5 0 0 0 4.95 0l2.5-2.5a3.5 3.5 0 0 0-4.95-4.95l-1.25 1.25Zm-4.69 9.64a2 2 0 0 1 0-2.83l2.5-2.5a2 2 0 0 1 2.83 0 .75.75 0 0 0 1.06-1.06 3.5 3.5 0 0 0-4.95 0l-2.5 2.5a3.5 3.5 0 0 0 4.95 4.95l1.25-1.25a.75.75 0 0 0-1.06-1.06l-1.25 1.25a2 2 0 0 1-2.83 0Z" />
                    </svg>
                    <span className="truncate">{homepage.label}</span>
                  </a>
                </li>
              ) : null}
            </ul>

            {topics.length ? (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Topics">
                {topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-md border border-accent/15 bg-accent/[0.05] px-2 py-0.5 font-mono text-xs text-zinc-300"
                  >
                    <span aria-hidden="true" className="text-accent/80">
                      #
                    </span>
                    {topic}
                  </li>
                ))}
              </ul>
            ) : null}
          </header>

          <div className="grid gap-3 rounded-b-2xl border-t border-white/[0.06] bg-black/25 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-6">
            <CloneBlock command={cloneCommand} repoSlug={meta.fullName} variant={variant} repo={meta.repo} />
            <Magnetic className="flex">
              <GitHubCta
                href={meta.htmlUrl}
                repoSlug={meta.fullName}
                variant={variant}
                className="rh-shimmer inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-ink shadow-[inset_0_1px_0_0_rgb(255_255_255/0.4),0_0_32px_-6px_rgb(0_229_143/0.75)] transition-[background-color,box-shadow] hover:bg-accent-soft hover:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.4),0_0_48px_-4px_rgb(0_229_143/0.9)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink focus-visible:outline-none"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-current">
                  <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
                </svg>
                View on GitHub · Star
              </GitHubCta>
            </Magnetic>
          </div>
        </div>

        <section aria-label="Highlights" className="mt-6 sm:mt-8">
          {children}
        </section>
      </article>
    </div>
  );
}

/**
 * The clone command as a terminal window (one prompt line per `&&` step), with the copy button in
 * the title bar. Copies the exact same command as before, so `clone_command_copied` is unchanged.
 */
function CloneBlock({
  command,
  repoSlug,
  variant,
  repo,
}: {
  command: string;
  repoSlug: string;
  variant: HeroLayout;
  repo: string;
}) {
  const steps = command.split(/\s*&&\s*/).filter(Boolean);
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-white/[0.09] bg-[#050607] shadow-[inset_0_1px_0_0_rgb(255_255_255/0.04)]">
      <div className="flex items-center gap-3 border-b border-white/[0.06] bg-white/[0.02] py-1.5 pr-1.5 pl-3.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <p className="min-w-0 flex-1 truncate font-mono text-[11px] text-zinc-400">
          <span className="sr-only">Clone command, </span>bash — ~/{repo}
        </p>
        <CopyCommandButton text={command} label="Copy" repoSlug={repoSlug} variant={variant} source="clone_box" />
      </div>
      <div className="px-4 py-3 font-mono text-[13px] leading-6 text-zinc-200 sm:text-sm">
        {steps.map((step, i) => (
          <div key={i} className="flex gap-2">
            <span aria-hidden="true" className="text-accent select-none">
              $
            </span>
            <code className="min-w-0 [overflow-wrap:break-word]">
              {/* Break long URLs after slashes, not mid-word. */}
              {step.split('/').map((part, j, all) => (
                <span key={j}>
                  {part}
                  {j < all.length - 1 ? (
                    <>
                      /<wbr />
                    </>
                  ) : null}
                </span>
              ))}
            </code>
          </div>
        ))}
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="text-accent select-none">$</span>
          <span className="rh-cursor" style={{ '--d': '0ms' } as CSSProperties} />
        </div>
      </div>
    </div>
  );
}
