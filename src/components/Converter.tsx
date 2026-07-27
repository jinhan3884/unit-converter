import { createSignal, createMemo, For, Show, splitProps, type JSX } from 'solid-js';
import type { CategoryId, Unit } from '@/types/units';
import { convert, convertTemperature, isTemperatureCategory } from '@/lib/convert';
import { formatNumber } from '@/lib/format';

export interface ConverterProps {
  category: CategoryId;
  units: Unit[];
  initialFrom: string;
  initialTo: string;
  initialValue?: number;
}

export default function Converter(props: ConverterProps): JSX.Element {
  const [local] = splitProps(props, ['category', 'units', 'initialFrom', 'initialTo', 'initialValue']);
  const isTemp = () => isTemperatureCategory(local.category);

  const unitMap = () => {
    const map: Record<string, Unit> = {};
    for (const u of local.units) map[u.id] = u;
    return map;
  };

  const [fromId, setFromId] = createSignal(local.initialFrom);
  const [toId, setToId] = createSignal(local.initialTo);
  const [inputString, setInputString] = createSignal(
    String(local.initialValue ?? 1),
  );

  const inputNumber = createMemo<number | null>(() => {
    const s = inputString().trim();
    if (s === '' || s === '-' || s === '.') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  });

  const output = createMemo<number | null>(() => {
    const value = inputNumber();
    const from = unitMap()[fromId()];
    const to = unitMap()[toId()];
    if (value === null || value === undefined || !from || !to) return null;
    if (isTemp()) {
      return convertTemperature(
        value,
        from.id as never,
        to.id as never,
      );
    }
    return convert(value, from, to);
  });

  function handleSwap(e: MouseEvent) {
    e.preventDefault();
    const prevFrom = fromId();
    const prevTo = toId();
    setFromId(prevTo);
    setToId(prevFrom);
    // Keep the input value but reflect the newly swapped result meaningfully:
    // swap should make the displayed output become the new input value,
    // so we re-input the previous output if available.
    const out = output();
    // snapshot output *before* swap state applied — capture first
    if (out !== null && Number.isFinite(out)) {
      // schedule after reactively recomputed state: use a microtask
      queueMicrotask(() => {
        const prevOutput = out; // the output computed against the old (still equal) state
        if (prevOutput !== null && Number.isFinite(prevOutput)) {
          setInputString(String(roundSwap(prevOutput)));
        }
      });
    }
  }

  function roundSwap(n: number): number {
    if (!Number.isFinite(n)) return n;
    // Limit precision but avoid ugly trailing long decimals when swapping
    return Number(n.toPrecision(12));
  }

  function labelFor(u: Unit): string {
    return `${u.name} (${u.symbol})`;
  }

  return (
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div class="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <div>
          <label for="uc-from" class="mb-1 block text-sm font-medium text-slate-700">
            From
          </label>
          <div class="flex flex-col gap-2 sm:flex-row">
            <input
              id="uc-from"
              type="number"
              inputmode="decimal"
              step="any"
              value={inputString()}
              oninput={(e) => setInputString(e.currentTarget.value)}
              class="uc-field flex-1 w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-lg font-medium text-slate-900 shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
              placeholder="Enter value"
              aria-label="Value to convert"
            />
            <select
              aria-label="Convert from unit"
              value={fromId()}
              onchange={(e) => setFromId(e.currentTarget.value)}
              class="uc-field uc-select flex-1 w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-base shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            >
              <For each={local.units}>{(u) => <option value={u.id} selected={u.id === fromId()}>{labelFor(u)}</option>}</For>
            </select>
          </div>
        </div>

        <div class="flex sm:flex-col sm:items-center sm:justify-end sm:pb-1">
          <button
            type="button"
            onclick={handleSwap}
            aria-label="Swap units"
            class="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-brand-700 shadow-sm transition hover:bg-brand-50 hover:shadow"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 7h11l-3-3M17 17H6l3 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>

        <div>
          <label for="uc-to" class="mb-1 block text-sm font-medium text-slate-700">
            To
          </label>
          <div class="flex flex-col gap-2 sm:flex-row">
            <output
              id="uc-to"
              for="uc-from"
              class="uc-field uc-output flex-1 w-full min-w-0 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-lg font-semibold text-slate-900 shadow-inner"
              aria-live="polite"
            >
              {(() => {
                const out = output();
                const to = unitMap()[toId()];
                if (out === null || !to) return <span class="text-slate-400">—</span>;
                return `${formatNumber(out)} ${to.symbol}`;
              })()}
            </output>
            <select
              aria-label="Convert to unit"
              value={toId()}
              onchange={(e) => setToId(e.currentTarget.value)}
              class="uc-field uc-select flex-1 w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-base shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            >
              <For each={local.units}>{(u) => <option value={u.id} selected={u.id === toId()}>{labelFor(u)}</option>}</For>
            </select>
          </div>
        </div>
      </div>

      <Show when={isTemp()}>
        <p class="mt-3 text-xs text-slate-500">
          Temperature uses offset formulas (not simple multiplication). Switching units keeps your input value and re-evaluates it live.
        </p>
      </Show>
    </div>
  );
}
