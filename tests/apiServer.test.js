import test from "node:test";
import assert from "node:assert/strict";
import { get } from "node:http";
import { createApiServer } from "../src/apiServer.js";

const documents = [
    {
        fileName: "troubleshooting.md",
        content: "Run node --version to verify Node.js is installed."
    }
];

async function mockAnswer() {
    return {
        status: "answered",
        answer: "Run node --version.",
        sources: ["troubleshooting.md"]
    };
}

async function startApi(t, generateAnswer = mockAnswer) {
    const server = createApiServer(documents, generateAnswer);

    await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
    });

    t.after(() => {
        return new Promise(resolve => server.close(resolve));
    });

    return `http://127.0.0.1:${server.address().port}`;
}

function postQuestion(url, question) {
    return fetch(`${url}/ask`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ question })
    });
}

test("Health endpoint reports service availability", async t => {
    const url = await startApi(t);
    const response = await fetch(`${url}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
        status: "ok",
        service: "DocuCheck"
    });
});

test("Unknown endpoints return HTTP 404", async t => {
    const url = await startApi(t);
    const response = await fetch(`${url}/unknown`);

    assert.equal(response.status, 404);
});

test("Returns a validated documentation answer", async t => {
    const url = await startApi(t);

    const response = await postQuestion(
        url,
        "How do I verify Node.js is installed?"
    );

    assert.equal(response.status, 200);

    assert.deepEqual(await response.json(), {
        status: "answered",
        answer: "Run node --version.",
        sources: ["troubleshooting.md"],
        retrievedSources: ["troubleshooting.md"],
        errors: []
    });
});

test("Skips AI generation when no documents match", async t => {
    let generationCalls = 0;

    const url = await startApi(t, async () => {
        generationCalls++;
        return mockAnswer();
    });

    const response = await postQuestion(url, "Quantum banana");
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.status, "insufficient_context");
    assert.deepEqual(result.sources, []);
    assert.deepEqual(result.retrievedSources, []);
    assert.equal(generationCalls, 0);
});

test("Rejects blank questions", async t => {
    const url = await startApi(t);
    const response = await postQuestion(url, "   ");

    assert.equal(response.status, 400);
});

test("Rejects questions that are not strings", async t => {
    const url = await startApi(t);
    const response = await postQuestion(url, 123);

    assert.equal(response.status, 400);
});

test("Rejects request bodies that are not objects", async t => {
    const url = await startApi(t);

    const response = await fetch(`${url}/ask`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: "[]"
    });

    assert.equal(response.status, 400);
});

test("Rejects malformed JSON", async t => {
    const url = await startApi(t);

    const response = await fetch(`${url}/ask`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: '{"question":'
    });

    assert.equal(response.status, 400);
});

test("Rejects unsupported content types", async t => {
    const url = await startApi(t);

    const response = await fetch(`${url}/ask`, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain"
        },
        body: "Test question"
    });

    assert.equal(response.status, 415);
});

test("Rejects oversized request bodies", async t => {
    const url = await startApi(t);
    const response = await postQuestion(url, "a".repeat(9000));

    assert.equal(response.status, 413);
});

test("Handles AI generation failures", async t => {
    const url = await startApi(t, async () => {
        throw new Error("Simulated upstream failure");
    });

    const response = await postQuestion(
        url,
        "How do I verify Node.js is installed?"
    );

    const result = await response.json();

    assert.equal(response.status, 502);
    assert.equal(result.status, "error");
    assert.equal(result.sources.length, 0);
    assert.ok(result.errors.length > 0);
});

test("Rejects browser-origin requests", async t => {
    const url = await startApi(t);

    const response = await fetch(`${url}/health`, {
        headers: {
            Origin: "https://example.com"
        }
    });

    assert.equal(response.status, 403);
});

test("Rejects unexpected host headers", async t => {
    const url = await startApi(t);

    const statusCode = await new Promise((resolve, reject) => {
        const request = get(`${url}/health`, {
            headers: {
                Host: "example.com"
            }
        }, response => {
            response.resume();
            response.on("end", () => resolve(response.statusCode));
        });

        request.on("error", reject);
    });

    assert.equal(statusCode, 403);
});