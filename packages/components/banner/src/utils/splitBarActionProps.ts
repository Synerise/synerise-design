import type {
  BannerCommonProps,
  BannerExpandableProps,
  BannerProps,
  BannerReadMoreProps,
} from '../Banner.types';

type BarActionConfig =
  | { barAction: 'none' }
  | (Omit<BannerExpandableProps, 'barAction'> & { barAction: 'expand' })
  | BannerReadMoreProps;

type RestProps = Omit<
  BannerProps,
  keyof BannerExpandableProps | keyof BannerReadMoreProps
> &
  BannerCommonProps;

/** Separates the `barAction`-specific props from the ones every banner takes. */
export const splitBarActionProps = (
  props: BannerProps,
): { config: BarActionConfig; rest: RestProps } => {
  switch (props.barAction) {
    case 'expand': {
      const {
        barAction,
        expanded,
        defaultExpanded,
        onExpandedChange,
        expandedTitle,
        ...rest
      } = props;
      return {
        config: {
          barAction,
          expanded,
          defaultExpanded,
          onExpandedChange,
          expandedTitle,
        },
        rest,
      };
    }
    case 'readMore': {
      const { barAction, readMore, ...rest } = props;
      return { config: { barAction, readMore }, rest };
    }
    default: {
      const { barAction: _barAction, ...rest } = props;
      return { config: { barAction: 'none' }, rest };
    }
  }
};
