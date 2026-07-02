export type UiComponentIdPrefix = 'ui-autocomplete' | 'some-other';

export function createUiId(type: UiComponentIdPrefix): string {
  const uniqueId = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${type}-${uniqueId}`;
}
