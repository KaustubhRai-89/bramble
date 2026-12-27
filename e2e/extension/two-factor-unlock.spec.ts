import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { entryRow, expectUnlocked, lock, openPopup, optionsUrl, pickBackup } from "./helpers";

// A vault that takes its master password together with a key file, in the built extension: the
// restore, the unlock and the emergency code. The files were made outside Bramble
// (clients/extension/src/fixtures/two-factor/README.md).
const FIXTURES = path.join(import.meta.dirname, "../../clients/extension/src/fixtures/two-factor");
const made = JSON.parse(readFileSync(path.join(FIXTURES, "vault.json"), "utf8")) as {
	password: string;
	emergencyCode: string;
	login: { name: string };
	keyFile: string;
};

const useKeyFile = (page: Page) =>
	page.getByRole("button", { name: "Use key file instead", exact: true }).click();
const giveKeyFile = (page: Page, text = made.keyFile) =>
	page
		.getByTestId("key-file-input")
		.setInputFiles({ name: "bramble.key", mimeType: "text/plain", buffer: Buffer.from(text) });
const pressUnlock = (page: Page) => page.locator('button[type="submit"]').click();

test("a two-factor backup restores and unlocks with its key file, or its emergency code", async ({
	context,
	extensionId,
}) => {
	const setup = await context.newPage();
	await setup.goto(`${optionsUrl(extensionId)}?screen=restore`);
	await pickBackup(setup, path.join(FIXTURES, "backup.bramble"));
	await setup.getByLabel("Backup's master password").fill(made.password);
	await useKeyFile(setup);
	await setup.getByRole("button", { name: "Restore vault", exact: true }).click();
	await expect(setup.getByText("Choose your key file.")).toBeVisible();
	await giveKeyFile(setup);
	await setup.getByRole("button", { name: "Restore vault", exact: true }).click();
	await expect(setup.getByRole("heading", { name: /Vault unlocked/i })).toBeVisible();

	const popup = await context.newPage();
	await openPopup(popup, extensionId, { detached: true });
	await expect(entryRow(popup, made.login.name)).toBeVisible();
	await lock(popup);

	await popup.getByLabel("Master password", { exact: true }).fill(made.password);
	await useKeyFile(popup);
	await giveKeyFile(popup, "a photo, not a key file");
	await pressUnlock(popup);
	await expect(popup.getByText(/isn't a Bramble key file/)).toBeVisible();
	await popup.getByRole("button", { name: "Remove key file", exact: true }).click();
	await giveKeyFile(popup);
	await pressUnlock(popup);
	await expect(entryRow(popup, made.login.name)).toBeVisible();
	await lock(popup);

	await popup.getByRole("button", { name: "Unlock with emergency code" }).click();
	await popup.getByLabel("Emergency code").fill(made.emergencyCode);
	await popup.getByRole("button", { name: "Unlock", exact: true }).click();
	await expectUnlocked(popup);
	await lock(popup);

	// The attached popup would close under the file picker, so it opens a window for it.
	const attached = await context.newPage();
	await openPopup(attached, extensionId);
	await useKeyFile(attached);
	const [opened] = await Promise.all([
		context.waitForEvent("page"),
		attached.getByRole("button", { name: "Choose key file", exact: true }).click(),
	]);
	await expect(opened.getByLabel("Master password", { exact: true })).toBeVisible();
});
