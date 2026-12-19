import { readDocuments } from "./documentReader.js";
import { validateDocument } from "./documentValidator.js";
import { readMetadata } from "./metadataReader.js";
import { validateMetadata } from "./metadataValidator.js";
import { validateDuplicateIds } from "./duplicateValidator.js";
import { validateLinks } from "./linkValidator.js";
import { generateReport, formatReport } from "./reportGenerator.js";
import path from "node:path";

const directoryPath = process.argv[2] ?? "./docs";

const documents = readDocuments(directoryPath);
const metadataRecords = readMetadata(
    path.join(directoryPath, "metadata.json")
);

const documentFileNames = documents.map(doc => doc.fileName);

const documentResults = documents.map(doc => validateDocument(doc));

const metadataResults = metadataRecords.map(record =>
    validateMetadata(record, documentFileNames)
);

const duplicateResults = validateDuplicateIds(metadataRecords);

const linkedResults = documents.map(doc =>
    validateLinks(doc, documentFileNames)
);

const report = generateReport(
    documentResults,
    metadataResults,
    duplicateResults,
    linkedResults
);

console.log(formatReport(report));
process.exitCode = report.isValid ? 0 : 1;