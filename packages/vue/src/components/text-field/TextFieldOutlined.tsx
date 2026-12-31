import {defineControl} from "../../composables/control";
import {TextFieldControl, type TextFieldFilledProps} from "./TextFieldFilled";
export type TextFieldOutlinedProps = TextFieldFilledProps;
export const TextFieldOutlined = defineControl<TextFieldOutlinedProps>(
  "TextFieldOutlined",
  () => {
    return (props) => {
      return <TextFieldControl {...props} outlined />;
    };
  },
  "input",
);
