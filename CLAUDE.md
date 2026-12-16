# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Mantine bites is a monorepo containing bite-sized Mantine extensions. Each extension is published as an independent npm package under `@mantine-bites/*`. Extensions should leverage as much of the existing Mantine API as possible (styles API, factory pattern, theme integration, etc.) rather than reinventing functionality.

**Current packages:**
- `lexical` - Rich text editor built on Lexical, the counterpart of `@mantine/tiptap` (see [Lexical package](#lexical-package))
- `lightbox` - Full-screen image lightbox with thumbnails, zoom, fullscreen, and carousel navigation
- `recurrence-input` - Input for repeat rules that outputs an RFC 5545 RRULE string (see [Recurrence input package](#recurrence-input-package))

**Current tools:**
- `form-builder` - Visual form builder on the docs site that generates `@mantine/form` code (not a published package, see [Docs site tools](#docs-site-tools))

## Monorepo Structure

This is a pnpm workspace managed by Turbo:

```
mantine-bites/
├── apps/
│   ├── docs/        # Next.js documentation site (also hosts tools such as the form builder)
│   └── storybook/   # Storybook component showcase
├── packages/
│   ├── lexical/            # Lexical rich text editor package
│   ├── lightbox/           # Lightbox extension package
│   ├── recurrence-input/   # Repeat rule input package
│   ├── rollup-config/      # Shared Rollup build configuration
│   └── typescript-config/  # Shared TypeScript configurations
└── scripts/
    ├── generate-dts.ts     # Generate type definitions post-build
    └── prepare-css.ts      # Prepare CSS outputs (styles.css + styles.layer.css)
```

## Development Commands

### Root-level commands (uses Turbo)
- `pnpm dev` - Run dev mode across all apps
- `pnpm dev:storybook` - Run Storybook dev server
- `pnpm dev:docs` - Run docs site dev server
- `pnpm build` - Build all packages
- `pnpm test` - Run all tests
- `pnpm lint` - Lint all packages (Biome + Stylelint)
- `pnpm tsc` - Type check all packages
- `pnpm docgen` - Generate documentation
- `pnpm clean` - Clean build artifacts

### Individual package scripts
Within `packages/*/`:
- `pnpm build` - Rollup build (ESM + CJS + types + CSS)
- `pnpm test` - Run Jest tests
- `pnpm lint` - Run Biome and Stylelint
- `pnpm tsc` - Type check without emit

## Package Architecture

### Standard package structure
```
packages/PACKAGE_NAME/
├── src/
│   ├── index.ts                    # Barrel exports (types + components)
│   ├── ComponentName.tsx           # Root component implementation
│   ├── ComponentName.context.ts    # Context (for complex components with shared state)
│   ├── ComponentName.defaults.ts   # Default props constant (for complex components)
│   ├── ComponentName.module.css    # CSS module styles
│   ├── ComponentName.test.tsx      # Tests
│   ├── ComponentName.story.tsx     # Storybook stories
│   ├── components/                 # Sub-components (for complex packages)
│   ├── hooks/                      # Custom hooks
│   └── utils/                      # Utilities
├── package.json
├── rollup.config.ts
├── jest.config.cjs
├── jsdom.mocks.cjs
├── tsconfig.json
└── global.d.ts
```

Simple packages may omit `context.ts`, `defaults.ts`, and subdirectories.

### Component implementation pattern

All extensions follow the Mantine factory pattern:

```typescript
import {
  Box,
  type BoxProps,
  type ElementProps,
  factory,
  type Factory,
  getThemeColor,
  type MantineColor,
  type StylesApiProps,
  useProps,
  useStyles,
  createVarsResolver,
} from "@mantine/core";
import classes from "./ComponentName.module.css";

// Define styles API selectors
export type ComponentNameStylesNames = "root";

// Define CSS variables mapping
export type ComponentNameCssVariables = {
  root: "--component-name-color";
};

// Props extend BoxProps + StylesApiProps + native element props
export interface ComponentNameProps
  extends BoxProps,
    StylesApiProps<ComponentNameFactory>,
    ElementProps<"div"> {
  /** JSDoc description, `'default value'` by default */
  label?: React.ReactNode;
  /** Controls `background-color`, key of `theme.colors` or any valid CSS color, `theme.primaryColor` by default */
  color?: MantineColor;
}

export type ComponentNameFactory = Factory<{
  props: ComponentNameProps;
  ref: HTMLDivElement;
  stylesNames: ComponentNameStylesNames;
  vars: ComponentNameCssVariables;
  // Add staticComponents when exposing sub-components as static properties:
  // staticComponents: { SubComponent: typeof SubComponent };
}>;

const defaultProps: Partial<ComponentNameProps> = {};
// For complex components with many defaults, extract to ComponentName.defaults.ts:
// export const COMPONENT_NAME_DEFAULT_PROPS = { ... } as const;

const varsResolver = createVarsResolver<ComponentNameFactory>(
  (theme, { color }) => ({
    root: {
      "--component-name-color": getThemeColor(color, theme),
    },
  }),
);

export const ComponentName = factory<ComponentNameFactory>((_props) => {
  const props = useProps("ComponentName", defaultProps, _props);
  const { classNames, className, style, styles, unstyled, vars, ...others } =
    props;

  const getStyles = useStyles<ComponentNameFactory>({
    name: "ComponentName",
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
  });

  return <Box {...getStyles("root")} {...others} />;
});

ComponentName.displayName = "ComponentName";
ComponentName.classes = classes;
// If using staticComponents in Factory, attach them:
// ComponentName.SubComponent = SubComponent;
```

### CSS module conventions
- Use `.root` as the primary class selector
- Reference Mantine CSS variables: `var(--mantine-spacing-md)`, `var(--mantine-radius-md)`, `var(--mantine-color-white)`
- Use component-scoped CSS variables: `var(--component-name-color)`
- Class selectors must use camelCase

### Export conventions
```typescript
// index.ts - explicit named exports with .js extensions
export type {
  ComponentNameCssVariables,
  ComponentNameFactory,
  ComponentNameProps,
  ComponentNameStylesNames,
} from "./ComponentName.js";

export { ComponentName } from "./ComponentName.js";
```

### Package exports (package.json)
Packages provide dual ESM/CJS output with separate CSS entry points:
```json
{
  "exports": {
    ".": {
      "import": { "types": "./dist/types/index.d.mts", "default": "./dist/esm/index.mjs" },
      "require": { "types": "./dist/types/index.d.ts", "default": "./dist/cjs/index.cjs" }
    },
    "./styles.css": "./dist/styles.css",
    "./styles.layer.css": "./dist/styles.layer.css"
  }
}
```

### JSDoc style
Follow the Mantine convention for prop documentation:
```typescript
/** Label displayed inside the component, `'Test component'` by default */
label?: React.ReactNode;
```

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

Tools are interactive pages on the docs site rather than published packages. They live entirely in `apps/docs`, have no build pipeline of their own, and are linked from the "Tools" section of `apps/docs/pages/index.tsx` rather than `PACKAGES_DATA`. `pnpm create-package` does not scaffold them.

A tool page renders inside `<Shell fluid>`, which stretches the header to full width and drops the page padding so the tool can fill the viewport.

### Form builder

Lets users compose a form from fields, layout rows, fieldsets, and content blocks, try it with live validation, then copy the generated `@mantine/form` code. The page is `apps/docs/pages/form-builder.tsx` and the implementation is in `apps/docs/components/FormBuilder/`:

```
FormBuilder/
├── FormBuilder.tsx      # Root: toolbar, preview toggle, code modal, single-step undo, localStorage persistence
├── FormCanvas.tsx       # Drag and drop editing canvas (@dnd-kit)
├── FormPreview.tsx      # Live form for preview, COMPONENTS maps names to Mantine components
├── CodeView.tsx         # Generated code output
├── ConditionEditor.tsx  # Logic section: show, hide, require, disable, and read only conditions
├── Inspector.tsx        # Side panel for the selected node and form settings
├── FieldInspector.tsx   # Label, options, validation rules, and column span for a field
├── FieldPalette.tsx     # Field picker
├── PropControls.tsx     # Renders a control for each PropDef
├── fieldTypes.ts        # FIELD_TYPES registry: component, import source, allowed rules, props
├── nodes.ts             # Node tree types (field, content, row, fieldset) and tree operations
├── defaults.ts          # Starting document and FormSettings
├── props.ts             # PropDef type and shared prop definitions (size, radius, color, etc.)
├── resolve.ts           # describeField, shared by the preview and code generation
├── validation.ts        # Maps field rules to @mantine/form validators
├── conditions.ts        # Condition model, OPERATORS registry, evaluation and printing
├── generateCode.ts      # Builds the output source from the document
├── print.ts             # Low-level printing helpers (quoting, imports, JSX elements)
└── fieldIcons.ts        # Icons for fields, content blocks, and containers
```

The preview and the generated code both read from `FIELD_TYPES` through `describeField`, so the two cannot drift apart as long as new behaviour goes through the registry. Adding a field type means adding it to the `FieldType` union and `FIELD_TYPES` in `fieldTypes.ts` (including its `valueKind`, which decides the condition operators it offers), an icon in `fieldIcons.ts`, and its component to `COMPONENTS` in `FormPreview.tsx` if it isn't there yet. The preview throws for any component name missing from that map.

Conditions reference fields by id rather than key, because keys are derived from labels. Each operator in `OPERATORS` has a `test` for the preview and a `print` for the generated code, and the two must stay equivalent. Clauses that point at a deleted field, or at the node's own fields, are skipped by `getActiveCondition` and flagged in the inspector.

The builder state is saved to localStorage under `mantine-bites-form-builder`. `deserialize` in `FormBuilder.tsx` fills missing `FormSettings` keys from `DEFAULT_SETTINGS`, but nodes are loaded as stored, so a change to a node's shape must tolerate documents saved by earlier versions.

## Build System

### Rollup
Packages use a shared Rollup config (`@mantine-bites/rollup-config`):
- **Input**: `./src/index.ts`
- **ESM output**: `dist/esm/*.mjs`
- **CJS output**: `dist/cjs/*.cjs`
- PostCSS with CSS modules (scoped with `"me"` prefix)
- `'use client'` banner added to all chunks except index
- Sourcemaps enabled

### Build pipeline
1. Rollup bundles ESM and CJS with CSS extraction
2. `generate-dts.ts` generates `.d.ts` and `.d.mts` type definitions
3. `prepare-css.ts` moves CSS to `dist/styles.css` and creates `dist/styles.layer.css` (wrapped in `@layer mantine`)

### TypeScript configuration
All packages extend `@mantine-bites/typescript-config/react-library.json`:
- Target: ES2022
- Module: NodeNext
- Strict mode enabled
- `noUncheckedIndexedAccess: true`
- JSX: react-jsx
- Declarations with declaration maps

## Testing

Uses Jest with Testing Library. Tests must pass before creating a PR.

### Running tests
```bash
# Run all tests for a specific package
pnpm test --filter @mantine-bites/PACKAGE_NAME

# Run all tests across all packages
pnpm test
```

### Test structure
Tests are co-located with source files (`ComponentName.test.tsx`).

```typescript
import { render, screen, tests } from "@mantine-tests/core";

const defaultProps: ComponentNameProps = {};

describe("@mantine/core/ComponentName", () => {
  tests.itSupportsSystemProps<ComponentNameProps, ComponentNameStylesNames>({
    component: ComponentName,
    props: defaultProps,
    polymorphic: true,
    styleProps: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: "ComponentName",
    stylesApiSelectors: ["root"],
  });

  it("renders without crashing", () => {
    render(<ComponentName label="test-label" />);
    expect(screen.getByText("test-label")).toBeInTheDocument();
  });
});
```

### When to add tests
- Bug fixes should include a test that reproduces the bug
- New features should include tests for the core functionality
- Use `@mantine-tests/core` system prop tests for all new components
- Accessibility tests via jest-axe when applicable

## Code Quality

- **Linting**: Biome handles JS/TS, Stylelint handles CSS modules. Both must pass with zero errors (warnings acceptable when appropriate)
- **Formatting**: Biome formats on save (VSCode settings provided)
- **Editor**: 2-space indentation, double quotes, LF line endings
- **Braces**: Always use curly braces for `if` statements with the body on its own line — never inline bodies:
  ```ts
  // ✗ bad
  if (x) return;
  if (x) { return; }

  // ✓ good
  if (x) {
    return;
  }
  ```

## Environment & Requirements

- **Node**: >= 22
- **pnpm**: ^12.29.0 (see the [installation guide](https://pnpm.io/installation), Corepack 0.34.4 and older cannot launch pnpm 12)

## Package Scaffolding

New packages are created using `pnpm create-package`, which runs `scripts/create-package.ts`. The script generates all boilerplate files for a new package and its docs page based on the patterns established by the lightbox package.

**Keep the script in sync:** If any of the following are changed, the implementation plan must include updating `scripts/create-package.ts` to reflect the new conventions:
- Package config files (`package.json` structure, `rollup.config.ts`, `tsconfig.json`, `jest.config.cjs`, `jsdom.mocks.cjs`, `global.d.ts`)
- Component implementation pattern (factory pattern, imports, CSS variables)
- `src/index.ts` barrel export conventions
- Test file structure (`ComponentName.test.tsx`)
- Docs page structure (`apps/docs/pages/`, `apps/docs/docs/`, `apps/docs/styles-api/`, `apps/docs/demos/`)
- `apps/docs/data.ts` shape (`PackageData` interface or `PACKAGES_DATA` object structure)
- Shared devDependency versions used across packages

## Version Control

Uses Conventional Commits for PR titles:
- `feat(package-name): description` - New feature
- `fix(package-name): description` - Bug fix
- `chore: description` - Maintenance (unscoped)

All commits in a PR are squashed using the PR title as the commit message.

### Before creating a PR
- All tests must pass (`pnpm test`)
- Linting must pass (`pnpm lint`)
- Type checking must pass (`pnpm tsc`)
- Add tests for new functionality or bug fixes when reasonable
