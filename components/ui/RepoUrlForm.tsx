'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, useTransition, type FormEvent } from 'react';
import { cardPath } from '@/lib/advice/share';
import { parseRepoInput } from '@/lib/github/slug';

const EXAMPLES = ['github.com/vercel/next.js', 'astral-sh/uv', 'github.com/tailwindlabs/tailwindcss', 'flagsmith/flagsmith'];
const STATIC_PLACEHOLDER = 'github.com/owner/repo';

/**
 * Typewriter placeholder cycling example repos while the field is empty. Off for
 * prefers-reduced-motion. The visible label is sr-only, so the placeholder is decoration only.
 */
function useTypewriter(active: boolean): string {
  const [text, setText] = useState(STATIC_PLACEHOLDER);
  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0;
    let n = 0;
    let deleting = false;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      const word = EXAMPLES[i]!;
      n += deleting ? -1 : 1;
      setText(word.slice(0, n) || '​');
      let delay = deleting ? 28 : 55;
      if (!deleting && n === word.length) {
        deleting = true;
        delay = 1600;
      } else if (deleting && n === 0) {
        deleting = false;
        i = (i + 1) % EXAMPLES.length;
        delay = 300;
      }
      t = setTimeout(step, delay);
    };
    t = setTimeout(step, 900);
    return () => clearTimeout(t);
  }, [active]);
  return active ? text : STATIC_PLACEHOLDER;
}

/** FR-1.1 / FR-1.2: accepts a GitHub URL or owner/repo and navigates to the card. */
export function RepoUrlForm() {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [pending, startTransition] = useTransition();
  const placeholder = useTypewriter(value === '' && !submitted);

  // Back/forward cache restores this page: reset the button.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setSubmitted(false);
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const slug = parseRepoInput(value);
    if (!slug) {
      setError('Enter a public GitHub repo, e.g. github.com/vercel/next.js or vercel/next.js');
      return;
    }
    setError(null);
    setSubmitted(true);
    // FR-1.3: the creator lands on their card with the share panel; their view is not counted.
    startTransition(() => router.push(`${cardPath(slug.owner, slug.repo)}?created=1`));
  }

  const state: 'idle' | 'loading' | 'done' = !submitted ? 'idle' : pending ? 'loading' : 'done';

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <label htmlFor={inputId} className="sr-only">
        GitHub repository URL
      </label>
      <div
        className={`group rh-edge flex flex-col gap-2 rounded-2xl bg-panel/90 p-2 shadow-[0_0_0_1px_rgb(255_255_255/0.04),0_20px_60px_-20px_rgb(0_229_143/0.35)] backdrop-blur transition-shadow focus-within:shadow-[0_0_0_1px_rgb(0_229_143/0.5),0_20px_70px_-15px_rgb(0_229_143/0.55)] sm:flex-row sm:items-center sm:rounded-full ${
          error ? 'ring-1 ring-rose-400/70' : ''
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 pl-3 sm:pl-4">
          <span aria-hidden="true" className="font-mono text-sm text-accent select-none">
            ~
          </span>
          <input
            id={inputId}
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            autoFocus
            placeholder={placeholder}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="min-w-0 flex-1 bg-transparent py-3 font-mono text-[15px] text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={state !== 'idle'}
          className="rh-shimmer inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-ink shadow-[inset_0_1px_0_0_rgb(255_255_255/0.4),0_0_24px_-4px_rgb(0_229_143/0.7)] transition-[transform,background-color] hover:bg-accent-soft active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink focus-visible:outline-none disabled:cursor-progress sm:rounded-full"
        >
          {state === 'loading' ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 animate-spin motion-reduce:animate-none">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          ) : state === 'done' ? (
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-current">
              <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
            </svg>
          ) : null}
          <span>{state === 'loading' ? 'Building card' : state === 'done' ? 'Card ready' : 'Make my card'}</span>
        </button>
      </div>
      <p id={errorId} role="alert" aria-live="polite" className="mt-2 min-h-5 pl-4 text-sm text-rose-400">
        {error}
      </p>
    </form>
  );
}
