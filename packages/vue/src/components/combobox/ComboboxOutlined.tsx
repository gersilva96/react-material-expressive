import {defineControl} from "../../composables/control";
import {ComboboxControl, type ComboboxFilledProps} from "./ComboboxFilled";
export type ComboboxOutlinedProps = ComboboxFilledProps;
export const ComboboxOutlined = defineControl<ComboboxOutlinedProps>(
  "ComboboxOutlined",
  () => {
    return (props) => {
      return <ComboboxControl {...props} outlined />;
    };
  },
  "value",
);
