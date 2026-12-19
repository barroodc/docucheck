import test from "node:test";
import assert from "node:assert/strict";
import { validateDuplicateIds } from "../src/duplicateValidator.js";

test("Accepts unique document IDs", () => {
    const records = [
        { id: "DOC-001", fileName: "first.md" },
        { id: "DOC-002", fileName: "second.md" }
    ];

    assert.deepEqual(validateDuplicateIds(records), []);
});

test("Detects duplicate document IDs", () => {
    const records = [
        { id: "DOC-001", fileName: "first.md" },
        { id: "DOC-001", fileName: "second.md" }
    ];

    assert.deepEqual(validateDuplicateIds(records), [
        {
            fileName: "second.md",
            isValid: false,
            errors: ["Duplicate document ID: DOC-001"]
        }
    ]);
});

test("Skips missing and invalid document IDs", () => {
    const records = [
        null,
        {},
        { id: "" },
        { id: 123 }
    ];

    assert.deepEqual(validateDuplicateIds(records), []);
});