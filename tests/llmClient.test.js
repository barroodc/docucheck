import test from "node:test";
import assert from "node:assert/strict";
import { requestAnswer } from "../src/llmClient.js";

const question = "How do I verify Node.js is installed?";

const documents = [{
    fileName: "troubleshooting.md",
    content: "Run node --version."
}];

const expectedAnswer = {
    status: "answered",
    answer: "Run node --version.",
    sources: ["troubleshooting.md"]
};

function setTestApiKey(t, value = "test-key-not-real") {
    const original = process.env.OPENAI_API_KEY;

    if (value === null) {
        delete process.env.OPENAI_API_KEY;
    } else {
        process.env.OPENAI_API_KEY = value;
    }

    t.after(() => {
        if (original === undefined) {
            delete process.env.OPENAI_API_KEY;
        } else {
            process.env.OPENAI_API_KEY = original;
        }
    });
}

function mockResponse(t, body, status = 200) {
    t.mock.method(globalThis, "fetch", async () => {
        return new Response(JSON.stringify(body), { status });
    });
}

function completedResponse(text) {
    return {
        status: "completed",
        output: [{
            type: "message",
            content: [{
                type: "output_text",
                text: text
            }]
        }]
    };
}

test("HTTP client sends a structured request and parses the answer", async (t) => {
    setTestApiKey(t);

    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(url, "https://api.openai.com/v1/responses");
        assert.equal(options.method, "POST");
        assert.equal(
            options.headers.Authorization,
            "Bearer test-key-not-real"
        );

        const body = JSON.parse(options.body);

        assert.equal(body.text.format.type, "json_schema");
        assert.equal(body.text.format.strict, true);
        assert.equal(body.store, false);
        assert.equal(JSON.parse(body.input).question, question);

        return new Response(
            JSON.stringify(completedResponse(JSON.stringify(expectedAnswer)))
        );
    });

    const result = await requestAnswer(question, documents);

    assert.deepEqual(result, expectedAnswer);
});

test("HTTP client rejects a missing API key", async (t) => {
    setTestApiKey(t, null);

    t.mock.method(globalThis, "fetch", async () => {
        assert.fail("The API must not be called without a key");
    });

    await assert.rejects(
        requestAnswer(question, documents),
        /OPENAI_API_KEY/
    );
});

test("HTTP client rejects HTTP 429 failures", async (t) => {
    setTestApiKey(t);

    mockResponse(t, {
        error: { message: "Simulated rate limit" }
    }, 429);

    await assert.rejects(
        requestAnswer(question, documents),
        /429/
    );
});

test("HTTP client rejects incomplete model responses", async (t) => {
    setTestApiKey(t);

    mockResponse(t, {
        status: "incomplete",
        output: []
    });

    await assert.rejects(
        requestAnswer(question, documents),
        /Incomplete AI response/
    );
});

test("HTTP client rejects responses without answer text", async (t) => {
    setTestApiKey(t);

    mockResponse(t, {
        status: "completed",
        output: [{
            type: "message",
            content: [{
                type: "refusal",
                refusal: "Simulated refusal"
            }]
        }]
    });

    await assert.rejects(
        requestAnswer(question, documents),
        /Output text is missing/
    );
});

test("HTTP client rejects malformed answer JSON", async (t) => {
    setTestApiKey(t);

    mockResponse(t, completedResponse("not valid JSON"));

    await assert.rejects(
        requestAnswer(question, documents),
        SyntaxError
    );
});

test("HTTP client propagates network failures", async (t) => {
    setTestApiKey(t);

    t.mock.method(globalThis, "fetch", async () => {
        throw new Error("Simulated network failure");
    });

    await assert.rejects(
        requestAnswer(question, documents),
        /Simulated network failure/
    );
});