/** @vitest-environment happy-dom */
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { type Platform, PlatformProvider } from "../../context/PlatformContext";
import { holdLock } from "../entry-save";
import { type HandedTransfer, useVaultTransfer, VaultTransferProvider } from "./useVaultTransfer";

const h = vi.hoisted(() => ({ calls: [] as string[], synced: false }));
const popOut = vi.fn(async () => {});

vi.mock("../../hooks/useVault", () => {
	const actions = {
		readOpenVaultFromDisk: async () => {
			h.calls.push("read");
			return { entries: [], files: [], stamps: new Map() };
		},
		switchVault: async (id: string) => {
			h.calls.push(`switch ${id}`);
		},
	};
	return {
		useVault: () => ({ isLocked: false, conflicts: new Map() }),
		useVaultActions: () => actions,
	};
});
vi.mock("../../hooks/useVaultRegistry", () => ({
	useVaultRegistry: () => ({ activeId: "A", vaults: [], selectVault: () => {} }),
}));
vi.mock("../../hooks/synced-settings", () => ({ useSyncedSettings: () => ({ ready: h.synced }) }));
vi.mock("../components/ui/toast", () => ({ useToast: () => ({ show: () => {} }) }));

beforeAll(() => {
	i18n.load("en", {});
	i18n.activate("en");
});
beforeEach(() => {
	h.calls = [];
	h.synced = false;
	popOut.mockClear();
});
afterEach(cleanup);

const copy = { ids: ["e1"], into: "B", keep: true };

function mount({ detached = true, handed }: { detached?: boolean; handed?: HandedTransfer } = {}) {
	let api: ReturnType<typeof useVaultTransfer> | undefined;
	function Probe() {
		api = useVaultTransfer();
		return null;
	}
	const platform = {
		target: "chromium",
		storage: { getMeta: async () => undefined },
		crypto: {},
		shell: { isDetached: () => detached, popOut },
	};
	render(
		<I18nProvider i18n={i18n}>
			<PlatformProvider platform={platform as unknown as Platform}>
				<VaultTransferProvider handed={handed}>
					<Probe />
				</VaultTransferProvider>
			</PlatformProvider>
		</I18nProvider>,
	);
	return () => api!;
}

/** Start copying an entry from vault A into B, in a window of its own. */
function start() {
	const api = mount();
	return { started: api().start(copy), pending: () => api().pending };
}

const settle = () => act(async () => {});

it("reads what it carries once a running save is through, then switches", async () => {
	const release = holdLock();
	const { started } = start();
	await settle();
	expect(h.calls).toEqual([]);
	await act(async () => {
		release(true);
		await started;
	});
	expect(h.calls).toEqual(["read", "switch B"]);
});

it("doesn't start when that save fails, so the entry isn't lost", async () => {
	const release = holdLock();
	const { started, pending } = start();
	const refused = expect(started).rejects.toThrow();
	await act(async () => release(false));
	await refused;
	expect(h.calls).toEqual([]);
	expect(pending()).toBeNull();
});

it("hands a move from the toolbar popup to a window, which closing the popup can't lose", async () => {
	const api = mount({ detached: false });
	await act(() => api().start(copy));
	expect(popOut).toHaveBeenCalledWith({
		path: "/vault",
		draft: { transfer: { ...copy, from: "A" } },
		vaultId: "A",
	});
	expect(h.calls).toEqual([]);
	expect(api().pending).toBeNull();
});

it("carries out the move its window was opened for", async () => {
	h.synced = true;
	mount({ handed: { ...copy, from: "A" } });
	await settle();
	expect(h.calls).toEqual(["read", "switch B"]);
});

it("leaves a handed move alone when another vault is open", async () => {
	h.synced = true;
	mount({ handed: { ...copy, from: "C" } });
	await settle();
	expect(h.calls).toEqual([]);
});
