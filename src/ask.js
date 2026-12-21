import { readDocuments } from "./documentReader.js";
import { answerQuestion } from "./aiAssistant.js";

const question = process.argv.slice(2).join(" ").trim();

if (question === "") {
    console.error('Usage: npm run ask -- "Your question"');
    process.exitCode = 1;
} else {
    try {
        const documents = readDocuments("./docs");
        const result = await answerQuestion(question, documents);

        console.log(JSON.stringify(result, null, 2));

        if (result.status === "answered") {
            console.log("\nReview AI-generated answers against their cited sources.");
        }

        process.exitCode = result.status === "error" ? 1 : 0;
    } catch (error) {
        console.error("Unable to execute the documentation assistant.");
        process.exitCode = 1;
    }
}