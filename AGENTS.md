# Mantine bites

Guidance for coding agents working in this repository.

## Project

Mantine bites is a pnpm workspace managed by Turbo. Each extension is published as its own package under `@mantine-bites/*` and should reuse the Mantine API (factory pattern, Styles API, theme, vars resolver) rather than reimplement it.

Packages are `lexical` (rich text editor, the counterpart of `@mantine/tiptap`), `lightbox` (image lightbox), and `recurrence-input` (repeat rules as an RFC 5545 RRULE string). `apps/docs` also hosts the form builder, a tool rather than a published package.

`packages/lightbox` is the reference for package layout, config files, and component structure, and `pnpm create-package` scaffolds new packages from it. `CONTRIBUTING.md` covers install, dev commands, and PR conventions.

## Conventions

- Component props extend `BoxProps`, `StylesApiProps`, and `ElementProps`; the factory declares its `stylesNames` and `vars`; colours resolve through `createVarsResolver` and `getThemeColor`.
- Export types and components by name from `src/index.ts` with explicit `.js` extensions.
- Prop JSDoc names the prop and its default: ``/** Label shown above the input, `'Label'` by default */``.
- CSS modules use `.root`, Mantine variables, and component-scoped variables such as `var(--lightbox-color)`. Class selectors are camelCase.
- Always give an `if` body its own braces and line.

## Lexical Package

`@mantine-bites/lexical` mirrors the `@mantine/tiptap` API: `RichTextEditor` with `Toolbar`, `ControlsGroup`, `Content`, and one static component per control. The consumer owns the editor. They create it with `useRichTextEditor` (or `createRichTextEditor` outside React) and pass it as `<RichTextEditor editor={editor}>`, which renders it through `LexicalExtensionEditorComposer`.

Features are Lexical extensions, not React plugins. `starterKit()` in `src/extensions/starterKit.ts` is a function because Lexical cannot remove a dependency from an extension, so `{ table: false }` has to leave it out at construction. `RICH_TEXT_EDITOR_NODES` in `src/theme.ts` must list the same nodes for editors that are not built from extensions. `createRichTextEditor` always adds the theme, and gives each editor its own copy from `createRichTextEditorTheme` because Lexical merges nested theme objects in place. It also adds `TEXT_COLOR_IMPORT` from `src/utils/textColor.ts`, because Lexical drops inline text colors when it imports HTML.

`useRichTextEditor` delays disposal with a timeout so strict mode and Fast Refresh can cancel it, and builds a new editor from the saved content when a hidden `<Activity>` is shown again.

`useRichTextEditorState` registers one update listener that reads the selection into `RichTextEditorState`. Built-in controls read that state from context. `createControl` also runs `isActive` and `isDisabled` in an editor read on every update through `useControlStatus`, so custom controls can check for any node. Every control must be disabled when the extension it needs is missing, through `editor.hasNodes` or `getPeerDependencyFromEditor`. Most controls are built with `createControl` in `src/controls/controls.tsx`. The link, color picker, and table insert controls use popovers and live in their own files. Table controls find the selected table and cells with `$getSelectedTable` in `src/utils/table.ts`.

Styles API selectors, data attributes, label keys, and theme component names match `@mantine/tiptap`, apart from the `typography` selector. The "Migrating from @mantine/tiptap" section of `apps/docs/docs/lexical.mdx` lists every remaining difference and must be updated with any API change.

`RichTextEditor.SourceCode` keeps its mode in context through `useSourceCodeMode`, and swaps the content for an HTML textarea using `@lexical/html`. Built-in controls are disabled while it is on through `BuiltInControl` in `src/controls/BuiltInControl.tsx`, so a new control must render it instead of `RichTextEditorControl`.

`RichTextEditor.InvisibleCharacters` keeps `invisibleCharactersVisible` in context through `useInvisibleCharacters`, which sets `data-invisible-characters` on the content and marks spaces with the `mantine-bites-rte-space` CSS custom highlight. Lexical owns the content editable DOM, so markers are drawn only with CSS in `RichTextEditor.module.css` and highlight ranges, never with DOM changes or editor nodes.

`RichTextEditor.Details` uses `DetailsNode`, `DetailsSummaryNode`, and `DetailsContentNode` from `src/nodes/DetailsNode.ts`, serialized with the stable `details`, `details-summary`, and `details-content` types and exported as `<details>`, `<summary>`, and `<div data-type="detailsContent">`. `DetailsExtension` calls `registerDetails` from `src/utils/details.ts`, whose transforms keep every details block shaped as one summary followed by one content node and unwrap anything else. Changing a `type` name breaks saved documents.

`ImageNode` in `src/nodes/ImageNode.ts` is an inline decorator serialized with the stable `image` type and exported as `<img>`. `ImageExtension` calls `registerImages` from `src/utils/image.ts` with its config, which holds `onImageUpload` and `onImageUploadError`. It handles `INSERT_IMAGE_COMMAND`, `UPLOAD_IMAGES_COMMAND`, and pasted or dropped image files. An upload inserts a placeholder `ImageNode` with an upload status and a blob preview, tracked by node key, then settles it in a `HISTORY_MERGE_TAG` update, either into the uploaded image or into a `data-upload-error` placeholder that is removed after 3 seconds. A placeholder exports no HTML and an empty `src` to JSON, and a transform removes any image without `src` that is not uploading.

