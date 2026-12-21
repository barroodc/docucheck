export function buildPrompt(question, retrievedDocuments) {

    const fileNameAndContent = retrievedDocuments.map(document => {
        return {fileName: document.fileName, content: document.content}
    })

    const promptPayload = {question: question, documents: fileNameAndContent};

    return JSON.stringify(promptPayload);
}