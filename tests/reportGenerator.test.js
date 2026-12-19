import test from "node:test";
import assert from "node:assert/strict";
import {
    summarizeResults,
    generateReport,
    collectFindings,
    formatReport
} from "../src/reportGenerator.js";

const validResult = {
    fileName: "valid.md",
    isValid: true,
    errors: []
};

const invalidResult = {
    fileName: "incomplete.md",
    isValid: false,
    errors: ["Missing Instructions", "Missing Example"]
};

test("Distinguishes failed results from individual errors", () => {
    assert.deepEqual(
        summarizeResults([validResult, invalidResult]),
        {
            total: 2,
            passed: 1,
            failed: 1,
            totalErrors: 2
        }
    );
});

test("Handles an empty results array", () => {
    assert.deepEqual(summarizeResults([]), {
        total: 0,
        passed: 0,
        failed: 0,
        totalErrors: 0
    });
});

test("Aggregates errors across validation categories", () => {
    const report = generateReport(
        [invalidResult],
        [invalidResult],
        [],
        [validResult]
    );

    assert.equal(report.totalErrors, 4);
    assert.equal(report.isValid, false);
    assert.equal(report.findings.length, 2);
});

test("Preserves errors and handles missing filenames", () => {
    const findings = collectFindings("Metadata", [
        validResult,
        {
            fileName: null,
            isValid: false,
            errors: ["Metadata must be an object"]
        }
    ]);

    assert.deepEqual(findings, [
        {
            category: "Metadata",
            fileName: "Unknown document",
            errors: ["Metadata must be an object"]
        }
    ]);
});

test("Formats successful validation reports", () => {
    const report = generateReport(
        [validResult],
        [validResult],
        [],
        [validResult]
    );

    const output = formatReport(report);

    assert.equal(report.isValid, true);
    assert.ok(output.includes("Total errors: 0"));
    assert.ok(output.includes("Validation status: PASSED"));
    assert.ok(output.includes("No issues detected."));
});