import {InputControl, type InputFilledProps} from "./InputFilled";

export type InputOutlinedProps = InputFilledProps;

export function InputOutlined(props: InputOutlinedProps) {
  return <InputControl {...props} outlined />;
}
