/** @vitest-environment happy-dom */
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { type Platform, PlatformProvider } from "../../context/PlatformContext";
import { clearOverrides, setOverride } from "../../dev-flags";
import { VaultChoiceList } from "./VaultChoiceList";

vi.mock("../../hooks/useVaultRegistry", () => ({
	useVaultRegistry: () => ({
		activeId: "v1",
		vaults: [
			{ id: "v1", label: "Family", createdAt: 1, number: 1 },
			{ id: "v2", label: "Work", createdAt: 2, number: 2 },
		],
	}),
}));

beforeAll(() => {
	i18n.load("en", {});
	i18n.activate("en");
});
afterEach(() => {
	cleanup();
	clearOverrides();
});

const device = (publicKey: string) => ({
	id: publicKey,
	publicKey,
	label: publicKey,
	addedAt: 1,
	hlc: { wall: 1, counter: 0, node: publicKey },
});

it("says which vaults sync, with how many devices and when, and which stay on this device", async () => {
	const at = Date.now() - 5 * 60_000;
	const meta = new Map<string, unknown>([
		[
			"sync.group:v1",
			{ groupKey: "g", roster: { devices: ["me", "phone", "laptop"].map(device), revoked: [] } },
		],
		["sync.lastSyncedAt:v1", at],
		// Direct sync didn't start, but the mailbox carries it (#446).
		["sync.stopped:v1", "relay"],
		["mailbox.status:v1", { status: "synced", at }],
	]);
	const platform = {
		storage: { getMeta: async (k: string) => meta.get(k) },
		crypto: {},
	} as unknown as Platform;
	render(
		<I18nProvider i18n={i18n}>
			<PlatformProvider platform={platform}>
				<VaultChoiceList onSelect={() => {}} />
			</PlatformProvider>
		</I18nProvider>,
	);
	const rows = screen.getAllByTestId("vault-row");
	await waitFor(() => expect(rows[0]!.textContent).toContain("Synced · 3 devices · 5 minutes ago"));
	expect(rows[1]!.textContent).toContain("This device only");
	expect(rows.map((r) => r.textContent).join()).not.toContain("Created on");
});

it("says which vaults are still open behind the one on screen, until they close", async () => {
	const open = new Set(["v1", "v2"]);
	const closed = new Map<string, () => void>();
	const platform = {
		storage: { getMeta: async () => undefined },
		crypto: {
			withVault: (id: string) => ({
				closeVault: async () => {},
				isLocked: async () => !open.has(id),
				onExternalLock: (cb: () => void) => {
					closed.set(id, cb);
					return () => {};
				},
			}),
		},
	} as unknown as Platform;
	render(
		<I18nProvider i18n={i18n}>
			<PlatformProvider platform={platform}>
				<VaultChoiceList onSelect={() => {}} />
			</PlatformProvider>
		</I18nProvider>,
	);
	const rows = screen.getAllByTestId("vault-row");
	await waitFor(() => expect(rows[1]!.textContent).toContain("This device only"));
	expect(rows[1]!.textContent).not.toContain("Unlocked");

	act(() => void setOverride("severalVaults", true));
	await waitFor(() => expect(rows[1]!.textContent).toContain("Unlocked · This device only"));
	expect(rows[0]!.textContent).toContain("This device only");
	expect(rows[0]!.textContent).not.toContain("Unlocked");

	open.delete("v2");
	closed.get("v2")?.();
	await waitFor(() => expect(rows[1]!.textContent).not.toContain("Unlocked"));
});
