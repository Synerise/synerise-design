import '@synerise/nucleon/Actions/styles';

import React from 'react';

import Button from '@synerise/ds-button';
import Actions from '@synerise/nucleon/Actions';

import type { ModalFooterProps } from '../Modal.types';

const DEFAULT_TEXTS = { okButton: 'Apply', cancelButton: 'Cancel' };

/** The legacy footer's buttons in its order (prefix, Cancel, infix, OK, suffix), without its frame. */
export const NucleonFooterButtons = ({
  CustomFooterButton = Button,
  prefix,
  infix,
  suffix,
  onOk,
  onCancel,
  texts = DEFAULT_TEXTS,
  okButton,
  okButtonProps,
  cancelButton,
  cancelButtonProps,
  cancelText,
  okText,
  okType,
}: Partial<ModalFooterProps>) => (
  <>
    {prefix}
    {cancelButton || (
      <CustomFooterButton
        type="ghost"
        onClick={onCancel}
        disabled={!onCancel}
        {...cancelButtonProps}
      >
        {cancelText || texts?.cancelButton}
      </CustomFooterButton>
    )}
    {infix}
    {okButton || (
      <CustomFooterButton
        type={okType || 'primary'}
        onClick={onOk}
        disabled={!onOk}
        {...okButtonProps}
      >
        {okText || texts?.okButton}
      </CustomFooterButton>
    )}
    {suffix}
  </>
);

/**
 * The exported `ModalFooter` under nucleon: the dialog's footer section is the frame, so it renders
 * only the buttons, in a Nucleon Actions row. `footer={null}` renders nothing, a footer node as given.
 */
export const NucleonModalFooter = ({
  footer,
  ...props
}: Partial<ModalFooterProps>) => {
  if (footer === null) {
    return null;
  }
  if (footer) {
    return <>{footer}</>;
  }
  return (
    <Actions data-testid="modal-footer">
      <NucleonFooterButtons {...props} />
    </Actions>
  );
};
