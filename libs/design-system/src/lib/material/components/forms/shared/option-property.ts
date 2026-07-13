export function readOptionProperty(option: unknown, key: string): unknown {
  if (!key || option == null || typeof option !== 'object' || Array.isArray(option)) {
    return undefined;
  }

  return (option as Record<string, unknown>)[key];
}
