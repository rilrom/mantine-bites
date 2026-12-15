import {
	createControl,
	RichTextEditor,
	starterKit,
	useRichTextEditor,
} from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";
import { $getSelection, $isRangeSelection } from "lexical";

const code = `
import {
  createControl,
  RichTextEditor,
  starterKit,
  useRichTextEditor,
} from '@mantine-bites/lexical';
import { $getSelection, $isRangeSelection } from 'lexical';

function StarIcon(props: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...props}>
      <path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z" />
    </svg>
  );
}

const InsertStar = createControl({
  label: 'Insert star',
  icon: StarIcon,
  operation: (editor) => {
    editor.update(() => {
      const selection = $getSelection();

      if ($isRangeSelection(selection)) {
        selection.insertText('⭐');
      }
    });
  },
});

function Demo() {
  const editor = useRichTextEditor({
    extensions: [starterKit()],
  });

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <InsertStar />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content placeholder="Click the star control" />
    </RichTextEditor>
  );
}
`;

function StarIcon(props: { className?: string; style?: React.CSSProperties }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			{...props}
		>
			<path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z" />
		</svg>
	);
}

const InsertStar = createControl({
	label: "Insert star",
	icon: StarIcon,
	operation: (editor) => {
		editor.update(() => {
			const selection = $getSelection();

			if ($isRangeSelection(selection)) {
				selection.insertText("⭐");
			}
		});
	},
});

function Demo() {
	const editor = useRichTextEditor({
		extensions: [starterKit()],
	});

	return (
		<RichTextEditor editor={editor}>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.Italic />
					<InsertStar />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content placeholder="Click the star control" />
		</RichTextEditor>
	);
}

export const customControl: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
