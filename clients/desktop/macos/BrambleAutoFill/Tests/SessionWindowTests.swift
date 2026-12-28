// Which of the iPhone's keep-unlocked sessions a changed timeout ends: run with `pnpm test:appex` in
// clients/desktop.
import Foundation

@main
struct SessionWindowTests {
	static func main() {
		let accounts = ["vek:a", "vek:b", "vek:c", "vek"]
		let cases: [(minutes: Int, vaults: [String: Int], ended: [String])] = [
			// The device locks at once: only a vault with a window of its own keeps its session.
			(0, ["a": 5, "b": 0], ["vek:b", "vek:c", "vek"]),
			(0, ["a": -1], ["vek:b", "vek:c", "vek"]),
			(0, [:], accounts),
			// It doesn't: only a vault that locks at once itself loses it.
			(15, ["b": 0], ["vek:b", "vek"]),
			(-1, [:], ["vek"]),
		]
		var failures = 0
		for (minutes, vaults, ended) in cases {
			let got = BrambleVault.endedSessions(accounts, minutes: minutes, vaults: vaults)
			if got != ended {
				failures += 1
				print("FAIL \(minutes) \(vaults): \(got), not \(ended)")
			}
		}
		guard failures == 0 else { exit(1) }
		print("SessionWindowTests: all passed")
	}
}
