import { Observable, of, timer } from 'rxjs';
import { map } from 'rxjs/operators';

export function uiDelayedValue<T>(value: T, delay: number): Observable<T> {
  const normalizedDelay = Math.max(0, Number(delay) || 0);

  return normalizedDelay > 0
    ? timer(normalizedDelay).pipe(map(() => value))
    : of(value);
}
