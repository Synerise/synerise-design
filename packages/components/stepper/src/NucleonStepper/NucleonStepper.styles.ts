import { StepperWrapper } from '../Stepper.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const staticClass = (component: object) => String(component).slice(1);

/**
 * The root's classes: `ds-stepper`, and the legacy StepperWrapper's static styled-components class
 * without its CSS, so a consumer selector on the deep-imported StepperWrapper still reaches the root.
 */
export const ROOT_CLASS_NAME = `ds-stepper ${staticClass(StepperWrapper)}`;
