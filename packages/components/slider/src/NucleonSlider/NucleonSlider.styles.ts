import styled from 'styled-components';

/** The slider, then the value and mark rows and the description, with Nucleon's own spacing. */
export const Root = styled.div.attrs({ className: 'ds-slider' })`
  display: flex;
  flex-direction: column;
  gap: var(--nucleon-space-2);
  width: 100%;
`;

/**
 * A row under the track whose labels sit on positions along it. `--slider-thumb` is the thumb
 * diameter, `--slider-at` a label's fraction: the same measure Nucleon places its thumbs with.
 */
const PositionedRow = styled.div<{ $thumb: string }>`
  --slider-thumb: ${(props) => props.$thumb};

  position: relative;
  min-height: 1lh;
  font-family: var(--nucleon-font-sans);
  font-size: var(--nucleon-text-xs);
  font-variant-numeric: tabular-nums;
  line-height: var(--nucleon-text-xs--line-height);
`;

const PositionedLabel = styled.span`
  position: absolute;
  top: 0;
  left: calc(
    var(--slider-thumb) / 2 + (100% - var(--slider-thumb)) * var(--slider-at)
  );
  white-space: nowrap;
  transform: translateX(-50%);
`;

/** Values a tipFormatter function returns, under their thumbs as Nucleon's thumb values sit. */
export const ThumbValues = styled(PositionedRow)`
  color: var(--nucleon-foreground);
`;

export const ThumbValue = styled(PositionedLabel)``;

/** Marks are muted like Nucleon's ends; the end marks align to the track's ends, as the ends do. */
export const Marks = styled(PositionedRow)`
  color: var(--nucleon-muted-foreground);
`;

export const Mark = styled(PositionedLabel)`
  &[data-edge='start'] {
    left: 0;
    transform: none;
  }

  &[data-edge='end'] {
    right: 0;
    left: auto;
    transform: none;
  }
`;
