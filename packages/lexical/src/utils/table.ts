import {
	$findTableNode,
	$isTableCellNode,
	$isTableSelection,
	type TableCellNode,
	type TableNode,
} from "@lexical/table";
import { $findMatchingParent } from "@lexical/utils";
import { $getSelection, $isRangeSelection, type BaseSelection } from "lexical";

export interface SelectedTable {
	table: TableNode;
	cells: TableCellNode[];
}

/** Returns the table and the cells covered by the selection, `null` unless both ends of the selection are in the same table. */
export function $getSelectedTable(
	selection: BaseSelection | null = $getSelection(),
): SelectedTable | null {
	if (!$isRangeSelection(selection) && !$isTableSelection(selection)) {
		return null;
	}

	const anchorCell = $findMatchingParent(
		selection.anchor.getNode(),
		$isTableCellNode,
	);
	const focusCell = $findMatchingParent(
		selection.focus.getNode(),
		$isTableCellNode,
	);
	const table = anchorCell && $findTableNode(anchorCell);

	if (!table || !focusCell || $findTableNode(focusCell) !== table) {
		return null;
	}

	if (!$isTableSelection(selection)) {
		return anchorCell === focusCell ? { table, cells: [anchorCell] } : null;
	}

	return { table, cells: selection.getNodes().filter($isTableCellNode) };
}
