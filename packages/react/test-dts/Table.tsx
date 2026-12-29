import {
  Table,
  type TableLabels,
  type TextContainerProps,
} from "react-material-expressive";

const labels: TableLabels = {scrollArea: "Scrollable projects"};
export const table = <Table labels={labels} aria-label="Projects" />;

const props: TextContainerProps = {data: "Pending", width: "w-64"};

export const cell = (
  <Table.Cell>
    <Table.TextContainer {...props}>Ready</Table.TextContainer>
  </Table.Cell>
);

// @ts-expect-error Width is a CSS class, not a numeric size.
export const invalid = <Table.TextContainer width={300} />;
