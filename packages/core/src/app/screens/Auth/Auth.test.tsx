/** @vitest-environment happy-dom */
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SecurityKeyError, type SecurityKeyPinAdapter } from "../../../adapters/security-key";
import { type Platform, PlatformProvider } from "../../../context/PlatformContext";
import { Auth } from "./Auth";

// The unlock screen with a security key plugged in, where Bramble asks for its PIN itself.

const h = vi.hoisted(() => ({
	unlock: vi.fn(async (_password: string) => {}),
	unlockWithWebauthnKey: vi.fn(async (_opts?: { pin?: string }) => {}),
}));

vi.mock("../../../hooks/useVault", () => ({
	useVault: () => ({
		hasVault: true,
		lockedByUser: false,
		hasPasswordSlot: true,
		hasWebauthnSlot: true,
		webauthnKeys: [],
		hasRecoveryCode: false,
		biometricEnabled: false,
		biometricAvailable: false,
		biometryType: "biometric",
		biometryEnrolled: false,
		biometricSessionOnly: false,
		rearmBiometric: async () => {},
		refreshBiometric: async () => {},
		vaultError: null,
		olderVaultFile: null,
		...h,
	}),
}));
vi.mock("../../../hooks/usePrefs", () => ({ usePrefs: () => ({ prefs: {} }) }));
vi.mock("../../../hooks/useVaultRegistry", () => ({
	useVaultRegistry: () => ({
		vaults: [{ id: "v1", label: "Personal", number: 1 }],
		activeId: "v1",
		clearSelection: () => {},
	}),
}));
vi.mock("../../../hooks/useSshAgentRequests", () => ({
	useSshAgentRequests: () => ({ current: null }),
}));
vi.mock("../../components/SshAgentRequests", () => ({ SshAgentRequestLine: () => null }));
vi.mock("../../hooks/usePopOut", () => ({ usePopOut: () => ({ canPopOut: false }) }));
vi.mock("../../hooks/useWebauthnHandoff", () => ({
	useWebauthnHandoff: () => ({ mustHandOff: false, handOff: () => {} }),
}));
vi.mock("../../hooks/useWebauthnUnlock", () => ({ useWebauthnUnlock: () => true }));

beforeAll(() => {
	i18n.load("en", {});
	i18n.activate("en");
});
afterEach(() => {
	cleanup();
	h.unlock.mockReset();
	h.unlockWithWebauthnKey.mockReset();
});

async function mount(keyPin: Partial<SecurityKeyPinAdapter> = {}) {
	const securityKeyPin: SecurityKeyPinAdapter = {
		onStatus: () => () => {},
		keyPresent: async () => true,
		cancel: async () => {},
		...keyPin,
	};
	const platform = {
		target: "desktop",
		shell: { appName: "Bramble" },
		securityKeyPin,
	} as unknown as Platform;
	await act(async () => {
		render(
			<I18nProvider i18n={i18n}>
				<PlatformProvider platform={platform}>
					<Auth />
				</PlatformProvider>
			</I18nProvider>,
		);
	});
}

const pressUnlock = () =>
	act(async () => {
		fireEvent.submit(screen.getByLabelText("Security key PIN").closest("form")!);
	});

describe("Auth with a security key plugged in", () => {
	it("unlocks a key that reads a fingerprint with the PIN left empty", async () => {
		await mount({ pinOptional: true });
		await pressUnlock();
		expect(h.unlockWithWebauthnKey).toHaveBeenCalledTimes(1);
		expect(h.unlockWithWebauthnKey.mock.calls[0]?.[0]?.pin).toBeFalsy();
	});

	it("asks for the PIN when the key turns out to need it", async () => {
		h.unlockWithWebauthnKey.mockRejectedValueOnce(new SecurityKeyError("required", "PIN"));
		await mount({ pinOptional: true });
		await pressUnlock();
		expect(screen.getByText("Enter your security key's PIN.")).toBeTruthy();
	});

	it("asks for the PIN first where the key can't be asked without one", async () => {
		await mount();
		await pressUnlock();
		expect(screen.getByText("Enter your security key's PIN.")).toBeTruthy();
		expect(h.unlockWithWebauthnKey).not.toHaveBeenCalled();
	});

	it("never takes an empty master password", async () => {
		await mount({ pinOptional: true, keyPresent: async () => false });
		await act(async () => {
			fireEvent.submit(screen.getByLabelText("Master password").closest("form")!);
		});
		expect(screen.getByText("Please enter your master password")).toBeTruthy();
		expect(h.unlock).not.toHaveBeenCalled();
	});
});
