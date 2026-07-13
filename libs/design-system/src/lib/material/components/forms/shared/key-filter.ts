export type KeyFilterPattern = 'int' | 'pint' | 'num' | 'pnum' | 'hex' | 'email' | 'alpha' | 'alphanum';

const KEY_FILTER_PATTERNS: Record<KeyFilterPattern, RegExp> = {
  int: /[-0-9]/,
  pint: /[0-9]/,
  num: /[-0-9.]/,
  pnum: /[0-9.]/,
  hex: /[0-9a-fA-F]/,
  email: /[a-zA-Z0-9._%+\-@]/,
  alpha: /[a-zA-Z]/,
  alphanum: /[a-zA-Z0-9]/
};

export type KeyFilter = RegExp | KeyFilterPattern;

export function filterByKeyFilter(value: string, filter: KeyFilter | null | undefined): string {
  if (!filter) {
    return value;
  }

  return Array.from(value).filter(char => matchesKeyFilter(char, filter)).join('');
}

export function matchesKeyFilter(char: string, filter: KeyFilter): boolean {
  if (filter instanceof RegExp) {
    filter.lastIndex = 0;
    return filter.test(char);
  }

  return KEY_FILTER_PATTERNS[filter].test(char);
}
