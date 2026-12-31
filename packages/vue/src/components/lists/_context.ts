import {useGroup} from "../../composables/control";
import type {ListProps} from "./List";
export const ListContext = useGroup<Pick<ListProps, "variant" | "selection">>(
  {},
);
