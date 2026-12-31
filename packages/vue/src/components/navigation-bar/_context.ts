import {useGroup} from "../../composables/control";
// Internal: lets NavigationBar tell its items which layout to render
// (vertical pills vs horizontal pills). Not exported from public barrels.

export const NavBarContext = useGroup<{
  horizontal: boolean;
}>({
  horizontal: false,
});
