const STOP_WORDS = new Set([
    "a", "an", "the", "and", "in", "to", "for",
    "of", "with", "on", "how", "do", "does",
    "i", "is", "are", "can", "what", "where",
    "why", "it", "my", "you"
]);

export function tokenize(text) {
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const filteredWords =  words.filter((word) => !STOP_WORDS.has(word));
    const filteredWordsSet = new Set(filteredWords);
    return Array.from(filteredWordsSet);
}

export function scoreDocument(queryTokens, document) {
    const combinedText = `${document.fileName} ${document.content}`;

    const tokenizedCombinedText = tokenize(combinedText);

    let score = 0;
    for (const queryToken of queryTokens) {
        if (tokenizedCombinedText.includes(queryToken)) {
            score++;
        }
    }

    return score;
}

export function retrieveDocuments(question, documents, limit = 2) {
    const scoredDocuments = [];

    const tokenizedQuestion = tokenize(question);

    for (const document of documents) {
        const score = scoreDocument(tokenizedQuestion, document);
        scoredDocuments.push({fileName: document.fileName, content: document.content, score: score});
    }

    const filteredScoredDocs = scoredDocuments.filter((doc) => doc.score > 0)
        .sort((a,b) => b.score - a.score);

    return filteredScoredDocs.slice(0, limit);
}