# DocuCheck

DocuCheck is a documentation quality and AI-assisted discovery tool built with Node.js. It identifies structural inconsistencies, invalid metadata, duplicate document identifiers, and broken internal links within Markdown documentation.

I started this project to explore how recurring documentation quality checks could be automated and incorporated into a Git-based development workflow. I later extended it to include an AI-assisted documentation assistant, with particular attention to how information is retrieved, how generated answers are validated, and how their quality can be evaluated.

The goal is to reduce manual review effort while maintaining visibility into validation failures, source references, and AI-generated information that still requires human review.

## Features

### Documentation Validation

- **Document structure validation:** Detects empty documents and missing required sections.
- **Metadata validation:** Checks required JSON fields and verifies that referenced documents exist.
- **Duplicate ID detection:** Identifies duplicate document identifiers.
- **Internal link validation:** Detects broken references to Markdown documents.
- **Audit reporting:** Generates summary statistics and detailed, actionable findings.
- **CLI integration:** Supports custom documentation directories and automated exit codes.

### AI-Assisted Documentation Discovery

- **Document retrieval:** Uses keyword tokenization, stop-word filtering, and relevance scoring to identify and rank documentation.
- **LLM integration:** Uses the OpenAI Responses API to generate answers based on retrieved documentation.
- **Structured responses:** Defines a consistent JSON response format containing an answer, status, and source references.
- **Response validation:** Checks generated responses for invalid fields, missing citations, and references to documents that were not provided to the model.
- **Insufficient context handling:** Allows the assistant to abstain when the available documentation does not support an answer.
- **Failure handling:** Handles missing credentials, unsuccessful HTTP requests, incomplete responses, malformed JSON, and network failures.
- **Evaluation framework:** Measures retrieval, response status, source attribution, and required answer content against predefined evaluation criteria.

### FileMaker Integration

- A FileMaker Pro interface for submitting documentation questions.
- REST API integration with the existing Node.js backend.
- Displays generated answers, cited sources, retrieved documents, and errors.
- Handles empty input, unavailable documentation, and connection failures.
- Responsive layout that adjusts to changes in window width.

### Testing and Automation

- 64 automated unit and integration tests.
- A separate live AI evaluation suite.
- GitHub Actions integration for automated testing and documentation validation.

## Getting Started

### Requirements

- Node.js 24
- Git

An OpenAI API key and available API credits are required only for live AI-generated answers and evaluations.

DocuCheck uses built-in Node.js modules and requires no external npm dependencies.

### Setup

```bash
git clone https://github.com/barroodc/docucheck.git
cd docucheck
```

### Validate Documentation

```bash
npm run validate
```

By default, DocuCheck validates the documentation in `./docs`.

To validate a different documentation directory:

```bash
npm run validate -- ./path/to/documentation
```

The specified directory must contain Markdown documents and a `metadata.json` file.

## Documentation Validation Demonstration

Run DocuCheck against the intentionally invalid sample documentation:

```bash
npm run validate -- ./examples/invalid-docs
```

Expected summary:

```text
Documents scanned: 5
Metadata records: 6

Document structure errors: 4
Metadata errors:           3
Duplicate ID errors:       1
Broken internal links:     1

Total errors: 9
Validation status: FAILED
```

The detailed findings identify the affected documents and provide individual error messages to help contributors resolve issues before their changes are merged.

### Validation Exit Codes

| Code | Meaning |
| --- | --- |
| 0 | Documentation passed validation |
| 1 | Documentation failed validation |

## AI-Assisted Documentation Assistant

The assistant uses a lightweight retrieval-augmented generation (RAG) approach. Rather than sending a question directly to an LLM and relying on its general knowledge, DocuCheck first searches its local documentation and supplies the highest-ranking documents as context.

This helps limit the scope of generated answers while providing source references that can be inspected by the user.

### API Configuration

