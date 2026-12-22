import {createContext} from "react";

export const SearchContext = createContext<{
  resultsId?: string;
  fullScreen?: boolean;
}>({});
