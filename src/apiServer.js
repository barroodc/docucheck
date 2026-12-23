import { createServer } from "node:http";
import { answerQuestion } from "./aiAssistant.js";

function sendJson(response, statusCode, payload) {
    response.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
    });

    response.end(JSON.stringify(payload));
}

function readJsonBody(request) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let totalBytes = 0;
        let limitExceeded = false;

        request.on("data", chunk => {
            if (limitExceeded) {
                return;
            }

            totalBytes += chunk.length;

            if (totalBytes > 8192) {
                limitExceeded = true;

                resolve({
                    statusCode: 413,
                    error: "Request body exceeds 8 KB"
                });

                return;
            }

            chunks.push(chunk);
        });

        request.on("end", () => {
            if (limitExceeded) {
                return;
            }

            try {
                const body = Buffer.concat(chunks).toString("utf-8");

                resolve({
                    body: JSON.parse(body)
                });
            } catch {
                resolve({
                    statusCode: 400,
                    error: "Invalid JSON request body"
                });
            }
        });

        request.on("error", reject);
    });
}

export function createApiServer(documents, generateAnswer) {
    return createServer(async (request, response) => {

        const hostname = request.headers.host?.split(":")[0];

        if (
            (hostname !== "127.0.0.1" && hostname !== "localhost") ||
            request.headers.origin
        ) {
            return sendJson(response, 403, {
                error: "Only local client requests are permitted"
            });
        }

        if (request.method === "GET" && request.url === "/health") {
            sendJson(response, 200, { status: "ok", service: "DocuCheck" });
            return;
        }

        if (request.method === "POST" && request.url === "/ask") {

            const contentType = request.headers["content-type"]
                ?.split(";")[0].trim().toLowerCase();

            if (contentType !== "application/json") {
                sendJson(response, 415, {
                    error: "Content-Type must be application/json"
                });
                return;
            }

            try {
                const parsed = await readJsonBody(request);

                if (parsed.error) {
                    sendJson(response, parsed.statusCode, {
                        error: parsed.error
                    });
                    return;
                }

                const body = parsed.body;

                if (typeof body !== "object" || body === null || Array.isArray(body)) {
                    return sendJson(response, 400, {
                        error: "Request body must be an object"
                    });
                }

                if (typeof body.question !== "string" || body.question.trim() === "") {
                    return sendJson(response, 400, {
                        error: "Question must be a non-blank string"
                    });
                }

                const result = await answerQuestion(body.question.trim(), documents, generateAnswer);

                sendJson(response, result.status === "error" ? 502 : 200, result);

            } catch {
                if (!response.destroyed && !response.headersSent) {
                    sendJson(response, 500, {
                        error: "Unable to process the request"
                    });
                }
            }

            return;
        }

        sendJson(response, 404, {
            error: "Endpoint not found"
        });

    });
}