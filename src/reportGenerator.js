export function summarizeResults(results) {

    const numberOfResults = results.length;
    let numberOfValidResults = 0;
    let numberOfInvalidResults = 0;
    const totalNumberOfErrors = results.reduce((total, errorMessages) => {
        return total + (errorMessages.errors?.length ?? 0)
    }, 0);

    for (let i = 0; i < results.length; i++) {
        if (results[i].isValid === true) {
            numberOfValidResults++;
        } else {
            numberOfInvalidResults++;
        }
    }

    return {
        total : numberOfResults,
        passed: numberOfValidResults,
        failed: numberOfInvalidResults,
        totalErrors: totalNumberOfErrors
    }
}

export function generateReport(documentResults, metadataResults, duplicateResults, linkResults) {
    const documentStructure = summarizeResults(documentResults);
    const metadata = summarizeResults(metadataResults);
    const duplicateIds = summarizeResults(duplicateResults);
    const internalLinks = summarizeResults(linkResults);

    const totalErrors = (documentStructure.totalErrors) + (metadata.totalErrors) +
        (duplicateIds.totalErrors) + (internalLinks.totalErrors);

    const findings = [
        ...collectFindings("Document Structure", documentResults),
        ...collectFindings("Metadata", metadataResults),
        ...collectFindings("Duplicate IDs", duplicateResults),
        ...collectFindings("Internal Links", linkResults)
    ]

    return {
        documentStructure,
        metadata,
        duplicateIds,
        internalLinks,
        totalErrors: totalErrors,
        isValid: totalErrors === 0,
        findings
    }

}

export function formatReport(report) {
    return `========================================
         DOCUCHECK AUDIT REPORT
========================================

Documents scanned: ${report.documentStructure.total}
Metadata records: ${report.metadata.total}

Document structure errors: ${report.documentStructure.totalErrors}
Metadata errors:           ${report.metadata.totalErrors}
Duplicate ID errors:       ${report.duplicateIds.totalErrors}
Broken internal links:     ${report.internalLinks.totalErrors}

Total errors: ${report.totalErrors}
Validation status: ${report.isValid ? "PASSED" : "FAILED"}

----------------------------------------
           DETAILED FINDINGS
----------------------------------------

${formatFindings(report.findings)}

========================================`;
}
export function collectFindings(category, results) {
    const invalidResults = [];

    for (const result of results) {
        if (!result.isValid){
            invalidResults.push({
                category: category,
                fileName: result.fileName ?? "Unknown document",
                errors: result.errors
            })
        }
    }

    return invalidResults;
}

export function formatFindings(findings) {
    const lines = [];

    if (findings.length === 0) {
        return "No issues detected."
    }

    for (const finding of findings) {
        lines.push(`[${finding.category}] ${finding.fileName}`)
        for (const error of finding.errors) {
            lines.push(`  -${error}`)
        }
    }

    return lines.join("\n");
}