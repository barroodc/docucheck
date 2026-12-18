import { readDocuments } from "./documentReader.js";
import { validateDocument } from "./documentValidator.js";

const documents = readDocuments("./docs");

const results = documents.map(document => {
    return validateDocument(document);
});

console.log(results);
console.log(`Documents validated: ${results.length}`);