export function formatMoney(amount: number, privacy = false): string {
  if (privacy) return 'Rp *****';

  return `Rp ${Math.abs(amount).toLocaleString('en-US', {
    maximumFractionDigits: 0
  })}`;
}

export function formatSignedMoney(amount: number, privacy = false): string {
  const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';
  return `${sign}${formatMoney(amount, privacy)}`;
}

export function cleanAmountInput(input: string): string {
  const value = input.replace(/,/g, '').replace(/[^\d.]/g, '');
  const [integer = '', ...decimalParts] = value.split('.');
  const decimal = decimalParts.join('').slice(0, 2);

  if (value.includes('.')) return `${integer || '0'}.${decimal}`;
  return integer.replace(/^0+(?=\d)/, '') || '';
}

export function formatInputAmount(raw: string): string {
  if (!raw) return '';

  const value = cleanAmountInput(raw);
  const parts = value.split('.');
  const integerPart = parts[0].replace(/^0+(?=\d)/, '') || '0';
  const decimalPart = parts[1];
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (value.endsWith('.')) return `${formattedInteger}.`;
  if (decimalPart !== undefined) return `${formattedInteger}.${decimalPart}`;

  return formattedInteger;
}

export function appendKeyToAmount(previous: string, key: string): string {
  const value = cleanAmountInput(previous);

  if (key === 'DEL') return value.slice(0, -1);
  if (key === '.') return value.includes('.') ? value : `${value || '0'}.`;
  if (value === '0' && key !== '000') return key;
  if (!value && key === '000') return '0';

  return cleanAmountInput(`${value}${key}`);
}

export function parseAmount(input: string): number {
  if (!input) return NaN;

  let value = input.trim().toLowerCase().replace(/\s/g, '').replace(/^rp/, '');
  let multiplier = 1;

  if (value.endsWith('jt') || value.endsWith('juta')) {
    multiplier = 1_000_000;
    value = value.replace(/juta|jt$/, '');
  } else if (value.endsWith('k') || value.endsWith('rb') || value.endsWith('ribu')) {
    multiplier = 1_000;
    value = value.replace(/ribu|rb|k$/, '');
  }

  // Camel input convention: comma = thousands, dot = decimal.
  value = value.replace(/,/g, '');

  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed * multiplier : NaN;
}
