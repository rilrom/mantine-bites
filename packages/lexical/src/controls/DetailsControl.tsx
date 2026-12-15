import { $findMatchingParent } from "@lexical/utils";
import { $getSelection, $isRangeSelection } from "lexical";
import { DetailsIcon } from "../icons.js";
import { $isDetailsNode, DetailsNode } from "../nodes/DetailsNode.js";
import { $unwrapDetails, $wrapSelectionInDetails } from "../utils/details.js";
import {
	createControl,
	type RichTextEditorControlBaseProps,
} from "./createControl.js";

export interface RichTextEditorDetailsControlProps
	extends RichTextEditorControlBaseProps {}

export const RichTextEditorDetailsControl: React.FC<RichTextEditorDetailsControlProps> =
	createControl({
		label: "detailsControlLabel",
		icon: DetailsIcon,
		isActive: (state) => state.inDetails,
		isDisabled: (_, editor) => !editor.hasNodes([DetailsNode]),
		operation: (editor) => {
			editor.update(() => {
				const selection = $getSelection();

				if (!$isRangeSelection(selection)) {
					return;
				}

				const details = $findMatchingParent(
					selection.anchor.getNode(),
					$isDetailsNode,
				);

				if (details) {
					$unwrapDetails(details);
				} else {
					$wrapSelectionInDetails(selection);
				}
			});
		},
	});

RichTextEditorDetailsControl.displayName = "RichTextEditorDetailsControl";