Create an API key through the [OpenAI developer platform](https://platform.openai.com/api-keys).

The application reads the key from the `OPENAI_API_KEY` environment variable. Credentials should never be hardcoded into the application or committed to the repository.

For macOS users running Zsh:

```bash
read -s "OPENAI_API_KEY?Paste your API key: "
export OPENAI_API_KEY
```

The first command accepts the API key without displaying its characters. The second makes it available to applications launched from the current terminal session.

The default model is `gpt-6.1-terra`. An alternative compatible model can be configured through the `OPENAI_MODEL` environment variable.

API usage is billed separately from ChatGPT subscriptions.

### Ask a Question

```bash
npm run ask -- "How do I verify Node.js is installed?"
```

Example response:

```json
{
    "status": "answered",
    "answer": "Run `node --version` in your terminal to verify your Node.js installation.",
    "sources": ["troubleshooting.md"],
    "retrievedSources": [
        "troubleshooting.md",
        "getting-started.md"
    ],
    "errors": []
}
```

The response distinguishes between documents retrieved by the search engine and documents actually cited by the LLM.

This makes it possible to inspect both the retrieval process and the generated answer independently.

### Handling Unsupported Questions

Not every question can be answered using the available documentation.

```bash
npm run ask -- "What year was DocuCheck founded?"
```

Example response:

```json
{
    "status": "insufficient_context",
    "answer": "The supplied documentation does not state when DocuCheck was founded.",
    "sources": [],
    "retrievedSources": [
        "getting-started.md",
        "installation.md"
    ],
    "errors": []
}
```

If retrieval returns no relevant documents, DocuCheck skips the API request entirely. If documents are retrieved but do not support an answer, the model is instructed to abstain rather than invent information.

### Assistant Exit Codes

| Code | Meaning |
| --- | --- |
| 0 | Question answered or insufficient context identified |
| 1 | Invalid input, execution failure, or rejected AI response |

## FileMaker Pro Integration

I built a FileMaker Pro interface to make DocuCheck's documentation assistant accessible outside the command line. The integration communicates with a local REST API and reuses the existing document retrieval, AI generation, and answer validation logic.

![DocuCheck FileMaker Pro interface displaying a validated answer and supporting documentation sources.](integrations/filemaker/images/docucheck-interface.png)

*DocuCheck retrieving documentation and displaying a validated AI-generated answer through FileMaker Pro.*

### Setup

1. Install Claris FileMaker Pro.
2. Configure your OpenAI API key as described in the API Configuration section.
3. Start the DocuCheck API server from the repository root:

```bash
npm run serve
```

4. Create a working copy of `integrations/filemaker/DocuCheck.fmp12` outside the repository.
5. Open the working copy in FileMaker Pro.
6. Create a new record if the database is empty.
7. Enter a documentation question and click **Search**.

Keep the Node.js server running while using the FileMaker interface.

The repository includes a record-free FileMaker template so users can create their own working copies without modifying the original file.

### REST API Endpoints

The API runs locally at `http://127.0.0.1:3100`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Confirms API availability |
| POST | `/ask` | Submits a documentation question |

To submit a question directly to the API:

```bash
curl -X POST http://127.0.0.1:3100/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"How do I verify Node.js is installed?"}'
```

The API validates incoming requests, rejects malformed JSON, enforces an 8 KB request body limit, and returns structured JSON responses.

### Response Handling

| Status | Meaning |
| --- | --- |
| `answered` | The generated answer passed validation. |
| `insufficient_context` | The available documentation does not support an answer. |
| `error` | The request or answer generation process failed. |

The FileMaker interface displays generated answers, response statuses, cited sources, retrieved sources, and errors. Previous results are cleared before each new request.

### Manual Integration Testing

I tested the FileMaker integration against the following scenarios:

| Test Scenario | Result |
| --- | --- |
| Supported documentation question | Passed |
| Question with no relevant documents | Passed |
| Empty question | Passed |
| API server unavailable | Passed |
| Successful request after restarting the server | Passed |

### Security and Limitations

- The API listens only on the local loopback interface.
- Requests with unexpected host headers or browser origins are rejected.
- The OpenAI API key remains in the Node.js environment and is not stored in FileMaker.
- The integration is intended for local demonstrations and does not implement production-level authentication.
- The server must be restarted after changes to the source documentation.
- AI-generated answers should still be reviewed against their cited sources.



## Documentation Requirements

Markdown documents must contain the following second-level headings:

- Overview
- Instructions
- Example

Each metadata record must contain the following fields:

```json
{
    "id": "DOC-001",
    "fileName": "installation.md",
    "title": "Installation",
    "version": "1.0"
}
```

Required metadata fields must be non-empty strings. Document identifiers must be unique, and referenced Markdown files must exist.

## Architecture

### Documentation Validation Pipeline

```text
Markdown documents + JSON metadata
               |
         File readers
               |
          Validators
               |
       Report generator
               |
      CLI output + exit code
```

### AI-Assisted Discovery Pipeline

```text
User question + Markdown documents
                |
      Document retrieval engine
                |
      Ranked relevant documents
                |
           Prompt builder
                |
       OpenAI Responses API
                |
        Response validation
                |
    Answer + sources + status
```

The validation engine and AI assistant operate independently. Documentation validation does not require an API connection or credentials.

I separated retrieval, prompt construction, API communication, response validation, and evaluation into individual modules to make the workflow easier to maintain, test, and troubleshoot.

## AI Evaluation Framework

The evaluation framework compares actual assistant responses against predefined expected outcomes.

Evaluation cases are stored in `examples/ai-evaluation/questions.json` and can be expanded as documentation and application functionality evolve.

Run the live evaluation suite:

```bash
npm run evaluate
```

Each case evaluates four areas:

| Evaluation Area | Criteria |
| --- | --- |
| Retrieval | Whether documents were retrieved when expected and whether required sources were included |
| Response status | Whether the assistant answered or abstained appropriately |
| Source attribution | Whether the generated answer cited the expected documentation |
| Answer content | Whether the response contained the required technical information |

A case passes only when all four checks succeed.

### Initial Evaluation Results

The initial live evaluation was completed on December 21, 2026, using `gpt-6.1-terra`.

| Scenario | Result |
| --- | --- |
| Verify Node.js installation | Passed |
| Execute documentation validation | Passed |
| Install project dependencies | Passed |
| Unrelated question with no retrieval results | Passed |
| Related question with insufficient documentation | Passed |

**Results: 5/5 evaluation cases passed (100%).**

These results represent a limited baseline against a controlled dataset rather than a comprehensive measurement of model accuracy.

Required-term matching and source validation help identify certain inconsistencies, but neither guarantees that every statement in an AI-generated response is factually supported. Generated answers should still be reviewed against their cited documentation.

## Automated Testing

Run the complete test suite:

```bash
npm test
```

The current test suite contains 64 automated tests:

| Test Area | Tests |
| --- |------:|
| Documentation validation and CLI integration |    28 |
| AI retrieval, validation, orchestration, and evaluation |    16 |
| LLM client and simulated HTTP failures |     7 |
| REST API integration | 13 |
| Total |    64 |

The AI tests use dependency injection and mocked HTTP responses to test successful requests, invalid citations, missing credentials, API failures, malformed responses, and network errors without making live API requests.

To verify that the test suite works without API credentials:

```bash
env -u OPENAI_API_KEY npm test
```

Live evaluations are run separately because model responses can vary and API requests incur usage costs.

## Continuous Integration

GitHub Actions automatically executes the test suite and validates documentation when pull requests target `main` or changes are pushed to `main`.

A controlled demonstration of a failed documentation validation check followed by a successful corrective commit is available in [Pull Request #8](https://github.com/barroodc/docucheck/pull/8).

The automated workflow does not require OpenAI credentials or make live LLM requests.

## Repository Structure

```text
docucheck/
├── .github/
│   └── workflows/
│       └── validation.yml
├── docs/
├── examples/
│   ├── invalid-docs/
│   └── ai-evaluation/
│       └── questions.json
├── integrations/
│   └── filemaker/
│       └── DocuCheck.fmp12
├── src/
│   ├── documentReader.js
│   ├── documentValidator.js
│   ├── metadataReader.js
│   ├── metadataValidator.js
│   ├── duplicateValidator.js
│   ├── linkValidator.js
│   ├── reportGenerator.js
│   ├── index.js
│   ├── documentRetriever.js
│   ├── promptBuilder.js
│   ├── llmClient.js
│   ├── answerValidator.js
│   ├── aiAssistant.js
│   ├── answerEvaluator.js
│   ├── ask.js
│   ├── evaluate.js
│   ├── apiServer.js
│   └── server.js
├── tests/
│   ├── aiPipeline.test.js
│   ├── apiServer.test.js
│   ├── llmClient.test.js
│   └── ...
├── package.json
└── README.md
```


## Current Scope and Limitations

### Documentation Validation

- Supports Markdown documents stored directly within a documentation directory.
- Uses a predefined set of required document sections.
- Validates basic inline Markdown file references.
- Does not verify external URL availability or heading anchors.
- Validates existing metadata records but does not enforce metadata coverage for every document.

### AI-Assisted Discovery

- Uses keyword-based retrieval rather than semantic embeddings or a vector database.
- Retrieves at the document level rather than indexing individual sections.
- Uses the local `docs` directory as its documentation corpus.
- Validates response structure and source references but does not independently verify every factual claim.
- Uses a small initial evaluation dataset and required-term matching.
- Depends on external API availability for live answer generation.
- Sends retrieved document content to the API. Only documentation approved for external processing should be used.

## Future Improvements

- Configurable documentation validation rules.
- Terminology and style consistency checks.
- Detection of drift between documentation and application behavior.
- Semantic search and document chunking.
- Expanded evaluation datasets and retrieval quality metrics.
- Additional controls for reviewing AI-generated documentation.

## Technology Stack

- JavaScript
- Node.js
- Claris FileMaker Pro
- REST APIs and HTTP
- OpenAI Responses API
- JSON and JSON Schema
- Markdown
- Git and GitHub
- GitHub Actions
- Node.js built-in test runner