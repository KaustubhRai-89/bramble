/** @vitest-environment happy-dom */
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { clearOverrides, setOverride } from "../../../../dev-flags";
import { BackupsNotDeletedError } from "../../../../hooks/useBackup";
import { BackupSection } from "./BackupSection";

const addTarget = vi.hoisted(() => vi.fn(async () => {}));
const backup = vi.hoisted(() => ({
	targets: [] as unknown[],
	deletePasswordOnly: vi.fn(async (_id: string) => {}),
	keepPasswordOnly: vi.fn(async (_id: string) => {}),
}));

vi.mock("../../../../hooks/useBackup", async (importOriginal) => ({
	...(await importOriginal<typeof import("../../../../hooks/useBackup")>()),
	useBackup: () => ({ ...backup, runningIds: new Set(), addTarget }),
}));
vi.mock("../../../../hooks/useAutostart", () => ({ useAutostart: () => ({ available: false }) }));
vi.mock("../../../../hooks/usePrefs", () => ({ usePrefs: () => ({ prefs: {}, update: vi.fn() }) }));

beforeAll(() => {
	i18n.load("en", {});
	i18n.activate("en");
});

afterEach(() => {
	cleanup();
	clearOverrides();
	backup.targets = [];
	vi.clearAllMocks();
});

it("saves a Fastmail target at the account's own files", async () => {
	render(
		<I18nProvider i18n={i18n}>
			<BackupSection />
		</I18nProvider>,
	);
	fireEvent.click(screen.getByRole("button", { name: /Fastmail/ }));
	fireEvent.change(screen.getByLabelText("Username"), { target: { value: "me@example.com" } });
	fireEvent.change(screen.getByLabelText("Password"), { target: { value: "app-password" } });
	fireEvent.click(screen.getByRole("button", { name: "Save" }));

	await waitFor(() =>
		expect(addTarget).toHaveBeenCalledWith(
			expect.objectContaining({
				providerId: "fastmail",
				serverUrl: "https://myfiles.fastmail.com",
			}),
		),
	);
});

describe("older backups that open with the master password only", () => {
	const mount = (record: object) => {
		setOverride("twoFactor", true);
		const about = { id: "t1", providerId: "s3", provider: "s3", frequency: "daily", keep: 30 };
		backup.targets = [{ ...about, bucket: "b", ...record }];
		render(
			<I18nProvider i18n={i18n}>
				<BackupSection />
			</I18nProvider>,
		);
	};
	const press = async (name: string) => {
		await act(async () => void fireEvent.click(screen.getByRole("button", { name })));
	};
	const two = { snapshots: ["new", "b", "a"], passwordOnly: ["b", "a"] };
	const words = "2 older backups here still open with your master password only.";

	it("are deleted after asking once, and it says how many weren't", async () => {
		mount(two);
		expect(screen.getByText(words)).toBeTruthy();
		await press("Delete them");
		expect(backup.deletePasswordOnly).not.toHaveBeenCalled();
		expect(screen.queryByRole("button", { name: "Keep" })).toBeNull();
		backup.deletePasswordOnly.mockRejectedValueOnce(new BackupsNotDeletedError(1));
		await press("Delete 2 backups");
		expect(backup.deletePasswordOnly).toHaveBeenCalledWith("t1");
		expect(screen.getByText("1 backup couldn't be deleted.")).toBeTruthy();
	});

	it("can stay", async () => {
		mount(two);
		await press("Keep");
		expect(backup.keepPasswordOnly).toHaveBeenCalledWith("t1");
	});

	it("aren't mentioned when the newest one does too, or there are none", () => {
		mount({ snapshots: ["new", "a"], passwordOnly: ["new", "a"] });
		expect(screen.queryByText(/still open/)).toBeNull();
		cleanup();
		mount({ snapshots: ["new"], passwordOnly: [] });
		expect(screen.queryByText(/still open/)).toBeNull();
		cleanup();
		mount(two);
		act(() => setOverride("twoFactor", false));
		expect(screen.queryByText(/still open/)).toBeNull();
	});
});
