import {createContext} from "react";
import type {ListProps} from "./List";

export const ListContext = createContext<
  Pick<ListProps, "variant" | "selection">
>({});
