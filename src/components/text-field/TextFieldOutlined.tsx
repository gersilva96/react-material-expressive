import {TextFieldControl, type TextFieldFilledProps} from "./TextFieldFilled";

export type TextFieldOutlinedProps = TextFieldFilledProps;

export function TextFieldOutlined(props: TextFieldOutlinedProps) {
  return <TextFieldControl {...props} outlined />;
}
