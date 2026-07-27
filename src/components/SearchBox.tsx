import { createSignal, createMemo, For, Show, type JSX } from 'solid-js';
import type { CategoryId, Unit } from '@/types/units';

export interface SearchablePair {
  category: CategoryId;
  categoryName: string;
  fromName: string;
  toName: string;
  url: string;
}

export interface SearchBoxProps {
  pairs: SearchablePair[];
  placeholder?: string;
}

export default function SearchBox(props: SearchBoxProps): JSX.Element {
  const [q, setQ] = createSignal('');

  const results = createMemo<SearchablePair[]>(() => {
    const s = q().trim().toLowerCase();
    if (!s || s.length < 1) return [];
    const terms = s.split(/\s+/).filter(Boolean);
    let scored: Array<{ pair: SearchablePair; score: number }> = [];
    for (const p of props.pairs) {
      const hay = `${p.fromName} to ${p.toName} ${p.categoryName}`.toLowerCase();
      let score = 0;
      let ok = true;
      for (const t of terms) {
        if (hay.includes(t)) score++;
        else { ok = false; break; }
      }
      if (ok) scored.push({ pair: p, score });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, 10).map((s) => s.pair);
  });

  return (
    <div class="w-full">
      <div class="relative">
        <input
          type="search"
          autocomplete="off"
          placeholder={props.placeholder ?? 'Try "cm to inches", "kg to lbs", "kpa to psi"…'}
          oninput={(e) => setQ(e.currentTarget.value)}
          class="w-full rounded-2xl border-2 border-brand-200 bg-white px-5 py-4 pl-12 text-lg text-slate-900 shadow-md outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          aria-label="Search conversions"
        />
        <svg class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-500" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/>
          <path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      <Show when={results().length > 0}>
        <ul class="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <For each={results()}>
            {(p) => (
              <li>
                <a href={p.url} class="block px-4 py-2 text-sm hover:bg-brand-50">
                  <span class="font-medium text-slate-800">{p.fromName} to {p.toName}</span>
                  <span class="ml-2 text-slate-400">{p.categoryName}</span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
