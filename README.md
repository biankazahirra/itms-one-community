# ITMS One — Community Edition

> **Full-stack portfolio project:** This standalone prototype has been superseded by [OpsLedger](https://github.com/biankazahirra/opsledger), which includes the Laravel application, original workflow interface, document generation, and fictional sample data.

A standalone portfolio prototype for turning repetitive document-management activities into a consistent digital workflow. This demo demonstrates the general concept using entirely fictional sample records.

**[Open the live demo](https://biankazahirra.github.io/itms-one-community/)** — try the workflow directly in your browser, no setup needed.

## What it does

- Create and update structured records with form validation.
- Search by title, reference, owner, or notes; filter by record type and status.
- Review a dashboard of record counts.
- Generate a standardized record summary with a print / Save as PDF option.
- Keep demo records in browser-local storage and export them as JSON.
- Reset the sample dataset to explore the workflow again.

## Try it locally

No package installation or external service is required. Serve the project directory over HTTP:

```bash
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). The application starts with four fictional records. Use **New record** to create one, **Edit** to update it, and **View** to preview a printable summary.

## Implementation

This independent, browser-only demonstration uses HTML, CSS, JavaScript ES modules, and localStorage. It is not the full version of the original personal workflow tool.

```text
index.html             Interface and summary template
src/app.js             UI events, browser storage, rendering
src/records.js         Validation, filtering, record state
src/styles.css         Responsive layout and print styles
tests/records.test.js  Automated domain-logic tests
```

The UI delegates record validation, filtering, and summary calculations to pure domain functions. Records are represented as structured objects, while browser storage provides persistence between page loads. The printable summary consumes the same record data, avoiding a separate manual entry step.

## Testing

Requires Node.js 20 or newer. The tests use Node's built-in test runner, without dependencies:

```bash
npm test
```

Tests cover record creation and updates, data validation, search and filtering, dashboard counts, and stored data integrity.

## Scope and privacy

This community edition was independently built as a simplified portfolio demonstration, not a fork or a production/internal application. It contains no workplace documents, identifiers, templates, credentials, or production data. All supplied records are fictional. It is a single-browser demo: no backend, login, file upload, access control, multi-user synchronization, or official document issuance. Do not enter confidential information.

## Development context

The project demonstrates workflow analysis, structured record design, input validation, and document generation. The demo is intended for learning, review, and discussion of the underlying workflow and technical choices.
