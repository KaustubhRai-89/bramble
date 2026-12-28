// The vault session lifecycle, kept separate from crypto operations: the crypto adapter, Touch ID and
// the shell's events report here, and the UI, sync, mailbox and files listen
// (@core/vault/vault-session).

import { createVaultSession } from "@core/vault/vault-session";

export const {
	onExternalLock,
	onExternalUnlock,
	onExternalChange,
	onVaultStateChange,
	onVaultClosed,
	opened,
	openedElsewhere,
	closed,
	changed,
} = createVaultSession();

let onScreen: string | null = null;

/** The open vault the main window shows, null on a locked screen. */
export const vaultOnScreen = (): string | null => onScreen;
export function setVaultOnScreen(vaultId: string | null): void {
	onScreen = vaultId;
}
