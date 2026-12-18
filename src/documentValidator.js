export function validateDocument(document) {

    const requiredSections = [
        "Overview",
        "Instructions",
        "Example"
    ];

    const errors = [];

   const fileName = document.fileName;
   const content = document.content;

    if (content.trim() === "") {
        errors.push("Document is empty");
    } else {
        const lines = content.split("\n").map(line => line.trim());
        for (const requiredSection of requiredSections) {
            const heading = `## ${requiredSection}`;

            if (!lines.includes(heading)) {
                errors.push(`Missing required section: ${requiredSection}`);
            }
        }
    }

    return {
        fileName: fileName,
        isValid: errors.length === 0,
        errors: errors
    };
}