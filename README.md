# DocuCheck

DocuCheck is a documentation quality automation tool built
with JavaScript and Node.js. It is designed to identify
common documentation issues before publication.

## Project Objective

Reduce manual documentation review efforts by automating
content validation and quality checks.

## Implemented Features

- Read Markdown files from a specified directory.
- Detect empty documents.
- Validate required documentation headings.
- Collect and return individual validation errors.
- Read and parse JSON documentation metadata.
- Validate required metadata fields and values.
- Identify metadata referencing nonexistent documents.
- Detect repeated document IDs.
- Extracts inline Markdown links.
- Normalizes relative Markdown file references.
- Detects broken internal documentation links.
- Excludes external URLs from internal link validation.
- Aggregates validation statistics across all categories.
- Generates structured audit reports with detailed findings.
- Identifies affected documents and actionable error messages.
- Returns CLI exit codes for automated validation workflows.
- Supports custom documentation directories through CLI arguments.
- Separates valid documentation from intentionally invalid demonstration fixtures.
- Automates testing and documentation validation through GitHub Actions.

## Planned Features

- Required section validation
- Broken internal link detection
- Metadata validation
- Duplicate document detection
- Automated quality reporting
- Unit and integration testing
- CI/CD integration

## Technologies

- JavaScript
- Node.js
- Git
- GitHub Actions

## Project Status

Currently in development.

## Automated Testing

DocuCheck includes 28 automated unit and integration tests covering document reading, validation, metadata, duplicate IDs, internal links, reporting, and CLI exit codes.

Run the complete test suite:

```sh
npm test
```

## Demonstration

Validate the main documentation:

```sh
npm run validate
```

Run validation against intentionally invalid documentation:

```sh
npm run validate -- ./examples/invalid-docs
```

The invalid demonstration dataset contains nine intentional errors and returns exit code 1.