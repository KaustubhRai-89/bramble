// What the AutoFill sheet's login list shows: the page's logins, the rest on request, or a search.
// With more than one vault open the logins are under their vault's name, a group each
// (docs/multiple-vaults.md, "Autofill from every open vault"). Pure, so `pnpm test:appex` in
// clients/desktop checks it.

/// An open vault's logins: the page's, closest first, and all of them, in the order listed.
struct VaultLogins {
	let name: String
	let color: String?
	let matches: [Cred]
	let all: [Cred]
}

/// The list as flat rows, so it builds only what is on screen however large the vaults are.
enum LoginRow: Identifiable {
	enum Label: Hashable {
		case page
		case noMatches
		case rest
		case results(Int)
		case noResults
	}

	case label(Label)
	case passkey(Passkey)
	case usePasskey
	/// A vault's name over its logins, by its place in `LoginList.vaults`.
	case vault(Int, under: Label)
	/// `vault` when the row is in a vault's group, `last` when it ends it.
	case login(Cred, vault: Int?, last: Bool)
	case showAll(Int)

	var id: String {
		switch self {
		case .label(let label): return "label:\(label)"
		case .passkey(let pk): return "passkey:\(pk.credentialId)"
		case .usePasskey: return "usePasskey"
		case .vault(let vault, let label): return "vault:\(vault):\(label)"
		case .login(let cred, _, _): return "login:\(cred.id)"
		case .showAll: return "showAll"
		}
	}
}

struct LoginList {
	let vaults: [VaultLogins]
	/// The site's passkeys, above its logins, when a page's passkey request opened the sheet.
	var passkeys: [Passkey] = []
	/// A way to the passkeys, under logins the app supplied: they need an unlock here to be seen.
	var offersPasskey = false
	// Search text per login, lowercased once rather than on every keystroke.
	private let haystacks: [[String]]

	init(vaults: [VaultLogins], passkeys: [Passkey] = [], offersPasskey: Bool = false) {
		self.vaults = vaults
		self.passkeys = passkeys
		self.offersPasskey = offersPasskey
		haystacks = vaults.map { vault in
			vault.all.map { "\($0.name) \($0.username) \($0.services.joined(separator: " "))".lowercased() }
		}
	}

	var count: Int { vaults.reduce(0) { $0 + $1.all.count } }

	func rows(query: String = "", showAll: Bool = false) -> [LoginRow] {
		// Every search token must appear somewhere in the entry, as in the app's own search.
		let tokens = query.lowercased().split(whereSeparator: { $0.isWhitespace })
		if !tokens.isEmpty {
			let found = zip(vaults, haystacks).map { vault, hays in
				zip(vault.all, hays).filter { _, hay in tokens.allSatisfy { hay.contains($0) } }.map(\.0)
			}
			let count = found.reduce(0) { $0 + $1.count }
			return count == 0 ? [.label(.noResults)] : section(.results(count), found)
		}
		if passkeys.isEmpty && vaults.allSatisfy(\.matches.isEmpty) {
			return section(.noMatches, vaults.map(\.all))
		}
		let page =
			[.label(.page)] + passkeys.map(LoginRow.passkey) + grouped(vaults.map(\.matches), under: .page)
			+ (offersPasskey ? [.usePasskey] : [])
		let rest = vaults.map { vault in
			let matched = Set(vault.matches.map(\.id))
			return vault.all.filter { !matched.contains($0.id) }
		}
		let more = rest.reduce(0) { $0 + $1.count }
		if more == 0 { return page }
		return page + (showAll ? section(.rest, rest) : [.showAll(more)])
	}

	private func section(_ label: LoginRow.Label, _ logins: [[Cred]]) -> [LoginRow] {
		[.label(label)] + grouped(logins, under: label)
	}

	private func grouped(_ logins: [[Cred]], under label: LoginRow.Label) -> [LoginRow] {
		guard vaults.count > 1 else { return logins.joined().map { .login($0, vault: nil, last: false) } }
		return logins.enumerated().flatMap { vault, own -> [LoginRow] in
			if own.isEmpty { return [] }
			return [.vault(vault, under: label)]
				+ own.enumerated().map { .login($1, vault: vault, last: $0 == own.count - 1) }
		}
	}
}
