import { createApiServer } from "./apiServer.js";
import { readDocuments } from "./documentReader.js";

const documents = readDocuments("./docs");
const server = createApiServer(documents);

const PORT = 3100;
const HOST = "127.0.0.1";

server.listen(PORT, HOST, () => {
    console.log(`DocuCheck API running at http://${HOST}:${PORT}`);
});