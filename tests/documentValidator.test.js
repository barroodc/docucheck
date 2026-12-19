import test from "node:test";
import assert from "node:assert/strict";
import { validateDocument } from "../src/documentValidator.js";

test("Accepts a document containing all required sections", () => {
    const document = {
        fileName: "valid.md",
        content: "# Title\n## Overview\n## Instructions\n## Example"
    };

    const result = validateDocument(document);

    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, []);
});

test("Rejects an empty document", () => {
    const result = validateDocument({
        fileName: "empty.md",
        content: ""
    });

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, ["Document is empty"]);
});

test("Rejects a whitespace-only document", () => {
    const result = validateDocument({
        fileName: "whitespace.md",
        content: "   \n   "
    });

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, ["Document is empty"]);
});

test("Identifies multiple missing required sections", () => {
    const result = validateDocument({
        fileName: "incomplete.md",
        content: "# Title\n## Overview"
    });

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, [
        "Missing required section: Instructions",
        "Missing required section: Example"
    ]);
});