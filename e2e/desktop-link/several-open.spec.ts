import { DESKTOP_ENTRY, DESKTOP_PW, desk, expect, test } from "./fixtures";
import {
	desktopAddLogin,
	desktopAddVaultBeside,
	desktopOpenVault,
	desktopOpenVaults,
	desktopSwitchTo,
} from "./steps";

// Several vaults open at once (#356, docs/multiple-vaults.md): changing vault asks for nothing
// while the other is open, the quick-access panel searches them all, each closes by its own clock,
// and Lock closes every one.
test.use({ ownApp: true });

const FIRST = "Vault 1";
const SECOND = "Family";
const SECOND_ENTRY = "Library card site";

interface Match {
	vaultId: string;
	id: string;
	name: string;
}

const search = (query: string) =>
	desk<Match[]>(
		`return await window.__TAURI_INTERNALS__.invoke("spotlight_search", { query: ${JSON.stringify(query)}, limit: 10 });`,
	);

/** Both vaults open, the second with its login, whichever tests ran before in this app. */
async function bothOpen(): Promise<void> {
	const known = await desk<boolean>(`
		const { desktopStorage } = await import("/src/adapters/storage.ts");
		const { vaults } = await desktopStorage.getMeta("vault.registry");
		return vaults.some((v) => v.label === ${JSON.stringify(SECOND)});
	`);
	if (!known) {
		await desktopAddVaultBeside(SECOND);
		await desktopAddLogin(SECOND_ENTRY);
	}
	for (const title of [SECOND, FIRST]) {
		if ((await desktopSwitchTo(title)).includes("Master password")) await unlock();
	}
	expect(await desktopOpenVaults()).toEqual([SECOND, FIRST]);
}

const unlock = () =>
	desk(`
		await front();
		await waitFor(() => find(/^Unlock Vault$/));
		await fillPasswords(${JSON.stringify(DESKTOP_PW)});
		await click(/^Unlock Vault$/);
		await waitFor(() => find(/^Add New$/));
	`);

/** autolock.rs, CHECK_SECONDS: how often the app looks at the clocks. */
const CHECK_MS = 2_000;

/** Let one vault's clock run this many checks ahead of the next one's. */
const letClocksPart = (checks: number) => new Promise((r) => setTimeout(r, checks * CHECK_MS));

test("a second vault opens beside the first, and both are searched and shown", async ({
	desktop,
}) => {
	void desktop;
	await bothOpen();

	const first = await desktopSwitchTo(FIRST);
	expect(first).toContain(DESKTOP_ENTRY);
	expect(first).not.toContain(SECOND_ENTRY);
	const second = await desktopSwitchTo(SECOND);
	expect(second).toContain(SECOND_ENTRY);
	expect(second).not.toContain(DESKTOP_ENTRY);

	// The panel: "i" is in both names. Each result says which vault it is in.
	const found = await search("i");
	expect(found.map((m) => m.name).sort()).toEqual([DESKTOP_ENTRY, SECOND_ENTRY]);
	expect(new Set(found.map((m) => m.vaultId)).size).toBe(2);

	// Opening the one in the vault behind shows that vault, then the entry.
	const behind = found.find((m) => m.name === DESKTOP_ENTRY);
	const shown = await desk<{ vault: string; text: string }>(`
		await window.__TAURI_INTERNALS__.invoke("spotlight_open_entry", ${JSON.stringify({ vaultId: behind?.vaultId, id: behind?.id })});
		await waitFor(() => text().includes("octocat@example.com") && find(/^Edit/));
		return { vault: names(document.querySelector("[data-testid=active-vault-label]"))[2], text: text() };
	`);
	expect(shown.vault).toBe(FIRST);
	expect(shown.text).toContain(DESKTOP_ENTRY);
	expect(await desktopOpenVaults()).toEqual([SECOND, FIRST]);
});

test("Lock closes every vault, and one password opens one of them", async ({ desktop }) => {
	void desktop;
	await bothOpen();
	await desk("await click(/^Lock vault$/);");
	await expect.poll(desktopOpenVaults).toEqual([]);
	expect(await search("i")).toEqual([]);

	await unlock();
	expect(await desktopOpenVaults()).toEqual([FIRST]);
	expect((await search("i")).map((m) => m.name)).toEqual([DESKTOP_ENTRY]);
});

test("a vault closes by its own clock, and the one on screen stays", async ({ desktop }) => {
	void desktop;
	await bothOpen();
	await desktopOpenVault(FIRST);
	// The shortest timeout the app takes: Settings offers five minutes and up.
	await desk(`
		const { desktopStorage } = await import("/src/adapters/storage.ts");
		await desktopStorage.setMeta("pref.autoLockMinutes", 1);
	`);
	expect(await desktopOpenVaults()).toEqual([FIRST]);
	await letClocksPart(5);

	expect(await desktopSwitchTo(SECOND)).toContain("Master password");
	await unlock();
	expect(await desktopOpenVaults()).toEqual([SECOND, FIRST]);

	// The first sat unused longest, so it goes first and alone.
	await expect.poll(desktopOpenVaults, { timeout: 75_000 }).toEqual([SECOND]);
	await desk(`
		const { desktopStorage } = await import("/src/adapters/storage.ts");
		await desktopStorage.setMeta("pref.autoLockMinutes", 15);
	`);
	expect((await search("i")).map((m) => m.name)).toEqual([SECOND_ENTRY]);
	expect(await desk<string>("return text();")).toContain(SECOND_ENTRY);

	// Going back to it asks for its password; the other is still open behind.
	expect(await desktopSwitchTo(FIRST)).toContain("Master password");
	expect(await desktopOpenVaults()).toEqual([SECOND]);
});
