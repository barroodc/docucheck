export function validateDuplicateIds(metaDataRecords) {
    const seenIds = new Set();
    const duplicates = [];

    for (const metadata of metaDataRecords) {
        if (typeof metadata?.id !== "string" || metadata.id.trim() === "") {
            continue;
        }

        const id = metadata.id;

        if (seenIds.has(id)) {
            const hasValidFileName =
                typeof metadata.fileName === "string" && metadata.fileName.trim() !== "";

            duplicates.push({
                fileName: hasValidFileName ? metadata.fileName : null,
                isValid: false,
                errors: [`Duplicate document ID: ${id}`]
            });
        } else {
            seenIds.add(id);
        }
    }

    return duplicates;
}