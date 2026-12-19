
# DocuCheck

An automated documentation quality validation tool built with Node.js. DocuCheck identifies structural inconsistencies, invalid metadata, duplicate document identifiers, and broken internal links within Markdown documentation.

The project combines technical documentation, validation logic, automated testing, and continuous integration to demonstrate how documentation quality checks can be incorporated into a Git-based development workflow.

## Features

- **Document structure validation:** Detects empty documents and missing required sections.
- **Metadata validation:** Checks required JSON fields and verifies referenced documents exist.
- **Duplicate ID detection:** Identifies duplicate document identifiers.
- **Internal link validation:** Detects broken references to Markdown documents.
- **Audit reporting:** Generates summary statistics and actionable findings.
- **CLI integration:** Supports custom documentation directories and automated exit codes.
- **Automated testing:** Includes 28 unit and integration tests.
- **Continuous integration:** Runs tests and documentation validation through GitHub Actions.

## Getting Started

### Requirements

- Node.js 24
- Git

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

## Demonstration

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

The detailed findings identify affected documents and provide individual error messages to support remediation.

### Exit Codes

| Code | Meaning |
| --- | --- |
| 0 | Documentation passed validation |
| 1 | Documentation failed validation |

## Documentation Requirements

Markdown documents must contain the following sections:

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

DocuCheck separates file reading, validation, reporting, and application orchestration into independent modules to improve maintainability and testability.

## Repository Structure

```text
docucheck/
├── .github/
│   └── workflows/
│       └── validation.yml
├── docs/
├── examples/
│   └── invalid-docs/
├── src/
│   ├── documentReader.js
│   ├── documentValidator.js
│   ├── metadataReader.js
│   ├── metadataValidator.js
│   ├── duplicateValidator.js
│   ├── linkValidator.js
│   ├── reportGenerator.js
│   └── index.js
├── tests/
├── package.json
└── README.md
```

## Automated Testing

Run the complete test suite:

```bash
npm test
```

The test suite includes 28 automated tests covering successful validation, invalid inputs, edge cases, file reading, report generation, and CLI behavior.

## Continuous Integration

GitHub Actions automatically executes the test suite and validates documentation when pull requests target `main` or changes are pushed to `main`.

A controlled demonstration of a failed validation check followed by a successful corrective commit is available in [Pull Request #8](https://github.com/barroodc/docucheck/pull/8).

## Current Scope and Limitations

- Supports Markdown documents stored directly within a documentation directory.
- Uses a predefined set of required document sections.
- Validates basic inline Markdown file references.
- Does not verify external URL availability or heading anchors.
- Validates existing metadata records but does not enforce metadata coverage for every document.

## Technology Stack

- JavaScript
- Node.js
- Markdown
- JSON
- Git and GitHub
- GitHub Actions
- Node.js built-in test runner
