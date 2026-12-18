import fs from "node:fs";

export function readMetadata(filePath) {
    const rawMetadata = fs.readFileSync(filePath, "utf-8");
    const parsedData = JSON.parse(rawMetadata);

    if (!Array.isArray(parsedData)) {
        throw new Error("Something went wrong");
    }
    return parsedData;
}