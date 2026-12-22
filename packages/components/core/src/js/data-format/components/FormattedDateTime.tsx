import type { Dayjs } from 'dayjs';
import React from 'react';

import { DATETIME } from '../constants';
import { useDataFormat } from '../hooks';
import type { DateToFormatOptions, MomentLike } from '../types';

export type FormattedDateTimeProps = {
  value: Date | MomentLike | Dayjs;
  options?: DateToFormatOptions;
};

export const FormattedDateTime: React.FC<FormattedDateTimeProps> = ({
  value,
  options,
}): JSX.Element => {
  const { formatValue } = useDataFormat();

  return <>{formatValue(value, { ...options, targetFormat: DATETIME })}</>;
};
