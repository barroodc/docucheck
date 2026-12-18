export function validateMetadata(metadata, documentFileNames) {

    const requiredFields = [
        "id",
        "fileName",
        "title",
        "version"
    ];

    const errors = [];

    if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
        return {
            fileName: null,
            isValid: false,
            errors: ["Metadata must be an object"]
        }
    }

    const fileName = metadata.fileName;

    for (const requiredField of requiredFields) {
        const valueOfCurrentField = metadata[requiredField];


        if (!(typeof valueOfCurrentField === "string") || valueOfCurrentField.trim() === "") {
            errors.push(`Missing or invalid field: ${requiredField}`);
        }
    }

    const hasValidFileName = typeof fileName === "string" && fileName.trim() !== "";

    if (hasValidFileName && !documentFileNames.includes(fileName)) {
        errors.push("Referenced document does not exist");
    }


    return {fileName: hasValidFileName ? fileName : null, isValid: errors.length === 0, errors: errors}

}