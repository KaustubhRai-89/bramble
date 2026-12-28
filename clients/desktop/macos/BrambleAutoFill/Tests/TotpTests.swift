// One-time codes for AutoFill: run with `pnpm test:appex` in clients/desktop.
import Foundation

@main
struct TotpTests {
	static var failures = 0

	static func check(_ ok: Bool, _ what: String, line: Int = #line) {
		if !ok {
			failures += 1
			print("FAIL line \(line): \(what)")
		}
	}

	static func main() throws {
		// The cases every app runs, made by packages/core/src/util/totp.ts. Where a case names `ios`
		// under `except`, that is what Totp.swift does instead.
		let file = URL(fileURLWithPath: CommandLine.arguments[1])
			.appendingPathComponent("packages/core/src/util/totp.vectors.json")
		let vectors = try JSONSerialization.jsonObject(with: Data(contentsOf: file)) as! [String: Any]
		let times = vectors["times"] as! [TimeInterval]
		let cases = vectors["cases"] as! [[String: Any]]
		check(!cases.isEmpty, "no cases")
		for one in cases {
			let except = one["except"] as? [String: Any]
			let want = (except?["ios"] ?? one["codes"]) as? [String]
			let key = one["key"] as! String
			let got = times.map { Totp.generate(key, now: Date(timeIntervalSince1970: $0)) }
			check(got == want ?? times.map { _ in nil }, "\(one["name"]!): \(got)")
		}

		if failures > 0 {
			print("\(failures) check(s) failed")
			exit(1)
		}
		print("totp: all checks passed")
	}
}
