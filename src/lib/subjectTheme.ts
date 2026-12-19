import type { CSSProperties } from 'react';

export function subjectStyle(subjectId: string): CSSProperties {
  return {
    '--accent': `var(--subject-${subjectId})`,
    '--accent-tint': `var(--subject-${subjectId}-tint)`,
  } as CSSProperties;
}
