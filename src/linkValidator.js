export function extractLinks(content) {
    const linkPattern = /(?<!!)\[[^\]\n]+\]\(([^)\s]+)\)/g;

    const links = [];

    for (const match of content.matchAll(linkPattern)) {
        links.push(match[1]);
    }

    return links;
}

export function normalizeInternalLink(link) {

    if (/^[a-z][a-z0-9+.-]*:/i.test(link) || link.startsWith("/")) {
        return null;
    }

    const filePath = link.split("#")[0];

    if (!filePath.endsWith(".md")) {
        return null;
    }

    if (filePath.startsWith("./")) {
        return filePath.slice(2);
    } else {
        return filePath
    }

}

export function validateLinks(document, documentFileNames) {

    const errors = [];

    const links = extractLinks(document.content);

    for (const link of links) {
        const normalizedLink = normalizeInternalLink(link)

        if (normalizedLink === null) {
            continue;
        }

        if (!documentFileNames.includes(normalizedLink)) {
            errors.push(`Broken internal link: ${link}`);
        }
    }

    return {
        fileName: document.fileName,
        isValid: errors.length === 0,
        errors: errors
    }

}