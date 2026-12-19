import test from "node:test";
import assert from "node:assert/strict";
import {
    extractLinks,
    normalizeInternalLink,
    validateLinks
} from "../src/linkValidator.js";

test("Extracts Markdown links and excludes images", () => {
    const content =
        "[Installation](installation.md) ![Logo](logo.png)";

    assert.deepEqual(extractLinks(content), [
        "installation.md"
    ]);
});

test("Normalizes relative links and removes anchors", () => {
    assert.equal(
        normalizeInternalLink("./installation.md#overview"),
        "installation.md"
    );
});

test("Excludes external and unsupported links", () => {
    assert.equal(normalizeInternalLink("https://nodejs.org"), null);
    assert.equal(normalizeInternalLink("#overview"), null);
    assert.equal(normalizeInternalLink("image.png"), null);
});

test("Accepts existing internal document references", () => {
    const result = validateLinks(
        {
            fileName: "getting-started.md",
            content: "[Installation](./installation.md)"
        },
        ["installation.md", "getting-started.md"]
    );

    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, []);
});

test("Detects multiple broken internal links", () => {
    const result = validateLinks(
        {
            fileName: "getting-started.md",
            content: "[API](api.md) [Help](help.md)"
        },
        ["getting-started.md"]
    );

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, [
        "Broken internal link: api.md",
        "Broken internal link: help.md"
    ]);
});