export function validateAnswer(response, retrievedDocuments) {

    const errors = [];


    if (typeof response !== "object" || response === null || Array.isArray(response)) {
        return {
            isValid: false,
            errors: ["Response must be a valid object"]
        }
    }

    if (response.status !== "answered" && response.status !== "insufficient_context") {
        errors.push("Invalid response status");
    }

    if (typeof response.answer !== "string" || response.answer.trim().length === 0) {
        errors.push("Answer must be a non-blank string");
    }

    if (!Array.isArray(response.sources)) {
        errors.push("An array is expected for the source")
        return {
            isValid: false,
            errors: errors
        }
    }

    if (response.status === "answered" && response.sources.length === 0) {
        errors.push("There must be at least one source");
    }

    if (response.status === "insufficient_context" && response.sources.length !== 0) {
        errors.push("There must be zero resources");
    }

    const namesOfRetrievedDocuments = retrievedDocuments.map((fileNames) => fileNames.fileName);

    for (const source of response.sources) {
        if (typeof source !== "string" || source.trim() === "") {
            errors.push("Source must be a non-blank string");
        } else if (!namesOfRetrievedDocuments.includes(source)) {
            errors.push(`Unrecognized source: ${source}`);
        }
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}