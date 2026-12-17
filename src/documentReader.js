import fs from "node:fs";
import path from "node:path";

export function readDocuments(directoryPath) {

    const fileNames = fs.readdirSync(directoryPath);

    const mdFileNames = fileNames.filter(fileName => fileName.endsWith(".md"));

    const documents = [];

    for (const mdFileName of mdFileNames) {

        const joinedPath = path.join(directoryPath, mdFileName);

        const contentOfFile = fs.readFileSync(joinedPath, "utf-8");

        const fileNameAndContent = {
            fileName: mdFileName,
            content: contentOfFile
        }

        documents.push(fileNameAndContent);
    }

    return documents;
}