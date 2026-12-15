import { RichTextEditor } from "@mantine-bites/lexical";
import type { MantineDemo } from "@mantinex/demo";

const code = `
import { RichTextEditor } from '@mantine-bites/lexical';

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function uploadImage(file: File) {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return { src: await readAsDataUrl(file), alt: file.name };
}

function Demo() {
  return (
    <RichTextEditor
      onImageUpload={uploadImage}
      onImageUploadError={(file, error) => console.error(file.name, error)}
    >
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>

        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ImageUpload />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>

      <RichTextEditor.Content placeholder="Pick, paste or drop an image" />
    </RichTextEditor>
  );
}
`;

function readAsDataUrl(file: File) {
	return new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});
}

async function uploadImage(file: File) {
	await new Promise((resolve) => setTimeout(resolve, 1500));
	return { src: await readAsDataUrl(file), alt: file.name };
}

function Demo() {
	return (
		<RichTextEditor
			onImageUpload={uploadImage}
			onImageUploadError={(file, error) => console.error(file.name, error)}
		>
			<RichTextEditor.Toolbar>
				<RichTextEditor.ControlsGroup>
					<RichTextEditor.Bold />
					<RichTextEditor.Italic />
				</RichTextEditor.ControlsGroup>

				<RichTextEditor.ControlsGroup>
					<RichTextEditor.ImageUpload />
				</RichTextEditor.ControlsGroup>
			</RichTextEditor.Toolbar>

			<RichTextEditor.Content placeholder="Pick, paste or drop an image" />
		</RichTextEditor>
	);
}

export const imageUpload: MantineDemo = {
	type: "code",
	component: Demo,
	code,
};
