import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readDocuments } from "../src/documentReader.js";
import { readMetadata } from "../src/metadataReader.js";

function createTestDirectory(t) {
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "docucheck-")
    );

    t.after(() => {
        fs.rmSync(directory, { recursive: true, force: true });
    });

    return directory;
}

test("Reads Markdown files and excludes other file types", (t) => {
    const directory = createTestDirectory(t);

    fs.writeFileSync(path.join(directory, "guide.md"), "# Guide");
    fs.writeFileSync(path.join(directory, "notes.txt"), "Notes");

    assert.deepEqual(readDocuments(directory), [
        {
            fileName: "guide.md",
            content: "# Guide"
        }
    ]);
});

test("Reads and parses a metadata array", (t) => {
    const directory = createTestDirectory(t);
    const filePath = path.join(directory, "metadata.json");
    const metadata = [{ id: "DOC-001" }];

    fs.writeFileSync(filePath, JSON.stringify(metadata));

    assert.deepEqual(readMetadata(filePath), metadata);
});

test("Rejects metadata that is not an array", (t) => {
    const directory = createTestDirectory(t);
    const filePath = path.join(directory, "metadata.json");

    fs.writeFileSync(filePath, '{"id":"DOC-001"}');

    assert.throws(() => readMetadata(filePath));
});

test("Rejects malformed JSON", (t) => {
    const directory = createTestDirectory(t);
    const filePath = path.join(directory, "metadata.json");

    fs.writeFileSync(filePath, "{ invalid JSON");

    assert.throws(() => readMetadata(filePath), SyntaxError);
});