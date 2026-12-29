// What every GitHub workflow has to keep to.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { it } from "node:test";

const DIR = new URL("../.github/workflows/", import.meta.url);

/** The lines a workflow's `run:` steps hand to a shell, with their line numbers. */
function shellLines(workflow: string): { line: number; text: string }[] {
	const out: { line: number; text: string }[] = [];
	let runAt: number | null = null;
	for (const [i, text] of workflow.split("\n").entries()) {
		const indent = text.search(/\S/);
		if (indent === -1) continue;
		if (runAt !== null && indent <= runAt) runAt = null;
		const run = /^(\s*(?:- )?)run:/.exec(text);
		if (run) runAt = run[1].length;
		if (runAt !== null) out.push({ line: i + 1, text });
	}
	return out;
}

// GitHub pastes `${{ }}` into the script before the shell reads it, so a value someone typed runs as
// code. In `env:` it stays a value.
it("no shell step has an input or an event's text pasted into it", () => {
	const typed = /\$\{\{[^}]*\b(?:inputs|github\.(?:event|head_ref|ref_name))\b/;
	const found = readdirSync(DIR)
		.filter((f) => /\.ya?ml$/.test(f))
		.flatMap((f) =>
			shellLines(readFileSync(new URL(f, DIR), "utf8"))
				.filter(({ text }) => typed.test(text))
				.map(({ line, text }) => `${f}:${line}: ${text.trim()}`),
		);
	assert.deepEqual(found, []);
});
