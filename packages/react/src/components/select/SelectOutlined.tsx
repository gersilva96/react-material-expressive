import {SelectControl, type SelectFilledProps} from "./SelectFilled";

export type SelectOutlinedProps = SelectFilledProps;

export function SelectOutlined(props: SelectOutlinedProps) {
  return <SelectControl {...props} outlined />;
}
