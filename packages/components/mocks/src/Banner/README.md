# Banner Mock

## Vitest

```typescript
vi.mock('@synerise/ds-banner', async () => {
  const { bannerMockFactory } = await import('@synerise/ds-mocks');
  return { ...bannerMockFactory() };
});
```

## Jest

```typescript
import { jest as dsMocks } from '@synerise/ds-mocks';
dsMocks.mockBanner();
```

## Available test IDs

- `ds-banner` (default), with `data-variant` set to `outlined` or `elevated`
- `ds-banner-label`, `ds-banner-title`, `ds-banner-description`, `ds-banner-image`, `ds-banner-actions` — rendered when the matching prop is provided
- `ds-banner-toggle` — a button with `aria-expanded` when `barAction="expand"`; clicking it calls `onExpandedChange(!expanded)`
- `ds-banner-read-more` — a link (with `readMore.href`) or a button when `barAction="readMore"`; clicking it calls `readMore.onClick`
- `ds-banner-close` — rendered when `onClose` is provided
- Custom via `data-testid` prop (every child id uses it as the prefix)
