import type {VNode} from "vue";
import * as UI from "../index";

const options = [
  {value: "a", label: "Amber"},
  {value: "b", label: "Blue"},
];
const tabs = [
  {id: "one", header: "Inbox", content: "Incoming messages"},
  {id: "two", header: "Sent", content: "Sent messages"},
];
const icon = <span aria-hidden>+</span>;
const close = () => {};
const dot =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3C/svg%3E";

// A new public export must have a representative usage here. Keep these
// examples independent of the gallery, its CSS and its dependencies.
export const examples = {
  Amount: <UI.Amount defaultValue={2} />,
  Avatar: <UI.Avatar name="Alex Green" />,
  AvatarStack: (
    <UI.AvatarStack avatars={[{id: "1", initials: "AG", alt: "Alex Green"}]} />
  ),
  Badge: <UI.Badge text="New" />,
  Blob: <UI.Blob>Sample</UI.Blob>,
  BottomSheet: (
    <UI.BottomSheet isVisible label="Filters" onClose={close}>
      By date
    </UI.BottomSheet>
  ),
  Button: <UI.Button>Send</UI.Button>,
  ButtonGroup: (
    <UI.ButtonGroup label="File">
      <UI.Button>Save</UI.Button>
      <UI.Button>Print</UI.Button>
    </UI.ButtonGroup>
  ),
  ButtonGroupConnected: (
    <UI.ButtonGroupConnected label="Views">
      <UI.Button selected>Day</UI.Button>
      <UI.Button selected={false}>Week</UI.Button>
    </UI.ButtonGroupConnected>
  ),
  Card: (
    <UI.Card>
      <UI.Card.Header>Message</UI.Card.Header>
      <UI.Card.Body>Draft</UI.Card.Body>
      <UI.Card.Footer>Today</UI.Card.Footer>
    </UI.Card>
  ),
  Carousel: (
    <UI.Carousel labels={{label: "Places"}}>
      <UI.Carousel.Item label="Lake" href="#lake">
        Lake
      </UI.Carousel.Item>
      <UI.Carousel.Item label="Park" href="#park">
        Park
      </UI.Carousel.Item>
    </UI.Carousel>
  ),
  Checkbox: <UI.Checkbox label="Notify me" />,
  Chips: (
    <UI.Chips.Group aria-label="Filter" selection="single">
      <UI.Chips text="Unread" selected />
      <UI.Chips text="Read" />
    </UI.Chips.Group>
  ),
  Circle: <UI.Circle value={40} />,
  ComboboxFilled: <UI.ComboboxFilled label="Color" options={options} />,
  ComboboxOutlined: <UI.ComboboxOutlined label="Color" options={options} />,
  Container: <UI.Container>Content</UI.Container>,
  DatePicker: <UI.DatePicker isVisible onClose={close} />,
  DateRangePicker: <UI.DateRangePicker isVisible onClose={close} />,
  Dialog: (
    <UI.Dialog isVisible onClose={close}>
      <UI.Dialog.Header headline="Save changes?" />
      <UI.Dialog.Body>Unsaved draft</UI.Dialog.Body>
      <UI.Dialog.Footer>
        <UI.Button>Save</UI.Button>
      </UI.Dialog.Footer>
    </UI.Dialog>
  ),
  Divider: <UI.Divider />,
  DockedToolbar: (
    <UI.DockedToolbar aria-label="Tools">
      <UI.Button>Copy</UI.Button>
    </UI.DockedToolbar>
  ),
  DotBadge: <UI.DotBadge />,
  Dropdown: (
    <UI.Dropdown menu={<UI.Dropdown.Item label="Print" />}>
      <UI.Button>Actions</UI.Button>
    </UI.Dropdown>
  ),
  ExtendedFAB: <UI.ExtendedFAB icon={icon} text="Create" />,
  FAB: <UI.FAB icon={icon} aria-label="Create" />,
  FABMenu: (
    <UI.FABMenu icon={icon}>
      <UI.FABMenu.Item label="New draft" icon={icon} />
    </UI.FABMenu>
  ),
  FloatingToolbar: (
    <UI.FloatingToolbar aria-label="Tools">
      <UI.Button>Copy</UI.Button>
    </UI.FloatingToolbar>
  ),
  Gallery: (
    <UI.Gallery>
      <UI.Gallery.Row>
        <UI.Img src={dot} alt="Dot" />
      </UI.Gallery.Row>
    </UI.Gallery>
  ),
  Icon: <UI.Icon icon={icon} />,
  IconButton: <UI.IconButton icon={icon} aria-label="Add" />,
  Img: <UI.Img src={dot} alt="Dot" />,
  InputFilled: <UI.InputFilled label="Name" />,
  InputOutlined: <UI.InputOutlined label="Name" />,
  LinkBox: <UI.LinkBox href="#inbox">Inbox</UI.LinkBox>,
  LinkContainer: <UI.LinkContainer href="#draft">Draft</UI.LinkContainer>,
  List: (
    <UI.List>
      <UI.List.Item headline="Inbox" href="#inbox" />
    </UI.List>
  ),
  Loading: <UI.Loading />,
  LoadingIndicator: <UI.LoadingIndicator />,
  MaterialSymbol: <UI.MaterialSymbol name="add" />,
  MediaFrame: (
    <UI.MediaFrame>
      <img src={dot} alt="Dot" />
    </UI.MediaFrame>
  ),
  Menu: (
    <UI.Menu aria-label="File">
      <UI.Menu.Item label="Save" />
    </UI.Menu>
  ),
  NavigationBar: (
    <UI.NavigationBar aria-label="Destinations">
      <UI.NavigationBar.Item icon={icon} label="Create" href="#create" active />
    </UI.NavigationBar>
  ),
  NavigationRail: (
    <UI.NavigationRail>
      <UI.NavigationRail.Item
        icon={icon}
        label="Create"
        href="#create"
        active
      />
    </UI.NavigationRail>
  ),
  OnIconBadge: (
    <div
      style={{
        position: "relative",
        width: "24px",
        height: "24px",
        margin: "8px",
      }}>
      <UI.Icon icon={icon} />
      <UI.OnIconBadge count={3} />
    </div>
  ),
  OverflowMenu: (
    <UI.OverflowMenu menu={<UI.OverflowMenu.Item label="Print" />}>
      <UI.Button>More</UI.Button>
    </UI.OverflowMenu>
  ),
  PerspectiveCard: <UI.PerspectiveCard>Places</UI.PerspectiveCard>,
  PerspectiveImage: (
    <UI.PerspectiveImage>
      <img src={dot} alt="Dot" />
    </UI.PerspectiveImage>
  ),
  Progress: <UI.Progress value={40} />,
  Radio: <UI.Radio label="Email" name="delivery" />,
  ScrollField: (
    <UI.ScrollField values={[10, 20, 30]} labels={{label: "Minutes"}} />
  ),
  Search: (
    <UI.Search result={<UI.Search.Item label="Inbox" />}>
      <UI.Search.Input />
    </UI.Search>
  ),
  SearchInput: <UI.SearchInput clearable defaultValue="Inbox" />,
  Section: <UI.Section>News</UI.Section>,
  SelectFilled: <UI.SelectFilled label="Color" options={options} />,
  SelectOutlined: <UI.SelectOutlined label="Color" options={options} />,
  SideSheet: (
    <UI.SideSheet isVisible title="Details" onClose={close}>
      File name
    </UI.SideSheet>
  ),
  Slider: <UI.Slider defaultValue={35} labels={{label: "Volume"}} />,
  SliderDual: (
    <UI.SliderDual
      defaultValue={{min: 20, max: 80}}
      labels={{label: "Price"}}
    />
  ),
  Snackbar: <UI.Snackbar isVisible text="Saved" showClose onClose={close} />,
  SnackbarWrapper: (
    <UI.SnackbarWrapper>
      <UI.Snackbar isVisible text="Saved" />
    </UI.SnackbarWrapper>
  ),
  SplitButton: (
    <UI.SplitButton
      text="Send"
      menu={<UI.SplitButton.Item label="Schedule" />}
    />
  ),
  Stories: (
    <UI.Stories>
      <UI.Stories.User name="Alex" src={dot} alt="Alex" />
    </UI.Stories>
  ),
  Switch: <UI.Switch label="Notifications" />,
  Table: (
    <UI.Table aria-label="Mail">
      <UI.Table.Head>
        <UI.Table.Row>
          <UI.Table.HeaderCell>Subject</UI.Table.HeaderCell>
        </UI.Table.Row>
      </UI.Table.Head>
      <UI.Table.Body>
        <UI.Table.Row>
          <UI.Table.Cell>Report</UI.Table.Cell>
        </UI.Table.Row>
      </UI.Table.Body>
    </UI.Table>
  ),
  TabsPrimary: <UI.TabsPrimary tabs={tabs} />,
  TabsSecondary: <UI.TabsSecondary tabs={tabs} />,
  TextElement: <UI.TextElement title="Messages" body="Inbox" />,
  TextFieldFilled: <UI.TextFieldFilled label="Notes" />,
  TextFieldOutlined: <UI.TextFieldOutlined label="Notes" />,
  TimePicker: <UI.TimePicker isVisible onClose={close} />,
  ToggleTheme: <UI.ToggleTheme darkIcon={icon} lightIcon={icon} />,
  ToggleThemeMenu: <UI.ToggleThemeMenu icon={icon} />,
  Tooltip: (
    <UI.Tooltip text="Save draft" defaultOpen>
      <UI.Button>Save</UI.Button>
    </UI.Tooltip>
  ),
  TopAppBar: (
    <UI.TopAppBar>
      <UI.TopAppBar.Small title="Messages" />
    </UI.TopAppBar>
  ),
  Video: <UI.Video autoPlay={false} controls aria-label="Product tour" />,
} satisfies Record<keyof typeof UI, VNode>;
