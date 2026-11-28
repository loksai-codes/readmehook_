import type { HeroLayout } from '@/lib/flagsmith/variants';

/**
 * Display labels for the experiment arms. A = control, B = the quickstart treatment. Violet is
 * reserved for B; it never appears on the card itself (shared chrome is identical per variant).
 */
export const VARIANT_STYLE: Record<
  HeroLayout,
  { letter: string; name: string; text: string; fill: string; hex: string; soft: string }
> = {
  architecture_first: {
    letter: 'A',
    name: 'Architecture first',
    text: 'text-accent',
    fill: 'bg-accent',
    hex: '#00E58F',
    soft: 'border-accent/30 bg-accent/10',
  },
  quickstart_first: {
    letter: 'B',
    name: 'Quickstart first',
    text: 'text-violet-b-text',
    fill: 'bg-violet-b',
    hex: '#8B5CF6',
    soft: 'border-violet-b/40 bg-violet-b/15',
  },
  demo_gif_first: {
    letter: 'C',
    name: 'Demo first',
    text: 'text-zinc-300',
    fill: 'bg-zinc-400',
    hex: '#A1A1AA',
    soft: 'border-zinc-500/40 bg-zinc-500/10',
  },
};

export function VariantPill({ variant, className = '' }: { variant: HeroLayout; className?: string }) {
  const s = VARIANT_STYLE[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium ${s.soft} ${s.text} ${className}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${s.fill}`} />
      Variant {s.letter}
    </span>
  );
}
