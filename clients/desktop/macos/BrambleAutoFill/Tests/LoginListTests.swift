// What the sheet's login list shows, with one vault open and with several: run with
// `pnpm test:appex` in clients/desktop.
import Foundation

@main
struct LoginListTests {
	static var failures = 0

	static func check(_ ok: Bool, _ what: String, line: Int = #line) {
		if !ok {
			failures += 1
			print("FAIL line \(line): \(what)")
		}
	}

	static func login(_ id: String, _ name: String, _ user: String = "sam@example.com", in vault: String? = nil) -> Cred {
		Cred(
			recordId: id, name: name, username: user, password: "", services: ["\(name.lowercased()).example"],
			totp: nil, subdomainMatch: nil, vaultId: vault)
	}

	/// The rows in short: "page", "[Home]", a login's name, "x" on the one that ends its vault's group.
	static func shown(_ list: LoginList, _ query: String = "", all: Bool = false) -> [String] {
		list.rows(query: query, showAll: all).map { row in
			switch row {
			case .label(let label): return "\(label)"
			case .passkey: return "passkey"
			case .usePasskey: return "use a passkey"
			case .vault(let at, _): return "[\(list.vaults[at].name)]"
			case .login(let cred, _, let last): return cred.name + (last ? " x" : "")
			case .showAll(let count): return "\(count) more"
			}
		}
	}

	static func check(_ got: [String], _ want: [String], _ what: String, line: Int = #line) {
		check(got == want, "\(what): \(got)", line: line)
	}

	static func main() {
		let shop = login("1", "Shop"), bank = login("2", "Bank"), mail = login("3", "Mail", "ama@example.com")
		let passkey = Passkey(
			credentialId: "pk", rpId: "shop.example", userName: "sam", userHandle: "", privateKey: "", alg: -7, prf: nil)

		// One vault: no names over it, nothing marked as a group.
		let one = [VaultLogins(name: "Home", color: nil, matches: [shop], all: [bank, mail, shop])]
		check(shown(LoginList(vaults: one)), ["page", "Shop", "2 more"], "the page's logins lead")
		check(shown(LoginList(vaults: one), all: true), ["page", "Shop", "rest", "Bank", "Mail"], "then the rest")
		check(shown(LoginList(vaults: one), "AMA mail"), ["results(1)", "Mail"], "every word is looked for")
		check(shown(LoginList(vaults: one), "nowhere"), ["noResults"], "nothing found")
		check(
			shown(LoginList(vaults: one, passkeys: [passkey], offersPasskey: true)),
			["page", "passkey", "Shop", "use a passkey", "2 more"], "passkeys above the logins, the way to them below")
		let none = [VaultLogins(name: "Home", color: nil, matches: [], all: [bank, mail])]
		check(shown(LoginList(vaults: none)), ["noMatches", "Bank", "Mail"], "no match shows the vault")
		check(shown(LoginList(vaults: none, passkeys: [passkey])), ["page", "passkey", "2 more"], "a passkey is a match")

		// Several: a group each, in the order given, and none for a vault with nothing to show there.
		let several = LoginList(vaults: [
			VaultLogins(
				name: "Home", color: "sky", matches: [login("1", "Shop", in: "h")],
				all: [login("2", "Bank", in: "h"), login("1", "Shop", in: "h")]),
			VaultLogins(name: "Work", color: nil, matches: [], all: [login("3", "Mail", in: "w")]),
			VaultLogins(
				name: "Copy", color: nil, matches: [login("1", "Shop", in: "c"), login("4", "Shop 2", in: "c")],
				all: [login("1", "Shop", in: "c"), login("4", "Shop 2", in: "c")]),
		])
		check(
			shown(several), ["page", "[Home]", "Shop x", "[Copy]", "Shop", "Shop 2 x", "2 more"],
			"a group for each vault with a match")
		check(
			Array(shown(several, all: true).suffix(5)), ["rest", "[Home]", "Bank x", "[Work]", "Mail x"],
			"the rest in groups of their own")
		check(shown(several, "mail"), ["results(1)", "[Work]", "Mail x"], "a result says whose it is")
		check(several.count == 5, "every login is counted")
		let ids = several.rows(showAll: true).map(\.id)
		check(Set(ids).count == ids.count, "the same entry in two vaults is two rows, and so is a name shown twice")

		if failures > 0 {
			print("\(failures) failed")
			exit(1)
		}
		print("login list: all passed")
	}
}
