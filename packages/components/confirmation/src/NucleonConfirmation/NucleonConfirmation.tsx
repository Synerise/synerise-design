import '@synerise/nucleon/Dialog/styles';

import React, { type ReactNode, useCallback, useState } from 'react';
import { useIntl } from 'react-intl';

import Button from '@synerise/ds-button';
import { toNucleonGlyph, toNucleonIcon } from '@synerise/ds-core';
import Icon, { ArrowLeftM, ShowM } from '@synerise/ds-icon';
import type { ListItemProps } from '@synerise/ds-list-item';
import Modal from '@synerise/ds-modal';
import Panel from '@synerise/ds-panel';
import Radio from '@synerise/ds-radio';
import { DialogDescription, DialogTitle } from '@synerise/nucleon/Dialog';
import { Icon as NucleonIcon } from '@synerise/nucleon/Icon';

import { BUTTON_TYPE_MAPPING } from '../Confirmation.const';
import type {
  ConfirmationProps,
  ConfirmationType,
  DisplayMode,
} from '../Confirmation.types';
import { BatchItemsList } from '../components/BatchItemsList';
import { useDefaultTexts } from '../hooks/useDefaultTexts';
import { ICON_TONE } from './NucleonConfirmation.map';
import * as S from './NucleonConfirmation.styles';

const BACK_MESSAGE = { id: 'DS.CONFIRMATION.BACK', defaultMessage: 'Back' };

const QuestionIcon = ({
  icon,
  type,
}: {
  icon: ReactNode;
  type: ConfirmationType;
}) => {
  const glyph = toNucleonGlyph(icon);
  return (
    <S.IconSlot>
      {glyph ? (
        <NucleonIcon glyph={glyph} tone={ICON_TONE[type]} />
      ) : (
        toNucleonIcon(icon, 'ds-confirmation')
      )}
    </S.IconSlot>
  );
};

/**
 * ds-confirmation under `design="nucleon"`: ds-modal (which renders a Nucleon prompt) holding
 * Nucleon's prompt anatomy, an icon, DialogTitle and DialogDescription, centred.
 */
const NucleonConfirmation = <ItemType extends ListItemProps>({
  type,
  texts,
  title,
  description,
  onCancel,
  onOk,
  icon,
  batchActionItems,
  decisionOptions,
  relatedObjects,
  additionalInfo,
  secondaryButtonProps,
  mainButtonProps,
  customFooterComponent,
  afterClose,
  ...modalProps
}: ConfirmationProps<ItemType>) => {
  const { formatMessage } = useIntl();
  const [mode, setMode] = useState<DisplayMode>('default');
  const allTexts = useDefaultTexts(texts);

  // As in the legacy component: the related-objects face belongs to one opening.
  const handleAfterClose = useCallback(() => {
    setMode('default');
    afterClose?.();
  }, [afterClose]);

  const isQuestion = mode === 'default';
  const hasExtras =
    Boolean(additionalInfo) ||
    Boolean(batchActionItems?.length) ||
    Boolean(decisionOptions?.length);

  const question = (
    <S.Question className={S.QUESTION_HOOK}>
      <QuestionIcon icon={icon} type={type} />
      <DialogTitle>{title}</DialogTitle>
      {description && <DialogDescription>{description}</DialogDescription>}
      {hasExtras && (
        <S.Extras>
          {additionalInfo && <Panel p="16px">{additionalInfo}</Panel>}
          {batchActionItems?.length ? (
            <BatchItemsList
              items={batchActionItems}
              title={allTexts.batchActionItemsTitle}
            />
          ) : null}
          {decisionOptions?.length ? (
            <Panel p="16px" label={allTexts.decisionTitle}>
              <Radio.Group>
                {decisionOptions.map((option) => (
                  <Radio key={option.id} {...option} />
                ))}
              </Radio.Group>
            </Panel>
          ) : null}
        </S.Extras>
      )}
    </S.Question>
  );

  // Nucleon's DialogFooter puts every child in its Actions cluster at the end, the primary last.
  const hasButtons =
    Boolean(relatedObjects) ||
    Boolean(customFooterComponent) ||
    Boolean(onOk) ||
    Boolean(onCancel);
  const footer =
    isQuestion && hasButtons ? (
      <>
        {relatedObjects && (
          <Button
            onClick={() => setMode('related-objects')}
            type="ghost"
            mode="icon-label"
          >
            <Icon component={<ShowM />} />
            {allTexts.relatedObjectsButtonLabel}
          </Button>
        )}
        {customFooterComponent}
        {onCancel && (
          <Button type="secondary" onClick={onCancel} {...secondaryButtonProps}>
            {allTexts.secondaryButtonLabel}
          </Button>
        )}
        {onOk && (
          <Button
            type={BUTTON_TYPE_MAPPING[type]}
            onClick={onOk}
            {...mainButtonProps}
          >
            {allTexts.mainButtonLabel}
          </Button>
        )}
      </>
    ) : null;

  const backTitle = isQuestion ? undefined : (
    <S.BackTitle>
      <Button
        type="ghost"
        mode="single-icon"
        aria-label={formatMessage(BACK_MESSAGE)}
        onClick={() => setMode('default')}
      >
        <Icon component={<ArrowLeftM />} />
      </Button>
      {allTexts.relatedObjectsTitle}
    </S.BackTitle>
  );

  return (
    <Modal
      {...modalProps}
      onCancel={onCancel}
      size="small"
      centered
      blank={isQuestion}
      footer={footer}
      bodyFullWidth={isQuestion}
      afterClose={handleAfterClose}
      title={backTitle}
    >
      {isQuestion ? question : relatedObjects}
    </Modal>
  );
};

export default NucleonConfirmation;
