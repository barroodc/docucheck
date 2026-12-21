import fs from "node:fs";
import { readDocuments } from "./documentReader.js";
import { answerQuestion } from "./aiAssistant.js";
import { evaluateAnswer } from "./answerEvaluator.js";

const documents = readDocuments("./docs");

const testCases = JSON.parse(
    fs.readFileSync("./examples/ai-evaluation/questions.json", "utf-8")
);

if (!Array.isArray(testCases) || testCases.length === 0) {
    throw new Error("Evaluation dataset must contain at least one test case.");
}

const evaluations = [];

for (const testCase of testCases) {
    const result = await answerQuestion(testCase.question, documents);
    const evaluation = evaluateAnswer(testCase, result);

    evaluations.push(evaluation);

    console.log(`\n${testCase.id}: ${testCase.question}`);
    console.log(`Answer: ${result.answer}`);
    console.log("Retrieved:", result.retrievedSources);
    console.log("Cited:", result.sources);

    if (result.errors.length > 0) {
        console.log("Errors:", result.errors);
    }
}

const passed = evaluations.filter(item => item.passed).length;
const failed = evaluations.length - passed;
const passRate = (passed / evaluations.length) * 100;

console.log("\n======== DOCUCHECK AI EVALUATION ========\n");

console.log("Model:", process.env.OPENAI_MODEL || "gpt-6.1-terra");

console.table(evaluations);

console.log(`Total evaluations: ${evaluations.length}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Pass rate: ${passRate.toFixed(1)}%`);

console.log("\nAutomated checks complement, but do not replace, human review.");

process.exitCode = failed === 0 ? 0 : 1;