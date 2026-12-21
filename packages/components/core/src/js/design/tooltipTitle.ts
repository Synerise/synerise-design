import type { ReactNode } from 'react';

export type TooltipTitle = {
  /** What Nucleon shows as the tooltip: its words only. */
  title: ReactNode | undefined;
  /** The other legacy tooltip props, which have no Nucleon equivalent. */
  dropped: string[];
};

/**
 * Reads the words out of legacy `tooltipProps`: Nucleon controls take a tooltip as a title, and
 * place, time and style it themselves.
 */
export const tooltipTitle = (
  tooltipProps?: { title?: ReactNode } | null,
): TooltipTitle => {
  const { title, ...rest } = tooltipProps ?? {};
  return {
    title: title ?? undefined,
    dropped: Object.keys(rest).filter(
      (key) => rest[key as keyof typeof rest] !== undefined,
    ),
  };
};