`RichTextEditor.SlashMenu` has no `@mantine/tiptap` counterpart. `$getSlashMatch` in `src/utils/slashMatch.ts` finds the slash before the caret and `useSlashMatch` tracks it, including slashes dismissed with Escape or restored by undo. The menu is a Mantine `Combobox` anchored to a hidden element that is moved to the slash. Focus stays in the content, so keys are handled with Lexical commands that are registered only while the menu is open. Commands live in `DEFAULT_SLASH_COMMANDS` in `src/slashCommands.ts`, and each one needs an `isDisabled` that leaves it out when its extension is missing.

Lexical is pre-1.0 and its minor releases break, so every `lexical` and `@lexical/*` peer and dev dependency is pinned to the same minor (currently `^0.54.0`) and they are bumped together. Lexical ships ESM only, so the package's `jest.config.cjs` runs `esbuild-jest` over `lexical`, `@lexical/*`, and `@preact` in `node_modules` through `transformIgnorePatterns`.

## Recurrence Input Package

`@mantine-bites/recurrence-input` exports `RecurrenceInput`, a button input that opens its controls in a `Popover` or `Modal`. The controls are the internal `RecurrenceControls` in `src/components/`, which is not exported and shares the styles and context of the input. The value is a bare RRULE string or `null`, and it is the only state. Controls parse it with `parseRecurrenceRule`, edit the resulting `RecurrenceRule`, and write it back with `stringifyRecurrenceRule`.

`rrule` is a dev dependency only. Tests expand our output with it, the same way `@mantine/schedule` does.

`BYSETPOS` counts across the whole year in a yearly rule, not within each month. A `workday` rule can therefore only have one month. The controls disable the option while several months are selected, and `BYSETPOS` with several `BYMONTH` values parses as `unsupported`.

A rule the controls cannot show must parse as `unsupported`, never as a supported rule with parts left out, because any edit rewrites the whole string. `onChange` must not run until the user changes something.

`UNTIL` is written as `YYYYMMDDT235959`, because schedule reads a date without a time as midnight and drops events on the last day. A parsed `UNTIL` keeps its text in `end.until` until the date changes. Dates stay `YYYY-MM-DD` strings and `DateParts`, so no local `Date` can shift them by a day.

`RecurrenceInput` sets `closeOnEscape={false}` on `Popover` and handles Escape itself, so that Escape closes an open select or calendar before it closes the dropdown. Controls inside the popover render with `withinPortal={false}`, otherwise a click on an option counts as a click outside.

## Docs Site Tools

Tools are interactive pages on the docs site rather than published packages. They live entirely in `apps/docs`, have no build pipeline of their own, and are linked from the "Tools" section of `apps/docs/pages/index.tsx` rather than `PACKAGES_DATA`. `pnpm create-package` does not scaffold them. A tool page renders inside `<Shell fluid>`, which stretches the header to full width and drops the page padding.

### Form builder

Lets users compose a form from fields, layout rows, fieldsets, and content blocks, try it with live validation, then copy the generated `@mantine/form` code. The page is `apps/docs/pages/form-builder.tsx` and the implementation is in `apps/docs/components/FormBuilder/`.

The preview and the generated code both read from `FIELD_TYPES` through `describeField`, so the two cannot drift apart as long as new behaviour goes through the registry. Adding a field type means adding it to the `FieldType` union and `FIELD_TYPES` in `fieldTypes.ts` (including its `valueKind`, which decides the condition operators it offers), an icon in `fieldIcons.ts`, and its component to `COMPONENTS` in `FormPreview.tsx` if it isn't there yet. The preview throws for any component name missing from that map.

Conditions reference fields by id rather than key, because keys are derived from labels. Each operator in `OPERATORS` has a `test` for the preview and a `print` for the generated code, and the two must stay equivalent. Clauses that point at a deleted field, or at the node's own fields, are skipped by `getActiveCondition` and flagged in the inspector.

The builder state is saved to localStorage under `mantine-bites-form-builder`. `deserialize` in `FormBuilder.tsx` fills missing `FormSettings` keys from `DEFAULT_SETTINGS`, but nodes are loaded as stored, so a change to a node's shape must tolerate documents saved by earlier versions.

## Testing

Tests are Jest with Testing Library, co-located as `ComponentName.test.tsx`. Cover new components with `tests.itSupportsSystemProps` from `@mantine-tests/core`, and add jest-axe checks for accessibility. A bug fix needs a test that fails without it.

## Package Scaffolding

`pnpm create-package` runs `scripts/create-package.ts`, which generates a package and its docs page from the lightbox patterns. Update the script in the same change whenever you alter one of the conventions it emits: package config files, the component implementation pattern, `src/index.ts` exports, the test file structure, the docs page layout under `apps/docs`, the `PACKAGES_DATA` shape in `apps/docs/data.ts`, or shared devDependency versions.
