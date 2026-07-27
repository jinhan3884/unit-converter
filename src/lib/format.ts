/**
 * Smart number display: enough precision for accuracy, rounded for readability.
 * Rules:
 *  - Trailing zeros are trimmed (no .000000 trailing mess)
 *  - Up to ~10 significant digits, fewer when not needed
 *  - Switches to exponential for very large or very small magnitudes
 *  - Returns plain text (no thousands separators inside the converter value,
 *    to keep copying intact) and a separate display formatting helper.
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';

  const abs = Math.abs(value);

  // Use exponential for extreme magnitudes to keep readability
  if (abs !== 0 && (abs < 1e-7 || abs >= 1e15)) {
    return trimExponential(value);
  }

  // Choose significant digits based on magnitude
  let digits: number;
  if (abs >= 1000) digits = 10;
  else if (abs >= 1) digits = 9;
  else if (abs >= 0.01) digits = 8;
  else digits = 9;

  let str = value.toPrecision(digits);

  // Strip trailing zeros
  if (str.indexOf('.') >= 0 || str.indexOf('e') >= 0) {
    if (str.includes('e')) {
      return trimExponential(value);
    }
    str = str.replace(/\.?0+$/, '');
  }
  // Strip leading zero on fractional form? keep it (0.5 over .5)
  return str;
}

function trimExponential(value: number): string {
  // toExponential with up to 9 decimals then trim trailing zeros in mantissa
  let str = value.toExponential(9);
  const [mant, exp] = str.split('e');
  const trimmedMant = mant.replace(/\.?0+$/, '');
  return `${trimmedMant}e${exp}`;
}

/** Friendly grouping version (e.g. 1,234,567.89) for display in tables. */
export function formatNumberGrouped(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';

  const abs = Math.abs(value);
  if (abs !== 0 && (abs < 1e-7 || abs >= 1e15)) {
    return trimExponential(value);
  }

  let digits: number;
  if (abs >= 1000) digits = 9;
  else if (abs >= 1) digits = 8;
  else if (abs >= 0.01) digits = 7;
  else digits = 9;

  const str = value.toPrecision(digits);
  if (str.includes('e')) return trimExponential(value);

  // parse and re-string with grouping for integer portion
  const num = Number(str);
  // toLocaleString uses locale; force en-US formatting consistency
  return num.toLocaleString('en-US', {
    maximumFractionDigits: 12,
    useGrouping: true,
  });
}

/**
 * Format the conversion factor for an answer-block sentence.
 * Removes redundant trailing zeros while preserving meaningful precision.
 */
export function formatFactor(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';

  const abs = Math.abs(value);
  let str: string;
  if (abs < 1e-6 || abs >= 1e12) {
    str = value.toExponential(7);
    const [mant, exp] = str.split('e');
    return `${mant.replace(/\.?0+$/, '')}e${exp}`;
  }

  str = value.toPrecision(10);
  if (str.includes('e')) {
    const [mant, exp] = str.split('e');
    return `${mant.replace(/\.?0+$/, '')}e${exp}`;
  }
  return str.replace(/\.?0+$/, '');
}
