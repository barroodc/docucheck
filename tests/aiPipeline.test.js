import test from "node:test";
import assert from "node:assert/strict";

import { tokenize, retrieveDocuments } from "../src/documentRetriever.js";
import { buildPrompt } from "../src/promptBuilder.js";
import { validateAnswer } from "../src/answerValidator.js";
import { answerQuestion } from "../src/aiAssistant.js";
import { evaluateAnswer } from "../src/answerEvaluator.js";

const documents = [
    {
        fileName: "troubleshooting.md",
        content: "Verify Node.js installation with node --version."
    },
    {
        fileName: "installation.md",
        content: "Install Node.js and run npm install."
    },
    {
        fileName: "reference.md",
        content: "Documentation reference material."
    }
];

const question = "How do I verify Node.js?";

const validAnswer = {
    status: "answered",
    answer: "Run node --version.",
    sources: ["troubleshooting.md"]
};

test("Tokenizes text and removes duplicate tokens", () => {
    assert.deepEqual(
        tokenize("How do I verify Node.js Node?"),
        ["verify", "node", "js"]
    );
});

test("Ranks relevant documents by descending score", () => {
    const results = retrieveDocuments(question, documents);

    assert.equal(results[0].fileName, "troubleshooting.md");
    assert.ok(results[0].score > results[1].score);
});

test("Excludes documents with no matching tokens", () => {
    assert.deepEqual(
        retrieveDocuments("Quantum banana", documents),
        []
    );
});

test("Respects the retrieval result limit", () => {
    assert.equal(
        retrieveDocuments(question, documents, 1).length,
        1
    );
});

test("Builds a prompt without including relevance scores", () => {
    const prompt = JSON.parse(buildPrompt(question, [
        { ...documents[0], score: 4 }
    ]));

    assert.deepEqual(prompt, {
        question: question,
        documents: [documents[0]]
    });
});

test("Accepts an answer with a retrieved source", () => {
    assert.equal(
        validateAnswer(validAnswer, documents).isValid,
        true
    );
});

test("Rejects fabricated source references", () => {
    const result = validateAnswer({
        ...validAnswer,
        sources: ["fake.md"]
    }, documents);

    assert.equal(result.isValid, false);
});

test("Rejects answered responses without sources", () => {
    assert.equal(validateAnswer({
        ...validAnswer,
        sources: []
    }, documents).isValid, false);
});

test("Accepts insufficient context without citations", () => {
    assert.equal(validateAnswer({
        status: "insufficient_context",
        answer: "Not enough documentation.",
        sources: []
    }, documents).isValid, true);
});

test("Preserves multiple response validation errors", () => {
    const result = validateAnswer({
        status: "unknown",
        answer: "",
        sources: null
    }, documents);

    assert.equal(result.isValid, false);
    assert.equal(result.errors.length, 3);
});

test("Assistant returns a validated generated answer", async () => {
    const result = await answerQuestion(
        question,
        documents,
        async () => validAnswer
    );

    assert.equal(result.status, "answered");
    assert.deepEqual(result.sources, ["troubleshooting.md"]);
    assert.deepEqual(result.errors, []);
});

test("Assistant skips generation when retrieval finds nothing", async () => {
    let called = false;

    const result = await answerQuestion(
        "Quantum banana",
        documents,
        async () => {
            called = true;
            return validAnswer;
        }
    );

    assert.equal(called, false);
    assert.equal(result.status, "insufficient_context");
});

test("Assistant rejects invalid generated answers", async () => {
    const result = await answerQuestion(
        question,
        documents,
        async () => ({
            ...validAnswer,
            sources: ["fake.md"]
        })
    );

    assert.equal(result.status, "error");
    assert.equal(result.answer, "");
    assert.ok(result.errors.length > 0);
});

test("Assistant handles an API failure", async () => {
    const result = await answerQuestion(
        question,
        documents,
        async () => {
            throw new Error("Simulated API failure");
        }
    );

    assert.equal(result.status, "error");
    assert.ok(result.errors.length > 0);
});

const evaluationCase = {
    id: "EVAL-TEST",
    expectedStatus: "answered",
    expectedSources: ["troubleshooting.md"],
    requiredTerms: ["node --version"],
    expectRetrieval: true
};

test("Evaluator passes an answer meeting all criteria", () => {
    const result = evaluateAnswer(evaluationCase, {
        ...validAnswer,
        retrievedSources: ["troubleshooting.md"],
        errors: []
    });

    assert.equal(result.passed, true);
});

test("Evaluator fails an answer missing required information", () => {
    const result = evaluateAnswer(evaluationCase, {
        ...validAnswer,
        answer: "Check your terminal.",
        retrievedSources: ["troubleshooting.md"],
        errors: []
    });

    assert.equal(result.answerMatches, false);
    assert.equal(result.passed, false);
});