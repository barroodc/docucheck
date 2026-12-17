import { readDocuments } from "./documentReader.js";

const documents = readDocuments("./docs");

console.log(documents);
console.log(`Documents loaded: ${documents.length}`);