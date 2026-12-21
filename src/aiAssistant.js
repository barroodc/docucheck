import { retrieveDocuments } from "./documentRetriever.js";
import { requestAnswer } from "./llmClient.js";
import { validateAnswer } from "./answerValidator.js";

export async function answerQuestion(
    question,
    documents,
    generateAnswer = requestAnswer
) {
    const retrievedDocuments = retrieveDocuments(question, documents);

    const retrievedSources = retrievedDocuments.map((retrievedDocs) => retrievedDocs.fileName);


    if (retrievedDocuments.length === 0) {
        return {
            status: "insufficient_context",
            answer: "No relevant documentation was found.",
            sources: [],
            retrievedSources: [],
            errors: []
        }
    }

    try {
        const response = await generateAnswer(question, retrievedDocuments)

        const validation = validateAnswer(response, retrievedDocuments);

        if (validation.isValid === false) {
            return {
                status: "error",
                answer: "",
                sources: [],
                retrievedSources: retrievedSources,
                errors: validation.errors
            }
        } else {
            return {
                status: response.status,
                answer: response.answer,
                sources: response.sources,
                retrievedSources: retrievedSources,
                errors: []
            }
        }

    } catch (error) {
        return {
            status: "error",
            answer: "",
            sources: [],
            retrievedSources: retrievedSources,
            errors: ["AI request failed. Check credentials, credits, or connectivity."]
        };
    }

}