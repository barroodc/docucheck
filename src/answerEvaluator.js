

export function evaluateAnswer(testCase, result) {

    const statusMatches = result.status === testCase.expectedStatus;

    const hasRetrievedDocuments = result.retrievedSources.length > 0;

    const retrievedExpectedSources = testCase.expectedSources.every(
        source => result.retrievedSources.includes(source)
    );

    const retrievalMatches = hasRetrievedDocuments === testCase.expectRetrieval &&
        retrievedExpectedSources;

    const sourcesMatch = testCase.expectedSources.length === 0 ? result.sources.length === 0
        : testCase.expectedSources.every(
            source => result.sources.includes(source)
        );

    const answerMatches = testCase.requiredTerms.every(
        term => result.answer.toLowerCase().includes(term.toLowerCase())
    );

    return {
        id: testCase.id,
        statusMatches: statusMatches,
        retrievalMatches: retrievalMatches,
        sourcesMatch: sourcesMatch,
        answerMatches: answerMatches,
        passed: statusMatches && retrievalMatches && sourcesMatch && answerMatches,
    };
}