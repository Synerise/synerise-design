import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Header/styles';

import React, { type ReactNode, useEffect, useId } from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning } from '@synerise/ds-core';
import Icon, { ArrowLeftM, CloseM } from '@synerise/ds-icon';
import InlineEdit from '@synerise/ds-inline-edit';
import Tooltip from '@synerise/ds-tooltip';
import Button from '@synerise/nucleon/Button';
import { Header } from '@synerise/nucleon/Header';

import type { PageHeaderProps } from '../PageHeader.types';
import { hasHelpButton, titleText } from './NucleonPageHeader.map';
import * as S from './NucleonPageHeader.styles';

const BACK_MESSAGE = { id: 'DS.PAGE-HEADER.BACK', defaultMessage: 'Back' };
const CLOSE_MESSAGE = { id: 'DS.PAGE-HEADER.CLOSE', defaultMessage: 'Close' };

const definedEntries = <T extends Record<string, unknown>>(entries: T) =>
  Object.fromEntries(
    Object.entries(entries).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

const InlineEditTitle = ({
  inlineEdit,
}: Required<Pick<PageHeaderProps, 'inlineEdit'>>) => (
  <span className={S.HOOKS.inlineEdit}>
    <InlineEdit
      input={{
        name: inlineEdit.name,
        value: inlineEdit.value,
        maxLength: inlineEdit.maxLength,
        onChange: inlineEdit.handleOnChange,
        onBlur: inlineEdit.handleOnBlur,
        onEnterPress: inlineEdit.handleOnEnterPress,
        placeholder: inlineEdit.placeholder,
      }}
      size={inlineEdit.size}
      error={inlineEdit.error}
      disabled={inlineEdit.disabled}
      hideIcon={inlineEdit.hideIcon}
      customIcon={inlineEdit.customIcon}
      style={inlineEdit.style}
    />
  </span>
);

/** The help icon after the title becomes an icon button in the actions, its tooltip kept. */
const HelpButton = ({
  tooltip,
  tooltipIcon,
  handleTooltipClick,
}: Pick<PageHeaderProps, 'tooltip' | 'tooltipIcon' | 'handleTooltipClick'>) => {
  const nameId = useId();
  const title = tooltip?.title;
  const name =
    typeof title === 'string' && title
      ? { 'aria-label': title }
      : { 'aria-labelledby': nameId };
  return (
    <>
      {!(typeof title === 'string' && title) && (
        <span id={nameId} hidden>
          {title as ReactNode}
        </span>
      )}
      <Tooltip {...tooltip}>
        <Button
          variant="ghost"
          size="icon"
          tooltip={false}
          {...name}
          {...(handleTooltipClick && { onClick: handleTooltipClick })}
        >
          <Icon component={tooltipIcon} />
        </Button>
      </Tooltip>
    </>
  );
};

/** ds-page-header on Nucleon's Header, a page bar, with the caller's tabs and bar under it. */
export const NucleonPageHeader = ({
  goBackIcon,
  className,
  onGoBack,
  onClose,
  children,
  rightSide,
  title,
  description,
  bar,
  tabs,
  isolated,
  inlineEdit,
  more,
  avatar,
  tooltip,
  tooltipIcon,
  handleTooltipClick,
}: PageHeaderProps) => {
  const intl = useIntl();
  useEffect(() => {
    if (isolated) {
      designCompatWarning(
        'ds-page-header',
        'isolated',
        'the Nucleon header always draws its bottom line; the prop is ignored.',
      );
    }
  }, [isolated]);
  const text = titleText({ children, title });
  const hasHelp = hasHelpButton({ tooltip, tooltipIcon });

  const leading = (onGoBack || Boolean(avatar)) && (
    <S.Cluster>
      {onGoBack && (
        <div className={S.HOOKS.back}>
          <Button
            variant="ghost"
            size="icon"
            aria-label={intl.formatMessage(BACK_MESSAGE)}
            onClick={onGoBack}
          >
            {goBackIcon || (
              <Icon className="page-header__back" component={<ArrowLeftM />} />
            )}
          </Button>
        </div>
      )}
      {avatar}
    </S.Cluster>
  );

  const actions = (hasHelp || Boolean(rightSide) || onClose) && (
    <S.Cluster as="div" className={S.HOOKS.rightSide}>
      {hasHelp && (
        <HelpButton
          tooltip={tooltip}
          tooltipIcon={tooltipIcon}
          handleTooltipClick={handleTooltipClick}
        />
      )}
      {rightSide}
      {onClose && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={intl.formatMessage(CLOSE_MESSAGE)}
          onClick={onClose}
        >
          <Icon className="page-header__close" component={<CloseM />} />
        </Button>
      )}
    </S.Cluster>
  );

  const headerTitle = (
    <>
      {inlineEdit && <InlineEditTitle inlineEdit={inlineEdit} />}
      {text !== undefined && <span className={S.HOOKS.title}>{text}</span>}
    </>
  );

  return (
    <S.Root className={[S.HOOKS.root, className].filter(Boolean).join(' ')}>
      <Header
        level="page"
        isBar
        className={S.HOOKS.container}
        title={headerTitle}
        {...definedEntries({
          leading: leading || undefined,
          actions: actions || undefined,
          description: description ? (
            <span className={S.HOOKS.description}>{description}</span>
          ) : undefined,
          children: more ? (
            <div className={S.HOOKS.more}>{more}</div>
          ) : undefined,
        })}
      />
      {Boolean(tabs) && <S.Tabs className={S.HOOKS.tabs}>{tabs}</S.Tabs>}
      {Boolean(bar) && <S.Bar className={S.HOOKS.bar}>{bar}</S.Bar>}
    </S.Root>
  );
};
