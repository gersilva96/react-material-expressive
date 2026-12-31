import {defineControl} from "../../composables/control";
import {InputControl, type InputFilledProps} from "./InputFilled";
export type InputOutlinedProps = InputFilledProps;
export const InputOutlined = defineControl<InputOutlinedProps>(
  "InputOutlined",
  () => {
    return (props) => {
      return <InputControl {...props} outlined />;
    };
  },
  "input",
);
