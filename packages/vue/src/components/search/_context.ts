import {useGroup} from "../../composables/control";
export const SearchContext = useGroup<{
  resultsId?: string;
  fullScreen?: boolean;
}>({});
