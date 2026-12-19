import test from "node:test";
import assert from "node:assert/strict";
import { validateMetadata } from "../src/metadataValidator.js";

const validMetadata = {
    id: "DOC-001",
    fileName: "installation.md",
    title: "Installation",
    version: "1.0"
};

const fileNames = ["installation.md"];

test("Accepts valid metadata", () => {
    const result = validateMetadata(validMetadata, fileNames);

    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, []);
});

test("Rejects a blank title", () => {
    const result = validateMetadata(
        { ...validMetadata, title: "" },
        fileNames
    );

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, [
        "Missing or invalid field: title"
    ]);
});

test("Rejects a missing version", () => {
    const result = validateMetadata(
        { ...validMetadata, version: undefined },
        fileNames
    );

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, [
        "Missing or invalid field: version"
    ]);
});

test("Detects a nonexistent referenced document", () => {
    const result = validateMetadata(
        { ...validMetadata, fileName: "missing.md" },
        fileNames
    );

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, [
        "Referenced document does not exist"
    ]);
});

test("Rejects null metadata", () => {
    const result = validateMetadata(null, fileNames);

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, [
        "Metadata must be an object"
    ]);
});