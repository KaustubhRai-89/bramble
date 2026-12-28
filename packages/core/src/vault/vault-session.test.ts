import { describe, expect, it } from "vitest";
import { createVaultSession } from "./vault-session";

const A = "vault-a";
const B = "vault-b";

/** A session with everything it says written down in order. */
function setup() {
	const session = createVaultSession();
	const heard: string[] = [];
	const say = (what: string) => () => heard.push(what);
	session.onVaultStateChange((locked, cause) =>
		heard.push(locked ? `none open (${cause})` : "opened"),
	);
	session.onVaultClosed((id) => heard.push(`closed ${id}`));
	session.onExternalUnlock((id) => heard.push(`elsewhere ${id}`));
	session.onExternalLock((why) => heard.push(`A locks${why ? ` (${why})` : ""}`), A);
	session.onExternalLock(say("B locks"), B);
	session.onExternalChange(say("A changed"), A);
	session.onExternalChange(say("some vault changed"));
	const since = (act: () => void) => {
		heard.length = 0;
		act();
		return [...heard];
	};
	return { session, since };
}

describe("an app's vault session", () => {
	it("tells one vault closing from the last one closing", () => {
		const { session, since } = setup();
		expect(since(() => session.opened(A))).toEqual(["opened"]);
		expect(since(() => session.opened(B))).toEqual(["opened"]);
		expect(since(() => session.closed({ vaultId: B, othersOpen: true }))).toEqual([
			`closed ${B}`,
			"B locks",
		]);
		expect(since(() => session.closed({ vaultId: A, othersOpen: false }))).toEqual([
			"none open (user)",
			"A locks",
		]);
	});

	it("locks every vault's window when all of them close at once", () => {
		const { session, since } = setup();
		expect(since(() => session.closed())).toEqual(["none open (user)", "A locks", "B locks"]);
	});

	it("passes on why an auto-lock closed a vault", () => {
		const { session, since } = setup();
		expect(since(() => session.closed({ vaultId: A, cause: "auto", external: "away" }))).toEqual([
			"none open (auto)",
			"A locks (away)",
		]);
	});

	it("reports an unlock from outside the window with the vault it opened", () => {
		const { session, since } = setup();
		expect(since(() => session.openedElsewhere(B))).toEqual(["opened", `elsewhere ${B}`]);
	});

	it("refreshes only the vault that changed, or all when it isn't said which", () => {
		const { session, since } = setup();
		expect(since(() => session.changed(B))).toEqual(["some vault changed"]);
		expect(since(() => session.changed(A))).toEqual(["A changed", "some vault changed"]);
		expect(since(() => session.changed())).toEqual(["A changed", "some vault changed"]);
	});

	it("says which vault opened", () => {
		const session = createVaultSession();
		const opened: (string | undefined)[] = [];
		session.onVaultOpened((id) => opened.push(id));
		session.opened(A);
		session.openedElsewhere(B);
		expect(opened).toEqual([A, B]);
	});

	it("stops telling a listener that left", () => {
		const session = createVaultSession();
		const heard: string[] = [];
		const offs = [
			session.onVaultStateChange(() => heard.push("state")),
			session.onVaultOpened(() => heard.push("opened")),
			session.onVaultClosed(() => heard.push("closed")),
			session.onExternalLock(() => heard.push("lock"), A),
		];
		for (const off of offs) off();
		session.opened(A);
		session.closed({ vaultId: A, othersOpen: true });
		expect(heard).toEqual([]);
	});
});
