import {Button, type ButtonProps} from "vue-material-expressive";
const props: ButtonProps = {size: "xl", selected: false};
void [Button, props];
// @ts-expect-error invalid size
const invalid: ButtonProps = {size: "medium"};

void invalid;
