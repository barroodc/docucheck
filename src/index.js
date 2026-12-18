import { readDocuments } from "./documentReader.js";
import { validateDocument } from "./documentValidator.js";
import { readMetadata } from "./metadataReader.js";
import { validateMetadata } from "./metadataValidator.js";
import { validateDuplicateIds } from "./duplicateValidator.js";

const documents = readDocuments("./docs");
const metadataRecords = readMetadata("./docs/metadata.json");

const documentFileNames = documents.map(doc => doc.fileName);

const documentResults = documents.map(doc => validateDocument(doc));

const metadataResults = metadataRecords.map(record =>
    validateMetadata(record, documentFileNames)
);

const duplicateResults = validateDuplicateIds(metadataRecords);

console.log("Document validation:");
console.log(documentResults);

console.log("Metadata validation:");
console.log(metadataResults);

console.log("Duplicate ID validation:");
console.log(duplicateResults);