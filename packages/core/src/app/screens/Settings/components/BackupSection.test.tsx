/** @vitest-environment happy-dom */
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { BackupSection } from "./BackupSection";

const addTarget = vi.hoisted(() => vi.fn(async () => {}));

vi.mock("../../../../hooks/useBackup", () => ({
	useBackup: () => ({ targets: [], runningIds: new Set(), addTarget }),
}));
vi.mock("../../../../hooks/useAutostart", () => ({ useAutostart: () => ({ available: false }) }));
vi.mock("../../../../hooks/usePrefs", () => ({ usePrefs: () => ({ prefs: {}, update: vi.fn() }) }));

beforeAll(() => {
	i18n.load("en", {});
	i18n.activate("en");
});

afterEach(cleanup);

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
