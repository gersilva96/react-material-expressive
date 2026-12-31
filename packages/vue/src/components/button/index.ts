import type {ButtonHTMLAttributes, DefineComponent} from "vue";
import ButtonView, {type ButtonProps} from "./Button.vue";

type Props = ButtonProps &
  Omit<ButtonHTMLAttributes, keyof ButtonProps | "onClick"> & {
    onClick?: (event: MouseEvent) => void;
  };
interface Handle {
  el: HTMLButtonElement | undefined;
  focus(options?: FocusOptions): void;
  blur(): void;
}
// Keep the public constructor independent of compiler-specific SFC generics.
export const Button = ButtonView as unknown as DefineComponent<Props, Handle>;
