import {ComboboxControl, type ComboboxFilledProps} from "./ComboboxFilled";

export type ComboboxOutlinedProps = ComboboxFilledProps;

export function ComboboxOutlined(props: ComboboxOutlinedProps) {
  return <ComboboxControl {...props} outlined />;
}
