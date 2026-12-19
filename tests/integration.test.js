import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const entryPoint = fileURLToPath(
    new URL("../src/index.js", import.meta.url)
);

function createFixture(t, content) {
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "docucheck-integration-")
    );

    t.after(() => {
        fs.rmSync(directory, { recursive: true, force: true });
    });

    const docsDirectory = path.join(directory, "docs");

    fs.mkdirSync(docsDirectory);

    fs.writeFileSync(
        path.join(docsDirectory, "installation.md"),
        content
    );

    fs.writeFileSync(
        path.join(docsDirectory, "metadata.json"),
        JSON.stringify([
            {
                id: "DOC-001",
                fileName: "installation.md",
                title: "Installation",
                version: "1.0"
            }
        ])
    );

    return directory;
}

test("CLI returns exit code 0 for valid documentation", (t) => {
    const directory = createFixture(
        t,
        "# Installation\n## Overview\n## Instructions\n## Example"
    );

    const result = spawnSync(process.execPath, [entryPoint], {
        cwd: directory,
        encoding: "utf8"
    });

    assert.equal(result.status, 0);
    assert.ok(result.stdout.includes("Validation status: PASSED"));
    assert.ok(result.stdout.includes("Total errors: 0"));
});

test("CLI returns exit code 1 for invalid documentation", (t) => {
    const directory = createFixture(t, "");

    const result = spawnSync(process.execPath, [entryPoint], {
        cwd: directory,
        encoding: "utf8"
    });

    assert.equal(result.status, 1);
    assert.ok(result.stdout.includes("Validation status: FAILED"));
    assert.ok(result.stdout.includes("Document is empty"));
});