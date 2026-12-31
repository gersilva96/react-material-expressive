import {defineControl} from "../../composables/control";
import {SelectControl, type SelectFilledProps} from "./SelectFilled";
export type SelectOutlinedProps = SelectFilledProps;
export const SelectOutlined = defineControl<SelectOutlinedProps>(
  "SelectOutlined",
  () => {
    return (props) => {
      return <SelectControl {...props} outlined />;
    };
  },
  "value",
);
