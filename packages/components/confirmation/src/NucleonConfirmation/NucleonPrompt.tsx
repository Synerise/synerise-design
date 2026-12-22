import React from 'react';

import Button from '@synerise/ds-button';
import Modal from '@synerise/ds-modal';

import { BUTTON_TYPE_MAPPING } from '../Confirmation.const';
import type { PromptProps } from '../Confirmation.types';
import { useDefaultTexts } from '../hooks/useDefaultTexts';

/**
 * Prompt under `design="nucleon"`: ds-modal with the content in its body's own padding and the two
 * buttons straight in its footer.
 */
const NucleonPrompt = ({
  type,
  texts,
  onCancel,
  onOk,
  mainButtonProps,
  secondaryButtonProps,
  content,
  ...modalProps
}: PromptProps) => {
  const allTexts = useDefaultTexts(texts);
  return (
    <Modal
      {...modalProps}
      onCancel={onCancel}
      size="small"
      footer={
        <>
          <Button type="secondary" onClick={onCancel} {...secondaryButtonProps}>
            {allTexts.secondaryButtonLabel}
          </Button>
          <Button
            type={BUTTON_TYPE_MAPPING[type]}
            onClick={onOk}
            {...mainButtonProps}
          >
            {allTexts.mainButtonLabel}
          </Button>
        </>
      }
    >
      {content}
    </Modal>
  );
};

export default NucleonPrompt;
